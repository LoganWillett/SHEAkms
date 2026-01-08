import { norm } from "./catalog/registry.js";
import { normalizeToUnit } from "./calcs.js";

function parseBool(s){
  const v = String(s||"").trim().toLowerCase();
  if (["1","true","yes","y","on"].includes(v)) return true;
  if (["0","false","no","n","off"].includes(v)) return false;
  return null;
}

function parseNumberWithUnit(raw){
  const s = String(raw||"").trim();
  // match: 200mg, 3.2 g, 500 mcg, 82kg
  const m = s.match(/^(-?\d+(?:\.\d+)?)\s*([a-zA-Zµμ]+)?/);
  if (!m) return { value: null, unit: null };
  const value = Number(m[1]);
  const unit = (m[2]||"").replace("µ","u").replace("μ","u").toLowerCase();
  return { value: Number.isFinite(value) ? value : null, unit: unit || null };
}

function stripFieldHint(key){
  const k = norm(key);
  // allow: "vitamin c food", "vitamin c (food)", "vitamin c - supp"
  const food = /(\bfood\b|\bdiet\b)/.test(k);
  const supp = /(\bsupp\b|\bsupplement\b)/.test(k);
  const cleaned = k
    .replace(/\(.*?\)/g," ")
    .replace(/\bfood\b|\bdiet\b|\bsupp\b|\bsupplement\b/g," ")
    .replace(/\s+/g," ")
    .trim();
  return { cleaned, field: food ? "food" : (supp ? "supp" : "supp") };
}

export function importTextToPatch(text, { aliasIndex, libraryMap }){
  const lines = String(text||"")
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  const profile = {};
  const stack = {}; // id -> { food?, supp? }
  const bundles = []; // bundle ids to expand
  const warnings = [];

  for (const line of lines){
    const parts = line.split(/[:=]/);
    if (parts.length < 2){
      warnings.push(`Could not parse line: "${line}"`);
      continue;
    }
    const left = parts.shift();
    const right = parts.join(":").trim();

    const keyNorm = norm(left);
    const valRaw = right;

    // Profile keys
    if (["sex","gender"].includes(keyNorm)){
      const v = norm(valRaw);
      if (v.startsWith("m")) profile.sex = "male";
      else if (v.startsWith("f")) profile.sex = "female";
      else warnings.push(`Unknown sex value: "${valRaw}"`);
      continue;
    }
    if (["age"].includes(keyNorm)){
      const { value } = parseNumberWithUnit(valRaw);
      if (value !== null) profile.age = Math.max(0, Math.round(value));
      continue;
    }
    if (["weight","weight kg","kg"].includes(keyNorm) || keyNorm.startsWith("weight")){
      const { value, unit } = parseNumberWithUnit(valRaw);
      if (value === null) continue;
      if (unit === "lb" || unit === "lbs") profile.weightKg = value * 0.45359237;
      else profile.weightKg = value; // assume kg
      continue;
    }
    if (keyNorm.startsWith("height")){
      const { value, unit } = parseNumberWithUnit(valRaw);
      if (value === null) continue;
      if (unit === "in" || unit === "inch" || unit === "inches") profile.heightCm = value * 2.54;
      else profile.heightCm = value; // assume cm
      continue;
    }
    if (["smoker","smoking"].includes(keyNorm)){
      const b = parseBool(valRaw);
      if (b !== null) profile.smoker = b;
      continue;
    }
    if (["pregnant"].includes(keyNorm)){
      const b = parseBool(valRaw);
      if (b !== null) profile.pregnant = b;
      continue;
    }
    if (["lactating","breastfeeding"].includes(keyNorm)){
      const b = parseBool(valRaw);
      if (b !== null) profile.lactating = b;
      continue;
    }
    if (["context","mode"].includes(keyNorm)){
      profile.context = norm(valRaw);
      continue;
    }

    // Compounds / bundles
    const { cleaned, field } = stripFieldHint(left);
    const id = aliasIndex.get(cleaned);
    if (!id){
      warnings.push(`Unknown item: "${left}"`);
      continue;
    }
    const item = libraryMap.get(id);
    if (!item){
      warnings.push(`Item missing from library map: "${id}"`);
      continue;
    }

    // Bundle/template: add template, but don't try to parse dose (labels differ wildly).
    if (item.category === "bundle" || item.kind === "bundle"){
      bundles.push(id);
      continue;
    }

    const { value, unit } = parseNumberWithUnit(valRaw);
    if (value === null){
      warnings.push(`No numeric value for "${left}"`);
      continue;
    }

    // Convert units to item.unit when possible
    let vOut = value;
    if (unit && item.unit){
      const { ok, value: converted } = normalizeToUnit(value, unit, item.unit);
      if (ok) vOut = converted;
      else warnings.push(`Unit conversion not available (${unit} -> ${item.unit}) for "${item.name}"`);
    }

    stack[id] = stack[id] || {};
    stack[id][field] = (stack[id][field] || 0) + vOut;
  }

  return { profile, stack, bundles, warnings };
}
