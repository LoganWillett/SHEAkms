// Vitamins + vitamin-like essential nutrients.
// Targets are Dietary Reference Intakes (DRIs). These are for normal, apparently healthy individuals.
// Where DRIs differ by pregnancy/lactation, values are included.
// Primary numeric table source:
// Health Canada DRI tables (derived from NASEM/IOM DRIs)
// https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-vitamins.html

const SRC_DRI_VITS = "https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-vitamins.html";

function baseVit(v){
  return {
    // IMPORTANT: category must match app filters/sorting ("vitamin", "mineral", ...)
    category: "vitamin",
    kind: "compound",
    ...v,
    ref: {
      targetType: "None",
      ...v.ref,
    },
  };
}

// Export name must match the registry import (VITAMINS)
export const VITAMINS = [
  // Fat-soluble
  baseVit({
    id: "vitamin_a",
    name: "Vitamin A",
    group: "Fat-soluble",
    unit: "mcg",
    aliases: ["retinol", "vitamin a", "beta carotene", "beta-carotene"],
    about: "Vision, immune function, cell differentiation. Units here are µg RAE (retinol activity equivalents).",
    ref: {
      targetType: "RDA",
      targetMale: 900,
      targetFemale: 700,
      targetPregnant: 770,
      targetLactating: 1300,
      ul: 3000,
      ulScope: "supp",
      notes: "RDA for adults 19–30 y shown. UL applies to preformed vitamin A (retinol) from supplements/fortified foods; beta-carotene from foods is not included in the UL.",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "vitamin_d",
    name: "Vitamin D",
    group: "Fat-soluble",
    unit: "mcg",
    aliases: ["vitamin d", "cholecalciferol", "ergocalciferol", "d3", "d2"],
    about: "Calcium absorption and bone health; also immune and muscle function. 1 µg = 40 IU.",
    ref: {
      targetType: "RDA",
      // Adult-focused DRIs (mcg/day). 1 µg = 40 IU.
      targetByAgeSex: [
        { minAge: 19, maxAge: 70, male: 15, female: 15, pregnant: 15, lactating: 15 },
        { minAge: 71, maxAge: 120, male: 20, female: 20, pregnant: 15, lactating: 15 },
      ],
      ul: 100,
      ulScope: "total",
      notes: "Adult-focused DRI targets. RDA: 15 µg (600 IU) ages 19–70; 20 µg (800 IU) ages ≥71. Adult UL: 100 µg (4,000 IU).",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    }
  }),
  baseVit({
    id: "vitamin_e",
    name: "Vitamin E",
    group: "Fat-soluble",
    unit: "mg",
    aliases: ["vitamin e", "alpha tocopherol", "alpha-tocopherol"],
    about: "Antioxidant; protects cell membranes. Values refer to alpha‑tocopherol.",
    ref: {
      targetType: "RDA",
      targetMale: 15,
      targetFemale: 15,
      targetPregnant: 15,
      targetLactating: 19,
      ul: 1000,
      ulScope: "supp",
      notes: "UL is for supplemental alpha‑tocopherol (not typical food intakes).",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "vitamin_k",
    name: "Vitamin K",
    group: "Fat-soluble",
    unit: "mcg",
    aliases: ["vitamin k", "k1", "phylloquinone", "k2", "menaquinone"],
    about: "Blood clotting and bone protein activation. DRI is an Adequate Intake (AI).",
    ref: {
      targetType: "AI",
      targetMale: 120,
      targetFemale: 90,
      targetPregnant: 90,
      targetLactating: 90,
      ul: null,
      ulScope: null,
      notes: "No UL established for vitamin K in DRIs.",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),

  // Water-soluble
  baseVit({
    id: "vitamin_c",
    name: "Vitamin C",
    group: "Water-soluble",
    unit: "mg",
    aliases: ["ascorbic acid", "vitamin c"],
    about: "Antioxidant; collagen synthesis; immune function; improves non‑heme iron absorption.",
    ref: {
      targetType: "RDA",
      targetMale: 90,
      targetFemale: 75,
      targetPregnant: 85,
      targetLactating: 120,
      smokerAdjustmentMg: 35,
      ul: 2000,
      ulScope: "total",
      notes: "Smokers need +35 mg/day. UL is for total intake.",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),

  // B vitamins
  baseVit({
    id: "thiamin_b1",
    name: "Thiamin (B1)",
    group: "B vitamins",
    unit: "mg",
    aliases: ["thiamine", "thiamin", "vitamin b1"],
    about: "Carbohydrate metabolism; nerve function.",
    ref: {
      targetType: "RDA",
      targetMale: 1.2,
      targetFemale: 1.1,
      targetPregnant: 1.4,
      targetLactating: 1.4,
      ul: null,
      ulScope: null,
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "riboflavin_b2",
    name: "Riboflavin (B2)",
    group: "B vitamins",
    unit: "mg",
    aliases: ["riboflavin", "vitamin b2"],
    about: "Energy production; red blood cell maintenance.",
    ref: {
      targetType: "RDA",
      targetMale: 1.3,
      targetFemale: 1.1,
      targetPregnant: 1.4,
      targetLactating: 1.6,
      ul: null,
      ulScope: null,
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "niacin_b3",
    name: "Niacin (B3)",
    group: "B vitamins",
    unit: "mg",
    aliases: ["niacin", "nicotinic acid", "nicotinamide", "vitamin b3"],
    about: "Energy metabolism; DNA repair. High supplemental doses can cause flushing.",
    ref: {
      targetType: "RDA",
      targetMale: 16,
      targetFemale: 14,
      targetPregnant: 18,
      targetLactating: 17,
      ul: 35,
      ulScope: "supp",
      notes: "UL applies to nicotinic acid/niacin from supplements and fortified foods, not naturally occurring niacin in foods.",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "vitamin_b6",
    name: "Vitamin B6",
    group: "B vitamins",
    unit: "mg",
    aliases: ["pyridoxine", "pyridoxal", "pyridoxamine", "vitamin b6"],
    about: "Amino acid metabolism; neurotransmitter synthesis.",
    ref: {
      targetType: "RDA",
      targetMale: 1.3,
      targetFemale: 1.3,
      targetPregnant: 1.9,
      targetLactating: 2.0,
      ul: 100,
      ulScope: "supp",
      notes: "Chronic high supplemental B6 can cause neuropathy; UL is supplemental intake.",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "folate",
    name: "Folate (B9)",
    group: "B vitamins",
    unit: "mcg",
    aliases: ["folate", "folic acid", "vitamin b9"],
    about: "DNA synthesis and red blood cell formation. Values here are in µg DFE.",
    ref: {
      targetType: "RDA",
      targetMale: 400,
      targetFemale: 400,
      targetPregnant: 600,
      targetLactating: 500,
      ul: 1000,
      ulScope: "supp",
      notes: "UL applies to folic acid from supplements/fortified foods (not folate in foods).",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "vitamin_b12",
    name: "Vitamin B12",
    group: "B vitamins",
    unit: "mcg",
    aliases: ["cobalamin", "methylcobalamin", "cyanocobalamin", "vitamin b12"],
    about: "Nerve function and red blood cell formation.",
    ref: {
      targetType: "RDA",
      targetMale: 2.4,
      targetFemale: 2.4,
      targetPregnant: 2.6,
      targetLactating: 2.8,
      ul: null,
      ulScope: null,
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "pantothenic_acid",
    name: "Pantothenic acid (B5)",
    group: "B vitamins",
    unit: "mg",
    aliases: ["pantothenic acid", "vitamin b5"],
    about: "Component of coenzyme A; energy metabolism. DRI is an AI.",
    ref: {
      targetType: "AI",
      targetMale: 5,
      targetFemale: 5,
      targetPregnant: 6,
      targetLactating: 7,
      ul: null,
      ulScope: null,
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),
  baseVit({
    id: "biotin",
    name: "Biotin (B7)",
    group: "B vitamins",
    unit: "mcg",
    aliases: ["biotin", "vitamin b7"],
    about: "Cofactor for carboxylase enzymes. DRI is an AI.",
    ref: {
      targetType: "AI",
      targetMale: 30,
      targetFemale: 30,
      targetPregnant: 30,
      targetLactating: 35,
      ul: null,
      ulScope: null,
      notes: "High-dose biotin can interfere with some lab tests.",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),

  // Vitamin-like / essential nutrients
  baseVit({
    id: "choline",
    name: "Choline",
    group: "Vitamin-like nutrients",
    unit: "mg",
    aliases: ["choline", "choline bitartrate", "phosphatidylcholine"],
    about: "Cell membranes and acetylcholine synthesis. DRI is an AI; UL is based on hypotension and fishy body odor at high intakes.",
    ref: {
      targetType: "AI",
      targetMale: 550,
      targetFemale: 425,
      targetPregnant: 450,
      targetLactating: 550,
      ul: 3500,
      ulScope: "total",
      sources: [{ name: "Health Canada DRI tables: Vitamins", url: SRC_DRI_VITS }],
    },
  }),

  // Commonly sold "vitamin-like" compounds without DRIs
  baseVit({
    id: "inositol",
    name: "Inositol",
    group: "Vitamin-like nutrients",
    unit: "g",
    aliases: ["myo-inositol", "myoinositol", "inositol"],
    about: "Carbocyclic sugar involved in cell signaling; often supplemented as myo‑inositol.",
    ref: {
      targetType: "None",
      notes: "No standard DRI target; protocols are goal-specific.",
    },
  }),
];
