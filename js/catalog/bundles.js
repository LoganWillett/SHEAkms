// Bundles / templates (built-in)
// A bundle is NOT a single ingredient. It is a convenience template that adds multiple ingredients to your stack.
// This prevents overlap like "Vitamin B12" and "B-complex" existing as separate, competing entries.

function b({ id, name, aliases = [], group = "Templates", about = "", components = [], flags = {} }){
  return {
    id,
    name,
    category: "bundle",
    group,
    unit: "serv", // informational only
    aliases,
    about,
    flags,
    kind: "bundle",
    components,
    ref: { targetType: "None" },
  };
}

export const BUNDLES = [
  b({
    id: "bundle_b_complex",
    name: "B‑Complex (template)",
    group: "Micronutrient templates",
    aliases: ["b complex", "b-complex", "b vitamins", "b-vitamin complex"],
    about: "Adds the common B vitamins as separate trackable entries. You still enter amounts per vitamin (labels differ a lot).",
    components: [
      { id: "thiamin", hint: "B1" },
      { id: "riboflavin", hint: "B2" },
      { id: "niacin", hint: "B3" },
      { id: "pantothenic_acid", hint: "B5" },
      { id: "vitamin_b6", hint: "B6" },
      { id: "biotin", hint: "B7" },
      { id: "folate", hint: "B9" },
      { id: "vitamin_b12", hint: "B12" },
    ],
  }),

  b({
    id: "bundle_electrolytes",
    name: "Electrolytes (template)",
    group: "Sport & hydration templates",
    aliases: ["electrolytes", "electrolyte mix", "hydration mix"],
    about: "Adds core electrolytes so you can track them individually (labels use different salts).",
    components: [
      { id: "sodium", hint: "Sodium" },
      { id: "potassium", hint: "Potassium" },
      { id: "magnesium", hint: "Magnesium" },
      { id: "calcium", hint: "Calcium" },
      { id: "chloride", hint: "Chloride" },
    ],
  }),

  b({
    id: "bundle_preworkout_basic",
    name: "Pre‑workout basics (template)",
    group: "Sport & hydration templates",
    aliases: ["preworkout", "pre-workout", "pre workout"],
    about: "Adds common pre‑workout ingredients as separate entries (no proprietary blend). Track doses per ingredient.",
    components: [
      { id: "caffeine", hint: "Stimulant" },
      { id: "l_citrulline", hint: "NO / pump" },
      { id: "beta_alanine", hint: "Buffering" },
      { id: "creatine_monohydrate", hint: "Strength" },
      { id: "taurine", hint: "Amino acid" },
    ],
  }),

  b({
    id: "bundle_bcaa",
    name: "BCAA (template)",
    group: "Sport & hydration templates",
    aliases: ["bcaa", "branched chain amino acids"],
    about: "Adds the three BCAAs as separate trackable entries. Useful when labels provide individual amounts.",
    components: [
      { id: "leucine", hint: "Leucine" },
      { id: "isoleucine", hint: "Isoleucine" },
      { id: "valine", hint: "Valine" },
    ],
  }),

  b({
    id: "bundle_eaa",
    name: "EAA (template)",
    group: "Sport & hydration templates",
    aliases: ["eaa", "essential amino acids"],
    about: "Adds essential amino acids as separate entries. Many EAA products don’t break down each amino acid—this is mainly for detailed labels.",
    components: [
      { id: "leucine", hint: "Leucine" },
      { id: "isoleucine", hint: "Isoleucine" },
      { id: "valine", hint: "Valine" },
      { id: "lysine", hint: "Lysine" },
      { id: "methionine", hint: "Methionine" },
      { id: "phenylalanine", hint: "Phenylalanine" },
      { id: "threonine", hint: "Threonine" },
      { id: "tryptophan", hint: "Tryptophan" },
      { id: "histidine", hint: "Histidine" },
    ],
  }),

  b({
    id: "bundle_sleep_support",
    name: "Sleep support (template)",
    group: "Well‑being templates",
    aliases: ["sleep stack", "sleep support", "sleep"],
    about: "Adds common sleep-support ingredients. Not a recommendation—just a tracker template.",
    components: [
      { id: "magnesium", hint: "Mineral" },
      { id: "l_theanine", hint: "Relaxation" },
      { id: "glycine", hint: "Amino acid" },
      { id: "melatonin", hint: "Circadian" },
    ],
  }),

  b({
    id: "bundle_focus_choline",
    name: "Focus / cholinergic (template)",
    group: "Well‑being templates",
    aliases: ["focus stack", "choline stack", "cognitive stack"],
    about: "Adds choline-related entries commonly tracked together.",
    components: [
      { id: "alpha_gpc", hint: "Choline donor" },
      { id: "citicoline", hint: "CDP‑choline" },
      { id: "l_tyrosine", hint: "Precursor" },
      { id: "caffeine", hint: "Stimulant" },
      { id: "l_theanine", hint: "Modulator" },
    ],
  }),
];
