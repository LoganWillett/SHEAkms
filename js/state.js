const STORAGE_KEY = "nutristack_v2_state";

export function defaultState(){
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
      goalProteinG: null,
      goalCalories: null,
      goalWaterL: null,
    },
    stack: {
      // entries[id] = { food:number, supp:number, enabled:true, note:"" }
      entries: {},
      selectedId: null,
    },
    history: {
      // dates["YYYY-MM-DD"] = { entries: { id: { total:number } } }
      dates: {},
    },
    library: {
      customItems: [],
      overrides: {}, // reference pack patches keyed by id
    },
    settings: {
      adequacyMode: "practical",
      showUnits: "yes",
      athleteMode: true,
      // Guidance tone / defaults:
      // - "performance": show evidence-based performance protocols first, with safety checks.
      // - "safety": show conservative/intake-first guidance first.
      guidanceMode: "performance",
      devMode: false,
    },
  };
}

export function nowIso(){ return new Date().toISOString(); }

export function todayKey(){
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

export function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return migrate(parsed);
  }catch{
    return defaultState();
  }
}

export function saveState(state){
  state.meta.updatedAt = nowIso();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearAll(){
  localStorage.removeItem(STORAGE_KEY);
}

function migrate(s){
  const d = defaultState();
  const out = deepMerge(d, s || {});
  // Ensure shape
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
  if (!out.stack.selectedId) out.stack.selectedId = null;

  // One-way migrations for older item ids that may still be stored in localStorage.
  // This prevents confusing "alias collisions" (e.g., l_tryptophan vs tryptophan).
  migrateItemIds(out);
  return out;
}

function migrateItemIds(state){
  const map = {
    // Legacy ids from earlier builds
    l_tryptophan: "tryptophan",
    l-tryptophan: "tryptophan",
    b_vitamins_stack: "bundle_b_complex",
    b_vitamin_stack: "bundle_b_complex",
    electrolyte_mix: "bundle_electrolytes",
    electrolytes_stack: "bundle_electrolytes",
    preworkout_stack: "bundle_preworkout_basic",
  };
  const entries = state?.stack?.entries || {};
  for (const [id, val] of Object.entries(entries)){
    const to = map[id];
    if (!to || to === id) continue;
    // Merge into canonical id
    if (!entries[to]) entries[to] = { food: 0, supp: 0, enabled: true, note: "" };
    entries[to].food = (entries[to].food || 0) + (val.food || 0);
    entries[to].supp = (entries[to].supp || 0) + (val.supp || 0);
    if (val.note) entries[to].note = entries[to].note ? `${entries[to].note}; ${val.note}` : val.note;
    delete entries[id];
    if (state.stack.selectedId === id) state.stack.selectedId = to;
  }

  // Also remove legacy custom items with these ids.
  const custom = state?.library?.customItems;
  if (Array.isArray(custom)){
    state.library.customItems = custom.filter(ci => !map[ci?.id]);
  }
}

function isObject(x){ return x && typeof x === "object" && !Array.isArray(x); }
function deepMerge(a, b){
  if (!isObject(a) || !isObject(b)) return b;
  const out = { ...a };
  for (const [k,v] of Object.entries(b)){
    if (isObject(v) && isObject(out[k])) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
}
