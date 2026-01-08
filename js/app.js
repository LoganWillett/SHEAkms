import { loadState, saveState, clearAll, defaultState, todayKey } from "./state.js";
import { BUILTIN_LIBRARY, mergeLibrary, applyReferencePack, norm, validateLibrary, deepMerge } from "./catalog/registry.js";
import { setupUI, showHelp, openModal, closeModal } from "./ui.js";
import { importTextToPatch } from "./importParser.js";
import { fmt, normalizeToUnit } from "./calcs.js";

// If you ever get a blank page after updates, add ?reset=1 to the URL once.
// This clears any old localStorage schema and reloads clean.
try{
  const qs = new URLSearchParams(location.search);
  if (qs.has("reset") || qs.has("resetState")){
    localStorage.removeItem("nutristack_v2_state");
    const cleanUrl = location.origin + location.pathname;
    location.replace(cleanUrl);
  }
}catch{}

let state = loadState();
let dirty = false;
let lastExportJson = null;

function isDevMode(){
  try{
    const p = new URLSearchParams(location.search);
    if (p.get("dev") === "1") return true;
  }catch{}
  // Keep developer diagnostics gated behind the URL flag only.
  // (We intentionally ignore any persisted devMode setting so normal users
  // never see library hygiene warnings like alias collisions.)
  return false;
}

function rebuildLibrary(){
  const { items, map, aliasIndex } = mergeLibrary({
    builtin: BUILTIN_LIBRARY,
    custom: state.library.customItems || [],
    overrides: state.library.overrides || {},
  });

  // annotate customs and build ref summaries for table (profile-aware)
  const itemsWithSummaries = items.map(it => {
    const isCustom = (state.library.customItems || []).some(c => c.id === it.id);
    const { targetLabel, ulLabel } = summarizeRef(it, state.profile);
    return { ...it, isCustom, refSummary: { target: targetLabel, ul: ulLabel } };
  });

  // Rebuild alias index from the merged list
  const merged = mergeLibrary({
    builtin: itemsWithSummaries,
    custom: [],
    overrides: {}, // already baked into itemsWithSummaries
  });

  const warnings = validateLibrary(merged.items);
  return { items: merged.items, map: merged.map, aliasIndex: merged.aliasIndex, warnings };
}

let library = rebuildLibrary();

const ui = setupUI({
  onTabChange: () => render(),
  onSave: () => doSave(),
  onReset: () => doReset(),
  onExportJson: () => doExportJson(),
  onImportTextModal: () => gotoTab("importexport"),
  onHelp: (k) => showHelp(k),
  onAbout: () => { render(); openModal("aboutModal"); },
  onAddFromLibrary: () => gotoTab("library"),
  onClearStack: () => clearStack(),
  onLogToday: () => logToday(),
  onCreateCustomOpen: () => openModal("customModal"),
  onApplyImport: () => applyImport(),
  onLoadJson: () => loadFromJson(),
  onCopyJson: () => copyJson(),
  onClearImport: () => { document.getElementById("importText").value = ""; ui.setStatus("Import box cleared.", "ok"); },
  onApplyRefsOpen: () => openModal("refsModal"),
  onApplyRefs: () => applyRefsPack(),
  onClearAll: () => doClearAll(),
  onIssues: () => showIssues(),
  onCreateCustom: () => createCustom(),
  onSelectItem: (id) => { state.stack.selectedId = id || null; markDirty(); render(); },
  onStackChange: (evt) => handleChange(evt),
  onLibraryAdd: (id) => { addToStack(id); },
  onLibraryInfo: (id) => showCompoundInfo(id),
  onStackInfo: (id) => showCompoundInfo(id),
  onStackRemove: (id) => removeFromStack(id),
  onSetOverride: (id, patch) => setOverride(id, patch),
});

init();

function init(){
  ui.setStatus("Loaded.", "ok");
  render();
}

function gotoTab(tab){
  // Click the tab button programmatically
  const btn = document.querySelector(`.tabbtn[data-tab="${tab}"]`);
  if (btn) btn.click();
}

function markDirty(){
  dirty = true;
  ui.setDirty(true);
}

let saveTimer = null;
function autosaveSoon(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveState(state);
    dirty = false;
    ui.setDirty(false);
    ui.setStatus("Autosaved.", "ok");
  }, 600);
}

function doSave(){
  saveState(state);
  dirty = false;
  ui.setDirty(false);
  ui.setStatus("Saved.", "ok");
}

function doReset(){
  if (!confirm("Start a new NutriStack file? This clears current in-memory data (you can Export JSON first).")) return;
  state = defaultState();
  library = rebuildLibrary();
  dirty = false;
  lastExportJson = null;
  ui.setDirty(false);
  ui.setStatus("New file created.", "ok");
  render();
  autosaveSoon();
}

function doClearAll(){
  if (!confirm("Clear ALL local data for NutriStack Analyzer in this browser?")) return;
  clearAll();
  state = defaultState();
  library = rebuildLibrary();
  dirty = false;
  lastExportJson = null;
  ui.setDirty(false);
  ui.setStatus("Local data cleared.", "ok");
  render();
}

function doExportJson(){
  const text = JSON.stringify(state, null, 2);
  lastExportJson = text;
  gotoTab("importexport");
  render();
  ui.setStatus("Exported JSON to the box.", "ok");
}

function copyJson(){
  const box = document.getElementById("jsonBox");
  box.select();
  document.execCommand("copy");
  ui.setStatus("Copied JSON to clipboard.", "ok");
}

function loadFromJson(){
  const box = document.getElementById("jsonBox").value;
  try{
    const parsed = JSON.parse(box);
    state = parsed;
    // normalize with loadState migration by saving+loading quickly
    saveState(state);
    state = loadState();
    library = rebuildLibrary();
    markDirty();
    autosaveSoon();
    ui.setStatus("Loaded JSON.", "ok");
    render();
  }catch(e){
    ui.setStatus("Invalid JSON. " + (e?.message || ""), "error");
  }
}

function applyRefsPack(){
  const raw = document.getElementById("refsBox").value;
  try{
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) throw new Error("Reference pack must be an array.");
    state.library.overrides = applyReferencePack(state.library.overrides || {}, arr);
    library = rebuildLibrary();
    closeModal("refsModal");
    markDirty();
    autosaveSoon();
    ui.setStatus("Reference pack applied.", "ok");
    render();
  }catch(e){
    ui.setStatus("Could not apply reference pack: " + (e?.message || ""), "error");
  }
}

function setOverride(id, patch){
  if (!id) return;
  state.library.overrides = state.library.overrides || {};

  if (patch === null){
    delete state.library.overrides[id];
    library = rebuildLibrary();
    markDirty();
    autosaveSoon();
    ui.setStatus("Overrides cleared.", "ok");
    render();
    return;
  }

  // Patch must be a partial item object (e.g., { ref: { targetMale:..., ul:... } }).
  // IMPORTANT: deep-merge so saving UL later doesn't wipe a previously-saved target (and vice versa).
  const cur = state.library.overrides[id] || {};
  state.library.overrides[id] = deepMerge(structuredClone(cur), patch);
  library = rebuildLibrary();
  markDirty();
  autosaveSoon();
  ui.setStatus("Overrides saved.", "ok");
  render();
}

function applyImport(){
  const text = document.getElementById("importText").value;
  const patch = importTextToPatch(text, { aliasIndex: library.aliasIndex, libraryMap: library.map });

  // Profile
  state.profile = { ...state.profile, ...patch.profile };

  // Stack (numeric entries)
  for (const [id, fields] of Object.entries(patch.stack)){
    const it = library.map.get(id);
    if (it && isBundleItem(it)) continue;

    state.stack.entries[id] = state.stack.entries[id] || { food: 0, supp: 0, enabled: true, note: "" };
    if (fields.food !== undefined) state.stack.entries[id].food = (state.stack.entries[id].food || 0) + fields.food;
    if (fields.supp !== undefined) state.stack.entries[id].supp = (state.stack.entries[id].supp || 0) + fields.supp;
  }

  // Expand bundles/templates
  let bundleAdds = 0;
  const bundleWarnings = [];
  for (const bid of (patch.bundles || [])){
    const res = expandBundle(bid);
    bundleAdds += res.added.length;
    for (const w of res.warnings) bundleWarnings.push(w);
  }

  const allWarnings = [...(patch.warnings || []), ...bundleWarnings];
  state._lastImportWarnings = allWarnings;

  if (allWarnings.length){
    ui.setStatus("Import applied with warnings. Open Guidance for details.", "ok");
  } else if (bundleAdds){
    ui.setStatus("Import applied. Templates expanded.", "ok");
  } else {
    ui.setStatus("Import applied.", "ok");
  }

  markDirty();
  autosaveSoon();
  render();
}

function createCustom(){
  const name = document.getElementById("custName").value.trim();
  const category = document.getElementById("custCategory").value;
  const unit = document.getElementById("custUnit").value.trim() || "mg";
  const aliases = document.getElementById("custAliases").value.split(",").map(s => s.trim()).filter(Boolean);
  const target = numOrNull(document.getElementById("custTarget").value);
  const ul = numOrNull(document.getElementById("custUl").value);
  const notes = document.getElementById("custNotes").value.trim();

  if (!name){
    ui.setStatus("Custom item needs a name.", "error");
    return;
  }

  const id = "custom_" + norm(name).replace(/\s+/g,"_").slice(0, 40);
  const item = {
    id,
    name,
    category,
    unit,
    aliases,
    ref: {
      targetType: target !== null ? "Custom" : "None",
      targetMale: target,
      targetFemale: target,
      ul: ul,
      targetNote: notes,
      ulNote: "",
    },
  };

  // Replace if exists
  state.library.customItems = (state.library.customItems || []).filter(x => x.id !== id);
  state.library.customItems.push(item);

  library = rebuildLibrary();
  closeModal("customModal");
  ui.setStatus("Custom item created.", "ok");
  markDirty();
  autosaveSoon();
  render();
}

function handleChange(evt){
  // evt can be undefined when caller just wants rerender
  // Pull values from DOM into state for profile/settings/notes
  syncStateFromDom();

  if (evt && evt.type === "edit"){
    const id = evt.id;
    const field = evt.field; // food or supp
    const v = numOrZero(evt.value);
    state.stack.entries[id] = state.stack.entries[id] || { food: 0, supp: 0, enabled: true, note: "" };
    state.stack.entries[id][field] = v;
  }

  markDirty();
  autosaveSoon();
  render();
}

function syncStateFromDom(){
  // Notes
  state.notes = document.getElementById("notes").value || "";

  // Profile
  state.profile.sex = document.getElementById("sex").value || "male";
  state.profile.age = numOrNull(document.getElementById("age").value) ?? state.profile.age;
  state.profile.weightKg = numOrNull(document.getElementById("weightKg").value);
  state.profile.heightCm = numOrNull(document.getElementById("heightCm").value);
  state.profile.context = document.getElementById("context").value || "general";
  state.profile.caffeineHabit = document.getElementById("caffeineHabit").value || "med";
  state.profile.smoker = document.getElementById("smoker").checked;
  state.profile.pregnant = document.getElementById("pregnant").checked;
  state.profile.lactating = document.getElementById("lactating").checked;

  state.profile.goalProteinG = numOrNull(document.getElementById("goalProteinG").value);
  state.profile.goalCalories = numOrNull(document.getElementById("goalCalories").value);
  state.profile.goalWaterL = numOrNull(document.getElementById("goalWaterL").value);

  // Settings
  state.settings.adequacyMode = document.getElementById("adequacyMode").value || "practical";
  state.settings.showUnits = document.getElementById("showUnits").value || "yes";
  const gm = document.getElementById("guidanceMode");
  state.settings.guidanceMode = (gm ? gm.value : state.settings.guidanceMode) || "performance";
  state.settings.athleteMode = !!document.getElementById("athleteMode").checked;
}

function isBundleItem(it){
  return !!it && (it.category === "bundle" || it.kind === "bundle");
}

function expandBundle(bundleId){
  const bundle = library.map.get(bundleId);
  const warnings = [];
  const added = [];
  if (!bundle || !isBundleItem(bundle)) {
    warnings.push(`Bundle not found: ${bundleId}`);
    return { added, warnings };
  }
  for (const c of (bundle.components || [])) {
    const compId = c.id;
    if (!library.map.get(compId)) {
      warnings.push(`Bundle component missing from library: ${compId}`);
      continue;
    }
    if (!state.stack.entries[compId]) {
      state.stack.entries[compId] = { food: 0, supp: 0, enabled: true, note: "" };
      added.push(compId);
    }
  }
  if (added.length && !state.stack.selectedId) state.stack.selectedId = added[0];
  return { added, warnings };
}

function addToStack(id){
  if (!id) return;
  const it = library.map.get(id);
  if (isBundleItem(it)) {
    const { added, warnings } = expandBundle(id);
    if (warnings.length) state._lastImportWarnings = [...(state._lastImportWarnings||[]), ...warnings];
    markDirty();
    autosaveSoon();
    ui.setStatus(added.length ? `Template added: ${added.length} ingredients.` : "Template added.", "ok");
    render();
    gotoTab("stack");
    return;
  }
  if (!state.stack.entries[id]){
    state.stack.entries[id] = { food: 0, supp: 0, enabled: true, note: "" };
  }
  state.stack.selectedId = id;
  markDirty();
  autosaveSoon();
  ui.setStatus("Added to stack.", "ok");
  render();
  gotoTab("stack");
}

function removeFromStack(id){
  delete state.stack.entries[id];
  if (state.stack.selectedId === id) state.stack.selectedId = null;
  ui.setStatus("Removed.", "ok");
  markDirty();
  autosaveSoon();
  render();
}

function clearStack(){
  if (!confirm("Clear your stack entries?")) return;
  state.stack.entries = {};
  state.stack.selectedId = null;
  ui.setStatus("Stack cleared.", "ok");
  markDirty();
  autosaveSoon();
  render();
}

function logToday(){
  const key = todayKey();
  const rows = computeStackRows({ state, library });
  state.history.dates[key] = { entries: {} };
  for (const r of rows){
    state.history.dates[key].entries[r.id] = { total: r.total, unit: r.unit };
  }
  ui.setStatus(`Logged totals for ${key}.`, "ok");
  markDirty();
  autosaveSoon();
  render();
}

function showIssues(){
  const derived = derive();
  const alerts = derived.alerts.map(a => `<li><b>${escapeHtml(a.title)}</b> — ${escapeHtml(a.detail || "")}</li>`).join("");
  const importWarn = (state._lastImportWarnings || []).map(x => `<li>${escapeHtml(x)}</li>`).join("");
  const checklist = (derived.setupChecklist || []).map(s => `<li>${s.ok ? "✅" : "⬜"} <b>${escapeHtml(s.title)}</b> — ${escapeHtml(s.detail||"")}</li>`).join("");
  const libWarn = (isDevMode() ? (library.warnings || []).map(x => `<li>${escapeHtml(x)}</li>`).join("") : "");

  const body = `
    <p><b>What to do next</b> (optional):</p>
    <ul>${checklist || "<li>—</li>"}</ul>
    <hr/>
    <p><b>Alerts</b> (based on what you entered):</p>
    <ul>${alerts || "<li>No alerts.</li>"}</ul>
    ${importWarn ? `<hr/><p><b>Import warnings</b>:</p><ul>${importWarn}</ul>` : ""}
    ${libWarn ? `<hr/><p><b>Developer diagnostics</b>:</p><ul>${libWarn}</ul>` : ""}
    <hr/>
    <p class="hint">If a nutrient shows “—” for a target/UL, your Profile alone can't generate it. Load a Reference Pack in Settings, or set a custom target from any item’s ⓘ panel.</p>
  `;
  document.getElementById("helpTitle").textContent = "Guidance";
  document.getElementById("helpBody").innerHTML = body;
  openModal("helpModal");
}

function showCompoundInfo(id){
  const it = library.map.get(id);
  if (!it){
    ui.setStatus("Item not found.", "error");
    return;
  }

  // Templates (bundles)
  if (isBundleItem(it)){
    const aliases = (it.aliases || []).join(", ");
    const comps = (it.components || []).map(c => {
      const comp = library.map.get(c.id);
      const label = comp ? comp.name : c.id;
      const hint = c.hint ? ` <span class="badge">${escapeHtml(c.hint)}</span>` : "";
      return `<li>${escapeHtml(label)}${hint}</li>`;
    }).join("");

    const body = `
      <p><b>Type:</b> Template (adds multiple trackable ingredients)</p>
      <p><b>Group:</b> ${escapeHtml(it.group || "Templates")}</p>
      ${it.about ? `<p class="hint">${escapeHtml(it.about)}</p>` : ""}
      <p><b>Components added to your stack:</b></p>
      <ul>${comps || "<li>—</li>"}</ul>
      ${aliases ? `<p class="hint"><b>Aliases:</b> ${escapeHtml(aliases)}</p>` : ""}
      <p class="hint">After adding, enter amounts per ingredient from your product label (templates don't contain amounts).</p>
    `;

    document.getElementById("helpTitle").textContent = it.name;
    document.getElementById("helpBody").innerHTML = body;
    openModal("helpModal");
    return;
  }

  const ref = resolveRef(it, state.profile, state.stack.entries[id]);
  const currentOverride = (state.library.overrides||{})[id]?.ref || {};
  const sourcesArr = (it.ref?.sources || []);
  const src = sourcesArr.map(s => {
    const name = s.name || s.label || "Source";
    const url = s.url || "#";
    return `<li><a href="${url}" target="_blank" rel="noreferrer">${escapeHtml(name)}</a></li>`;
  }).join("");
  const aliases = (it.aliases || []).join(", ");
  const mode = state.settings.guidanceMode || "performance";

  const evidenceBadge = it.evidence?.system
    ? `<span class="badge badge--ok">Evidence: ${escapeHtml(it.evidence.system)} ${escapeHtml(it.evidence.grade || "")}</span>`
    : "";

  const about = it.about ? `<p>${escapeHtml(it.about)}</p>` : "";
  const needsWeight = ref.needsWeight
    ? `<div class="callout">
         <b>To compute this target, add your body weight.</b>
         <div class="hint">This item uses a per‑kg protocol (e.g., mg/kg). Go to <b>Profile → Weight</b>.</div>
       </div>` : "";

  // Guidance: show something useful even when no formal target exists.
  function bullets(lines){
    const arr = Array.isArray(lines) ? lines.filter(Boolean) : [];
    if (!arr.length) return "";
    return `<ul>${arr.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`;
  }

  const g = it.guidance || {};
  const proto = it.ref?.protocol;

  const protocolHtml = proto
    ? (() => {
        const timing = proto.timing ? ` — ${escapeHtml(proto.timing)}` : "";
        const alt = proto.alt ? `<li><b>Alt:</b> ${escapeHtml(proto.alt)}</li>` : "";
        const unit = escapeHtml(proto.unit || "");
        const range = Array.isArray(proto.range) ? `${proto.range[0]}–${proto.range[1]} ${unit}` : "";
        const title = (mode === "performance") ? "Performance protocol" : "Optional protocol";
        const warn = (ref.needsWeight && /\/kg$/i.test(proto.unit || "")) ? `<li><b>Requires:</b> Body weight</li>` : "";
        return `
          <div class="subhead">${title}</div>
          <ul>
            ${range ? `<li><b>Typical range:</b> ${escapeHtml(range)}${timing}</li>` : ""}
            ${warn}
            ${alt}
            ${proto.notes ? `<li>${escapeHtml(proto.notes)}</li>` : ""}
          </ul>
        `;
      })()
    : "";

  const performanceHtml = g.performance
    ? `<div class="subhead">What it does (performance)</div>${bullets(g.performance)}`
    : "";

  const safetyHtml = g.safety
    ? `<div class="subhead">Safety & when to be careful</div>${bullets(g.safety)}`
    : "";

  const moreHtml = g.more
    ? `<div class="subhead">If you take more</div>${bullets(g.more)}`
    : "";

  const monitorHtml = g.monitor
    ? `<div class="subhead">What to monitor</div>${bullets(g.monitor)}`
    : "";

  const whyNoTarget = (!ref.targetLabel && !ref.ulLabel)
    ? `<div class="callout">
         <b>No universal target is defined here (yet).</b>
         <div class="hint">That’s common for nootropics and “niche” supplements. You can still use NutriStack:</div>
         <ul>
           <li><b>Track totals + notes</b> (what you took, timing, and how you felt).</li>
           <li><b>Set a custom target</b> below if you’re following a plan or protocol.</li>
           <li><b>Keep UL blank</b> if no formal UL exists; rely on the safety notes and your clinician.</li>
         </ul>
       </div>`
    : "";

  // Order sections depending on guidance mode
  const guidanceBlock = (mode === "safety")
    ? `${safetyHtml}${moreHtml}${monitorHtml}${protocolHtml}${performanceHtml}`
    : `${protocolHtml}${performanceHtml}${moreHtml}${monitorHtml}${safetyHtml}`;

  const body = `
    <p><b>Category:</b> ${escapeHtml(it.category)} &nbsp; <b>Unit:</b> ${escapeHtml(it.unit || "")} &nbsp; ${evidenceBadge}</p>
    ${about}
    ${needsWeight}

    <p><b>Target:</b> ${ref.targetLabel || "—"}<br/>
       <b>UL:</b> ${ref.ulLabel || "—"}</p>

    ${whyNoTarget}

    ${guidanceBlock}

    <div class="subhead">Custom overrides (optional)</div>
    <div class="row">
      <label class="label">Target (${escapeHtml(it.unit)})
        <input class="field" id="ovTarget" type="number" step="any" placeholder="e.g., 75" value="${currentOverride.targetMale ?? currentOverride.targetFemale ?? ""}"/>
      </label>
      <label class="label">UL (${escapeHtml(it.unit)})
        <input class="field" id="ovUl" type="number" step="any" placeholder="e.g., 2000" value="${currentOverride.ul ?? ""}"/>
      </label>
    </div>
    <div class="row">
      <button class="btn btn--small" type="button" data-ovsave="${escapeHtml(id)}">Save overrides</button>
      <button class="btn btn--small btn--ghost" type="button" data-ovclear="${escapeHtml(id)}">Clear overrides</button>
    </div>
    <div class="hint">Overrides are stored locally in this browser. Export JSON to back them up.</div>

    ${ref.notes ? `<p class="hint">${escapeHtml(ref.notes)}</p>` : ""}
    ${aliases ? `<p class="hint"><b>Aliases:</b> ${escapeHtml(aliases)}</p>` : ""}

    ${src ? `<p><b>Sources:</b></p><ul>${src}</ul>` : `<p class="hint">No sources embedded for this item yet. Add sources in the catalog or via a Reference Pack.</p>`}
  `;

  document.getElementById("helpTitle").textContent = it.name;
  document.getElementById("helpBody").innerHTML = body;
  openModal("helpModal");
}

function summarizeRef(it, profile){
  const ref = resolveRef(it, profile, null);
  return { targetLabel: ref.targetLabel, ulLabel: ref.ulLabel };
}

function derive(){
  // rebuild library summaries for current profile
  library = rebuildLibrary();

  const stackRows = computeStackRows({ state, library });
  const kpis = computeKpis(stackRows);
  const alerts = computeAlerts(stackRows);
  const importWarnings = (state._lastImportWarnings||[]);
  const issueCount = alerts.filter(a => a.level === "warn" || a.level === "bad").length + (importWarnings.length ? 1 : 0);

  const setupChecklist = computeSetupChecklist({ state, stackRows, library });

  const libraryItems = library.items
    .map(it => ({ ...it, refSummary: summarizeRef(it, state.profile), isCustom: it.id.startsWith("custom_") || it.isCustom }))
    .sort((a,b) => a.name.localeCompare(b.name));

  const aboutHtml = `
    <p><b>NutriStack Analyzer</b> is a local-first stack tracker: you log diet (food) + supplements and it compares totals to reference targets and upper limits.</p>
    <ul>
      <li><b>Ingredient-first library</b> (vitamins, minerals, ergogenics, nootropics).
          <b>Templates</b> group common multi-ingredient products (e.g., B-complex) without duplicating single nutrients.</li>
      <li><b>Reference pack</b> lets you import authoritative targets/ULs (no file-per-item required).</li>
      <li><b>Athlete mode</b> hides restricted/high-risk items by default and surfaces supplement-risk guidance.</li>
      <li><b>Everything stays local</b> in your browser (export/import JSON for backups).</li>
    </ul>
    <p><b>Targets & ULs</b>: many vitamins/minerals require a reference pack to show exact age/sex/life‑stage targets. Your Profile selects the correct value once those references exist.</p>
    <p class="hint">Suggested references: <a href="https://ods.od.nih.gov/factsheets/list-all/" target="_blank" rel="noopener">NIH ODS Fact Sheets</a> and <a href="https://www.ausport.gov.au/ais/nutrition/supplements" target="_blank" rel="noopener">AIS Sports Supplements</a>.</p>
    <p class="hint">Educational tool only. Not medical advice.</p>
  `;

  return {
    kpis,
    alerts,
    issueCount,
    setupChecklist,
    importWarnings,
    devWarnings: isDevMode() ? (library.warnings || []) : [],
    stackRows,
    libraryItems,
    aboutHtml,
    jsonText: lastExportJson,
    historyPointsForSelected: (id) => historyPoints(id),
  };
}

function computeSetupChecklist({ state, stackRows, library }){
  const steps = [];
  const hasStack = stackRows.length > 0;
  const hasAge = Number.isFinite(state.profile?.age) && state.profile.age > 0;
  const hasWeight = Number.isFinite(state.profile?.weightKg) && state.profile.weightKg > 0;
  const micronutrientsInStack = stackRows.filter(r => r.category === "vitamin" || r.category === "mineral");
  const microsWithTargets = micronutrientsInStack.filter(r => r.target !== null || r.ul !== null);
  const hasRefs = micronutrientsInStack.length ? (microsWithTargets.length / micronutrientsInStack.length) >= 0.3 : Object.keys(state.library?.overrides||{}).length > 0;

  steps.push({
    ok: hasStack,
    title: "Add items to your stack",
    detail: "Add nutrients/supplements you want to track (food + supplement amounts).",
    action: { label: "Go to Stack", tab: "stack" }
  });

  steps.push({
    ok: hasAge,
    title: "Optional: add your age",
    detail: "Age changes many vitamin/mineral targets. If you skip it, the app uses a generic adult default.",
    action: { label: "Go to Profile", tab: "profile" }
  });

  steps.push({
    ok: hasWeight,
    title: "Optional: add body weight",
    detail: "Some sport protocols are mg/kg or g/kg. Weight unlocks those calculators.",
    action: { label: "Go to Profile", tab: "profile" }
  });

  steps.push({
    ok: hasRefs,
    title: "Optional: load reference targets (DRIs/ULs)",
    detail: "Profile alone doesn’t create targets — you also need reference values. Import a Reference Pack or set custom targets per item.",
    action: { label: "Open Reference Pack", modal: "refsModal" }
  });

  const athleteMode = !!state.settings?.athleteMode;
  steps.push({
    ok: true,
    title: "Choose your library view",
    detail: athleteMode ? "Athlete Mode is ON (high‑risk items hidden)." : "Athlete Mode is OFF (shows full library).",
    action: { label: "Go to Settings", tab: "settings" }
  });

  return steps;
}

function computeKpis(rows){
  const tracked = rows.length;
  const withTargets = rows.filter(r => r.target !== null).length;
  const adequate = rows.filter(r => r.status === "ok").length;
  const nearUl = rows.filter(r => r.pctUl !== null && r.pctUl >= 0.8).length;
  const aboveUl = rows.filter(r => r.pctUl !== null && r.pctUl >= 1).length;
  const missingRefs = rows.filter(r => (r.category === "vitamin" || r.category === "mineral") && r.target === null).length;

  return [
    { k: "Items tracked", v: String(tracked), s: "In your stack" },
    { k: "Adequate", v: String(adequate), s: "Meets threshold" },
    { k: "Near UL", v: String(nearUl), s: aboveUl ? `${aboveUl} above UL` : "Safety ceiling proximity" },
    { k: "Targets present", v: `${withTargets}/${tracked}`, s: missingRefs ? `${missingRefs} missing micronutrient refs` : "—" },
  ];
}

function computeAlerts(rows){
  const out = [];

  // Optional unlocks
  if (!(Number.isFinite(state.profile.weightKg) && state.profile.weightKg > 0)){
    const needing = rows.filter(r => r.needsWeight);
    if (needing.length){
      const needWeight = needing.slice(0,3).map(r => r.name).join(", ");
      out.push({
        level:"warn",
        title:"Optional: add body weight",
        detail: `Unlocks mg/kg or g/kg targets for: ${needWeight}${needing.length>3?"…": ""}.`,
      });
    }
  }
  if (!(Number.isFinite(state.profile.heightCm) && state.profile.heightCm > 0)){
    out.push({ level:"warn", title:"Optional: add height", detail:"Used for BMI (a common clinician metric)." });
  }

  // Safety + adequacy signals
  for (const r of rows){
    if (r.pctUl !== null && r.pctUl >= 1){
      out.push({ level:"bad", title:`${r.name} above UL`, detail:`Total is ${Math.round(r.pctUl*100)}% of UL.` });
      continue;
    }
    if (r.pctUl !== null && r.pctUl >= 0.8){
      out.push({ level:"warn", title:`${r.name} near UL`, detail:`Currently ${Math.round(r.pctUl*100)}% of UL. ${r.ulScope === "supp" ? "UL applies to supplements only." : ""}` });
    }
    if (r.target !== null && r.pctTarget !== null && r.status !== "ok" && r.pctTarget < 0.8){
      out.push({ level: r.pctTarget < 0.5 ? "bad" : "warn", title:`${r.name} below target`, detail:`Currently ${Math.round(r.pctTarget*100)}% of target.` });
    }
  }

  // Targets not showing? make this crystal-clear and aggregated
  const micros = rows.filter(r => r.category === "vitamin" || r.category === "mineral");
  const missingMicros = micros.filter(r => r.target === null && r.ul === null);
  if (micros.length && missingMicros.length){
    const examples = missingMicros.slice(0,5).map(r => r.name).join(", ");
    out.push({
      level:"warn",
      title:`Targets/ULs not loaded for ${missingMicros.length} micronutrients`,
      detail:`Your Profile selects targets once reference values exist. To add them: open Settings → Reference Pack (or set a custom target in an item’s ⓘ). Example(s): ${examples}${missingMicros.length>5?"…":""}`,
    });
  }

  // Import warnings in state
  if ((state._lastImportWarnings||[]).length){
    out.push({ level:"warn", title:"Import warnings", detail:"Some lines couldn't be parsed or matched. Open Guidance for details." });
  }

  return out.slice(0, 20);
}

function computeStackRows({ state, library }){
  const rows = [];
  for (const [id, entry] of Object.entries(state.stack.entries || {})){
    const it = library.map.get(id);
    if (!it) continue;
    if (it.category === "bundle" || it.kind === "bundle") continue;
    const food = numOrZero(entry.food);
    const supp = numOrZero(entry.supp);
    const total = food + supp;

    const ref = resolveRef(it, state.profile, entry);
    const target = ref.targetValue;
    const ul = ref.ulValue;
    const needsWeight = !!ref.needsWeight;

    const pctTarget = (target && target>0) ? (total/target) : null;
    const ulDenom = (ul && ul>0) ? ul : null;
    const ulNumer = (ref.ulScope === "supp") ? supp : total;
    const pctUl = (ulDenom && ulNumer>=0) ? (ulNumer/ulDenom) : null;

    const dp = decideDp(it.unit);

    const statusInfo = statusFor({ pctTarget, pctUl, targetExists: target!==null, ulExists: ul!==null, settings: state.settings });

    rows.push({
      id,
      name: it.name,
      category: it.category,
      unit: it.unit,
      food, supp, total,
      target,
      targetLabel: ref.targetLabel,
      pctTarget,
      ul: ul,
      ulLabel: ref.ulLabel,
      ulForBar: (ref.ulScope === "supp") ? null : ul, // range bar uses total-scope UL only
      ulScope: ref.ulScope,
      pctUl,
      dp,
      needsWeight,
      status: statusInfo.status,
      statusLabel: statusInfo.label,
    });
  }

  // stable sort by category then name
  const catOrder = { vitamin: 1, mineral: 2, ergogenic: 3, nootropic: 4 };
  rows.sort((a,b) => (catOrder[a.category]||99)-(catOrder[b.category]||99) || a.name.localeCompare(b.name));
  return rows;
}

function decideDp(unit){
  // Display precision should match unit scale.
  // NOTE: Don't use substring matching ("mg" contains "g"), or you'll get noisy decimals.
  const u = String(unit || "").trim().toLowerCase();
  if (u === "g" || u === "kg") return 2;
  // mg/mcg/iu/etc are usually whole-number displays in this UI.
  return 0;
}

function statusFor({ pctTarget, pctUl, settings }){
  if (pctUl !== null){
    if (pctUl >= 1) return { status:"bad", label:"Over UL" };
    if (pctUl >= 0.8) return { status:"warn", label:"Near UL" };
  }
  if (pctTarget !== null){
    const threshold = settings.adequacyMode === "strict" ? 1 : 0.8;
    if (pctTarget >= threshold) return { status:"ok", label:"OK" };
    if (pctTarget < threshold*0.6) return { status:"bad", label:"Low" };
    return { status:"warn", label:"Low" };
  }
  return { status:"", label:"—" };
}

function resolveRef(it, profile, entry){
  const r = it.ref || {};
  const age = numOrNull(profile.age) ?? 30;
  const sex = profile.sex || "male";
  const weightKg = numOrNull(profile.weightKg);

  // Additional metadata the UI can use to coach the user.
  let targetType = r.targetType || null;
  let needsWeight = false;
  let protocolLabel = null;

  // target
  let targetValue = null;
  let targetLabel = null;
  let notes = r.targetNote || r.notes || "";

  if (r.targetByAgeSex){
    const rule = r.targetByAgeSex.find(x => age >= x.minAge && age <= x.maxAge);
    if (rule){
      let v = null;
      if (profile.lactating && rule.lactating != null) v = rule.lactating;
      else if (profile.pregnant && rule.pregnant != null) v = rule.pregnant;
      else v = (sex === "female" ? rule.female : rule.male);
      targetValue = (v != null ? Number(v) : null);
      targetLabel = targetValue !== null ? `${targetValue} ${it.unit}` : null;
    }
  } else if (profile.lactating && r.targetLactating != null){
    targetValue = r.targetLactating;
    targetLabel = `${targetValue} ${it.unit}`;
  } else if (profile.pregnant && r.targetPregnant != null){
    targetValue = r.targetPregnant;
    targetLabel = `${targetValue} ${it.unit}`;
  } else if (sex === "female" && r.targetFemale != null){
    targetValue = r.targetFemale;
    targetLabel = `${targetValue} ${it.unit}`;
  } else if (sex === "male" && r.targetMale != null){
    targetValue = r.targetMale;
    targetLabel = `${targetValue} ${it.unit}`;
  }

  if (targetValue === null && r.targetRange){
    const [lo, hi] = r.targetRange;
    targetValue = (lo + hi) / 2;
    targetLabel = `${lo}–${hi} ${it.unit}`;
    notes = notes || r.targetNote || "Range shown; midpoint used for %.";
  }

  if (targetValue === null && r.perKgRangeMg){
    const [lo, hi] = r.perKgRangeMg;
    const w = weightKg;
    targetType = targetType || "perKg";
    needsWeight = (w == null);
    if (w == null){
      targetLabel = `${lo}–${hi} mg/kg (add weight to compute)`;
    } else {
      const mid = (lo+hi)/2;
      targetValue = mid * w;
      const loAbs = lo * w;
      const hiAbs = hi * w;
      // Present both absolute and per-kg range so the user understands what it means.
      targetLabel = `${fmt(loAbs,0)}–${fmt(hiAbs,0)} ${it.unit} (${lo}–${hi} mg/kg)`;
      notes = notes || "Per-kg range; midpoint used for %.";
    }
  }
  if (targetValue === null && r.perKgRangeG){
    const [lo, hi] = r.perKgRangeG;
    const w = weightKg;
    targetType = targetType || "perKg";
    needsWeight = (w == null);
    if (w == null){
      targetLabel = `${lo}–${hi} g/kg (add weight to compute)`;
    } else {
      const mid = (lo+hi)/2;
      targetValue = mid * w;
      const loAbs = lo * w;
      const hiAbs = hi * w;
      targetLabel = `${fmt(loAbs,2)}–${fmt(hiAbs,2)} ${it.unit} (${lo}–${hi} g/kg)`;
      notes = notes || "Per-kg range; midpoint used for %.";
    }
  }

  // Protocol targets (ergogenics, timing-based supplements, etc.).
  // These are often expressed as mg/kg, g/kg, or g/day.
  if (targetValue === null && r.protocol && Array.isArray(r.protocol.range)){
    const unit = String(r.protocol.unit || "").trim();
    const [lo, hi] = r.protocol.range;
    if (Number.isFinite(Number(lo)) && Number.isFinite(Number(hi))){
      const perKg = /\/kg$/i.test(unit);
      const perDay = /\/(day|d)$/i.test(unit);
      let baseUnit = unit;
      let loAbs = Number(lo);
      let hiAbs = Number(hi);
      if (perKg){
        baseUnit = unit.replace(/\s*\/kg$/i, "");
        needsWeight = (weightKg == null);
        targetType = targetType || "protocol";
        if (weightKg != null){
          loAbs = loAbs * weightKg;
          hiAbs = hiAbs * weightKg;
        } else {
          // Can't compute an absolute recommendation yet.
          protocolLabel = `${lo}–${hi} ${unit} (add weight to compute)`;
        }
      } else if (perDay){
        baseUnit = unit.replace(/\s*\/(day|d)$/i, "");
        targetType = targetType || "protocol";
      }

      // If we were able to compute absolute range, try to convert it into this item's unit.
      if (!protocolLabel && (!perKg || weightKg != null)){
        const loConv = normalizeToUnit(loAbs, baseUnit, it.unit);
        const hiConv = normalizeToUnit(hiAbs, baseUnit, it.unit);
        const ok = loConv.ok && hiConv.ok;
        const loOut = ok ? loConv.value : loAbs;
        const hiOut = ok ? hiConv.value : hiAbs;
        const outUnit = ok ? it.unit : baseUnit;
        protocolLabel = `${fmt(loOut,0)}–${fmt(hiOut,0)} ${outUnit}${perKg ? ` (${lo}–${hi} ${unit})` : perDay ? ` (${lo}–${hi} ${unit})` : ""}`;

        // Use midpoint for percent/visualizers if the user wants protocol targets displayed.
        if (state?.settings?.showProtocolTargets !== false){
          targetValue = (loOut + hiOut) / 2;
          targetLabel = protocolLabel;
          notes = notes || "Protocol range shown; midpoint used for %.";
        } else {
          targetLabel = protocolLabel;
        }
      }
    }
  }

  // Adjustments
  if (targetValue !== null && Array.isArray(r.adjustments)){
    for (const adj of r.adjustments){
      if (adj?.if && profile[adj.if]){
        targetValue += Number(adj.add || 0);
      }
    }
  }

  // Smoker adjustment (e.g., vitamin C)
  if (targetValue !== null && profile.smoker && Number.isFinite(Number(r.smokerAdjustmentMg))){
    targetValue += Number(r.smokerAdjustmentMg);
    notes = notes ? `${notes} Smokers: +${Number(r.smokerAdjustmentMg)} ${it.unit}/day.` : `Smokers: +${Number(r.smokerAdjustmentMg)} ${it.unit}/day.`;
  }

  // Refresh label if it was a single-number label (not a range/protocol)
  if (targetValue !== null && targetLabel && !targetLabel.includes("–") && !/mg\/kg|g\/kg/i.test(targetLabel)){
    targetLabel = `${targetValue} ${it.unit}`;
  }

  // UL
// UL
  let ulValue = null;
  let ulLabel = null;
  let ulScope = r.ulScope || "total";

  if (r.ulByAge){
    const rule = r.ulByAge.find(x => age >= x.minAge && age <= x.maxAge);
    if (rule){
      ulValue = rule.value;
      ulLabel = `${ulValue} ${it.unit}`;
    }
  } else if (r.ul != null){
    ulValue = r.ul;
    ulLabel = `${ulValue} ${it.unit}`;
  }

  if (!ulLabel && r.ulNote) {
    // keep note; label may still be null
  }

  // Notes
  if (r.ulNote){
    notes = notes ? `${notes} ${r.ulNote}` : r.ulNote;
  }

  return {
    targetValue,
    targetLabel,
    targetType,
    needsWeight,
    protocolLabel,
    ulValue,
    ulLabel,
    ulScope,
    notes,
  };
}

function historyPoints(id){
  if (!id) return [];
  const dates = Object.keys(state.history.dates || {}).sort().slice(-14);
  return dates.map(d => {
    const entry = state.history.dates[d]?.entries?.[id];
    return { xLabel: d, yValue: entry?.total ?? 0 };
  });
}

function render(){
  const derived = derive();
  ui.render({ state, library, derived });
}

function numOrZero(x){
  const n = Number(x);
  return Number.isFinite(n) ? n : 0;
}
function numOrNull(x){
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}
function escapeHtml(s){
  return String(s ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}
