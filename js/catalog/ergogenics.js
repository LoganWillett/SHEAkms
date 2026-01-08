// Ergogenic / performance supplements (built-in)
// Design principle: ingredient-level compounds (not proprietary blends).
// Blends/templates live in Bundles.

function e({ id, name, unit = "mg", aliases = [], group = "", about = "", flags = {}, ref = {}, evidence = null }) {
  return {
    id,
    name,
    category: "ergogenic",
    group,
    unit,
    aliases,
    about,
    flags,
    evidence,
    ref: { targetType: ref.targetType ?? "None", ...ref },
  };
}

export const ERGOGENICS = [
  // Evidence-backed (common sports nutrition frameworks)
  e({
    id: "caffeine",
    name: "Caffeine",
    unit: "mg",
    group: "Stimulants",
    aliases: ["caffeine", "coffee caffeine"],
    about: "Stimulant commonly used for performance and alertness; timing and sensitivity matter.",
    evidence: { system: "AIS", grade: "A" },
    ref: {
      targetType: "Protocol",
      targetNote: "Common performance protocols reference ~3–6 mg/kg body weight taken ~30–60 min pre‑exercise; sensitivity varies.",
      protocol: { unit: "mg/kg", range: [3, 6], timing: "30–60 min pre" },
      sources: [
        { name: "JISSN position stand: Caffeine and exercise performance", url: "https://jissn.biomedcentral.com/articles/10.1186/s12970-020-00383-4" },
      ],
    },
  }),
  e({
    id: "creatine_monohydrate",
    name: "Creatine monohydrate",
    unit: "g",
    group: "Strength & power",
    aliases: ["creatine", "creatine mono", "creatine monohydrate"],
    about: "Widely used for strength/power; typically tracked in grams per day.",
    evidence: { system: "AIS", grade: "A" },
    ref: {
      targetType: "Typical",
      targetMale: 5,
      targetFemale: 5,
      targetNote:
        "Common approach: optional loading (~0.3 g/kg/day split doses for 5–7 days) then maintenance (3–5 g/day). Larger athletes sometimes use 5–10 g/day.",
      protocol: { unit: "g/day", range: [3, 5], alt: "loading ~0.3 g/kg/day x 5–7 d" },
      sources: [
        { name: "ISSN position stand: Creatine supplementation", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5469049/" },
      ],
    },
  }),
  e({
    id: "beta_alanine",
    name: "Beta‑alanine",
    unit: "g",
    group: "Buffering",
    aliases: ["beta alanine", "β-alanine", "beta-alanine"],
    about: "Amino acid used to raise muscle carnosine; benefits accrue with consistent daily use over weeks.",
    evidence: { system: "AIS", grade: "A" },
    ref: {
      targetType: "Protocol",
      targetNote:
        "A practical regimen is ~6.4 g/day split into smaller doses (e.g., 1.6 g 4×/day) for weeks; maintenance doses may be lower. Paresthesia (tingling) is dose-dependent.",
      protocol: { unit: "g/day", range: [3.2, 6.4], timing: "daily (chronic)" },
      sources: [
        { name: "AIS: ß‑Alanine (How & when do I use it?)", url: "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/performance-supplements2/b-alanine/how-and-when-do-i-use-it" },
        { name: "JISSN position stand: beta-alanine supplementation", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4501114/" },
      ],
    },
  }),
  e({
    id: "sodium_bicarbonate",
    name: "Sodium bicarbonate",
    unit: "g",
    group: "Buffering",
    aliases: ["bicarb", "bicarbonate", "baking soda", "sodium bicarb"],
    about: "Buffering agent used in some high-intensity protocols; gastrointestinal tolerance and sodium load matter.",
    evidence: { system: "AIS", grade: "A" },
    ref: {
      targetType: "Protocol",
      targetNote:
        "Often dosed relative to body mass. Current AIS guidance cites ~200–400 mg/kg (0.2–0.4 g/kg) ~2–2.5 hours before exercise, typically practiced in training to assess GI tolerance.",
      protocol: { unit: "g/kg", range: [0.2, 0.4], timing: "~120–150 min pre" },
      sources: [
        { name: "AIS: Bicarbonate (How & when do I use it?)", url: "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/performance-supplements2/bicarbonate/how-and-when-do-i-use-it" },
        { name: "JISSN position stand: sodium bicarbonate and exercise performance", url: "https://vuir.vu.edu.au/42634/1/International%20Society%20of%20Sports%20Nutrition%20position%20stand%20sodium%20bicarbonate%20and%20exercise%20performance.pdf" },
      ],
    },
  }),
  e({
    id: "dietary_nitrate",
    name: "Dietary nitrate",
    unit: "mg",
    group: "Blood flow / endurance",
    aliases: ["nitrate", "beetroot nitrate", "beetroot"],
    about: "Nitrate (often from beetroot) used in some endurance protocols; products vary in standardization.",
    evidence: { system: "AIS", grade: "A" },
    ref: {
      targetType: "Protocol",
      targetNote:
        "Protocols commonly cite ~350–500 mg nitrate (often ~2–3 h pre-exercise) or ~5–9 mmol nitrate from standardized sources; actual nitrate content varies by product.",
      protocol: { unit: "mg nitrate", range: [350, 500], timing: "~2–3 h pre" },
      sources: [
        { name: "AIS: Beetroot juice / nitrate (How & when do I use it?)", url: "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/performance-supplements2/beetroot-juice/how-and-when-do-i-use-it" },
      ],
    },
  }),
  e({
    id: "glycerol",
    name: "Glycerol",
    unit: "g",
    group: "Hydration / heat",
    aliases: ["glycerin", "glycerol"],
    about: "Osmolyte sometimes used in hyperhydration strategies; best reserved for hot/humid/endurance contexts with a practiced protocol.",
    evidence: { system: "AIS", grade: "A" },
    ref: {
      targetType: "Protocol",
      targetNote:
        "Hyperhydration protocols are body-mass based (e.g., ~1.2–1.4 g/kg glycerol with ~25 mL/kg fluid ~90–180 min pre). Practice in training to assess tolerance.",
      protocol: { unit: "g/kg", range: [1.2, 1.4], timing: "~90–180 min pre (with fluid)" },
      sources: [
        { name: "AIS: Glycerol (How & when do I use it?)", url: "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/performance-supplements2/glycerol/how-and-when-do-i-use-it" },
      ],
    },
  }),

  // Nitric oxide / 'pump'
  e({ id:"l_citrulline", name:"L‑Citrulline", unit:"g", group:"Blood flow / endurance", aliases:["citrulline","citrulline malate","cm"], about:"Precursor to arginine/NO; citrulline malate labels vary by ratio." }),
  e({ id:"l_arginine", name:"L‑Arginine", unit:"g", group:"Blood flow / endurance", aliases:["arginine"], about:"NO precursor; oral effectiveness varies vs citrulline." }),

  // Amino acids & muscle
  e({ id:"leucine", name:"L‑Leucine", unit:"g", group:"Amino acids", aliases:["leucine"], about:"Essential amino acid; common in muscle protein synthesis discussions." }),
  e({ id:"isoleucine", name:"L‑Isoleucine", unit:"g", group:"Amino acids", aliases:["isoleucine"], about:"Essential amino acid (BCAA)." }),
  e({ id:"valine", name:"L‑Valine", unit:"g", group:"Amino acids", aliases:["valine"], about:"Essential amino acid (BCAA)." }),
  e({ id:"lysine", name:"L‑Lysine", unit:"g", group:"Amino acids", aliases:["lysine"], about:"Essential amino acid; common in EAA formulas." }),
  e({ id:"methionine", name:"L‑Methionine", unit:"g", group:"Amino acids", aliases:["methionine"], about:"Essential amino acid; sulfur-containing." }),
  e({ id:"phenylalanine", name:"L‑Phenylalanine", unit:"g", group:"Amino acids", aliases:["phenylalanine"], about:"Essential amino acid; precursor to tyrosine." }),
  e({ id:"threonine", name:"L‑Threonine", unit:"g", group:"Amino acids", aliases:["threonine"], about:"Essential amino acid; common in EAA formulas." }),
  e({
    id:"tryptophan",
    name:"L‑Tryptophan",
    unit:"g",
    group:"Amino acids",
    aliases:["tryptophan","l tryptophan","l-tryptophan","l_tryptophan"],
    about:"Essential amino acid; precursor to serotonin/melatonin.",
  }),
  e({ id:"histidine", name:"L‑Histidine", unit:"g", group:"Amino acids", aliases:["histidine"], about:"Essential amino acid; precursor to histamine." }),
  e({ id:"taurine", name:"Taurine", unit:"g", group:"Amino acids", aliases:["taurine"], about:"Sulfonic acid used in hydration/contractility marketing; evidence varies by outcome." }),
  e({ id:"hmb", name:"HMB (β‑hydroxy‑β‑methylbutyrate)", unit:"g", group:"Recovery / muscle", aliases:["hmb","beta hydroxy beta methylbutyrate"], about:"Leucine metabolite used in some recovery/lean-mass protocols." }),
  e({ id:"betaine", name:"Betaine (TMG)", unit:"g", group:"Recovery / muscle", aliases:["betaine","tmg","trimethylglycine"], about:"Osmolyte/methyl donor; used in some strength/power protocols." }),
  e({ id:"l_carnitine", name:"L‑Carnitine", unit:"mg", group:"Fat metabolism", aliases:["l-carnitine","carnitine"], about:"Compound involved in fatty acid transport; protocols vary by form (L‑carnitine vs ALCAR)." }),

  // High-risk / restricted (hidden by default)
  e({ id:"yohimbine", name:"Yohimbine", unit:"mg", group:"Restricted / high‑risk", aliases:["yohimbine"], about:"Stimulant-like alkaloid; side effects and interactions can be significant.", flags:{ restricted:true } }),
  e({ id:"synephrine", name:"Synephrine", unit:"mg", group:"Restricted / high‑risk", aliases:["synephrine","bitter orange"], about:"Stimulant-like compound found in some fat-loss products; caution with stimulants.", flags:{ restricted:true } }),
  e({ id:"ephedrine", name:"Ephedrine", unit:"mg", group:"Restricted / high‑risk", aliases:["ephedrine","ma huang"], about:"Potent stimulant; banned/restricted in many sport/medical contexts.", flags:{ restricted:true } }),
];
