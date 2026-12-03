// ============================================================================
// GURU JI VISION — BILINGUAL (EN / BN) CROP PRODUCTION, DISEASE & PEST GUIDE
// ============================================================================
// Enriches all 6 existing crops from config.js (CROP_PRESETS) without altering
// or duplicating the base preset structure used by calculators.
//
// Agricultural Reliability Policy:
// - Grounded in ICAR Institutes (NRRI, IIWBR, CPRI, DRMR, IIHR, CRIJAF),
//   State Agricultural Universities (BCKV, UBKV, PAU, GBPUAT), and KVK /
//   CIBRC IPM guidelines for Indian conditions.
// - Explicitly distinguishes Verified ICAR/SAU Recommendations from General
//   Educational Guidance and clearly marks where local KVK / ADA dose
//   confirmation is required instead of fabricating unverified figures.
// - Explicitly distinguishes Disease Resistance vs Pest Resistance vs
//   Abiotic / General Stress Tolerance in every variety entry.
// ============================================================================

import { CROP_PRESETS } from "./config.js";

export const CROP_GUIDE_TABS = [
  { key: "overview", en: "Crop Overview", bn: "ফসলের পরিচিতি" },
  { key: "production", en: "Production Practices", bn: "চাষাবাদ পদ্ধতি" },
  { key: "irrigation", en: "Irrigation", bn: "সেচ ব্যবস্থাপনা" },
  { key: "nutrients", en: "Nutrient Management", bn: "সার ও পুষ্টি" },
  { key: "pests", en: "Pest Management", bn: "পোকামাকড় দমন" },
  { key: "diseases", en: "Disease Management", bn: "রোগ ব্যবস্থাপনা" },
  { key: "varieties", en: "Resistant Varieties", bn: "প্রতিরোধী জাত" },
  { key: "harvest", en: "Harvest & Post-Harvest", bn: "ফসল সংগ্রহ ও সংরক্ষণ" }
];

export const PESTICIDE_SAFETY_PRECAUTIONS = {
  title: {
    en: "Safe Pesticide Use & CIBRC Precautions",
    bn: "কীটনাশক ও ছত্রাকনাশক ব্যবহারের নিরাপদ সতর্কতা"
  },
  points: [
    {
      en: "Always follow the CIBRC-approved label claim and confirm exact local dosage with your nearest KVK or Block Agriculture Office (ADA) before spraying.",
      bn: "স্প্রে করার আগে সর্বদা CIBRC অনুমোদিত লেবেল নির্দেশিকা মেনে চলুন এবং সঠিক স্থানীয় মাত্রার জন্য নিকটস্থ KVK বা ব্লক কৃষি দপ্তরের (ADA) পরামর্শ নিন।"
    },
    {
      en: "Spray during calm morning or late afternoon hours; never spray against wind or during peak bee foraging on flowering crops.",
      bn: "বাতাস কম থাকা অবস্থায় সকাল বা বিকেলে স্প্রে করুন; বাতাসের বিপরীতে অথবা ফুল ফোটার সময় মৌমাছির বিচরণকালে স্প্রে করবেন না।"
    },
    {
      en: "Wear protective gloves, face mask, full-sleeve clothing, and wash hands and clothes thoroughly with soap after spraying.",
      bn: "স্প্রে করার সময় হাতে গ্লাভস, মুখে মাস্ক ও ফুল-হাতা জামা পরুন এবং কাজ শেষে সাবান দিয়ে হাত-মুখ ও পোশাক ভালোভাবে ধুয়ে ফেলুন।"
    },
    {
      en: "Strictly observe the Pre-Harvest Interval (PHI) listed on the product label before harvesting edible produce.",
      bn: "খাওয়ার যোগ্য ফসল তোলার আগে ওষুধের প্যাকেটে উল্লেখিত অপেক্ষাকাল (Pre-Harvest Interval / PHI) অবশ্যই মেনে চলুন।"
    },
    {
      en: "Store pesticides locked away from children, food, and livestock, and never reuse empty chemical containers.",
      bn: "কীটনাশক শিশু, খাদ্য ও গবাদিপশুর নাগালের বাইরে তালাবদ্ধ রাখুন এবং খালি বোতল কখনোই পুনরায় ব্যবহার করবেন না।"
    }
  ]
};

export const CROP_DETAILED_GUIDES = {
  // ==========================================================================
  // 1. PADDY / RICE (Oryza sativa)
  // ==========================================================================
  paddy: {
    scientificName: "Oryza sativa L.",
    seasonTag: "KHARIF",
    seasonLabel: {
      en: "Kharif / Aman (Jun–Nov) & Boro / Summer (Dec–May)",
      bn: "খরিফ / আমন (জুন–নভেম্বর) ও বোরো (ডিসেম্বর–মে)"
    },
    soilPhLabel: {
      en: "5.5 – 6.5 (Clayey loam / alluvial soil with good water retention)",
      bn: "৫.৫ – ৬.৫ (জলধারণ ক্ষমতাসম্পন্ন এঁটেল দোআঁশ বা পলি মাটি)"
    },
    sourceAuthority: {
      en: "ICAR-NRRI (Cuttack), BCKV / UBKV & State Agriculture Dept. Package of Practices",
      bn: "ICAR-NRRI (কটক), BCKV / UBKV এবং রাজ্য কৃষি দপ্তরের অনুমোদিত চাষাবাদ নির্দেশিকা"
    },
    overview: {
      introduction: {
        en: "Paddy (Rice) is the staple food grain of India and the backbone of West Bengal and Eastern Indian agriculture. Grown across Aman (Kharif), Aus (Pre-Kharif), and Boro (Winter/Summer) seasons, scientific nursery management, timely transplanting, balanced nutrition, and IPM strongly boost grain yield and milling quality.",
        bn: "ধান ভারতের প্রধান খাদ্যশস্য এবং পশ্চিমবঙ্গ ও পূর্ব ভারতের কৃষির মূল ভিত্তি। আমন (খরিফ), আউশ (প্রাক-খরিফ) ও বোরো মৌসুমে বৈজ্ঞানিক বীজতলা তৈরি, সময়মতো রোপণ, সুষম সার প্রয়োগ ও সমন্বিত বালাই দমন (IPM) অনুসরণ করলে ফলন ও চালের গুণগত মান উল্লেখযোগ্যভাবে বৃদ্ধি পায়।"
      },
      climateAndSoil: {
        en: "Warm and humid climate with 21°C–35°C temperature during vegetative growth and bright sunshine during flowering/grain filling. Clayey loam to silty clay soils (pH 5.5–6.5) with good water-holding capacity are ideal; ensure drainage channels for flash-flood-prone lowlands.",
        bn: "ধানের অঙ্গজ বৃদ্ধির জন্য উষ্ণ ও আর্দ্র আবহাওয়া (২১°–৩৫° সে.) এবং ফুল আসা ও দানা বাঁধার সময় পর্যাপ্ত রোদ প্রয়োজন। ৫.৫–৬.৫ pH যুক্ত এঁটেল দোআঁশ ও পলি মাটি সবচেয়ে উপযোগী; নিচু ও জলমগ্ন জমিতে নিকাশি নালা রাখা জরুরি।"
      },
      recommendedVarieties: {
        en: "Popular ICAR/SAU varieties for Eastern India & West Bengal include MTU 7029 (Swarna), Swarna-Sub1, IET 4786 (Satabdi), IET 4094 (Khitish), IR 64 / IR 64-Sub1, Lalat, MTU 1010, and DRR Dhan 42/44. For hybrids (e.g., Arize / ICAR-IIRR hybrids), always procure fresh F1 certified seed each season.",
        bn: "পশ্চিমবঙ্গ ও পূর্ব ভারতের জনপ্রিয় অনুমোদিত জাতগুলির মধ্যে MTU 7029 (স্বর্ণ), স্বর্ণ-সাব১ (Swarna-Sub1), IET 4786 (শতাব্দী), IET 4094 (ক্ষিতীশ), IR 64, ললাট, MTU 1010 ও DRR Dhan 42/44 উল্লেখযোগ্য। হাইব্রিড ধানের ক্ষেত্রে প্রতি মৌসুমে নতুন প্রত্যয়িত F1 বীজ ব্যবহার করা উচিত।"
      },
      verificationNote: {
        en: "Note: Exact local variety selection and chemical dosage vary by agro-climatic zone (submergence-prone vs upland vs coastal saline). Verify local district recommendations with your KVK.",
        bn: "দ্রষ্টব্য: জমি অনুযায়ী (নিচু, উঁচু বা উপকূলীয় লবণাক্ত) সঠিক জাত ও ওষুধের মাত্রা ভিন্ন হতে পারে। স্থানীয় জেলা সুপারিশের জন্য নিকটস্থ KVK-র সাথে যাচাই করুন।"
      }
    },
    production: {
      landPreparation: {
        en: "Plough deeply in summer to expose soil-borne pests and weeds. Before transplanting, puddle the main field 2–3 times with 5–7 cm standing water, incorporate well-rotted FYM/compost, and level accurately with a plank/laser leveller for uniform water and weed management.",
        bn: "মাটির নিচের পোকামাকড় ও আগাছা ধ্বংস করতে গ্রীষ্মকালে গভীর চাষ দিন। রোপণের আগে ৫–৭ সেমি জলে ২–৩ বার কাদা চাষ (Puddling) করে পচা গোবর/কম্পোস্ট মিশিয়ে মই দিয়ে জমি সমতল করুন যাতে জল ও আগাছা সমানভাবে নিয়ন্ত্রণ করা যায়।"
      },
      seedRateAndTreatment: {
        en: "Transplanted: 30–40 kg/ha (approx. 4–5 kg/bigha); SRI method: 5–6 kg/ha; Hybrid: 15 kg/ha. Select healthy seeds using 2% salt water flotation, wash in clean water, and treat with Trichoderma viride or CIBRC-recommended seed-dressing fungicide (e.g., Carbendazim / Tricyclazole as per label) before soaking and incubation.",
        bn: "রোপণ পদ্ধতি: ৩০–৪০ কেজি/হেক্টর (প্রায় ৪–৫ কেজি/বিঘা); SRI পদ্ধতি: ৫–৬ কেজি/হেক্টর; হাইব্রিড: ১৫ কেজি/হেক্টর। ২% নুন জলে পুষ্ট বীজ বাছাই করে পরিষ্কার জলে ধুয়ে নিন এবং অঙ্কুরোদগমের আগে Trichoderma viride অথবা অনুমোদিত বীজ শোধনকারী ছত্রাকনাশক (লেবেল মাত্রা অনুযায়ী) দিয়ে শোধন করুন।"
      },
      sowingTime: {
        en: "Aman (Kharif): Nursery sowing in June; transplanting July–mid-August (21–25 day old seedlings). Boro: Nursery sowing Nov–Dec (protect nursery from cold using polythene tunnel/straw mulch); transplanting Jan–Feb (30–35 day old seedlings). SRI: Transplant young 10–14 day old seedlings.",
        bn: "আমন (খরিফ): জুন মাসে বীজতলা এবং জুলাই থেকে মধ্য-আগস্টে ২১–২৫ দিন বয়সী চারা রোপণ। বোরো: নভেম্বর–ডিসেম্বরে বীজতলা (শীত থেকে চারা বাঁচাতে পলিথিন ছাউনি বা খড়ের আচ্ছাদন দিন) এবং জানুয়ারি–ফেব্রুয়ারিতে ৩০–৩৫ দিন বয়সী চারা রোপণ। SRI পদ্ধতিতে ১০–১৪ দিন বয়সী কচি চারা রোপণ করুন।"
      },
      spacingAndPlanting: {
        en: "Standard transplanting: 20 cm × 15 cm (2–3 seedlings/hill at shallow 2–3 cm depth). Boro / close spacing: 15 cm × 15 cm. SRI: 25 cm × 25 cm square grid with 1 young seedling/hill. Leave 30 cm alleyways after every 8–10 rows to allow air movement and monitoring against BPH.",
        bn: "সাধারণ রোপণ দূরত্ব: ২০ সেমি × ১৫ সেমি (প্রতি গুছিতে ২–৩টি চারা, ২–৩ সেমি অগভীর রোপণ)। বোরো ধানে ১৫ সেমি × ১৫ সেমি। SRI পদ্ধতিতে ২৫ সেমি × ২৫ সেমি বর্গাকার দূরত্বে ১টি করে চারা। বাদামি শোষক পোকা (BPH) প্রতিরোধ ও হাওয়া চলাচলের জন্য প্রতি ৮–১০ সারি পর ৩০ সেমি ফাঁকা পথ (Alleyway) রাখুন।"
      },
      weedManagement: {
        en: "Critical weed-free period is 15–45 Days After Transplanting (DAT). Use cono-weeder / rotary weeder twice (15 & 30 DAT) in line-transplanted or SRI fields, or 2 hand weedings at 20 and 40 DAT. If labour is scarce, apply CIBRC-approved pre-emergence herbicide (e.g., Pretilachlor / Butachlor) within 3–5 DAT on moist soil per label instructions.",
        bn: "রোপণের ১৫–৪৫ দিন পর্যন্ত জমি আগাছামুক্ত রাখা অত্যন্ত জরুরি। সারিতে রোপণ বা SRI জমিতে ১৫ ও ৩০ দিনের মাথায় কোনউইডার (Cono-weeder) চালান অথবা ২০ ও ৪০ দিনে হাত দিয়ে নিড়ানি দিন। প্রয়োজনে রোপণের ৩–৫ দিনের মধ্যে ভেজা জমিতে অনুমোদিত প্রি-ইমার্জেন্স আগাছানাশক (লেবেল নির্দেশিকা মেনে) ব্যবহার করা যেতে পারে।"
      },
      interculturalOperations: {
        en: "Complete gap filling within 7–10 DAT using extra seedlings kept at field corners. Maintain field bunds cleanly to prevent rat burrows and grass-weed hosts of leaf folder and BPH. Pull out off-type / volunteer plants before flowering if saving seed.",
        bn: "রোপণের ৭–১০ দিনের মধ্যে মরে যাওয়া চারার জায়গায় অতিরিক্ত চারা দিয়ে শূন্যস্থান পূরণ (Gap filling) করুন। ইঁদুরের গর্ত ও পোকার আশ্রয়স্থল কমাতে জমির আল পরিষ্কার ও মেরামত রাখুন।"
      },
      growthStages: [
        {
          stage: { en: "Nursery & Establishment (0–15 DAT)", bn: "বীজতলা ও চারা প্রতিষ্ঠা (০–১৫ দিন)" },
          care: {
            en: "Maintain thin film of water (2 cm), fill gaps within 7–10 DAT, and monitor for thrips or caseworm.",
            bn: "জমিতে ২ সেমি পাতলা জল রাখুন, ৭–১০ দিনে শূন্যস্থান পূরণ করুন এবং থ্রিপস বা চুঙ্গি পোকার নজরদারি চালান।"
          }
        },
        {
          stage: { en: "Active Tillering (15–40 DAT)", bn: "সক্রিয় পাশকাঠি গজানো (১৫–৪০ দিন)" },
          care: {
            en: "Apply first Nitrogen top-dressing after weeding; install Stem Borer pheromone traps (5/ha); practice Alternate Wetting & Drying (AWD).",
            bn: "নিড়ানির পর প্রথম দফা ইউরিয়া চাপান সার দিন; মাজরা পোকার জন্য ফেরোমন ফাঁদ (৫টি/হেক্টর) বসান এবং পর্যায়ক্রমে ভিজানো ও শুকানো (AWD) সেচ পদ্ধতি অনুসরণ করুন।"
          }
        },
        {
          stage: { en: "Panicle Initiation & Booting (45–65 DAT)", bn: "থোড় আসা ও গর্ভাবস্থা (৪৫–৬৫ দিন)" },
          care: {
            en: "Most water-sensitive stage: maintain 3–5 cm standing water. Apply final Nitrogen + Potash split. Scout base of stems for BPH and sheath blight.",
            bn: "সবচেয়ে জল-সংবেদনশীল পর্যায়: জমিতে ৩–৫ সেমি জল ধরে রাখুন। শেষ দফা নাইট্রোজেন ও পটাশ চাপান দিন। গোড়ায় বাদামি শোষক পোকা ও খোলপচা রোগ পরীক্ষা করুন।"
          }
        },
        {
          stage: { en: "Flowering, Milk & Dough Stage (70–105 DAT)", bn: "ফুল আসা ও দানা পুষ্ট হওয়া (৭০–১০৫ দিন)" },
          care: {
            en: "Maintain adequate moisture; avoid spraying during morning anthesis (8–11 AM). Watch for Gundhi bug at milk stage. Drain water 10–12 days before harvest.",
            bn: "পর্যাপ্ত রস বজায় রাখুন; সকালে ফুল ফোটার সময় (সকাল ৮–১১টা) স্প্রে করবেন না। দুধ-দানা অবস্থায় গন্ধী পোকার নজরদারি রাখুন এবং কাটার ১০–১২ দিন আগে জল বের করে দিন।"
          }
        }
      ]
    },
    irrigation: {
      summary: {
        en: "Rice does not require continuous deep flooding. Alternate Wetting and Drying (AWD) saves 20–30% irrigation water, strengthens roots, reduces methane emissions, and discourages Brown Plant Hopper (BPH).",
        bn: "ধানে সারাক্ষণ গভীর জল দাঁড় করিয়ে রাখার প্রয়োজন নেই। পর্যায়ক্রমে জমি ভিজানো ও শুকানো (AWD) পদ্ধতিতে ২০–৩০% সেচের জল বাঁচে, শিকড় শক্তিশালী হয় এবং বাদামি শোষক পোকার আক্রমণ কমে।"
      },
      criticalStages: [
        {
          stage: { en: "Transplanting & Root Establishment (0–10 DAT)", bn: "রোপণ ও শিকড় প্রতিষ্ঠা (০–১০ দিন)" },
          requirement: {
            en: "Keep 2–3 cm shallow standing water so young seedlings establish without submergence.",
            bn: "চারা সুন্দরভাবে লেগে যাওয়ার জন্য ২–৩ সেমি হালকা জল ধরে রাখুন, অতিরিক্ত ডুবিয়ে দেবেন না।"
          }
        },
        {
          stage: { en: "Active Tillering (15–40 DAT)", bn: "সক্রিয় পাশকাঠি পর্যায় (১৫–৪০ দিন)" },
          requirement: {
            en: "Irrigate to 5 cm depth when hairline cracks appear or water table drops 15 cm below surface (AWD).",
            bn: "মাটিতে সূক্ষ্ম ফাটল দেখা দিলে বা জলস্তর ১৫ সেমি নিচে নামলে পুনরায় ৫ সেমি জল দিন (AWD)।"
          }
        },
        {
          stage: { en: "Panicle Initiation, Booting & Flowering (45–85 DAT)", bn: "থোড় আসা ও ফুল ফোটা (৪৫–৮৫ দিন)" },
          requirement: {
            en: "CRITICAL: Never allow moisture stress; maintain 3–5 cm standing water to prevent chaffy grains.",
            bn: "অত্যন্ত সংবেদনশীল পর্যায়: এই সময় রস কমতে দেবেন না; চিটা ধান এড়াতে ৩–৫ সেমি জল বজায় রাখুন।"
          }
        },
        {
          stage: { en: "Ripening / Pre-Harvest (10–12 days before harvest)", bn: "দানা পাকা (কাটার ১০–১২ দিন আগে)" },
          requirement: {
            en: "Drain out standing water completely for uniform ripening and easy harvesting.",
            bn: "সমানভাবে ধান পাকতে ও সহজে কাটার জন্য জমির জল সম্পূর্ণভাবে বের করে দিন।"
          }
        }
      ],
      drainageAndTips: {
        en: "Always drain field water temporarily before Nitrogen top-dressing or herbicide application, and re-irrigate 24–48 hours later. In low-lying Aman plots, provide perimeter drainage to avoid prolonged complete submergence.",
        bn: "ইউরিয়া চাপান সার দেওয়ার আগে জমির অতিরিক্ত জল বের করে ২৪–৪৮ ঘণ্টা পর আবার সেচ দিন। নিচু আমন জমিতে দীর্ঘস্থায়ী জলবদ্ধতা এড়াতে নিকাশি নালা রাখুন।"
      }
    },
    nutrients: {
      generalRecommendation: {
        en: "General ICAR / State reference for high-yielding varieties: 120:60:60 kg N:P2O5:K2O per hectare (Boro often 120:60:60; Aman medium-duration often 80:40:40 depending on Soil Health Card). Always adjust doses based on a Soil Health Card test.",
        bn: "উচ্চফলনশীল জাতের সাধারণ সুপারিশ: হেক্টর প্রতি ১২০:৬০:৬০ কেজি N:P2O5:K2O (বোরো ধানে ১২০:৬০:৬০ এবং আমন ধানে মাটির পরীক্ষা অনুযায়ী প্রায় ৮০:৪০:৪০)। সর্বদা সয়েল হেলথ কার্ড (Soil Health Card) অনুযায়ী মাত্রা সমন্বয় করুন।"
      },
      organicManure: {
        en: "Incorporate 5–10 t/ha well-decomposed FYM/compost or green manure (Dhaincha / Sesbania) 15 days before puddling. Azolla biofertilizer can supplement Nitrogen in irrigated plots.",
        bn: "কাদা চাষের ১৫ দিন আগে হেক্টর প্রতি ৫–১০ টন পচা গোবর/কম্পোস্ট বা সবুজ সার (ধৈঞ্চা) মাটিতে মেশান। সেচযুক্ত জমিতে অ্যাজোলা জৈব সার নাইট্রোজেন জোগাতে সাহায্য করে।"
      },
      splitSchedule: [
        {
          timing: { en: "Basal (During final puddling)", bn: "মূল সার (শেষ কাদা চাষের সময়)" },
          dose: {
            en: "25–33% Nitrogen + 100% Phosphorus + 50–75% Potash + Zinc Sulphate (if deficient)",
            bn: "২৫–৩৩% নাইট্রোজেন + ১০০% ফসফরাস + ৫০–৭৫% পটাশ + জিংক সালফেট (অভাব থাকলে)"
          }
        },
        {
          timing: { en: "1st Top Dressing (Active Tillering, 20–25 DAT)", bn: "প্রথম চাপান (সক্রিয় পাশকাঠি, ২০–২৫ দিন)" },
          dose: {
            en: "33–50% Nitrogen (apply after weeding on moist soil)",
            bn: "৩৩–৫০% নাইট্রোজেন (নিড়ানির পর ভেজা মাটিতে প্রয়োগ করুন)"
          }
        },
        {
          timing: { en: "2nd Top Dressing (Panicle Initiation, 42–50 DAT)", bn: "দ্বিতীয় চাপান (থোড় আসার সময়, ৪২–৫০ দিন)" },
          dose: {
            en: "Remaining 25–33% Nitrogen + remaining 25–50% Potash for heavy grain filling",
            bn: "অবশিষ্ট ২৫–৩৩% নাইট্রোজেন + অবশিষ্ট ২৫–৫০% পটাশ (পুষ্ট দানার জন্য)"
          }
        }
      ],
      micronutrients: {
        en: "Zinc deficiency (Khaira disease — rusty brown spots on lower leaves) is common in calcareous or continuously flooded soils. Apply Zinc Sulphate (21% or 33%) as per Soil Health Card / KVK recommendation, and avoid mixing Zinc directly with Phosphatic fertilizers.",
        bn: "জলমগ্ন বা চুনযুক্ত মাটিতে জিংকের অভাবে খয়রা রোগ (নিচের পাতায় মরচে রঙের দাগ) দেখা যায়। মাটির পরীক্ষা বা KVK-র পরামর্শে জিংক সালফেট প্রয়োগ করুন এবং কখনোই ফসফেট সারের সাথে সরাসরি জিংক মেশাবেন না।"
      }
    },
    pests: [
      {
        name: { en: "Yellow Stem Borer", bn: "হলুদ মাজরা পোকা" },
        scientificName: "Scirpophaga incertulas",
        symptoms: {
          en: "Larvae bore into stems causing 'Dead Heart' (drying of central shoot that pulls out easily) in vegetative stage and 'White Ear' (chaffy empty white panicles) at heading stage.",
          bn: "শূককীট কাণ্ডের ভেতর ছিদ্র করে খাওয়ায় অঙ্গজ পর্যায়ে মাঝের ডিগা শুকিয়ে যায় ('মরা ডিগা' বা Dead Heart) এবং থোড় বেরোনোর সময় সাদা চিটা শীষ ('সাদা শীষ' বা White Ear) দেখা যায়।"
        },
        lifeCycle: {
          en: "Female moths lay buff-coloured hairy egg masses near leaf tips; eggs hatch in 5–8 days, larvae feed inside stem for 3–4 weeks, and pupate at the stem base.",
          bn: "স্ত্রী মথ পাতার আগার দিকে রোমশ ডিমের গাদা পাড়ে; ৫–৮ দিনে ডিম ফুটে শূককীট বের হয়ে ৩–৪ সপ্তাহ কাণ্ডের ভেতরে খায় এবং গোড়ার দিকে পুত্তলিতে পরিণত হয়।"
        },
        culturalMechanical: {
          en: "Clip leaf tips of seedlings before transplanting to remove egg masses; harvest close to ground and plough stubbles after harvest; avoid excess Nitrogen.",
          bn: "ডিমের গাদা সরাতে রোপণের আগে চারার পাতার আগা কেটে দিন; গোড়া ঘেঁষে ধান কাটুন এবং কাটার পর নাড়া চাষ দিয়ে মাটিতে মিশিয়ে দিন; অতিরিক্ত ইউরিয়া ব্যবহার এড়িয়ে চলুন।"
        },
        biological: {
          en: "Release egg parasitoid Trichogramma japonicum (per KVK schedule, typically 50,000 eggs/ha weekly after moth catch) and conserve spiders, mirid bugs, and dragonflies.",
          bn: "KVK-র সময়সূচি অনুযায়ী ডিম পরজীবী Trichogramma japonicum ছাড়ুন এবং জমির বন্ধু পোকা যেমন মাকড়সা, ফড়িং ও মিরিড বাগ সংরক্ষণ করুন।"
        },
        monitoring: {
          en: "Install 5 pheromone traps/ha (Scirpolure) for monitoring (20/ha for mass trapping). Economic Threshold Level (ETL): 5% dead hearts or 1 egg mass/sq.m.",
          bn: "নজরদারির জন্য হেক্টর প্রতি ৫টি ফেরোমন ফাঁদ বসান। অর্থনৈতিক ক্ষতির সীমা (ETL): ৫% মরা ডিগা অথবা প্রতি বর্গমিটারে ১টি ডিমের গাদা।"
        },
        chemical: {
          en: "Need-based ONLY when ETL is crossed: apply CIBRC-approved systemic/granular or foliar insecticide (e.g., Cartap hydrochloride or Chlorantraniliprole strictly as per label & KVK advisory). Avoid routine calendar sprays.",
          bn: "শুধুমাত্র ETL অতিক্রম করলে প্রয়োজনে CIBRC অনুমোদিত দানাদার বা স্প্রে কীটনাশক (যেমন Cartap hydrochloride বা Chlorantraniliprole — লেবেল ও KVK পরামর্শ মেনে) ব্যবহার করুন। অযথা নিয়মিত স্প্রে করবেন না।"
        }
      },
      {
        name: { en: "Brown Plant Hopper (BPH)", bn: "বাদামি শোষক পোকা (শোষক পোকা / কারেন্ট পোকা)" },
        scientificName: "Nilaparvata lugens",
        symptoms: {
          en: "Nymphs and adults cluster at the base of rice hills above water level and suck sap, causing rapid yellowing and drying in circular patches known as 'Hopper Burn'.",
          bn: "বাচ্চা ও পূর্ণাঙ্গ পোকা জলস্তরের ঠিক ওপরে ধানগাছের গোড়ায় দলবদ্ধ হয়ে রস শোষণ করে, ফলে গোলাকার অংশে গাছ হঠাৎ পুড়ে শুকিয়ে যায় ('হপার বার্ন' বা কারেন্ট লাগা)।"
        },
        lifeCycle: {
          en: "Warm humid weather, dense canopy, excess Nitrogen, and continuous standing water trigger explosive population build-up within 2–3 weeks.",
          bn: "উষ্ণ ও স্যাঁতসেঁতে আবহাওয়া, ঘন রোপণ, অতিরিক্ত ইউরিয়া ও জমিতে ক্রমাগত জল জমে থাকলে ২–৩ সপ্তাহের মধ্যেই এর বংশবিস্তার ভয়াবহ আকার ধারণ করে।"
        },
        culturalMechanical: {
          en: "Leave 30 cm alleyways every 8–10 rows for sunlight & air; drain standing water for 3–4 days (AWD); avoid excessive Nitrogen and broad-spectrum synthetic pyrethroids which trigger BPH resurgence.",
          bn: "রোদ ও বাতাস চলাচলের জন্য প্রতি ৮–১০ সারি পর ৩০ সেমি ফাঁকা পথ রাখুন; ৩–৪ দিন জল বের করে জমি শুকিয়ে নিন; অতিরিক্ত ইউরিয়া ও সিনথেটিক পাইরেথ্রয়েড (যা BPH আরও বাড়ায়) এড়িয়ে চলুন।"
        },
        biological: {
          en: "Conserve natural predators: Green Mirid Bug (Cyrtorhinus lividipennis), Wolf Spiders (Lycosa), and Ladybird beetles. Use Neem-based (Azadirachtin) sprays at early build-up.",
          bn: "প্রাকৃতিক বন্ধু পোকা যেমন সবুজ মিরিড বাগ, মাকড়সা ও লেডিবার্ড বিটল সংরক্ষণ করুন। প্রাথমিক অবস্থায় নিমজাতীয় (Azadirachtin) জৈব ওষুধ স্প্রে করুন।"
        },
        monitoring: {
          en: "Part rice hills weekly from tillering onwards and inspect the stem base. ETL: 5–10 hoppers/hill at vegetative stage or 10–15 hoppers/hill at flowering.",
          bn: "পাশকাঠি বেরোনোর পর থেকে প্রতি সপ্তাহে গোছা ফাঁক করে গোড়া পরীক্ষা করুন। ETL: অঙ্গজ অবস্থায় প্রতি গোছায় ৫–১০টি পোকা।"
        },
        chemical: {
          en: "If ETL is exceeded, direct spray specifically towards the BASE of stems (not leaf tips) using CIBRC-approved BPH-selective insecticide (e.g., Pymetrozine / Dinotefuran / Triflumezopyrim per KVK guidance).",
          bn: "ETL অতিক্রম করলে পাতার ওপরে নয়, সরাসরি গাছের গোড়ায় CIBRC অনুমোদিত শোষক-প্রতিরোধী কীটনাশক (যেমন Pymetrozine বা Dinotefuran — KVK পরামর্শ অনুযায়ী) স্প্রে করুন।"
        }
      },
      {
        name: { en: "Rice Leaf Folder", bn: "পাতা মোড়ানো পোকা" },
        scientificName: "Cnaphalocrocis medinalis",
        symptoms: {
          en: "Green larvae fold leaves longitudinally with silken threads and scrape green chlorophyll from inside, leaving papery white longitudinal streaks that reduce photosynthesis.",
          bn: "সবুজ শূককীট রেশমি সুতো দিয়ে পাতা লম্বালম্বি মুড়ে ভেতর থেকে সবুজ অংশ কুরে খায়, ফলে পাতায় সাদা কাগজের মতো দাগ পড়ে ও সালোকসংশ্লেষ কমে যায়।"
        },
        lifeCycle: {
          en: "Favoured by cloudy weather, shaded bunds, and lush green growth from heavy Nitrogen application; completes life cycle in 25–35 days.",
          bn: "মেঘলা আবহাওয়া, ছায়াযুক্ত জমি ও অতিরিক্ত নাইট্রোজেন প্রয়োগে বেশি দেখা দেয়; ২৫–৩৫ দিনে জীবনচক্র সম্পূর্ণ হয়।"
        },
        culturalMechanical: {
          en: "Keep bunds free of grassy weeds; drag a rope across young crop to dislodge larvae into standing water; use balanced Nitrogen.",
          bn: "জমির আল ঘাসমুক্ত রাখুন; কচি ফসলের ওপর দিয়ে দড়ি টেনে পোকা জলে ফেলে দিন; সুষম মাত্রায় নাইট্রোজেন সার দিন।"
        },
        biological: {
          en: "Install bird perches (10–15 T-shaped perches/ha) and release Trichogramma chilonis per KVK guidance; Bacillus thuringiensis (Bt) is effective on young larvae.",
          bn: "পাখি বসার জন্য হেক্টর প্রতি ১০–১৫টি ডালপালা পুঁতে দিন; কচি শূককীটের জন্য জৈব Bacillus thuringiensis (Bt) বা Trichogramma chilonis কার্যকর।"
        },
        monitoring: {
          en: "ETL: 10% damaged leaves during vegetative phase or 5% damaged flag leaves after flowering.",
          bn: "ETL: অঙ্গজ পর্যায়ে ১০% ক্ষতিগ্রস্ত পাতা অথবা ফুল আসার পর ৫% ফ্ল্যাগ লিফ (Flag leaf) ক্ষতিগ্রস্ত হলে।"
        },
        chemical: {
          en: "Apply need-based CIBRC-approved spray (e.g., Cartap hydrochloride / Flubendiamide / Chlorantraniliprole per label & KVK advice) only if flag-leaf threshold is crossed.",
          bn: "শুধুমাত্র ক্ষতির সীমা অতিক্রম করলে KVK ও লেবেল নির্দেশিকা মেনে অনুমোদিত কীটনাশক স্প্রে করুন।"
        }
      }
    ],
    diseases: [
      {
        type: "FUNGAL",
        name: { en: "Rice Blast", bn: "ব্লাস্ট বা ঝলসা রোগ" },
        pathogen: "Magnaporthe oryzae (Pyricularia oryzae)",
        symptoms: {
          en: "Spindle-shaped (eye-shaped) spots with grey-white centre and dark brown margin on leaves; blackening at nodes (Node Blast) and rotting at panicle neck causing broken/chaffy panicles (Neck Blast).",
          bn: "পাতায় মাকু বা চোখের আকৃতির ছাই-সাদা মাঝখান ও গাঢ় বাদামি কিনারাযুক্ত দাগ পড়ে; গাঁট কালো হয়ে ভেঙে যায় (Node Blast) এবং শীষের গলা পচে চিটা হয়ে যায় (Neck Blast)।"
        },
        favourableConditions: {
          en: "Cool nights (20–24°C), heavy morning dew, high humidity (>90%), cloudy weather, and excessive Nitrogen fertilizer.",
          bn: "ঠান্ডা রাত (২০–২৪° সে.), ভারী শিশির, ৯০%-এর বেশি আর্দ্রতা, মেঘলা আকাশ ও অতিরিক্ত নাইট্রোজেন সার।"
        },
        culturalBiological: {
          en: "Seed treatment with Trichoderma or Pseudomonas fluorescens; split Nitrogen doses; avoid water stress in uplands; destroy infected straw.",
          bn: "Trichoderma বা Pseudomonas fluorescens দিয়ে বীজ শোধন করুন; নাইট্রোজেন ভাগ করে দিন; উঁচু জমিতে রস শুকাতে দেবেন না ও আক্রান্ত খড় ধ্বংস করুন।"
        },
        resistantVarieties: {
          en: "Improved Samba Mahsuri, DRR Dhan 42/44, Tetep-derived lines, and locally KVK-recommended blast-tolerant cultivars.",
          bn: "Improved Samba Mahsuri, DRR Dhan 42/44 এবং স্থানীয় KVK অনুমোদিত ব্লাস্ট-সহনশীল জাত।"
        },
        chemical: {
          en: "Need-based preventive/early spray with CIBRC-approved blast fungicide (e.g., Tricyclazole 75% WP or Isoprothiolane strictly per label & KVK advisory), especially at booting/neck emergence if leaf blast is seen.",
          bn: "পাতা ঝলসা দেখা দিলে থোড় বেরোনোর সময় প্রয়োজনে CIBRC অনুমোদিত ছত্রাকনাশক (যেমন Tricyclazole 75% WP বা Isoprothiolane — লেবেল ও KVK পরামর্শ মেনে) স্প্রে করুন।"
        }
      },
      {
        type: "FUNGAL",
        name: { en: "Sheath Blight", bn: "খোলপচা রোগ" },
        pathogen: "Rhizoctonia solani",
        symptoms: {
          en: "Oval or irregular greenish-grey water-soaked lesions with brown borders on leaf sheaths near the water line (resembling cobra skin markings), spreading upwards to leaves.",
          bn: "জলস্তরের কাছাকাছি পাতার খোলে বাদামি কিনারাযুক্ত ধূসর-সবুজ ডিম্বাকৃতি দাগ (সাপের খোলসের মতো) দেখা যায়, যা ধীরে ধীরে ওপরের পাতায় ছড়িয়ে পড়ে।"
        },
        favourableConditions: {
          en: "High temperature (28–32°C), high humidity, dense canopy, high Nitrogen, and sclerotia floating in irrigation water.",
          bn: "উচ্চ তাপমাত্রা (২৮–৩২° সে.), বেশি আর্দ্রতা, ঘন রোপণ ও অতিরিক্ত নাইট্রোজেন সার।"
        },
        culturalBiological: {
          en: "Avoid excess Nitrogen, maintain proper spacing and alleyways, drain water periodically, and apply Trichoderma-enriched FYM or Pseudomonas fluorescens.",
          bn: "অতিরিক্ত ইউরিয়া কমিয়ে সঠিক দূরত্বে রোপণ ও ফাঁকা পথ রাখুন, মাঝেমধ্যে জল বের করুন এবং Trichoderma সমৃদ্ধ জৈব সার ব্যবহার করুন।"
        },
        resistantVarieties: {
          en: "Complete genetic resistance is limited (tolerance varies); Swarna-Sub1 and selected ICAR lines show moderate field tolerance—confirm locally with KVK.",
          bn: "সম্পূর্ণ প্রতিরোধী জাত সীমিত; স্থানীয়ভাবে সহনশীল জাত নির্বাচনের জন্য KVK-র পরামর্শ নিন।"
        },
        chemical: {
          en: "If lesions progress upward during booting, apply CIBRC-approved fungicide (e.g., Validamycin / Hexaconazole / Azoxystrobin per label & KVK advisory) directed to lower sheaths.",
          bn: "থোড় অবস্থায় রোগ ওপরে উঠলে KVK ও লেবেল নির্দেশিকা মেনে অনুমোদিত ছত্রাকনাশক (যেমন Validamycin বা Hexaconazole) গাছের নিচের খোলে স্প্রে করুন।"
        }
      },
      {
        type: "BACTERIAL",
        name: { en: "Bacterial Leaf Blight (BLB)", bn: "ব্যাকটেরিয়াজনিত পাতা পোড়া রোগ (BLB)" },
        pathogen: "Xanthomonas oryzae pv. oryzae",
        symptoms: {
          en: "Water-soaked yellowish stripes with wavy margins starting at leaf tips/edges and turning straw-yellow; morning bacterial ooze appears as milky droplets; severe seedling wilting is called 'Kresek'.",
          bn: "পাতার আগা ও কিনারা থেকে ঢেউখেলানো হলদেটে জলভেজা দাগ শুরু হয়ে শুকিয়ে খড়ের মতো হয়ে যায়; সকালে আক্রান্ত পাতায় দুধের মতো আঠালো রস (Bacterial ooze) দেখা যায়।"
        },
        favourableConditions: {
          en: "Strong winds with heavy rain causing leaf injuries, high Nitrogen, flooding, and warm temperatures (25–34°C).",
          bn: "ঝড়ো হাওয়া ও ভারী বৃষ্টিতে পাতা ছিঁড়ে যাওয়া, জলবদ্ধতা, অতিরিক্ত ইউরিয়া এবং ২৫–৩৪° সে. তাপমাত্রা।"
        },
        culturalBiological: {
          en: "Use resistant varieties (most effective!); avoid clipping seedling tips in BLB-endemic fields; drain standing water; stop Nitrogen top-dressing during active outbreak and apply Potash if deficient.",
          bn: "প্রতিরোধী জাত চাষ করাই সবচেয়ে কার্যকর উপায়; রোগপ্রবণ এলাকায় চারার আগা কাটবেন না; জমির জল বের করে দিন; রোগ চলাকালীন ইউরিয়া চাপান বন্ধ রেখে পটাশ প্রয়োগ করুন।"
        },
        resistantVarieties: {
          en: "Improved Samba Mahsuri (RP Bio-226), Improved Pusa Basmati 1, CR Dhan 800, Ajay/Rajalaxmi lines (carrying Xa genes).",
          bn: "Improved Samba Mahsuri (RP Bio-226), CR Dhan 800 ইত্যাদি Xa জিনযুক্ত প্রতিরোধী জাত।"
        },
        chemical: {
          en: "Chemical cure is limited once widespread. Consult local KVK/ADA immediately; copper-based bactericide/formulations may be advised preventively per CIBRC/State advisory (note: antibiotics use in crops is restricted—verify latest CIBRC status).",
          bn: "রোগ ছড়িয়ে পড়লে রাসায়নিকের কার্যকারিতা সীমিত। অবিলম্বে স্থানীয় KVK বা কৃষি আধিকারিকের পরামর্শ নিন (কৃষিতে অ্যান্টিবায়োটিক ব্যবহারে সরকারি বিধিনিষেধ থাকায় সর্বদা সর্বশেষ CIBRC নির্দেশিকা যাচাই করুন)।"
        }
      },
      {
        type: "VIRAL",
        name: { en: "Rice Tungro Virus Disease (RTV)", bn: "টুংরো ভাইরাস রোগ" },
        pathogen: "Rice Tungro Bacilliform Virus (RTBV) + Rice Tungro Spherical Virus (RTSV)",
        symptoms: {
          en: "Stunted plants with reduced tillering and bright yellow-to-orange discolouration starting from leaf tips; panicles remain small, partially exerted, and largely sterile.",
          bn: "গাছ বেঁটে হয়ে যায়, পাশকাঠি কমে যায় এবং পাতার আগা থেকে উজ্জ্বল হলুদ বা কমলা রঙ ধারণ করে; শীষ ছোট ও অধিকাংশ চিটা হয়।"
        },
        favourableConditions: {
          en: "Transmitted by Green Leafhopper (Nephotettix virescens); favoured by staggered planting, stubbles/volunteer rice, and high leafhopper vector population.",
          bn: "সবুজ শোষক পোকা (Green Leafhopper) দ্বারা ছড়ায়; অসময়ে রোপণ ও পুরনো নাড়া জমিতে থাকলে প্রকোপ বাড়ে।"
        },
        culturalBiological: {
          en: "Practice synchronous planting in the village, uproot and bury infected clumps early, plough stubbles immediately after harvest, and manage Green Leafhopper vectors in nursery.",
          bn: "একই এলাকায় একই সময়ে রোপণ করুন, আক্রান্ত গোছা শুরুতেই তুলে মাটিতে পুঁতে দিন, কাটার পর নাড়া নষ্ট করুন এবং বীজতলা থেকেই সবুজ শোষক পোকা নিয়ন্ত্রণ করুন।"
        },
        resistantVarieties: {
          en: "Vikramarya, Nidhi, and IR 64 (moderate tolerance) — confirm regional availability with KVK.",
          bn: "বিক্রমার্য (Vikramarya), নিধি ও IR 64 (মাঝারি সহনশীল) — স্থানীয় প্রাপ্যতা KVK-তে যাচাই করুন।"
        },
        chemical: {
          en: "No chemical cures a viral infection directly. Focus strictly on vector control (Green Leafhopper) in nursery and early tillering using neem oil or KVK-recommended vector insecticide if vector crosses ETL.",
          bn: "ভাইরাস রোগের কোনো সরাসরি রাসায়নিক ওষুধ নেই। শুধুমাত্র বাহক পোকা (সবুজ শোষক পোকা) দমনে বীজতলা ও প্রাথমিক অবস্থায় নিম তেল বা KVK অনুমোদিত ওষুধ প্রয়োগ করুন।"
        }
      }
    ],
    varieties: [
      {
        name: "Improved Samba Mahsuri (RP Bio-226)",
        crop: { en: "Paddy / Rice", bn: "ধান" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Bacterial Leaf Blight (BLB — Xa21, xa13, xa5 genes)",
          bn: "ব্যাকটেরিয়াজনিত পাতা পোড়া রোগ (BLB — Xa21, xa13, xa5 জিন)"
        },
        characteristics: {
          en: "ICAR-IIRR / CCMB developed; fine grain quality, medium-long duration (~135 days), high consumer preference.",
          bn: "ICAR-IIRR উদ্ভাবিত সরু ও উচ্চমানের চাল, মধ্যম-দীর্ঘ মেয়াদি (প্রায় ১৩৫ দিন)।"
        },
        region: {
          en: "Irrigated BLB-endemic areas of Andhra Pradesh, Telangana, Eastern India & West Bengal (verify local adaptation with KVK).",
          bn: "BLB প্রবণ সেচযুক্ত এলাকা — পূর্ব ভারত, পশ্চিমবঙ্গ ও দক্ষিণ ভারত (স্থানীয় উপযোগিতা KVK-তে যাচাই করুন)।"
        }
      },
      {
        name: "Swarna-Sub1 (CR 1009 / MTU 7029-Sub1)",
        crop: { en: "Paddy / Rice", bn: "ধান" },
        resistanceType: "TOLERANT",
        target: {
          en: "Complete Submergence / Flash Flood Tolerance (up to 14 days via Sub1 QTL)",
          bn: "বন্যায় সম্পূর্ণ জলমগ্নতা সহনশীল (Sub1 জিন — ১৪ দিন পর্যন্ত ডুবে থাকলেও টিকে থাকে)"
        },
        characteristics: {
          en: "Retains Swarna's grain quality and yield stability (~145 days) while surviving flash floods in rainfed lowlands.",
          bn: "স্বর্ণ ধানের ফলন ও গুণমান বজায় রেখেই (প্রায় ১৪৫ দিন) নিচু জমির আকস্মিক বন্যা সহ্য করতে পারে।"
        },
        region: {
          en: "Flood-prone rainfed lowlands of West Bengal, Odisha, Bihar, Assam & Eastern UP.",
          bn: "পশ্চিমবঙ্গ, ওড়িশা, বিহার, আসাম ও পূর্ব উত্তরপ্রদেশের বন্যাপ্রবণ নিচু জমি।"
        }
      },
      {
        name: "MTU 1010 (Cottondora Sannalu)",
        crop: { en: "Paddy / Rice", bn: "ধান" },
        resistanceType: "PEST_RESISTANT",
        target: {
          en: "Tolerant / Moderately Resistant to Brown Plant Hopper (BPH) & Blast",
          bn: "বাদামি শোষক পোকা (BPH) ও ব্লাস্ট রোগে মাঝারি প্রতিরোধী/সহনশীল"
        },
        characteristics: {
          en: "Short duration (120 days), semi-dwarf, non-lodging, long slender grain; widely grown in Boro and Kharif.",
          bn: "স্বল্পমেয়াদি (১২০ দিন), খাটো ও হেলে না পড়া গাছ, লম্বা সরু চাল; বোরো ও আমনে জনপ্রিয়।"
        },
        region: {
          en: "West Bengal, Andhra Pradesh, Chhattisgarh & irrigated plains across India.",
          bn: "পশ্চিমবঙ্গ, অন্ধ্রপ্রদেশ, ছত্তিশগড় ও ভারতের সেচযুক্ত সমতল এলাকা।"
        }
      },
      {
        name: "DRR Dhan 42 (IR 64 Drt 1) / Sahbhagi Dhan",
        crop: { en: "Paddy / Rice", bn: "ধান" },
        resistanceType: "TOLERANT",
        target: {
          en: "Reproductive-Stage Drought Tolerance",
          bn: "খরা ও অনাবৃষ্টি সহনশীল (প্রজনন পর্যায়ে কম জলেও ফলন দেয়)"
        },
        characteristics: {
          en: "Early maturing (105–120 days), reliable grain filling under erratic monsoon or dry spells.",
          bn: "স্বল্পমেয়াদি (১০৫–১২০ দিন), অনিয়মিত বর্ষাতেও ভালো দানা বাঁধে।"
        },
        region: {
          en: "Rainfed uplands and drought-prone districts of Western WB (Purulia, Bankura), Jharkhand, Odisha & Bihar.",
          bn: "পশ্চিমবঙ্গের খরাপ্রবণ জেলা (পুরুলিয়া, বাঁকুড়া), ঝাড়খণ্ড, ওড়িশা ও বিহারের উঁচু ও মধ্যম জমি।"
        }
      },
      {
        name: "IET 4786 (Satabdi)",
        crop: { en: "Paddy / Rice", bn: "ধান" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Moderately Resistant to Blast & Field Tolerant to Sheath Blight (verify local race)",
          bn: "ব্লাস্ট রোগে মাঝারি প্রতিরোধী ও জনপ্রিয় সরু ধানের জাত"
        },
        characteristics: {
          en: "Very popular West Bengal Boro/Aus variety (115–125 days), long slender attractive grain.",
          bn: "পশ্চিমবঙ্গের বোরো ও আউশ মৌসুমের অত্যন্ত জনপ্রিয় সরু ধানের জাত (১১৫–১২৫ দিন)।"
        },
        region: {
          en: "West Bengal & Eastern India irrigated ecosystems.",
          bn: "পশ্চিমবঙ্গ ও পূর্ব ভারতের সেচযুক্ত জমি।"
        }
      }
    ],
    harvest: {
      maturitySigns: {
        en: "Harvest when 80–85% of grains in the panicle turn golden-yellow and the lower grains are in the hard-dough stage (typically 30–35 days after 50% flowering). Delayed harvesting increases shattering and broken grains during milling.",
        bn: "শীষের ৮০–৮৫% ধান সোনালি-হলুদ রঙ ধারণ করলে এবং নিচের দানা শক্ত হলে (৫০% ফুল আসার ৩০–৩৫ দিন পর) ধান কাটুন। দেরি করে কাটলে দানা ঝরে পড়ে এবং ভাঙা চালের পরিমাণ বাড়ে।"
      },
      postHarvest: {
        en: "Thresh promptly using pedal/power thresher or combine harvester. Sun-dry grains in thin layers (turned every 2–3 hours) down to 12–13% moisture for safe storage (below 12% for seed). Store in clean airtight bags/bins away from damp floors and rodents.",
        bn: "কাটার পর দ্রুত মাড়াই করুন। পাতলা স্তরে রোদে শুকিয়ে (প্রতি ২–৩ ঘণ্টা পর নেড়েচেড়ে) সংরক্ষণের জন্য আর্দ্রতা ১২–১৩% (বীজের জন্য ১২%-এর নিচে) নামিয়ে আনুন। স্যাঁতসেঁতে মেঝে থেকে উঁচুতে পরিষ্কার বায়ুরোধী বস্তা বা গোলায় সংরক্ষণ করুন।"
      },
      expectedYield: {
        en: "Irrigated high-yielding varieties: 4.5–6.0 t/ha (Aman) and 5.5–7.0 t/ha (Boro); Hybrids may reach 6.5–8.0 t/ha under optimal management. Actual yield depends on variety, soil fertility, and weather.",
        bn: "সেচযুক্ত উচ্চফলনশীল জাতে আমনে ৪.৫–৬.০ টন/হেক্টর এবং বোরোতে ৫.৫–৭.০ টন/হেক্টর; সুষম পরিচর্যায় হাইব্রিড জাতে ৬.৫–৮.০ টন/হেক্টর পর্যন্ত হতে পারে।"
      },
      precautions: {
        en: "Do not burn paddy straw in the field (destroys soil organic matter and causes severe air pollution)—incorporate using rotavator/decomposer or use for mushroom cultivation/mulching. Avoid drying paddy directly on hot tarmac roads.",
        bn: "জমিতে ধানের নাড়া বা খড় পোড়াবেন না (এতে মাটির উপকারী জীবাণু ধ্বংস হয় ও বায়ু দূষণ ঘটে)—রোট্যাভেটর দিয়ে মাটিতে মিশিয়ে দিন বা মাশরুম/মালচিং-এ ব্যবহার করুন।"
      }
    }
  },

  // ==========================================================================
  // 2. WHEAT (Triticum aestivum)
  // ==========================================================================
  wheat: {
    scientificName: "Triticum aestivum L.",
    seasonTag: "RABI",
    seasonLabel: {
      en: "Rabi / Winter (November – March)",
      bn: "রবি / শীতকালীন মৌসুম (নভেম্বর – মার্চ)"
    },
    soilPhLabel: {
      en: "6.0 – 7.5 (Well-drained fertile loam to clay loam)",
      bn: "৬.০ – ৭.৫ (সুনিষ্কাশিত উর্বর দোআঁশ থেকে এঁটেল দোআঁশ মাটি)"
    },
    sourceAuthority: {
      en: "ICAR-IIWBR (Karnal), IARI & BCKV / UBKV Rabi Package of Practices",
      bn: "ICAR-IIWBR (কার্নাল), IARI এবং BCKV / UBKV রবি ফসল চাষাবাদ নির্দেশিকা"
    },
    overview: {
      introduction: {
        en: "Wheat is India's second most important cereal crop and the primary Rabi food grain across the Indo-Gangetic Plains, including North and Central West Bengal. Timely mid-November sowing, rust-resistant varieties, and Crown Root Initiation (CRI) irrigation are decisive for high yield.",
        bn: "গম ভারতের দ্বিতীয় প্রধান খাদ্যশস্য এবং উত্তর ও মধ্য পশ্চিমবঙ্গসহ গাঙ্গেয় সমভূমির প্রধান রবি ফসল। মধ্য-নভেম্বরে সময়মতো বপন, মরিচা-প্রতিরোধী জাত এবং সি.আর.আই (CRI) পর্যায়ে সময়মতো সেচ ভালো ফলনের মূল চাবিকাঠি।"
      },
      climateAndSoil: {
        en: "Requires cool, dry winter weather: 20–25°C for germination, 16–22°C for tillering, and 23–25°C during grain filling. Terminal heat (>30°C in March) shrivels grain. Well-drained loam or clay-loam soils (pH 6.0–7.5) with good drainage are best.",
        bn: "অঙ্কুরোদগমের জন্য ২০–২৫° সে., পাশকাঠি গজানোর সময় ১৬–২২° সে. এবং দানা পুষ্ট হওয়ার সময় ২৩–২৫° সে. ঠান্ডা ও শুষ্ক আবহাওয়া আদর্শ। মার্চ মাসে হঠাৎ গরম (>৩০° সে.) পড়লে দানা চুপসে যায়। সুনিষ্কাশিত দোআঁশ মাটি (pH ৬.০–৭.৫) সবচেয়ে ভালো।"
      },
      recommendedVarieties: {
        en: "ICAR-IIWBR / IARI recommended varieties for North-Eastern Plains Zone (NEPZ — WB, Bihar, E. UP): HD 2967, DBW 187 (Karan Vandana), DBW 39, K 1006, HD 3086, DBW 107 (late sown), and HD 2733. Zero-tillage sowing after paddy saves time and protects against terminal heat.",
        bn: "পশ্চিমবঙ্গ ও উত্তর-পূর্ব সমভূমি অঞ্চলের (NEPZ) জন্য অনুমোদিত জাত: HD 2967, DBW 187 (করণ বন্দনা), DBW 39, HD 3086, DBW 107 (নাবী বপন) এবং HD 2733। আমন ধান কাটার পর বিনা চাষে (Zero Tillage) গম বুনলে সময় বাঁচে ও শেষের গরম এড়ানো যায়।"
      },
      verificationNote: {
        en: "Note: Wheat blast alerts (in border districts of West Bengal) are closely monitored by State Agriculture Dept. & ICAR—always check current season district advisories before sowing.",
        bn: "দ্রষ্টব্য: পশ্চিমবঙ্গের সীমান্তবর্তী জেলাগুলিতে গমের ব্লাস্ট রোগের সতর্কতার জন্য বপনের আগে রাজ্য কৃষি দপ্তরের সর্বশেষ মৌসুমি নির্দেশিকা অবশ্যই যাচাই করুন।"
      }
    },
    production: {
      landPreparation: {
        en: "After paddy harvest, give 2–3 cross ploughings followed by planking to achieve a fine, moisture-conserving seedbed, OR use a Zero-Till Seed-cum-Fertilizer Drill directly in paddy stubbles (saves 10–15 days and ₹2,500–3,500/ha).",
        bn: "ধান কাটার পর ২–৩ বার আড়াআড়ি চাষ ও মই দিয়ে মাটি ঝুরঝুরে করুন, অথবা জিরো-টিল সিড ড্রিল (Zero-Till Seed Drill) ব্যবহার করে সরাসরি ধানের জমিতে বপন করুন (এতে ১০–১৫ দিন সময় ও চাষের খরচ বাঁচে)।"
      },
      seedRateAndTreatment: {
        en: "Timely sown: 100 kg/ha (approx. 13–14 kg/bigha); Late sown or coarse-seeded varieties: 125 kg/ha. Treat seed before sowing with CIBRC-approved systemic fungicide (e.g., Carboxin + Thiram or Tebuconazole per label) to prevent Loose Smut, or Trichoderma + Azotobacter bio-inoculants.",
        bn: "সময়মতো বপন: ১০০ কেজি/হেক্টর (প্রায় ১৩–১৪ কেজি/বিঘা); নাবী বপন: ১২৫ কেজি/হেক্টর। আলগা ঝুল রোগ (Loose Smut) প্রতিরোধে বপনের আগে অনুমোদিত ছত্রাকনাশক (লেবেল মাত্রা অনুযায়ী) অথবা Trichoderma দিয়ে বীজ শোধন করুন।"
      },
      sowingTime: {
        en: "Optimum timely sowing: 1st–25th November. Late sowing: up to 15th December (sowing beyond mid-December significantly reduces yield due to terminal heat stress).",
        bn: "সঠিক সময়মতো বপন: ১–২৫ নভেম্বর। নাবী বপন: ১৫ ডিসেম্বরের মধ্যে (ডিসেম্বরের মাঝামাঝির পর বুনলে শেষের গরমে ফলন উল্লেখযোগ্যভাবে কমে যায়)।"
      },
      spacingAndPlanting: {
        en: "Line sowing using seed drill at 20–22.5 cm row-to-row spacing (18 cm for late sown) and 4–5 cm sowing depth. Avoid broadcasting as it causes uneven germination and higher seed waste.",
        bn: "সিড ড্রিল দিয়ে ২০–২২.৫ সেমি সারি থেকে সারি দূরত্বে (নাবী বপনে ১৮ সেমি) এবং ৪–৫ সেমি গভীরে বীজ বুনুন। ছিটিয়ে বপন এড়িয়ে চলুন।"
      },
      weedManagement: {
        en: "Major weeds include Phalaris minor (Canary grass), Chenopodium album (Bathua), and Avena ludoviciana. Perform 1–2 hand weedings/wheel-hoeings at 25 and 40 DAS. Where needed, apply CIBRC-approved post-emergence herbicide at 30–35 DAS (after 1st irrigation) strictly per KVK guidance, rotating herbicide groups to prevent resistance.",
        bn: "প্রধান আগাছা হলো গমের মামা (Phalaris minor) ও বথুয়া শাক। বপনের ২৫ ও ৪০ দিন পর হাত নিড়ানি বা হুইল-হো চালান। প্রয়োজনে প্রথম সেচের পর ৩০–৩৫ দিনের মাথায় KVK-র পরামর্শ ও লেবেল মেনে অনুমোদিত আগাছানাশক প্রয়োগ করুন।"
      },
      interculturalOperations: {
        en: "Light hoeing after first irrigation breaks surface crust, aerates roots, and conserves soil moisture. Keep field boundaries weed-free and maintain drainage channels against winter unseasonal rain.",
        bn: "প্রথম সেচের পর মাটিতে জো এলে হালকা নিড়ানি দিলে মাটির চটা ভেঙে যায়, শিকড়ে বাতাস লাগে ও রস সংরক্ষিত থাকে। অসময়ের বৃষ্টির জল বের করার নালা তৈরি রাখুন।"
      },
      growthStages: [
        {
          stage: { en: "Crown Root Initiation — CRI (21–25 DAS)", bn: "মুকুট শিকড় গজানো — CRI (২১–২৫ দিন)" },
          care: {
            en: "Most critical stage for irrigation and 1st Nitrogen top-dressing; missing CRI irrigation can cut yield by 20–30%.",
            bn: "সেচ ও প্রথম নাইট্রোজেন চাপান সারের সবচেয়ে গুরুত্বপূর্ণ পর্যায়; এই সেচ বাদ পড়লে ফলন ২০–৩০% কমে যেতে পারে।"
          }
        },
        {
          stage: { en: "Tillering & Jointing (40–65 DAS)", bn: "পাশকাঠি ও গাঁট তৈরি (৪০–৬৫ দিন)" },
          care: {
            en: "Complete weed control, apply remaining Nitrogen top-dressing, and scout lower leaves for yellow/brown rust pustules.",
            bn: "আগাছা দমন সম্পন্ন করুন, শেষ দফা নাইট্রোজেন চাপান দিন এবং নিচের পাতায় মরিচা রোগের দাগ পরীক্ষা করুন।"
          }
        },
        {
          stage: { en: "Flowering & Milk Stage (80–100 DAS)", bn: "ফুল আসা ও দুধ-দানা পর্যায় (৮০–১০০ দিন)" },
          care: {
            en: "Provide light irrigation on calm days (avoid windy irrigation to prevent lodging). Monitor earheads for aphids.",
            bn: "বাতাস কম থাকা দিনে হালকা সেচ দিন (ঝড়ো হাওয়ায় সেচ দিলে গাছ হেলে পড়তে পারে)। শীষে জাব পোকার নজরদারি চালান।"
          }
        },
        {
          stage: { en: "Dough & Physiological Maturity (105–125 DAS)", bn: "দানা শক্ত ও পাকা পর্যায় (১০৫–১২৫ দিন)" },
          care: {
            en: "Stop irrigation once grains harden; prepare clean threshing floor and harvest promptly when straw turns golden.",
            bn: "দানা শক্ত হলে সেচ বন্ধ করুন এবং গাছ সোনালি রঙ ধরলে দেরি না করে ফসল কাটুন।"
          }
        }
      ]
    },
    irrigation: {
      summary: {
        en: "Wheat typically requires 4–6 light irrigations depending on soil type and winter rainfall. Crown Root Initiation (CRI at 21 DAS) is the single most critical irrigation.",
        bn: "মাটির ধরন ও শীতের বৃষ্টিপাত অনুযায়ী গমে সাধারণত ৪–৬টি হালকা সেচ লাগে। বপনের ২১ দিনের মাথায় CRI পর্যায়ের সেচ সবচেয়ে অপরিহার্য।"
      },
      criticalStages: [
        {
          stage: { en: "1. Crown Root Initiation — CRI (21 DAS)", bn: "১. মুকুট শিকড় পর্যায় — CRI (২১ দিন)" },
          requirement: {
            en: "MANDATORY: Essential for crown root and tiller development.",
            bn: "অবশ্যই দিতে হবে: শিকড় ও পাশকাঠি গজানোর জন্য অপরিহার্য।"
          }
        },
        {
          stage: { en: "2. Late Tillering (40–45 DAS)", bn: "২. পাশকাঠি বৃদ্ধি (৪০–৪৫ দিন)" },
          requirement: {
            en: "Supports healthy productive tillers and fertilizer uptake.",
            bn: "সুস্থ পাশকাঠি বৃদ্ধি ও সার গ্রহণের জন্য সহায়ক।"
          }
        },
        {
          stage: { en: "3. Late Jointing / Booting (60–65 DAS)", bn: "৩. গাঁট ও থোড় পর্যায় (৬০–৬৫ দিন)" },
          requirement: {
            en: "Critical for spikelet formation and earhead size.",
            bn: "লম্বা শীষ ও অধিক দানার সংখ্যা নিশ্চিত করতে জরুরি।"
          }
        },
        {
          stage: { en: "4. Flowering (80–85 DAS) & 5. Milk/Dough (95–105 DAS)", bn: "৪. ফুল আসা (৮০–৮৫ দিন) ও ৫. দুধ-দানা (৯৫–১০৫ দিন)" },
          requirement: {
            en: "Prevents grain shrivelling under rising March temperatures; give light irrigation during calm evenings to prevent lodging.",
            bn: "মার্চের গরমে দানা চুপসে যাওয়া রোধ করে; গাছ হেলে পড়া এড়াতে বাতাসহীন বিকেলে হালকা সেচ দিন।"
          }
        }
      ],
      drainageAndTips: {
        en: "Avoid standing water in wheat fields for more than 24 hours, as waterlogging quickly turns leaves yellow and stunts roots. If only 1–2 irrigations are available, prioritize CRI (21 DAS) and Flowering (80 DAS).",
        bn: "গমের জমিতে ২৪ ঘণ্টার বেশি জল দাঁড়াতে দেবেন না, এতে পাতা হলুদ হয়ে গাছ দুর্বল হয়। সীমিত সেচ ব্যবস্থা থাকলে ২১ দিন (CRI) এবং ৮০ দিন (ফুল আসা) পর্যায়ে সেচকে সর্বোচ্চ অগ্রাধিকার দিন।"
      }
    },
    nutrients: {
      generalRecommendation: {
        en: "ICAR standard for irrigated timely-sown wheat: 120:60:40 kg N:P2O5:K2O per hectare (adjust per Soil Health Card).",
        bn: "সেচযুক্ত সময়মতো বোনা গমের সাধারণ ICAR সুপারিশ: হেক্টর প্রতি ১২০:৬০:৪০ কেজি N:P2O5:K2O (মাটির পরীক্ষার রিপোর্ট অনুযায়ী সমন্বয় করুন)।"
      },
      organicManure: {
        en: "Apply 5–8 t/ha well-rotted FYM/compost during land preparation to improve moisture retention and soil structure.",
        bn: "জমি তৈরির সময় হেক্টর প্রতি ৫–৮ টন পচা গোবর বা কম্পোস্ট মাটিতে মেশালে মাটির রসধারণ ক্ষমতা ও উর্বরতা বাড়ে।"
      },
      splitSchedule: [
        {
          timing: { en: "Basal (At sowing, placed below seed)", bn: "মূল সার (বপনের সময়)" },
          dose: {
            en: "50% Nitrogen + 100% Phosphorus + 100% Potash",
            bn: "৫০% নাইট্রোজেন + ১০০% ফসফরাস + ১০০% পটাশ"
          }
        },
        {
          timing: { en: "1st Top Dressing (After 1st irrigation at CRI, 21–25 DAS)", bn: "প্রথম চাপান (প্রথম সেচের পর, ২১–২৫ দিন)" },
          dose: {
            en: "25–50% Nitrogen (broadcast uniformly when soil is in field capacity)",
            bn: "২৫–৫০% নাইট্রোজেন (সেচের পর মাটিতে জো এলে সমানভাবে ছড়ান)"
          }
        },
        {
          timing: { en: "2nd Top Dressing (Light/sandy soils — at 2nd irrigation, 40–45 DAS)", bn: "দ্বিতীয় চাপান (হালকা/বেলে মাটিতে — দ্বিতীয় সেচের পর, ৪০–৪৫ দিন)" },
          dose: {
            en: "Remaining 25% Nitrogen (avoid late heavy N top-dressing after booting)",
            bn: "অবশিষ্ট ২৫% নাইট্রোজেন (থোড় আসার পর অতিরিক্ত ইউরিয়া দেবেন না)"
          }
        }
      ],
      micronutrients: {
        en: "In Boron-deficient Terai/alluvial soils of North Bengal (causes sterile/empty earheads), apply Boron (Borax/Solubor) per Soil Health Card / UBKV recommendation. Apply Zinc Sulphate if soil is Zinc-deficient.",
        bn: "উত্তরবঙ্গের তরাই ও পলি মাটিতে বোরনের অভাবে গমের শীষ চিটা হয়ে যায়—মাটির পরীক্ষা বা UBKV/KVK-র পরামর্শে বোরন ও জিংক সার প্রয়োগ করুন।"
      }
    },
    pests: [
      {
        name: { en: "Wheat Aphid", bn: "গমের জাব পোকা" },
        scientificName: "Sitobion avenae / Rhopalosiphum maidis",
        symptoms: {
          en: "Colonies of green/dark soft-bodied aphids cluster on tender leaves and developing earheads, sucking sap, causing yellowing, sticky honeydew, and shrivelled grains.",
          bn: "সবুজ বা কালচে নরম জাব পোকা কচি পাতা ও গমের শীষে ঝাঁকে ঝাঁকে বসে রস শোষণ করে, ফলে শীষে আঠালো রস জমে এবং দানা পুষ্ট হয় না।"
        },
        lifeCycle: {
          en: "Multiplies rapidly parthenogenetically during cool cloudy weather in January–February.",
          bn: "জানুয়ারি–ফেব্রুয়ারির ঠান্ডা ও মেঘলা আবহাওয়ায় খুব দ্রুত বংশবৃদ্ধি করে।"
        },
        culturalMechanical: {
          en: "Timely November sowing avoids severe late-season earhead infestation; avoid excess Nitrogen.",
          bn: "নভেম্বরে সময়মতো বপন করলে শীষে আক্রমণ কম হয়; অতিরিক্ত ইউরিয়া এড়িয়ে চলুন।"
        },
        biological: {
          en: "Strongly conserve natural predators: Ladybird beetles (Coccinella septempunctata), Syrphid fly larvae, and Lacewings (Chrysoperla), which often bring aphids under control naturally.",
          bn: "বন্ধু পোকা যেমন লেডিবার্ড বিটল, সিরফিড মাছি ও ক্রাইসোপারলা সংরক্ষণ করুন—এরা প্রাকৃতিকভাবেই জাব পোকা দমন করে।"
        },
        monitoring: {
          en: "Inspect 20 random earheads weekly at heading. ETL: 10–15 aphids per earhead when predator numbers are low.",
          bn: "শীষ বেরোনোর পর প্রতি সপ্তাহে ২০টি শীষ পরীক্ষা করুন। ETL: বন্ধু পোকা কম থাকলে প্রতি শীষে ১০–১৫টি জাব পোকা।"
        },
        chemical: {
          en: "If ETL is exceeded on border rows or whole field, spray CIBRC-approved systemic insecticide (e.g., Imidacloprid / Thiamethoxam per label & KVK advice) in late afternoon to protect pollinators.",
          bn: "শুধুমাত্র ETL অতিক্রম করলে মৌমাছি রক্ষায় বিকেলে KVK ও লেবেল নির্দেশিকা মেনে অনুমোদিত সিস্টেমিক কীটনাশক স্প্রে করুন।"
        }
      },
      {
        name: { en: "Termites", bn: "উইপোকা" },
        scientificName: "Odontotermes obesus / Microtermes obesi",
        symptoms: {
          en: "Damages roots and underground stems from seedling to earhead stage; affected plants dry up completely in patches and pull out easily showing severed/hollow roots.",
          bn: "চারা থেকে শীষ আসা পর্যন্ত শিকড় ও মাটির নিচের কাণ্ড কেটে দেয়; আক্রান্ত গাছ গুচ্ছাকারে শুকিয়ে যায় এবং টান দিলে সহজেই উঠে আসে।"
        },
        lifeCycle: {
          en: "More severe in sandy/light soils, unirrigated plots, and fields where undecomposed FYM or crop residue was applied.",
          bn: "বেলে বা শুষ্ক মাটি এবং আধাপচা গোবর বা শুকনো ফসলের অবশিষ্টাংশ থাকা জমিতে প্রকোপ বেশি হয়।"
        },
        culturalMechanical: {
          en: "Use ONLY well-decomposed FYM; remove previous crop stubbles; provide timely irrigation as moist soil deters termite foraging.",
          bn: "সর্বদা সম্পূর্ণ পচা গোবর ব্যবহার করুন; পুরনো ফসলের অবশিষ্টাংশ পরিষ্কার করুন এবং সময়মতো সেচ দিন।"
        },
        biological: {
          en: "Soil application of Metarhizium anisopliae or Beauveria bassiana enriched with compost (verify quality culture from KVK).",
          bn: "কম্পোস্টের সাথে Metarhizium anisopliae বা Beauveria bassiana জৈব ছত্রাক মাটিতে প্রয়োগ করুন।"
        },
        monitoring: {
          en: "Scout sandy/drier patches early after germination for wilting seedlings.",
          bn: "অঙ্কুরোদগমের পর শুষ্ক ও বেলে অংশে শুকিয়ে যাওয়া চারা নিয়মিত পর্যবেক্ষণ করুন।"
        },
        chemical: {
          en: "In endemic fields, seed treatment before sowing with CIBRC-approved termiticide (strictly per label & KVK advisory) is far safer and more economical than broadcast soil drenching.",
          bn: "উইপোকা প্রবণ জমিতে বপনের আগে KVK ও লেবেল অনুযায়ী অনুমোদিত ওষুধ দিয়ে বীজ শোধন করা সবচেয়ে নিরাপদ ও সাশ্রয়ী।"
        }
      },
      {
        name: { en: "Pink Stem Borer", bn: "গোলাপি মাজরা পোকা" },
        scientificName: "Sesamia inferens",
        symptoms: {
          en: "More noticeable in Rice–Wheat zero-till systems; pinkish caterpillars bore into shoots producing 'Dead Hearts' at seedling stage and 'White Ears' at heading.",
          bn: "ধান-গম শস্যক্রমে (বিশেষ করে জিরো-টিল জমিতে) বেশি দেখা যায়; গোলাপি শূককীট কাণ্ড ছিদ্র করে মরা ডিগা ও সাদা শীষ সৃষ্টি করে।"
        },
        lifeCycle: {
          en: "Carries over from rice/maize stubbles into emerging wheat; active during November–January.",
          bn: "ধান বা ভুট্টার নাড়া থেকে গমে আসে; নভেম্বর–জানুয়ারি মাসে সক্রিয় থাকে।"
        },
        culturalMechanical: {
          en: "Destroy infested stubbles where feasible, remove dead hearts manually at low incidence, and give timely irrigation (standing moisture reduces larval movement).",
          bn: "আক্রান্ত নাড়া নষ্ট করুন, প্রাথমিক অবস্থায় মরা ডিগা তুলে ধ্বংস করুন এবং সময়মতো সেচ দিন।"
        },
        biological: {
          en: "Conserve natural parasitoids and predatory beetles/birds in zero-till fields.",
          bn: "জমির প্রাকৃতিক পরজীবী, শিকারি পোকা ও পাখি সংরক্ষণ করুন।"
        },
        monitoring: {
          en: "Inspect early crop (15–35 DAS) for dead hearts, especially in rice-wheat fields.",
          bn: "বপনের ১৫–৩৫ দিনের মধ্যে ধান-গম জমিতে মরা ডিগার উপস্থিতি পরীক্ষা করুন।"
        },
        chemical: {
          en: "Only if damage exceeds local KVK threshold (typically >5% dead hearts), apply CIBRC-recommended spray per KVK/ADA advice.",
          bn: "ক্ষতির পরিমাণ KVK নির্ধারিত সীমা (>৫% মরা ডিগা) অতিক্রম করলেই কেবল অনুমোদিত কীটনাশক স্প্রে করুন।"
        }
      }
    ],
    diseases: [
      {
        type: "FUNGAL",
        name: { en: "Yellow (Stripe) & Brown (Leaf) Rust", bn: "হলুদ ও বাদামি মরিচা রোগ (Rust)" },
        pathogen: "Puccinia striiformis (Yellow) & Puccinia triticina (Brown)",
        symptoms: {
          en: "Yellow rust produces bright yellow-orange pustules arranged in narrow stripes on leaves; Brown rust produces scattered orange-brown oval pustules that leave rusty powder when rubbed.",
          bn: "হলুদ মরিচায় পাতায় সরু সারিবদ্ধ হলুদ-কমলা গুঁড়ো দাগ এবং বাদামি মরিচায় এলোমেলো কমলা-বাদামি গুঁড়ো দাগ পড়ে, আঙুলে ঘষলে মরিচার মতো গুঁড়ো লেগে যায়।"
        },
        favourableConditions: {
          en: "Cool temperatures (10–15°C for Yellow Rust; 15–22°C for Brown Rust), heavy dew, and wind-borne spores.",
          bn: "শীতল আবহাওয়া (হলুদ মরিচার জন্য ১০–১৫° সে., বাদামি মরিচার জন্য ১৫–২২° সে.) এবং ভারী কুয়াশা ও শিশির।"
        },
        culturalBiological: {
          en: "Grow latest ICAR-IIWBR rust-resistant varieties (varietal diversification across villages is the #1 defence); avoid excess Nitrogen.",
          bn: "সর্বশেষ ICAR-IIWBR অনুমোদিত মরিচা-প্রতিরোধী জাত চাষ করুন এবং অতিরিক্ত নাইট্রোজেন সার এড়িয়ে চলুন।"
        },
        resistantVarieties: {
          en: "DBW 187 (Karan Vandana), HD 3086, DBW 303, HD 2967 (check latest rust race status with KVK).",
          bn: "DBW 187 (করণ বন্দনা), HD 3086, DBW 303 (সর্বশেষ রোগ প্রতিরোধ ক্ষমতা KVK-তে যাচাই করুন)।"
        },
        chemical: {
          en: "On first appearance of rust foci, spray CIBRC-approved triazole/strobilurin fungicide (e.g., Propiconazole 25% EC or Tebuconazole strictly per label & KVK advisory).",
          bn: "মরিচা রোগের প্রাথমিক লক্ষণ দেখা মাত্রই KVK ও লেবেল নির্দেশিকা মেনে অনুমোদিত ছত্রাকনাশক (যেমন Propiconazole বা Tebuconazole) স্প্রে করুন।"
        }
      },
      {
        type: "FUNGAL",
        name: { en: "Loose Smut & Karnal Bunt", bn: "আলগা ঝুল রোগ ও কার্নাল বান্ট" },
        pathogen: "Ustilago segetum var. tritici (Loose Smut) & Tilletia indica (Karnal Bunt)",
        symptoms: {
          en: "Loose Smut converts the entire wheat earhead into a loose black powdery spore mass. Karnal Bunt partially turns kernels into black powdery masses with a characteristic fishy smell.",
          bn: "আলগা ঝুল রোগে সম্পূর্ণ গমের শীষ কালো গুঁড়োয় পরিণত হয়। কার্নাল বান্টে দানার অংশবিশেষ কালো গুঁড়ো হয় এবং মাছের আঁশটে গন্ধ বের হয়।"
        },
        favourableConditions: {
          en: "Loose smut is internally seed-borne; Karnal bunt is favoured by humid/rainy weather during flowering/heading.",
          bn: "আলগা ঝুল বীজবাহিত রোগ; ফুল ফোটার সময় বৃষ্টি ও আর্দ্র আবহাওয়ায় কার্নাল বান্ট বাড়ে।"
        },
        culturalBiological: {
          en: "Use certified disease-free seed; rogue out and carefully bag-remove smutted earheads before spores blow away; solar seed treatment (summer soaking & sun drying) is a proven cultural method for Loose Smut.",
          bn: "প্রত্যয়িত রোগমুক্ত বীজ ব্যবহার করুন; গুঁড়ো ওড়ার আগেই ঝুল ধরা শীষ সাবধানে পলিথিনে ঢেকে তুলে ধ্বংস করুন।"
        },
        resistantVarieties: {
          en: "Use certified seed of ICAR-released varieties; verify Karnal Bunt tolerant lines with local KVK in endemic belts.",
          bn: "ICAR অনুমোদিত প্রত্যয়িত বীজ ব্যবহার করুন এবং স্থানীয় KVK থেকে সহনশীল জাতের তথ্য নিন।"
        },
        chemical: {
          en: "Treat seeds prior to sowing with CIBRC-approved systemic seed-dressing fungicide (e.g., Carboxin or Tebuconazole per label) for Loose Smut. Do not save seed from Karnal Bunt-infected plots.",
          bn: "আলগা ঝুল দমনে বপনের আগে লেবেল মাত্রায় অনুমোদিত সিস্টেমিক ছত্রাকনাশক দিয়ে বীজ শোধন করুন। কার্নাল বান্ট আক্রান্ত জমি থেকে বীজ রাখবেন না।"
        }
      },
      {
        type: "BACTERIAL",
        name: { en: "Bacterial Leaf Streak / Tundu (Ear Cockle Complex)", bn: "টুন্ডু রোগ / ব্যাকটেরিয়াজনিত দাগ (স্থানীয় যাচাইযোগ্য)" },
        pathogen: "Rathayibacter tritici (with Anguina tritici nematode) / Xanthomonas translucens",
        symptoms: {
          en: "In Tundu disease (uncommon in certified seed fields), yellow slimy bacterial ooze appears on distorted earheads alongside seed galls. Bacterial leaf streak is generally minor in Indian plains.",
          bn: "প্রত্যয়িত বীজে এই রোগ বিরল; টুন্ডু রোগে শীষ বেঁকে যায় ও হলদেটে আঠালো রস বের হয়। ভারতীয় সমভূমিতে ব্যাকটেরিয়াজনিত পাতার রোগ সাধারণত গৌণ।"
        },
        favourableConditions: {
          en: "Using contaminated farm-saved seed containing nematode ear-cockle galls and cool humid weather.",
          bn: "কৃমি-আক্রান্ত অপরিষ্কার বীজ ব্যবহার এবং ঠান্ডা স্যাঁতসেঁতে আবহাওয়া।"
        },
        culturalBiological: {
          en: "Use certified clean seed; float out light galls in 20% brine solution (wash & dry seeds immediately) if farm-saved seed is suspected.",
          bn: "প্রত্যয়িত পরিষ্কার বীজ ব্যবহার করুন; সন্দেহজনক বীজ ২০% নুন জলে ডুবিয়ে ভেসে ওঠা আক্রান্ত গুঁটি আলাদা করে বীজ ভালোভাবে ধুয়ে নিন।"
        },
        resistantVarieties: {
          en: "Seed cleanliness is the primary control; local bacterial incidence needs KVK confirmation.",
          bn: "রোগমুক্ত পরিষ্কার বীজই প্রধান প্রতিরোধ; স্থানীয় প্রাদুর্ভাবের ক্ষেত্রে KVK-র মাধ্যমে যাচাই করুন।"
        },
        chemical: {
          en: "No routine chemical spray is recommended for bacterial diseases in wheat; confirm diagnosis at KVK/SAU plant clinic before any treatment.",
          bn: "গমের ব্যাকটেরিয়াজনিত রোগে সাধারণত কোনো রাসায়নিক স্প্রে সুপারিশ করা হয় না; যেকোনো ব্যবস্থার আগে KVK উদ্ভিদ ক্লিনিকে রোগ নিশ্চিত করুন।"
        }
      },
      {
        type: "VIRAL",
        name: { en: "Viral Diseases in Wheat (e.g., Barley Yellow Dwarf Virus)", bn: "গমের ভাইরাসজনিত রোগ (স্থানীয় যাচাই প্রয়োজন)" },
        pathogen: "Barley Yellow Dwarf Virus (BYDV — aphid-transmitted, minor/sporadic in India)",
        symptoms: {
          en: "Verified major viral epidemics in Indian wheat are rare/localized; BYDV causes sporadic yellow-red leaf tips and stunting where aphid vectors are heavy.",
          bn: "ভারতে গমে বড় আকারের ভাইরাস মহামারি বিরল; জাব পোকার অত্যধিক আক্রমণে বিক্ষিপ্তভাবে পাতার আগা হলুদ-লাল ও গাছ বেঁটে হতে পারে।"
        },
        favourableConditions: {
          en: "High winter aphid vector build-up and nearby cereal/grass reservoirs.",
          bn: "শীতে জাব পোকার আধিক্য ও আশেপাশের ঘাসজাতীয় আগাছা।"
        },
        culturalBiological: {
          en: "Timely sowing, weed-free bunds, and conserving aphid predators (ladybird beetles).",
          bn: "সময়মতো বপন, আগাছামুক্ত আল এবং জাব পোকার বন্ধু পোকা সংরক্ষণ।"
        },
        resistantVarieties: {
          en: "Specific viral-resistant Indian wheat varieties are not routinely specified for general plains—confirm with KVK if viral symptoms are suspected.",
          bn: "সাধারণ সমভূমির জন্য আলাদা ভাইরাস-প্রতিরোধী গমের জাতের সুপারিশ সীমিত—লক্ষণ দেখলে KVK-তে যাচাই করুন।"
        },
        chemical: {
          en: "No direct antiviral chemical exists; manage aphid vectors only if ETL is crossed.",
          bn: "ভাইরাসের সরাসরি কোনো রাসায়নিক নেই; প্রয়োজনে কেবল বাহক জাব পোকা নিয়ন্ত্রণ করুন।"
        }
      }
    ],
    varieties: [
      {
        name: "DBW 187 (Karan Vandana)",
        crop: { en: "Wheat", bn: "গম" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Highly Resistant to Yellow Rust & Leaf Blight; Tolerant to Wheat Blast (ICAR-IIWBR)",
          bn: "হলুদ মরিচা ও পাতা ঝলসা প্রতিরোধী এবং গমের ব্লাস্টে সহনশীল (ICAR-IIWBR)"
        },
        characteristics: {
          en: "Biofortified high-iron variety, high yield potential, strong stem with good lodging resistance (~120 days in NEPZ).",
          bn: "আয়রন সমৃদ্ধ বায়োফর্টিফায়েড জাত, শক্ত কাণ্ড (হেলে পড়ে না) ও উচ্চ ফলনশীল (প্রায় ১২০ দিন)।"
        },
        region: {
          en: "North-Eastern Plains Zone (West Bengal, Bihar, Eastern UP, Jharkhand) & NWPZ.",
          bn: "উত্তর-পূর্ব সমভূমি অঞ্চল (পশ্চিমবঙ্গ, বিহার, পূর্ব উত্তরপ্রদেশ, ঝাড়খণ্ড)।"
        }
      },
      {
        name: "HD 3086 (Pusa Gautami)",
        crop: { en: "Wheat", bn: "গম" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Resistant to Yellow Rust & Brown Rust (IARI)",
          bn: "হলুদ ও বাদামি মরিচা রোগ প্রতিরোধী (IARI)"
        },
        characteristics: {
          en: "Excellent chapati-making quality, high tillering, bold amber grain.",
          bn: "রুটি তৈরির জন্য উৎকৃষ্ট মানের সোনালি পুষ্ট দানা ও ভালো পাশকাঠি।"
        },
        region: {
          en: "Irrigated timely-sown plains of North & Eastern India (verify local NEPZ suitability with KVK).",
          bn: "উত্তর ও পূর্ব ভারতের সেচযুক্ত সময়মতো বোনা জমি (স্থানীয় উপযোগিতা KVK-তে যাচাই করুন)।"
        }
      },
      {
        name: "HD 2967",
        crop: { en: "Wheat", bn: "গম" },
        resistanceType: "TOLERANT",
        target: {
          en: "Wide Climatic Adaptability & Field Tolerance to Leaf Blight (check local rust race status)",
          bn: "বিস্তৃত আবহাওয়া সহনশীল ও পাতা ঝলসায় মাঠ-সহনশীল (মরিচা রোগের বর্তমান অবস্থা KVK-তে যাচাই করুন)"
        },
        characteristics: {
          en: "Widely adopted double-dwarf variety with good grain weight and straw yield.",
          bn: "বহুল প্রচলিত মাঝারি-খাটো জাত, ভালো দানা ও খড়ের ফলন।"
        },
        region: {
          en: "NWPZ & NEPZ including West Bengal, Bihar & Uttar Pradesh.",
          bn: "পশ্চিমবঙ্গ, বিহার ও উত্তরপ্রদেশসহ গাঙ্গেয় সমভূমি।"
        }
      },
      {
        name: "DBW 107",
        crop: { en: "Wheat", bn: "গম" },
        resistanceType: "TOLERANT",
        target: {
          en: "Terminal Heat Tolerance (Late Sown Conditions) & Rust Resistance",
          bn: "নাবী বপনে শেষের তাপ (Terminal Heat) সহনশীল ও মরিচা প্রতিরোধী"
        },
        characteristics: {
          en: "Specifically bred for late-sown irrigated conditions after late paddy harvest.",
          bn: "নাবী আমন ধান কাটার পর দেরিতে গম বপনের জন্য বিশেষভাবে উপযোগী।"
        },
        region: {
          en: "North-Eastern Plains Zone (West Bengal, Bihar, Eastern UP).",
          bn: "পশ্চিমবঙ্গ, বিহার ও পূর্ব উত্তরপ্রদেশের নাবী বপন এলাকা।"
        }
      }
    ],
    harvest: {
      maturitySigns: {
        en: "Harvest when straw turns golden-yellow, leaves dry completely, and grains become hard and emit a crisp sound when bitten (grain moisture ~16–20%).",
        bn: "গাছ ও শীষ সোনালি-হলুদ হয়ে গেলে, পাতা শুকিয়ে গেলে এবং দানা দাঁতে কাটলে কটকট শব্দ করলে (আর্দ্রতা ১৬–২০%) গম কাটুন।"
      },
      postHarvest: {
        en: "Bundle and dry for 2–3 days if manually harvested, thresh cleanly without cracking grains, and sun-dry to 10–12% moisture before storage in airtight metal bins/Pusa bins or clean bags to prevent Khapra beetle and weevil.",
        bn: "হাতে কাটলে ২–৩ দিন রোদে শুকিয়ে মাড়াই করুন; দানা সংরক্ষণের আগে রোদে শুকিয়ে ১০–১২% আর্দ্রতায় নামিয়ে আনুন এবং ঘুণ বা খাপরা পোকা ঠেকাতে বায়ুরোধী পাত্র বা পরিষ্কার বস্তায় রাখুন।"
      },
      expectedYield: {
        en: "Irrigated timely-sown: 4.0–5.5 t/ha (NEPZ typically 3.5–4.8 t/ha); Late sown: 3.0–3.8 t/ha depending on winter duration and management.",
        bn: "সেচযুক্ত সময়মতো বপনে ৩.৫–৫.৫ টন/হেক্টর (পূর্ব ভারতে সাধারণত ৩.৫–৪.৮ টন/হেক্টর) এবং নাবী বপনে ৩.০–৩.৮ টন/হেক্টর।"
      },
      precautions: {
        en: "Avoid harvesting in mid-day extreme dry heat if over-ripe (prevents shattering); never store damp wheat above 12% moisture; avoid burning wheat stubble.",
        bn: "অতিরিক্ত পাকা গম দুপুরের কড়া রোদে কাটলে দানা ঝরে পড়ে; ১২%-এর বেশি আর্দ্রতায় গম মজুত করবেন না এবং জমিতে নাড়া পোড়াবেন না।"
      }
    }
  },

  // ==========================================================================
  // 3. POTATO (Solanum tuberosum)
  // ==========================================================================
  potato: {
    scientificName: "Solanum tuberosum L.",
    seasonTag: "RABI",
    seasonLabel: {
      en: "Rabi / Winter (October – February)",
      bn: "রবি / শীতকালীন মৌসুম (অক্টোবর – ফেব্রুয়ারি)"
    },
    soilPhLabel: {
      en: "5.2 – 6.4 (Loose, well-drained sandy loam to loam)",
      bn: "৫.২ – ৬.৪ (ঝুরঝুরে সুনিষ্কাশিত বেলে দোআঁশ থেকে দোআঁশ মাটি)"
    },
    sourceAuthority: {
      en: "ICAR-CPRI (Shimla / Modipuram), BCKV & WB Agriculture Dept. Advisory",
      bn: "ICAR-CPRI (শিমলা), BCKV এবং পশ্চিমবঙ্গ কৃষি দপ্তরের আলু চাষ নির্দেশিকা"
    },
    overview: {
      introduction: {
        en: "Potato is a high-value Rabi cash crop and a vital staple vegetable in West Bengal (Hooghly, Bardhaman, Bankura, Paschim Medinipur, Jalpaiguri) and Northern India. Certified disease-free seed tubers, timely earthing up, and vigilant Late Blight management protect farmer income.",
        bn: "আলু পশ্চিমবঙ্গ (হুগলি, বর্ধমান, বাঁকুড়া, পশ্চিম মেদিনীপুর, জলপাইগুড়ি) ও উত্তর ভারতের অন্যতম প্রধান অর্থকরী রবি ফসল। প্রত্যয়িত রোগমুক্ত বীজ আলু, সময়মতো মাটি ধরানো (Earthing up) ও নাবী ধসা (Late Blight) প্রতিরোধ কৃষকের মুনাফা সুরক্ষিত করে।"
      },
      climateAndSoil: {
        en: "Requires cool nights (15–20°C) for optimal tuber initiation and bulking; temperatures above 30°C inhibit tuberization, while frost damages foliage. Deep, friable, well-drained sandy loam soils (pH 5.2–6.4) prevent scab and waterlogging rot.",
        bn: "কন্দ গঠন ও বৃদ্ধির জন্য রাতের ঠান্ডা তাপমাত্রা (১৫–২০° সে.) অপরিহার্য; ৩০° সে.-এর বেশি তাপমাত্রায় আলু বাঁধা ব্যাহত হয় এবং তুষারপাতে পাতা পুড়ে যায়। গভীর, ঝুরঝুরে ও সুনিষ্কাশিত বেলে দোআঁশ মাটি (pH ৫.২–৬.৪) সবচেয়ে উত্তম।"
      },
      recommendedVarieties: {
        en: "ICAR-CPRI varieties widely grown in plains: Kufri Jyoti (medium duration, popular in WB), Kufri Pukhraj (early, high-yielding), Kufri Chandramukhi (early), Kufri Himalini / Kufri Girdhari (Late Blight resistant), Kufri Chipsona-1/3 (processing), and Kufri Sinduri (red skin).",
        bn: "সমভূমিতে জনপ্রিয় ICAR-CPRI জাত: কুফরি জ্যোতি (পশ্চিমবঙ্গে বহুল প্রচলিত), কুফরি পোখরাজ (আগাম ও উচ্চফলনশীল), কুফরি চন্দ্রমুখী, কুফরি হিমালিনী (নাবী ধসা প্রতিরোধী), কুফরি চিপসোনা-১/৩ (প্রক্রিয়াকরণ) এবং কুফরি সিন্দুরী (লাল আলু)।"
      },
      verificationNote: {
        en: "Note: Because Late Blight strains evolve rapidly, always verify current-season preventive spray schedules and blight forecasts (Indo-Blightcast) through KVK or Block Agriculture Office.",
        bn: "দ্রষ্টব্য: নাবী ধসা রোগের জীবাণু দ্রুত রূপ বদলায়—সর্বদা চলতি মৌসুমের আবহাওয়া ও KVK/ব্লক কৃষি দপ্তরের ধসা পূর্বাভাস মেনে স্প্রে করুন।"
      }
    },
    production: {
      landPreparation: {
        en: "Plough deeply (20–25 cm) 3–4 times to obtain a clod-free, loose tilth that allows smooth tuber expansion. Incorporate well-rotted FYM/compost before final ploughing and form ridges 60 cm apart.",
        bn: "আলুর কন্দ সহজে বড় হওয়ার জন্য ২০–২৫ সেমি গভীরে ৩–৪ বার চাষ ও মই দিয়ে মাটি ঢেলা-মুক্ত ও ঝুরঝুরে করুন। শেষ চাষের আগে পচা গোবর মিশিয়ে ৬০ সেমি দূরত্বে নালা ও ভেলি (Ridge) তৈরি করুন।"
      },
      seedRateAndTreatment: {
        en: "Seed rate: 2,000–2,500 kg/ha (25–35 g whole disease-free tubers with 2–3 healthy sprouts; approx. 270–330 kg/bigha). Pre-sprout tubers in diffused light for 7–10 days after cold storage. Treat whole seed tubers against Black Scurf/scab with CIBRC-approved tuber treatment (e.g., Boric acid 3% dip or Pencycuron strictly per CPRI/KVK guidance) and dry in shade before planting.",
        bn: "বীজের হার: ২,০০০–২,৫০০ কেজি/হেক্টর (২৫–৩৫ গ্রাম ওজনের ২–৩টি সুস্থ অঙ্কুরযুক্ত গোটা বীজ আলু; প্রায় ২৭০–৩৩০ কেজি/বিঘা)। হিমঘর থেকে বের করে ৭–১০ দিন ছায়ায় অঙ্কুরিত করুন। কালো ছাল বা দাদ রোগ ঠেকাতে রোপণের আগে CPRI/KVK-র পরামর্শমতো (যেমন ৩% বরিক অ্যাসিড দ্রবণ বা অনুমোদিত শোধনকারী) বীজ শোধন করে ছায়ায় শুকিয়ে নিন।"
      },
      sowingTime: {
        en: "Early crop: mid-October; Main Rabi crop in West Bengal & Gangetic Plains: 1st–25th November (when maximum day temperature drops below 30–32°C).",
        bn: "আগাম চাষ: মধ্য-অক্টোবর; পশ্চিমবঙ্গ ও গাঙ্গেয় সমভূমির মূল রবি চাষ: ১–২৫ নভেম্বর (দিনের সর্বোচ্চ তাপমাত্রা ৩০–৩২° সে.-এর নিচে নামলে)।"
      },
      spacingAndPlanting: {
        en: "Ridge-and-furrow method: 60 cm row-to-row × 20 cm plant-to-plant (5–7 cm planting depth). Avoid cutting tubers unless unavoidable; if cut, cure cut surfaces in cool shade and disinfect knives frequently.",
        bn: "ভেলি ও নালা পদ্ধতি: সারি থেকে সারি ৬০ সেমি এবং গাছ থেকে গাছ ২০ সেমি (৫–৭ সেমি গভীরে)। গোটা বীজ রোপণ করা সবচেয়ে ভালো; কাটতে হলে ছুরি জীবাণুমুক্ত করে কাটা অংশ ছায়ায় শুকিয়ে নিন।"
      },
      weedManagement: {
        en: "Keep field weed-free for the first 30–35 days. One hand weeding/hoeing at 20–25 DAP followed by earthing up at 30 DAP effectively suppresses most weeds. Pre-emergence herbicide (e.g., Metribuzin per label & KVK advice) may be used where labour is scarce.",
        bn: "রোপণের প্রথম ৩০–৩৫ দিন জমি আগাছামুক্ত রাখুন। ২০–২৫ দিনে একবার নিড়ানি এবং ৩০ দিনে মাটি ধরানোর মাধ্যমে অধিকাংশ আগাছা দমন হয়। প্রয়োজনে লেবেল ও KVK পরামর্শে অনুমোদিত প্রি-ইমার্জেন্স আগাছানাশক ব্যবহার করা যেতে পারে।"
      },
      interculturalOperations: {
        en: "Earthing up at 25–30 DAP (when plants are 15–20 cm tall) after applying top-dressed Nitrogen is CRITICAL: it covers developing stolons/tubers, prevents greening (toxic solanine), and protects tubers from Potato Tuber Moth.",
        bn: "রোপণের ২৫–৩০ দিন পর (গাছ ১৫–২০ সেমি উঁচু হলে) চাপান সার দিয়ে ভালোভাবে মাটি ধরানো (Earthing up) অত্যন্ত জরুরি: এতে আলু সবুজ হওয়া (বিষাক্ত সোলানিন) ও মথের আক্রমণ থেকে রক্ষা পায়।"
      },
      growthStages: [
        {
          stage: { en: "Sprout Emergence (0–20 DAP)", bn: "অঙ্কুরোদগম ও চারা বের হওয়া (০–২০ দিন)" },
          care: {
            en: "Maintain gentle soil moisture (never flood over ridges); inspect for cutworm damage.",
            bn: "হালকা রস বজায় রাখুন (ভেলি ডুবিয়ে জল দেবেন না); কাটুই পোকার নজরদারি চালান।"
          }
        },
        {
          stage: { en: "Stolon Formation & Earthing Up (25–35 DAP)", bn: "স্টোলন তৈরি ও মাটি ধরানো (২৫–৩৫ দিন)" },
          care: {
            en: "Apply remaining Nitrogen top-dressing, earth up ridges firmly, and give light furrow irrigation.",
            bn: "বাকি নাইট্রোজেন চাপান দিয়ে দৃঢ়ভাবে মাটি ধরান এবং নালায় হালকা সেচ দিন।"
          }
        },
        {
          stage: { en: "Tuber Initiation & Bulking (40–75 DAP)", bn: "কন্দ তৈরি ও আলু বড় হওয়া (৪০–৭৫ দিন)" },
          care: {
            en: "Maintain uniform moisture; monitor daily during foggy/cloudy spells for Late Blight; watch aphids on lower leaves.",
            bn: "সমানভাবে মাটির রস বজায় রাখুন; কুয়াশা ও মেঘলা আবহাওয়ায় নাবী ধসার জন্য প্রতিদিন জমি পর্যবেক্ষণ করুন ও জাব পোকা দেখুন।"
          }
        },
        {
          stage: { en: "Dehaulming & Skin Curing (80–95 DAP)", bn: "গাছ কাটা ও চামড়া শক্ত করা (৮০–৯৫ দিন)" },
          care: {
            en: "Stop irrigation 10–12 days before harvest; cut haulms (vines) 10 days before lifting so tuber skin sets firmly.",
            bn: "তোলার ১০–১২ দিন আগে সেচ বন্ধ করুন এবং ১০ দিন আগে ডাঁটা/গাছ কেটে দিলে আলুর খোসা শক্ত হয় ও সংরক্ষণ ক্ষমতা বাড়ে।"
          }
        }
      ]
    },
    irrigation: {
      summary: {
        en: "Potato has a shallow root system and requires frequent, light furrow irrigations (usually 6–8 irrigations at 7–10 day intervals). Never let water overtop the ridges.",
        bn: "আলুর শিকড় অগভীর হওয়ায় ঘন ঘন হালকা সেচ (৭–১০ দিন অন্তর মোট ৬–৮টি) প্রয়োজন। কখনোই ভেলি ডুবিয়ে জল দেবেন না—নালার দুই-তৃতীয়াংশ উচ্চতা পর্যন্ত জল দিন।"
      },
      criticalStages: [
        {
          stage: { en: "1. Pre-emergence / Light Post-Planting (5–7 DAP)", bn: "১. অঙ্কুরোদগম পর্যায় (৫–৭ দিন)" },
          requirement: {
            en: "Very light furrow irrigation only if soil moisture is low, ensuring uniform sprouting.",
            bn: "মাটিতে রস কম থাকলে সমান অঙ্কুরোদগমের জন্য খুব হালকা সেচ দিন।"
          }
        },
        {
          stage: { en: "2. Stolonization & Earthing Up (25–30 DAP)", bn: "২. স্টোলন তৈরি ও মাটি ধরানো (২৫–৩০ দিন)" },
          requirement: {
            en: "CRITICAL: Moisture stress here reduces total tuber count per plant.",
            bn: "অত্যন্ত জরুরি: এই সময় রসের ঘাটতি হলে গাছে আলুর সংখ্যা কমে যায়।"
          }
        },
        {
          stage: { en: "3. Tuber Initiation & Bulking (40–70 DAP)", bn: "৩. কন্দ বৃদ্ধি ও বড় হওয়া (৪০–৭০ দিন)" },
          requirement: {
            en: "CRITICAL: Alternate dry-wet fluctuations cause tuber cracking and hollow heart; keep moisture steady.",
            bn: "অত্যন্ত জরুরি: কখনো শুকনো কখনো বেশি ভেজা হলে আলু ফেটে যায়; তাই নিয়মিত হালকা সেচ দিন।"
          }
        },
        {
          stage: { en: "4. Maturity (10–12 days before harvest)", bn: "৪. পরিপক্বতা (তোলার ১০–১২ দিন আগে)" },
          requirement: {
            en: "Withhold irrigation completely to harden skin and minimize storage rot.",
            bn: "আলুর চামড়া শক্ত করতে ও হিমঘরে পচন কমাতে সম্পূর্ণভাবে সেচ বন্ধ রাখুন।"
          }
        }
      ],
      drainageAndTips: {
        en: "Fill irrigation furrows only up to 2/3rd of ridge height. Rapidly drain out any winter rainwater to prevent tuber suffocation, soft rot, and Late Blight outbreaks.",
        bn: "নালার দুই-তৃতীয়াংশ পর্যন্ত জল দিন যাতে ভেলি ভেজা থাকলেও ডুবে না যায়। শীতকালীন বৃষ্টির জল জমলে দ্রুত বের করে দিন, নইলে আলু পচে যাবে।"
      }
    },
    nutrients: {
      generalRecommendation: {
        en: "ICAR-CPRI / State plains reference: 180:100:120 kg N:P2O5:K2O per hectare (adjust per Soil Health Card; Potash is vital for tuber size, starch, and keeping quality).",
        bn: "সমভূমিতে ICAR-CPRI সাধারণ সুপারিশ: হেক্টর প্রতি ১৮০:১০০:১২০ কেজি N:P2O5:K2O (মাটির পরীক্ষা অনুযায়ী সমন্বয় করুন; বড় আকারের ও দীর্ঘস্থায়ী আলুর জন্য পটাশ অপরিহার্য)।"
      },
      organicManure: {
        en: "Apply 15–20 t/ha well-rotted FYM/compost 15–20 days before planting to keep ridges loose and friable.",
        bn: "রোপণের ১৫–২০ দিন আগে হেক্টর প্রতি ১৫–২০ টন পচা গোবর বা কম্পোস্ট প্রয়োগ করলে মাটি ঝুরঝুরে থাকে ও কন্দ সুন্দর বড় হয়।"
      },
      splitSchedule: [
        {
          timing: { en: "Basal (In furrows at planting, avoiding direct seed contact)", bn: "মূল সার (রোপণের সময়, বীজের সাথে সরাসরি স্পর্শ এড়িয়ে)" },
          dose: {
            en: "50% Nitrogen + 100% Phosphorus + 100% Potash",
            bn: "৫০% নাইট্রোজেন + ১০০% ফসফরাস + ১০০% পটাশ"
          }
        },
        {
          timing: { en: "Top Dressing (At Earthing Up, 25–30 DAP)", bn: "চাপান সার (মাটি ধরানোর সময়, ২৫–৩০ দিন)" },
          dose: {
            en: "Remaining 50% Nitrogen placed along ridges before earthing up and light irrigation",
            bn: "অবশিষ্ট ৫০% নাইট্রোজেন গাছের গোড়ায় দিয়ে মাটি ধরিয়ে হালকা সেচ দিন"
          }
        }
      ],
      micronutrients: {
        en: "Avoid fresh undecomposed manure or lime directly before potato (promotes Common Scab). Apply Boron/Zinc only if Soil Health Card indicates deficiency.",
        bn: "আলুর আগে কাঁচা গোবর বা চুন দেবেন না (এতে দাদ বা Scab রোগ বাড়ে)। সয়েল হেলথ কার্ডে অভাব থাকলেই কেবল বোরন বা জিংক দিন।"
      }
    },
    pests: [
      {
        name: { en: "Aphids (Virus Vector)", bn: "জাব পোকা (ভাইরাস বাহক)" },
        scientificName: "Myzus persicae / Aphis gossypii",
        symptoms: {
          en: "Suck sap from undersides of tender leaves causing curling; most dangerously, they transmit Potato Leaf Roll Virus (PLRV) and Potato Virus Y (PVY), ruining seed quality.",
          bn: "কচি পাতার নিচে বসে রস শোষণ করে পাতা কুঁকড়ে দেয়; সবচেয়ে বড় ক্ষতি হলো এরা পাতা মোড়ানো (PLRV) ও মোজাইক (PVY) ভাইরাস ছড়ায়।"
        },
        lifeCycle: {
          en: "Winged aphids migrate into plains potato fields during December–January as winter progresses.",
          bn: "ডিসেম্বর–জানুয়ারি মাসে ডানাযুক্ত জাব পোকা আলু খেতে প্রবেশ করে দ্রুত বংশবিস্তার করে।"
        },
        culturalMechanical: {
          en: "Plant early/timely; install yellow sticky traps (15–20/ha); dehaulm seed crops immediately when aphids reach critical count (20 aphids/100 compound leaves).",
          bn: "সময়মতো রোপণ করুন; হেক্টর প্রতি ১৫–২০টি হলুদ আঠালো ফাঁদ (Yellow Sticky Trap) বসান; বীজ আলুর জমিতে জাব পোকা সীমা ছাড়ালে ডাঁটা কেটে দিন।"
        },
        biological: {
          en: "Conserve ladybird beetles and syrphid flies; spray Neem oil (Azadirachtin) preventively on early appearance.",
          bn: "লেডিবার্ড বিটল ও সিরফিড মাছি সংরক্ষণ করুন এবং প্রাথমিক অবস্থায় নিম তেল (Azadirachtin) স্প্রে করুন।"
        },
        monitoring: {
          en: "Check 100 compound leaves (upper, middle, lower) weekly; critical limit for seed crop is 20 aphids/100 compound leaves.",
          bn: "প্রতি সপ্তাহে ১০০টি পাতা পরীক্ষা করুন; বীজ আলুর ক্ষেত্রে ১০০ পাতায় ২০টি পোকা অতিক্রম করাই সতর্কতা সীমা।"
        },
        chemical: {
          en: "Apply CIBRC-approved systemic insecticide (e.g., Imidacloprid or Thiamethoxam per CPRI/KVK label advisory) ONLY if threshold is reached, observing PHI strictly.",
          bn: "সীমা অতিক্রম করলে CPRI/KVK ও লেবেল মেনে অনুমোদিত সিস্টেমিক কীটনাশক স্প্রে করুন এবং PHI অবশ্যই মেনে চলুন।"
        }
      },
      {
        name: { en: "Cutworm", bn: "কাটুই পোকা" },
        scientificName: "Agrotis ipsilon",
        symptoms: {
          en: "Nocturnal grey-black caterpillars hide in soil cracks by day and cut young stems right at ground level at night; later they bore shallow holes into exposed tubers.",
          bn: "রাত্রিচর ধূসর-কালো শূককীট দিনে মাটির ফাটলে লুকিয়ে থাকে এবং রাতে কচি গাছ মাটির গোড়া থেকে কেটে দেয়; পরে আলুতেও ছিদ্র করে।"
        },
        lifeCycle: {
          en: "Active mainly during early seedling stage (November–December) and near harvest in cloddy fields.",
          bn: "প্রধানত চারা অবস্থায় (নভেম্বর–ডিসেম্বর) এবং ঢেলাযুক্ত মাটিতে বেশি সক্রিয় থাকে।"
        },
        culturalMechanical: {
          en: "Deep summer ploughing exposes pupae to birds; flood-irrigate lightly to force larvae out for birds; hand-pick larvae near freshly cut plants in early morning; earth up properly.",
          bn: "গ্রীষ্মে গভীর চাষ দিলে পুত্তলি পাখিতে খেয়ে ফেলে; ভোরে কাটা গাছের গোড়া খুঁড়ে শূককীট হাত দিয়ে নষ্ট করুন এবং ভালোভাবে মাটি ধরান।"
        },
        biological: {
          en: "Apply Entomopathogenic Nematodes (EPN) or Beauveria bassiana in soil where available via KVK.",
          bn: "KVK-র মাধ্যমে প্রাপ্তব্য জৈব Beauveria bassiana বা উপকারী কৃমি (EPN) মাটিতে প্রয়োগ করা যেতে পারে।"
        },
        monitoring: {
          en: "Check emerging rows every morning for freshly severed stems.",
          bn: "চারা বেরোনোর পর প্রতিদিন সকালে গোড়া কাটা গাছের চিহ্ন পরীক্ষা করুন।"
        },
        chemical: {
          en: "If severe cutting occurs, drench ridge bases with CIBRC-approved insecticide strictly as recommended by local KVK/ADA.",
          bn: "তীব্র আক্রমণ হলে স্থানীয় KVK/ADA-র পরামর্শে অনুমোদিত কীটনাশক গাছের গোড়ায় স্প্রে/ড্রেঞ্চ করুন।"
        }
      },
      {
        name: { en: "Potato Tuber Moth (PTM)", bn: "আলুর সুতলি / টিউবার মথ" },
        scientificName: "Phthorimaea operculella",
        symptoms: {
          en: "Larvae mine leaves in field and tunnel into exposed tubers both in field and country storage, filling tunnels with dark frass and inviting secondary soft rot.",
          bn: "শূককীট মাঠে পাতায় সুড়ঙ্গ করে এবং মাটির ওপর বেরিয়ে থাকা বা বাড়িতে মজুত আলুর ভেতরে ছিদ্র করে মল জমিয়ে পচন ধরায়।"
        },
        lifeCycle: {
          en: "Thrives in warm dry weather near harvest and inside non-refrigerated rustic stores.",
          bn: "ফসল তোলার সময় গরম-শুষ্ক আবহাওয়ায় ও সাধারণ ঘরের গুদামে দ্রুত বংশবৃদ্ধি করে।"
        },
        culturalMechanical: {
          en: "Deep planting + thorough earthing up so NO tubers remain exposed to cracks; harvest promptly; do not leave harvested tubers uncovered in field overnight; use cold storage.",
          bn: "ভালোভাবে মাটি ধরিয়ে আলু সম্পূর্ণ ঢেকে রাখুন যাতে ফাটল দিয়ে মথ ডিম না পাড়ে; তোলার পর রাতে মাঠে খোলা রাখবেন না এবং হিমঘরে সংরক্ষণ করুন।"
        },
        biological: {
          en: "Install PTM pheromone traps (20/ha in field or 4/100 sq.m in stores) and cover country-stored tubers with dried Lantana/Eucalyptus leaves or Bacillus thuringiensis (Bt) dust per CPRI guidance.",
          bn: "ফেরোমন ফাঁদ বসান; সাধারণ গুদামে শুকনো ল্যান্টানা বা ইউক্যালিপটাস পাতা বা Bt পাউডার ব্যবহার (CPRI নির্দেশিকা অনুযায়ী) কার্যকর।"
        },
        monitoring: {
          en: "Monitor pheromone traps weekly from 60 DAP onwards and inside storage rooms.",
          bn: "রোপণের ৬০ দিন পর থেকে এবং গুদামে প্রতি সপ্তাহে ফেরোমন ফাঁদ পরীক্ষা করুন।"
        },
        chemical: {
          en: "Avoid chemical spraying on stored edible tubers! In field outbreaks, follow KVK/CPRI approved foliar spray strictly respecting PHI.",
          bn: "খাওয়ার জন্য মজুত আলুতে কখনোই রাসায়নিক স্প্রে করবেন না! মাঠে তীব্র প্রাদুর্ভাবে PHI মেনে KVK অনুমোদিত ব্যবস্থা নিন।"
        }
      }
    ],
    diseases: [
      {
        type: "FUNGAL",
        name: { en: "Late Blight (Most Destructive)", bn: "নাবী ধসা রোগ (সবচেয়ে ক্ষতিকর)" },
        pathogen: "Phytophthora infestans (Oomycete)",
        symptoms: {
          en: "Water-soaked dark greenish-black patches appear on leaf tips/margins, rapidly turning brown-black with white cottony fungal growth on leaf undersides during foggy mornings; can wipe out an entire field in 5–7 days.",
          bn: "পাতার আগা ও কিনারায় জলভেজা কালচে-সবুজ দাগ পড়ে দ্রুত কালো হয়ে পচে যায়; কুয়াশাচ্ছন্ন সকালে পাতার নিচে সাদা তুলোর মতো ছত্রাক দেখা যায়। ৫–৭ দিনের মধ্যে পুরো খেত নষ্ট হতে পারে।"
        },
        favourableConditions: {
          en: "Cool temperature (10–20°C), prolonged fog/dew, cloudy skies, high humidity (>85%), and light winter drizzle.",
          bn: "ঠান্ডা তাপমাত্রা (১০–২০° সে.), ঘন কুয়াশা, মেঘলা আকাশ, ৮৫%-এর বেশি আর্দ্রতা ও গুঁড়ি গুঁড়ি বৃষ্টি।"
        },
        culturalBiological: {
          en: "Plant certified blight-free seed tubers; make high ridges to prevent tuber infection; destroy cull piles; stop overhead irrigation and reduce excess Nitrogen during foggy alerts.",
          bn: "প্রত্যয়িত রোগমুক্ত বীজ ব্যবহার করুন; আলু ঢাকতে উঁচু ভেলি তৈরি করুন; কুয়াশার সতর্কতায় অতিরিক্ত ইউরিয়া ও সেচ এড়িয়ে চলুন।"
        },
        resistantVarieties: {
          en: "Kufri Himalini, Kufri Girdhari, Kufri Shailja, Kufri Karan (CPRI verified Late Blight resistant/tolerant lines).",
          bn: "কুফরি হিমালিনী, কুফরি গিরিধারী, কুফরি শৈলজা ও কুফরি করণ (CPRI অনুমোদিত নাবী ধসা প্রতিরোধী/সহনশীল জাত)।"
        },
        chemical: {
          en: "Follow CPRI preventive schedule BEFORE fog outbreaks: prophylactic contact fungicide (e.g., Mancozeb or Chlorothalonil) followed by need-based translaminar/systemic fungicide (e.g., Cymoxanil + Mancozeb or Dimethomorph strictly per CIBRC label & KVK blight alert). Rotate modes of action.",
          bn: "কুয়াশা শুরু হওয়ার আগেই CPRI/KVK নির্দেশিকা মেনে প্রতিরোধমূলক স্পর্শ ছত্রাকনাশক (যেমন Mancozeb) এবং রোগের লক্ষণ দেখলে অনুমোদিত সিস্টেমিক মিশ্র ছত্রাকনাশক (যেমন Cymoxanil + Mancozeb — লেবেল মাত্রা মেনে) ঘুরিয়ে-ফিরিয়ে স্প্রে করুন।"
        }
      },
      {
        type: "FUNGAL",
        name: { en: "Early Blight & Black Scurf", bn: "আগাম ধসা ও কালো ছাল (Black Scurf)" },
        pathogen: "Alternaria solani (Early Blight) & Rhizoctonia solani (Black Scurf)",
        symptoms: {
          en: "Early Blight forms dark brown concentric rings ('target-board' spots) on older lower leaves. Black Scurf creates hard black dirt-like crust (sclerotia) on tuber skin that does not wash off.",
          bn: "আগাম ধসায় নিচের বয়স্ক পাতায় গোল চাকতির মতো বাদামি দাগ ('Target-board') পড়ে। কালো ছালে আলুর গায়ে ধুলে না ওঠা কালো মাটির মতো আস্তরণ পড়ে।"
        },
        favourableConditions: {
          en: "Early Blight thrives in warm humid spells (25–30°C) and nutrient-stressed plants; Black Scurf spreads from infected seed tubers and cool wet soil.",
          bn: "আগাম ধসা উষ্ণ আর্দ্র আবহাওয়া ও পুষ্টিহীন গাছে বাড়ে; কালো ছাল আক্রান্ত বীজ ও ভেজা ঠান্ডা মাটি থেকে ছড়ায়।"
        },
        culturalBiological: {
          en: "3-year crop rotation with cereals; balanced NPK nutrition; treat seed tubers with Trichoderma / boric acid dip before planting.",
          bn: "দানাজাতীয় ফসলের সাথে ৩ বছরের শস্য পর্যায়, সুষম সার এবং রোপণের আগে বীজ শোধন।"
        },
        resistantVarieties: {
          en: "Kufri Sindhuri and Kufri Lalima show moderate tolerance to Early Blight (verify locally with KVK).",
          bn: "কুফরি সিন্দুরী ও কুফরি লালিমা আগাম ধসায় মাঝারি সহনশীল (KVK-তে যাচাই করুন)।"
        },
        chemical: {
          en: "Need-based CIBRC-approved spray (e.g., Mancozeb / Azoxystrobin per label & KVK advice) for Early Blight; pre-planting tuber dip for Black Scurf.",
          bn: "আগাম ধসায় প্রয়োজনে লেবেল ও KVK পরামর্শে অনুমোদিত ছত্রাকনাশক স্প্রে এবং কালো ছালে রোপণের আগে বীজ শোধন করুন।"
        }
      },
      {
        type: "BACTERIAL",
        name: { en: "Bacterial Wilt (Brown Rot) & Soft Rot", bn: "ব্যাকটেরিয়াজনিত ঢলে পড়া (Brown Rot) ও নরম পচা" },
        pathogen: "Ralstonia solanacearum & Pectobacterium carotovorum",
        symptoms: {
          en: "Sudden wilting of green plants without yellowing; cutting the lower stem and placing it in clear water releases milky white bacterial threads; cut tubers show a brown vascular ring with creamy ooze.",
          bn: "সবুজ গাছ হঠাৎ নেতিয়ে শুকিয়ে যায়; কাটা কাণ্ড পরিষ্কার জলে ডোবালে দুধের মতো সাদা সুতো বের হয় এবং আলু কাটলে ভেতরে বাদামি বলয় দেখা যায়।"
        },
        favourableConditions: {
          en: "Infected seed tubers, warm moist soil (25–35°C), waterlogging, and repeated solanaceous cropping (potato/tomato/brinjal).",
          bn: "আক্রান্ত বীজ আলু, উষ্ণ ভেজা মাটি, জলবদ্ধতা এবং একই জমিতে বারবার আলু/টমেটো/বেগুন চাষ।"
        },
        culturalBiological: {
          en: "STRICTLY use disease-free whole seed tubers from wilt-free hills/areas; rotate for 2–3 years with paddy, wheat, or maize; deep summer ploughing; uproot wilted plants immediately.",
          bn: "অবশ্যই রোগমুক্ত এলাকা থেকে প্রত্যয়িত গোটা বীজ আলু ব্যবহার করুন; ধান/গম/ভুট্টার সাথে ২–৩ বছর শস্য পর্যায় করুন; আক্রান্ত গাছ তৎক্ষণাৎ তুলে ধ্বংস করুন।"
        },
        resistantVarieties: {
          en: "No commercial Indian plain variety has complete immunity to Ralstonia wilt—clean seed and crop rotation are mandatory.",
          bn: "সমভূমির কোনো বাণিজ্যিক জাতে সম্পূর্ণ প্রতিরোধ নেই—রোগমুক্ত বীজ ও শস্য পর্যায় অপরিহার্য।"
        },
        chemical: {
          en: "No chemical cures standing wilted plants. Soil solarization and KVK-advised bleaching powder soil hygiene may be used in endemic plots—consult KVK before any soil chemical.",
          bn: "আক্রান্ত গাছে কোনো রাসায়নিক কাজ করে না। রোগপ্রবণ জমিতে গ্রীষ্মকালীন সৌর-শোধন (Solarization) ও KVK-র পরামর্শ নিন।"
        }
      },
      {
        type: "VIRAL",
        name: { en: "Potato Leaf Roll Virus (PLRV) & Mosaic (PVY/PVX)", bn: "পাতা মোড়ানো (PLRV) ও মোজাইক ভাইরাস রোগ" },
        pathogen: "Potato Leaf Roll Virus (PLRV) & Potato Virus Y (PVY)",
        symptoms: {
          en: "Upward leathery rolling of leaves (PLRV) or yellow-green mottling, crinkling, and stunted growth (PVY/PVX), causing severe tuber size reduction.",
          bn: "পাতা ওপরের দিকে শক্ত হয়ে মুড়ে যায় (PLRV) অথবা হলুদ-সবুজ ছোপ পড়ে গাছ কুঁকড়ে বেঁটে হয়ে যায় (PVY), ফলে আলু খুব ছোট হয়।"
        },
        favourableConditions: {
          en: "Planting degenerated uncertified seed tubers and unchecked aphid/whitefly vectors.",
          bn: "অপ্রত্যয়িত পুরনো বীজ বারবার ব্যবহার এবং জাব পোকা ও সাদা মাছির আক্রমণ।"
        },
        culturalBiological: {
          en: "Replace seed with certified foundation/breeder-sourced tubers every 3–4 years; rogue out virus-infected plants early; manage aphids and whiteflies.",
          bn: "প্রতি ৩–৪ বছর অন্তর প্রত্যয়িত নতুন বীজ পরিবর্তন করুন; আক্রান্ত গাছ শুরুতেই তুলে ফেলুন এবং জাব পোকা ও সাদা মাছি দমন করুন।"
        },
        resistantVarieties: {
          en: "Kufri Jyoti, Kufri Pukhraj, and Kufri Pushkar have slower degeneration / moderate tolerance when grown from certified seed.",
          bn: "প্রত্যয়িত বীজ ব্যবহার করলে কুফরি জ্যোতি ও কুফরি পোখরাজে ভাইরাসজনিত অবনতি তুলনামূলক কম হয়।"
        },
        chemical: {
          en: "No chemical cures virus inside plants. Control aphid/whitefly vectors strictly per threshold in seed plots.",
          bn: "ভাইরাসের সরাসরি কোনো ওষুধ নেই। বীজ আলুর জমিতে সময়মতো বাহক জাব পোকা ও সাদা মাছি নিয়ন্ত্রণ করুন।"
        }
      }
    ],
    varieties: [
      {
        name: "Kufri Himalini",
        crop: { en: "Potato", bn: "আলু" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Resistant to Late Blight (foliage & tuber) — ICAR-CPRI",
          bn: "নাবী ধসা (পাতা ও কন্দ) রোগ প্রতিরোধী — ICAR-CPRI"
        },
        characteristics: {
          en: "Medium maturity (90–100 days in plains), oval white-cream tubers, good storability.",
          bn: "মধ্যম মেয়াদি (সমভূমিতে ৯০–১০০ দিন), ডিম্বাকৃতি সাদা-ক্রিম রঙের আলু ও ভালো সংরক্ষণ ক্ষমতা।"
        },
        region: {
          en: "Hills and Late-Blight-prone plains of Eastern & Northern India (confirm local seed availability with KVK).",
          bn: "পাহাড়ি অঞ্চল ও পূর্ব-উত্তর ভারতের নাবী ধসা প্রবণ সমভূমি (বীজের প্রাপ্যতা KVK-তে যাচাই করুন)।"
        }
      },
      {
        name: "Kufri Girdhari",
        crop: { en: "Potato", bn: "আলু" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "High Resistance to Late Blight — ICAR-CPRI",
          bn: "নাবী ধসা রোগে উচ্চ প্রতিরোধী — ICAR-CPRI"
        },
        characteristics: {
          en: "White oval tubers with shallow eyes, strong field resistance to Phytophthora infestans.",
          bn: "সাদা ডিম্বাকৃতি আলু, অগভীর চোখ এবং নাবী ধসা রোগে শক্তিশালী মাঠ প্রতিরোধ ক্ষমতা।"
        },
        region: {
          en: "Indian hill regions and blight-prone areas (verify plains suitability with KVK).",
          bn: "ভারতের পাহাড়ি এলাকা ও ধসাপ্রবণ অঞ্চল (সমভূমিতে চাষের আগে KVK-র পরামর্শ নিন)।"
        }
      },
      {
        name: "Kufri Pukhraj",
        crop: { en: "Potato", bn: "আলু" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Moderately Resistant to Early Blight & Field Tolerant to Late Blight (escapes via early bulking)",
          bn: "আগাম ধসায় মাঝারি প্রতিরোধী ও দ্রুত বড় হওয়ায় নাবী ধসা আংশিক এড়াতে সক্ষম"
        },
        characteristics: {
          en: "Early maturing (70–90 days), very high yield, yellow-fleshed oval tubers.",
          bn: "আগাম জাত (৭০–৯০ দিন), অত্যন্ত উচ্চ ফলনশীল, হলদেটে শাঁসযুক্ত আলু।"
        },
        region: {
          en: "West Bengal, Bihar, UP, Punjab, Gujarat & Indo-Gangetic Plains.",
          bn: "পশ্চিমবঙ্গ, বিহার, উত্তরপ্রদেশ, পাঞ্জাব ও গাঙ্গেয় সমভূমি।"
        }
      },
      {
        name: "Kufri Jyoti",
        crop: { en: "Potato", bn: "আলু" },
        resistanceType: "TOLERANT",
        target: {
          en: "Wide Agro-Climatic Adaptability & Slow Viral Degeneration (Note: older Late Blight resistance has partially broken down—monitor blight actively)",
          bn: "বিস্তৃত আবহাওয়া সহনশীল ও ধীর ভাইরাস অবনতি (দ্রষ্টব্য: পুরনো নাবী ধসা প্রতিরোধ ক্ষমতা কমেছে, তাই সতর্ক নজরদারি জরুরি)"
        },
        characteristics: {
          en: "Most popular West Bengal table variety (90–100 days), large white oval tubers, low sugar.",
          bn: "পশ্চিমবঙ্গের সবচেয়ে জনপ্রিয় জাত (৯০–১০০ দিন), বড় সাদা আলু ও উৎকৃষ্ট স্বাদ।"
        },
        region: {
          en: "West Bengal, Himachal Pradesh, Karnataka & across Indian plains.",
          bn: "পশ্চিমবঙ্গসহ ভারতের বিস্তীর্ণ সমভূমি ও পাহাড়ি অঞ্চল।"
        }
      }
    ],
    harvest: {
      maturitySigns: {
        en: "Harvest 10–15 days after dehaulming (usually 80–100 DAP depending on variety) when tuber skin does not peel off easily on gentle thumb rubbing.",
        bn: "গাছ কাটার ১০–১৫ দিন পর (জাতভেদে ৮০–১০০ দিনে) বুড়ো আঙুল দিয়ে হালকা ঘষলে আলুর খোসা না উঠলে ফসল তুলুন।"
      },
      postHarvest: {
        en: "Harvest on dry sunny days without bruising tubers. Cure harvested potatoes in cool, well-ventilated shade heaps (covered with straw) for 10–12 days to heal minor bruises, then sort out cut/diseased tubers and move to cold storage (2–4°C for table/seed; 10–12°C for processing).",
        bn: "শুকনো রোদেলা দিনে আলু না কেটে সাবধানে তুলুন। ছায়ায় খড় ঢেকে ১০–১২ দিন কিউরিং (Curing) করে কাটা ও পচা আলু বাছাই করে বাদ দিন, তারপর হিমঘরে (২–৪° সে.) সংরক্ষণ করুন।"
      },
      expectedYield: {
        en: "25–35 t/ha under scientific irrigated management (approx. 3.3–4.6 tonnes/bigha); early harvest at 70 days yields ~18–22 t/ha.",
        bn: "বৈজ্ঞানিক সেচযুক্ত চাষে হেক্টর প্রতি ২৫–৩৫ টন (বিঘা প্রতি প্রায় ৩.৩–৪.৬ টন); ৭০ দিনে আগাম তুললে ১৮–২২ টন/হেক্টর।"
      },
      precautions: {
        en: "Never wash tubers before cold storage; never expose harvested tubers to direct sunlight (causes greening/solanine bitterness); discard blighted tubers away from fields.",
        bn: "হিমঘরে রাখার আগে আলু ধোবেন না; তোলা আলু কড়া রোদে ফেলে রাখবেন না (সবুজ হয়ে তেতো হয়) এবং পচা আলু জমির পাশে ফেলবেন না।"
      }
    }
  },

  // ==========================================================================
  // 4. MUSTARD / RAPESEED (Brassica juncea / Brassica rapa)
  // ==========================================================================
  mustard: {
    scientificName: "Brassica juncea (L.) Czern. / Brassica rapa (Yellow Sarson / Toria)",
    seasonTag: "RABI",
    seasonLabel: {
      en: "Rabi / Winter (October – February)",
      bn: "রবি / শীতকালীন মৌসুম (অক্টোবর – ফেব্রুয়ারি)"
    },
    soilPhLabel: {
      en: "6.0 – 7.5 (Well-drained light loam to alluvial loam)",
      bn: "৬.০ – ৭.৫ (সুনিষ্কাশিত হালকা দোআঁশ থেকে পলি দোআঁশ মাটি)"
    },
    sourceAuthority: {
      en: "ICAR-DRMR (Bharatpur), BCKV / UBKV & State Oilseed Mission Guidelines",
      bn: "ICAR-DRMR (ভরতপুর), BCKV / UBKV এবং তৈলবীজ উন্নয়ন নির্দেশিকা"
    },
    overview: {
      introduction: {
        en: "Rapeseed-Mustard is India's premier Rabi oilseed crop and a high-return short-duration winter crop across West Bengal (Yellow Sarson / Toria / Indian Mustard). Timely October sowing, Sulphur nutrition, and eco-friendly aphid management ensure high oil content and profit.",
        bn: "সরিষা ভারতের অন্যতম প্রধান রবি তৈলবীজ ফসল এবং পশ্চিমবঙ্গে (হলুদ সরিষা, রাই ও টোরিয়া) স্বল্পমেয়াদি লাভজনক শীতকালীন ফসল। অক্টোবরে সময়মতো বপন, সালফার (গন্ধক) প্রয়োগ ও পরিবেশবান্ধব জাব পোকা দমন তেলের পরিমাণ ও ফলন বাড়ায়।"
      },
      climateAndSoil: {
        en: "Cool, dry, clear winter weather (18–25°C) with low humidity is ideal; prolonged cloudy/foggy weather at flowering increases aphid and Alternaria blight attack. Light to medium well-drained alluvial loam (pH 6.0–7.5) is best; mustard does not tolerate waterlogging.",
        bn: "ঠান্ডা, শুষ্ক ও পরিষ্কার শীতকালীন আবহাওয়া (১৮–২৫° সে.) সরিষার জন্য আদর্শ; ফুল আসার সময় ঘন মেঘ ও কুয়াশায় জাব পোকা ও অল্টারনারিয়া ঝলসা বাড়ে। সুনিষ্কাশিত হালকা থেকে মাঝারি দোআঁশ মাটি উত্তম; সরিষা জলবদ্ধতা একদমই সহ্য করে না।"
      },
      recommendedVarieties: {
        en: "West Bengal & Eastern India verified varieties: B-9 (Binoy — Yellow Sarson, 85–90 days), Jhumka (NC-1), Benoy, Bhagirathi (RW-351), Seeta (B-85), Kalyan, and ICAR-DRMR Indian Mustard varieties like RH 749, Giriraj (DRMRIJ 31), Pusa Mustard 25/28/30.",
        bn: "পশ্চিমবঙ্গ ও পূর্ব ভারতের অনুমোদিত জাত: বি-৯ (বিনয় — হলুদ সরিষা, ৮৫–৯০ দিন), ঝুমকা (NC-1), ভাগীরথী (RW-351), সীতা (B-85) এবং ICAR-DRMR রাই সরিষা যেমন গিরিরাজ (DRMRIJ 31), RH 749, পুসা মাস্টার্ড ২৫/২৮/৩০।"
      },
      verificationNote: {
        en: "Note: Mustard flowers heavily attract honeybees—NEVER spray insecticides during morning/midday bee foraging hours; protect pollinators to increase pod set by 15–25%.",
        bn: "দ্রষ্টব্য: সরিষা ফুলে প্রচুর মৌমাছি আসে—মৌমাছির পরাগায়নে ফলন ১৫–২৫% বাড়ে। তাই সকাল বা দুপুরে ফুল ফোটা অবস্থায় কখনোই কীটনাশক স্প্রে করবেন না।"
      }
    },
    production: {
      landPreparation: {
        en: "Give 2–3 cross ploughings followed by planking to prepare a fine, firm, moist seedbed because mustard seeds are very small. Ensure good field drainage.",
        bn: "সরিষার বীজ খুব ছোট হওয়ায় ২–৩ বার আড়াআড়ি চাষ ও মই দিয়ে মাটি মিহি, ঝুরঝুরে ও রসযুক্ত করুন এবং জল নিকাশির ব্যবস্থা রাখুন।"
      },
      seedRateAndTreatment: {
        en: "4–5 kg/ha (approx. 550–700 g/bigha) for line sowing. Treat seeds before sowing with Trichoderma viride or CIBRC-approved fungicide (e.g., Metalaxyl / Carbendazim per label) to protect against seedling damping-off, White Rust, and Alternaria.",
        bn: "সারিতে বপনে ৪–৫ কেজি/হেক্টর (প্রায় ৫৫০–৭০০ গ্রাম/বিঘা)। চারা পচা, সাদা মরিচা ও ঝলসা প্রতিরোধে বপনের আগে Trichoderma viride অথবা লেবেল অনুযায়ী অনুমোদিত ছত্রাকনাশক দিয়ে বীজ শোধন করুন।"
      },
      sowingTime: {
        en: "Optimum sowing window: 15th October – 10th November (early/timely sowing is the #1 non-chemical defence against Mustard Aphid!). Late sowing beyond late November suffers heavy aphid pressure.",
        bn: "উপযুক্ত বপন সময়: ১৫ অক্টোবর – ১০ নভেম্বর। অক্টোবরে সময়মতো বপন করলে জাব পোকার আক্রমণ অনেকটাই প্রাকৃতিকভাবে এড়ানো যায়; নভেম্বরের শেষে বুনলে জাব পোকার প্রকোপ বেড়ে যায়।"
      },
      spacingAndPlanting: {
        en: "Line sowing at 30 cm row-to-row × 10 cm plant-to-plant (2–3 cm shallow depth; mix seed with fine dry sand for uniform distribution if hand-drilling). For larger Indian mustard (Rai), 45 cm × 15 cm is also used.",
        bn: "সারিতে বপন: সারি থেকে সারি ৩০ সেমি × গাছ থেকে গাছ ১০ সেমি (রাই সরিষায় ৪৫ সেমি × ১৫ সেমি) এবং ২–৩ সেমি অগভীরে বুনুন।"
      },
      weedManagement: {
        en: "Critical weed-free period is 15–35 DAS. Perform 1–2 hand weedings/hoeings at 15–20 DAS (along with thinning) and 35 DAS. In Orobanche (broomrape)-infested areas, avoid continuous mustard monoculture and uproot Orobanche shoots before seed set.",
        bn: "বপনের ১৫–৩৫ দিন জমি আগাছামুক্ত রাখা জরুরি। ১৫–২০ দিনে চারা পাতলা করার সাথে নিড়ানি এবং ৩৫ দিনে দ্বিতীয় নিড়ানি দিন। পরজীবী আগাছা (Orobanche) দেখা দিলে ফুল আসার আগেই তুলে ধ্বংস করুন।"
      },
      interculturalOperations: {
        en: "Thinning at 15–20 DAS to maintain 10–15 cm spacing between plants is essential—overcrowded mustard produces weak stems, fewer branches, and invites White Rust & Sclerotinia rot.",
        bn: "বপনের ১৫–২০ দিনে অতিরিক্ত চারা তুলে গাছ থেকে গাছ ১০–১৫ সেমি দূরত্ব বজায় রাখা (Thinning) অত্যন্ত জরুরি—ঘন গাছ হলে ডালপালা কমে যায় ও রোগ বাড়ে।"
      },
      growthStages: [
        {
          stage: { en: "Emergence & Thinning (0–20 DAS)", bn: "অঙ্কুরোদগম ও চারা পাতলাকরণ (০–২০ দিন)" },
          care: {
            en: "Check for Sawfly larvae and Painted Bug on seedlings; thin to proper spacing and weed.",
            bn: "চারায় করাত মাছি (Sawfly) ও চিতি পোকার নজরদারি চালান; চারা পাতলা ও নিড়ানি করুন।"
          }
        },
        {
          stage: { en: "Pre-Flowering & Branching (25–40 DAS)", bn: "ডালপালা ও কুঁড়ি পর্যায় (২৫–৪০ দিন)" },
          care: {
            en: "Give 1st critical irrigation + Nitrogen top-dressing; install yellow sticky traps (15/ha) for early aphid detection.",
            bn: "প্রথম জরুরি সেচ ও নাইট্রোজেন চাপান সার দিন; জাব পোকার আগাম নজরদারিতে হলুদ আঠালো ফাঁদ বসান।"
          }
        },
        {
          stage: { en: "Flowering & Siliqua (Pod) Formation (45–75 DAS)", bn: "ফুল ও শুঁটি গঠন পর্যায় (৪৫–৭৫ দিন)" },
          care: {
            en: "Give 2nd irrigation at pod formation; protect honeybees; scout top twigs for aphids and leaves/pods for Alternaria spots.",
            bn: "শুঁটি গঠনের সময় দ্বিতীয় সেচ দিন; মৌমাছি রক্ষা করুন; ডগায় জাব পোকা ও পাতায় ঝলসার দাগ পরীক্ষা করুন।"
          }
        },
        {
          stage: { en: "Pod Ripening (80–115 DAS)", bn: "শুঁটি পাকা পর্যায় (৮০–১১৫ দিন)" },
          care: {
            en: "Withhold irrigation; harvest promptly when 75% of siliquae turn yellow to avoid shattering loss.",
            bn: "সেচ বন্ধ করুন এবং ৭৫% শুঁটি হলুদ হলেই ফসল কাটুন যাতে দানা ঝরে না পড়ে।"
          }
        }
      ]
    },
    irrigation: {
      summary: {
        en: "Mustard has a low water requirement and thrives on 2 light irrigations (or 1 irrigation in moisture-retentive alluvial soils with winter rain).",
        bn: "সরিষার জলের চাহিদা কম—মাত্র ২টি হালকা সেচেই (অথবা রসযুক্ত পলি মাটিতে ১টি সেচে) ভালো ফলন পাওয়া যায়।"
      },
      criticalStages: [
        {
          stage: { en: "1. Pre-Flowering / Branching (25–35 DAS)", bn: "১. ফুল আসার আগে / ডালপালা পর্যায় (২৫–৩৫ দিন)" },
          requirement: {
            en: "CRITICAL: Boosts primary/secondary branching and total flower clusters.",
            bn: "অত্যন্ত জরুরি: শাখা-প্রশাখা ও ফুলের সংখ্যা বাড়াতে অপরিহার্য।"
          }
        },
        {
          stage: { en: "2. Siliqua (Pod) Development (55–65 DAS)", bn: "২. শুঁটি গঠন ও দানা পুষ্ট হওয়া (৫৫–৬৫ দিন)" },
          requirement: {
            en: "CRITICAL: Increases seed size, number of seeds/pod, and oil percentage.",
            bn: "অত্যন্ত জরুরি: দানার আকার, সংখ্যা ও তেলের শতাংশ বৃদ্ধি করে।"
          }
        }
      ],
      drainageAndTips: {
        en: "Give ONLY light irrigation; standing water causes root suffocation, yellowing, and stem rot. If only 1 irrigation is possible, apply at 30–35 DAS (pre-flowering).",
        bn: "সর্বদা হালকা সেচ দিন; জল জমলে শিকড় পচে গাছ হলুদ হয়ে যায়। একটি মাত্র সেচ সম্ভব হলে ৩০–৩৫ দিনে (ফুল আসার আগে) দিন।"
      }
    },
    nutrients: {
      generalRecommendation: {
        en: "ICAR irrigated reference: 80:40:40 kg N:P2O5:K2O per hectare (for short-duration Yellow Sarson / Toria often 60:30:30 to 80:40:40 depending on Soil Health Card) + 20–40 kg Sulphur/ha.",
        bn: "সেচযুক্ত সরিষার সাধারণ সুপারিশ: হেক্টর প্রতি ৮০:৪০:৪০ কেজি N:P2O5:K2O (হলুদ সরিষায় মাটির পরীক্ষা অনুযায়ী ৬০:৩০:৩০ থেকে ৮০:৪০:৪০) এবং ২০–৪০ কেজি সালফার (গন্ধক)।"
      },
      organicManure: {
        en: "Apply 5–8 t/ha well-decomposed FYM/compost during field preparation.",
        bn: "জমি তৈরির সময় হেক্টর প্রতি ৫–৮ টন পচা গোবর বা কম্পোস্ট প্রয়োগ করুন।"
      },
      splitSchedule: [
        {
          timing: { en: "Basal (At sowing)", bn: "মূল সার (বপনের সময়)" },
          dose: {
            en: "50% Nitrogen + 100% Phosphorus (prefer Single Super Phosphate — SSP — as it naturally supplies Sulphur!) + 100% Potash + Sulphur/Gypsum",
            bn: "৫০% নাইট্রোজেন + ১০০% ফসফরাস (SSP ব্যবহার করলে প্রাকৃতিকভাবে সালফারও পাওয়া যায়!) + ১০০% পটাশ + গন্ধক/জিপসাম"
          }
        },
        {
          timing: { en: "Top Dressing (After 1st irrigation, 25–35 DAS)", bn: "চাপান সার (প্রথম সেচের পর, ২৫–৩৫ দিন)" },
          dose: {
            en: "Remaining 50% Nitrogen applied evenly when soil moisture is optimal",
            bn: "অবশিষ্ট ৫০% নাইট্রোজেন মাটিতে জো এলে সমানভাবে প্রয়োগ করুন"
          }
        }
      ],
      micronutrients: {
        en: "Sulphur (20–40 kg S/ha via SSP, Gypsum, or Bentonite Sulphur) is essential for higher oil percentage and pungency. Apply Boron (1 kg B/ha) in Boron-deficient soils (North Bengal/Terai) per Soil Health Card to prevent empty pods.",
        bn: "তেলের পরিমাণ বাড়াতে সালফার (SSP বা জিপসাম থেকে ২০–৪০ কেজি/হেক্টর) অত্যন্ত কার্যকর। উত্তরবঙ্গের বোরন-স্বল্প মাটিতে সয়েল হেলথ কার্ড অনুযায়ী বোরন প্রয়োগ করলে শুঁটি চিটা হওয়া কমে।"
      }
    },
    pests: [
      {
        name: { en: "Mustard Aphid", bn: "সরিষার জাব পোকা" },
        scientificName: "Lipaphis erysimi",
        symptoms: {
          en: "Dense colonies of pale-green aphids cover flower buds, tender shoots, and pods, sucking sap so flowers drop, pods shrivel, and black sooty mould grows on sticky honeydew.",
          bn: "হালকা সবুজ জাব পোকা কুঁড়ি, কচি ডগা ও শুঁটি সম্পূর্ণ ঢেকে রস শোষণ করে, ফলে ফুল ঝরে যায়, শুঁটি চুপসে যায় এবং কালো ছত্রাক জমে।"
        },
        lifeCycle: {
          en: "Explodes rapidly during cool cloudy/foggy weather (Jan–Feb), especially on late-sown crops.",
          bn: "জানুয়ারি–ফেব্রুয়ারির মেঘলা ও কুয়াশাচ্ছন্ন আবহাওয়ায় এবং নাবী বোনা সরিষায় ভয়াবহভাবে বাড়ে।"
        },
        culturalMechanical: {
          en: "Sow timely (Oct 15–Nov 10) to escape peak aphid attack; clip and destroy initial infested top twigs mechanically; avoid excess Nitrogen.",
          bn: "অক্টোবর–নভেম্বরের শুরুতে বপন করে আক্রমণ এড়ান; শুরুতেই আক্রান্ত কচি ডগা হাত দিয়ে ভেঙে নষ্ট করুন; অতিরিক্ত ইউরিয়া দেবেন না।"
        },
        biological: {
          en: "Conserve Ladybird beetles (Coccinella septempunctata), Syrphid fly maggots, and Chrysoperla; spray Neem Seed Kernel Extract (NSKE 5%) or Azadirachtin on early build-up.",
          bn: "লেডিবার্ড বিটল ও সিরফিড মাছি সংরক্ষণ করুন; প্রাথমিক অবস্থায় ৫% নিমবীজ নির্যাস বা Azadirachtin স্প্রে করুন।"
        },
        monitoring: {
          en: "Install yellow sticky traps (15–20/ha). ETL: 20–25 aphids per 10 cm central shoot on 10–30% of plants.",
          bn: "হলুদ আঠালো ফাঁদ বসান। ETL: ১০–৩০% গাছে প্রধান ডগার ১০ সেমি অংশে ২০–২৫টি জাব পোকা।"
        },
        chemical: {
          en: "ONLY if ETL is crossed and predators are low: spray CIBRC-approved bee-safer systemic insecticide (e.g., Imidacloprid / Thiamethoxam / Dimethoate per DRMR/KVK label advisory) STRICTLY in late afternoon (after 4 PM) when honeybees have returned to hives.",
          bn: "শুধুমাত্র ETL অতিক্রম করলে এবং বন্ধু পোকা কম থাকলে KVK/DRMR নির্দেশিকা মেনে অনুমোদিত কীটনাশক অবশ্যই বিকেল ৪টার পর (মৌমাছি চলে গেলে) স্প্রে করুন।"
        }
      },
      {
        name: { en: "Mustard Sawfly", bn: "সরিষার করাত মাছি" },
        scientificName: "Athalia lugens proxima",
        symptoms: {
          en: "Dark greenish-black caterpillar-like larvae chew numerous round holes in young leaves of 2–4 week old seedlings, sometimes skeletonizing entire tender plants.",
          bn: "কালচে-সবুজ শূককীট ২–৪ সপ্তাহ বয়সী কচি চারার পাতায় অসংখ্য গোল ছিদ্র করে এবং তীব্র আক্রমণে পুরো পাতা খেয়ে ফেলে।"
        },
        lifeCycle: {
          en: "Active mainly during October–November seedling stage; larvae drop and feign death when touched.",
          bn: "অক্টোবর–নভেম্বরে চারা অবস্থায় সক্রিয় থাকে; ছুঁলে নিচে পড়ে মরার ভান করে।"
        },
        culturalMechanical: {
          en: "Summer ploughing destroys soil pupae; light irrigation drowns larvae; hand-pick larvae in early morning in small plots.",
          bn: "গ্রীষ্মে গভীর চাষ দিন; হালকা সেচ দিলে শূককীট জলে ডুবে মারা যায়; ছোট জমিতে সকালে হাত দিয়ে পোকা বাছুন।"
        },
        biological: {
          en: "Spray Neem oil (Azadirachtin) or Bitter gourd/NSKE extract at early larval stage.",
          bn: "প্রাথমিক অবস্থায় নিম তেল (Azadirachtin) বা ৫% নিমবীজ নির্যাস স্প্রে করুন।"
        },
        monitoring: {
          en: "Inspect seedlings at 10–25 DAS; ETL: 2 larvae per plant.",
          bn: "বপনের ১০–২৫ দিনে চারা পর্যবেক্ষণ করুন; ETL: প্রতি গাছে ২টি শূককীট।"
        },
        chemical: {
          en: "Need-based spray with CIBRC-approved contact insecticide per KVK advisory only if severe defoliation threatens seedling stand.",
          bn: "চারা বাঁচাতে ক্ষতির সীমা অতিক্রম করলে KVK পরামর্শমতো অনুমোদিত স্পর্শ কীটনাশক স্প্রে করুন।"
        }
      },
      {
        name: { en: "Painted Bug", bn: "চিতি পোকা (Painted Bug)" },
        scientificName: "Bagrada hilaris",
        symptoms: {
          en: "Black-and-orange patterned bugs suck sap from young seedlings (causing wilting/drying) and again from ripening pods and harvested bundles on threshing floors.",
          bn: "কালো ও কমলা ছোপযুক্ত পোকা চারা অবস্থায় ও পাকা শুঁটি থেকে রস শোষণ করে, ফলে চারা শুকিয়ে যায় ও তেলের পরিমাণ কমে।"
        },
        lifeCycle: {
          en: "Active in warm dry weather during early October and again at harvest (Feb–March).",
          bn: "অক্টোবরের গরম-শুষ্ক আবহাওয়ায় এবং ফসল কাটার সময় (ফেব্রুয়ারি–মার্চ) বেশি সক্রিয় হয়।"
        },
        culturalMechanical: {
          en: "Give timely first irrigation (moist soil reduces bug population); thresh harvested bundles quickly instead of leaving heaps on field edges.",
          bn: "সময়মতো প্রথম সেচ দিন এবং কাটা সরিষার আঁটি মাঠে ফেলে না রেখে দ্রুত মাড়াই করুন।"
        },
        biological: {
          en: "Conserve egg parasitoids and spray Neem oil at early seedling stage.",
          bn: "ডিম পরজীবী সংরক্ষণ করুন এবং চারা অবস্থায় নিম তেল স্প্রে করুন।"
        },
        monitoring: {
          en: "Check seedling rows at 7–20 DAS and drying heaps at harvest.",
          bn: "বপনের ৭–২০ দিনে চারা ও কাটার পর আঁটি পরীক্ষা করুন।"
        },
        chemical: {
          en: "Only on severe seedling infestation, apply KVK-recommended CIBRC-approved spray; never spray on harvested threshing-floor bundles.",
          bn: "চারা অবস্থায় তীব্র আক্রমণ হলে KVK অনুমোদিত ওষুধ স্প্রে করুন; কাটা ফসলের গাদায় কখনোই রাসায়নিক স্প্রে করবেন না।"
        }
      }
    ],
    diseases: [
      {
        type: "FUNGAL",
        name: { en: "Alternaria Blight", bn: "অল্টারনারিয়া পাতা ও শুঁটি ঝলসা" },
        pathogen: "Alternaria brassicae / Alternaria brassicicola",
        symptoms: {
          en: "Dark brown to black concentric target-board spots appear first on lower leaves, later spreading to stems and pods (siliquae), causing premature pod splitting and shrivelled discoloured seeds.",
          bn: "প্রথমে নিচের পাতায় গোল চাকতির মতো গাঢ় বাদামি-কালো দাগ পড়ে এবং পরে কাণ্ড ও শুঁটিতে ছড়িয়ে পড়ে, ফলে শুঁটি অকালে ফেটে যায় ও দানা কালো-চুপসানো হয়।"
        },
        favourableConditions: {
          en: "Warm humid weather (18–25°C), high humidity (>70%), cloudy days, and winter showers.",
          bn: "আর্দ্র আবহাওয়া (১৮–২৫° সে., >৭০% আর্দ্রতা), মেঘলা দিন ও শীতের বৃষ্টি।"
        },
        culturalBiological: {
          en: "Timely October sowing, proper spacing/thinning for air flow, destroy infected crop debris, and treat seed with Trichoderma viride.",
          bn: "অক্টোবরে সময়মতো বপন, চারা পাতলা করে বাতাস চলাচল নিশ্চিত করা, আক্রান্ত অবশিষ্টাংশ ধ্বংস ও Trichoderma দিয়ে বীজ শোধন।"
        },
        resistantVarieties: {
          en: "Complete immunity is unavailable in Indian mustard; moderate field tolerance exists in selected ICAR-DRMR lines (verify locally with KVK).",
          bn: "সম্পূর্ণ প্রতিরোধী জাত সীমিত; স্থানীয় KVK থেকে মাঝারি সহনশীল জাতের তথ্য নিন।"
        },
        chemical: {
          en: "At initial lower-leaf spotting, apply CIBRC-approved fungicide (e.g., Mancozeb or Iprodione per DRMR/KVK label advisory) during late afternoon to protect honeybees.",
          bn: "নিচের পাতায় প্রথম দাগ দেখা দিলে মৌমাছি রক্ষায় বিকেলে DRMR/KVK ও লেবেল মেনে অনুমোদিত ছত্রাকনাশক (যেমন Mancozeb) স্প্রে করুন।"
        }
      },
      {
        type: "FUNGAL",
        name: { en: "White Rust & Downy Mildew", bn: "সাদা মরিচা ও ডাউনি মিলডিউ" },
        pathogen: "Albugo candida (White Rust) & Hyaloperonospora parasitica (Downy Mildew)",
        symptoms: {
          en: "Shiny white raised chalky pustules on leaf undersides (White Rust); combined infection at flowering causes twisted swollen 'Staghead' deformities of floral shoots with zero seed set.",
          bn: "পাতার নিচে চকের মতো সাদা ফোস্কা পড়ে (সাদা মরিচা); ফুলের ডগায় সংক্রমণ হলে ডগা বেঁকে ফুলে যায় ('হরিণের শিং' বা Staghead) এবং কোনো শুঁটি ধরে না।"
        },
        favourableConditions: {
          en: "Cool moist weather (12–18°C), heavy morning dew, dense planting, and late sowing.",
          bn: "ঠান্ডা ও ভেজা আবহাওয়া (১২–১৮° সে.), ভারী শিশির, ঘন বপন ও দেরিতে বপন।"
        },
        culturalBiological: {
          en: "Timely sowing, clean seed, remove and burn staghead deformities before spores drop into soil, and rotate crops.",
          bn: "সময়মতো বপন, শস্য পর্যায় এবং ফোলা বিকৃত ডগা (Staghead) মাটিতে পড়ার আগেই তুলে পুড়িয়ে ফেলুন।"
        },
        resistantVarieties: {
          en: "Giriraj (DRMRIJ 31), RH 749, NRCHB 101, and Pusa Mustard 28/30 show good field tolerance/resistance to White Rust (ICAR-DRMR).",
          bn: "গিরিরাজ (DRMRIJ 31), RH 749 ও পুসা মাস্টার্ড ২৮/৩০ সাদা মরিচায় ভালো প্রতিরোধ/সহনশীলতা দেখায় (ICAR-DRMR)।"
        },
        chemical: {
          en: "Seed treatment before sowing and need-based CIBRC-approved spray (e.g., Metalaxyl + Mancozeb per label & KVK advice) on early foliage pustules.",
          bn: "বপনের আগে বীজ শোধন এবং প্রাথমিক লক্ষণে লেবেল ও KVK পরামর্শে অনুমোদিত ছত্রাকনাশক স্প্রে করুন।"
        }
      },
      {
        type: "BACTERIAL",
        name: { en: "Black Rot / Bacterial Leaf Spot (Minor / Regional)", bn: "কালো পচা / ব্যাকটেরিয়াজনিত দাগ (গৌণ — যাচাইযোগ্য)" },
        pathogen: "Xanthomonas campestris pv. campestris",
        symptoms: {
          en: "V-shaped yellow lesions along leaf margins with blackened veins; generally minor in dry winter mustard unless warm wet spells occur.",
          bn: "পাতার কিনারা বরাবর V-আকৃতির হলুদ দাগ ও কালো শিরা দেখা যায়; শুষ্ক শীতের সরিষায় সাধারণত এর প্রকোপ কম।"
        },
        favourableConditions: {
          en: "Warm humid weather, rain splash, and infected seed.",
          bn: "উষ্ণ আর্দ্র আবহাওয়া ও আক্রান্ত বীজ।"
        },
        culturalBiological: {
          en: "Use certified clean seed, ensure drainage, and practice 2–3 year rotation away from crucifers (cabbage/cauliflower/mustard).",
          bn: "রোগমুক্ত প্রত্যয়িত বীজ ব্যবহার করুন এবং বাঁধাকপি/ফুলকপি/সরিষা জাতীয় ফসলের সাথে শস্য পর্যায় মেনে চলুন।"
        },
        resistantVarieties: {
          en: "No separate bacterial-resistant mustard variety is specifically recommended for routine plains cultivation; confirm diagnosis with KVK.",
          bn: "পৃথক ব্যাকটেরিয়া-প্রতিরোধী সরিষার জাতের সাধারণ সুপারিশ নেই; লক্ষণ দেখলে KVK-তে যাচাই করুন।"
        },
        chemical: {
          en: "Routine chemical spraying is not recommended; consult KVK plant clinic for confirmed bacterial diagnosis.",
          bn: "সাধারণ রাসায়নিক স্প্রে সুপারিশ করা হয় না; নিশ্চিত রোগ নির্ণয়ের জন্য KVK-র পরামর্শ নিন।"
        }
      },
      {
        type: "VIRAL",
        name: { en: "Turnip Mosaic / Viral Mottling (Sporadic)", bn: "মোজাইক ভাইরাস (বিক্ষিপ্ত — যাচাইযোগ্য)" },
        pathogen: "Turnip Mosaic Virus (TuMV — aphid-transmitted, sporadic)",
        symptoms: {
          en: "Occasional yellow-green mosaic mottling, leaf distortion, and stunted pods; generally sporadic compared to fungal and aphid losses.",
          bn: "মাঝেমধ্যে পাতায় হলুদ-সবুজ ছোপ ও গাছ বেঁটে হওয়া দেখা যায়; ছত্রাক ও জাব পোকার তুলনায় এর ক্ষতি সাধারণত বিক্ষিপ্ত।"
        },
        favourableConditions: {
          en: "High aphid vector density and cruciferous weed hosts.",
          bn: "জাব পোকার আধিক্য ও আশেপাশের সরিষাজাতীয় আগাছা।"
        },
        culturalBiological: {
          en: "Rogue out mosaic-affected plants early, control weeds, and follow timely sowing + aphid IPM.",
          bn: "আক্রান্ত গাছ শুরুতেই তুলে ফেলুন, আগাছা পরিষ্কার রাখুন এবং জাব পোকার IPM অনুসরণ করুন।"
        },
        resistantVarieties: {
          en: "Specific viral-resistant mustard cultivar claims require local KVK verification.",
          bn: "ভাইরাস-প্রতিরোধী নির্দিষ্ট জাতের জন্য স্থানীয় KVK-র সাথে যাচাই করুন।"
        },
        chemical: {
          en: "No direct antiviral chemical; manage aphid vectors only if ETL is crossed.",
          bn: "ভাইরাসের সরাসরি ওষুধ নেই; প্রয়োজনে কেবল জাব পোকা দমন করুন।"
        }
      }
    ],
    varieties: [
      {
        name: "Giriraj (DRMRIJ 31)",
        crop: { en: "Mustard (Indian Mustard)", bn: "সরিষা (রাই)" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Resistant / Tolerant to White Rust & Alternaria Blight (field level) — ICAR-DRMR",
          bn: "সাদা মরিচা ও অল্টারনারিয়া ঝলসায় প্রতিরোধী/সহনশীল — ICAR-DRMR"
        },
        characteristics: {
          en: "Bold seeds, high oil content (~41%), strong stem, high yield potential (135–145 days).",
          bn: "বড় দানা, উচ্চ তেলের পরিমাণ (~৪১%), শক্ত কাণ্ড ও উচ্চ ফলনশীল (১৩৫–১৪৫ দিন)।"
        },
        region: {
          en: "Irrigated timely-sown plains of Northern & Eastern India (verify duration fit for WB cropping window with KVK).",
          bn: "উত্তর ও পূর্ব ভারতের সেচযুক্ত সময়মতো বোনা জমি (পশ্চিমবঙ্গে মৌসুম অনুযায়ী মেয়াদ KVK-তে যাচাই করুন)।"
        }
      },
      {
        name: "B-9 (Binoy — Yellow Sarson)",
        crop: { en: "Mustard (Yellow Sarson)", bn: "হলুদ সরিষা" },
        resistanceType: "TOLERANT",
        target: {
          en: "Escapes Late-Season Aphids via Early Maturity (85–90 days); High Adaptability",
          bn: "স্বল্পমেয়াদি (৮৫–৯০ দিন) হওয়ায় শেষের জাব পোকা এড়াতে সক্ষম ও পশ্চিমবঙ্গে অত্যন্ত অভিযোজিত"
        },
        characteristics: {
          en: "Most trusted West Bengal Yellow Sarson variety; golden yellow seed, 42–44% oil content, fits easily between Aman and Boro paddy.",
          bn: "পশ্চিমবঙ্গের সবচেয়ে জনপ্রিয় হলুদ সরিষা; ৪২–৪৪% তেল, আমন ও বোরো ধানের মাঝে সহজেই চাষ করা যায়।"
        },
        region: {
          en: "West Bengal, Assam, Bihar & Odisha.",
          bn: "পশ্চিমবঙ্গ, আসাম, বিহার ও ওড়িশা।"
        }
      },
      {
        name: "RH 749",
        crop: { en: "Mustard (Indian Mustard)", bn: "সরিষা (রাই)" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Moderately Resistant to White Rust & Stem Rot (field tolerance)",
          bn: "সাদা মরিচা ও কাণ্ড পচা রোগে মাঝারি প্রতিরোধী/সহনশীল"
        },
        characteristics: {
          en: "Long siliquae with bold seeds (~40% oil), high yield under timely irrigated sowing.",
          bn: "লম্বা শুঁটি ও বড় দানা (~৪০% তেল), সময়মতো সেচযুক্ত চাষে উচ্চ ফলন।"
        },
        region: {
          en: "Irrigated North-Western & North-Eastern Plains (confirm local suitability with KVK).",
          bn: "সেচযুক্ত উত্তর-পশ্চিম ও উত্তর-পূর্ব সমভূমি (স্থানীয় উপযোগিতা KVK-তে যাচাই করুন)।"
        }
      },
      {
        name: "Pusa Mustard 30 (PM 30)",
        crop: { en: "Mustard (Indian Mustard)", bn: "সরিষা (রাই)" },
        resistanceType: "TOLERANT",
        target: {
          en: "Low Erucic Acid (<2%, Heart-Healthy Quality) + Field Tolerance to White Rust",
          bn: "কম ইরুসিক অ্যাসিড (<২%, স্বাস্থ্যকর তেল) ও সাদা মরিচায় মাঠ-সহনশীল"
        },
        characteristics: {
          en: "ICAR-IARI quality oilseed variety (~135 days), ~38% oil with superior edible oil profile.",
          bn: "ICAR-IARI উদ্ভাবিত উন্নত ভোজ্যতেলের জাত (~১৩৫ দিন), হৃদযন্ত্রের জন্য তুলনামূলক নিরাপদ তেল।"
        },
        region: {
          en: "UP, Uttarakhand, Bihar, West Bengal & Eastern Plains.",
          bn: "উত্তরপ্রদেশ, বিহার, পশ্চিমবঙ্গ ও পূর্ব ভারতের সমভূমি।"
        }
      }
    ],
    harvest: {
      maturitySigns: {
        en: "Harvest early in the morning (when light dew keeps pods flexible) as soon as 75–80% of siliquae turn golden-yellow and seeds inside rattle cleanly.",
        bn: "৭৫–৮০% শুঁটি সোনালি-হলুদ হয়ে গেলে এবং ঝাঁকালে ভেতরের দানা শব্দ করলে ভোরবেলা (হালকা শিশির থাকতে) ফসল কাটুন যাতে শুঁটি ফেটে দানা না ঝরে।"
      },
      postHarvest: {
        en: "Stack bundles for 4–5 days on a clean tarpaulin/floor for uniform sun drying, thresh cleanly, winnow, and dry seeds to 7–8% moisture before storing in clean moisture-proof bags.",
        bn: "পরিষ্কার ত্রিপল বা খামারে ৪–৫ দিন শুকিয়ে মাড়াই ও ঝাড়াই করুন এবং সংরক্ষণের আগে দানার আর্দ্রতা ৭–৮%-এ নামিয়ে শুকনো বস্তায় সংরক্ষণ করুন।"
      },
      expectedYield: {
        en: "Yellow Sarson / Toria (short duration): 1.0–1.5 t/ha; Irrigated Indian Mustard (Rai): 1.6–2.2 t/ha under good management.",
        bn: "স্বল্পমেয়াদি হলুদ সরিষায় ১.০–১.৫ টন/হেক্টর এবং সেচযুক্ত রাই সরিষায় ১.৬–২.২ টন/হেক্টর।"
      },
      precautions: {
        en: "Never delay harvesting past 80% yellow pods (severe shattering loss). Protect honeybees during flowering by avoiding daytime insecticide sprays.",
        bn: "৮০% শুঁটি পাকার পর কাটতে দেরি করবেন না (দানা ঝরে ব্যাপক ক্ষতি হয়)। ফুল ফোটার সময় দিনে কখনোই কীটনাশক স্প্রে করবেন না।"
      }
    }
  },

  // ==========================================================================
  // 5. TOMATO (Solanum lycopersicum)
  // ==========================================================================
  tomato: {
    scientificName: "Solanum lycopersicum L.",
    seasonTag: "ALL",
    seasonLabel: {
      en: "Rabi (Main: Oct–Mar), Kharif (Jun–Oct) & Mild Summer",
      bn: "রবি (মূল: অক্টোবর–মার্চ), খরিফ (জুন–অক্টোবর) ও হালকা গ্রীষ্ম"
    },
    soilPhLabel: {
      en: "6.0 – 7.0 (Well-drained fertile sandy loam to clay loam)",
      bn: "৬.০ – ৭.০ (সুনিষ্কাশিত উর্বর বেলে দোআঁশ থেকে দোআঁশ মাটি)"
    },
    sourceAuthority: {
      en: "ICAR-IIHR (Bengaluru), IIVR (Varanasi) & BCKV Horticulture Guidelines",
      bn: "ICAR-IIHR (বেঙ্গালুরু), IIVR (বারাণসী) এবং BCKV উদ্যানপালন নির্দেশিকা"
    },
    overview: {
      introduction: {
        en: "Tomato is one of India's most widely grown high-value vegetables. Using insect-proof nursery nets, raised-bed drainage, triple-disease-resistant ICAR-IIHR hybrids (e.g., Arka Rakshak / Arka Samrat), and marigold trap cropping dramatically cuts pesticide costs and boosts marketable fruit yield.",
        bn: "টমেটো ভারতের অন্যতম জনপ্রিয় ও উচ্চমূল্যের সবজি। পোকা-প্রতিরোধী নেটে বীজতলা, উঁচু বেডে চাষ, রোগ-প্রতিরোধী ICAR-IIHR হাইব্রিড (যেমন অর্ক রক্ষক / অর্ক সম্রাট) এবং গাঁদা ফুলের ফাঁদ ফসল চাষ করলে কীটনাশকের খরচ কমে এবং বাজারযোগ্য ফলন অনেক বাড়ে।"
      },
      climateAndSoil: {
        en: "Optimal temperature for fruit set and lycopene red colour is 20–28°C (night temperatures below 13°C or day temperatures above 35°C cause flower drop and poor fruit set). Rich, well-drained loam soils (pH 6.0–7.0) with high organic matter are ideal.",
        bn: "ফল ধরা ও লাল রঙ (Lycopene) হওয়ার জন্য ২০–২৮° সে. তাপমাত্রা আদর্শ (রাতে ১৩° সে.-এর নিচে বা দিনে ৩৫° সে.-এর ওপরে ফুল ঝরে পড়ে)। জৈব পদার্থ সমৃদ্ধ সুনিষ্কাশিত দোআঁশ মাটি (pH ৬.০–৭.০) সবচেয়ে ভালো।"
      },
      recommendedVarieties: {
        en: "ICAR-IIHR & IIVR verified varieties/hybrids: Arka Rakshak (F1), Arka Samrat (F1), Arka Vikas, Pusa Ruby, Kashi Vishesh, Kashi Aman, and Pusa Rohini. Always procure fresh certified seed from trusted ICAR/State/reputed nurseries.",
        bn: "ICAR-IIHR ও IIVR অনুমোদিত জাত/হাইব্রিড: অর্ক রক্ষক (F1), অর্ক সম্রাট (F1), অর্ক বিকাশ, পুসা রুবি, কাশী বিশেষ, কাশী আমন এবং পুসা রোহিণী। সর্বদা বিশ্বস্ত উৎস থেকে প্রত্যয়িত বীজ সংগ্রহ করুন।"
      },
      verificationNote: {
        en: "Note: Because tomato is harvested frequently (every 3–4 days), strictly respect Pre-Harvest Interval (PHI) on every pesticide spray and prioritize biological/mechanical IPM during fruiting.",
        bn: "দ্রষ্টব্য: টমেটো প্রতি ৩–৪ দিন অন্তর তুলতে হয়—তাই ফল ধরা অবস্থায় জৈব ও যান্ত্রিক দমনকে অগ্রাধিকার দিন এবং কোনো রাসায়নিক দিলে অপেক্ষাকাল (PHI) কঠোরভাবে মেনে চলুন।"
      }
    },
    production: {
      landPreparation: {
        en: "Deep plough 3–4 times, incorporate 20–25 t/ha well-rotted FYM/vermicompost (enriched with Trichoderma harzianum), and prepare raised beds (15–20 cm high) especially for Kharif/monsoon crops to prevent root rot and bacterial wilt.",
        bn: "৩–৪ বার গভীর চাষ দিয়ে হেক্টর প্রতি ২০–২৫ টন Trichoderma সমৃদ্ধ পচা গোবর বা কেঁচো সার মেশান। শিকড় পচা ও ঢলে পড়া রোধ করতে বিশেষত বর্ষাকালে ১৫–২০ সেমি উঁচু বেড তৈরি করুন।"
      },
      seedRateAndTreatment: {
        en: "Open-pollinated: 350–400 g/ha; Hybrids: 150–200 g/ha (approx. 20–25 g hybrid seed/bigha). Raise seedlings in pro-trays (cocopeat + vermicompost) or solarized raised nursery beds covered with 40-mesh white insect-proof nylon net to block whiteflies (ToLCV vector). Treat seed with Trichoderma viride or CIBRC-approved seed protectant.",
        bn: "সাধারণ জাত: ৩৫০–৪০০ গ্রাম/হেক্টর; হাইব্রিড: ১৫০–২০০ গ্রাম/হেক্টর (বিঘা প্রতি প্রায় ২০–২৫ গ্রাম হাইব্রিড বীজ)। সাদা মাছি (পাতা কুঁকড়ানো ভাইরাসের বাহক) আটকাতে ৪০-মেশ পোকা-নিরোধক নেটের নিচে প্রো-ট্রে বা উঁচু বীজতলায় চারা তৈরি করুন এবং বীজ শোধন করুন।"
      },
      sowingTime: {
        en: "Rabi (Main plains crop): Nursery Sept–Oct, transplanting Oct–Nov. Kharif: Nursery May–Jun, transplanting Jun–Jul. Transplant sturdy 25–30 day old seedlings (4–5 true leaves) during cool late afternoon.",
        bn: "রবি (মূল ফসল): সেপ্টেম্বর–অক্টোবরে বীজতলা, অক্টোবর–নভেম্বরে রোপণ। খরিফ: মে–জুনে বীজতলা, জুন–জুলাইয়ে রোপণ। ২৫–৩০ দিন বয়সী সুস্থ চারা বিকেলের ঠান্ডা সময়ে রোপণ করুন।"
      },
      spacingAndPlanting: {
        en: "Determinate varieties: 60 cm × 45 cm; Indeterminate/staked hybrids: 75–90 cm × 45–60 cm. Plant African Marigold (1 row of marigold for every 16 rows of tomato, transplanted 15 days earlier than tomato) as a proven trap crop for Fruit Borer.",
        bn: "খাটো জাত: ৬০ সেমি × ৪৫ সেমি; লতানো/খুঁটি দেওয়া হাইব্রিড: ৭৫–৯০ সেমি × ৪৫–৬০ সেমি। ফল ছিদ্রকারী পোকা দমনে প্রতি ১৬ সারি টমেটোর পর ১ সারি আফ্রিকান গাঁদা ফুল (টমেটোর ১৫ দিন আগে রোপণ করে) ফাঁদ ফসল হিসেবে লাগান।"
      },
      weedManagement: {
        en: "Black/silver plastic mulch (25–30 micron) on raised beds gives outstanding weed control, conserves moisture, and repels whiteflies/aphids. Otherwise, perform shallow hand weedings at 20 and 40 DAT without disturbing shallow feeder roots.",
        bn: "উঁচু বেডে সিলভার-ব্ল্যাক মালচিং পেপার (২৫–৩০ মাইক্রন) ব্যবহার করলে আগাছা দমন, রস সংরক্ষণ ও সাদা মাছি প্রতিরোধ একসাথে হয়। অন্যথায় রোপণের ২০ ও ৪০ দিনে অগভীর নিড়ানি দিন।"
      },
      interculturalOperations: {
        en: "Staking (bamboo/wire trellis) at 25–30 DAT keeps fruits off wet soil, reduces fruit rot, and eases harvesting. Remove side suckers below the first flower cluster in indeterminate hybrids, and earth up lightly at 30 DAT.",
        bn: "রোপণের ২৫–৩০ দিনে বাঁশ বা তারের খুঁটি (Staking) দিলে ফল মাটিতে লেগে পচে না এবং ফসল তোলা সহজ হয়। লতানো জাতে প্রথম ফুলের থোকার নিচের অপ্রয়োজনীয় ডাল ছেঁটে দিন।"
      },
      growthStages: [
        {
          stage: { en: "Protected Nursery & Transplanting (0–25 DAT)", bn: "সুরক্ষিত বীজতলা ও রোপণ (০–২৫ দিন)" },
          care: {
            en: "Raise under 40-mesh net; give light irrigation immediately after transplanting; install yellow sticky traps for whiteflies.",
            bn: "৪০-মেশ নেটে চারা তুলুন; রোপণের পরপরই হালকা সেচ দিন এবং সাদা মাছির জন্য হলুদ আঠালো ফাঁদ বসান।"
          }
        },
        {
          stage: { en: "Vegetative Growth & Staking (25–45 DAT)", bn: "অঙ্গজ বৃদ্ধি ও খুঁটি দেওয়া (২৫–৪৫ দিন)" },
          care: {
            en: "Apply top-dressed Nitrogen, stake plants firmly, weed/mulch, and watch for Leaf Miner and Early Blight.",
            bn: "নাইট্রোজেন চাপান দিন, শক্ত করে খুঁটি বাঁধুন, নিড়ানি দিন এবং পাতার সুড়ঙ্গ পোকা ও আগাম ধসা নজরদারি করুন।"
          }
        },
        {
          stage: { en: "Flowering & Fruit Setting (45–75 DAT)", bn: "ফুল ও ফল ধরা (৪৫–৭৫ দিন)" },
          care: {
            en: "Maintain steady moisture (irregular watering causes Blossom-End Rot & cracking); install Helicoverpa pheromone traps (5/ha); supply Boron/Calcium if deficient.",
            bn: "নিয়মিত সমান সেচ দিন (রসের তারতম্যে ফল ফাটা ও Blossom-End Rot হয়); ফল ছিদ্রকারী পোকার ফেরোমন ফাঁদ বসান এবং প্রয়োজনে বোরন/ক্যালসিয়াম দিন।"
          }
        },
        {
          stage: { en: "Fruit Maturation & Multi-Pick Harvest (70–130 DAT)", bn: "ফল পাকা ও পর্যায়ক্রমে সংগ্রহ (৭০–১৩০ দিন)" },
          care: {
            en: "Pick at breaker/pink stage for distant transport or red-ripe for local markets; prioritize bio-pesticides (Bt/Neem) to keep fruits residue-free.",
            bn: "দূরের বাজারের জন্য হালকা লালচে (Breaker/Pink) অবস্থায় এবং স্থানীয় বাজারের জন্য পাকা অবস্থায় তুলুন; জৈব দমন (Bt/নিম) অগ্রাধিকার দিন।"
          }
        }
      ]
    },
    irrigation: {
      summary: {
        en: "Tomato needs consistent, moderate soil moisture—never waterlogged and never bone-dry. Drip irrigation with plastic mulch increases yield by 25–40% and reduces foliar fungal diseases.",
        bn: "টমেটোর জন্য নিয়মিত মাঝারি রস প্রয়োজন—অতিরিক্ত জল বা খরা দুটোই ক্ষতিকর। ড্রিপ সেচ ও মালচিং ব্যবহার করলে ফলন ২৫–৪০% বাড়ে এবং পাতার ছত্রাক রোগ কমে।"
      },
      criticalStages: [
        {
          stage: { en: "1. Immediately After Transplanting", bn: "১. রোপণের পরপরই" },
          requirement: {
            en: "Light life-saving irrigation at transplanting and 3–4 days later until roots establish.",
            bn: "চারা লেগে যাওয়ার জন্য রোপণের সাথে সাথে এবং ৩–৪ দিন পর হালকা সেচ দিন।"
          }
        },
        {
          stage: { en: "2. Flowering & Fruit Set (40–65 DAT)", bn: "২. ফুল ও ফল ধরা (৪০–৬৫ দিন)" },
          requirement: {
            en: "CRITICAL: Moisture deficit causes heavy flower drop and poor fruit set.",
            bn: "অত্যন্ত জরুরি: এই সময় রসের ঘাটতি হলে প্রচুর ফুল ঝরে যায়।"
          }
        },
        {
          stage: { en: "3. Fruit Enlargement & Ripening (65–115 DAT)", bn: "৩. ফল বড় হওয়া ও পাকা (৬৫–১১৫ দিন)" },
          requirement: {
            en: "CRITICAL: Maintain regular 6–8 day intervals (winter) / 4–5 days (summer); sudden heavy watering after dryness splits fruits.",
            bn: "অত্যন্ত জরুরি: নিয়মিত বিরতিতে হালকা সেচ দিন (শীতে ৬–৮ দিন, গরমে ৪–৫ দিন); শুকনো জমিতে হঠাৎ বেশি সেচ দিলে টমেটো ফেটে যায়।"
          }
        }
      ],
      drainageAndTips: {
        en: "Avoid overhead/sprinkler wetting of foliage late in the day (promotes Early & Late Blight). Ensure raised-bed drainage during rain to prevent Bacterial Wilt.",
        bn: "বিকেলে পাতার ওপর জল ছিটিয়ে সেচ দেবেন না (ধসা রোগ বাড়ে)। বৃষ্টির জল দ্রুত নিষ্কাশনের ব্যবস্থা রাখুন নইলে ঢলে পড়া রোগ দেখা দেবে।"
      }
    },
    nutrients: {
      generalRecommendation: {
        en: "ICAR standard for open-pollinated tomato: 120:80:80 kg N:P2O5:K2O per hectare; High-yielding F1 hybrids often require 180–200:100–120:100–120 kg/ha (always confirm via Soil Health Card).",
        bn: "সাধারণ জাতের ICAR সুপারিশ: হেক্টর প্রতি ১২০:৮০:৮০ কেজি N:P2O5:K2O; উচ্চফলনশীল F1 হাইব্রিডের ক্ষেত্রে ১৮০–২০০:১০০–১২০:১০০–১২০ কেজি/হেক্টর (মাটির পরীক্ষার রিপোর্ট অনুযায়ী সমন্বয় করুন)।"
      },
      organicManure: {
        en: "Apply 20–25 t/ha well-rotted FYM/compost + 250 kg/ha Neem cake (helps curb root-knot nematodes) during final bed preparation.",
        bn: "শেষ জমি তৈরির সময় হেক্টর প্রতি ২০–২৫ টন পচা গোবর/কম্পোস্ট এবং ২৫০ কেজি নিম খোল (শিকড়ের গাঁট কৃমি দমনে সহায়ক) মেশান।"
      },
      splitSchedule: [
        {
          timing: { en: "Basal (In beds before transplanting)", bn: "মূল সার (রোপণের আগে বেডে)" },
          dose: {
            en: "33–50% Nitrogen + 100% Phosphorus + 50% Potash",
            bn: "৩৩–৫০% নাইট্রোজেন + ১০০% ফসফরাস + ৫০% পটাশ"
          }
        },
        {
          timing: { en: "1st Top Dressing (25–30 DAT, before staking/earthing)", bn: "প্রথম চাপান (২৫–৩০ দিন, খুঁটি দেওয়ার আগে)" },
          dose: {
            en: "25–33% Nitrogen + 25% Potash",
            bn: "২৫–৩৩% নাইট্রোজেন + ২৫% পটাশ"
          }
        },
        {
          timing: { en: "2nd Top Dressing (50–55 DAT, fruit set stage)", bn: "দ্বিতীয় চাপান (৫০–৫৫ দিন, ফল ধরার সময়)" },
          dose: {
            en: "Remaining Nitrogen + remaining 25% Potash for glossy, firm fruits",
            bn: "অবশিষ্ট নাইট্রোজেন + অবশিষ্ট ২৫% পটাশ (উজ্জ্বল ও শক্ত ফলের জন্য)"
          }
        }
      ],
      micronutrients: {
        en: "Calcium deficiency + uneven watering causes Blossom-End Rot (black sunken patch at fruit bottom); Boron deficiency causes fruit cracking. Apply Boron/Calcium foliar sprays per KVK / IIHR recommendation when symptoms or soil tests indicate deficiency.",
        bn: "ক্যালসিয়ামের অভাব ও অনিয়মিত সেচে ফলের নিচে কালো পচা দাগ (Blossom-End Rot) এবং বোরনের অভাবে ফল ফেটে যায়। মাটির পরীক্ষা বা KVK পরামর্শে বোরন ও ক্যালসিয়াম স্প্রে করুন।"
      }
    },
    pests: [
      {
        name: { en: "Tomato Fruit Borer", bn: "ফল ছিদ্রকারী পোকা" },
        scientificName: "Helicoverpa armigera",
        symptoms: {
          en: "Greenish-brown caterpillars bore circular holes into green and ripening fruits, feeding with their head inside the fruit and making fruits unmarketable and prone to rot.",
          bn: "সবুজ-বাদামি শূককীট কাঁচা ও পাকা টমেটোতে গোল ছিদ্র করে মাথা ঢুকিয়ে ভেতরের অংশ খায়, ফলে ফল পচে গিয়ে বাজারের অযোগ্য হয়ে পড়ে।"
        },
        lifeCycle: {
          en: "Moths lay tiny creamy eggs on young buds/leaves; hatching larvae feed briefly on foliage before boring into fruits; pupate in soil.",
          bn: "মথ কুঁড়ি ও কচি পাতায় ছোট সাদাটে ডিম পাড়ে; শূককীট বের হয়ে কিছুদিন পাতা খেয়ে ফলের ভেতর ঢুকে পড়ে এবং মাটিতে পুত্তলি তৈরি করে।"
        },
        culturalMechanical: {
          en: "Plant African Marigold trap crop (1:16 rows, 15 days earlier than tomato); collect and destroy bored fruits regularly; install 10–15 bird perches/ha.",
          bn: "প্রতি ১৬ সারি টমেটোতে ১ সারি আফ্রিকান গাঁদা ফাঁদ ফসল লাগান; ছিদ্রযুক্ত ফল নিয়মিত তুলে ধ্বংস করুন এবং পাখি বসার ডাল পুঁতে দিন।"
        },
        biological: {
          en: "Release Trichogramma pretiosum (50,000/ha weekly during flowering); spray HaNPV (Helicoverpa Nuclear Polyhedrosis Virus) or Bacillus thuringiensis (Bt) + Neem oil in evening hours.",
          bn: "ফুল আসার সময় Trichogramma pretiosum ছাড়ুন; সন্ধ্যায় জৈব HaNPV ভাইরাস অথবা Bacillus thuringiensis (Bt) ও নিম তেল স্প্রে করুন।"
        },
        monitoring: {
          en: "Install 5 Helilure pheromone traps/ha. ETL: 1 larva per plant or 8–10 moths/trap/week.",
          bn: "হেক্টর প্রতি ৫টি ফেরোমন ফাঁদ (Helilure) বসান। ETL: প্রতি গাছে ১টি শূককীট বা সপ্তাহে প্রতি ফাঁদে ৮–১০টি মথ।"
        },
        chemical: {
          en: "Need-based ONLY when bio-IPM is exceeded: spray CIBRC-approved short-PHI insecticide (e.g., Chlorantraniliprole or Emamectin benzoate strictly per label & KVK advice) right after a harvest pick.",
          bn: "জৈব ব্যবস্থাপনার পরও ক্ষতির সীমা অতিক্রম করলে ফসল তোলার ঠিক পরেই KVK ও লেবেল মেনে স্বল্প-PHI অনুমোদিত কীটনাশক স্প্রে করুন।"
        }
      },
      {
        name: { en: "Whitefly (ToLCV Virus Vector)", bn: "সাদা মাছি (পাতা কুঁকড়ানো ভাইরাসের বাহক)" },
        scientificName: "Bemisia tabaci",
        symptoms: {
          en: "Tiny white winged insects cluster on leaf undersides, sucking sap and transmitting devastating Tomato Leaf Curl Virus (ToLCV).",
          bn: "ক্ষুদ্র সাদা মাছি পাতার নিচে বসে রস শোষণ করে এবং ভয়াবহ টমেটো পাতা কুঁকড়ানো ভাইরাস (ToLCV) ছড়ায়।"
        },
        lifeCycle: {
          en: "Breeds rapidly in warm, dry weather; completes generation in 18–25 days.",
          bn: "গরম ও শুষ্ক আবহাওয়ায় দ্রুত বংশবিস্তার করে; ১৮–২৫ দিনে জীবনচক্র সম্পূর্ণ হয়।"
        },
        culturalMechanical: {
          en: "MANDATORY: Raise seedlings under 40-mesh insect-proof nylon net; use reflective silver-black mulch; install 20–25 yellow sticky traps/ha; keep field free of weed hosts.",
          bn: "অবশ্যই ৪০-মেশ পোকা-প্রতিরোধী নেটে চারা তৈরি করুন; সিলভার-ব্ল্যাক মালচিং ও হেক্টর প্রতি ২০–২৫টি হলুদ আঠালো ফাঁদ ব্যবহার করুন।"
        },
        biological: {
          en: "Spray Neem oil / Azadirachtin (1500 ppm) or Verticillium lecanii on leaf undersides early.",
          bn: "প্রাথমিক অবস্থায় পাতার নিচে নিম তেল (Azadirachtin) বা Verticillium lecanii স্প্রে করুন।"
        },
        monitoring: {
          en: "Count adults on yellow sticky traps and undersides of young leaves weekly from transplanting.",
          bn: "রোপণের পর থেকেই প্রতি সপ্তাহে হলুদ ফাঁদ ও কচি পাতার নিচে সাদা মাছি পর্যবেক্ষণ করুন।"
        },
        chemical: {
          en: "Use CIBRC-approved vector management sprays (e.g., Diafenthiuron / Spiromesifen / Imidacloprid strictly per IIHR/KVK label & PHI) during vegetative phase before fruiting.",
          bn: "ফল ধরার আগে অঙ্গজ পর্যায়ে প্রয়োজনে IIHR/KVK ও লেবেল মেনে অনুমোদিত সাদা মাছি দমনের ওষুধ স্প্রে করুন।"
        }
      },
      {
        name: { en: "Serpentine Leaf Miner", bn: "পাতার সুড়ঙ্গ পোকা (Leaf Miner)" },
        scientificName: "Liriomyza trifolii",
        symptoms: {
          en: "Tiny maggots mine inside leaf tissue leaving winding silvery-white serpentine tunnels; heavy mining dries leaves and exposes fruits to sunscald.",
          bn: "ক্ষুদ্র কীড়া পাতার ভেতরে আঁকাবাঁকা সাদা সুড়ঙ্গ তৈরি করে; তীব্র আক্রমণে পাতা শুকিয়ে যায় ও ফল রোদে ঝলসে যায়।"
        },
        lifeCycle: {
          en: "Common in nursery and early post-transplanting dry spells; pupates in soil.",
          bn: "বীজতলা ও রোপণের পর শুষ্ক আবহাওয়ায় বেশি দেখা দেয়।"
        },
        culturalMechanical: {
          en: "Pinch and destroy heavily mined cotyledon/lower leaves during transplanting; use yellow sticky traps.",
          bn: "রোপণের সময় আক্রান্ত নিচের পাতা ছিঁড়ে ধ্বংস করুন এবং হলুদ আঠালো ফাঁদ ব্যবহার করুন।"
        },
        biological: {
          en: "Spray 4–5% Neem Seed Kernel Extract (NSKE) or Azadirachtin effectively deters egg-laying and kills young maggots.",
          bn: "৪–৫% নিমবীজ নির্যাস বা Azadirachtin স্প্রে করলে ডিম পাড়া ও কীড়া কার্যকরভাবে দমন হয়।"
        },
        monitoring: {
          en: "Monitor lower leaves at 15–40 DAT for fresh translucent mines.",
          bn: "রোপণের ১৫–৪০ দিনে নিচের পাতায় নতুন সাদা সুড়ঙ্গের দাগ পরীক্ষা করুন।"
        },
        chemical: {
          en: "Need-based CIBRC-approved spray (e.g., Abamectin / Spinosad per KVK & label guidance) only if >30% foliage is mined.",
          bn: "৩০%-এর বেশি পাতা আক্রান্ত হলেই কেবল KVK ও লেবেল পরামর্শে অনুমোদিত কীটনাশক স্প্রে করুন।"
        }
      }
    ],
    diseases: [
      {
        type: "VIRAL",
        name: { en: "Tomato Leaf Curl Virus (ToLCV)", bn: "টমেটো পাতা কুঁকড়ানো ভাইরাস রোগ (ToLCV)" },
        pathogen: "Begomovirus (Transmitted by Whitefly — Bemisia tabaci)",
        symptoms: {
          en: "Severe upward curling, crinkling, yellowing of leaf margins, shortened internodes, bushy stunted appearance, and drastic drop in flowering/fruiting.",
          bn: "পাতা ওপরের দিকে কুঁকড়ে ছোট ও হলদে হয়ে যায়, গাছ ঝোপালো ও বেঁটে হয় এবং ফুল-ফল ধরা প্রায় বন্ধ হয়ে যায়।"
        },
        favourableConditions: {
          en: "Unprotected open nurseries, high whitefly population, warm dry spells, and infected solanaceous weeds nearby.",
          bn: "খোলা বীজতলা, সাদা মাছির আধিক্য, গরম-শুষ্ক আবহাওয়া ও আশেপাশের আক্রান্ত আগাছা।"
        },
        culturalBiological: {
          en: "Grow ToLCV-resistant hybrids; raise nursery under 40-mesh insect-proof net; rogue out infected plants within 30 DAT; use yellow sticky traps + neem sprays.",
          bn: "ভাইরাস-প্রতিরোধী হাইব্রিড চাষ করুন; ৪০-মেশ নেটে চারা তুলুন; রোপণের ৩০ দিনের মধ্যে আক্রান্ত গাছ তুলে ফেলুন এবং সাদা মাছি নিয়ন্ত্রণ করুন।"
        },
        resistantVarieties: {
          en: "Arka Rakshak, Arka Samrat, Arka Ananya, Kashi Vishesh (H-86), Kashi Aman (ICAR-IIHR / IIVR).",
          bn: "অর্ক রক্ষক, অর্ক সম্রাট, অর্ক অনন্যা, কাশী বিশেষ ও কাশী আমন (ICAR-IIHR / IIVR)।"
        },
        chemical: {
          en: "No chemical cures viral infection. Manage whitefly vectors early per IIHR/KVK guidance.",
          bn: "ভাইরাসের সরাসরি কোনো রাসায়নিক ওষুধ নেই। শুরু থেকেই বাহক সাদা মাছি দমন করুন।"
        }
      },
      {
        type: "FUNGAL",
        name: { en: "Early Blight & Late Blight", bn: "আগাম ধসা ও নাবী ধসা রোগ" },
        pathogen: "Alternaria solani (Early) & Phytophthora infestans (Late)",
        symptoms: {
          en: "Early Blight shows dark brown concentric target-board rings on lower leaves and stem collars. Late Blight causes rapid water-soaked dark blotches on leaves, stems, and firm brown patches on green fruits during cool fog.",
          bn: "আগাম ধসায় নিচের পাতায় গোল চাকতির মতো বাদামি দাগ এবং নাবী ধসায় ঠান্ডা কুয়াশায় পাতা, কাণ্ড ও কাঁচা ফলে দ্রুত কালচে জলভেজা পচন ধরে।"
        },
        favourableConditions: {
          en: "Early Blight: warm humid weather (25–30°C); Late Blight: cool foggy/rainy winter weather (12–20°C).",
          bn: "আগাম ধসা উষ্ণ আর্দ্র আবহাওয়ায় এবং নাবী ধসা ঠান্ডা কুয়াশাচ্ছন্ন শীতের আবহাওয়ায় দ্রুত ছড়ায়।"
        },
        culturalBiological: {
          en: "Staking + pruning lower touching leaves, mulching to stop soil splash, 2–3 year crop rotation, and Trichoderma soil application.",
          bn: "খুঁটি দেওয়া, মাটি ছোঁয়া নিচের পাতা ছাঁটাই, মালচিং, শস্য পর্যায় এবং মাটিতে Trichoderma প্রয়োগ।"
        },
        resistantVarieties: {
          en: "Arka Rakshak & Arka Samrat (resistant to Early Blight + ToLCV + Bacterial Wilt — ICAR-IIHR).",
          bn: "অর্ক রক্ষক ও অর্ক সম্রাট (আগাম ধসা + ToLCV + ঢলে পড়া রোগে ত্রি-প্রতিরোধী — ICAR-IIHR)।"
        },
        chemical: {
          en: "Need-based CIBRC-approved fungicide (e.g., Mancozeb / Azoxystrobin / Cymoxanil + Mancozeb strictly per label, PHI, and KVK advisory).",
          bn: "প্রাথমিক লক্ষণে PHI, লেবেল ও KVK পরামর্শ মেনে অনুমোদিত ছত্রাকনাশক স্প্রে করুন।"
        }
      },
      {
        type: "BACTERIAL",
        name: { en: "Bacterial Wilt", bn: "ব্যাকটেরিয়াজনিত ঢলে পড়া রোগ" },
        pathogen: "Ralstonia solanacearum",
        symptoms: {
          en: "Rapid permanent wilting of entire green plants (often at flowering/fruiting) while leaves remain green; cut stem dipped in clean water shows milky white bacterial ooze streaming out.",
          bn: "ফুল বা ফল ধরা অবস্থায় সবুজ গাছ হঠাৎ নেতিয়ে মরে যায়; কাটা কাণ্ড পরিষ্কার জলে রাখলে দুধের মতো সাদা সুতো বের হতে দেখা যায়।"
        },
        favourableConditions: {
          en: "Warm soil (28–35°C), waterlogged/acidic soils, root-knot nematode wounds, and continuous solanaceous cropping.",
          bn: "উষ্ণ ভেজা মাটি, জলবদ্ধতা, শিকড়ের গাঁট কৃমির ক্ষত এবং একই জমিতে বারবার টমেটো/আলু/বেগুন চাষ।"
        },
        culturalBiological: {
          en: "Grow Bacterial-Wilt-resistant hybrids (Arka Rakshak / Arka Samrat / Arka Abha); rotate with paddy/maize/marigold; apply Neem cake + Pseudomonas fluorescens / Trichoderma; ensure raised-bed drainage.",
          bn: "ঢলে পড়া প্রতিরোধী জাত (অর্ক রক্ষক / অর্ক সম্রাট) চাষ করুন; ধান/ভুট্টা/গাঁদার সাথে শস্য পর্যায়, নিম খোল ও Pseudomonas fluorescens প্রয়োগ এবং উঁচু বেডে জল নিকাশি নিশ্চিত করুন।"
        },
        resistantVarieties: {
          en: "Arka Rakshak, Arka Samrat, Arka Abha, Arka Alok (ICAR-IIHR).",
          bn: "অর্ক রক্ষক, অর্ক সম্রাট, অর্ক আভা ও অর্ক আলোক (ICAR-IIHR)।"
        },
        chemical: {
          en: "No chemical cures standing wilted tomato plants. Uproot wilted plants immediately and consult KVK for soil solarization/hygiene before next season.",
          bn: "আক্রান্ত গাছের কোনো রাসায়নিক চিকিৎসা নেই। আক্রান্ত গাছ তৎক্ষণাৎ তুলে ধ্বংস করুন এবং পরবর্তী মৌসুমের আগে মাটি শোধনের জন্য KVK-র পরামর্শ নিন।"
        }
      }
    ],
    varieties: [
      {
        name: "Arka Rakshak (F1 Hybrid)",
        crop: { en: "Tomato", bn: "টমেটো" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Triple Disease Resistant: ToLCV (Viral) + Bacterial Wilt + Early Blight — ICAR-IIHR",
          bn: "ত্রি-রোগ প্রতিরোধী: পাতা কুঁকড়ানো ভাইরাস (ToLCV) + ব্যাকটেরিয়াজনিত ঢলে পড়া + আগাম ধসা — ICAR-IIHR"
        },
        characteristics: {
          en: "High-yielding semi-determinate hybrid, firm square-round deep red fruits (75–80 g), good transport shelf life.",
          bn: "উচ্চফলনশীল হাইব্রিড, শক্ত গাঢ় লাল ফল (৭৫–৮০ গ্রাম), দূরপাল্লার পরিবহনের জন্য অত্যন্ত উপযোগী।"
        },
        region: {
          en: "Widely validated across Indian plains including West Bengal, Karnataka, Odisha, Bihar & Maharashtra.",
          bn: "পশ্চিমবঙ্গ, ওড়িশা, বিহার, কর্ণাটকসহ ভারতের বিস্তীর্ণ সমভূমিতে প্রমাণিত।"
        }
      },
      {
        name: "Arka Samrat (F1 Hybrid)",
        crop: { en: "Tomato", bn: "টমেটো" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Triple Disease Resistant: ToLCV + Bacterial Wilt + Early Blight — ICAR-IIHR",
          bn: "ত্রি-রোগ প্রতিরোধী: ToLCV + ব্যাকটেরিয়াজনিত ঢলে পড়া + আগাম ধসা — ICAR-IIHR"
        },
        characteristics: {
          en: "Large oblate-round firm fruits (90–110 g), high yield potential under staking and balanced fertigation.",
          bn: "বড় আকারের শক্ত ফল (৯০–১১০ গ্রাম), খুঁটি ও সুষম সার ব্যবস্থাপনায় অত্যন্ত উচ্চ ফলন।"
        },
        region: {
          en: "All-India plains & Eastern India (verify seasonal heat suitability with KVK).",
          bn: "পূর্ব ভারতসহ সারা ভারতের সমভূমি অঞ্চল।"
        }
      },
      {
        name: "Kashi Vishesh (H-86)",
        crop: { en: "Tomato", bn: "টমেটো" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Resistant to Tomato Leaf Curl Virus (ToLCV) — ICAR-IIVR",
          bn: "টমেটো পাতা কুঁকড়ানো ভাইরাস (ToLCV) প্রতিরোধী — ICAR-IIVR"
        },
        characteristics: {
          en: "Open-pollinated determinate variety (so farmers can maintain true seed under isolation), medium-large red fruits.",
          bn: "উন্মুক্ত পরাগায়িত (Open-Pollinated) জাত, মাঝারি-বড় লাল ফল।"
        },
        region: {
          en: "Indo-Gangetic Plains (UP, Bihar, West Bengal, Jharkhand).",
          bn: "গাঙ্গেয় সমভূমি (উত্তরপ্রদেশ, বিহার, পশ্চিমবঙ্গ, ঝাড়খণ্ড)।"
        }
      },
      {
        name: "Arka Abha",
        crop: { en: "Tomato", bn: "টমেটো" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Resistant to Bacterial Wilt (Ralstonia solanacearum) — ICAR-IIHR",
          bn: "ব্যাকটেরিয়াজনিত ঢলে পড়া রোগ প্রতিরোধী — ICAR-IIHR"
        },
        characteristics: {
          en: "Open-pollinated variety with light green shoulder, oblate fruits (~75 g), performs reliably in wilt-prone red/alluvial soils.",
          bn: "উন্মুক্ত পরাগায়িত জাত (~৭৫ গ্রাম ফল), ঢলে পড়া রোগপ্রবণ জমিতে নির্ভরযোগ্য।"
        },
        region: {
          en: "Bacterial-wilt-endemic pockets across Eastern & Southern India.",
          bn: "পূর্ব ও দক্ষিণ ভারতের ঢলে পড়া রোগপ্রবণ অঞ্চল।"
        }
      }
    ],
    harvest: {
      maturitySigns: {
        en: "First harvest starts 65–75 DAT (hybrids) and continues for 6–8 weeks in 8–10 pickings. Pick at Breaker/Turning stage (10–30% pink-red) for distant markets and Pink/Red-ripe stage for local sale.",
        bn: "রোপণের ৬৫–৭৫ দিন পর থেকে ফল তোলা শুরু হয় এবং ৬–৮ সপ্তাহ ধরে ৮–১০ বার তোলা যায়। দূরের বাজারের জন্য হালকা লালচে (Breaker) এবং স্থানীয় বাজারের জন্য পাকা অবস্থায় তুলুন।"
      },
      postHarvest: {
        en: "Harvest gently in cool morning hours into ventilated plastic crates (avoid tall gunny sacks that crush fruits). Grade by size and ripeness, discard bored/cracked fruits, and keep shaded at 12–15°C if holding briefly.",
        bn: "সকালের ঠান্ডা সময়ে সাবধানে তুলে বায়ুচলাচলযুক্ত প্লাস্টিক ক্রেটে রাখুন (বস্তায় রাখলে টমেটো থেঁতলে যায়)। আকার ও পাকার ধরন অনুযায়ী বাছাই করে ছায়াযুক্ত ঠান্ডা স্থানে রাখুন।"
      },
      expectedYield: {
        en: "Open-pollinated varieties: 25–35 t/ha; Staked F1 hybrids under balanced nutrition/drip: 50–75 t/ha.",
        bn: "সাধারণ জাতে ২৫–৩৫ টন/হেক্টর এবং খুঁটি ও সুষম ব্যবস্থাপনায় হাইব্রিড জাতে ৫০–৭৫ টন/হেক্টর।"
      },
      precautions: {
        en: "Strictly respect pesticide Pre-Harvest Interval (PHI) between spraying and picking; never wash cracked fruits in dirty pond water; sanitize staking poles between seasons.",
        bn: "স্প্রে করা ও ফল তোলার মাঝে অপেক্ষাকাল (PHI) কঠোরভাবে মেনে চলুন; ফাটা ফল নোংরা জলে ধোবেন না।"
      }
    }
  },

  // ==========================================================================
  // 6. JUTE (Corchorus olitorius / Corchorus capsularis)
  // ==========================================================================
  jute: {
    scientificName: "Corchorus olitorius L. (Tossa) / Corchorus capsularis L. (White)",
    seasonTag: "PRE_KHARIF",
    seasonLabel: {
      en: "Pre-Kharif / Summer-Monsoon (March – July/August)",
      bn: "প্রাক-খরিফ / গ্রীষ্ম-বর্ষা (মার্চ – জুলাই/আগস্ট)"
    },
    soilPhLabel: {
      en: "5.8 – 7.0 (Fertile alluvial sandy loam to clay loam)",
      bn: "৫.৮ – ৭.০ (উর্বর পলি বেলে দোআঁশ থেকে এঁটেল দোআঁশ মাটি)"
    },
    sourceAuthority: {
      en: "ICAR-CRIJAF (Barrackpore, West Bengal) & BCKV Jute Package of Practices",
      bn: "ICAR-CRIJAF (ব্যারাকপুর, পশ্চিমবঙ্গ) এবং BCKV পাট চাষ নির্দেশিকা"
    },
    overview: {
      introduction: {
        en: "Jute ('Golden Fibre') is the signature cash crop of West Bengal, Assam, and Bihar. Adopting ICAR-CRIJAF line sowing, nail-weeder intercultural operations, premature-flowering-tolerant Tossa varieties (JRO 204 / JRO 524), and improved microbial retting (CRIJAF Sona) dramatically improves fibre grade and farmer profit.",
        bn: "পাট ('সোনালি আঁশ') পশ্চিমবঙ্গ, আসাম ও বিহারের ঐতিহ্যবাহী অর্থকরী ফসল। ICAR-CRIJAF-এর সারিতে বপন, নেইল-উইডার দিয়ে নিড়ানি, অকাল ফুল-প্রতিরোধী তোষা জাত (JRO 204 / JRO 524) এবং CRIJAF Sona অণুজীব পচন পদ্ধতি ব্যবহার করলে আঁশের মান ও কৃষকের আয় বহুগুণ বাড়ে।"
      },
      climateAndSoil: {
        en: "Thrives in warm, humid climate (24–37°C, 70–90% relative humidity) with well-distributed pre-monsoon and monsoon rainfall (1,200–1,500 mm). Deep, fertile new alluvial loam (pH 5.8–7.0) is best; Tossa jute (C. olitorius) requires well-drained upland/medium land, whereas White jute (C. capsularis) tolerates low-lying waterlogged plots.",
        bn: "পাট চাষের জন্য উষ্ণ ও আর্দ্র আবহাওয়া (২৪–৩৭° সে., ৭০–৯০% আর্দ্রতা) ও পরিমিত প্রাক-বর্ষা বৃষ্টিপাত আদর্শ। গভীর উর্বর পলি দোআঁশ মাটি (pH ৫.৮–৭.০) সবচেয়ে ভালো; তোষা পাট উঁচু/মাঝারি সুনিষ্কাশিত জমিতে এবং সাদা পাট তুলনামূলক নিচু ও জলজমা জমিতে ভালো হয়।"
      },
      recommendedVarieties: {
        en: "ICAR-CRIJAF verified Tossa (C. olitorius) varieties: JRO 204 (Suren), JRO 524 (Navin), JRO 8432 (Shakti), JRO 128 (Surya), JROM 1 (Pradip), and NJ 7010 (Rani). White Jute (C. capsularis) for lowlands: JRC 517, JRC 532, JRC 698, JRCM 2.",
        bn: "ICAR-CRIJAF অনুমোদিত তোষা পাটের জাত: JRO 204 (সুরেন), JRO 524 (নবীন), JRO 8432 (শক্তি), JRO 128 (সূর্য), JROM 1 (প্রদীপ) এবং NJ 7010 (রানী)। নিচু জমির সাদা পাট: JRC 517, JRC 532 ও JRC 698।"
      },
      verificationNote: {
        en: "Note: Early March sowing of older Tossa varieties triggers premature flowering (ruining fibre); always use premature-flowering-tolerant CRIJAF varieties (like JRO 204 / JRO 524) for March–April sowing.",
        bn: "দ্রষ্টব্য: পুরনো তোষা জাত মার্চ মাসে বুনলে অকালে ফুল এসে আঁশের মান নষ্ট হয়—মার্চ–এপ্রিলে বপনের জন্য সর্বদা JRO 204 বা JRO 524-এর মতো অকাল ফুল-সহনশীল জাত ব্যবহার করুন।"
      }
    },
    production: {
      landPreparation: {
        en: "Plough 3–4 times with harrowing and laddering to create a fine, clod-free, levelled seedbed (jute seeds are tiny). Ensure perimeter drainage trenches for Tossa jute to prevent water stagnation.",
        bn: "পাটের বীজ খুব ছোট হওয়ায় ৩–৪ বার চাষ ও মই দিয়ে মাটি ঢেলা-মুক্ত, মিহি ও সমতল করুন। তোষা পাটের জমিতে জলবদ্ধতা ঠেকাতে চারপাশে নিকাশি নালা রাখুন।"
      },
      seedRateAndTreatment: {
        en: "Line sowing (CRIJAF Multi-Row Seed Drill): 4–5 kg/ha for Tossa (C. olitorius), 6–7 kg/ha for White jute (C. capsularis). Broadcasting requires 6–7 kg/ha (Tossa) / 8–10 kg/ha (White). Treat seed with Trichoderma viride or CIBRC-approved Carbendazim (per label) to prevent Seedling Blight and Stem Rot.",
        bn: "সারিতে বপন (CRIJAF সিড ড্রিল): তোষা পাট ৪–৫ কেজি/হেক্টর (ছিটিয়ে ৬–৭ কেজি/হেক্টর); সাদা পাট ৬–৭ কেজি/হেক্টর। চারা ধসা ও কাণ্ড পচা ঠেকাতে বপনের আগে Trichoderma viride অথবা অনুমোদিত ছত্রাকনাশক (লেবেল অনুযায়ী) দিয়ে বীজ শোধন করুন।"
      },
      sowingTime: {
        en: "Tossa Jute (JRO 204 / JRO 524): mid-March to late April (premature-flowering tolerant varieties allow early sowing ahead of Aman paddy). White Jute: March to mid-April.",
        bn: "তোষা পাট (JRO 204 / JRO 524): মধ্য-মার্চ থেকে এপ্রিলের শেষ পর্যন্ত (আমন ধানের আগে কাটার সুবিধা)। সাদা পাট: মার্চ থেকে মধ্য-এপ্রিল।"
      },
      spacingAndPlanting: {
        en: "Line sowing: 25 cm row-to-row × 5–7 cm plant-to-plant (after thinning) at 2–3 cm depth. Line sowing saves 30–40% weeding labour and allows mechanical CRIJAF Nail Weeder use.",
        bn: "সারিতে বপন: সারি থেকে সারি ২৫ সেমি × গাছ থেকে গাছ ৫–৭ সেমি (পাতলা করার পর) এবং ২–৩ সেমি গভীরতা। সারিতে বুনলে নিড়ানির খরচ ৩০–৪০% কমে এবং CRIJAF নেইল-উইডার ব্যবহার করা যায়।"
      },
      weedManagement: {
        en: "Weeds compete heavily during the first 15–45 DAS (can cut yield by 40–70%). Operate CRIJAF Nail Weeder at 5–7 DAS (soil mulching + weed removal) and 15–20 DAS, followed by 1 hand weeding/thinning at 25–30 DAS. If needed, CIBRC-approved pre-emergence herbicide (e.g., Pretilachlor / Butachlor per CRIJAF guidance) may be used.",
        bn: "বপনের প্রথম ১৫–৪৫ দিন আগাছা দমন অত্যন্ত জরুরি (নইলে ফলন ৪০–৭০% কমতে পারে)। ৫–৭ ও ১৫–২০ দিনে CRIJAF নেইল-উইডার চালান এবং ২৫–৩০ দিনে একবার হাত নিড়ানি ও পাতলাকরণ করুন।"
      },
      interculturalOperations: {
        en: "Two thinnings (at 15 DAS and 25–30 DAS) maintain optimum plant population (5–6 lakh plants/ha) for tall, uniform, non-branching stems. Soil mulching via nail weeder conserves pre-monsoon moisture.",
        bn: "বপনের ১৫ এবং ২৫–৩০ দিনে দুবার চারা পাতলা করে প্রতি হেক্টরে ৫–৬ লক্ষ সুস্থ সমান গাছ রাখুন যাতে গাছ লম্বা ও শাখাহীন হয়।"
      },
      growthStages: [
        {
          stage: { en: "Germination & Establishment (0–15 DAS)", bn: "অঙ্কুরোদগম ও চারা প্রতিষ্ঠা (০–১৫ দিন)" },
          care: {
            en: "Operate nail weeder at 5–7 DAS for soil mulch; watch for Indigo caterpillar or seedling blight.",
            bn: "৫–৭ দিনে নেইল-উইডার চালিয়ে মাটি আলগা ও আগাছামুক্ত করুন; চারা ধসা ও পোকার নজরদারি চালান।"
          }
        },
        {
          stage: { en: "Thinning & Active Vegetative Growth (20–50 DAS)", bn: "পাতলাকরণ ও দ্রুত বৃদ্ধি (২০–৫০ দিন)" },
          care: {
            en: "Complete final thinning + weeding; apply Nitrogen top-dressing; scout top tender leaves for Yellow Mite and Semilooper.",
            bn: "শেষ পাতলাকরণ ও নিড়ানি সেরে নাইট্রোজেন চাপান দিন; কচি পাতায় হলুদ মাকড় ও ঘোড়া পোকার নজরদারি করুন।"
          }
        },
        {
          stage: { en: "Grand Growth Period (50–95 DAS)", bn: "সর্বাধিক বৃদ্ধি পর্যায় (৫০–৯৫ দিন)" },
          care: {
            en: "Ensure drainage during heavy monsoon showers to curb Stem Rot; monitor Bihar Hairy Caterpillar egg masses and hand-destroy early.",
            bn: "ভারী বর্ষায় জল নিকাশি নিশ্চিত করে কাণ্ড পচা রোগ ঠেকান; বিছা পোকার ডিম ও কচি ঝাঁক শুরুতেই হাত দিয়ে ধ্বংস করুন।"
          }
        },
        {
          stage: { en: "Harvesting & Improved Retting (110–120 DAS)", bn: "পাট কাটা ও উন্নত পচন (১১০–১২০ দিন)" },
          care: {
            en: "Harvest at 110–120 DAS (small pod stage) for best blend of yield and fine golden fibre; ret using CRIJAF Sona microbial consortium.",
            bn: "১১০–১২০ দিনে (ছোট ফল অবস্থায়) পাট কাটুন এবং সোনালি আঁশের জন্য CRIJAF Sona অণুজীব ব্যবহার করে পচন দিন।"
          }
        }
      ]
    },
    irrigation: {
      summary: {
        en: "Pre-monsoon jute (March–May) requires 1–3 light irrigations before monsoon onset; once monsoon rains begin in June, good drainage becomes more critical than irrigation.",
        bn: "বর্ষার আগে (মার্চ–মে) ১–৩টি হালকা সেচ প্রয়োজন; জুন মাসে বর্ষা শুরু হলে সেচের চেয়ে জল নিকাশি ব্যবস্থাই বেশি জরুরি হয়ে ওঠে।"
      },
      criticalStages: [
        {
          stage: { en: "1. Pre-Sowing Irrigation (If soil is dry in March/April)", bn: "১. বপন-পূর্ব সেচ (মার্চ–এপ্রিলে মাটি শুকনো থাকলে)" },
          requirement: {
            en: "Ensures uniform germination of tiny jute seeds.",
            bn: "ছোট বীজের সমান অঙ্কুরোদগমের জন্য জরুরি।"
          }
        },
        {
          stage: { en: "2. Early Vegetative Dry Spell (25–45 DAS)", bn: "২. প্রাক-বর্ষা শুষ্ক পর্যায় (২৫–৪৫ দিন)" },
          requirement: {
            en: "1–2 light irrigations during April–May heat prevent stunting and reduce Yellow Mite outbreaks.",
            bn: "এপ্রিল–মে মাসের তীব্র গরমে ১–২টি হালকা সেচ গাছের বৃদ্ধি বজায় রাখে ও হলুদ মাকড়ের প্রকোপ কমায়।"
          }
        }
      ],
      drainageAndTips: {
        en: "Tossa jute (C. olitorius) is highly sensitive to waterlogging—drain excess rainwater immediately during June–July to prevent Stem Rot, Root Rot, and adventitious root growth on stems (which lowers fibre grade).",
        bn: "তোষা পাট জলবদ্ধতা সহ্য করতে পারে না—জুন–জুলাইয়ে বৃষ্টির জল জমলে দ্রুত বের করে দিন, নইলে কাণ্ড পচা রোগ হয় এবং কাণ্ডে শিকড় গজিয়ে আঁশের মান কমে যায়।"
      }
    },
    nutrients: {
      generalRecommendation: {
        en: "ICAR-CRIJAF reference for Tossa Jute: 60:30:30 kg N:P2O5:K2O per hectare (up to 80:40:40 on low-fertility soils; adjust per Soil Health Card).",
        bn: "তোষা পাটে ICAR-CRIJAF সাধারণ সুপারিশ: হেক্টর প্রতি ৬০:৩০:৩০ কেজি N:P2O5:K2O (কম উর্বর মাটিতে ৮০:৪০:৪০ পর্যন্ত — মাটির পরীক্ষা অনুযায়ী সমন্বয় করুন)।"
      },
      organicManure: {
        en: "Apply 5 t/ha well-rotted FYM/compost during land preparation; avoid excessive Nitrogen as it makes stems succulent and prone to Stem Rot and Semilooper.",
        bn: "জমি তৈরির সময় হেক্টর প্রতি ৫ টন পচা গোবর/কম্পোস্ট দিন; অতিরিক্ত ইউরিয়া দিলে গাছ নরম হয়ে কাণ্ড পচা ও পোকার আক্রমণ বাড়ে।"
      },
      splitSchedule: [
        {
          timing: { en: "Basal (At final land preparation)", bn: "মূল সার (শেষ চাষের সময়)" },
          dose: {
            en: "33% Nitrogen + 100% Phosphorus + 100% Potash",
            bn: "৩৩% নাইট্রোজেন + ১০০% ফসফরাস + ১০০% পটাশ"
          }
        },
        {
          timing: { en: "1st Top Dressing (25–30 DAS, after weeding & thinning)", bn: "প্রথম চাপান (২৫–৩০ দিন, নিড়ানি ও পাতলাকরণের পর)" },
          dose: {
            en: "33% Nitrogen on moist soil",
            bn: "৩৩% নাইট্রোজেন ভেজা মাটিতে প্রয়োগ করুন"
          }
        },
        {
          timing: { en: "2nd Top Dressing (45–50 DAS)", bn: "দ্বিতীয় চাপান (৪৫–৫০ দিন)" },
          dose: {
            en: "Remaining 33% Nitrogen",
            bn: "অবশিষ্ট ৩৩% নাইট্রোজেন"
          }
        }
      ],
      micronutrients: {
        en: "In acidic soils (pH < 5.5, common in parts of North Bengal/Assam), apply agricultural lime (dolomite) per Soil Health Card to correct acidity and suppress Macrophomina Stem Rot.",
        bn: "অম্ল মাটিতে (pH ৫.৫-এর নিচে, যেমন উত্তরবঙ্গের কিছু অংশে) মাটির পরীক্ষা অনুযায়ী কৃষি চুন/ডলোমাইট প্রয়োগ করলে মাটির অম্লতা কমে এবং কাণ্ড পচা রোগ অনেকটাই নিয়ন্ত্রিত থাকে।"
      }
    },
    pests: [
      {
        name: { en: "Bihar Hairy Caterpillar", bn: "বিছা পোকা (Bihar Hairy Caterpillar)" },
        scientificName: "Spilosoma obliqua",
        symptoms: {
          en: "Early-instar hairy caterpillars feed gregariously in huge clusters on leaf undersides, skeletonizing leaves into white papery meshes; older solitary caterpillars disperse and devour entire crop foliage.",
          bn: "প্রাথমিক অবস্থায় শত শত রোমশ শূককীট দলবদ্ধভাবে পাতার নিচের অংশ খেয়ে পাতাকে সাদা জালের মতো করে ফেলে; পরে বড় হয়ে পুরো জমিতে ছড়িয়ে পাতা খেয়ে সাফ করে দেয়।"
        },
        lifeCycle: {
          en: "Most active during June–July warm humid monsoon weather; completes life cycle in ~35–45 days.",
          bn: "জুন–জুলাইয়ের গরম-আর্দ্র বর্ষায় সবচেয়ে বেশি সক্রিয় থাকে; জীবনচক্র ৩৫–৪৫ দিন।"
        },
        culturalMechanical: {
          en: "MOST EFFECTIVE STEP: Scout regularly and hand-pluck leaves carrying yellow egg masses or newly hatched gregarious caterpillar clusters and destroy in kerosene-water BEFORE they disperse!",
          bn: "সবচেয়ে কার্যকর উপায়: নিয়মিত জমি ঘুরে হলুদ ডিমের গাদা বা দলবদ্ধ কচি বিছা পোকাসহ পাতা ছিঁড়ে কেরোসিন মেশানো জলে ডুবিয়ে নষ্ট করুন—ছড়িয়ে পড়ার আগেই!"
        },
        biological: {
          en: "Install bird perches (10–15/ha); spray Neem oil (Azadirachtin) or Bacillus thuringiensis (Bt) against young caterpillars.",
          bn: "পাখি বসার ডাল পুঁতে দিন; কচি শূককীটের বিরুদ্ধে নিম তেল (Azadirachtin) বা Bacillus thuringiensis (Bt) স্প্রে করুন।"
        },
        monitoring: {
          en: "Check field borders and inner rows twice a week during June–July for skeletonized 'window' leaves.",
          bn: "জুন–জুলাই মাসে সপ্তাহে দুবার জাল-করা সাদা পাতার উপস্থিতি পরীক্ষা করুন।"
        },
        chemical: {
          en: "Only if caterpillars have dispersed past mechanical control, apply CIBRC-approved spray strictly per ICAR-CRIJAF / KVK label advisory.",
          bn: "পোকা জমিতে ছড়িয়ে পড়লে কেবল ICAR-CRIJAF বা KVK ও লেবেল নির্দেশিকা মেনে অনুমোদিত কীটনাশক স্প্রে করুন।"
        }
      },
      {
        name: { en: "Jute Semilooper", bn: "পাটের ঘোড়া পোকা (Semilooper)" },
        scientificName: "Anomis sabulifera",
        symptoms: {
          en: "Slender green looping caterpillars chew tender top apical leaves and growing buds, causing branching that degrades fibre length and quality.",
          bn: "সরু সবুজ ঘোড়া পোকা গাছের মাথার কচি পাতা ও ডগা খেয়ে ফেলে, ফলে গাছে ডাল গজায় এবং পাটের আঁশের দৈর্ঘ্য ও মান কমে যায়।"
        },
        lifeCycle: {
          en: "Appears from late May through July (60–90 DAS), favoured by intermittent rain and cloudy days.",
          bn: "মে মাসের শেষ থেকে জুলাই (৬০–৯০ দিন) পর্যন্ত মেঘলা ও থেমে থেমে বৃষ্টির আবহাওয়ায় দেখা যায়।"
        },
        culturalMechanical: {
          en: "Install bamboo bird perches (15/ha) so mynas and drongos feed on loopers; avoid excessive Nitrogen.",
          bn: "শালিক ও ফিঙে পাখি বসার জন্য হেক্টর প্রতি ১৫টি বাঁশের খুঁটি পুঁতে দিন এবং অতিরিক্ত ইউরিয়া দেবেন না।"
        },
        biological: {
          en: "Spray Neem oil (Azadirachtin) or Bacillus thuringiensis (Bt) at early larval stage; conserve spiders and predatory wasps.",
          bn: "প্রাথমিক অবস্থায় নিম তেল বা Bacillus thuringiensis (Bt) স্প্রে করুন এবং মাকড়সা ও শিকারি বোলতা সংরক্ষণ করুন।"
        },
        monitoring: {
          en: "ETL: 10–15% damaged top apical leaves.",
          bn: "ETL: ১০–১৫% গাছের মাথার কচি পাতা ক্ষতিগ্রস্ত হলে।"
        },
        chemical: {
          en: "Need-based CIBRC-approved spray (e.g., Profenofos / Flubendiamide / Chlorantraniliprole strictly per CRIJAF/KVK label advice) when ETL is exceeded.",
          bn: "ETL অতিক্রম করলে CRIJAF/KVK ও লেবেল নির্দেশিকা মেনে অনুমোদিত কীটনাশক স্প্রে করুন।"
        }
      },
      {
        name: { en: "Yellow Mite", bn: "হলুদ মাকড় (Yellow Mite)" },
        scientificName: "Polyphagotarsonemus latus",
        symptoms: {
          en: "Microscopic mites suck sap from undersides of young apical leaves, causing downward curling, coppery-brown discolouration, and stunted vertical growth.",
          bn: "অণুবীক্ষণিক মাকড় মাথার কচি পাতার নিচে রস শোষণ করে, ফলে পাতা নিচের দিকে কুঁকড়ে তামাটে-বাদামি হয়ে যায় এবং গাছের বৃদ্ধি থমকে যায়।"
        },
        lifeCycle: {
          en: "Severe during hot, dry, humid pre-monsoon spells (April–May) when rains are delayed.",
          bn: "বৃষ্টি দেরি হলে এপ্রিল–মে মাসের তীব্র গরম ও শুষ্ক-আর্দ্র আবহাওয়ায় প্রকোপ বাড়ে।"
        },
        culturalMechanical: {
          en: "Give timely pre-monsoon light irrigation to break dry stress; avoid excess Nitrogen.",
          bn: "খরা কাটাতে সময়মতো হালকা সেচ দিন এবং অতিরিক্ত নাইট্রোজেন সার এড়িয়ে চলুন।"
        },
        biological: {
          en: "Spray Neem oil (Azadirachtin 1500 ppm) directed carefully to the undersides of top leaves.",
          bn: "মাথার কচি পাতার নিচের দিকে ভালোভাবে নিম তেল (Azadirachtin) স্প্রে করুন।"
        },
        monitoring: {
          en: "Check apical shoots weekly during April–May for downward curling and coppery sheen.",
          bn: "এপ্রিল–মে মাসে প্রতি সপ্তাহে ডগার কচি পাতা কুঁকড়ে ও তামাটে হচ্ছে কিনা দেখুন।"
        },
        chemical: {
          en: "If curling spreads rapidly, spray CIBRC-approved acaricide (e.g., Spiromesifen / Fenpyroximate / Wettable Sulphur strictly per CRIJAF/KVK label — avoid broad-spectrum insecticides that worsen mites!).",
          bn: "দ্রুত ছড়াতে থাকলে CRIJAF/KVK ও লেবেল মেনে অনুমোদিত মাকড়নাশক (যেমন Spiromesifen বা দ্রবণীয় গন্ধক) স্প্রে করুন—সাধারণ কীটনাশক ব্যবহার করবেন না, তাতে মাকড় আরও বাড়ে!"
        }
      }
    ],
    diseases: [
      {
        type: "FUNGAL",
        name: { en: "Stem Rot, Root Rot & Seedling Blight", bn: "কাণ্ড পচা, শিকড় পচা ও চারা ধসা রোগ" },
        pathogen: "Macrophomina phaseolina",
        symptoms: {
          en: "Damping-off in seedlings; dark brown to black sunken lesions on stems near soil line or leaf axils with black dot-like pycnidia, leading to stem snapping and plant death.",
          bn: "চারা অবস্থায় গোড়া পচে মরে যায়; বড় গাছের কাণ্ডে মাটির কাছাকাছি বা পাতার গোড়ায় কালচে-বাদামি পচা দাগ পড়ে ও কাণ্ড ভেঙে গাছ মারা যায়।"
        },
        favourableConditions: {
          en: "Acidic soils (pH < 5.6), alternate drought and heavy rain/waterlogging, dense sowing, and infected seeds.",
          bn: "অম্ল মাটি (pH < ৫.৬), খরা ও হঠাৎ জলবদ্ধতা, ঘন বপন এবং আক্রান্ত বীজ।"
        },
        culturalBiological: {
          en: "Correct soil acidity with lime/dolomite; ensure field drainage; thin properly; treat seed with Trichoderma viride or Pseudomonas fluorescens; rotate with paddy.",
          bn: "অম্ল মাটিতে চুন/ডলোমাইট দিন; নিকাশি নালা রাখুন; চারা পাতলা করুন; Trichoderma দিয়ে বীজ শোধন ও ধানের সাথে শস্য পর্যায় করুন।"
        },
        resistantVarieties: {
          en: "JRO 8432, JRO 204, and JRC 517 show improved field tolerance to Stem Rot under good drainage (ICAR-CRIJAF).",
          bn: "সুনিষ্কাশিত জমিতে JRO 8432, JRO 204 ও JRC 517 কাণ্ড পচা রোগে ভালো মাঠ-সহনশীলতা দেখায় (ICAR-CRIJAF)।"
        },
        chemical: {
          en: "Seed treatment before sowing + need-based basal stem spray with CIBRC-approved fungicide (e.g., Carbendazim or Copper oxychloride strictly per CRIJAF/KVK label advice).",
          bn: "বপনের আগে বীজ শোধন এবং প্রাথমিক লক্ষণে CRIJAF/KVK ও লেবেল পরামর্শে অনুমোদিত ছত্রাকনাশক গাছের গোড়ায় স্প্রে করুন।"
        }
      },
      {
        type: "FUNGAL",
        name: { en: "Anthracnose", bn: "অ্যানথ্রাকনোজ / ফোস্কা দাগ রোগ" },
        pathogen: "Colletotrichum corchori",
        symptoms: {
          en: "Depressed brownish spots with dark borders on stems (more common on White Jute), causing deep stem cankers and weak knotted fibres.",
          bn: "কাণ্ডে গাঢ় কিনারাযুক্ত বসে যাওয়া বাদামি দাগ পড়ে (সাদা পাটে বেশি দেখা যায়), ফলে আঁশ দুর্বল ও গাঁটযুক্ত হয়।"
        },
        favourableConditions: {
          en: "Continuous heavy monsoon rain, high humidity, and infected seed.",
          bn: "একটানা ভারী বৃষ্টিপাত, উচ্চ আর্দ্রতা ও আক্রান্ত বীজ।"
        },
        culturalBiological: {
          en: "Use healthy treated seed, remove infected plants early, and maintain balanced Potash nutrition.",
          bn: "রোগমুক্ত শোধিত বীজ ব্যবহার, আক্রান্ত গাছ তুলে ফেলা এবং সুষম পটাশ সার প্রয়োগ।"
        },
        resistantVarieties: {
          en: "Tossa jute (Corchorus olitorius) varieties are generally far less susceptible to Anthracnose than White jute.",
          bn: "সাদা পাটের তুলনায় তোষা পাটের জাতগুলি সাধারণত অ্যানথ্রাকনোজ রোগে অনেক কম আক্রান্ত হয়।"
        },
        chemical: {
          en: "Seed treatment is the main defence; if needed in seed crops, follow CRIJAF/KVK approved fungicide label.",
          bn: "বীজ শোধনই প্রধান প্রতিরোধ; প্রয়োজনে CRIJAF/KVK নির্দেশিকা মেনে অনুমোদিত ছত্রাকনাশক ব্যবহার করুন।"
        }
      },
      {
        type: "BACTERIAL",
        name: { en: "Bacterial Leaf Spot / Wilt (Minor / Verification Needed)", bn: "ব্যাকটেরিয়াজনিত রোগ (গৌণ — স্থানীয় যাচাই প্রয়োজন)" },
        pathogen: "Minor / sporadic reports (e.g., Xanthomonas spp. — not a major routine Indian jute epidemic)",
        symptoms: {
          en: "Verified widespread bacterial epidemics are uncommon in Indian jute compared to Macrophomina Stem Rot. Any unusual water-soaked wilting should be confirmed at a KVK or CRIJAF clinic.",
          bn: "ভারতীয় পাটে কাণ্ড পচা ছত্রাকের তুলনায় বড় আকারের ব্যাকটেরিয়া মহামারি বিরল। অস্বাভাবিক জলভেজা ঢলে পড়া দেখলে KVK বা CRIJAF ক্লিনিকে যাচাই করুন।"
        },
        favourableConditions: {
          en: "Waterlogged fields and storm-damaged stems.",
          bn: "জলমগ্ন জমি ও ঝড়ে ক্ষতিগ্রস্ত কাণ্ড।"
        },
        culturalBiological: {
          en: "Ensure clean seed, proper drainage, and crop rotation with paddy.",
          bn: "রোগমুক্ত বীজ, সঠিক জল নিকাশি ও ধানের সাথে শস্য পর্যায়।"
        },
        resistantVarieties: {
          en: "Not applicable as a major breeding target; follow local KVK advisory.",
          bn: "প্রধান রোগ নয়; স্থানীয় KVK পরামর্শ অনুসরণ করুন।"
        },
        chemical: {
          en: "Do not apply unverified bactericides; confirm exact pathogen at KVK first.",
          bn: "অযাচাইকৃত ব্যাকটেরিয়ানাশক ব্যবহার করবেন না; আগে KVK-তে রোগ নিশ্চিত করুন।"
        }
      },
      {
        type: "VIRAL",
        name: { en: "Jute Mosaic / Leaf Yellowing Virus", bn: "পাটের মোজাইক ভাইরাস রোগ" },
        pathogen: "Corchorus Golden Mosaic Virus (Begomovirus — Whitefly transmitted)",
        symptoms: {
          en: "Bright yellow-green mosaic mottling and chlorosis on leaves (more frequent on White Jute), reducing photosynthesis and fibre yield.",
          bn: "পাতায় উজ্জ্বল হলুদ-সবুজ ছোপ ও বিবর্ণতা দেখা যায় (সাদা পাটে বেশি হয়), ফলে গাছের বৃদ্ধি ও আঁশের ফলন কমে।"
        },
        favourableConditions: {
          en: "High whitefly vector activity during warm pre-monsoon weather and weed hosts.",
          bn: "উষ্ণ প্রাক-বর্ষা আবহাওয়ায় সাদা মাছির আধিক্য ও আশেপাশের আগাছা।"
        },
        culturalBiological: {
          en: "Uproot mosaic-infected plants during thinning; remove weed hosts; install yellow sticky traps and spray Neem oil against whiteflies.",
          bn: "পাতলাকরণের সময় মোজাইক-আক্রান্ত গাছ তুলে ফেলুন; আগাছা পরিষ্কার রাখুন এবং সাদা মাছি দমনে হলুদ ফাঁদ ও নিম তেল ব্যবহার করুন।"
        },
        resistantVarieties: {
          en: "Tossa jute (C. olitorius) varieties show lower mosaic incidence than White jute; confirm locally with CRIJAF/KVK.",
          bn: "সাদা পাটের তুলনায় তোষা পাটে মোজাইকের প্রাদুর্ভাব কম; স্থানীয় তথ্য CRIJAF/KVK থেকে যাচাই করুন।"
        },
        chemical: {
          en: "No direct antiviral chemical; manage whitefly vectors only if severe.",
          bn: "ভাইরাসের সরাসরি ওষুধ নেই; তীব্র হলে কেবল সাদা মাছি দমন করুন।"
        }
      }
    ],
    varieties: [
      {
        name: "JRO 204 (Suren)",
        crop: { en: "Jute (Tossa)", bn: "তোষা পাট" },
        resistanceType: "TOLERANT",
        target: {
          en: "Premature-Flowering Tolerant (Early March Sowing) + Field Tolerance to Stem Rot — ICAR-CRIJAF",
          bn: "অকাল ফুল-সহনশীল (মার্চে আগাম বপনের উপযোগী) ও কাণ্ড পচা রোগে মাঠ-সহনশীল — ICAR-CRIJAF"
        },
        characteristics: {
          en: "High fibre yield (3.2–3.6 t/ha potential), fine strong golden fibre (TD-2/TD-3 grade), widely preferred in West Bengal.",
          bn: "উচ্চ আঁশ ফলন (৩.২–৩.৬ টন/হেক্টর সম্ভাবনা), মিহি ও শক্ত সোনালি আঁশ, পশ্চিমবঙ্গে অত্যন্ত জনপ্রিয়।"
        },
        region: {
          en: "West Bengal, Bihar, Assam & Odisha Tossa jute belt.",
          bn: "পশ্চিমবঙ্গ, বিহার, আসাম ও ওড়িশার তোষা পাট অঞ্চল।"
        }
      },
      {
        name: "JRO 524 (Navin)",
        crop: { en: "Jute (Tossa)", bn: "তোষা পাট" },
        resistanceType: "TOLERANT",
        target: {
          en: "Premature-Flowering Tolerant & Wide Adaptability — ICAR-CRIJAF",
          bn: "অকাল ফুল-সহনশীল ও বিস্তৃত আবহাওয়ায় নির্ভরযোগ্য — ICAR-CRIJAF"
        },
        characteristics: {
          en: "Classic mega-variety of Eastern India; tolerant to drought spells during early growth, reliable fibre quality.",
          bn: "পূর্ব ভারতের ঐতিহ্যবাহী জনপ্রিয় জাত; প্রাথমিক খরা সহনশীল ও নির্ভরযোগ্য আঁশের মান।"
        },
        region: {
          en: "West Bengal, Assam, Bihar, Odisha & Eastern UP.",
          bn: "পশ্চিমবঙ্গ, আসাম, বিহার, ওড়িশা ও পূর্ব উত্তরপ্রদেশ।"
        }
      },
      {
        name: "JRO 8432 (Shakti)",
        crop: { en: "Jute (Tossa)", bn: "তোষা পাট" },
        resistanceType: "DISEASE_RESISTANT",
        target: {
          en: "Moderately Resistant / Tolerant to Stem Rot & Root Rot — ICAR-CRIJAF",
          bn: "কাণ্ড পচা ও শিকড় পচা রোগে মাঝারি প্রতিরোধী/সহনশীল — ICAR-CRIJAF"
        },
        characteristics: {
          en: "Vigorous tall growth, high fibre yield and good tensile strength.",
          bn: "সতেজ লম্বা বৃদ্ধি, উচ্চ ফলন ও শক্তিশালী আঁশ।"
        },
        region: {
          en: "All Tossa jute growing districts of West Bengal & Eastern India.",
          bn: "পশ্চিমবঙ্গ ও পূর্ব ভারতের তোষা পাট চাষের জেলাসমূহ।"
        }
      },
      {
        name: "JRC 517 / JRC 532 (White Jute)",
        crop: { en: "Jute (White / C. capsularis)", bn: "সাদা পাট" },
        resistanceType: "TOLERANT",
        target: {
          en: "Waterlogging Tolerance (Low-Lying Plots) + Field Tolerance to Stem Rot — ICAR-CRIJAF",
          bn: "নিচু জমির জলবদ্ধতা সহনশীল ও কাণ্ড পচা রোগে সহনশীল — ICAR-CRIJAF"
        },
        characteristics: {
          en: "Suitable for low-lying areas where Tossa jute cannot survive monsoon flooding; fine white-cream fibre.",
          bn: "যে নিচু জমিতে বর্ষায় জল জমে তোষা পাট হয় না, সেখানে চাষের জন্য অত্যন্ত উপযোগী।"
        },
        region: {
          en: "Low-lying flood-prone tracts of Assam, North Bengal & Bihar.",
          bn: "আসাম, উত্তরবঙ্গ ও বিহারের নিচু জলমগ্ন এলাকা।"
        }
      }
    ],
    harvest: {
      maturitySigns: {
        en: "Harvest at 110–120 DAS (small-pod stage) for the ideal balance of high fibre yield and fine quality. Harvesting too early reduces yield; delaying past 125–130 days makes fibre coarse and woody.",
        bn: "১১০–১২০ দিনে (গাছে ছোট ফল এলে) পাট কাটুন—এই সময়ে সর্বোচ্চ ফলন ও মিহি আঁশ পাওয়া যায়। খুব আগে কাটলে ফলন কমে এবং ১৩০ দিনের পর কাটলে আঁশ মোটা ও খসখসে হয়ে যায়।"
      },
      postHarvest: {
        en: "Leave harvested bundles in the field for 2–3 days so leaves shed (returns organic matter to soil!). Use ICAR-CRIJAF improved microbial retting ('CRIJAF Sona' talc formulation) in slow-moving clean water; avoid weighting bundles with mud or banana stems (darkens fibre)—use concrete blocks or sand-filled bags. Retting finishes in 12–15 days (6–7 days faster!), wash cleanly, and sun-dry over bamboo poles for 2–3 days.",
        bn: "কাটা পাটের আঁটি ২–৩ দিন জমিতে রাখলে পাতা ঝরে মাটিতে জৈব সার হিসেবে মেশে। পরিষ্কার মৃদু প্রবহমান জলে ICAR-CRIJAF-এর 'CRIJAF Sona' অণুজীব ব্যবহার করে জাগ দিন; জাগ চাপা দিতে মাটি বা কলাগাছ ব্যবহার করবেন না (এতে আঁশ কালো হয়)—বালির বস্তা বা কংক্রিট ব্লক দিন। ১২–১৫ দিনে পচন সম্পন্ন হলে পরিষ্কার জলে ধুয়ে বাঁশের আড়ায় ২–৩ দিন রোদে শুকান।"
      },
      expectedYield: {
        en: "Tossa Jute (improved practices): 2.5–3.5 t/ha dry fibre (approx. 3.3–4.6 quintals/bigha); White Jute: 2.0–2.8 t/ha.",
        bn: "উন্নত পদ্ধতিতে তোষা পাটের শুকনো আঁশ ২.৫–৩.৫ টন/হেক্টর (বিঘা প্রতি প্রায় ৩.৩–৪.৬ কুইন্টাল) এবং সাদা পাট ২.০–২.৮ টন/হেক্টর।"
      },
      precautions: {
        en: "Never use mud or banana trunks to sink jute bundles (turns golden fibre into low-grade dark 'Shyamla' fibre). Do not over-ret (weakens fibre strength); wash in clean water away from drinking-water sources.",
        bn: "পাট ডোবাতে কখনোই কাদা মাটি বা কলাগাছ দেবেন না (আঁশ কালচে 'শ্যামলা' হয়ে দাম কমে যায়)। অতিরিক্ত পচাবেন না (আঁশের শক্তি নষ্ট হয়) এবং পানীয় জলের উৎস থেকে দূরে পরিষ্কার জলে ধোবেন।"
      }
    }
  }
};

export function getAllCropGuides() {
  return CROP_PRESETS.map((preset) => {
    const detail = CROP_DETAILED_GUIDES[preset.id] || null;
    return {
      ...preset,
      detail
    };
  });
}

export function getCropGuideById(cropId) {
  const preset = CROP_PRESETS.find((c) => c.id === cropId);
  if (!preset) return null;
  return {
    ...preset,
    detail: CROP_DETAILED_GUIDES[preset.id] || null
  };
}
