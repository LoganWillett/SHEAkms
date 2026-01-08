import { fmt, pct, round, drawBarChart, drawRangeBar, drawHistory, bmi } from "./calcs.js";
import { HELP } from "./helpContent.js";

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

export function setupUI({
  onTabChange,
  onSave,
  onReset,
  onExportJson,
  onImportTextModal,
  onHelp,
  onAbout,
  onAddFromLibrary,
  onClearStack,
  onLogToday,
  onCreateCustomOpen,
  onApplyImport,
  onLoadJson,
  onCopyJson,
  onClearImport,
  onApplyRefsOpen,
  onApplyRefs,
  onClearAll,
  onIssues,
  onCreateCustom,
  onSelectItem,
  onStackChange,
  onLibraryAdd,
  onLibraryInfo,
  onStackInfo,
  onStackRemove,
  onSetOverride,
}){
  // Tabs
  const nav = $("#tabNav");
  nav.addEventListener("click", (e) => {
    const btn = e.target.closest(".tabbtn");
    if (!btn) return;
    setActiveTab(btn.dataset.tab);
    onTabChange?.(btn.dataset.tab);
  });

  // Lightweight status helper for inline validation inside UI handlers
  function quickStatus(msg, type=""){
    const el = document.getElementById("status");
    if (!el) return;
    el.textContent = msg || "";
    el.classList.remove("error","ok");
    if (type === "error") el.classList.add("error");
    if (type === "ok") el.classList.add("ok");
  }

  // Buttons
  $("#btnSave").addEventListener("click", () => onSave?.());
  $("#btnReset").addEventListener("click", () => onReset?.());
  $("#btnExportJson").addEventListener("click", () => onExportJson?.());
  $("#btnImportText").addEventListener("click", () => onImportTextModal?.());
  $("#btnHelp").addEventListener("click", () => onHelp?.("global.howto"));
  $("#btnAbout").addEventListener("click", () => onAbout?.());
  $("#btnAddFromLibrary").addEventListener("click", () => onAddFromLibrary?.());
  $("#btnClearStack").addEventListener("click", () => onClearStack?.());
  $("#btnLogToday").addEventListener("click", () => onLogToday?.());
  $("#btnNewCustom").addEventListener("click", () => onCreateCustomOpen?.());
  $("#btnEditRefs").addEventListener("click", () => onApplyRefsOpen?.());
  $("#btnApplyImport").addEventListener("click", () => onApplyImport?.());
  $("#btnLoadJson").addEventListener("click", () => onLoadJson?.());
  $("#btnCopyJson").addEventListener("click", () => onCopyJson?.());
  $("#btnClearImport").addEventListener("click", () => onClearImport?.());
  $("#btnApplyRefs").addEventListener("click", () => onApplyRefs?.());
  $("#btnClearAll").addEventListener("click", () => onClearAll?.());
  $("#btnIssues").addEventListener("click", () => onIssues?.());

  // Search/filter controls
  $("#stackSearch").addEventListener("input", () => onStackChange?.());
  $("#stackFilterCategory").addEventListener("change", () => onStackChange?.());
  $("#libSearch").addEventListener("input", () => onStackChange?.());
  $("#libCategory").addEventListener("change", () => onStackChange?.());
  $("#libType").addEventListener("change", () => onStackChange?.());
  $("#libGroup").addEventListener("change", () => onStackChange?.());
  $("#libShowRestricted").addEventListener("change", () => onStackChange?.());
  $("#libShowNiche").addEventListener("change", () => onStackChange?.());

  // Selected item
  $("#selectedItem").addEventListener("change", (e) => onSelectItem?.(e.target.value));

  // Profile inputs
  for (const id of ["sex","age","weightKg","heightCm","context","caffeineHabit","goalProteinG","goalCalories","goalWaterL"]){
    const el = $("#"+id);
    el.addEventListener("input", () => onStackChange?.());
    el.addEventListener("change", () => onStackChange?.());
  }
  for (const id of ["smoker","pregnant","lactating"]){
    $("#"+id).addEventListener("change", () => onStackChange?.());
  }
  $("#notes").addEventListener("input", () => onStackChange?.());
  $("#adequacyMode").addEventListener("change", () => onStackChange?.());
  $("#showUnits").addEventListener("change", () => onStackChange?.());
  const gm = document.getElementById("guidanceMode");
  if (gm) gm.addEventListener("change", () => onStackChange?.());
  $("#athleteMode").addEventListener("change", () => onStackChange?.());

  // Help handlers for ⓘ buttons
  document.addEventListener("click", (e) => {
    const hb = e.target.closest("[data-help]");
    if (hb){
      onHelp?.(hb.dataset.help);
      return;
    }
    const close = e.target.closest("[data-close]");
    if (close){
      closeModal(close.dataset.close);
    }

    const gt = e.target.closest("[data-goto]");
    if (gt){
      const tab = gt.dataset.goto;
      const btn = document.querySelector(`.tabbtn[data-tab="${tab}"]`);
      if (btn) btn.click();
      return;
    }
    const om = e.target.closest("[data-openmodal]");
    if (om){
      openModal(om.dataset.openmodal);
      return;
    }

    const s = e.target.closest("[data-ovsave]");
    if (s){
      const id = s.dataset.ovsave;
      const tRaw = document.getElementById("ovTarget")?.value ?? "";
      const uRaw = document.getElementById("ovUl")?.value ?? "";

      // IMPORTANT: Blank means "don't change" (so users don't accidentally write 0).
      const t = parseOptionalNumber(tRaw);
      const u = parseOptionalNumber(uRaw);

      // If the user typed something but it isn't a number, tell them instead of silently ignoring.
      if (String(tRaw).trim() && t === undefined){
        quickStatus("Target override must be a number (or leave blank to keep current).", "error");
        return;
      }
      if (String(uRaw).trim() && u === undefined){
        quickStatus("UL override must be a number (or leave blank to keep current).", "error");
        return;
      }

      const refPatch = {};
      if (t !== undefined){
        refPatch.targetType = "Custom";
        refPatch.targetMale = t;
        refPatch.targetFemale = t;
      }
      if (u !== undefined){
        refPatch.ul = u;
      }

      if (Object.keys(refPatch).length === 0){
        // Nothing to save; avoid creating a confusing empty override.
        quickStatus("Nothing to save. Enter a target and/or UL, or click Clear.", "ok");
        return;
      }

      onSetOverride?.(id, { ref: refPatch });
      return;
    }
    const c = e.target.closest("[data-ovclear]");
    if (c){
      onSetOverride?.(c.dataset.ovclear, null);
      return;
    }
  });

  $("#btnCreateCustom").addEventListener("click", () => onCreateCustom?.());

  // Canvas resize: keep crisp
  window.addEventListener("resize", () => {
    // render will redraw with current state (caller should call render).
    onStackChange?.();
  });

  // Default tab
  setActiveTab("overview");

  function quickStatus(msg, type=""){
    const el = document.getElementById("status");
    if (!el) return;
    el.textContent = msg || "";
    el.classList.remove("error","ok");
    if (type === "error") el.classList.add("error");
    if (type === "ok") el.classList.add("ok");
  }

  function setActiveTab(tab){
    $$(".tabbtn", nav).forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    $$(".tab").forEach(s => s.classList.toggle("active", s.id === "tab-"+tab));
  }

  return {
    setStatus: (msg, type="") => {
      const el = $("#status");
      el.textContent = msg || "";
      el.classList.remove("error","ok");
      if (type === "error") el.classList.add("error");
      if (type === "ok") el.classList.add("ok");
    },
    setDirty: (dirty) => {
      const pill = $("#pillDirty");
      if (dirty){
        pill.textContent = "Unsaved";
        pill.classList.remove("good");
        pill.classList.add("bad");
      } else {
        pill.textContent = "Saved";
        pill.classList.remove("bad");
        pill.classList.add("good");
      }
    },
    openModal,
    closeModal,
    render,
  };

  function render({ state, library, derived }){
    // Profile inputs
    $("#sex").value = state.profile.sex || "male";
    $("#age").value = state.profile.age ?? "";
    $("#weightKg").value = state.profile.weightKg ?? "";
    $("#heightCm").value = state.profile.heightCm ?? "";
    $("#context").value = state.profile.context || "general";
    $("#caffeineHabit").value = state.profile.caffeineHabit || "med";
    $("#smoker").checked = !!state.profile.smoker;
    $("#pregnant").checked = !!state.profile.pregnant;
    $("#lactating").checked = !!state.profile.lactating;

    $("#goalProteinG").value = state.profile.goalProteinG ?? "";
    $("#goalCalories").value = state.profile.goalCalories ?? "";
    $("#goalWaterL").value = state.profile.goalWaterL ?? "";
    $("#notes").value = state.notes || "";

    $("#adequacyMode").value = state.settings.adequacyMode || "practical";
    $("#showUnits").value = state.settings.showUnits || "yes";
    const gm = document.getElementById("guidanceMode");
    if (gm) gm.value = state.settings.guidanceMode || "performance";
    $("#athleteMode").checked = !!state.settings.athleteMode;

    // KPIs
    const kpis = $("#kpis");
    kpis.innerHTML = "";
    for (const k of derived.kpis){
      kpis.appendChild(kpiCard(k.k, k.v, k.s));
    }

    // Alerts
    const alerts = $("#alerts");
    alerts.innerHTML = "";
    for (const a of derived.alerts){
      const div = document.createElement("div");
      div.className = "check " + (a.level || "");
      div.innerHTML = `<div style="font-weight:800;">${escapeHtml(a.title)}</div><div class="hint">${escapeHtml(a.detail || "")}</div>`;
      alerts.appendChild(div);
    }
    if (!derived.alerts.length){
      const div = document.createElement("div");
      div.className = "check good";
      div.innerHTML = `<div style="font-weight:800;">No alerts</div><div class="hint">Looks good based on your current settings.</div>`;
      alerts.appendChild(div);
    }

    // Setup checklist (guidance-first)
    const sc = $("#setupChecklist");
    if (sc){
      sc.innerHTML = "";
      for (const step of (derived.setupChecklist || [])){
        sc.appendChild(checkItem(step));
      }
    }

    // Guidance pill
    $("#btnIssues").textContent = `Guidance: ${derived.issueCount}`;

    // Stack table
    renderStackTable({ rows: derived.stackRows, showUnits: state.settings.showUnits });

    // Library table
    renderLibraryTable({ items: derived.libraryItems, state, derived });

    // Selected item options
    const sel = $("#selectedItem");
    sel.innerHTML = "";
    const ids = derived.stackRows.map(r => r.id);
    if (!ids.length){
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "— Add items to your stack —";
      sel.appendChild(opt);
    } else {
      for (const r of derived.stackRows){
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = r.name;
        sel.appendChild(opt);
      }
    }
    const selected = state.stack.selectedId && ids.includes(state.stack.selectedId) ? state.stack.selectedId : (ids[0] || "");
    if (selected) sel.value = selected;

    // Charts
    drawCharts({ state, derived, selectedId: selected });

    // Calculators outputs
    renderCalculators({ state, derived });

    // About modal body set once
    $("#aboutBody").innerHTML = derived.aboutHtml;

    // JSON box
    if (derived.jsonText !== null){
      $("#jsonBox").value = derived.jsonText;
    }
  }

  function renderStackTable({ rows, showUnits }){
    const tbody = $("#stackTbody");
    tbody.innerHTML = "";

    const search = ($("#stackSearch").value || "").toLowerCase().trim();
    const cat = $("#stackFilterCategory").value || "all";

    const filtered = rows.filter(r => {
      const okSearch = !search || r.name.toLowerCase().includes(search);
      const okCat = (cat === "all") || (r.category === cat);
      return okSearch && okCat;
    });

    for (const r of filtered){
      const tr = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.innerHTML = `<div style="display:flex; align-items:center; gap:8px;">
        <div style="font-weight:900;">${escapeHtml(r.name)}</div>
        <span class="badge">${escapeHtml(labelCategory(r.category))}</span>
        ${showUnits === "yes" ? `<span class="badge">${escapeHtml(r.unit || "")}</span>` : ""}
      </div>`;
      tr.appendChild(nameCell);

      tr.appendChild(numCell(editableInput(r.id, "food", r.food)));
      tr.appendChild(numCell(editableInput(r.id, "supp", r.supp)));
      tr.appendChild(numCell(fmt(r.total, r.dp)));

      const stripUnit = (lab) => {
        if (!lab) return lab;
        if (showUnits === "yes") return lab;
        // Most labels are formatted like "75 mg".
        return lab.replace(new RegExp(`\\s*${escapeReg(r.unit||"")}\\s*$`, "i"), "").trim();
      };
      tr.appendChild(numCell(stripUnit(r.targetLabel) || "—"));
      tr.appendChild(numCell(r.pctTarget !== null ? pct(r.pctTarget, 0) : "—"));

      tr.appendChild(numCell(stripUnit(r.ulLabel) || "—"));
      tr.appendChild(numCell(r.pctUl !== null ? pct(r.pctUl, 0) : "—"));

      const statusCell = document.createElement("td");
      statusCell.innerHTML = `<span class="badge ${statusClass(r.status)}">${escapeHtml(r.statusLabel)}</span>`;
      tr.appendChild(statusCell);

      const act = document.createElement("td");
      act.innerHTML = `
        <button class="btn btn--small btn--ghost" data-stackinfo="${r.id}" type="button">ⓘ</button>
        <button class="btn btn--small btn--ghost" data-stackremove="${r.id}" type="button">Remove</button>
      `;
      tr.appendChild(act);

      tbody.appendChild(tr);
    }

    // bind cell events
    tbody.querySelectorAll("input[data-stackedit]").forEach(inp => {
      inp.addEventListener("input", (e) => {
        const [id, field] = e.target.dataset.stackedit.split("|");
        onStackChange?.({ type:"edit", id, field, value: e.target.value });
      });
    });
    tbody.querySelectorAll("[data-stackremove]").forEach(btn => {
      btn.addEventListener("click", () => onStackRemove?.(btn.dataset.stackremove));
    });
    tbody.querySelectorAll("[data-stackinfo]").forEach(btn => {
      btn.addEventListener("click", () => onStackInfo?.(btn.dataset.stackinfo));
    });
  }

  function renderLibraryTable({ items, state, derived }){
    const tbody = $("#libTbody");
    tbody.innerHTML = "";

    const search = ($("#libSearch").value || "").toLowerCase().trim();
    const type = $("#libType").value || "compound";
    const cat = $("#libCategory").value || "all";
    const showRestricted = !!$("#libShowRestricted").checked;
    const showNiche = !!$("#libShowNiche").checked;

    const typeOk = (it) => {
      if (type === "all") return true;
      if (type === "bundle") return (it.category === "bundle" || it.kind === "bundle");
      // compounds
      return !(it.category === "bundle" || it.kind === "bundle");
    };

    // Base filter (for building group dropdown)
    const base = items.filter(it => {
      const okType = typeOk(it);
      const okCat = (cat === "all") || it.category === cat;
      const okRestricted = showRestricted || !it.flags?.restricted;
      const okNiche = showNiche || !it.flags?.niche;
      return okType && okCat && okRestricted && okNiche;
    });

    // Group dropdown options (based on base filter)
    const groupSel = $("#libGroup");
    const prevGroup = groupSel.value || "all";
    const groups = Array.from(new Set(base.map(it => it.group || "Other"))).sort((a,b)=>a.localeCompare(b));
    groupSel.innerHTML = `<option value="all">All groups</option>` + groups.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
    if (groups.includes(prevGroup)) groupSel.value = prevGroup; else groupSel.value = "all";
    const grp = groupSel.value || "all";

    const filtered = base.filter(it => {
      const okGroup = grp === "all" || (it.group || "Other") === grp;
      if (!okGroup) return false;
      if (!search) return true;
      const hay = [it.name, ...(it.aliases||[])].join(" ").toLowerCase();
      return hay.includes(search);
    });

    const order = { vitamin: 1, mineral: 2, ergogenic: 3, nootropic: 4, bundle: 5 };
    filtered.sort((a,b) => {
      const oa = order[a.category] || 99;
      const ob = order[b.category] || 99;
      if (oa !== ob) return oa - ob;
      const ga = (a.group || "Other");
      const gb = (b.group || "Other");
      const g = ga.localeCompare(gb);
      if (g) return g;
      return a.name.localeCompare(b.name);
    });

    const badgeHtml = (it) => {
      const parts = [];
      if (it.isCustom) parts.push('<span class="badge">Custom</span>');
      if (it.flags?.restricted) parts.push('<span class="badge badge--warn">Restricted</span>');
      if (it.category === "bundle" || it.kind === "bundle") parts.push('<span class="badge badge--template">Template</span>');
      return parts.join(" ");
    };

    const evidenceHtml = (it) => {
      if (it.category === "bundle" || it.kind === "bundle") return "—";
      if (!it.evidence) return "—";
      const sys = it.evidence.system || "";
      const grade = it.evidence.grade || it.evidence.label || "";
      const txt = (sys + (grade ? " " + grade : "")).trim();
      return txt ? `<span class="badge badge--evidence">${escapeHtml(txt)}</span>` : "—";
    };

    let lastKey = "";
    for (const it of filtered){
      const key = `${it.category}||${it.group || "Other"}`;
      if (key !== lastKey){
        lastKey = key;
        const trh = document.createElement("tr");
        trh.className = "groupRow";
        trh.innerHTML = `<td colspan="8"><b>${escapeHtml(labelCategory(it.category))}</b> — ${escapeHtml(it.group || "Other")}</td>`;
        tbody.appendChild(trh);
      }

      const tr = document.createElement("tr");

      const name = document.createElement("td");
      name.innerHTML = `<div class="itemCell">
        <div class="itemTitle">${escapeHtml(it.name)}</div>
        <div class="itemBadges">${badgeHtml(it)}</div>
      </div>`;
      tr.appendChild(name);

      const catTd = document.createElement("td");
      catTd.style.textAlign = "left";
      catTd.textContent = labelCategory(it.category);
      tr.appendChild(catTd);

      const grpTd = document.createElement("td");
      grpTd.style.textAlign = "left";
      grpTd.textContent = it.group || "";
      tr.appendChild(grpTd);

      const unit = document.createElement("td");
      unit.style.textAlign = "left";
      unit.textContent = it.unit || "";
      tr.appendChild(unit);

      const ev = document.createElement("td");
      ev.style.textAlign = "left";
      ev.innerHTML = evidenceHtml(it);
      tr.appendChild(ev);

      // Targets/UL only apply to compounds with refs
      tr.appendChild(numCell((it.category === "bundle" || it.kind === "bundle") ? "—" : (it.refSummary?.target || "—")));
      tr.appendChild(numCell((it.category === "bundle" || it.kind === "bundle") ? "—" : (it.refSummary?.ul || "—")));

      const act = document.createElement("td");
      const addLabel = (it.category === "bundle" || it.kind === "bundle") ? "Add template" : "Add";
      act.innerHTML = `
        <button class="btn btn--small" data-libadd="${it.id}" type="button">${addLabel}</button>
        <button class="btn btn--small btn--ghost" data-libinfo="${it.id}" type="button">ⓘ</button>
      `;
      tr.appendChild(act);

      tbody.appendChild(tr);
    }

    tbody.querySelectorAll("[data-libadd]").forEach(btn => {
      btn.addEventListener("click", () => onLibraryAdd?.(btn.dataset.libadd));
    });
    tbody.querySelectorAll("[data-libinfo]").forEach(btn => {
      btn.addEventListener("click", () => onLibraryInfo?.(btn.dataset.libinfo));
    });
  }

  function drawCharts({ state, derived, selectedId }){
    // adequacy
    const adequacyCtx = $("#chartAdequacy").getContext("2d");
    const chartItems = derived.stackRows
      .filter(r => r.pctTarget !== null)
      .slice(0, 16);

    drawBarChart(adequacyCtx, chartItems, {
      title: "",
      labelAccessor: r => r.name.length>18 ? r.name.slice(0,18)+"…" : r.name,
      valueAccessor: r => r.pctTarget,
      maxValue: 2, // show up to 200% as full width
      displayAccessor: r => r.pctTarget === null ? "—" : `${Math.round(r.pctTarget*100)}%`,
    });

    // split chart (food vs supp)
    const splitCtx = $("#splitChart").getContext("2d");
    drawSplitBars(splitCtx, derived.stackRows.slice(0, 18));

    // selected range + history
    const selectedRow = derived.stackRows.find(r => r.id === selectedId);
    const rangeCtx = $("#rangeBar").getContext("2d");
    if (selectedRow){
      const max = Math.max(
        1,
        (selectedRow.ul || 0) ? selectedRow.ul * 1.15 : 0,
        (selectedRow.target || 0) ? selectedRow.target * 2 : 0,
        selectedRow.total * 1.2
      );
      drawRangeBar(rangeCtx, { label: `${selectedRow.name} (${selectedRow.unit||""})`, value: selectedRow.total, target: selectedRow.target, ul: selectedRow.ulForBar, max });
    } else {
      drawRangeBar(rangeCtx, { label: "—", value: 0, target: null, ul: null, max: 1 });
    }

    const histCtx = $("#historyChart").getContext("2d");
    const points = derived.historyPointsForSelected(selectedId);
    drawHistory(histCtx, points);
  }

  function drawSplitBars(ctx, rows){
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0,0,W,H);

    const pad = 22;
    const left = 160;
    const top = 18;
    const bottom = 18;

    const list = rows.filter(r => (r.food || r.supp)).slice(0, 20);
    const rowH = (H - top - bottom) / Math.max(1, list.length);

    // background
    ctx.strokeStyle = "rgba(212,175,55,.16)";
    ctx.lineWidth = 1;
    for (let i=0;i<=4;i++){
      const x = left + (W-left-pad) * (i/4);
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, H-bottom); ctx.stroke();
    }

    for (let i=0;i<list.length;i++){
      const r = list[i];
      const y = top + i*rowH;

      const label = r.name.length>18 ? r.name.slice(0,18)+"…" : r.name;
      ctx.fillStyle = "rgba(166,176,207,.95)";
      ctx.font = "600 12px system-ui";
      ctx.fillText(label, pad, y + rowH*0.65);

      const bx = left;
      const by = y + rowH*0.25;
      const bw = W - left - pad;
      const bh = Math.max(10, rowH*0.5);

      const total = Math.max(1e-9, (r.food||0) + (r.supp||0));
      const foodFrac = (r.food||0)/total;
      const suppFrac = (r.supp||0)/total;

      // food segment
      ctx.fillStyle = "rgba(34,197,94,.25)";
      ctx.fillRect(bx, by, bw*foodFrac, bh);

      // supp segment
      ctx.fillStyle = "rgba(239,68,68,.35)";
      ctx.fillRect(bx + bw*foodFrac, by, bw*suppFrac, bh);
    }

    // legend
    ctx.fillStyle = "rgba(34,197,94,.35)";
    ctx.fillRect(pad, 4, 12, 12);
    ctx.fillStyle = "rgba(166,176,207,.95)";
    ctx.font = "700 11px system-ui";
    ctx.fillText("Food", pad+18, 14);

    ctx.fillStyle = "rgba(239,68,68,.45)";
    ctx.fillRect(pad+70, 4, 12, 12);
    ctx.fillStyle = "rgba(166,176,207,.95)";
    ctx.fillText("Supp", pad+88, 14);
  }

  function renderCalculators({ state }){
    // Caffeine
    const mgkg = safeNum($("#cafMgKg").value);
    const kg = safeNum($("#cafKg").value) || safeNum(state.profile.weightKg);
    if (mgkg && kg){
      $("#cafOut").textContent = `Dose: ~${fmt(mgkg*kg,0)} mg (at ${mgkg} mg/kg × ${fmt(kg,1)} kg).`;
    } else {
      $("#cafOut").textContent = "Enter mg/kg and a body mass (or fill Profile weight).";
    }

    // Creatine
    const load = safeNum($("#creLoad").value);
    const days = safeNum($("#creDays").value);
    const maint = safeNum($("#creMaint").value);
    const kg2 = safeNum(state.profile.weightKg);
    if (load && kg2){
      $("#creOut").textContent = `Loading example: ~${fmt(load*kg2,1)} g/day for ${fmt(days,0)} days, then maintenance ~${fmt(maint,1)} g/day.`;
    } else {
      $("#creOut").textContent = `Maintenance example: ~${fmt(maint,1)} g/day. (Fill Profile weight for loading estimate.)`;
    }

    // Carbs
    const gph = safeNum($("#carbGph").value);
    const hrs = safeNum($("#carbHours").value);
    if (gph && hrs){
      $("#carbOut").textContent = `Total during session: ~${fmt(gph*hrs,0)} g carbs (${fmt(gph,0)} g/hour × ${fmt(hrs,1)} h).`;
    } else $("#carbOut").textContent = "—";

    // BMI
    const b = bmi({ weightKg: state.profile.weightKg, heightCm: state.profile.heightCm });
    $("#bmiOut").textContent = b ? `BMI: ${fmt(b,1)}` : "Fill Profile weight + height to calculate BMI.";

    // Protein range
    const low = safeNum($("#protLow").value);
    const high = safeNum($("#protHigh").value);
    const kg3 = safeNum(state.profile.weightKg);
    if (low && high && kg3){
      $("#protOut").textContent = `Range: ~${fmt(low*kg3,0)}–${fmt(high*kg3,0)} g/day (at ${fmt(kg3,1)} kg).`;
    } else {
      $("#protOut").textContent = "Fill Profile weight to compute a per-kg range.";
    }

    // Hydration
    const sr = safeNum($("#sweatRate").value);
    const sh = safeNum($("#sweatHours").value);
    if (sr && sh){
      $("#hydroOut").textContent = `Estimated sweat loss: ~${fmt(sr*sh,1)} L (${fmt(sr,1)} L/h × ${fmt(sh,1)} h). Consider sodium needs separately.`;
    } else $("#hydroOut").textContent = "—";
  }

  function kpiCard(k, v, s){
    const div = document.createElement("div");
    div.className = "kpi";
    div.innerHTML = `<div class="k">${escapeHtml(k)}</div><div class="v">${escapeHtml(v)}</div><div class="s">${escapeHtml(s || "")}</div>`;
    return div;
  }

  function checkItem(step){
    const div = document.createElement("div");
    const cls = step.ok ? "good" : "warn";
    div.className = "check " + cls;
    const act = step.action || {};
    let btn = "";
    if (act.tab){
      btn = `<button class="btn btn--small btn--ghost" type="button" data-goto="${escapeAttr(act.tab)}">${escapeHtml(act.label||"Open")}</button>`;
    } else if (act.modal){
      btn = `<button class="btn btn--small btn--ghost" type="button" data-openmodal="${escapeAttr(act.modal)}">${escapeHtml(act.label||"Open")}</button>`;
    }

    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; gap:12px;">
        <div>
          <div style="font-weight:800;">${escapeHtml(step.ok ? "Done" : "Next")}: ${escapeHtml(step.title)}</div>
          <div class="hint">${escapeHtml(step.detail || "")}</div>
        </div>
        <div style="display:flex; align-items:flex-start;">${btn}</div>
      </div>
    `;
    return div;
  }

  function numCell(inner){
    const td = document.createElement("td");
    td.innerHTML = inner;
    return td;
  }

  function editableInput(id, field, val){
    const v = (val === null || val === undefined) ? "" : String(round(val, 3));
    return `<input class="field field--sm" data-stackedit="${id}|${field}" inputmode="decimal" value="${escapeAttr(v)}" style="min-width:96px; text-align:right;"/>`;
  }

  function statusClass(s){
    if (s === "bad") return "bad";
    if (s === "warn") return "warn";
    if (s === "ok") return "ok";
    return "";
  }

  function labelCategory(cat){
    if (cat === "vitamin") return "Vitamin";
    if (cat === "mineral") return "Mineral";
    if (cat === "ergogenic") return "Ergogenic";
    if (cat === "nootropic") return "Nootropic";
    if (cat === "bundle") return "Template";
    return cat || "";
  }
}

export function openModal(id){
  const m = document.getElementById(id);
  if (!m) return;
  m.setAttribute("aria-hidden","false");
  document.body.classList.add("modalOpen");
}
export function closeModal(id){
  const m = document.getElementById(id);
  if (!m) return;
  m.setAttribute("aria-hidden","true");
  // close if no modals visible
  const anyOpen = Array.from(document.querySelectorAll(".modal")).some(x => x.getAttribute("aria-hidden") === "false");
  if (!anyOpen) document.body.classList.remove("modalOpen");
}

export function showHelp(key){
  const entry = HELP[key] || { title:"Help", body:`<p>No help entry found for <code>${escapeHtml(key)}</code>.</p>` };
  $("#helpTitle").textContent = entry.title || "Help";
  $("#helpBody").innerHTML = entry.body || "";
  openModal("helpModal");
}

function escapeHtml(s){
  return String(s ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function escapeReg(s){
  return String(s ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function escapeAttr(s){ return escapeHtml(s).replaceAll("\n"," "); }

function parseOptionalNumber(raw){
  const s = String(raw ?? "").trim();
  if (!s) return undefined; // undefined = "do not change"
  const n = Number(s);
  if (!Number.isFinite(n)) return undefined;
  return n;
}
