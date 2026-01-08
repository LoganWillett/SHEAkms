// Nootropics / cognitive-support supplements (built-in)
// Design principle: ingredient-level compounds (not pre-made "stacks" or proprietary blends).
// Blends/templates live in Bundles.

function n({ id, name, unit = "mg", aliases = [], group = "", about = "", flags = {}, ref = {} }){
  return {
    id,
    name,
    category: "nootropic",
    group,
    unit,
    aliases,
    about,
    flags,
    ref: { targetType: ref.targetType ?? "None", ...ref },
  };
}

export const NOOTROPICS = [
  // Foundations (often overlap with general health)
  n({
    id: "omega3_epa_dha",
    name: "Omega‑3 (EPA+DHA)",
    unit: "mg",
    group: "Foundations",
    aliases: ["omega 3","omega-3","epa dha","epa+d...dha","epa/dha","fish oil epa dha"],
    about: "Combined EPA + DHA amount (common way fish oil is labeled).",
  }),

  // Choline & membrane support
  n({
    id: "alpha_gpc",
    name: "Alpha‑GPC",
    group: "Choline & phospholipids",
    aliases: ["alpha gpc","gpc","l-alpha glycerylphosphorylcholine"],
    about: "Choline donor often used for cognitive support and acetylcholine synthesis.",
  }),
  n({
    id: "citicoline",
    name: "Citicoline (CDP‑Choline)",
    group: "Choline & phospholipids",
    aliases: ["cdp choline","cdp-choline","citicoline sodium"],
    about: "Choline-containing compound; often used for attention and memory support.",
  }),
  n({
    id: "phosphatidylserine",
    name: "Phosphatidylserine",
    group: "Choline & phospholipids",
    aliases: ["ps"],
    about: "A phospholipid in cell membranes; commonly used in stress/cognition protocols.",
  }),
  n({
    id: "uridine_monophosphate",
    name: "Uridine monophosphate (UMP)",
    group: "Choline & phospholipids",
    aliases: ["uridine","ump","uridine 5 monophosphate"],
    about: "Nucleotide sometimes paired with choline donors in cognitive protocols.",
  }),
  n({
    id: "huperzine_a",
    name: "Huperzine A",
    unit: "mcg",
    group: "Cholinergics",
    aliases: ["huperzine","huperzia serrata"],
    about: "Alkaloid used in some cholinergic protocols; typically dosed in micrograms.",
  }),

  // Amino acids & neurotransmitter precursors
  n({ id:"l_theanine", name:"L‑Theanine", group:"Amino acids & precursors", aliases:["theanine"], about:"Tea amino acid; often paired with caffeine for smoother stimulation." }),
  n({ id:"l_tyrosine", name:"L‑Tyrosine", group:"Amino acids & precursors", aliases:["tyrosine"], about:"Amino acid precursor to catecholamines (dopamine/norepinephrine)." }),
  // NOTE: L‑Tryptophan is tracked as a single ingredient in Ergogenics as "tryptophan".
  // Keep only one ingredient entry to avoid collisions during import/search.
  n({ id:"5_htp", name:"5‑HTP", group:"Amino acids & precursors", aliases:["5htp","5-htp","5 hydroxytryptophan"], about:"Serotonin pathway intermediate used in some mood/sleep protocols." }),
  n({ id:"gaba", name:"GABA", group:"Amino acids & precursors", aliases:["gamma aminobutyric acid","gamma-aminobutyric acid"], about:"Inhibitory neurotransmitter used in some relaxation protocols." }),
  n({ id:"glycine", name:"Glycine", unit:"g", group:"Amino acids & precursors", aliases:["glycine (sleep)"], about:"Often dosed in grams; used in some sleep quality protocols." }),

  // Sleep & circadian (non-prescription)
  n({ id:"melatonin", name:"Melatonin", unit:"mg", group:"Sleep & circadian", aliases:["melatonin"], about:"Circadian hormone commonly used for sleep timing/jet lag." }),
  n({ id:"valerian_root", name:"Valerian root extract", group:"Sleep & circadian", aliases:["valerian"], about:"Herbal extract used for sleep support in some people." }),
  n({ id:"lemon_balm", name:"Lemon balm extract", group:"Sleep & circadian", aliases:["melissa officinalis","lemon balm"], about:"Herbal extract used for relaxation and sleep routines." }),
  n({ id:"passionflower", name:"Passionflower extract", group:"Sleep & circadian", aliases:["passion flower","passiflora"], about:"Herbal extract used in relaxation protocols." }),
  n({ id:"chamomile", name:"Chamomile extract", group:"Sleep & circadian", aliases:["chamomile"], about:"Herbal extract used for relaxation/sleep routines." }),
  n({ id:"lavender", name:"Lavender (oral extract)", group:"Sleep & circadian", aliases:["lavender extract"], about:"Some standardized lavender preparations are used for anxiety/sleep support." }),

  // Adaptogens & botanicals
  n({ id:"ashwagandha", name:"Ashwagandha extract", group:"Adaptogens & botanicals", aliases:["withania somnifera"], about:"Adaptogenic herb used in stress and sleep protocols." }),
  n({ id:"rhodiola", name:"Rhodiola rosea extract", group:"Adaptogens & botanicals", aliases:["rhodiola rosea"], about:"Adaptogen often used for perceived fatigue and stress resilience." }),
  n({ id:"bacopa", name:"Bacopa monnieri extract", group:"Adaptogens & botanicals", aliases:["bacopa monnieri","brahmi"], about:"Herb used in memory protocols; effects are often slow-burn." }),
  n({ id:"ginkgo", name:"Ginkgo biloba extract", group:"Adaptogens & botanicals", aliases:["ginkgo biloba"], about:"Herbal extract used in circulation/cognition traditions; evidence varies by context." }),
  n({ id:"panax_ginseng", name:"Panax ginseng extract", group:"Adaptogens & botanicals", aliases:["ginseng","korean ginseng","panax ginseng"], about:"Herb used in energy/fatigue protocols; standardization matters." }),
  n({ id:"saffron", name:"Saffron extract", group:"Adaptogens & botanicals", aliases:["crocus sativus","saffron"], about:"Botanical studied for mood support in some contexts." }),
  n({ id:"green_tea_extract", name:"Green tea extract", group:"Adaptogens & botanicals", aliases:["green tea","gte","egcg"], about:"Polyphenol/caffeine-containing extract; label actives vary widely." }),

  // Mushrooms (single-ingredient, not blends)
  n({ id:"lions_mane", name:"Lion’s mane extract", group:"Mushrooms", aliases:["lion's mane","hericium erinaceus"], about:"Mushroom used in cognition/nerve marketing; standardization varies." }),
  n({ id:"reishi", name:"Reishi extract", group:"Mushrooms", aliases:["ganoderma lucidum","reishi"], about:"Mushroom used for immune/sleep traditions; evidence varies by preparation." }),
  n({ id:"cordyceps", name:"Cordyceps extract", group:"Mushrooms", aliases:["cordyceps militaris","cordyceps sinensis"], about:"Mushroom used in endurance/energy marketing; evidence depends on extract and dose." }),

  // Mitochondrial / antioxidant / metabolic support
  n({ id:"coq10", name:"CoQ10 (ubiquinone)", group:"Mitochondrial & antioxidant", aliases:["coq10","ubiquinone","coenzyme q10"], about:"Electron transport cofactor; often used in energy-related protocols." }),
  n({ id:"acetyl_l_carnitine", name:"Acetyl‑L‑carnitine (ALCAR)", unit:"mg", group:"Mitochondrial & antioxidant", aliases:["alcar","acetyl l carnitine","acetyl-l-carnitine"], about:"Carnitine form often used in cognitive/energy protocols." }),
  n({ id:"same", name:"SAMe (S-adenosylmethionine)", unit:"mg", group:"Metabolic & signaling", aliases:["same","s-adenosyl methionine","sadenosylmethionine"], about:"Methyl donor used in some mood/joint protocols; can interact with serotonergic meds." }),
  n({ id:"ubiquinol", name:"Ubiquinol", group:"Mitochondrial & antioxidant", aliases:["reduced coq10"], about:"Reduced form of CoQ10; sometimes used as an alternative to ubiquinone." }),
  n({ id:"alpha_lipoic_acid", name:"Alpha‑lipoic acid (ALA)", group:"Mitochondrial & antioxidant", aliases:["ala","r-ala","r ala"], about:"Antioxidant compound used in oxidative stress/metabolic protocols." }),
  n({ id:"n_acetylcysteine", name:"N‑acetylcysteine (NAC)", group:"Mitochondrial & antioxidant", aliases:["nac","n-acetyl cysteine","n acetyl cysteine"], about:"Cysteine donor used in glutathione-related protocols." }),
  n({ id:"glutathione", name:"Glutathione", group:"Mitochondrial & antioxidant", aliases:["gsh"], about:"Endogenous antioxidant; oral bioavailability depends on formulation." }),
  n({ id:"curcumin", name:"Curcumin", group:"Mitochondrial & antioxidant", aliases:["turmeric extract","curcuminoids"], about:"Polyphenol; formulations often add absorption enhancers." }),
  n({ id:"resveratrol", name:"Resveratrol", group:"Mitochondrial & antioxidant", aliases:["trans-resveratrol"], about:"Polyphenol studied for metabolic/cellular stress signaling; evidence varies by outcome." }),
  n({ id:"quercetin", name:"Quercetin", group:"Mitochondrial & antioxidant", aliases:["quercetin"], about:"Flavonoid studied for inflammation/immune modulation; evidence varies by goal." }),

  // NAD+ precursors
  n({ id:"nicotinamide_riboside", name:"Nicotinamide riboside (NR)", group:"NAD+ precursors", aliases:["nr","nicotinamide riboside"], about:"NAD+ precursor; protocols are outcome-specific and evolving." }),
  n({ id:"nmn", name:"NMN (nicotinamide mononucleotide)", group:"NAD+ precursors", aliases:["nmn","nicotinamide mononucleotide"], about:"NAD+ precursor; evidence/regulation varies by country." }),


  // Restricted / Rx / high-risk (hidden by default)
  n({ id:"modafinil", name:"Modafinil (Rx)", group:"Restricted / Rx", unit:"mg", aliases:["modafinil","provigil"], about:"Prescription wakefulness agent (for awareness only).", flags:{ restricted:true, medical:true } }),
  n({ id:"piracetam", name:"Piracetam", group:"Restricted / Rx", aliases:["piracetam"], about:"Racetam-class compound (status varies by country).", flags:{ restricted:true } }),
  n({ id:"aniracetam", name:"Aniracetam", group:"Restricted / Rx", aliases:["aniracetam"], about:"Racetam-class compound (status varies by country).", flags:{ restricted:true } }),
  n({ id:"phenibut", name:"Phenibut", group:"Restricted / Rx", aliases:["phenibut"], about:"GABAergic drug-like compound; dependence/withdrawal risk.", flags:{ restricted:true, medical:true } }),
];
