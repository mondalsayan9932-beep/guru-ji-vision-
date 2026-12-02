// ============================================================================
// GURU JI VISION — AGRI-ENTREPRENEURSHIP ZONE DATA & REUSE HELPERS
// ============================================================================
// Focused on agricultural entrepreneurship, agribusiness ideas, DPR planning,
// verified startup & funding support, official schemes reuse, training reuse,
// market opportunities, real community success stories, and expert guidance.
//
// DATA INTEGRITY POLICY:
// - Zero invented startup stories, fake profits, or unverified promises.
// - Reuses live Firestore + verified seeds from govt-schemes-data.js,
//   skill-zone-data.js, communityPosts, professors, and mandiApiRecords.
// - Every external portal link points exclusively to official Indian govt /
//   institutional domains (gov.in, nic.in, nabard.org, agriclinics.net).
// ============================================================================

import { mergeAgricultureSchemes } from "./govt-schemes-data.js";
import { mergeSkillPrograms } from "./skill-zone-data.js";

export const AGRIBUSINESS_SECTORS = [
  { key: "ALL", en: "All Sectors", bn: "সকল খাত" },
  { key: "PROCESSING", en: "Food Processing & Value Addition", bn: "খাদ্য প্রক্রিয়াকরণ" },
  { key: "INPUTS_NURSERY", en: "Nursery, Seeds & Bio-Inputs", bn: "নার্সারি, বীজ ও জৈব সার" },
  { key: "ALLIED", en: "Dairy, Fisheries & Mushroom", bn: "দুগ্ধ, মৎস্য ও মাশরুম" },
  { key: "AGRITECH_SERVICES", en: "Agri-Tech, CHC & Direct Market", bn: "অ্যাগ্রি-টেক ও বাজার সংযোগ" }
];

export const AGRIBUSINESS_IDEAS = [
  {
    id: "idea-commercial-nursery",
    sector: "INPUTS_NURSERY",
    scale: "Micro to Medium",
    scaleBn: "ক্ষুদ্র থেকে মাঝারি",
    titleEn: "Commercial Plant Nursery & Protected Seedling Unit",
    titleBn: "বাণিজ্যিক উদ্ভিদ নার্সারি ও প্রটেক্টেড চারা উৎপাদন",
    summaryEn: "Raise disease-free vegetable plugs, grafted fruit saplings, floriculture cuttings, and ornamental plants under shade-net or polyhouse structures for local farmers and urban gardens.",
    summaryBn: "শেড-নেট বা পলিহাউসে রোগমুক্ত সবজির চারা, কলমের ফলের চারা, ফুল ও শোভাময় গাছ তৈরি করে স্থানীয় কৃষক ও নার্সারিতে বিক্রয়।",
    requirementsEn: [
      "0.25–1 acre land with clean irrigation water & shade-net/polyhouse",
      "Cocopeat, protrays, certified mother plants & misting setup",
      "State Horticulture Department Nursery Registration & Udyam MSME"
    ],
    requirementsBn: [
      "০.২৫–১ একর জমি, পরিষ্কার সেচের জল ও শেড-নেট/পলিহাউস",
      "কোকোপিট, প্রো-ট্রে, সার্টিফাইড মাদার প্ল্যান্ট ও মিস্টিং ব্যবস্থা",
      "রাজ্য উদ্যানপালন দপ্তরের নার্সারি রেজিস্ট্রেশন ও Udyam MSME"
    ],
    relevantSchemeTag: "MIDH Horticulture Subsidy • ACABC",
    skillCategoryKey: "NURSERY_HORTICULTURE"
  },
  {
    id: "idea-vermicompost-bioinputs",
    sector: "INPUTS_NURSERY",
    scale: "Micro to Small",
    scaleBn: "ক্ষুদ্র উদ্যোগ",
    titleEn: "Vermicompost, Organic Manure & Bio-Input Unit",
    titleBn: "ভার্মিকম্পোস্ট, জৈব সার ও বায়ো-ইনপুট ইউনিট",
    summaryEn: "Convert farm crop residue and cattle dung into graded vermicompost, enriched organic manure, and neem-based botanical inputs for organic farmers, tea gardens, and nurseries.",
    summaryBn: "কৃষি বর্জ্য ও গোবর থেকে মানসম্মত ভার্মিকম্পোস্ট, সমৃদ্ধ জৈব সার ও নিম-ভিত্তিক জৈব উপকরণ তৈরি ও প্যাকেজিং।",
    requirementsEn: [
      "Shaded vermibeds or HDPE vermibags, earthworms (Eisenia fetida), sieving mesh",
      "Moisture & quality testing before bagging in 5 kg / 25 kg / 50 kg packs",
      "Udyam MSME Registration & FCO compliance where applicable"
    ],
    requirementsBn: [
      "ছায়াযুক্ত ভার্মিবেড বা HDPE ব্যাগ, কেঁচো (Eisenia fetida) ও চালনি",
      "প্যাকেজিংয়ের আগে আর্দ্রতা ও মান পরীক্ষা (৫/২৫/৫০ কেজি ব্যাগ)",
      "Udyam MSME নিবন্ধন এবং প্রযোজ্য ক্ষেত্রে FCO নিয়ম অনুসরণ"
    ],
    relevantSchemeTag: "PKVY Organic • NABARD / MUDRA",
    skillCategoryKey: "ORGANIC_NATURAL_FARMING"
  },
  {
    id: "idea-food-processing-pmfme",
    sector: "PROCESSING",
    scale: "Micro to Medium",
    scaleBn: "ক্ষুদ্র থেকে মাঝারি",
    titleEn: "Micro Food Processing & Value-Added Agri Products",
    titleBn: "ক্ষুদ্র খাদ্য প্রক্রিয়াকরণ ও মূল্য সংযোজিত কৃষিপণ্য",
    summaryEn: "Process locally grown turmeric, mustard oil, pulses, rice, pickles, papad, millet snacks, or dehydrated vegetables with hygienic FSSAI-compliant packaging.",
    summaryBn: "স্থানীয় হলুদ-মসলা, সরিষার তেল, ডাল, আচার, পাঁপড়, মিলেট খাবার বা শুকনো সবজি স্বাস্থ্যসম্মত FSSAI প্যাকেজিংয়ে প্রক্রিয়াকরণ।",
    requirementsEn: [
      "Clean food-grade processing room, pulverizer/expeller/sealing machinery",
      "Mandatory FSSAI Registration/License, Udyam MSME & packaging label compliance",
      "Consistent raw material sourcing directly from farmers or FPOs"
    ],
    requirementsBn: [
      "স্বাস্থ্যসম্মত প্রক্রিয়াকরণ ঘর, মেশিন ও সিলিং যন্ত্রপাতি",
      "বাধ্যতামূলক FSSAI রেজিস্ট্রেশন/লাইসেন্স, Udyam ও সঠিক লেবেলিং",
      "কৃষক বা FPO থেকে সরাসরি কাঁচামাল সংগ্রহের ব্যবস্থা"
    ],
    relevantSchemeTag: "PMFME (35% Credit-Linked Subsidy) • AIF",
    skillCategoryKey: "FOOD_PROCESSING_VALUE"
  },
  {
    id: "idea-mushroom-cultivation",
    sector: "ALLIED",
    scale: "Micro / Home-Scale",
    scaleBn: "স্বল্প পুঁজির উদ্যোগ",
    titleEn: "Scientific Mushroom Cultivation & Spawn Supply",
    titleBn: "বৈজ্ঞানিক মাশরুম চাষ ও স্পন (বীজ) উৎপাদন",
    summaryEn: "Low-land indoor cultivation of Oyster, Milky, or Button mushrooms using paddy/wheat straw, with fresh local supply plus dried mushroom powder for longer shelf life.",
    summaryBn: "ধান বা গমের খড় ব্যবহার করে ঘরের ভেতরে অয়েস্টার, মিল্কি বা বাটন মাশরুম চাষ এবং তাজা ও শুকনো মাশরুম বিপণন।",
    requirementsEn: [
      "Clean dark/ventilated room, racks, hygrometer, and certified quality spawn",
      "Hands-on KVK/University training in sterilization & contamination control",
      "Local retail/restaurant tie-up and FSSAI registration for dried packs"
    ],
    requirementsBn: [
      "পরিষ্কার বায়ু-চলাচলযুক্ত ঘর, তাক, আর্দ্রতা মাপার যন্ত্র ও ভালো মানের স্পন",
      "KVK বা বিশ্ববিদ্যালয় থেকে জীবাণুমুক্তকরণ ও চাষের ব্যবহারিক প্রশিক্ষণ",
      "স্থানীয় বাজার/দোকানের সাথে সংযোগ ও শুকনো প্যাকের জন্য FSSAI"
    ],
    relevantSchemeTag: "MIDH Mushroom Unit • KVK Training",
    skillCategoryKey: "AGRI_SKILL_DEV"
  },
  {
    id: "idea-dairy-value-chain",
    sector: "ALLIED",
    scale: "Small to Medium",
    scaleBn: "ছোট থেকে মাঝারি",
    titleEn: "Modern Dairy Farming, Paneer/Ghee & Fodder Enterprise",
    titleBn: "আধুনিক দুগ্ধ খামার, পনির-ঘি ও পশুখাদ্য উদ্যোগ",
    summaryEn: "Scientific dairy unit paired with green fodder cultivation (silage/hydroponic fodder) and value-added milk products like dahi, paneer, and ghee for higher margins.",
    summaryBn: "সবুজ গো-খাদ্য ও সাইলেজ চাষের সাথে বৈজ্ঞানিক দুগ্ধ খামার এবং দই, পনির ও ঘি তৈরির মাধ্যমে বাড়তি আয়।",
    requirementsEn: [
      "Ventilated cattle shed, veterinary vaccination schedule & clean cold chain",
      "Chaff cutter, milking hygiene, balanced ration & breeding records",
      "Dairy cooperative linkage or FSSAI license for direct retail products"
    ],
    requirementsBn: [
      "আলো-বাতাসযুক্ত গোয়ালঘর, নিয়মিত টিকাকরণ ও দুধ ঠান্ডা রাখার ব্যবস্থা",
      "চ্যাফ কাটার, স্বাস্থ্যসম্মত দোহন ও সুষম পশুখাদ্য ব্যবস্থাপনা",
      "দুগ্ধ সমবায় বা সরাসরি বিক্রয়ের জন্য FSSAI লাইসেন্স"
    ],
    relevantSchemeTag: "KCC Animal Husbandry • NLM • AHIDF",
    skillCategoryKey: "DAIRY_LIVESTOCK"
  },
  {
    id: "idea-fisheries-aquaculture",
    sector: "ALLIED",
    scale: "Small to Medium",
    scaleBn: "ছোট থেকে মাঝারি",
    titleEn: "Composite Aquaculture, Fish Seed Hatchery & Biofloc",
    titleBn: "মিশ্র মৎস্য চাষ, মাছের পোনা উৎপাদন ও বায়োফ্লক",
    summaryEn: "Scientific pond management, quality fingerling rearing, or recirculating/biofloc aquaculture paired with water-quality monitoring and local mandi supply.",
    summaryBn: "বৈজ্ঞানিক পুকুর ব্যবস্থাপনা, মানসম্মত মাছের পোনা উৎপাদন বা বায়োফ্লক প্রযুক্তিতে মাছ চাষ ও বাজারজাতকরণ।",
    requirementsEn: [
      "Owned or leased pond / biofloc tank with reliable water & aeration",
      "pH, dissolved oxygen & ammonia testing kit + quality fish feed",
      "District Fisheries Office registration for PMMSY assistance"
    ],
    requirementsBn: [
      "নিজস্ব বা লিজ নেওয়া পুকুর / বায়োফ্লক ট্যাংক ও অক্সিজেন ব্যবস্থা",
      "জলের pH, দ্রবীভূত অক্সিজেন পরীক্ষা কিট ও ভালো মানের মাছের খাবার",
      "PMMSY সহায়তার জন্য জেলা মৎস্য দপ্তরে নিবন্ধন"
    ],
    relevantSchemeTag: "PMMSY Fisheries Subsidy • Fisheries KCC",
    skillCategoryKey: "POULTRY_FISHERIES"
  },
  {
    id: "idea-chc-agritech",
    sector: "AGRITECH_SERVICES",
    scale: "Small to Medium",
    scaleBn: "সেবাভিত্তিক উদ্যোগ",
    titleEn: "Custom Hiring Centre (CHC), Soil Testing & Agri-Drone Service",
    titleBn: "কাস্টম হায়ারিং সেন্টার (CHC), মাটি পরীক্ষা ও ড্রোন পরিষেবা",
    summaryEn: "Offer affordable on-demand farm machinery rentals (power tiller, rotavator, transplanter, harvester), rapid soil testing, or DGCA-certified agri-drone spraying to nearby villages.",
    summaryBn: "আশেপাশের কৃষকদের জন্য ভাড়ায় আধুনিক কৃষি যন্ত্রপাতি, মাটি পরীক্ষা বা DGCA অনুমোদিত কৃষি ড্রোন স্প্রে পরিষেবা।",
    requirementsEn: [
      "Local crop-calendar demand survey & operator maintenance training",
      "DGCA Remote Pilot Certificate mandatory for any commercial drone service",
      "Village-level service booking schedule & transparent per-acre/bigha rates"
    ],
    requirementsBn: [
      "স্থানীয় ফসলের মরসুম অনুযায়ী চাহিদা সমীক্ষা ও যন্ত্র রক্ষণাবেক্ষণ দক্ষতা",
      "বাণিজ্যিক ড্রোন পরিষেবার জন্য DGCA রিমোট পাইলট সার্টিফিকেট বাধ্যতামূলক",
      "স্বচ্ছ একর/বিঘা প্রতি ভাড়ার তালিকা ও বুকিং ব্যবস্থা"
    ],
    relevantSchemeTag: "SMAM Machinery Bank • Namo Drone Didi • AIF",
    skillCategoryKey: "DIGITAL_AGRI_TECH"
  },
  {
    id: "idea-fpo-grading-d2c",
    sector: "AGRITECH_SERVICES",
    scale: "Group / FPO / Startup",
    scaleBn: "সম্মিলিত FPO / স্টার্টআপ",
    titleEn: "FPO Aggregation, Cleaning-Grading Packhouse & Direct Marketing",
    titleBn: "FPO ফসল সংগ্রহ, গ্রেডিং প্যাকহাউস ও সরাসরি বিপণন",
    summaryEn: "Aggregate produce from smallholder farmers via an FPO or agri-enterprise, perform cleaning, sorting, grading, and moisture checks, and sell directly on e-NAM, institutional buyers, or D2C channels.",
    summaryBn: "ক্ষুদ্র কৃষকদের ফসল সংগ্রহ করে বাছাই-গ্রেডিং ও প্যাকেজিংয়ের মাধ্যমে e-NAM বা সরাসরি ক্রেতাদের কাছে ন্যায্য দামে বিক্রয়।",
    requirementsEn: [
      "FPO incorporation (Company Act / Cooperative) or Proprietorship/LLP",
      "Weighing, grading, storage facility & e-NAM / APMC trader registration",
      "Transparent farmer procurement pricing & digital bookkeeping"
    ],
    requirementsBn: [
      "FPO নিবন্ধন অথবা প্রোপ্রাইটরশিপ/LLP ব্যবসা নিবন্ধন",
      "ওজন, গ্রেডিং, গুদামজাতকরণ ও e-NAM / মান্ডি নিবন্ধন",
      "স্বচ্ছ ক্রয়মূল্য এবং ডিজিটাল আয়-ব্যয় হিসাব"
    ],
    relevantSchemeTag: "10,000 FPO Scheme • AIF • e-NAM",
    skillCategoryKey: "ENTREPRENEURSHIP_BUSINESS"
  }
];

export const AGRIBUSINESS_PLAN_STEPS = [
  {
    step: "01",
    titleEn: "Validate Local Demand & Crop / Product Fit",
    titleBn: "স্থানীয় চাহিদা ও উপযুক্ত পণ্য যাচাই",
    bodyEn: "Survey local mandis, retailers, hostels, and neighbouring villages before investing. Confirm raw material availability across seasons and check current mandi prices.",
    bodyBn: "বিনিয়োগের আগে স্থানীয় বাজার, খুচরা বিক্রেতা ও মরসুম অনুযায়ী কাঁচামালের প্রাপ্যতা যাচাই করুন।"
  },
  {
    step: "02",
    titleEn: "Prepare a Bankable Detailed Project Report (DPR)",
    titleBn: "ব্যাংক-গ্রহণযোগ্য প্রজেক্ট রিপোর্ট (DPR) তৈরি",
    bodyEn: "Document fixed capital (land/shed/machinery), working capital (raw materials, power, wages, packaging), expected monthly output, conservative selling price, and loan repayment schedule.",
    bodyBn: "স্থায়ী মূলধন (যন্ত্রপাতি/শেড), চলতি মূলধন (কাঁচামাল/মজুরি/বিদ্যুৎ), উৎপাদন ক্ষমতা এবং ঋণ পরিশোধের হিসাব পরিষ্কারভাবে লিখুন।"
  },
  {
    step: "03",
    titleEn: "Complete Mandatory Official Registrations",
    titleBn: "প্রয়োজনীয় সরকারি নিবন্ধন সম্পন্ন করুন",
    bodyEn: "Register free on Udyam MSME portal, obtain FSSAI for any food/dairy/honey/spice product, state agriculture licenses for seed/fertilizer/pesticide retail, and a dedicated business bank account.",
    bodyBn: "Udyam MSME পোর্টালে বিনামূল্যে নিবন্ধন, খাদ্য পণ্যের জন্য FSSAI, এবং বীজ-সার ব্যবসার জন্য রাজ্য কৃষি দপ্তরের লাইসেন্স নিন।"
  },
  {
    step: "04",
    titleEn: "Build Unit Economics, Quality & Risk Controls",
    titleBn: "লাভ-ক্ষতির হিসাব, মান নিয়ন্ত্রণ ও ঝুঁকি ব্যবস্থাপনা",
    bodyEn: "Keep at least 3 months of working capital reserve, test product quality/moisture/hygiene consistently, insure livestock/machinery/stock, and track every rupee using private books.",
    bodyBn: "অন্তত ৩ মাসের চলতি মূলধন হাতে রাখুন, পণ্যের মান বজায় রাখুন, বীমা করান এবং প্রতিদিনের আয়-ব্যয় সঠিকভাবে নথিভুক্ত করুন।"
  }
];

export const AGRIBUSINESS_REGISTRATIONS = [
  {
    name: "Udyam MSME Registration",
    purposeEn: "Free Government of India registration for micro, small & medium agri-enterprises to access priority-sector credit and subsidies.",
    purposeBn: "ক্ষুদ্র ও মাঝারি কৃষি উদ্যোগের জন্য বিনামূল্যে ভারত সরকারের নিবন্ধন ও ব্যাংক ঋণ সুবিধা।",
    url: "https://udyamregistration.gov.in/"
  },
  {
    name: "FSSAI FoSCoS Portal",
    purposeEn: "Mandatory registration/license for food processing, spices, honey, dairy, pickles, edible oil, and packaged agri-foods.",
    purposeBn: "খাদ্য প্রক্রিয়াকরণ, মসলা, মধু, দুগ্ধজাত পণ্য ও প্যাকেটজাত কৃষিপণ্যের জন্য বাধ্যতামূলক লাইসেন্স।",
    url: "https://foscos.fssai.gov.in/"
  },
  {
    name: "JanSamarth Credit Portal",
    purposeEn: "Unified Government of India portal to check eligibility and apply online for credit-linked agricultural & business loan schemes.",
    purposeBn: "সরকারি ভর্তুকিযুক্ত কৃষি ও ব্যবসা ঋণের যোগ্যতা যাচাই ও অনলাইন আবেদনের একক সরকারি পোর্টাল।",
    url: "https://www.jansamarth.in/"
  },
  {
    name: "e-NAM National Agriculture Market",
    purposeEn: "Pan-India electronic trading portal connecting APMC mandis for transparent price discovery and FPO/farmer selling.",
    purposeBn: "সারা ভারতের মান্ডি সংযোগকারী সরকারি অনলাইন কৃষি বাজার পোর্টাল।",
    url: "https://www.enam.gov.in/"
  }
];

export const AGRIBUSINESS_FUNDING_PROGRAMS = [
  {
    id: "fund-rkvy-raftaar",
    nameEn: "RKVY-RAFTAAR — Agri-Business Incubation & Startup Grants",
    nameBn: "RKVY-RAFTAAR — কৃষি স্টার্টআপ ইনকিউবেশন ও অনুদান",
    agency: "Department of Agriculture & Farmers Welfare (MoA&FW), Govt. of India",
    supportEn: "Structured mentorship, prototyping support, and grant-in-aid via designated Knowledge Partners (KPs) and RKVY-RAFTAAR Agribusiness Incubators (RABIs) for pre-seed and seed-stage agri-startups.",
    supportBn: "নির্ধারিত কৃষি ইনকিউবেটর (RABI)-র মাধ্যমে প্রি-সিড ও সিড পর্যায়ের কৃষি স্টার্টআপগুলোর জন্য মেন্টরশিপ ও সরকারি অনুদান সহায়তা।",
    eligibilityEn: "Indian agri-entrepreneurs, B.Sc/M.Sc Agriculture graduates, and registered early-stage agri-startups selected by RABI cohorts.",
    eligibilityBn: "কৃষি শিক্ষার্থী, স্নাতক ও প্রাথমিক পর্যায়ের ভারতীয় কৃষি স্টার্টআপ (RABI নির্বাচনের ভিত্তিতে)।",
    portalUrl: "https://rkvy.da.gov.in/"
  },
  {
    id: "fund-aif",
    nameEn: "Agriculture Infrastructure Fund (AIF)",
    nameBn: "অ্যাগ্রিকালচার ইনফ্রাস্ট্রাকচার ফান্ড (AIF)",
    agency: "Ministry of Agriculture & Farmers Welfare / Participating Banks",
    supportEn: "Medium-to-long-term debt financing for post-harvest infrastructure (packhouses, grading units, cold storage, warehouses, primary processing) with 3% p.a. interest subvention (up to ₹2 crore limit) and CGTMSE credit guarantee coverage as per official norms.",
    supportBn: "গুদাম, কোল্ড স্টোরেজ, গ্রেডিং ইউনিট ও প্রাথমিক প্রক্রিয়াকরণ পরিকাঠামোর জন্য দীর্ঘমেয়াদি ব্যাংক ঋণে বার্ষিক ৩% সুদ ভর্তুকি ও ক্রেডিট গ্যারান্টি (সরকারি নিয়ম অনুযায়ী)।",
    eligibilityEn: "Farmers, FPOs, PACS, SHGs, Joint Liability Groups, Agri-entrepreneurs, and Startups.",
    eligibilityBn: "কৃষক, FPO, PACS, SHG, কৃষি উদ্যোক্তা ও স্টার্টআপ।",
    portalUrl: "https://agriinfra.dac.gov.in/"
  },
  {
    id: "fund-acabc",
    nameEn: "Agri-Clinics & Agri-Business Centres (ACABC)",
    nameBn: "অ্যাগ্রি-ক্লিনিক ও অ্যাগ্রি-বিজনেস সেন্টার (ACABC)",
    agency: "MANAGE Hyderabad & NABARD (Ministry of Agriculture)",
    supportEn: "Free residential entrepreneurship training for agriculture graduates plus back-ended composite subsidy through NABARD on bank-sanctioned agribusiness projects (higher subsidy bracket for women, SC/ST, and NE/hilly regions as per official guidelines).",
    supportBn: "কৃষি স্নাতকদের জন্য বিনামূল্যে আবাসিক উদ্যোক্তা প্রশিক্ষণ এবং ব্যাংক-অনুমোদিত কৃষি প্রকল্পে NABARD-এর মাধ্যমে সরকারি ভর্তুকি।",
    eligibilityEn: "Graduates in Agriculture & allied subjects, Agriculture Diploma holders, and eligible biological science graduates.",
    eligibilityBn: "কৃষি ও আনুষঙ্গিক বিষয়ে স্নাতক, কৃষি ডিপ্লোমাধারী ও যোগ্য বিজ্ঞান স্নাতক।",
    portalUrl: "https://www.agriclinics.net/"
  },
  {
    id: "fund-pmfme",
    nameEn: "PMFME — PM Formalisation of Micro Food Processing Enterprises",
    nameBn: "PMFME — ক্ষুদ্র খাদ্য প্রক্রিয়াকরণ উদ্যোগ প্রকল্প",
    agency: "Ministry of Food Processing Industries (MoFPI)",
    supportEn: "Credit-linked capital subsidy (35% of eligible project cost up to ₹10 lakh ceiling for individual micro enterprises), seed capital for SHG members, and branding/marketing support for FPOs/SHGs.",
    supportBn: "ব্যক্তিগত ক্ষুদ্র খাদ্য প্রক্রিয়াকরণ ইউনিটে ৩৫% ঋণ-সংযুক্ত ভর্তুকি (সরকারি সীমা অনুযায়ী) এবং SHG/FPO-র জন্য সিড ক্যাপিটাল ও ব্র্যান্ডিং সহায়তা।",
    eligibilityEn: "Individual micro food entrepreneurs, SHGs, FPOs, and producer cooperatives.",
    eligibilityBn: "ব্যক্তিগত ক্ষুদ্র খাদ্য উদ্যোক্তা, স্বনির্ভর গোষ্ঠী (SHG), FPO ও সমবায় সমিতি।",
    portalUrl: "https://pmfme.mofpi.gov.in/"
  },
  {
    id: "fund-mudra-startup",
    nameEn: "PM MUDRA Yojana (PMMY) & Startup India Recognition",
    nameBn: "প্রধানমন্ত্রী মুদ্রা যোজনা (PMMY) ও স্টার্টআপ ইন্ডিয়া",
    agency: "Dept. of Financial Services / DPIIT, Govt. of India",
    supportEn: "Collateral-free institutional micro-enterprise loans under Shishu, Kishore, and Tarun categories via scheduled banks/NBFCs, plus DPIIT Startup India recognition for innovative agri-tech ventures.",
    supportBn: "ব্যাংকের মাধ্যমে জামানতবিহীন ক্ষুদ্র ব্যবসা ঋণ (শিশু, কিশোর, তরুণ) এবং উদ্ভাবনী অ্যাগ্রি-টেক উদ্যোগের জন্য DPIIT স্টার্টআপ স্বীকৃতি।",
    eligibilityEn: "Non-corporate small/micro agribusinesses and DPIIT-eligible startups.",
    eligibilityBn: "ক্ষুদ্র কৃষি ব্যবসা ও DPIIT নিয়ম অনুযায়ী যোগ্য স্টার্টআপ।",
    portalUrl: "https://www.startupindia.gov.in/"
  }
];

const ENTREPRENEUR_SCHEME_CATEGORIES = new Set([
  "AGRI_ENTREPRENEURSHIP",
  "FPO",
  "AGRI_MARKETING",
  "STORAGE_COLD_CHAIN",
  "AGRI_LOANS_CREDIT",
  "TRAINING_SKILL",
  "HORTICULTURE",
  "DAIRY_FARMING",
  "FISHERIES_AQUACULTURE"
]);

export function getAgriEntrepreneurshipSchemes(firestoreSchemes = []) {
  const merged = mergeAgricultureSchemes(firestoreSchemes || [], false);
  return merged.filter((s) => {
    if (ENTREPRENEUR_SCHEME_CATEGORIES.has(s.category)) return true;
    const secondary = Array.isArray(s.secondaryCategories) ? s.secondaryCategories : [];
    return secondary.some((c) => ENTREPRENEUR_SCHEME_CATEGORIES.has(c));
  });
}

const ENTREPRENEUR_SKILL_CATEGORIES = new Set([
  "ENTREPRENEURSHIP_BUSINESS",
  "FOOD_PROCESSING_VALUE",
  "NURSERY_HORTICULTURE",
  "ORGANIC_NATURAL_FARMING",
  "DIGITAL_AGRI_TECH",
  "FINANCIAL_LITERACY",
  "GOVT_TRAINING_PROGRAMS"
]);

export function getAgriEntrepreneurshipSkillPrograms(firestorePrograms = []) {
  const merged = mergeSkillPrograms(firestorePrograms || [], false);
  return merged.filter((p) => ENTREPRENEUR_SKILL_CATEGORIES.has(p.category));
}

export function getRealEntrepreneurSuccessStories(communityPosts = [], isAdmin = false) {
  return (Array.isArray(communityPosts) ? communityPosts : []).filter((p) => {
    if (!p) return false;
    if (!isAdmin && p.status && p.status !== "ACTIVE") return false;
    const cat = String(p.category || p.topic || "").toUpperCase();
    const circle = String(p.circle || "").toUpperCase();
    return (
      cat === "SUCCESS_STORIES" ||
      cat === "AGRI_BUSINESS" ||
      cat === "AGRIBUSINESS" ||
      cat === "ENTREPRENEURSHIP" ||
      circle === "ENTREPRENEURSHIP"
    );
  });
}

export function calculateAgribusinessEstimate({
  fixedCost = 150000,
  monthlyOperatingCost = 25000,
  monthlyRevenue = 45000
} = {}) {
  const fixed = Math.max(0, Number(fixedCost) || 0);
  const op = Math.max(0, Number(monthlyOperatingCost) || 0);
  const rev = Math.max(0, Number(monthlyRevenue) || 0);
  const monthlyNet = rev - op;
  const workingReserve = op * 3;
  const totalCapitalNeeded = fixed + workingReserve;
  const breakEvenMonths = monthlyNet > 0 && fixed > 0 ? Math.ceil(fixed / monthlyNet) : null;
  const annualNet = monthlyNet * 12;
  const annualRoiPct = totalCapitalNeeded > 0 && annualNet > 0
    ? Math.round((annualNet / totalCapitalNeeded) * 100)
    : null;

  return {
    fixed,
    op,
    rev,
    monthlyNet,
    workingReserve,
    totalCapitalNeeded,
    breakEvenMonths,
    annualNet,
    annualRoiPct
  };
}
