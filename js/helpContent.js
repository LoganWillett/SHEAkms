export const HELP = {
  "global.howto": {
    title: "How NutriStack works",
    body: `
      <p>This app compares your <b>food</b> + <b>supplement</b> totals against a reference target and (when defined) an upper limit (UL).</p>
      <ul>
        <li><b>Targets</b> can vary by sex/age, smoking status, pregnancy/lactation.</li>
        <li><b>UL</b> is a safety ceiling from reference sources when available. Many supplements/nootropics have no formal UL.</li>
        <li>Use <b>Reference pack</b> to import/override targets without creating new files (JSON array of patches like <code>[{"id":"vitamin_c","targetMale":90,"targetFemale":75,"ul":2000}]</code>).</li>
      </ul>
      <p class="hint">Educational use only. If you have conditions or take meds, consult a clinician before changing supplements.</p>
    `,
  },
  "overview.kpis": { title:"Key Metrics", body:`<p>High-level snapshot of your current stack: how many items are tracked, how many meet adequacy thresholds, and how many are near or above UL.</p>` },
  "overview.alerts": { title:"Alerts", body:`<p>Flags common issues: missing profile fields, items far below target, items near/above UL, and supplement-only UL caveats.</p>` },
  "overview.notes": { title:"Quick Notes", body:`<p>Write anything you want to remember about your goals, symptoms, timing, or what changed.</p>` },
  "overview.next": { title:"Next steps", body:`
    <p>You can use the app with minimal input. These optional steps unlock better targets and safer guidance:</p>
    <ul>
      <li><b>Add items to your stack</b> (what you take/eat).</li>
      <li><b>Profile</b>: age/weight help select and calculate some protocols.</li>
      <li><b>Reference Pack</b>: provides authoritative vitamin/mineral targets and upper limits. Your Profile selects the correct value once the pack is loaded.</li>
      <li><b>Custom overrides</b>: you can set your own target/UL for any item from its ⓘ panel.</li>
    </ul>
  ` },
  "profile.person": { title:"Person", body:`<p>Profile affects targets for some nutrients. Example: Vitamin C increases for smokers.</p>` },
  "profile.goals": { title:"Daily Goals", body:`<p>Optional tracking goals (macros/water). These do not replace nutrient reference targets.</p>` },
  "stack.table": { title:"Your Stack table", body:`<p>Enter daily amounts from <b>food</b> and <b>supplements</b>. The app calculates total, % of target, and % of UL (when present).</p>` },
  "visuals.adequacy": { title:"Adequacy Snapshot", body:`<p>Bar chart of % of target for each item in your stack.</p>` },
  "visuals.selected": { title:"Selected Item", body:`<p>Shows a reference range bar and your logged history for a chosen item.</p>` },
  "visuals.split": { title:"Food vs Supplement Split", body:`<p>Separate diet contribution vs supplement contribution across your stack.</p>` },
  "calcs.performance": { title:"Performance calculators", body:`<p>Quick educational calculators for common performance contexts. Always sanity-check with your own tolerance and clinician guidance.</p>` },
  "calcs.clinician": { title:"Clinician-friendly metrics", body:`<p>Simple computed metrics that are often used in practice (BMI, per-kg dosing).</p>` },
  "library.main": { title:"Library", body:`
    <p>Search and add items to your stack. The library is <b>ingredient-first</b> (single nutrients/compounds).</p>
    <ul>
      <li><b>Templates (bundles)</b> add multiple ingredients at once (e.g., B‑Complex, Electrolytes, Pre‑workout). This prevents overlap like having both “Vitamin B12” and a “B‑Vitamins Stack” as competing single entries.</li>
      <li><b>Evidence badges</b> (e.g., AIS A) appear on a few performance supplements where a common protocol is widely documented.</li>
      <li><b>Restricted / high-risk</b> items are hidden by default (toggle “Show restricted”).</li>
      <li><b>Niche</b> items (no established RDA/protocol) are hidden by default (toggle “Show niche”).</li>
    </ul>
    <p class="hint">For full micronutrient targets/ULs by age/sex/life stage, import a Reference Pack.</p>
  ` },
  "import.text": { title:"Import text", body:`
    <p>Paste short lines like <code>vitamin c: 200mg</code> or <code>weight: 82kg</code>. Aliases are supported.</p>
    <p>You can also add a template by name, e.g. <code>b complex</code>, <code>electrolyte mix</code>, <code>preworkout</code> — the app expands the template into its component ingredients.</p>
  ` },
  "import.json": { title:"JSON", body:`<p>Export/Import your full dataset (profile + stack + history + custom items).</p>` },
  "settings.display": { title:"Settings", body:`
    <p><b>Adequacy thresholds</b> control how strict the % target coloring is (strict = 100%+; practical = 80%+).</p>
    <p><b>Guidance default</b> sets the tone the app uses when it explains things:
      <ul>
        <li><b>Performance-first</b>: shows evidence-based protocols first, then safety notes.</li>
        <li><b>Safety-first</b>: starts with conservative intake basics, then optional protocols.</li>
      </ul>
    </p>
    <p><b>Athlete mode</b> adds contamination/banned-risk notes and highlights third-party tested products.</p>
  ` },
  "settings.data": { title:"Data settings", body:`<p>Clear ALL local data stored in your browser.</p>` },
};
