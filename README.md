# NutriStack Analyzer (local-first)

## Run it

- **Quickest:** unzip, then double-click `index.html`.
- **Recommended (local server):**
  - If you have Python: `python -m http.server 8000` then open `http://localhost:8000/`.
  - If you have Node: `npx serve`.

## Notes

- Everything saves to **your browser localStorage** (device-specific).
- Use **Export JSON** to back up or move to another device.
- The built-in library ships with starter targets/ULs for many items; use **Reference pack** for authoritative updates.

Educational tool only — not medical advice.


## How targets work (quick)
NutriStack is a **tracker + explainer**:

- For vitamins/minerals, built-in targets are **DRI-style daily targets** (adult-focused). Import a Reference Pack if you want more detailed life-stage coverage.
- For ergogenics, targets are often **protocol-style** (e.g., *mg/kg*, timing, loading/maintenance).
- For nootropics and niche items, there may be **no universal target**. In those cases the app focuses on:
  - Clear “what you need to enter to compute a target”
  - Practical safety notes
  - A place for your own targets + notes

## Formulas used
These are the core calculations used throughout the app:

- **Total intake (per item):**
  - `total = food + supplement`
- **Target attainment (%):**
  - `pctTarget = total / target * 100` (only if a target exists)
- **UL usage (%):**
  - If UL scope is **total**: `pctUL = total / UL * 100`
  - If UL scope is **supp**: `pctUL = supplement / UL * 100`
- **Status (Adequacy Mode):**
  - `strict`: Under if `< 100%`, Adequate if `100–200%`, High if `> 200%`
  - `practical`: Under if `< 80%`, Adequate if `80–200%`, High if `> 200%`
- **Protocol targets (ergogenics):**
  - If protocol is **mg/kg**: `target = weightKg * (rangeLow..rangeHigh)`
  - If protocol is **g/kg**: `target = weightKg * (rangeLow..rangeHigh)`
  - Timing is informational, not calculated.

## Safety note
This app is educational and organizational. It **does not replace medical care**. If you are pregnant/lactating, have kidney/liver disease, take prescription meds, or are managing a diagnosed deficiency, use clinician-guided targets.
