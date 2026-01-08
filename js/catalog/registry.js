import { VITAMINS } from "./vitamins.js";
import { MINERALS } from "./minerals.js";
import { ERGOGENICS } from "./ergogenics.js";
import { NOOTROPICS } from "./nootropics.js";
import { BUNDLES } from "./bundles.js";

export const BUILTIN_LIBRARY = [
  ...VITAMINS,
  ...MINERALS,
  ...ERGOGENICS,
  ...NOOTROPICS,
  ...BUNDLES,
];

export function norm(s){
  return String(s || "")
    .toLowerCase()
    .trim()
    .replace(/[_\-]+/g," ")
    .replace(/\s+/g," ");
}

export function buildAliasIndex(items){
  const map = new Map(); // key -> id
  for (const it of items){
    map.set(norm(it.id), it.id);
    map.set(norm(it.name), it.id);
    for (const a of (it.aliases || [])){
      map.set(norm(a), it.id);
    }
  }
  return map;
}

export function toMap(items){
  const m = new Map();
  for (const it of items) m.set(it.id, it);
  return m;
}

export function mergeLibrary({ builtin, custom, overrides }){
  const base = [...builtin, ...(custom || [])];
  const map = toMap(base);

  // Apply overrides (Reference Pack)
  if (overrides){
    for (const [id, patch] of Object.entries(overrides)){
      const it = map.get(id);
      if (!it) continue;
      map.set(id, deepMerge(structuredClone(it), patch));
    }
  }

  const merged = Array.from(map.values());
  const aliasIndex = buildAliasIndex(merged);
  return { items: merged, map, aliasIndex };
}

function isObject(x){ return x && typeof x === "object" && !Array.isArray(x); }

export function deepMerge(a, b){
  if (!isObject(a) || !isObject(b)) return b;
  const out = { ...a };
  for (const [k,v] of Object.entries(b)){
    if (isObject(v) && isObject(out[k])) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
}

/**
 * Basic validation to catch the exact problem you called out:
 * - Ingredient-level entries (Vitamin B12) should NOT compete with blend-level entries ("B-complex").
 *   Blends should be represented as Bundles/templates instead.
 * - Alias collisions (two different items mapping to the same alias) are confusing for imports/search.
 */
export function validateLibrary(items){
  const warnings = [];

  // Name duplicates
  const nameBuckets = new Map(); // norm(name) -> Set(ids)
  for (const it of items){
    const k = norm(it.name);
    if (!nameBuckets.has(k)) nameBuckets.set(k, new Set());
    nameBuckets.get(k).add(it.id);
  }
  for (const [k, ids] of nameBuckets.entries()){
    if (ids.size > 1){
      warnings.push(`Duplicate name: "${k}" -> ${Array.from(ids).join(", ")}`);
    }
  }

  // Alias collisions (including id/name)
  const aliasMap = new Map(); // aliasKey -> firstId
  for (const it of items){
    const keys = [it.id, it.name, ...(it.aliases || [])].map(norm);
    for (const key of keys){
      const prev = aliasMap.get(key);
      if (!prev) aliasMap.set(key, it.id);
      else if (prev !== it.id){
        warnings.push(`Alias collision: "${key}" -> ${prev} vs ${it.id}`);
      }
    }
  }

  // Bundle sanity
  for (const it of items){
    if (it.category === "bundle" || it.kind === "bundle"){
      const comps = it.components || [];
      if (!Array.isArray(comps) || comps.length < 2){
        warnings.push(`Bundle missing components: ${it.id}`);
      }
    }
  }

  return warnings.slice(0, 50);
}

/**
 * Reference pack format: array of patches with at minimum {id:"vitamin_c", ...fields}
 * Example:
 * [{ id:"vitamin_c", unit:"mg", ref:{ targetMale:90, targetFemale:75, ul:2000 } }]
 */
export function applyReferencePack(overrides, packArray){
  const next = { ...(overrides || {}) };
  for (const p of (packArray || [])){
    if (!p || !p.id) continue;
    const id = String(p.id);
    // Accept two formats:
    // 1) Preferred: { id, ref: { targetMale, targetFemale, ul, ... }, unit?, about?, ... }
    // 2) Convenience: { id, targetMale, targetFemale, ul, ulScope?, unit?, ... }
    //    (ref-like keys at the root are automatically moved into ref).
    const normalized = normalizeReferencePatch(p);
    next[id] = deepMerge(next[id] || {}, normalized);
  }
  return next;
}

function normalizeReferencePatch(p){
  const patch = structuredClone(p);
  // id is used as the key; keep it optional in stored patch to avoid UI noise.
  delete patch.id;

  // Map simple {target: X} convenience into a custom target for both sexes.
  if (patch.target != null && patch.ref == null){
    const t = Number(patch.target);
    if (Number.isFinite(t)){
      patch.ref = patch.ref || {};
      patch.ref.targetType = patch.ref.targetType || "Custom";
      patch.ref.targetMale = patch.ref.targetMale ?? t;
      patch.ref.targetFemale = patch.ref.targetFemale ?? t;
    }
    delete patch.target;
  }

  // Move known reference keys from root -> ref for convenience.
  const REF_KEYS = new Set([
    "targetType",
    "targetMale",
    "targetFemale",
    "targetPregnant",
    "targetLactating",
    "targetByAgeSex",
    "targetRange",
    "targetNote",
    "notes",
    "smokerAdjustmentMg",
    "adjustments",
    "perKgRangeMg",
    "perKgRangeG",
    "protocol",
    "ul",
    "ulScope",
    "ulByAge",
    "ulNote",
  ]);

  const hasRootRefKeys = Object.keys(patch).some(k => REF_KEYS.has(k));
  if (hasRootRefKeys){
    patch.ref = patch.ref || {};
    for (const k of Array.from(REF_KEYS)){
      if (patch[k] !== undefined){
        patch.ref[k] = patch.ref[k] ?? patch[k];
        delete patch[k];
      }
    }
  }

  return patch;
}
