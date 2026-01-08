// Minerals / electrolytes / trace elements
// Built-in reference values here are a pragmatic starter set (adult-focused).
// If you want full age/sex/life-stage DRIs for *everything*, import a Reference Pack.

const SRC_ODS_CA = "https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/";
const SRC_ODS_MG = "https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/";

const m = ({ id, name, unit = "mg", group, aliases = [], about = "", ref = {}, flags = {}, guidance = null }) => ({
  id,
  name,
  kind: "compound",
  category: "mineral",
  group,
  unit,
  aliases,
  about,
  flags,
  guidance,
  ref,
});

export const MINERALS = [
  // Major minerals
  m({
    id: "calcium",
    name: "Calcium",
    group: "Major minerals",
    about: "Structural mineral in bone/teeth; also involved in muscle contraction and nerve signaling.",
    aliases: ["ca"],
    ref: {
      targetType: "RDA",
      // DRIs vary by age/sex; use a few common adult age brackets.
      // Values are mg/day.
      targetByAgeSex: [
        { minAge: 19, maxAge: 50, male: 1000, female: 1000, pregnant: 1000, lactating: 1000 },
        { minAge: 51, maxAge: 70, male: 1000, female: 1200, pregnant: 1000, lactating: 1000 },
        { minAge: 71, maxAge: 120, male: 1200, female: 1200, pregnant: 1000, lactating: 1000 },
      ],
      ulByAge: [
        { minAge: 19, maxAge: 50, value: 2500 },
        { minAge: 51, maxAge: 120, value: 2000 },
      ],
      ulScope: "total",
      notes: "Adult-focused DRIs (mg/day). Higher intakes aren’t necessarily better; consider kidney-stone risk and medication interactions.",
      sources: [{ name: "NIH ODS: Calcium (Health Professional)", url: SRC_ODS_CA }],
    },
    guidance: {
      performance: [
        "Useful for bone health and (indirectly) training availability over the long-term; it’s not a ‘day-of’ performance booster.",
        "If your diet is low in dairy/fortified foods, consider using the tracker to hit your daily target first (food > supplements).",
      ],
      more: [
        "Going above the target usually doesn’t increase performance; it mostly increases the chance of side effects.",
        "Large supplemental boluses can be harder on the stomach; splitting doses can improve tolerance (ask your clinician if you’re on meds).",
      ],
      safety: [
        "High intakes can contribute to constipation and, in some people, kidney stones (especially with high supplemental calcium).",
        "If you have kidney disease, hyperparathyroidism, or take thiazides/other interacting meds, targets should be clinician-guided.",
      ],
      monitor: [
        "If supplementing heavily, consider periodic labs per clinician (serum calcium, vitamin D status, kidney function).",
        "Watch for symptoms of high calcium (GI upset, excessive thirst/urination, confusion) and stop if they occur.",
      ],
    },
  }),

  m({
    id: "phosphorus",
    name: "Phosphorus",
    group: "Major minerals",
    about: "Major component of bone and cell membranes; important for energy metabolism (ATP).",
    aliases: ["phosphate", "p"],
    ref: { targetType: "RDA", targetMale: 700, targetFemale: 700, ul: 4000, ulScope: "total" },
  }),

  m({
    id: "magnesium",
    name: "Magnesium (elemental)",
    group: "Major minerals",
    about: "Cofactor for hundreds of enzymes; involved in muscle/nerve function and energy production.",
    aliases: ["mg", "mag"],
    ref: {
      targetType: "RDA",
      // Values are mg/day (elemental magnesium).
      targetByAgeSex: [
        { minAge: 19, maxAge: 30, male: 400, female: 310, pregnant: 350, lactating: 310 },
        { minAge: 31, maxAge: 50, male: 420, female: 320, pregnant: 360, lactating: 320 },
        { minAge: 51, maxAge: 120, male: 420, female: 320, pregnant: null, lactating: null },
      ],
      // UL here refers to *supplemental* magnesium (not food).
      ul: 350,
      ulScope: "supp",
      ulNote: "UL applies to supplemental magnesium; food magnesium is typically not limited by this UL.",
      sources: [{ name: "NIH ODS: Magnesium (Health Professional)", url: SRC_ODS_MG }],
    },
    guidance: {
      performance: [
        "Magnesium is about adequacy (avoid deficiency) rather than acute ergogenic effects.",
        "If your diet is low in whole grains/legumes/nuts, this tracker helps ensure you reach daily targets.",
      ],
      more: [
        "Higher supplemental doses commonly cause diarrhea/loose stools before they provide additional benefit.",
        "If you’re using magnesium for sleep/cramps, record timing and response—effects can be very individual.",
      ],
      safety: [
        "Supplemental magnesium can cause GI upset; the UL is specifically to reduce this risk.",
        "Kidney disease can increase risk from supplementation—clinician-guided dosing is recommended.",
      ],
      monitor: [
        "Track GI tolerance (dose-splitting can help).",
        "If supplementing heavily or you have kidney issues, consider clinician-guided labs.",
      ],
    },
  }),

  // Electrolytes (common overlap with performance hydration)
  m({
    id: "sodium",
    name: "Sodium",
    group: "Electrolytes",
    about: "Primary extracellular electrolyte; supports fluid balance, nerve impulses, and muscle function. Athletes may intentionally target sodium during prolonged sweat loss.",
    aliases: ["na", "salt"],
    ref: {
      targetType: "AI",
      targetMale: 1500,
      targetFemale: 1500,
      ul: 2300,
      ulScope: "total",
      targetNote: "AI is a population guideline; sweat loss, heat, and endurance duration can change practical targets.",
      sources: [
        { name: "National Academies (2019): Sodium & Potassium DRIs update (CDRR 2300 mg)", url: "https://www.nationalacademies.org/news/sodium-and-potassium-dietary-reference-intake-values-updated-in-new-report" },
      ],
    },
  }),
  m({
    id: "potassium",
    name: "Potassium",
    group: "Electrolytes",
    about: "Key intracellular electrolyte; important for nerve signaling and muscle contraction. Certain conditions/meds change potassium needs (clinician-guided).",
    aliases: ["k"],
    ref: {
      targetType: "AI",
      targetMale: 3400,
      targetFemale: 2600,
      targetNote: "AI targets. Kidney disease/RAAS meds can require individualized guidance.",
      sources: [
        { name: "NIH ODS: Potassium (Consumer)", url: "https://ods.od.nih.gov/factsheets/Potassium-Consumer/" },
      ],
    },
  }),
  m({
    id: "chloride",
    name: "Chloride",
    group: "Electrolytes",
    about: "Major extracellular anion; partners with sodium and helps maintain acid-base balance.",
    aliases: ["cl"],
    ref: { targetType: "AI", targetMale: 2300, targetFemale: 2300 },
  }),

  // Trace minerals
  m({
    id: "iron",
    name: "Iron",
    group: "Trace minerals",
    about: "Required for oxygen transport and energy metabolism. Supplementation is often lab-guided due to overload risk.",
    aliases: ["fe"],
    ref: {
      targetType: "RDA",
      targetMale: 8,
      targetFemale: 18,
      ul: 45,
      ulScope: "total",
      sources: [
        { name: "NIH ODS: Iron (Health Professional)", url: "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/" },
      ],
    },
    guidance: {
      performance: [
        "Iron status can directly affect endurance performance via oxygen transport.",
        "If you suspect low iron (fatigue, reduced performance), lab testing is the right first step.",
      ],
      safety: [
        "Avoid high-dose iron unless clinician-guided—excess iron can be harmful.",
        "If you have hemochromatosis risk, iron supplementation can be dangerous.",
      ],
      monitor: [
        "If supplementing, track ferritin/hemoglobin per clinician guidance and stop when replete.",
      ],
    },
  }),
  m({
    id: "zinc",
    name: "Zinc",
    group: "Trace minerals",
    about: "Supports immune function and many enzymes; excess zinc can impair copper status.",
    aliases: ["zn"],
    ref: { targetType: "RDA", targetMale: 11, targetFemale: 8, ul: 40, ulScope: "total" },
    guidance: { safety: ["Long-term high zinc can reduce copper status—track both if using high doses."] },
  }),
  m({
    id: "iodine",
    name: "Iodine",
    group: "Trace minerals",
    about: "Needed for thyroid hormone production. Both deficiency and excess can affect thyroid function.",
    aliases: ["i"],
    unit: "mcg",
    ref: { targetType: "RDA", targetMale: 150, targetFemale: 150, ul: 1100, ulScope: "total" },
  }),
  m({
    id: "selenium",
    name: "Selenium",
    group: "Trace minerals",
    about: "Component of antioxidant enzymes; high doses can be toxic.",
    aliases: ["se"],
    unit: "mcg",
    ref: { targetType: "RDA", targetMale: 55, targetFemale: 55, ul: 400, ulScope: "total" },
  }),
  m({
    id: "copper",
    name: "Copper",
    group: "Trace minerals",
    about: "Involved in iron metabolism and connective tissue formation; balance matters with zinc.",
    aliases: ["cu"],
    unit: "mcg",
    ref: { targetType: "RDA", targetMale: 900, targetFemale: 900, ul: 10000, ulScope: "total" },
  }),
  m({
    id: "manganese",
    name: "Manganese",
    group: "Trace minerals",
    about: "Cofactor for enzymes involved in metabolism and antioxidant defense.",
    aliases: ["mn"],
    ref: { targetType: "AI", targetMale: 2.3, targetFemale: 1.8, ul: 11, ulScope: "total" },
  }),
  m({
    id: "chromium",
    name: "Chromium",
    group: "Trace minerals",
    about: "Involved in insulin signaling; evidence for supplementation varies by context.",
    aliases: ["cr"],
    unit: "mcg",
    ref: { targetType: "AI", targetMale: 35, targetFemale: 25 },
  }),
  m({
    id: "molybdenum",
    name: "Molybdenum",
    group: "Trace minerals",
    about: "Cofactor for enzymes involved in sulfur amino acid metabolism.",
    aliases: ["mo"],
    unit: "mcg",
    ref: { targetType: "RDA", targetMale: 45, targetFemale: 45, ul: 2000, ulScope: "total" },
  }),
  m({
    id: "fluoride",
    name: "Fluoride",
    group: "Trace minerals",
    about: "Supports dental enamel; excess can cause fluorosis.",
    aliases: ["f"],
    ref: { targetType: "AI", targetMale: 4.0, targetFemale: 3.0, ul: 10, ulScope: "total" },
  }),

  // Niche / supplemental
  m({
    id: "boron",
    name: "Boron",
    group: "Niche / supplemental",
    about: "Trace element sometimes used in supplements; no established RDA.",
    ref: { targetType: "None", targetNote: "No established RDA; track for awareness and avoid megadosing." },
    flags: { niche: true },
  }),
  m({
    id: "silicon",
    name: "Silicon",
    group: "Niche / supplemental",
    about: "Sometimes marketed for hair/skin/nails; no established RDA.",
    aliases: ["silica"],
    ref: { targetType: "None", targetNote: "No established RDA; track for awareness." },
    flags: { niche: true },
  }),
  m({
    id: "vanadium",
    name: "Vanadium",
    group: "Niche / supplemental",
    about: "Occasionally used in supplements; no established RDA and safety concerns at high intakes.",
    ref: { targetType: "None", targetNote: "No established RDA; treat as niche/high-uncertainty." },
    flags: { niche: true },
  }),
];
