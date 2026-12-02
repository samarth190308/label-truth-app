(() => {
  const $ = (selector) => document.querySelector(selector);
  const typeButtons = [...document.querySelectorAll(".type-option")];
  const ingredientsBox = $("#ingredients");
  const photoInput = $("#photo-input");
  const uploadZone = $("#upload-zone");
  const photoPreview = $("#photo-preview");
  const uploadPhoto = $("#upload-photo");
  const photoStatus = $("#photo-status");
  const clearPhoto = $("#clear-photo");
  const readButton = $("#read-button");
  const toast = $("#toast");

  const profiles = {
    food: [
      { id: "low-sugar", icon: "◒", name: "Low sugar", short: "LOW SUGAR", title: "Low-sugar check" },
      { id: "nut-allergy", icon: "✳", name: "Nut allergy", short: "ALLERGEN", title: "Nut allergen check" },
      { id: "clean-eating", icon: "✣", name: "Simple ingredients", short: "INGREDIENTS", title: "Ingredient check" },
      { id: "trans-fat-aware", icon: "↗", name: "Trans fat check", short: "TRANS FAT", title: "Trans-fat check" }
    ],
    skin: [
      { id: "acne-prone", icon: "◌", name: "Acne-prone skin", short: "PORE CLOGGERS", title: "Acne-prone skin check" },
      { id: "fragrance-sensitive", icon: "✳", name: "Fragrance-sensitive", short: "FRAGRANCE", title: "Fragrance check" },
      { id: "simple-skin", icon: "✣", name: "Simple ingredients", short: "INGREDIENTS", title: "Ingredient check" }
    ]
  };

  const flagRules = {
    "low-sugar": [
      { test: /\b(maltodextrin|maltodextrose)\b/i, title: "Maltodextrin is a fast-digesting starch", body: "It is not always classed as sugar on a label, but it is a carbohydrate that can raise blood glucose. Check total carbohydrates and serving size.", tag: "CHECK CARBS", level: "medium", points: 13, icon: "↗" },
      { test: /\b(glucose syrup|corn syrup|high[- ]fructose corn syrup|invert sugar|sucrose|dextrose|fructose|glucose|cane sugar|sugar|honey|agave syrup|rice syrup)\b/i, title: "Added sweetener in the ingredient list", body: "This ingredient contributes sugars. Compare the nutrition panel for total sugars per serving, which reflects the amount more directly.", tag: "SUGAR", level: "high", points: 23, icon: "!" },
      { test: /\b(concentrated fruit juice|fruit juice concentrate)\b/i, title: "Fruit juice concentrate", body: "Concentrated juice can contribute free sugars. Check the total-sugar amount in the nutrition panel.", tag: "SUGAR", level: "medium", points: 12, icon: "↗" }
    ],
    "nut-allergy": [
      { test: /\b(may contain|made in a facility|shared (equipment|facility|line))\b[^.]{0,60}\b(peanut|groundnut|almond|cashew|hazelnut|walnut|pistachio|pecan|macadamia|nut)s?\b|\b(peanut|groundnut|almond|cashew|hazelnut|walnut|pistachio|pecan|macadamia)s?\b/i, title: "A nut or cross-contact warning appears", body: "This text mentions a nut ingredient or a possible shared-facility exposure. If you have an allergy, follow your clinician’s advice and verify the full package with the manufacturer.", tag: "ALLERGEN", level: "high", points: 48, icon: "!" }
    ],
    "clean-eating": [
      { test: /\b(monosodium glutamate|msg|artificial (flavou?r|color|colour)|colour [0-9]{3}|color [0-9]{3}|e[ -]?[0-9]{3}|sodium benzoate|potassium sorbate|polysorbate|carrageenan|sucralose|acesulfame|aspartame|maltodextrin|modified starch)\b/i, title: "A processed additive is listed", body: "This is used for texture, flavour, preservation, or sweetness. Its presence alone does not show that a product is unsafe; this is a heads-up for your simple-ingredients preference.", tag: "ADDITIVE", level: "medium", points: 11, icon: "↗" },
      { test: /\bpalm oil\b/i, title: "Palm oil is listed", body: "Some people prefer to limit this ingredient for personal or environmental reasons. The ingredient list does not tell us the amount.", tag: "OIL", level: "low", points: 6, icon: "·" }
    ],
    "trans-fat-aware": [
      { test: /\bpartially hydrogenated\b/i, title: "Partially hydrogenated oil is listed", body: "This wording can indicate industrial trans fat. Check the trans-fat line in the nutrition panel and the rules where the product is sold.", tag: "TRANS FAT", level: "high", points: 21, icon: "!" },
      { test: /\btrans[- ]fat(?:ty acids?)?\b/i, title: "Trans fat is mentioned", body: "Compare the amount per serving on the nutrition panel. Labelling rules and limits vary by region.", tag: "TRANS FAT", level: "high", points: 21, icon: "!" }
    ],
    "acne-prone": [
      { test: /\b(isopropyl myristate|isopropyl palmitate|ethylhexyl palmitate|myristyl myristate|coconut oil|cocos nucifera oil|cocoa butter|theobroma cacao seed butter|lanolin|wheat germ oil|laureth-4|laureth-23|oleic acid|algae extract)\b/i, title: "A potentially pore-clogging ingredient", body: "Some ingredient guides flag this as a possible trigger for some acne-prone skin. Reactions vary; patch-test and follow advice from your dermatologist.", tag: "STRICT SKIN FLAG", level: "high", points: 25, icon: "!" }
    ],
    "fragrance-sensitive": [
      { test: /\b(fragrance|parfum|perfume|linalool|limonene|citronellol|geraniol|eugenol|cinnamal)\b/i, title: "Fragrance is listed", body: "Fragrance and some aroma compounds can irritate sensitive skin. A fragrance-free option may be a gentler choice if these ingredients bother you.", tag: "FRAGRANCE", level: "medium", points: 12, icon: "↗" }
    ],
    "simple-skin": [
      { test: /\b(methylisothiazolinone|methylchloroisothiazolinone|formaldehyde|dmdm hydantoin|quaternium-15|fragrance|parfum)\b/i, title: "An ingredient some people avoid", body: "This preservative or fragrance may irritate some skin. Rules and permitted concentrations vary by region; the label alone does not tell us the dose.", tag: "CHECK LABEL", level: "medium", points: 10, icon: "↗" }
    ]
  };

  const strictRiskRules = {
    food: [
      { key: "palm-oil", pattern: /\bpalm oil\b/gi, level: "high", title: "Palm oil", body: "Palm oil is on the strict high-risk list selected for this prototype." },
      { key: "maida", pattern: /\b(?:maida|refined wheat flour)\b/gi, level: "high", title: "Maida / refined wheat flour", body: "Refined wheat flour is on the strict high-risk list selected for this prototype." },
      { key: "added-sugar", pattern: /\b(?:added sugars?|brown sugar|cane sugar|coconut sugar|raw sugar|sugar|sucrose|glucose syrup|corn syrup|high[- ]fructose corn syrup|dextrose|glucose|fructose|honey|agave syrup|rice syrup|molasses|date syrup)\b/gi, level: "high", titlePrefix: "Added sweetener", body: "Added sugars and syrups are on the strict high-risk list. Check the nutrition panel and serving size too.", multiple: true },
      { key: "maltodextrin", pattern: /\b(?:maltodextrin|maltodextrose)\b/gi, level: "high", title: "Maltodextrin", body: "Maltodextrin is a fast-digesting carbohydrate and is on the strict high-risk list." },
      { key: "artificial-colour", pattern: /\b(?:tartrazine|sunset yellow|allura red|brilliant blue|carmoisine|quinoline yellow|erythrosine|ponceau 4r|artificial colou?rs?)\b/gi, level: "high", titlePrefix: "Artificial colour", body: "Artificial colours are on the strict high-risk list selected for this prototype.", multiple: true },
      { key: "ins-additive", pattern: /\b(?:INS\s*|E[- ]?)(\d{3,4})\b/gi, level: "high", titlePrefix: "INS / E additive", body: "Numbered INS/E additives are on the strict high-risk list selected for this prototype.", multiple: true, identity: (match) => "numbered-additive:" + match[1] },
      { key: "partially-hydrogenated", pattern: /\bpartially hydrogenated\b/gi, level: "moderate", title: "Partially hydrogenated oil", body: "This wording can indicate industrial trans fat. Check the nutrition panel and local labelling rules." },
      { key: "natural-flavour", pattern: /\bnatural flavou?ring\b|\bnatural flavou?rs?\b/gi, level: "moderate", title: "Natural flavouring", body: "This is a flavouring ingredient. The label does not give its amount or full composition." },
      { key: "artificial-flavour", pattern: /\bartificial flavou?ring\b|\bartificial flavou?rs?\b/gi, level: "moderate", title: "Artificial flavouring", body: "This is a flavouring ingredient. The label does not give its amount or full composition." },
      { key: "lecithin", pattern: /\b(?:soy|soya|sunflower)?\s*lecithin\b/gi, level: "moderate", title: "Lecithin", body: "Lecithin is commonly used as an emulsifier. This strict score treats it as a moderate-risk match." },
      { key: "sodium-benzoate", pattern: /\bsodium benzoate\b/gi, level: "moderate", title: "Sodium benzoate", body: "This is a preservative. This strict score treats it as a moderate-risk match." },
      { key: "potassium-sorbate", pattern: /\bpotassium sorbate\b/gi, level: "moderate", title: "Potassium sorbate", body: "This is a preservative. This strict score treats it as a moderate-risk match." },
      { key: "carrageenan", pattern: /\bcarrageenan\b/gi, level: "moderate", title: "Carrageenan", body: "This additive is used as a thickener or stabilizer. This strict score treats it as a moderate-risk match." },
      { key: "emulsifier", pattern: /\bemulsifiers?\b/gi, level: "moderate", title: "Emulsifier", body: "This ingredient class is used to blend or stabilize a product. Check the full ingredient name where available." },
      { key: "modified-starch", pattern: /\bmodified starch\b/gi, level: "moderate", title: "Modified starch", body: "This is a processed starch used for texture. This strict score treats it as a moderate-risk match." },
      { key: "nut-allergen", pattern: /\b(?:peanuts?|groundnuts?|almonds?|cashews?|hazelnuts?|walnuts?|pistachios?|pecans?|macadamias?|tree nuts?)\b/gi, level: "high", titlePrefix: "Nut allergen", body: "A nut name appears in the text. For an allergy, verify the complete allergen and cross-contact statements on the package.", profile: "nut-allergy", multiple: true }
    ],
    skin: []
  };

  const skincareFilterOverrides = {
    parabenSulfateFree: true,
    acneProne: true
  };

  const skincareTierRules = [
    { key: "sls", tier: 1, pattern: /\b(?:sodium lauryl sulfate|sls)\b/i, title: "Sodium Lauryl Sulfate (SLS)", body: "Tier 1 in the guide: a harsh surfactant flagged for stripping skin lipids and causing dryness or irritation.", override: "free-from" },
    { key: "als", tier: 1, pattern: /\b(?:ammonium lauryl sulfate|als)\b/i, title: "Ammonium Lauryl Sulfate (ALS)", body: "Tier 1 in the guide: a strong surfactant flagged for irritating sensitive skin barriers.", override: "free-from" },
    { key: "formaldehyde-releaser", tier: 1, pattern: /\b(?:dmdm hydantoin|imidazolidinyl urea|quaternium[- ]?15)\b/i, titlePrefix: "Formaldehyde-releasing preservative", body: "Tier 1 in the guide: a preservative family associated there with allergic contact dermatitis.", multiple: true },
    { key: "paraben", tier: 1, pattern: /\b(?:(?:methyl|propyl|butyl)[\s-]?paraben|parabens?)\b/i, titlePrefix: "Paraben", body: "Tier 1 in the guide: a paraben flagged by the rubric's clean-beauty filter.", multiple: true, override: "free-from" },
    { key: "phthalate", tier: 1, pattern: /\b(?:diethyl phthalate|dep|dibutyl phthalate|dbp|di(?:2[- ]?)?ethylhexyl phthalate|dehp)\b/i, titlePrefix: "Phthalate", body: "Tier 1 in the guide: a phthalate watchlist match.", multiple: true, identity: (match) => /^(?:dep|diethyl phthalate)$/i.test(match) ? "dep" : /^(?:dbp|dibutyl phthalate)$/i.test(match) ? "dbp" : "dehp" },
    { key: "oxy-octino", tier: 1, pattern: /\b(?:oxybenzone|octinoxate)\b/i, titlePrefix: "Chemical sunscreen filter", body: "Tier 1 in the guide: a sunscreen-filter watchlist match.", multiple: true },
    { key: "triclosan", tier: 1, pattern: /\btriclosan\b/i, title: "Triclosan", body: "Tier 1 in the guide: an antibacterial ingredient flagged in its scoring rationale." },
    { key: "hydroquinone-bha-bht", tier: 1, pattern: /\b(?:hydroquinone|bha|bht)\b/i, titlePrefix: "Harsh skin sensitizer", body: "Tier 1 in the guide: a skin-brightening or antioxidant watchlist match.", multiple: true },
    { key: "fragrance", tier: 2, pattern: /\b(?:parfum|fragrance|perfume)\b/i, title: "Parfum / fragrance", body: "Tier 2 in the guide: a fragrance match, listed as a frequent contact-sensitivity watchout." },
    { key: "sles", tier: 2, pattern: /\b(?:sodium laureth sulfate|sles)\b/i, title: "Sodium Laureth Sulfate (SLES)", body: "Tier 2 in the guide: a surfactant watchout, described as milder than SLS but potentially drying.", override: "free-from" },
    { key: "isopropyl-ester", tier: 2, pattern: /\b(?:isopropyl myristate|ipm|isopropyl palmitate|ipp)\b/i, titlePrefix: "Pore-clogging emollient", body: "Tier 2 in the guide: this emollient is flagged for a high comedogenic rating.", multiple: true, identity: (match) => /myristate|ipm/i.test(match) ? "ipm" : "ipp", override: "acne-prone" },
    { key: "coconut-cocoa", tier: 2, pattern: /\b(?:cocos nucifera(?:\s*\([^)]*\))? oil|coconut oil|cocoa butter|theobroma cacao seed butter)\b/i, titlePrefix: "Pore-clogging oil or butter", body: "Tier 2 in the guide: this oil or butter is flagged as a possible pore-clogging ingredient.", multiple: true, identity: (match) => /coconut|cocos/i.test(match) ? "coconut-oil" : "cocoa-butter", override: "acne-prone" },
    { key: "drying-alcohol", tier: 2, pattern: /\b(?:alcohol denat\.?|sd alcohol(?: \d+)?|ethanol)\b/i, titlePrefix: "Drying alcohol", body: "Tier 2 in the guide: this alcohol is flagged as potentially weakening the lipid barrier.", multiple: true },
    { key: "essential-oil", tier: 2, pattern: /\b(?:lavender(?: oil)?|lavandula angustifolia(?: flower)? oil|tea tree(?: oil)?|melaleuca alternifolia(?: leaf)? oil|citrus(?: [a-z]+){0,2} (?:peel )?oil|peppermint(?: oil)?|mentha piperita(?: oil)?)\b/i, titlePrefix: "Essential oil", body: "Tier 2 in the guide: an essential oil that may contain fragrance allergens.", multiple: true, identity: (match) => /lavandula|lavender/i.test(match) ? "lavender" : /melaleuca|tea tree/i.test(match) ? "tea tree" : /citrus/i.test(match) ? "citrus" : "peppermint" },
    { key: "synthetic-dye", tier: 2, pattern: /\b(?:ci\s*)?(?:42090|19140|14700)\b/i, titlePrefix: "Synthetic dye", body: "Tier 2 in the guide: a listed CI colorant with no skin-care benefit assigned by the rubric.", multiple: true, identity: (match) => "ci:" + match.replace(/\D/g, "") },
    { key: "cocamide", tier: 2, pattern: /\bcocamide\s+(?:dea|mea|tea)\b/i, titlePrefix: "Cocamide foaming agent", body: "Tier 2 in the guide: a foam-booster watchlist match.", multiple: true },
    { key: "benzophenone", tier: 2, pattern: /\bbenzophenone[- ]?[34]\b/i, titlePrefix: "Benzophenone UV stabilizer", body: "Tier 2 in the guide: a UV-stabilizer watchlist match.", multiple: true },
    { key: "phenoxyethanol", tier: 3, pattern: /\bphenoxyethanol\b/i, title: "Phenoxyethanol", body: "Tier 3 in the guide: a lower-risk preservative match with a small deduction." },
    { key: "silicone", tier: 3, pattern: /\b(?:dimethicone|cyclopentasiloxane)\b/i, titlePrefix: "Silicone", body: "Tier 3 in the guide: a low-risk, context-dependent watchout.", multiple: true },
    { key: "peg", tier: 3, pattern: /\bpeg[- ]?(?:7|40|100(?: stearate)?)\b/i, titlePrefix: "Polyethylene glycol", body: "Tier 3 in the guide: a low-risk emulsifier match.", multiple: true, identity: (match) => match.toLowerCase().replace(/[- ]+/g, "") },
    { key: "fatty-alcohol", tier: 3, pattern: /\b(?:cetyl alcohol|cetearyl alcohol|stearic acid)\b/i, titlePrefix: "Fatty alcohol / acid", body: "Tier 3 in the guide: a lower-risk emollient or thickener match.", multiple: true }
  ];

  let currentType = "food";
  let selectedProfiles = new Set(["low-sugar"]);
  let photoUrl = null;
  let toastTimer = null;
  let lastFlags = [];
  let ocrWorker = null;

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2900);
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function renderProfiles() {
    const active = profiles[currentType].find((profile) => selectedProfiles.has(profile.id));
    $('#active-profile-label').textContent = currentType === 'skin'
      ? 'STRICT SKINCARE · FILTERS ON'
      : 'CHECKING · ' + (active ? active.name.toUpperCase() : 'GENERAL LABEL CHECK');
  }

  function setType(type) {
    currentType = type;
    selectedProfiles = new Set([type === "food" ? "low-sugar" : "acne-prone"]);
    typeButtons.forEach((button) => {
      const active = button.dataset.type === type;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("#result-kind").textContent = type === "food" ? "FOOD & DRINK" : "SKINCARE";
    $("#product-name").value = type === "food" ? "Oat bites" : "Daily face moisturiser";
    $("#claim-text").value = type === "food" ? "Zero added sugar" : "Non-comedogenic";
    $("#find-alternatives").innerHTML = type === "food" ? "<span>Find products in Open Food Facts</span><span>↗</span>" : "<span>Food database alternatives unavailable for skincare</span><span>↗</span>";
    ingredientsBox.value = type === "food"
      ? "Whole oats (38%), palm oil, maida, added sugar, maltodextrin, cocoa powder, sea salt."
      : "Aqua, glycerin, niacinamide, coconut oil, isopropyl myristate, phenoxyethanol, fragrance.";
    clearPhotoFile(false);
    renderProfiles();
    updateCharCount();
    runAnalysis();
  }

  function getMatches(text) {
    const all = [];
    selectedProfiles.forEach((profile) => {
      (flagRules[profile] || []).forEach((rule) => {
        const match = text.match(rule.test);
        if (match && !all.some((item) => item.title === rule.title)) all.push({ ...rule, profile, matchedText: match[0] });
      });
    });
    return all.sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.level] - ({ high: 0, medium: 1, low: 2 }[b.level])));
  }

  function normalizeIngredient(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function getIngredientPositions(text) {
    const marker = /\b(?:ingredients?|inci)\s*[:\-]\s*/i.exec(text);
    const listText = marker ? text.slice(marker.index + marker[0].length) : text;
    return listText.split(/[,;\n]+/)
      .map((part) => part.trim())
      .filter(Boolean);
  }

  function collectSkincareRisks(text) {
    const positions = getIngredientPositions(text);
    const ingredientText = positions.join(", ");
    const risks = [];
    const seen = new Set();
    skincareTierRules.forEach((rule) => {
      const globalPattern = new RegExp(rule.pattern.source, rule.pattern.flags + "g");
      const matches = [...ingredientText.matchAll(globalPattern)];
      if (!matches.length) return;
      const chosen = rule.multiple ? matches : [matches[0]];
      chosen.forEach((match) => {
        const ingredient = match[0].replace(/\s+/g, " ").trim();
        if (rule.key === "benzophenone" && /benzophenone[- ]?3/i.test(ingredient) && /\boxybenzone\b/i.test(ingredientText)) return;
        const ingredientIdentity = rule.identity ? rule.identity(ingredient) : normalizeIngredient(ingredient);
        const identity = rule.key + (rule.multiple ? ":" + ingredientIdentity : "");
        if (seen.has(identity)) return;
        seen.add(identity);
        const normalizedIngredient = normalizeIngredient(ingredient);
        const inTopFive = rule.tier <= 2 && positions.slice(0, 5).some((position) => normalizeIngredient(position).includes(normalizedIngredient));
        const basePoints = rule.tier === 1 ? 20 : rule.tier === 2 ? 10 : 5;
        const positionPenalty = inTopFive ? 5 : 0;
        const points = basePoints + positionPenalty;
        const title = rule.title || rule.titlePrefix + ": " + ingredient;
        const body = rule.body + (inTopFive ? " It appears in the first five ingredients, adding a further 5-point deduction." : "");
        const tag = "TIER " + rule.tier + " · −" + basePoints + (inTopFive ? " + TOP 5 −5" : "");
        risks.push({
          identity,
          ingredient,
          tier: rule.tier,
          level: rule.tier === 1 ? "high" : rule.tier === 2 ? "medium" : "low",
          points,
          positionPenalty,
          override: rule.override || "",
          icon: rule.tier === 1 ? "!" : rule.tier === 2 ? "↗" : "·",
          title,
          body,
          tag
        });
      });
    });
    return risks.sort((a, b) => a.tier - b.tier);
  }

  function collectScoringRisks(text) {
    if (currentType === "skin") return collectSkincareRisks(text);
    const aliases = { "102": "tartrazine", "104": "quinoline yellow", "110": "sunset yellow", "122": "carmoisine", "124": "ponceau 4r", "127": "erythrosine", "129": "allura red", "133": "brilliant blue" };
    const colorNames = /\b(?:tartrazine|sunset yellow|allura red|brilliant blue|carmoisine|quinoline yellow|erythrosine|ponceau 4r)\b/i;
    const numbered = /\b(?:INS\s*|E[- ]?)(\d{3,4})\b/i;
    const rules = (strictRiskRules[currentType] || []).filter((rule) => !rule.profile || selectedProfiles.has(rule.profile));
    const risks = [];
    const seen = new Set();

    rules.forEach((rule) => {
      const matches = [...text.matchAll(rule.pattern)];
      if (!matches.length) return;
      const chosen = rule.multiple ? matches : [matches[0]];
      chosen.forEach((match) => {
        const ingredient = match[0].replace(/\s+/g, " ").trim();
        if (rule.key === "artificial-colour" && /^artificial colou?rs?$/i.test(ingredient) && (colorNames.test(text) || numbered.test(text))) return;
        let identity = rule.key;
        if (rule.multiple) identity += ":" + normalizeIngredient(ingredient);
        if (rule.identity) identity = rule.identity(match);
        if (rule.key === "ins-additive") {
          const code = match[1];
          identity = aliases[code] ? "colour:" + aliases[code] : "numbered-additive:" + code;
        }
        if (rule.key === "artificial-colour" && colorNames.test(ingredient)) identity = "colour:" + normalizeIngredient(ingredient);
        if (seen.has(identity)) return;
        seen.add(identity);
        const points = currentType === "skin" ? (rule.level === "high" ? 25 : 12) : (rule.level === "high" ? 15 : 5);
        const title = rule.title || (rule.titlePrefix ? rule.titlePrefix + ": " + ingredient : ingredient);
        risks.push({
          identity,
          ingredient,
          level: rule.level === "high" ? "high" : "medium",
          points,
          icon: rule.level === "high" ? "!" : "↗",
          title,
          body: rule.body,
          tag: (rule.level === "high" ? "HIGH RISK" : "MODERATE RISK") + " · −" + points
        });
      });
    });

    getMatches(text).forEach((flag) => {
      const matchedText = normalizeIngredient(flag.matchedText);
      const alreadyCounted = risks.some((risk) => {
        const riskText = normalizeIngredient(risk.ingredient);
        return riskText && matchedText && (riskText.includes(matchedText) || matchedText.includes(riskText));
      });
      if (alreadyCounted) return;
      const level = flag.level === "high" ? "high" : "medium";
      const points = currentType === "skin" ? (level === "high" ? 25 : 12) : (level === "high" ? 15 : 5);
      const identity = "profile:" + flag.profile + ":" + matchedText;
      if (seen.has(identity)) return;
      seen.add(identity);
      risks.push({ identity, ingredient: flag.matchedText, level, points, icon: level === "high" ? "!" : "↗", title: flag.title, body: flag.body, tag: (level === "high" ? "HIGH RISK" : "MODERATE RISK") + " · −" + points });
    });
    return risks.sort((a, b) => (a.level === "high" ? 0 : 1) - (b.level === "high" ? 0 : 1));
  }

  function getClaimContext(text) {
    const claim = $("#claim-text").value.trim();
    if (!claim) return { kind: "neutral", text: "Add a front-of-pack statement above to compare it with the ingredient list." };
    if (currentType === "food") {
      const saysSugarFree = /zero|no|free|without|low/i.test(claim) && /sugar/i.test(claim);
      const hasMaltodextrin = /\bmaltodextrin\b/i.test(text);
      const hasSugar = /\b(sugar|glucose syrup|corn syrup|dextrose|sucrose|honey|agave syrup)\b/i.test(text);
      if (saysSugarFree && (hasMaltodextrin || hasSugar)) {
        const detail = hasSugar
          ? "A sugar-containing sweetener also appears in the ingredients. Check the nutrition panel and local rules for how this claim is defined."
          : "Maltodextrin is a fast-digesting carbohydrate, although it is not always classed as sugar in front-of-pack claims. Check total carbohydrates and local rules.";
        return { kind: "check", text: detail, evidence: hasMaltodextrin ? "Maltodextrin" : "Sweetener" };
      }
      if (saysSugarFree) return { kind: "clear", text: "No obvious sweetener match was found in the text you entered. That does not verify the claim; compare the nutrition panel and check local rules." };
    } else if (/non[- ]?comedogenic|won't clog/i.test(claim) && /\b(isopropyl myristate|coconut oil|cocos nucifera oil|ethylhexyl palmitate|myristyl myristate)\b/i.test(text)) {
      return { kind: "check", text: "A product claim cannot predict how your skin will respond. One ingredient in this list is flagged by some ingredient guides as a possible pore-clogging trigger for some people.", evidence: "Individual response varies" };
    }
    return { kind: "neutral", text: "No direct conflict was identified from the text you entered. Label claims depend on the complete formula and the rules where the product is sold." };
  }

  function renderFlags(flags, rawText) {
    const list = $("#flags-list");
    if (!flags.length) {
      if (!rawText.trim()) {
        list.innerHTML = '<div class="empty-flags">Add ingredient text and choose a profile to see what’s on your radar.</div>';
      } else if (selectedProfiles.has("nut-allergy")) {
        list.innerHTML = '<div class="empty-flags"><strong>No direct nut match in the text entered.</strong><br>That does not rule out cross-contact, missing text, or an incomplete OCR read. Check the full allergen statement and package.</div>';
      } else {
        list.innerHTML = '<div class="empty-flags"><strong>No direct profile match spotted.</strong><br>Ingredient names and text recognition can be incomplete. Review the full pack and nutrition panel.</div>';
      }
      return;
    }
    list.innerHTML = flags.slice(0, 5).map((flag) => {
      const tone = flag.level === "high" ? "red" : flag.level === "low" ? "green" : "";
      return `<article class="flag-card"><span class="flag-icon ${tone}">${flag.icon}</span><div class="flag-text"><h4>${escapeHtml(flag.title)}</h4><p>${escapeHtml(flag.body)}</p></div><span class="flag-tag ${tone}">${escapeHtml(flag.tag)}</span></article>`;
    }).join("");
    if (flags.length > 5) list.insertAdjacentHTML("beforeend", '<div class="more-flags">+ ' + (flags.length - 5) + ' more ingredient matches are included in the score.</div>');
  }

  function renderClaim(claim) {
    const area = $("#claim-content");
    if (claim.kind === "check") {
      area.innerHTML = `<span class="claim-pill">WORTH A CLOSER LOOK</span><div class="claim-receipt"><strong>“${escapeHtml(claim.evidence)}”</strong> appears on the back.<br>${escapeHtml(claim.text)}</div>`;
    } else {
      area.innerHTML = `<span class="claim-pill">${claim.kind === "clear" ? "NO MATCH FOUND" : "CLAIM CHECK"}</span><div>${escapeHtml(claim.text)}</div>`;
    }
  }

  function renderAlternatives() {
    const list = $("#alternatives-list");
    const intro = $("#alternatives-intro");
    let picks;
    if (currentType === "skin") {
      picks = selectedProfiles.has("fragrance-sensitive")
        ? [["Fragrance-free gel moisturiser", "Look for ‘fragrance-free’"], ["Simple cleanser", "Short ingredient list"]]
        : [["Fragrance-free gel moisturiser", "Non-comedogenic labelled"], ["Gentle foaming cleanser", "No added fragrance"]];
      intro.textContent = "Look for clear claims and compare the full ingredient list.";
    } else if (selectedProfiles.has("nut-allergy")) {
      picks = [["Air-popped popcorn", "Simple, unsweetened"], ["Roasted chickpeas", "Check allergen label"]];
      intro.textContent = "Ideas to explore. Always check the allergen statement and manufacturing warnings.";
    } else if (selectedProfiles.has("low-sugar")) {
      picks = [["Plain popcorn", "No sweet coating"], ["Roasted chickpeas", "Compare sugar per serving"]];
      intro.textContent = "Simple alternatives to compare. Check each nutrition panel and ingredient list.";
    } else {
      picks = [["Air-popped popcorn", "Short ingredient list"], ["Unsweetened oat bites", "Check the full label"]];
      intro.textContent = "A couple of simple-ingredient ideas to compare against this product.";
    }
    list.innerHTML = picks.map(([name, detail]) => `<div class="alternative"><b>${escapeHtml(name)}</b><span>${escapeHtml(detail)}</span></div>`).join("");
    $("#off-status").textContent = currentType === "food"
      ? "Ratings and ingredient data are community-submitted. Check each product label."
      : "Skincare ideas are label-reading prompts. Patch-test and follow professional advice for skin concerns.";
  }

  function runAnalysis() {
    const text = ingredientsBox.value.trim();
    if (text) clearAnalysisError();
    const flags = text ? collectScoringRisks(text) : [];
    const claim = getClaimContext(text);
    renderFlags(flags, text);
    renderClaim(claim);
    renderAlternatives();

    const tier1Count = flags.filter((item) => item.tier === 1 || (currentType === 'food' && item.level === 'high')).length;
    const tier2Count = flags.filter((item) => item.tier === 2 || (currentType === 'food' && item.level === 'medium')).length;
    const tier3Count = flags.filter((item) => item.tier === 3).length;
    const topFivePenalty = flags.reduce((sum, item) => sum + (item.positionPenalty || 0), 0);
    const deductions = flags.reduce((sum, item) => sum + item.points, 0);
    const rawScore = text ? Math.max(0, 100 - deductions) : null;
    let score = rawScore;
    const appliedCaps = [];
    if (currentType === 'skin' && text) {
      if (skincareFilterOverrides.parabenSulfateFree && flags.some((item) => item.override === 'free-from')) {
        score = Math.min(score, 40);
        appliedCaps.push('paraben/sulfate-free cap 40');
      }
      if (skincareFilterOverrides.acneProne && flags.some((item) => item.override === 'acne-prone')) {
        score = Math.min(score, 45);
        appliedCaps.push('acne-prone cap 45');
      }
    }
    $('#score-value').textContent = score === null ? '—' : score;
    const arc = $('#score-arc');
    arc.style.strokeDashoffset = score === null ? '320.44' : String(320.44 * (1 - score / 100));
    $('#score-ring').classList.toggle('no-score', score === null);
    let color, status, headline, description;
    if (score === null) {
      color = '#aeb7ad'; status = 'No score yet'; headline = 'Waiting for<br /><em>readable text.</em>'; description = 'A score appears only after ingredient text is available. An unreadable photo will not receive a default score.';
    } else if (score >= 80) {
      color = '#80aa6f'; status = 'Few strict-rule matches'; headline = 'Fewer flags<br /><em>in this text.</em>';
      description = currentType === 'skin'
        ? 'Skincare rubric: ' + tier1Count + ' Tier 1 (−20 each), ' + tier2Count + ' Tier 2 (−10 each), ' + tier3Count + ' Tier 3 (−5 each). Top-five extra: −' + topFivePenalty + '. ' + (appliedCaps.length ? 'Caps: ' + appliedCaps.join('; ') + '.' : 'No override cap triggered.')
        : 'Food rubric: ' + tier1Count + ' high-risk (−15 each), ' + tier2Count + ' moderate-risk (−5 each).';
    } else if (score >= 60) {
      color = '#c59a4a'; status = 'Several things to review'; headline = 'Take a closer<br /><em>look at this.</em>';
      description = currentType === 'skin'
        ? 'Skincare rubric: ' + tier1Count + ' Tier 1 (−20 each), ' + tier2Count + ' Tier 2 (−10 each), ' + tier3Count + ' Tier 3 (−5 each). Top-five extra: −' + topFivePenalty + '. ' + (appliedCaps.length ? 'Caps: ' + appliedCaps.join('; ') + '.' : 'No override cap triggered.')
        : 'Food rubric: ' + tier1Count + ' high-risk (−15 each), ' + tier2Count + ' moderate-risk (−5 each). Verify the full package.';
    } else {
      color = '#d1785b'; status = 'Many strict-rule matches'; headline = 'A lot to<br /><em>think about.</em>';
      description = currentType === 'skin'
        ? 'Skincare rubric: ' + tier1Count + ' Tier 1 (−20 each), ' + tier2Count + ' Tier 2 (−10 each), ' + tier3Count + ' Tier 3 (−5 each). Top-five extra: −' + topFivePenalty + '. ' + (appliedCaps.length ? 'Caps: ' + appliedCaps.join('; ') + '.' : 'Review the red flags below.')
        : 'Food rubric: ' + tier1Count + ' high-risk (−15 each), ' + tier2Count + ' moderate-risk (−5 each). Review the red flags below.';
    }
    arc.style.stroke = color;
    $('#score-kicker').innerHTML = '<span class="score-dot" style="background:' + color + '"></span>' + escapeHtml(status);
    $('#results-title').innerHTML = headline;
    $('#score-description').textContent = description;
  }

  function clearAnalysisError() {
    const error = $('#analysis-error');
    error.hidden = true;
    error.textContent = '';
  }

  function showReadError() {
    const message = 'Could not read label — please upload a clearer photo';
    ingredientsBox.value = '';
    updateCharCount();
    runAnalysis();
    const error = $('#analysis-error');
    error.textContent = message;
    error.hidden = false;
    photoStatus.innerHTML = '<span class="status-dot"></span> Text could not be read';
    notify(message);
  }

  function updateCharCount() { $("#char-count").textContent = `${ingredientsBox.value.length} chars`; }

  function showFile(file) {
    if (!file || !file.type.startsWith("image/")) { notify("Choose a photo file to continue."); return; }
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    photoPreview.src = photoUrl;
    photoPreview.hidden = false;
    uploadPhoto.hidden = true;
    clearPhoto.hidden = false;
    ingredientsBox.value = "";
    updateCharCount();
    clearAnalysisError();
    runAnalysis();
    photoStatus.innerHTML = '<span class="status-dot ready"></span> Photo ready to read';
  }

  function clearPhotoFile(resetStatus = true) {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = null;
    photoPreview.removeAttribute("src");
    photoPreview.hidden = true;
    uploadPhoto.hidden = false;
    photoInput.value = "";
    clearPhoto.hidden = true;
    if (resetStatus) photoStatus.innerHTML = '<span class="status-dot"></span> No photo selected';
  }

  async function readPhoto() {
    if (!photoUrl) {
      photoInput.click();
      return;
    }
    if (!window.Tesseract) {
      readButton.disabled = true;
      readButton.innerHTML = '<span class="spin">✳</span> Loading text reader…';
      try {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@6/dist/tesseract.min.js";
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      } catch {
        readButton.disabled = false;
        readButton.innerHTML = '<span class="read-icon">✳</span> Read label from photo <span class="button-arrow">↗</span>';
        showReadError();
        return;
      }
    }
    readButton.disabled = true;
    readButton.innerHTML = '<span class="spin">✳</span> Reading label…';
    photoStatus.innerHTML = '<span class="status-dot ready"></span> Reading photo on this device';
    try {
      if (!ocrWorker) {
        ocrWorker = await window.Tesseract.createWorker("eng", 1, {
          logger: (message) => {
            if (message.status === "recognizing text" && message.progress > 0) {
              const percent = Math.round(message.progress * 100);
              photoStatus.innerHTML = '<span class="status-dot ready"></span> Reading label · ' + percent + '%';
            }
          }
        });
      }
      const result = await ocrWorker.recognize(photoUrl);
      const recognized = result.data.text.trim();
      const confidence = Number(result.data.confidence) || 0;
      const readableTerms = /\b(?:ingredients?|water|aqua|sugar|oats?|glycerin|oil|flour|salt|niacinamide)\b/i.test(recognized);
      const looksLikeIngredients = readableTerms || /\b(?:ingredient|inci)\b/i.test(recognized) || (recognized.split(/[,;]/).length >= 3 && confidence >= 25);
      if (recognized.length < 10 || !looksLikeIngredients || (confidence < 20 && !readableTerms)) {
        showReadError();
      } else {
        ingredientsBox.value = recognized.replace(/\s+/g, " ");
        updateCharCount();
        runAnalysis();
        photoStatus.innerHTML = '<span class="status-dot ready"></span> Text read · review it below';
        notify("Label read. Review the text for OCR mistakes.");
        ingredientsBox.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } catch {
      showReadError();
    }
    readButton.disabled = false;
    readButton.innerHTML = '<span class="read-icon">✳</span> Read label from photo <span class="button-arrow">↗</span>';
  }

  function bestAlternatives(products) {
    const currentName = $("#product-name").value.trim().toLowerCase();
    const isAllergyCheck = selectedProfiles.has("nut-allergy");
    return products.filter((product) => {
      const name = (product.product_name || "").trim();
      if (name.length < 3 || name.toLowerCase() === currentName) return false;
      const source = `${product.product_name || ""} ${product.ingredients_text || ""} ${product.allergens || ""} ${product.allergens_tags || ""}`;
      if (isAllergyCheck && /\b(peanut|groundnut|almond|cashew|hazelnut|walnut|pistachio|pecan|macadamia|nut)s?\b/i.test(source)) return false;
      const grade = String(product.nutriscore_grade || product.nutrition_grades || "").toLowerCase();
      const sugar = Number(product.nutriments?.sugars_100g);
      const nova = Number(product.nova_group);
      const suitable = selectedProfiles.has("low-sugar")
        ? (Number.isFinite(sugar) && sugar <= 8) || ["a", "b"].includes(grade)
        : selectedProfiles.has("clean-eating")
          ? ([1, 2, 3].includes(nova) || ["a", "b"].includes(grade))
          : Boolean(name);
      return suitable;
    }).sort((a, b) => {
      const rank = (item) => {
        let points = 0;
        const grade = String(item.nutriscore_grade || item.nutrition_grades || "").toLowerCase();
        if (grade === "a") points += 5; else if (grade === "b") points += 3;
        const sugar = Number(item.nutriments?.sugars_100g);
        if (Number.isFinite(sugar)) points += Math.max(0, 5 - sugar / 5);
        const nova = Number(item.nova_group);
        if (Number.isFinite(nova)) points += Math.max(0, 4 - nova);
        return points;
      };
      return rank(b) - rank(a);
    }).slice(0, 2);
  }

  async function findAlternatives() {
    if (currentType === "skin") {
      window.open("https://world.openbeautyfacts.org/", "_blank", "noopener,noreferrer");
      notify("Open Beauty Facts is a separate product database.");
      return;
    }
    const name = $("#product-name").value.trim();
    if (!name) { notify("Add a product name to find similar items."); $("#product-name").focus(); return; }
    const button = $("#find-alternatives");
    const status = $("#off-status");
    button.disabled = true;
    button.innerHTML = "<span>Checking Open Food Facts…</span><span class='spin'>✳</span>";
    status.textContent = "Searching the community product database…";
    try {
      const terms = [name, selectedProfiles.has("low-sugar") ? "low sugar" : ""].filter(Boolean).join(" ");
      const params = new URLSearchParams({ search_terms: terms, search_simple: "1", action: "process", json: "1", page_size: "30", fields: "product_name,brands,nutriscore_grade,nutrition_grades,nova_group,nutriments,ingredients_text,allergens,allergens_tags,url" });
      const response = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?${params.toString()}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error("Database unavailable");
      const data = await response.json();
      const matches = bestAlternatives(data.products || []);
      if (!matches.length) {
        status.textContent = "No suitable matches found in this search. The ideas above are general alternatives; check their labels in store.";
      } else {
        $("#alternatives-list").innerHTML = matches.map((product) => {
          const nameText = product.product_name || "Product";
          const brand = product.brands ? ` · ${product.brands}` : "";
          const details = [];
          const grade = String(product.nutriscore_grade || product.nutrition_grades || "").toUpperCase();
          if (grade && grade !== "UNKNOWN") details.push(`Nutri-Score ${grade}`);
          if (product.nova_group) details.push(`NOVA ${product.nova_group}`);
          if (Number.isFinite(Number(product.nutriments?.sugars_100g))) details.push(`${product.nutriments.sugars_100g}g sugars / 100g`);
          const detailText = details.length ? details.join(" · ") : "Details listed in Open Food Facts";
          const url = /^https:\/\//i.test(product.url || "") ? product.url : "https://world.openfoodfacts.org/";
          return `<div class="alternative"><b>${escapeHtml(nameText)}${escapeHtml(brand)}</b><span>${escapeHtml(detailText)}</span><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">View product ↗</a></div>`;
        }).join("");
        status.innerHTML = '<a href="https://world.openfoodfacts.org/" target="_blank" rel="noreferrer">Open Food Facts</a> match. Community data may be incomplete; verify allergen and nutrition labels.';
      }
    } catch {
      status.textContent = "Could not fetch product data — please try again. The score above is calculated from ingredient text only.";
    } finally {
      button.disabled = false;
      button.innerHTML = "<span>Find products in Open Food Facts</span><span>↗</span>";
    }
  }

  typeButtons.forEach((button) => button.addEventListener("click", () => setType(button.dataset.type)));
  uploadZone.addEventListener("click", () => photoInput.click());
  uploadZone.addEventListener("dragover", (event) => { event.preventDefault(); uploadZone.classList.add("dragging"); });
  uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("dragging"));
  uploadZone.addEventListener("drop", (event) => { event.preventDefault(); uploadZone.classList.remove("dragging"); showFile(event.dataTransfer.files[0]); });
  photoInput.addEventListener("change", () => showFile(photoInput.files[0]));
  clearPhoto.addEventListener("click", () => clearPhotoFile());
  readButton.addEventListener("click", readPhoto);
  $("#analyze-button").addEventListener("click", () => {
    runAnalysis();
    $(".results-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#find-alternatives").addEventListener("click", findAlternatives);
  ingredientsBox.addEventListener("input", () => { updateCharCount(); runAnalysis(); });
  $("#claim-text").addEventListener("input", runAnalysis);
  $("#product-name").addEventListener("input", () => { $("#off-status").textContent = "Ratings and ingredient data are community-submitted. Check each product label."; });

  renderProfiles();
  updateCharCount();
  runAnalysis();
})();
