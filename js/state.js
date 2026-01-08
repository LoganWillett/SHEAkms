const STORAGE_KEY = "nutristack_v2_state";

export function nowIso() {
  return new Date().toISOString();
}

export function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function defaultState() {
  return {
    meta: { version: 2, createdAt: nowIso(), updatedAt: nowIso() },
    notes: "",
    profile: {
      sex: "male",
      age: 28,
      weightKg: null,
      heightCm: null,
      context: "general",
      caffeineHabit: "med",
      smoker: false,
      pregnant: false,
      lactating: false,
    },
    stack: {
      selectedId: null,
      entries: {}, // { [id]: { food:number, supp:number, enabled:boolean, note:string } }
    },
    history: {
      dates: {}, // { [YYYY-MM-DD]: { stackSnapshot, notes, ... } }
    },
    library: {
      customItems: [],
      overrides: {},
    },
    settings: {
      guidanceMode: "performance",
      showRestricted: false,
      showNiche: false,
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return migrate(parsed);
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  state.meta.updatedAt = nowIso();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearAll() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Merge saved state into defaults + run one-way migrations.
 * Goal: never crash on old saved schemas, and never show dev-only “library overlap” noise to users.
 */
function migrate(saved) {
  const d = defaultState();
  const out = deepMerge(d, saved || {});

  // Ensure shape (defensive)
  out.meta = out.meta || { version: 2, createdAt: nowIso(), updatedAt: nowIso() };
  out.meta.version = 2;

  out.profile = out.profile || d.profile;
  out.stack = out.stack || d.stack;
  out.stack.entries = out.stack.entries || {};
  out.history = out.history || d.history;
  out.history.dates = out.history.dates || {};
  out.library = out.library || d.library;
  out.library.customItems = out.library.customItems || [];
  out.library.overrides = out.library.overrides || {};
  out.settings = out.settings || d.settings;

  if (!out.settings.guidanceMode) out.settings.guidanceMode = d.settings.guidanceMode;
  if (typeof out.settings.showRestricted !== "boolean") out.settings.showRestricted = d.settings.showRestricted;
  if (typeof out.settings.showNiche !== "boolean") out.settings.showNiche = d.settings.showNiche;

  if (!("selectedId" in out.stack)) out.stack.selectedId = null;

  // One-way migrations for older item ids that may still be stored in localStorage.
  migrateItemIds(out);

  return out;
}

/**
 * Normalize legacy ids to canonical ids.
 * IMPORTANT: All keys are quoted so hyphens are valid JS keys.
 */
function migrateItemIds(state) {
  const ID_MAP = {
    // Legacy tryptophan variants
    "l_tryptophan": "tryptophan",
    "l-tryptophan": "tryptophan",

    // Legacy bundle ids
    "b_vitamins_stack": "bundle_b_complex",
    "b_vitamin_stack": "bundle_b_complex",
    "electrolyte_mix": "bundle_electrolytes",
    "electrolytes_stack": "bundle_electrolytes",
    "preworkout_stack": "bundle_preworkout_basic",
  };

  // Ensure entries object exists and is the live reference on state
  if (!state.stack) state.stack = { selectedId: null, entries: {} };
  if (!state.stack.entries) state.stack.entries = {};

  const entries = state.stack.entries;

  for (const [id, val] of Object.entries(entries)) {
    const to = ID_MAP[id];
    if (!to || to === id) continue;

    // Create canonical if missing
    if (!entries[to]) {
      entries[to] = {
        food: 0,
        supp: 0,
        enabled: true,
        note: "",
      };
    }

    // Merge numeric fields
    entries[to].food = (entries[to].food || 0) + (val?.food || 0);
    entries[to].supp = (entries[to].supp || 0) + (val?.supp || 0);

    // Preserve enabled if either was enabled (don’t accidentally disable someone’s canonical entry)
    const a = entries[to].enabled;
    const b = val?.enabled;
    entries[to].enabled = Boolean((a ?? true) || (b ?? true));

    // Merge notes
    if (val?.note) {
      entries[to].note = entries[to].note
        ? `${entries[to].note}; ${val.note}`
        : val.note;
    }

    // Remove old id
    delete entries[id];

    // Fix selection if it pointed at legacy id
    if (state.stack.selectedId === id) state.stack.selectedId = to;
  }

  // Also remove legacy custom items with these ids.
  const custom = state?.library?.customItems;
  if (Array.isArray(custom)) {
    state.library.customItems = custom.filter((ci) => !ID_MAP[ci?.id]);
  }
}

function isObject(x) {
  return x && typeof x === "object" && !Array.isArray(x);
}

function deepMerge(a, b) {
  if (!isObject(a) || !isObject(b)) return b;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (isObject(v) && isObject(out[k])) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
}
