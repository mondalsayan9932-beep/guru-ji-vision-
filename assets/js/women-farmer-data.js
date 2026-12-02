// ============================================================================
// GURU JI VISION — WOMEN FARMER ZONE DATA & SCHEME INTEGRATION (PHASE 6)
// ============================================================================
// Module: Women Farmer Zone | নারী কৃষক সহায়তা কেন্দ্র
// IMPORTANT:
// - Reuses Phase 5's verified agriculture scheme database directly (NO duplication).
// - Accurately distinguishes officially women-dedicated schemes from general
//   agricultural schemes for which women farmers are eligible or receive priority.
// - Never falsely describes a general scheme as women-exclusive.
// - Never invents unverified local event dates or institutional claims.
// ============================================================================

import {
  mergeAgricultureSchemes,
  filterAgricultureSchemes
} from "./govt-schemes-data.js";

// Schemes whose official Central/State government rules specifically dedicate
// eligibility to women farmers / women Self Help Groups (SHGs).
export const OFFICIALLY_WOMEN_DEDICATED_SCHEME_IDS = new Set([
  "mksp-day-nrlm",
  "wb-anandadhara-wbsrlm",
  "namo-drone-didi"
]);

// General schemes that are open to eligible farmers regardless of gender,
// where official guidelines explicitly provide enhanced subsidy/priority for women.
export const WOMEN_PRIORITY_ENHANCED_SCHEME_IDS = new Set([
  "pmmsy-fisheries", // Up to 60% subsidy for women/SC/ST vs 40% general
  "smam-machinery", // Higher assistance brackets for women/SC/ST/small farmers
  "pmfme-micro-food-processing", // Dedicated Seed Capital for Women SHG members
  "fpo-10000" // Special encouragement for women-led FPOs under the 10,000 FPO scheme
]);

// International Recognition Banner (Verified UNGA Resolution A/RES/78/279 & FAO)
export const INTERNATIONAL_WOMEN_FARMER_BANNER = Object.freeze({
  badgeEn: "International Year of the Woman Farmer (2026) • UN & FAO",
  badgeBn: "আন্তর্জাতিক নারী কৃষক বর্ষ (২০২৬) • জাতিসংঘ ও FAO",
  titleEn: "Recognizing Women Farmers & Agri-Leaders Around the World",
  titleBn: "কৃষি ও খাদ্য নিরাপত্তায় নারী কৃষকদের অবদানের আন্তর্জাতিক স্বীকৃতি",
  bodyEn: "The United Nations General Assembly (Resolution A/RES/78/279) declared 2026 as the International Year of the Woman Farmer, led by the Food and Agriculture Organization (FAO), to spotlight women's vital contributions across crop farming, dairy, fisheries, horticulture, and rural food systems.",
  bodyBn: "জাতিসংঘের সাধারণ পরিষদ (প্রস্তাব A/RES/78/279) ২০২৬ সালকে 'আন্তর্জাতিক নারী কৃষক বর্ষ' হিসেবে ঘোষণা করেছে (FAO-র নেতৃত্বে), যাতে ফসল চাষ, পশুপালন, মৎস্য, উদ্যানপালন ও খাদ্য নিরাপত্তায় নারী কৃষকদের গুরুত্বপূর্ণ ভূমিকা বিশ্বজুড়ে সম্মানিত হয়।",
  noteEn: "Informational reference only — please verify local government workshops or state programmes directly on official portals.",
  noteBn: "তথ্যমূলক বার্তা — স্থানীয় সরকারি প্রশিক্ষণ বা কর্মসূচির তারিখ সরাসরি সরকারি পোর্টালে যাচাই করুন।",
  officialUrl: "https://www.fao.org/",
  officialLabelEn: "FAO Official Portal",
  officialLabelBn: "FAO সরকারি পোর্টাল"
});

// ----------------------------------------------------------------------------
// ALL 11 WOMEN FARMER DISCUSSION CATEGORIES (Bilingual EN + Simple BN)
// ----------------------------------------------------------------------------
export const WOMEN_DISCUSSION_CATEGORIES = [
  { key: "ALL", en: "All Topics", bn: "সব বিষয়" },
  { key: "CROP_CULTIVATION", en: "Crop Cultivation", bn: "ফসল চাষ" },
  { key: "DISEASE_PEST", en: "Crop Disease & Pest Problems", bn: "রোগ ও পোকা সমস্যা" },
  { key: "GOVT_SCHEMES", en: "Government Schemes", bn: "সরকারি প্রকল্প" },
  { key: "WOMEN_RIGHTS", en: "Women Farmer Rights", bn: "নারী কৃষক অধিকার" },
  { key: "AGRI_TRAINING", en: "Agricultural Training", bn: "কৃষি প্রশিক্ষণ" },
  { key: "AGRI_BUSINESS", en: "Agricultural Business", bn: "কৃষি ব্যবসা ও উদ্যোগ" },
  { key: "HORTICULTURE", en: "Horticulture", bn: "উদ্যানপালন (ফল-সবজি-ফুল)" },
  { key: "DAIRY_LIVESTOCK", en: "Dairy & Livestock", bn: "দুগ্ধ ও পশুপালন" },
  { key: "FISHERIES", en: "Fisheries", bn: "মৎস্য চাষ" },
  { key: "SUCCESS_STORIES", en: "Success Stories", bn: "সাফল্যের গল্প" },
  { key: "GENERAL", en: "General Discussion", bn: "সাধারণ আলোচনা" }
];

export const WOMEN_DISCUSSION_POST_CATEGORIES = WOMEN_DISCUSSION_CATEGORIES.filter((c) => c.key !== "ALL");

export function getDiscussionCategoryMeta(key) {
  return WOMEN_DISCUSSION_CATEGORIES.find((c) => c.key === key) || WOMEN_DISCUSSION_CATEGORIES[WOMEN_DISCUSSION_CATEGORIES.length - 1];
}

// ----------------------------------------------------------------------------
// ALL 15 WOMEN FARMER ZONE DASHBOARD RESOURCE CARDS (Bilingual EN + Simple BN)
// ----------------------------------------------------------------------------
export const WOMEN_FARMER_DASHBOARD_AREAS = [
  {
    id: "women_schemes",
    group: "SCHEMES_AND_BENEFITS",
    en: "Women Farmer Government Schemes",
    bn: "নারী কৃষকদের সরকারি প্রকল্প",
    descEn: "Verified women-dedicated schemes (MKSP / DAY-NRLM, Namo Drone Didi) plus general Central & State schemes open to women farmers.",
    descBn: "নারী কৃষকদের জন্য নির্ধারিত সরকারি প্রকল্প (MKSP, নমো ড্রোন দিদি) এবং নারীদের জন্য উন্মুক্ত কেন্দ্রীয় ও রাজ্য প্রকল্প।",
    badgeEn: "Verified Schemes",
    badgeBn: "যাচাইকৃত প্রকল্প",
    actionType: "wf-schemes",
    actionValue: "WOMEN_DEDICATED"
  },
  {
    id: "farmer_benefits",
    group: "SCHEMES_AND_BENEFITS",
    en: "Farmer Benefits & Assistance",
    bn: "কৃষক সহায়তা ও ভাতা",
    descEn: "Income support (PM-KISAN, Krishak Bandhu), crop insurance (PMFBY, Bangla Shasya Bima) & input subsidies for eligible women farmers.",
    descBn: "আর্থিক সহায়তা (পিএম-কিষাণ, কৃষক বন্ধু), ফসল বীমা (বাংলা শস্য বীমা, PMFBY) ও কৃষি ভর্তুকির তথ্য।",
    badgeEn: "Income & Insurance",
    badgeBn: "ভাতা ও বীমা",
    actionType: "wf-schemes",
    actionValue: "ALL"
  },
  {
    id: "agri_training",
    group: "SKILLS_AND_ENTERPRISE",
    en: "Agricultural Training",
    bn: "কৃষি ও দক্ষতা প্রশিক্ষণ",
    descEn: "KVK / ATMA free farmer field schools, Krishi Sakhi training, soil testing, mushroom & nursery workshops.",
    descBn: "কেভিকে (KVK) ও আত্মা (ATMA) বিনামূল্যে কৃষি প্রশিক্ষণ, কৃষি সখী প্রশিক্ষণ, মাটি পরীক্ষা ও নার্সারি শিক্ষা।",
    badgeEn: "KVK & ATMA",
    badgeBn: "বিনামূল্যে প্রশিক্ষণ",
    actionType: "wf-discussion",
    actionValue: "AGRI_TRAINING"
  },
  {
    id: "women_fpo",
    group: "SKILLS_AND_ENTERPRISE",
    en: "Women-led FPO Information",
    bn: "নারী পরিচালিত FPO (কৃষক উৎপাদক সংস্থা)",
    descEn: "How women farmers form Farmer Producer Organizations (FPOs) for bulk seed purchase, grading, branding & fair market prices.",
    descBn: "নারী কৃষকদের সমবায় ও FPO গঠনের নিয়ম, যৌথভাবে বীজ-সার ক্রয় ও ফসলের ন্যায্য বাজারদর পাওয়ার উপায়।",
    badgeEn: "Collective Power",
    badgeBn: "সম্মিলিত উদ্যোগ",
    actionType: "wf-rights",
    actionValue: "fpo"
  },
  {
    id: "agri_entrepreneurship",
    group: "SKILLS_AND_ENTERPRISE",
    en: "Agricultural Entrepreneurship",
    bn: "কৃষি উদ্যোক্তা উন্নয়ন",
    descEn: "Food processing (PMFME), seed production, organic compost, honeybee keeping, floriculture & rural agri-startups.",
    descBn: "খাদ্য প্রক্রিয়াকরণ (PMFME), বীজ উৎপাদন, জৈব সার, মৌমাছি পালন, ফুল চাষ ও গ্রামীণ কৃষি উদ্যোগ।",
    badgeEn: "Agri-Startups",
    badgeBn: "নতুন ব্যবসা",
    actionType: "wf-discussion",
    actionValue: "AGRI_BUSINESS"
  },
  {
    id: "credit_finance",
    group: "SCHEMES_AND_BENEFITS",
    en: "Credit & Financial Assistance",
    bn: "কৃষি ঋণ ও আর্থিক সহায়তা",
    descEn: "Kisan Credit Card (KCC) with interest subvention, SHG bank linkage loans, and low-interest working capital for women farmers.",
    descBn: "কিষাণ ক্রেডিট কার্ড (KCC), স্বনির্ভর গোষ্ঠী (SHG) ব্যাংক ঋণ এবং কম সুদে কৃষি ঋণের সঠিক তথ্য।",
    badgeEn: "KCC & SHG Credit",
    badgeBn: "কম সুদে ঋণ",
    actionType: "wf-scheme-cat",
    actionValue: "AGRI_LOANS_CREDIT"
  },
  {
    id: "shg_livelihood",
    group: "SKILLS_AND_ENTERPRISE",
    en: "SHG & Livelihood Programmes",
    bn: "স্বনির্ভর গোষ্ঠী (SHG) ও জীবিকা প্রকল্প",
    descEn: "DAY-NRLM, Mahila Kisan Sashaktikaran Pariyojana (MKSP), West Bengal Anandadhara & Lakhpati Didi livelihood pathways.",
    descBn: "DAY-NRLM, মহিলা কিষাণ সশক্তিকরণ প্রকল্প (MKSP), পশ্চিমবঙ্গ আনন্দধারা ও স্বনির্ভর গোষ্ঠীর জীবিকা সহায়তা।",
    badgeEn: "SHG & Anandadhara",
    badgeBn: "স্বনির্ভর গোষ্ঠী",
    actionType: "wf-scheme-detail",
    actionValue: "wb-anandadhara-wbsrlm"
  },
  {
    id: "crop_cultivation",
    group: "FARMING_SECTORS",
    en: "Crop Cultivation Resources",
    bn: "ফসল চাষ ও আধুনিক পদ্ধতি",
    descEn: "ICAR crop guides (Paddy, Wheat, Potato, Mustard, Vegetables), disease/pest IPM & NPK fertilizer calculator.",
    descBn: "ধান, গম, আলু, সরিষা ও সবজি চাষের আধুনিক নিয়ম, রোগ-পোকা দমন এবং সার পরিমাপক।",
    badgeEn: "Crop Guides",
    badgeBn: "চাষের নিয়ম",
    actionType: "route",
    actionValue: "farmer"
  },
  {
    id: "horticulture",
    group: "FARMING_SECTORS",
    en: "Horticulture",
    bn: "উদ্যানপালন (ফল, সবজি, ফুল ও মসলা)",
    descEn: "MIDH subsidies for protected cultivation, kitchen gardens, fruit orchards, nursery raising & post-harvest cold storage.",
    descBn: "ফল বাগান, সবজি চাষ, ফুল চাষ, নার্সারি ও পলিহাউসের জন্য MIDH প্রকল্প ও চাষের আলোচনা।",
    badgeEn: "MIDH & Nurseries",
    badgeBn: "উদ্যানপালন",
    actionType: "wf-scheme-cat",
    actionValue: "HORTICULTURE"
  },
  {
    id: "dairy_livestock",
    group: "FARMING_SECTORS",
    en: "Dairy & Livestock",
    bn: "দুগ্ধ ও পশুপালন",
    descEn: "KCC for Animal Husbandry, National Livestock Mission (poultry/goat/piggery), dairy cooperatives & livestock insurance.",
    descBn: "গবাদি পশু, হাঁস-মুরগি, ছাগল পালন, দুগ্ধ সমবায়, পশু KCC ঋণ ও NLM ভর্তুকির তথ্য।",
    badgeEn: "Dairy & Poultry",
    badgeBn: "পশুপালন",
    actionType: "wf-scheme-cat",
    actionValue: "DAIRY_FARMING"
  },
  {
    id: "fisheries",
    group: "FARMING_SECTORS",
    en: "Fisheries",
    bn: "মৎস্য চাষ ও জলসম্পদ",
    descEn: "PMMSY (up to 60% subsidy for women beneficiaries under official rules), pond aquaculture, ornamental fish & fisherwomen KCC.",
    descBn: "PMMSY প্রকল্পে নারী মৎস্যচাষিদের জন্য সরকারি নিয়মে ৬০% পর্যন্ত ভর্তুকি, পুকুর মাছ চাষ ও মৎস্য KCC।",
    badgeEn: "PMMSY • 60% Women Subsidy",
    badgeBn: "মৎস্য ভর্তুকি",
    actionType: "wf-scheme-cat",
    actionValue: "FISHERIES_AQUACULTURE"
  },
  {
    id: "agri_business",
    group: "SKILLS_AND_ENTERPRISE",
    en: "Agricultural Business Guidance",
    bn: "কৃষি ব্যবসা ও বিপণন সহায়তা",
    descEn: "Direct mandi price tracking (AGMARKNET), grading, packaging, FSSAI registration basics & selling through e-NAM.",
    descBn: "সরাসরি মান্ডি বাজারদর জানা, ফসল বাছাই-প্যাকেজিং, FSSAI নথি ও e-NAM অনলাইন বিক্রয় নির্দেশিকা।",
    badgeEn: "Market & e-NAM",
    badgeBn: "বাজার ও বিপণন",
    actionType: "wf-rights",
    actionValue: "business"
  },
  {
    id: "women_rights",
    group: "RIGHTS_AND_COMMUNITY",
    en: "Women Farmer Rights",
    bn: "নারী কৃষকদের অধিকার ও সচেতনতা",
    descEn: "Equal access to agricultural schemes, land inheritance awareness (Hindu Succession Amendment Act 2005), joint patta & equal wages.",
    descBn: "সরকারি প্রকল্পে সমান অধিকার, জমির উত্তরাধিকার আইন, যৌথ পাট্টা, সমান মজুরি ও বিনামূল্যে আইনি সহায়তা।",
    badgeEn: "Know Your Rights",
    badgeBn: "অধিকার সচেতনতা",
    actionType: "wf-rights",
    actionValue: "rights"
  },
  {
    id: "official_helplines",
    group: "RIGHTS_AND_COMMUNITY",
    en: "Official Helplines & Grievance Information",
    bn: "সরকারি হেল্পলাইন ও অভিযোগ নিষ্পত্তি",
    descEn: "Kisan Call Centre (1800-180-1551), Women Helpline (181), NALSA Free Legal Aid (15100), NCW & Block ADA office support.",
    descBn: "কিষাণ কল সেন্টার (১৮০০-১৮০-১৫৫১), নারী হেল্পলাইন (১৮১), বিনামূল্যে আইনি সহায়তা (১৫১০০) ও ব্লক কৃষি অফিস।",
    badgeEn: "Toll-Free Helplines",
    badgeBn: "টোল-ফ্রি হেল্পলাইন",
    actionType: "wf-rights",
    actionValue: "helplines"
  },
  {
    id: "success_stories",
    group: "RIGHTS_AND_COMMUNITY",
    en: "Success Stories",
    bn: "নারী কৃষকদের সাফল্যের গল্প",
    descEn: "Read & share inspiring real farming journeys, SHG achievements, organic gardening wins & agri-business milestones on the board.",
    descBn: "নারী কৃষকদের বাস্তব সাফল্যের গল্প, স্বনির্ভর গোষ্ঠীর অভিজ্ঞতা ও অনুপ্রেরণামূলক উদ্যোগ পড়ুন ও শেয়ার করুন।",
    badgeEn: "Community Stories",
    badgeBn: "অনুপ্রেরণা",
    actionType: "wf-discussion",
    actionValue: "SUCCESS_STORIES"
  }
];

// ----------------------------------------------------------------------------
// VERIFIED RIGHTS, FPO/BUSINESS GUIDANCE & OFFICIAL HELPLINES
// ----------------------------------------------------------------------------
export const WOMEN_FARMER_RIGHTS_INFO = [
  {
    id: "right-schemes",
    titleEn: "Equal Access to General & Women-Focused Schemes",
    titleBn: "সাধারণ ও নারী-কেন্দ্রিক সব কৃষি প্রকল্পে সমান অধিকার",
    bodyEn: "Women farmers who own land, cultivate family land, or work through Self Help Groups (SHGs) / Joint Liability Groups (JLGs) are eligible for major Central & State schemes — including PM-KISAN (landholders), KCC (including dairy/fisheries), PMFBY, PMMSY (higher women subsidy), MIDH, and DAY-NRLM / MKSP.",
    bodyBn: "জমির মালিক, ভাগচাষি (রাজ্য নিয়ম অনুযায়ী) বা স্বনির্ভর গোষ্ঠীর (SHG) সদস্য নারী কৃষকরা কেন্দ্রীয় ও রাজ্য সরকারের প্রধান কৃষি প্রকল্পে আবেদন করতে পারেন — যেমন পিএম-কিষাণ, KCC (পশুপালন ও মৎস্য সহ), ফসল বীমা, PMMSY (নারীদের জন্য বেশি ভর্তুকি) এবং MKSP / আনন্দধারা।"
  },
  {
    id: "right-land",
    titleEn: "Land Rights & Inheritance Awareness",
    titleBn: "জমির মালিকানা ও উত্তরাধিকার সচেতনতা",
    bodyEn: "Under Indian law (such as the Hindu Succession Amendment Act, 2005 for applicable families) and applicable personal/state land laws, daughters and women have recognized property rights. Many states also encourage joint land titles (Joint Patta) or stamp-duty concessions when land is registered in a woman's name. Verify state rules at your local BL&LRO / Tehsil office.",
    bodyBn: "ভারতীয় আইন (প্রযোজ্য ক্ষেত্রে হিন্দু উত্তরাধিকার সংশোধনী আইন ২০০৫ ও সংশ্লিষ্ট রাজ্য ভূমি আইন) অনুযায়ী নারীদের সম্পত্তির উত্তরাধিকার স্বীকৃত। অনেক রাজ্যে নারীদের নামে জমি নথিভুক্তি বা যৌথ পাট্টায় উৎসাহ ও স্ট্যাম্প ডিউটি ছাড় দেওয়া হয়। সঠিক তথ্যের জন্য স্থানীয় BL&LRO / ভূমি অফিসে যোগাযোগ করুন।"
  },
  {
    id: "right-wages",
    titleEn: "Equal Remuneration & Workplace Dignity",
    titleBn: "সমান মজুরি ও নিরাপদ কর্মপরিবেশের অধিকার",
    bodyEn: "Women agricultural workers have the legal right to equal wages for work of equal nature (Code on Wages / Equal Remuneration principles) and safe working conditions. Free legal assistance is available through District Legal Services Authorities (NALSA Helpline 15100).",
    bodyBn: "সমান কাজের জন্য সমান মজুরি ও নিরাপদ কর্মপরিবেশ নারী কৃষিশ্রমিকদের আইনি অধিকার। কোনো বৈষম্য বা আইনি সমস্যায় জেলা আইনি সহায়তা কেন্দ্র (NALSA হেল্পলাইন ১৫১০০)-এ বিনামূল্যে পরামর্শ পাওয়া যায়।"
  },
  {
    id: "right-fpo-business",
    titleEn: "Women-Led FPOs, SHG Grading & Agri-Business Guidance",
    titleBn: "নারী পরিচালিত FPO, স্বনির্ভর গোষ্ঠী ও কৃষি ব্যবসা নির্দেশিকা",
    bodyEn: "1) Form or join a village SHG under DAY-NRLM / Anandadhara. 2) Pool produce with neighboring women farmers into a Women-Led FPO (supported under the 10,000 FPO Scheme through NABARD / SFAC / NCDC). 3) Apply for PMFME for micro food processing (pickles, spices, dal milling, dairy). 4) Track daily APMC Mandi rates in Guru Ji Vision before selling.",
    bodyBn: "১) DAY-NRLM বা আনন্দধারার অধীনে গ্রামের স্বনির্ভর গোষ্ঠীতে যুক্ত হন। ২) একাধিক নারী কৃষক একত্রিত হয়ে NABARD / SFAC-এর সহায়তায় নারী পরিচালিত FPO গঠন করতে পারেন। ৩) আচার, মসলা, ডাল বা দুগ্ধ প্রক্রিয়াকরণের জন্য PMFME প্রকল্পে আবেদন করুন। ৪) ফসল বিক্রির আগে গুরু জি ভিশনের মান্ডি বাজারদর দেখে ন্যায্য দাম যাচাই করুন।"
  }
];

export const WOMEN_HELPLINE_CATEGORIES = [
  {
    key: "WOMEN_HELPLINE",
    en: "Women Helpline",
    bn: "নারী হেল্পলাইন ও আইনি সুরক্ষা",
    badgeClass: "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300"
  },
  {
    key: "AGRICULTURE_SUPPORT",
    en: "Agriculture Support",
    bn: "কৃষি ও ফসল সহায়তা",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300"
  },
  {
    key: "GOVT_SCHEMES",
    en: "Government Scheme Assistance",
    bn: "সরকারি প্রকল্প সহায়তা",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300"
  },
  {
    key: "HEALTH_EMERGENCY",
    en: "Health & Emergency Support",
    bn: "স্বাস্থ্য ও জরুরি সহায়তা",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300"
  },
  {
    key: "SHG_RURAL_DEV",
    en: "SHG & Rural Development Support",
    bn: "স্বনির্ভর গোষ্ঠী (SHG) ও গ্রামীণ উন্নয়ন",
    badgeClass: "bg-amber-100 text-amber-950 border-amber-300"
  }
];

export const WOMEN_OFFICIAL_HELPLINES = [
  // 1. Women Helpline
  {
    category: "WOMEN_HELPLINE",
    nameEn: "Women Helpline (All-India 24×7 Emergency & Support)",
    nameBn: "সর্বভারতীয় নারী হেল্পলাইন (২৪×৭ জরুরি ও সহায়তা)",
    number: "181",
    tel: "181",
    url: "https://wcd.gov.in/",
    descEn: "24×7 official helpline for women seeking safety, grievance redressal, or referral to One Stop Centres.",
    descBn: "২৪ ঘণ্টা জরুরি সহায়তা, অভিযোগ নিষ্পত্তি ও ওয়ান স্টপ সেন্টারে যোগাযোগের সরকারি হেল্পলাইন।"
  },
  {
    category: "WOMEN_HELPLINE",
    nameEn: "National Commission for Women (NCW) 24×7 Helpline",
    nameBn: "জাতীয় মহিলা কমিশন (NCW) ২৪×৭ হেল্পলাইন",
    number: "7827170170",
    tel: "7827170170",
    url: "https://ncw.nic.in/",
    descEn: "24×7 helpline and online grievance registration portal for women's rights and complaints.",
    descBn: "নারী অধিকার সুরক্ষা ও অনলাইন অভিযোগ নথিভুক্ত করার সরকারি পোর্টাল ও হেল্পলাইন।"
  },
  {
    category: "WOMEN_HELPLINE",
    nameEn: "NALSA Free Legal Aid Helpline (Women Eligible Regardless of Income)",
    nameBn: "NALSA বিনামূল্যে আইনি সহায়তা হেল্পলাইন (সকল নারীর জন্য বিনামূল্যে)",
    number: "15100",
    tel: "15100",
    url: "https://nalsa.gov.in/",
    descEn: "Under Section 12 of the Legal Services Authorities Act, all women are entitled to free legal aid for land, wage, or family disputes.",
    descBn: "আইন অনুযায়ী সকল নারী জমি, মজুরি বা পারিবারিক বিষয়ে বিনামূল্যে আইনি পরামর্শ ও সহায়তা পাওয়ার অধিকারী।"
  },

  // 2. Agriculture Support
  {
    category: "AGRICULTURE_SUPPORT",
    nameEn: "Kisan Call Centre (Govt. of India — Toll Free, Bengali & Local Languages)",
    nameBn: "কিষাণ কল সেন্টার (ভারত সরকার — টোল ফ্রি, বাংলা ও আঞ্চলিক ভাষা)",
    number: "1800-180-1551",
    tel: "18001801551",
    url: "https://mkisan.gov.in/",
    descEn: "Daily 6 AM – 10 PM free agricultural advice on crops, pests, weather, soil & schemes.",
    descBn: "প্রতিদিন সকাল ৬টা থেকে রাত ১০টা — ফসল, রোগ-পোকা, মাটি ও সরকারি প্রকল্পের বিনামূল্যে পরামর্শ।"
  },
  {
    category: "AGRICULTURE_SUPPORT",
    nameEn: "PMFBY Crop Insurance Helpline",
    nameBn: "প্রধানমন্ত্রী ফসল বীমা (PMFBY) হেল্পলাইন",
    number: "14447",
    tel: "14447",
    url: "https://pmfby.gov.in/",
    descEn: "Report crop loss within 72 hours and check crop insurance claim status.",
    descBn: "প্রাকৃতিক দুর্যোগে ফসলের ক্ষতি হলে ৭২ ঘণ্টার মধ্যে জানাতে ও বীমার অবস্থা জানতে কল করুন।"
  },
  {
    category: "AGRICULTURE_SUPPORT",
    nameEn: "NFDB / Fisheries Helpline (PMMSY & Aquaculture)",
    nameBn: "জাতীয় মৎস্য উন্নয়ন পর্ষদ (NFDB / PMMSY) হেল্পলাইন",
    number: "1800-425-1660",
    tel: "18004251660",
    url: "https://pmmsy.dof.gov.in/",
    descEn: "Toll-free guidance for women fish farmers, pond aquaculture, and PMMSY fisheries subsidies.",
    descBn: "নারী মৎস্যচাষিদের পুকুর মাছ চাষ ও PMMSY সরকারি ভর্তুকির জন্য টোল-ফ্রি সহায়তা।"
  },

  // 3. Government Scheme Assistance
  {
    category: "GOVT_SCHEMES",
    nameEn: "e-NAM National Agriculture Market Toll-Free Helpline",
    nameBn: "e-NAM জাতীয় কৃষি বাজার টোল-ফ্রি হেল্পলাইন",
    number: "1800-270-0224",
    tel: "18002700224",
    url: "https://enam.gov.in/",
    descEn: "Official helpdesk for farmer & FPO registration and online mandi trading on e-NAM.",
    descBn: "e-NAM পোর্টালে কৃষক ও FPO নথিভুক্তি এবং অনলাইন ফসল বিক্রির সরকারি হেল্পডেস্ক।"
  },
  {
    category: "GOVT_SCHEMES",
    nameEn: "PM-KMY Farmer Pension Toll-Free Helpline",
    nameBn: "প্রধানমন্ত্রী কিষাণ মানধন পেনশন (PM-KMY) হেল্পলাইন",
    number: "1800-267-6888",
    tel: "18002676888",
    url: "https://maandhan.in/",
    descEn: "Official support for PM Kisan Maandhan small & marginal farmer pension enrolment.",
    descBn: "ক্ষুদ্র ও প্রান্তিক কৃষকদের পেনশন প্রকল্প (PM-KMY) নথিভুক্তি ও সহায়তার টোল-ফ্রি নম্বর।"
  },
  {
    category: "GOVT_SCHEMES",
    nameEn: "MyScheme (Govt. of India) & West Bengal Matir Katha Portals",
    nameBn: "MyScheme (ভারত সরকার) ও পশ্চিমবঙ্গ মাটির কথা সরকারি পোর্টাল",
    number: "Official Portal",
    tel: "",
    url: "https://www.myscheme.gov.in/",
    descEn: "Verify official scheme eligibility, documents, and application status online or via Block ADA / Bangla Sahayata Kendra (BSK).",
    descBn: "সরকারি প্রকল্পের যোগ্যতা, নথি ও আবেদনের অবস্থা অনলাইনে বা ব্লক কৃষি অফিস / বাংলা সহায়তা কেন্দ্রে (BSK) যাচাই করুন।"
  },

  // 4. Health & Emergency Support
  {
    category: "HEALTH_EMERGENCY",
    nameEn: "National Emergency Response Support System (ERSS — 24×7)",
    nameBn: "জাতীয় জরুরি সহায়তা নম্বর (পুলিশ, অগ্নি ও জরুরি বিপদ — ২৪×৭)",
    number: "112",
    tel: "112",
    url: "https://112.gov.in/",
    descEn: "Single pan-India 24×7 emergency number connecting immediately to Police, Fire, and Emergency Medical teams.",
    descBn: "যেকোনো জরুরি বিপদে সারা ভারতে ২৪ ঘণ্টা পুলিশ, অগ্নিনির্বাপণ ও চিকিৎসা সহায়তার একক নম্বর।"
  },
  {
    category: "HEALTH_EMERGENCY",
    nameEn: "Emergency Ambulance & Medical Transport Service",
    nameBn: "জরুরি অ্যাম্বুলেন্স ও চিকিৎসা পরিষেবা",
    number: "108",
    tel: "108",
    url: "https://nhm.gov.in/",
    descEn: "24×7 toll-free emergency medical ambulance service under the National Health Mission.",
    descBn: "ন্যাশনাল হেলথ মিশনের অধীনে ২৪ ঘণ্টা বিনামূল্যে জরুরি অ্যাম্বুলেন্স ও চিকিৎসা পরিবহন পরিষেবা।"
  },
  {
    category: "HEALTH_EMERGENCY",
    nameEn: "Health Information & Maternal Advice Helpline",
    nameBn: "স্বাস্থ্য তথ্য ও প্রাথমিক চিকিৎসা পরামর্শ হেল্পলাইন",
    number: "104",
    tel: "104",
    url: "https://nhm.gov.in/",
    descEn: "Non-emergency medical advice, maternal health information, and public health centre guidance (availability varies by state).",
    descBn: "প্রাথমিক স্বাস্থ্য পরামর্শ, মাতৃস্বাস্থ্য তথ্য ও সরকারি স্বাস্থ্যকেন্দ্রের সহায়তার নম্বর (রাজ্যভেদে প্রযোজ্য)।"
  },

  // 5. SHG & Rural Development Support
  {
    category: "SHG_RURAL_DEV",
    nameEn: "DAY-NRLM / Aajeevika & MKSP Official Portal",
    nameBn: "DAY-NRLM / আজীবিকা ও MKSP সরকারি পোর্টাল",
    number: "Official Portal",
    tel: "",
    url: "https://aajeevika.gov.in/",
    descEn: "Verify Women SHG membership, Krishi Sakhi programmes, and rural livelihood support via Block Mission Management Unit (BMMU).",
    descBn: "স্বনির্ভর গোষ্ঠী (SHG), কৃষি সখী ও মহিলা কিষাণ প্রকল্পের সরকারি তথ্য এবং ব্লক BMMU অফিসে সহায়তা।"
  },
  {
    category: "SHG_RURAL_DEV",
    nameEn: "West Bengal Anandadhara (WBSRLM) & Rural Development Portal",
    nameBn: "পশ্চিমবঙ্গ আনন্দধারা (WBSRLM) ও পঞ্চায়েত গ্রামীণ উন্নয়ন পোর্টাল",
    number: "Official Portal",
    tel: "",
    url: "https://wbprd.gov.in/",
    descEn: "West Bengal SHG federation, Revolving Fund, CIF, and rural livelihood support through Block BDO / BMMU / BSK.",
    descBn: "পশ্চিমবঙ্গে স্বনির্ভর গোষ্ঠীর রিভলভিং ফান্ড, CIF ও গ্রামীণ জীবিকা সহায়তার জন্য ব্লক BDO / BMMU / BSK অফিস।"
  },
  {
    category: "SHG_RURAL_DEV",
    nameEn: "PMFME Micro Food Processing Official Support Portal",
    nameBn: "PMFME ক্ষুদ্র খাদ্য প্রক্রিয়াকরণ সরকারি সহায়তা পোর্টাল",
    number: "Official Portal",
    tel: "",
    url: "https://pmfme.mofpi.gov.in/",
    descEn: "Official portal for SHG seed capital and 35% credit-linked subsidy for women-led rural food processing enterprises.",
    descBn: "গ্রামীণ নারী উদ্যোক্তা ও SHG-র খাদ্য প্রক্রিয়াকরণ ইউনিটের সিড ক্যাপিটাল ও ৩৫% ভর্তুকির সরকারি পোর্টাল।"
  }
];

// ----------------------------------------------------------------------------
// VERIFIED NON-AGRICULTURE SCHEMES FOR WHICH RURAL WOMEN ARE ELIGIBLE (EN + BN)
// ----------------------------------------------------------------------------
// Strict Accuracy Rules:
// - Includes ONLY verified Govt. of India & Govt. of West Bengal schemes.
// - Explicitly marks `ruralEligibility`: "RURAL_ONLY" vs "RURAL_AND_URBAN".
// - For RURAL_ONLY schemes (e.g., PMAY-G, MGNREGA), exclusions explicitly state
//   that urban residents are NOT eligible.
// ----------------------------------------------------------------------------
export const WOMEN_RURAL_NON_AGRI_SCHEMES = [
  {
    id: "non-agri-pmay-gramin",
    name: "Pradhan Mantri Awas Yojana – Gramin (PMAY-G)",
    nameBn: "প্রধানমন্ত্রী আবাস যোজনা – গ্রামীণ (PMAY-G)",
    govtLevel: "CENTRAL",
    applicableState: "All India (Rural Areas Only)",
    applicableRegion: "Rural Gram Panchayats across India",
    applicableRegionBn: "সারা ভারতের শুধুমাত্র গ্রামীণ পঞ্চায়েত এলাকা",
    category: "RURAL_HOUSING",
    categoryLabelEn: "Rural Housing",
    categoryLabelBn: "গ্রামীণ আবাসন",
    ruralEligibility: "RURAL_ONLY",
    department: "Ministry of Rural Development, Government of India",
    departmentBn: "গ্রামীণ উন্নয়ন মন্ত্রক, ভারত সরকার",
    purpose: "Provides financial assistance to homeless rural families and those living in kutcha or dilapidated houses to construct a pucca house with basic amenities. Allotment is prioritized in the name of the woman or jointly with the husband.",
    purposeBn: "গ্রামীণ গৃহহীন এবং কাঁচা বা জরাজীর্ণ বাড়িতে বসবাসকারী পরিবারগুলোকে মৌলিক সুবিধাসহ পাকা বাড়ি তৈরির আর্থিক সহায়তা দেয়। বাড়ির বরাদ্দ নারীর নামে অথবা স্বামী-স্ত্রীর যৌথ নামে অগ্রাধিকার দেওয়া হয়।",
    benefits: "Unit assistance of ₹1.20 lakh in plain areas and ₹1.30 lakh in hilly/difficult areas, plus convergence support for toilet construction (SBM-G) and 90/95 person-days of unskilled labour under MGNREGA.",
    benefitsBn: "সমতল এলাকায় ₹১.২০ লক্ষ এবং পার্বত্য/দুর্গম এলাকায় ₹১.৩০ লক্ষ গৃহনির্মাণ সহায়তা; সাথে স্বচ্ছ ভারত মিশনের অধীনে শৌচাগার এবং MGNREGA-র অধীনে ৯০/৯৫ দিনের মজুরি সহায়তা।",
    eligibility: {
      eligibleCategories: "Houseless rural households and households with 0, 1, or 2 kutcha rooms as verified by SECC 2011 / Awaas+ survey and Gram Sabha",
      eligibleCategoriesBn: "SECC ২০১১ / আবাস+ সমীক্ষা ও গ্রাম সভা দ্বারা যাচাইকৃত গ্রামীণ গৃহহীন বা কাঁচা বাড়ির পরিবার",
      womenFarmers: "Rural women heads of households, widows, single women, and joint ownership in the woman's name receive explicit priority under PMAY-G guidelines.",
      womenFarmersBn: "গ্রামীণ নারী পরিবারপ্রধান, বিধবা ও একক নারীদের অগ্রাধিকার দেওয়া হয় এবং বাড়ির বরাদ্দ নারীর নামে বা যৌথ নামে করা হয়।",
      residency: "Strictly RURAL areas only (verified by Gram Panchayat / Gram Sabha).",
      residencyBn: "শুধুমাত্র গ্রামীণ (Rural) এলাকার বাসিন্দা হতে হবে (গ্রাম পঞ্চায়েত দ্বারা যাচাইকৃত)।"
    },
    whoCanApply: [
      "Permanent rural resident households listed in SECC 2011 / Awaas+ priority list approved by Gram Sabha.",
      "Rural women heads of household, widows, SC/ST, and economically vulnerable rural families living in kutcha houses."
    ],
    whoCanApplyBn: [
      "গ্রাম সভা অনুমোদিত SECC ২০১১ / আবাস+ অগ্রাধিকার তালিকায় থাকা গ্রামীণ পরিবার।",
      "গ্রামীণ নারী পরিবারপ্রধান, বিধবা, তপশিলি জাতি/উপজাতি এবং কাঁচা বাড়িতে বসবাসকারী দরিদ্র গ্রামীণ পরিবার।"
    ],
    whoCannotApply: [
      "Urban / municipal residents are NOT eligible under PMAY-G (urban residents must check PMAY-Urban separately).",
      "Households already owning a pucca house, motorised 3/4-wheeler, or having a government employee / income tax payer earning above notified exclusion criteria."
    ],
    whoCannotApplyBn: [
      "শহর বা পুরসভা (Urban) এলাকার বাসিন্দারা PMAY-G-এর জন্য যোগ্য নন।",
      "যাদের ইতিমধ্যে পাকা বাড়ি আছে, সরকারি চাকরি বা আয়করদাতা সদস্য রয়েছে অথবা নির্ধারিত অযোগ্যতার শর্তে পড়েন।"
    ],
    requiredDocuments: [
      { en: "Aadhaar Card", bn: "আধার কার্ড" },
      { en: "MGNREGA Job Card (if available)", bn: "MGNREGA জব কার্ড (যদি থাকে)" },
      { en: "Bank Account Passbook (Aadhaar-seeded)", bn: "আধার সংযুক্ত ব্যাংক পাসবই" },
      { en: "Gram Sabha / Panchayat Residential Verification", bn: "গ্রাম সভা / পঞ্চায়েত গ্রামীণ বসবাসের প্রমাণপত্র" }
    ],
    applicationProcess: "Beneficiaries are identified through SECC / Awaas+ survey and verified by the Gram Sabha. Check status on pmayg.nic.in using your Registration Number or Aadhaar/Panchayat details.",
    applicationProcessBn: "SECC / আবাস+ সমীক্ষা ও গ্রাম সভার মাধ্যমে উপভোক্তা নির্বাচিত হন। pmayg.nic.in পোর্টালে নিবন্ধন নম্বর বা পঞ্চায়েত তথ্য দিয়ে তালিকা ও অবস্থা যাচাই করা যায়।",
    offlineProcess: "Contact your Gram Panchayat Office or Block Development Office (BDO) for Awaas+ verification and status inquiries.",
    offlineProcessBn: "আবাস+ যাচাইকরণ ও তথ্যের জন্য আপনার গ্রাম পঞ্চায়েত অফিস বা ব্লক উন্নয়ন অফিসে (BDO) যোগাযোগ করুন।",
    helpline: "Gram Panchayat / BDO Office / pmayg.nic.in Helpdesk",
    helplineBn: "গ্রাম পঞ্চায়েত / বিডিও (BDO) অফিস / pmayg.nic.in",
    helplineTel: "",
    deadline: "Ongoing as per Gram Sabha / Ministry sanction phases",
    deadlineBn: "গ্রাম সভা ও মন্ত্রকের অনুমোদন পর্যায় অনুযায়ী চলমান",
    officialPortalUrl: "https://pmayg.nic.in/",
    officialSourceUrl: "https://pmayg.nic.in/",
    officialSourceName: "Ministry of Rural Development — PMAY-G",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-mgnrega-rural-women",
    name: "MGNREGA — Rural Wage Employment Guarantee (33% Women Priority)",
    nameBn: "মহাত্মা গান্ধী জাতীয় গ্রামীণ কর্মসংস্থান নিশ্চয়তা আইন (MGNREGA)",
    govtLevel: "CENTRAL",
    applicableState: "All India (Rural Areas Only)",
    applicableRegion: "All Rural Districts & Gram Panchayats of India",
    applicableRegionBn: "সারা ভারতের সকল গ্রামীণ জেলা ও গ্রাম পঞ্চায়েত",
    category: "RURAL_EMPLOYMENT",
    categoryLabelEn: "Rural Employment",
    categoryLabelBn: "গ্রামীণ কর্মসংস্থান",
    ruralEligibility: "RURAL_ONLY",
    department: "Ministry of Rural Development, Government of India",
    departmentBn: "গ্রামীণ উন্নয়ন মন্ত্রক, ভারত সরকার",
    purpose: "Legally guarantees at least 100 days of unskilled manual wage employment per financial year to every rural household whose adult members volunteer to work, with statutory equal wages and at least one-third (33%) priority for women workers.",
    purposeBn: "প্রতিটি গ্রামীণ পরিবারের প্রাপ্তবয়স্ক সদস্যদের আর্থিক বছরে অন্তত ১০০ দিনের অদক্ষ কাজের আইনি নিশ্চয়তা দেয়; এতে সমান মজুরি এবং অন্তত এক-তৃতীয়াংশ (৩৩%) নারী কর্মীদের জন্য সংরক্ষিত।",
    benefits: "Guaranteed 100 days/year wage work per rural household, equal wages for women and men paid directly to bank/post office accounts, worksite crèche/water/shade facilities, and unemployment allowance if work is not provided within 15 days of demand.",
    benefitsBn: "প্রতি গ্রামীণ পরিবারে বছরে ১০০ দিনের নিশ্চিত কাজ, নারী ও পুরুষের সমান মজুরি সরাসরি ব্যাংক/পোস্ট অফিসে জমা, কর্মক্ষেত্রে পানীয় জল ও ছায়ার ব্যবস্থা।",
    eligibility: {
      eligibleCategories: "Adult members (18+ years) of any rural household willing to do unskilled manual work",
      eligibleCategoriesBn: "যেকোনো গ্রামীণ পরিবারের ১৮+ বছর বয়সী প্রাপ্তবয়স্ক সদস্য যারা অদক্ষ কায়িক শ্রম করতে ইচ্ছুক",
      womenFarmers: "At least one-third (33%) of beneficiaries must be women; single women and women-headed rural households receive priority allocation near home.",
      womenFarmersBn: "মোট কর্মীদের কমপক্ষে এক-তৃতীয়াংশ (৩৩%) নারী হতে হবে; গ্রামীণ নারী ও একক নারীদের বাড়ির কাছাকাছি কাজে অগ্রাধিকার দেওয়া হয়।",
      residency: "Strictly RURAL household residents registered with a Gram Panchayat.",
      residencyBn: "শুধুমাত্র গ্রাম পঞ্চায়েতের অন্তর্ভুক্ত গ্রামীণ (Rural) পরিবারের বাসিন্দা।"
    },
    whoCanApply: [
      "Adult rural women (18+ years) residing in a Gram Panchayat area.",
      "Rural women farmers seeking off-season guaranteed wage employment or individual land/pond works."
    ],
    whoCanApplyBn: [
      "গ্রাম পঞ্চায়েত এলাকায় বসবাসকারী ১৮ বছর বা তার বেশি বয়সী গ্রামীণ নারী।",
      "অফ-সিজনে নিশ্চিত মজুরিভিত্তিক কাজ বা ব্যক্তিগত জমি/পুকুর উন্নয়নে আগ্রহী গ্রামীণ নারী কৃষক।"
    ],
    whoCannotApply: [
      "Urban / municipal / city residents are NOT eligible for MGNREGA Job Cards.",
      "Persons under 18 years of age."
    ],
    whoCannotApplyBn: [
      "শহর বা পুরসভা (Urban) এলাকার বাসিন্দারা MGNREGA জব কার্ডের জন্য যোগ্য নন।",
      "১৮ বছরের কম বয়সী ব্যক্তিরা যোগ্য নন।"
    ],
    requiredDocuments: [
      { en: "Aadhaar Card / Age Proof (18+)", bn: "আধার কার্ড / বয়সের প্রমাণপত্র (১৮+)" },
      { en: "Rural Residence Proof (Gram Panchayat)", bn: "গ্রামীণ বসবাসের প্রমাণপত্র (গ্রাম পঞ্চায়েত)" },
      { en: "Passport-size Photograph", bn: "পাসপোর্ট সাইজ ছবি" },
      { en: "Bank or Post Office Account Passbook", bn: "ব্যাংক বা পোস্ট অফিস পাসবই" }
    ],
    applicationProcess: "Apply for a Job Card and submit written work demand at the Gram Panchayat Office; verify Job Card & wage status online at nrega.nic.in.",
    applicationProcessBn: "গ্রাম পঞ্চায়েত অফিসে জব কার্ড ও কাজের চাহিদাপত্র জমা দিন; nrega.nic.in পোর্টালে জব কার্ড ও মজুরির তথ্য যাচাই করা যায়।",
    offlineProcess: "Submit application at your local Gram Panchayat Office or Block Development Office (BDO) to receive a Job Card within 15 days.",
    offlineProcessBn: "স্থানীয় গ্রাম পঞ্চায়েত অফিস বা বিডিও (BDO) অফিসে আবেদন জমা দিলে ১৫ দিনের মধ্যে জব কার্ড পাওয়া যায়।",
    helpline: "Gram Panchayat / BDO Office / nrega.nic.in",
    helplineBn: "গ্রাম পঞ্চায়েত / বিডিও (BDO) অফিস / nrega.nic.in",
    helplineTel: "",
    deadline: "Open year-round for rural households",
    deadlineBn: "গ্রামীণ পরিবারের জন্য সারা বছর উন্মুক্ত",
    officialPortalUrl: "https://nrega.nic.in/",
    officialSourceUrl: "https://nrega.nic.in/",
    officialSourceName: "Ministry of Rural Development — MGNREGA",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-wb-lakshmir-bhandar",
    name: "Lakshmir Bhandar Scheme (Government of West Bengal)",
    nameBn: "লক্ষ্মীর ভাণ্ডার প্রকল্প (পশ্চিমবঙ্গ সরকার)",
    govtLevel: "STATE",
    applicableState: "West Bengal",
    applicableRegion: "Rural & Urban West Bengal",
    applicableRegionBn: "পশ্চিমবঙ্গের গ্রামীণ ও শহর অঞ্চল",
    category: "WOMEN_FINANCIAL_ASSISTANCE",
    categoryLabelEn: "Women Financial Assistance",
    categoryLabelBn: "নারী আর্থিক সহায়তা",
    ruralEligibility: "RURAL_AND_URBAN",
    department: "Department of Women & Child Development and Social Welfare, Govt. of West Bengal",
    departmentBn: "নারী ও শিশু উন্নয়ন এবং সমাজকল্যাণ দপ্তর, পশ্চিমবঙ্গ সরকার",
    purpose: "Provides monthly direct benefit transfer (DBT) financial support to adult women residents of West Bengal (including rural women & women farmers) to strengthen household financial independence.",
    purposeBn: "পশ্চিমবঙ্গের প্রাপ্তবয়স্ক নারীদের (গ্রামীণ নারী ও নারী কৃষকসহ) আর্থিক স্বনির্ভরতা বাড়াতে প্রতি মাসে সরাসরি ব্যাংক অ্যাকাউন্টে (DBT) আর্থিক সহায়তা প্রদান করে।",
    benefits: "Monthly direct financial assistance transferred to the woman's single Aadhaar-linked bank account (higher monthly rate for SC/ST women and standard rate for General/OBC women; verify latest notified monthly amounts on the official portal).",
    benefitsBn: "নারীর নিজস্ব আধার-সংযুক্ত ব্যাংক অ্যাকাউন্টে প্রতি মাসে সরাসরি আর্থিক অনুদান জমা হয় (SC/ST এবং সাধারণ শ্রেণির জন্য সরকার নির্ধারিত মাসিক হার সরকারি পোর্টালে যাচাই করুন)।",
    eligibility: {
      eligibleCategories: "Adult women permanent residents of West Bengal aged 25 to 60 years",
      eligibleCategoriesBn: "পশ্চিমবঙ্গের ২৫ থেকে ৬০ বছর বয়সী স্থায়ী বাসিন্দা নারী",
      womenFarmers: "Rural women and women farmers in West Bengal aged 25–60 who are not permanent salaried government employees/pensioners are eligible.",
      womenFarmersBn: "পশ্চিমবঙ্গের ২৫–৬০ বছর বয়সী গ্রামীণ নারী ও নারী কৃষকরা (যারা স্থায়ী সরকারি চাকুরে বা পেনশনভোগী নন) আবেদন করতে পারবেন।",
      ageLimit: "25 to 60 years",
      ageLimitBn: "২৫ থেকে ৬০ বছর",
      residency: "Permanent resident of West Bengal (both Rural and Urban women eligible).",
      residencyBn: "পশ্চিমবঙ্গের স্থায়ী বাসিন্দা (গ্রামীণ ও শহর উভয় অঞ্চলের নারীরা যোগ্য)।"
    },
    whoCanApply: [
      "Rural and urban women permanently residing in West Bengal aged 25–60 years.",
      "Must hold an active single bank account linked with Aadhaar."
    ],
    whoCanApplyBn: [
      "পশ্চিমবঙ্গের গ্রামীণ ও শহর অঞ্চলের ২৫–৬০ বছর বয়সী স্থায়ী বাসিন্দা নারী।",
      "নিজস্ব আধার-সংযুক্ত একক ব্যাংক অ্যাকাউন্ট থাকতে হবে।"
    ],
    whoCannotApply: [
      "Regular salaried employees or pensioners of Central/State Government, statutory bodies, or government-aided institutions.",
      "Women below 25 years or above 60 years of age, or non-residents of West Bengal."
    ],
    whoCannotApplyBn: [
      "কেন্দ্রীয় বা রাজ্য সরকার বা সরকারি সাহায্যপ্রাপ্ত প্রতিষ্ঠানের স্থায়ী চাকুরে বা পেনশনভোগীরা যোগ্য নন।",
      "২৫ বছরের কম বা ৬০ বছরের বেশি বয়সী নারী এবং পশ্চিমবঙ্গের বাইরের বাসিন্দা।"
    ],
    requiredDocuments: [
      { en: "Aadhaar Card", bn: "আধার কার্ড" },
      { en: "Swasthya Sathi Card (if enrolled)", bn: "স্বাস্থ্যসাথী কার্ড (যদি থাকে)" },
      { en: "Single Bank Account Passbook (Aadhaar-linked)", bn: "একক ব্যাংক অ্যাকাউন্ট পাসবই (আধার সংযুক্ত)" },
      { en: "SC/ST Caste Certificate (if applicable) & Passport Photo", bn: "SC/ST শংসাপত্র (প্রযোজ্য হলে) ও পাসপোর্ট ছবি" }
    ],
    applicationProcess: "Check application & payment status online on socialsecurity.wb.gov.in using Application ID, Mobile Number, Aadhaar, or Swasthya Sathi number.",
    applicationProcessBn: "socialsecurity.wb.gov.in পোর্টালে আবেদন নম্বর, মোবাইল বা আধার নম্বর দিয়ে আবেদনের অবস্থা ও পেমেন্ট যাচাই করা যায়।",
    offlineProcess: "Submit free application form at Duare Sarkar camps, Block Development Office (BDO) for rural areas, or Bangla Sahayata Kendra (BSK).",
    offlineProcessBn: "গ্রামীণ এলাকায় দুয়ারে সরকার শিবির, ব্লক উন্নয়ন অফিস (BDO) বা বাংলা সহায়তা কেন্দ্রে (BSK) বিনামূল্যে ফর্ম জমা দিন।",
    helpline: "Block Development Office (BDO) / Duare Sarkar / Bangla Sahayata Kendra (BSK)",
    helplineBn: "বিডিও (BDO) অফিস / দুয়ারে সরকার / বাংলা সহায়তা কেন্দ্র (BSK)",
    helplineTel: "",
    deadline: "Ongoing via BDO / Duare Sarkar camps",
    deadlineBn: "BDO অফিস ও দুয়ারে সরকার শিবিরের মাধ্যমে চলমান",
    officialPortalUrl: "https://socialsecurity.wb.gov.in/",
    officialSourceUrl: "https://socialsecurity.wb.gov.in/",
    officialSourceName: "Govt. of West Bengal — Social Security Portal",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-pmuy-ujjwala",
    name: "Pradhan Mantri Ujjwala Yojana (PMUY)",
    nameBn: "প্রধানমন্ত্রী উজ্জ্বলা যোজনা (PMUY)",
    govtLevel: "CENTRAL",
    applicableState: "All India",
    applicableRegion: "Rural & Urban Economically Weaker Households across India",
    applicableRegionBn: "সারা ভারতের গ্রামীণ ও দরিদ্র পরিবার",
    category: "CLEAN_COOKING_ENERGY",
    categoryLabelEn: "Clean Cooking Fuel (LPG)",
    categoryLabelBn: "গৃহস্থালী রান্নার গ্যাস (LPG)",
    ruralEligibility: "RURAL_AND_URBAN",
    department: "Ministry of Petroleum & Natural Gas, Government of India",
    departmentBn: "পেট্রোলিয়াম ও প্রাকৃতিক গ্যাস মন্ত্রক, ভারত সরকার",
    purpose: "Provides deposit-free clean LPG cooking gas connections exclusively in the name of adult women from poor and rural households, protecting women's health from firewood/biomass smoke.",
    purposeBn: "দরিদ্র ও গ্রামীণ পরিবারের প্রাপ্তবয়স্ক নারীদের নামে জামানত-মুক্ত পরিচ্ছন্ন এলপিজি (LPG) রান্নার গ্যাস সংযোগ প্রদান করে, যাতে কাঠ-ধোঁয়া থেকে নারীদের স্বাস্থ্য সুরক্ষিত থাকে।",
    benefits: "Deposit-free LPG connection in the adult woman's name, first refill & hotplate/stove support under Ujjwala 2.0 norms, and targeted refill subsidy credited directly to the bank account.",
    benefitsBn: "প্রাপ্তবয়স্ক নারীর নামে জামানত-মুক্ত LPG সংযোগ, উজ্জ্বলা ২.০ নিয়মে প্রথম রিফিল ও ওভেন সহায়তা এবং সরাসরি ব্যাংক অ্যাকাউন্টে ভর্তুকি।",
    eligibility: {
      eligibleCategories: "Adult woman (18+ years) from eligible poor households (SC/ST, PMAY-G, AAY, Most Backward Classes, Tea/Ex-Tea Garden, Forest Dwellers, River Islands, or SECC poor)",
      eligibleCategoriesBn: "যোগ্য দরিদ্র পরিবারের ১৮+ বছর বয়সী প্রাপ্তবয়স্ক নারী (SC/ST, PMAY-G, অন্ত্যোদয় অন্ন যোজনা, চা বাগান, SECC তালিকাভুক্ত ইত্যাদি)",
      womenFarmers: "Exclusively issued in the name of an adult woman member of an eligible rural or urban poor household that does not already have an LPG connection.",
      womenFarmersBn: "যেসব যোগ্য গ্রামীণ বা দরিদ্র পরিবারে আগে থেকে কোনো LPG গ্যাস সংযোগ নেই, সেই পরিবারের প্রাপ্তবয়স্ক নারীর নামে সংযোগ দেওয়া হয়।",
      ageLimit: "18 years and above (Woman applicant only)",
      ageLimitBn: "১৮ বছর বা তার বেশি (শুধুমাত্র নারী আবেদনকারী)"
    },
    whoCanApply: [
      "Adult woman (18+) belonging to any notified eligible category (PMAY-G, AAY, SC/ST, SECC poor, etc.).",
      "Household must not already hold any LPG connection from any Oil Marketing Company."
    ],
    whoCanApplyBn: [
      "PMAY-G, অন্ত্যোদয় (AAY), SC/ST বা SECC দরিদ্র শ্রেণিভুক্ত ১৮+ বছর বয়সী নারী।",
      "পরিবারে আগে থেকে কোনো সরকারি সংস্থার LPG সংযোগ থাকা চলবে না।"
    ],
    whoCannotApply: [
      "Households already possessing an LPG connection from any OMC (IOCL/BPCL/HPCL).",
      "Applicants below 18 years of age or male applicants."
    ],
    whoCannotApplyBn: [
      "যে পরিবারে ইতিমধ্যে LPG গ্যাস সংযোগ রয়েছে।",
      "১৮ বছরের কম বয়সী বা পুরুষ আবেদনকারী।"
    ],
    requiredDocuments: [
      { en: "Aadhaar Card (Proof of Identity & Address)", bn: "আধার কার্ড (পরিচয় ও ঠিকানার প্রমাণ)" },
      { en: "Ration Card / Family Composition Document", bn: "রেশন কার্ড / পরিবারের সদস্যের নথি" },
      { en: "Bank Account Passbook & IFSC", bn: "ব্যাংক পাসবই ও IFSC কোড" },
      { en: "Category / Eligibility Document (AAY/PMAY-G/Caste Certificate)", bn: "যোগ্যতার প্রমাণপত্র (AAY / PMAY-G / জাতি শংসাপত্র)" }
    ],
    applicationProcess: "Apply online at pmuy.gov.in by choosing Indane, Bharatgas, or HP Gas distributor, or apply through a Common Service Centre (CSC).",
    applicationProcessBn: "pmuy.gov.in পোর্টালে Indane, Bharatgas বা HP Gas ডিস্ট্রিবিউটর নির্বাচন করে অথবা কমন সার্ভিস সেন্টার (CSC) থেকে আবেদন করুন।",
    offlineProcess: "Submit KYC form and documents at the nearest authorized LPG distributor in your block/village.",
    offlineProcessBn: "আপনার ব্লক বা গ্রামের নিকটবর্তী অনুমোদিত LPG গ্যাস ডিস্ট্রিবিউটরের অফিসে KYC ফর্ম ও নথি জমা দিন।",
    helpline: "1800-266-6696 (PMUY Official Toll-Free) / pmuy.gov.in",
    helplineBn: "১৮০০-২৬৬-৬৬৯৬ (PMUY টোল-ফ্রি) / pmuy.gov.in",
    helplineTel: "18002666696",
    deadline: "Ongoing under Ujjwala 2.0 subject to official portal guidelines",
    deadlineBn: "সরকারি পোর্টালের নির্দেশিকা অনুযায়ী চলমান",
    officialPortalUrl: "https://www.pmuy.gov.in/",
    officialSourceUrl: "https://www.pmuy.gov.in/",
    officialSourceName: "Ministry of Petroleum & Natural Gas — PMUY",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-wb-swasthya-sathi",
    name: "Swasthya Sathi Health Assurance (Govt. of West Bengal)",
    nameBn: "স্বাস্থ্যসাথী স্বাস্থ্য সুরক্ষা প্রকল্প (পশ্চিমবঙ্গ সরকার)",
    govtLevel: "STATE",
    applicableState: "West Bengal",
    applicableRegion: "Rural & Urban West Bengal",
    applicableRegionBn: "পশ্চিমবঙ্গের গ্রামীণ ও শহর অঞ্চল",
    category: "HEALTH_PROTECTION",
    categoryLabelEn: "Health Assurance",
    categoryLabelBn: "স্বাস্থ্য সুরক্ষা",
    ruralEligibility: "RURAL_AND_URBAN",
    department: "Department of Health & Family Welfare, Govt. of West Bengal",
    departmentBn: "স্বাস্থ্য ও পরিবার কল্যাণ দপ্তর, পশ্চিমবঙ্গ সরকার",
    purpose: "Provides paperless, cashless secondary and tertiary medical treatment coverage up to ₹5 lakh per family per year. The smart card is issued exclusively in the name of the female head of the household.",
    purposeBn: "প্রতি পরিবারে বছরে ₹৫ লক্ষ পর্যন্ত সম্পূর্ণ নগদবিহীন (ক্যাশলেস) চিকিৎসার সুবিধা দেয়। স্মার্ট কার্ডটি পরিবারের নারী প্রধানের নামে ইস্যু করা হয়।",
    benefits: "Up to ₹5 lakh annual cashless hospital coverage per family across empanelled government and private hospitals, pre-existing diseases covered, with no family size cap.",
    benefitsBn: "তালিকাভুক্ত সরকারি ও বেসরকারি হাসপাতালে প্রতি পরিবারে বছরে ₹৫ লক্ষ পর্যন্ত ক্যাশলেস চিকিৎসা, পূর্বের রোগের কভারেজ এবং পরিবারের সদস্য সংখ্যার কোনো ঊর্ধ্বসীমা নেই।",
    eligibility: {
      eligibleCategories: "All permanent resident families of West Bengal not covered under any other government-sponsored health insurance/medical reimbursement scheme",
      eligibleCategoriesBn: "পশ্চিমবঙ্গের সকল স্থায়ী বাসিন্দা পরিবার যারা অন্য কোনো সরকারি স্বাস্থ্য প্রকল্প বা চিকিৎসা ভাতা পান না",
      womenFarmers: "The Swasthya Sathi smart card is issued in the name of the woman head of the rural or urban household.",
      womenFarmersBn: "গ্রামীণ ও শহর উভয় পরিবারের নারী প্রধানের নামে স্বাস্থ্যসাথী স্মার্ট কার্ড ইস্যু করা হয়।",
      residency: "Permanent resident of West Bengal (Rural & Urban).",
      residencyBn: "পশ্চিমবঙ্গের স্থায়ী বাসিন্দা (গ্রামীণ ও শহর)।"
    },
    whoCanApply: [
      "Rural and urban families permanently residing in West Bengal without government medical allowance/ESIC/CGHS cover."
    ],
    whoCanApplyBn: [
      "পশ্চিমবঙ্গের গ্রামীণ ও শহর অঞ্চলের স্থায়ী পরিবার যারা সরকারি চিকিৎসা ভাতা বা ESIC/CGHS সুবিধা পান না।"
    ],
    whoCannotApply: [
      "Families receiving medical allowance/reimbursement from Central or State Government or covered by other government health schemes."
    ],
    whoCannotApplyBn: [
      "কেন্দ্রীয় বা রাজ্য সরকারের চিকিৎসা ভাতা প্রাপ্ত বা অন্য সরকারি স্বাস্থ্য প্রকল্পের আওতাভুক্ত পরিবার।"
    ],
    requiredDocuments: [
      { en: "Aadhaar Card of Family Members", bn: "পরিবারের সদস্যদের আধার কার্ড" },
      { en: "Ration Card / Khadya Sathi Card", bn: "রেশন কার্ড / খাদ্যসাথী কার্ড" },
      { en: "Mobile Number & Residence Proof", bn: "মোবাইল নম্বর ও বসবাসের প্রমাণপত্র" }
    ],
    applicationProcess: "Verify card status, URN, and empanelled hospitals online at swasthyasathi.gov.in.",
    applicationProcessBn: "swasthyasathi.gov.in পোর্টালে কার্ডের অবস্থা, URN ও তালিকাভুক্ত হাসপাতালের তালিকা যাচাই করুন।",
    offlineProcess: "Submit Form-B at Duare Sarkar camps, Block Development Office (BDO), or Bangla Sahayata Kendra (BSK).",
    offlineProcessBn: "দুয়ারে সরকার শিবির, ব্লক উন্নয়ন অফিস (BDO) বা বাংলা সহায়তা কেন্দ্রে (BSK) ফর্ম-বি জমা দিন।",
    helpline: "1800-345-5384 (Swasthya Sathi Official Toll-Free)",
    helplineBn: "১৮০০-৩৪৫-৫৩৮৪ (স্বাস্থ্যসাথী সরকারি টোল-ফ্রি)",
    helplineTel: "18003455384",
    deadline: "Open year-round via BDO / Duare Sarkar camps",
    deadlineBn: "BDO অফিস ও দুয়ারে সরকার শিবিরে সারা বছর আবেদনযোগ্য",
    officialPortalUrl: "https://swasthyasathi.gov.in/",
    officialSourceUrl: "https://swasthyasathi.gov.in/",
    officialSourceName: "Govt. of West Bengal — Swasthya Sathi",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-wb-rupashree",
    name: "Rupashree Prakalpa (Govt. of West Bengal)",
    nameBn: "রূপশ্রী প্রকল্প (পশ্চিমবঙ্গ সরকার)",
    govtLevel: "STATE",
    applicableState: "West Bengal",
    applicableRegion: "Rural & Urban West Bengal",
    applicableRegionBn: "পশ্চিমবঙ্গের গ্রামীণ ও শহর অঞ্চল",
    category: "WOMEN_WELFARE",
    categoryLabelEn: "Women Welfare",
    categoryLabelBn: "নারী কল্যাণ",
    ruralEligibility: "RURAL_AND_URBAN",
    department: "Department of Women & Child Development and Social Welfare, Govt. of West Bengal",
    departmentBn: "নারী ও শিশু উন্নয়ন এবং সমাজকল্যাণ দপ্তর, পশ্চিমবঙ্গ সরকার",
    purpose: "Provides a one-time financial grant to economically stressed families in West Bengal (including rural families) at the time of their adult daughter's first marriage, helping prevent child marriage and debt.",
    purposeBn: "পশ্চিমবঙ্গের আর্থিকভাবে দুর্বল পরিবারের (গ্রামীণ পরিবারসহ) প্রাপ্তবয়স্ক কন্যার প্রথম বিবাহের সময় এককালীন আর্থিক সহায়তা দেয়, যা বাল্যবিবাহ ও ঋণের বোঝা রোধে সাহায্য করে।",
    benefits: "One-time financial grant of ₹25,000 credited directly to the adult bride's personal bank account before the date of marriage.",
    benefitsBn: "বিবাহের তারিখের পূর্বেই প্রাপ্তবয়স্ক পাত্রীর নিজস্ব ব্যাংক অ্যাকাউন্টে এককালীন ₹২৫,০০০ সরাসরি জমা হয়।",
    eligibility: {
      eligibleCategories: "Unmarried adult woman (18+ years) from a West Bengal family with annual family income up to ₹1.50 lakh",
      eligibleCategoriesBn: "বার্ষিক পারিবারিক আয় ₹১.৫০ লক্ষ বা তার কম এমন পশ্চিমবঙ্গের পরিবারের অবিবাহিত প্রাপ্তবয়স্ক নারী (১৮+ বছর)",
      womenFarmers: "Rural daughters and adult women in West Bengal aged 18+ meeting the family income and residency conditions are eligible.",
      womenFarmersBn: "পশ্চিমবঙ্গের গ্রামীণ পরিবারের ১৮+ বছর বয়সী অবিবাহিত নারীরা আয়ের শর্ত পূরণ করলে যোগ্য।",
      ageLimit: "Applicant (bride) must be at least 18 years old; prospective groom must be at least 21 years old",
      ageLimitBn: "পাত্রীর বয়স অন্তত ১৮ বছর এবং পাত্রের বয়স অন্তত ২১ বছর হতে হবে",
      incomeLimit: "Annual family income not exceeding ₹1,50,000",
      incomeLimitBn: "বার্ষিক পারিবারিক আয় ₹১,৫০,০০০-এর বেশি নয়"
    },
    whoCanApply: [
      "Permanent resident of West Bengal (born in WB, living in WB for 5+ years, or parents permanent residents).",
      "Adult woman (18+) marrying for the first time with annual family income ≤ ₹1.50 lakh."
    ],
    whoCanApplyBn: [
      "পশ্চিমবঙ্গের স্থায়ী বাসিন্দা (জন্মসূত্রে বা ৫+ বছর বসবাসকারী)।",
      "প্রথম বিবাহে আবদ্ধ হতে চলা ১৮+ বছর বয়সী নারী যার পারিবারিক বার্ষিক আয় ₹১.৫০ লক্ষ বা তার কম।"
    ],
    whoCannotApply: [
      "Applicants under 18 years of age or prospective groom under 21 years.",
      "Families with annual income exceeding ₹1.50 lakh or non-residents of West Bengal."
    ],
    whoCannotApplyBn: [
      "পাত্রীর বয়স ১৮ বছরের কম বা পাত্রের বয়স ২১ বছরের কম হলে।",
      "বার্ষিক পারিবারিক আয় ₹১.৫০ লক্ষের বেশি বা পশ্চিমবঙ্গের বাইরের বাসিন্দা।"
    ],
    requiredDocuments: [
      { en: "Age Proof (Birth Certificate / Madhyamik Admit / Aadhaar)", bn: "বয়সের প্রমাণপত্র (জন্ম শংসাপত্র / মাধ্যমিক অ্যাডমিট / আধার)" },
      { en: "Self-Declaration of Unmarried Status & Family Income", bn: "অবিবাহিত ও পারিবারিক আয়ের স্ব-ঘোষণাপত্র" },
      { en: "Bride's Own Bank Account Passbook", bn: "পাত্রীর নিজস্ব ব্যাংক অ্যাকাউন্ট পাসবই" },
      { en: "Proof of Proposed Marriage (Invitation Card / Declaration) & Groom's Age Proof", bn: "বিবাহের প্রমাণপত্র ও পাত্রের বয়সের প্রমাণ" }
    ],
    applicationProcess: "Track submitted application status online on wbrupashree.gov.in.",
    applicationProcessBn: "wbrupashree.gov.in পোর্টালে আবেদনের অবস্থা অনলাইনে যাচাই করা যায়।",
    offlineProcess: "Collect and submit the free Rupashree application form at your Block Development Office (BDO) in rural areas 30 to 60 days prior to the proposed marriage date.",
    offlineProcessBn: "গ্রামীণ এলাকায় প্রস্তাবিত বিবাহের ৩০ থেকে ৬০ দিন আগে বিডিও (BDO) অফিস থেকে বিনামূল্যে ফর্ম সংগ্রহ করে জমা দিন।",
    helpline: "Block Development Office (BDO) / wbrupashree.gov.in",
    helplineBn: "ব্লক উন্নয়ন অফিস (BDO) / wbrupashree.gov.in",
    helplineTel: "",
    deadline: "Submit 30 to 60 days before the proposed marriage date",
    deadlineBn: "প্রস্তাবিত বিবাহের ৩০ থেকে ৬০ দিন আগে জমা দিতে হবে",
    officialPortalUrl: "https://wbrupashree.gov.in/",
    officialSourceUrl: "https://wbrupashree.gov.in/",
    officialSourceName: "Govt. of West Bengal — Rupashree Prakalpa",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-pmmvy",
    name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    nameBn: "প্রধানমন্ত্রী মাতৃ বন্দনা যোজনা (PMMVY)",
    govtLevel: "CENTRAL",
    applicableState: "All India",
    applicableRegion: "Rural & Urban India (Anganwadi / Health Sub-Centre)",
    applicableRegionBn: "সারা ভারতের গ্রামীণ ও শহর এলাকা (অঙ্গনওয়াড়ি কেন্দ্র)",
    category: "MATERNAL_NUTRITION",
    categoryLabelEn: "Maternal Health & Nutrition",
    categoryLabelBn: "মাতৃস্বাস্থ্য ও পুষ্টি সহায়তা",
    ruralEligibility: "RURAL_AND_URBAN",
    department: "Ministry of Women and Child Development, Government of India",
    departmentBn: "নারী ও শিশু উন্নয়ন মন্ত্রক, ভারত সরকার",
    purpose: "Provides conditional cash maternity benefit to pregnant and lactating women from socially and economically disadvantaged sections (including rural MGNREGA job card holders & women farmers) to compensate wage loss and improve nutrition.",
    purposeBn: "সামাজিক ও আর্থিকভাবে দুর্বল শ্রেণির (গ্রামীণ MGNREGA জব কার্ডধারী ও নারী কৃষকসহ) গর্ভবতী ও প্রসূতি নারীদের পুষ্টি ও মজুরি ক্ষতিপূরণে সরাসরি আর্থিক সহায়তা দেয়।",
    benefits: "₹5,000 in instalments directly to the woman's Aadhaar-seeded bank/post office account for the first living child, and ₹6,000 (in one instalment) for the second child if it is a girl child, subject to official PMMVY 2.0 guidelines.",
    benefitsBn: "PMMVY ২.০ নিয়ম অনুযায়ী প্রথম জীবিত সন্তানের জন্য কিস্তিতে ₹৫,০০০ এবং দ্বিতীয় সন্তান কন্যা হলে একক কিস্তিতে ₹৬,০০০ সরাসরি মায়ের ব্যাংক অ্যাকাউন্টে জমা হয়।",
    eligibility: {
      eligibleCategories: "Pregnant & lactating women aged 19+ from eligible categories (net family income < ₹8 lakh, MGNREGA Job Card holders, Kisan Samman Nidhi beneficiaries, e-Shram, BPL/NFSA ration card, SC/ST, or PMJAY beneficiaries)",
      eligibleCategoriesBn: "১৯+ বছর বয়সী গর্ভবতী ও প্রসূতি নারী যারা MGNREGA জব কার্ড, পিএম-কিষাণ, ই-শ্রম, BPL/NFSA রেশন কার্ড, SC/ST বা ₹৮ লক্ষের কম আয়ের যোগ্য শ্রেণিভুক্ত",
      womenFarmers: "Rural women farmers holding PM-KISAN, MGNREGA Job Card, or NFSA/BPL cards qualify directly under PMMVY 2.0.",
      womenFarmersBn: "পিএম-কিষাণ, MGNREGA জব কার্ড বা রেশন কার্ডধারী গ্রামীণ নারী কৃষকরা সরাসরি PMMVY ২.০-তে যোগ্য।"
    },
    whoCanApply: [
      "Pregnant and lactating women from rural and urban socially/economically disadvantaged categories specified under PMMVY 2.0.",
      "Must register pregnancy at an Anganwadi Centre / approved Health Facility with MCP card."
    ],
    whoCanApplyBn: [
      "PMMVY ২.০ নির্ধারিত যোগ্য শ্রেণিভুক্ত গ্রামীণ ও শহরের গর্ভবতী ও প্রসূতি মা।",
      "অঙ্গনওয়াড়ি কেন্দ্র বা সরকারি স্বাস্থ্যকেন্দ্রে গর্ভাবস্থা নথিভুক্ত (MCP কার্ড) থাকতে হবে।"
    ],
    whoCannotApply: [
      "Women in regular employment with Central/State Government or PSUs receiving similar paid maternity benefits."
    ],
    whoCannotApplyBn: [
      "কেন্দ্রীয়/রাজ্য সরকার বা PSU-তে স্থায়ী চাকরিরত নারীরা যারা ইতিমধ্যে সরকারি মাতৃত্বকালীন সুবিধা পান।"
    ],
    requiredDocuments: [
      { en: "Aadhaar Card of Mother", bn: "মায়ের আধার কার্ড" },
      { en: "Mother & Child Protection (MCP) Card", bn: "মা ও শিশু সুরক্ষা (MCP) কার্ড" },
      { en: "Aadhaar-linked Bank / Post Office Account", bn: "আধার সংযুক্ত ব্যাংক বা পোস্ট অফিস অ্যাকাউন্ট" },
      { en: "Eligibility Proof (MGNREGA / PM-KISAN / NFSA Ration / SC-ST / Income Certificate)", bn: "যোগ্যতার প্রমাণ (MGNREGA / PM-KISAN / রেশন কার্ড / আয়ের শংসাপত্র)" }
    ],
    applicationProcess: "Register online on pmmvy.wcd.gov.in (Citizen Login) or through the village Anganwadi Worker (AWW) / ASHA Worker.",
    applicationProcessBn: "pmmvy.wcd.gov.in পোর্টালে অনলাইনে অথবা গ্রামের অঙ্গনওয়াড়ি কর্মী (AWW) বা আশা (ASHA) কর্মীর মাধ্যমে নথিভুক্ত করুন।",
    offlineProcess: "Visit your village Anganwadi Centre (AWC) or local Block CDPO Office with your MCP Card and Aadhaar.",
    offlineProcessBn: "MCP কার্ড ও আধার কার্ড নিয়ে গ্রামের অঙ্গনওয়াড়ি কেন্দ্র (AWC) বা ব্লক CDPO অফিসে যোগাযোগ করুন।",
    helpline: "14408 (PMMVY Official Helpline) / Local Anganwadi Centre",
    helplineBn: "১৪৪০৮ (PMMVY সরকারি হেল্পলাইন) / স্থানীয় অঙ্গনওয়াড়ি কেন্দ্র",
    helplineTel: "14408",
    deadline: "Register within 270 days from childbirth / early pregnancy as per PMMVY norms",
    deadlineBn: "গর্ভাবস্থার শুরুতে বা সন্তান জন্মের ২৭০ দিনের মধ্যে আবেদন করতে হয়",
    officialPortalUrl: "https://pmmvy.wcd.gov.in/",
    officialSourceUrl: "https://pmmvy.wcd.gov.in/",
    officialSourceName: "Ministry of Women & Child Development — PMMVY",
    lastVerifiedDate: "2026-04-01"
  },
  {
    id: "non-agri-ssy-sukanya",
    name: "Sukanya Samriddhi Yojana (SSY — Girl Child Savings)",
    nameBn: "সুকন্যা সমৃদ্ধি যোজনা (SSY — কন্যা সন্তান সঞ্চয় প্রকল্প)",
    govtLevel: "CENTRAL",
    applicableState: "All India",
    applicableRegion: "All Post Offices (including Rural Branch Post Offices) & Authorized Banks",
    applicableRegionBn: "গ্রামীণ ডাকঘরসহ সারা ভারতের সকল পোস্ট অফিস ও অনুমোদিত ব্যাংক",
    category: "SAVINGS_EDUCATION",
    categoryLabelEn: "Girl Child Savings & Education",
    categoryLabelBn: "কন্যা সন্তানের সঞ্চয় ও শিক্ষা",
    ruralEligibility: "RURAL_AND_URBAN",
    department: "Ministry of Finance (National Savings Institute), Government of India",
    departmentBn: "অর্থ মন্ত্রক (জাতীয় সঞ্চয় সংস্থা), ভারত সরকার",
    purpose: "Government-backed high-interest small savings scheme enabling rural and urban parents/guardians to save safely for a girl child's higher education and future financial security.",
    purposeBn: "গ্রামীণ ও শহরের অভিভাবকদের কন্যা সন্তানের উচ্চশিক্ষা ও ভবিষ্যৎ সুরক্ষার জন্য ভারত সরকারের নিরাপদ ও উচ্চ সুদের ক্ষুদ্র সঞ্চয় প্রকল্প।",
    benefits: "Start with as little as ₹250 per financial year (up to ₹1.50 lakh/year), quarterly government-notified interest rate, and income-tax exemption on deposits/interest/maturity as per prevailing rules.",
    benefitsBn: "বছরে মাত্র ₹২৫০ থেকে শুরু করে ₹১.৫০ লক্ষ পর্যন্ত জমা করা যায়; সরকার নির্ধারিত উচ্চ সুদ এবং সম্পূর্ণ নিরাপদ সরকারি গ্যারান্টি।",
    eligibility: {
      eligibleCategories: "Parents or legal guardians of a girl child below 10 years of age (up to 2 girl children per family; exceptions for twins/triplets)",
      eligibleCategoriesBn: "১০ বছরের কম বয়সী কন্যা সন্তানের পিতা-মাতা বা বৈধ অভিভাবক (পরিবারে সর্বাধিক ২ কন্যা; যমজ সন্তানের ক্ষেত্রে ছাড়)",
      womenFarmers: "Rural mothers and women farmers can easily open an SSY account at their village Post Office (Gramin Dak Sevak BO) or local bank branch.",
      womenFarmersBn: "গ্রামীণ মা ও নারী কৃষকরা সহজেই গ্রামের পোস্ট অফিসে (ডাকঘর) বা স্থানীয় ব্যাংকে এই অ্যাকাউন্ট খুলতে পারেন।",
      ageLimit: "Girl child must be under 10 years at the time of opening the account",
      ageLimitBn: "অ্যাকাউন্ট খোলার সময় কন্যা সন্তানের বয়স ১০ বছরের কম হতে হবে"
    },
    whoCanApply: [
      "Indian resident parents or legal guardians of a girl child aged below 10 years (both rural and urban families)."
    ],
    whoCanApplyBn: [
      "১০ বছরের কম বয়সী কন্যা সন্তানের ভারতীয় নাগরিক পিতা-মাতা বা অভিভাবক (গ্রামীণ ও শহর উভয় পরিবার)।"
    ],
    whoCannotApply: [
      "Girl child aged 10 years or older at account opening, or non-resident Indians (NRIs)."
    ],
    whoCannotApplyBn: [
      "অ্যাকাউন্ট খোলার সময় কন্যা সন্তানের বয়স ১০ বছর বা তার বেশি হলে এবং প্রবাসী ভারতীয় (NRI)।"
    ],
    requiredDocuments: [
      { en: "Girl Child's Birth Certificate", bn: "কন্যা সন্তানের জন্ম শংসাপত্র" },
      { en: "Parent / Guardian Aadhaar Card & PAN (if applicable)", bn: "অভিভাবকের আধার কার্ড" },
      { en: "Passport-size Photographs", bn: "পাসপোর্ট সাইজ ছবি" },
      { en: "Initial Deposit (minimum ₹250)", bn: "প্রাথমিক জমা (ন্যূনতম ₹২৫০)" }
    ],
    applicationProcess: "Verify current quarterly interest rates and rules on nsiindia.gov.in or indiapost.gov.in.",
    applicationProcessBn: "nsiindia.gov.in বা indiapost.gov.in পোর্টালে বর্তমান সুদের হার ও নিয়মাবলী যাচাই করুন।",
    offlineProcess: "Visit your village Branch Post Office or nearest authorized nationalized bank branch to open the account with ₹250.",
    offlineProcessBn: "ন্যূনতম ₹২৫০ নিয়ে আপনার গ্রামের পোস্ট অফিস বা নিকটবর্তী রাষ্ট্রায়ত্ত ব্যাংকে গিয়ে অ্যাকাউন্ট খুলুন।",
    helpline: "1800-266-6868 (India Post Toll-Free)",
    helplineBn: "১৮০০-২৬৬-৬৮৬৮ (ইন্ডিয়া পোস্ট টোল-ফ্রি)",
    helplineTel: "18002666868",
    deadline: "Open any time before the girl child turns 10 years old",
    deadlineBn: "কন্যা সন্তানের বয়স ১০ বছর হওয়ার আগে যেকোনো সময় খোলা যায়",
    officialPortalUrl: "https://www.nsiindia.gov.in/",
    officialSourceUrl: "https://www.nsiindia.gov.in/",
    officialSourceName: "Ministry of Finance — National Savings Institute (SSY)",
    lastVerifiedDate: "2026-04-01"
  }
];

export function getNonAgriSchemeClassification(scheme) {
  if (!scheme) return { eligible: false, tier: "NOT_APPLICABLE" };
  if (scheme.ruralEligibility === "RURAL_ONLY") {
    return {
      eligible: true,
      tier: "RURAL_ONLY",
      badgeEn: "Rural Women Eligible • Rural Areas Only (Urban Excluded)",
      badgeBn: "শুধুমাত্র গ্রামীণ নারীদের জন্য (শহর এলাকা প্রযোজ্য নয়)",
      badgeClass: "bg-amber-100 text-amber-950 border-amber-300"
    };
  }
  return {
    eligible: true,
    tier: "RURAL_AND_URBAN",
    badgeEn: "Rural Women Eligible • Rural & Urban",
    badgeBn: "গ্রামীণ নারী যোগ্য • গ্রামীণ ও শহর উভয় এলাকা",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300"
  };
}

export function getWomenNonAgriSchemes(filters = {}) {
  const mode = filters.ruralMode || "ALL"; // "ALL" | "RURAL_ONLY" | "WB_STATE" | "CENTRAL"
  const search = String(filters.search || "").trim().toLowerCase();
  const stateFilter = String(filters.stateName || "ALL").trim();

  return WOMEN_RURAL_NON_AGRI_SCHEMES
    .filter((scheme) => {
      if (mode === "RURAL_ONLY" && scheme.ruralEligibility !== "RURAL_ONLY") return false;
      if (mode === "WB_STATE" && !String(scheme.applicableState || "").toLowerCase().includes("west bengal")) return false;
      if (mode === "CENTRAL" && scheme.govtLevel !== "CENTRAL") return false;
      if (stateFilter && stateFilter !== "ALL") {
        const st = String(scheme.applicableState || "").toLowerCase();
        const target = stateFilter.toLowerCase();
        if (!st.includes("all india") && !st.includes(target)) return false;
      }
      if (!search) return true;
      const haystack = [
        scheme.name,
        scheme.nameBn,
        scheme.department,
        scheme.departmentBn,
        scheme.categoryLabelEn,
        scheme.categoryLabelBn,
        scheme.purpose,
        scheme.purposeBn,
        scheme.benefits,
        scheme.benefitsBn,
        scheme.applicableState
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(search);
    })
    .map((scheme) => ({
      scheme,
      classification: getNonAgriSchemeClassification(scheme)
    }));
}

// ----------------------------------------------------------------------------
// ALL 10 WOMEN AGRI-ENTREPRENEURSHIP TOPICS (Bilingual EN + Simple BN)
// ----------------------------------------------------------------------------
export const WOMEN_ENTREPRENEURSHIP_TOPICS = [
  {
    id: "ent-agribusiness-ideas",
    num: 1,
    en: "Women-Led Agribusiness Ideas",
    bn: "নারী-নেতৃত্বাধীন কৃষি ব্যবসার ধারণা",
    descEn: "Low-capital, high-demand village enterprises: vermicompost units, spice grinding, dal/millet cleaning, honeybee keeping, floriculture, and kitchen-garden seedling supply.",
    descBn: "কম পুঁজিতে গ্রামীণ কৃষি ব্যবসা: কেঁচো সার উৎপাদন, মশলা গুঁড়ো, ডাল-মিলেট প্রক্রিয়াকরণ, মৌমাছি পালন, ফুল চাষ ও চারা সরবরাহ।",
    actionTab: "training",
    actionLabelEn: "Explore Training Guides →",
    actionLabelBn: "প্রশিক্ষণ গাইড দেখুন →"
  },
  {
    id: "ent-small-scale",
    num: 2,
    en: "Small-Scale Agricultural Businesses",
    bn: "ক্ষুদ্র ও মাঝারি কৃষি ব্যবসা",
    descEn: "Household-friendly livestock & allied units: backyard poultry, goat rearing, dairy milk collection, ornamental fish, and seasonal vegetable aggregation.",
    descBn: "গৃহভিত্তিক পশুপালন ও সহায়ক ব্যবসা: হাঁস-মুরগি পালন, ছাগল পালন, দুগ্ধ সংগ্রহ, রঙিন মাছ ও মৌসুমী সবজি সংগ্রহ।",
    actionTab: "schemes",
    actionLabelEn: "Check Dairy & Poultry Subsidies →",
    actionLabelBn: "ভর্তুকি প্রকল্প দেখুন →"
  },
  {
    id: "ent-food-processing",
    num: 3,
    en: "Food Processing & Value Addition",
    bn: "খাদ্য প্রক্রিয়াকরণ ও মূল্য সংযোজন",
    descEn: "Convert raw harvests into higher-margin pickles, turmeric/chilli powder, puffed/flattened rice, papad, jams, and packaged pulses using PMFME support.",
    descBn: "কাঁচা ফসল থেকে আচার, হলুদ-লঙ্কা গুঁড়ো, মুড়ি-চিঁড়ে, পাঁপড়, জ্যাম ও প্যাকেটজাত ডাল তৈরি করে বেশি লাভ অর্জন (PMFME সহায়তা)।",
    portalUrl: "https://pmfme.mofpi.gov.in/",
    actionLabelEn: "PMFME Official Portal ↗",
    actionLabelBn: "PMFME সরকারি পোর্টাল ↗"
  },
  {
    id: "ent-nursery-seed",
    num: 4,
    en: "Nursery & Seed Production",
    bn: "নার্সারি ও উন্নত বীজ উৎপাদন",
    descEn: "Raise disease-free vegetable seedlings (tomato, brinjal, chilli, marigold) in pro-trays and shade-nets, plus village-level certified seed multiplication.",
    descBn: "প্রো-ট্রে ও শেড-নেটে রোগমুক্ত সবজি ও ফুলের চারা তৈরি এবং গ্রাম পর্যায়ে উন্নত মানের বীজ উৎপাদন ব্যবসা।",
    actionTab: "training",
    actionLabelEn: "View Nursery Learning Guides →",
    actionLabelBn: "নার্সারি প্রশিক্ষণ দেখুন →"
  },
  {
    id: "ent-mushroom",
    num: 5,
    en: "Mushroom Cultivation",
    bn: "মাশরুম চাষ (ঝিনুক ও দুধ মাশরুম)",
    descEn: "Ideal indoor business for rural women using paddy straw and small rooms — Oyster (ঝিনুক) & Milky (দুধ) mushroom cycles return harvest within 25–35 days.",
    descBn: "ধানের খড় ও ঘরের ছোট জায়গাতেই নারীদের জন্য আদর্শ ব্যবসা — ঝিনুক ও দুধ মাশরুম ২৫–৩৫ দিনে ফলন দেয়।",
    actionTab: "training",
    actionLabelEn: "Watch Mushroom Training →",
    actionLabelBn: "মাশরুম চাষ শিখুন →"
  },
  {
    id: "ent-shg-enterprise",
    num: 6,
    en: "SHG-Based Entrepreneurship",
    bn: "স্বনির্ভর গোষ্ঠী (SHG) ভিত্তিক উদ্যোগ",
    descEn: "Pool savings through DAY-NRLM / West Bengal Anandadhara SHGs to access Revolving Fund, Community Investment Fund (CIF), PMFME Seed Capital, and collective village units.",
    descBn: "DAY-NRLM / আনন্দধারা স্বনির্ভর গোষ্ঠীর মাধ্যমে রিভলভিং ফান্ড, CIF ও PMFME সিড ক্যাপিটাল নিয়ে যৌথ গ্রামীণ উদ্যোগ গড়ে তুলুন।",
    actionTab: "shg",
    actionLabelEn: "Search Verified Women SHGs →",
    actionLabelBn: "SHG অনুসন্ধান করুন →"
  },
  {
    id: "ent-business-planning",
    num: 7,
    en: "Business Planning & Compliance",
    bn: "ব্যবসা পরিকল্পনা ও প্রয়োজনীয় নথি",
    descEn: "Step-by-step basics: calculate unit cost vs selling price, maintain daily cash records, obtain free Udyam Registration & basic FSSAI registration for food products.",
    descBn: "ধাপে ধাপে প্রস্তুতি: উৎপাদন খরচ ও লাভের হিসাব, দৈনিক হিসাব খাতা, উদ্যম (Udyam) নিবন্ধন এবং খাদ্য পণ্যের জন্য FSSAI নথিভুক্তি।",
    portalUrl: "https://udyamregistration.gov.in/",
    actionLabelEn: "Udyam Official Portal ↗",
    actionLabelBn: "Udyam সরকারি পোর্টাল ↗"
  },
  {
    id: "ent-training-skills",
    num: 8,
    en: "Training & Skill Development",
    bn: "প্রশিক্ষণ ও দক্ষতা উন্নয়ন",
    descEn: "Attend free district KVK (Krishi Vigyan Kendra), ATMA, RSETI, and Krishi Sakhi hands-on courses in mushroom, food processing, dairy, and organic inputs.",
    descBn: "জেলা KVK (কৃষি বিজ্ঞান কেন্দ্র), ATMA, RSETI এবং কৃষি সখী কর্মসূচিতে বিনামূল্যে হাতে-কলমে প্রশিক্ষণ নিন।",
    actionTab: "training",
    actionLabelEn: "Open Women Agriculture Training →",
    actionLabelBn: "কৃষি প্রশিক্ষণ বিভাগ খুলুন →"
  },
  {
    id: "ent-govt-schemes-finance",
    num: 9,
    en: "Government Schemes & Financial Support",
    bn: "সরকারি প্রকল্প ও আর্থিক সহায়তা",
    descEn: "Combine Kisan Credit Card (KCC), PMFME (up to ₹40,000 SHG seed capital & 35% subsidy), Women FPO equity grants (10,000 FPO scheme), and MUDRA / bank linkage credit.",
    descBn: "KCC কৃষি ঋণ, PMFME (₹৪০,০০০ SHG সিড ক্যাপিটাল ও ৩৫% ভর্তুকি), নারী FPO অনুদান ও ব্যাংক ঋণ সহায়তা।",
    actionTab: "schemes",
    actionLabelEn: "Browse Eligibility Schemes →",
    actionLabelBn: "যোগ্য সরকারি প্রকল্প দেখুন →"
  },
  {
    id: "ent-market-opportunities",
    num: 10,
    en: "Market Opportunities & Direct Selling",
    bn: "বাজারের সুযোগ ও সরাসরি বিপণন",
    descEn: "Check daily APMC Mandi rates before selling, aggregate through Women FPOs & SHG haats, and list graded produce on e-NAM for transparent price discovery.",
    descBn: "বিক্রির আগে দৈনিক মান্ডি বাজারদর যাচাই করুন, নারী FPO ও স্বনির্ভর হাটের মাধ্যমে এবং e-NAM পোর্টালে সরাসরি বিক্রয় করুন।",
    actionRoute: "market",
    actionLabelEn: "Check Live Mandi Market Prices →",
    actionLabelBn: "মান্ডি বাজারদর দেখুন →"
  }
];

// ----------------------------------------------------------------------------
// EXPERT GUIDANCE — 4 CATEGORIES MAPPED HONESTLY TO CONFIGURED ADVISORS ONLY
// ----------------------------------------------------------------------------
// NEVER invent advisor names, qualifications, phone numbers, or emails.
// Reads exclusively from state.professors (configured faculty/advisor directory).
// ----------------------------------------------------------------------------
export const WOMEN_EXPERT_CATEGORIES = [
  {
    key: "AGRICULTURE",
    en: "Agriculture-Related Guidance",
    bn: "কৃষি সংক্রান্ত বিশেষজ্ঞ পরামর্শ",
    descEn: "Crop cultivation, pest & plant disease diagnosis, soil health, seeds, genetics, tissue culture & lab management.",
    descBn: "ফসল চাষ, রোগ ও পোকা দমন, মাটি পরীক্ষা, উন্নত বীজ, টিস্যু কালচার ও কৃষি বিজ্ঞান পরামর্শ।",
    keywords: ["agronomy", "soil", "pathology", "entomology", "genetics", "tissue culture", "biological", "botany", "laboratory", "horticulture", "crop", "agriculture", "extension"]
  },
  {
    key: "ENTREPRENEURSHIP",
    en: "Women Farmer Entrepreneurship Guidance",
    bn: "নারী কৃষি-উদ্যোক্তা ও ব্যবসা পরামর্শ",
    descEn: "Rural agribusiness, value addition, SHG/FPO collectives, branding, intellectual property (IPR), and market strategy.",
    descBn: "গ্রামীণ কৃষি ব্যবসা, মূল্য সংযোজন, SHG/FPO সংগঠন, পণ্যের সুরক্ষা (IPR) ও বাজার পরিকল্পনা।",
    keywords: ["extension", "rural development", "intellectual property", "ipr", "business", "entrepreneur", "marketing", "economics"]
  },
  {
    key: "GOVT_SCHEMES",
    en: "Government Scheme Guidance",
    bn: "সরকারি প্রকল্প ও সহায়তা পরামর্শ",
    descEn: "Navigating rural development schemes, agricultural extension programmes, SHG linkage, and official documentation.",
    descBn: "গ্রামীণ উন্নয়ন ও কৃষি প্রকল্পে আবেদন, SHG সংযোগ এবং সরকারি নথিভুক্তি সংক্রান্ত পরামর্শ।",
    keywords: ["extension", "rural development", "scheme", "policy", "community"]
  },
  {
    key: "TRAINING_SKILLS",
    en: "Training & Skill Development Guidance",
    bn: "প্রশিক্ষণ ও দক্ষতা উন্নয়ন পরামর্শ",
    descEn: "Hands-on farm skills, laboratory & soil testing methods, tissue culture techniques, and rural extension training.",
    descBn: "হাতে-কলমে কৃষি দক্ষতা, মাটি ও ল্যাব পরীক্ষা, টিস্যু কালচার এবং গ্রামীণ সম্প্রসারণ প্রশিক্ষণ।",
    keywords: ["extension", "rural development", "laboratory", "tissue culture", "agronomy", "soil", "training", "skill"]
  }
];

/**
 * Matches ONLY real configured advisors from state.professors against the chosen
 * guidance category. Returns an empty array if no configured advisor matches —
 * never fabricates fake experts.
 */
export function getAdvisorsForWomenCategory(professors = [], categoryKey = "AGRICULTURE") {
  const list = Array.isArray(professors) ? professors.filter((p) => p && p.id && p.name) : [];
  if (list.length === 0) return [];
  const cat = WOMEN_EXPERT_CATEGORIES.find((c) => c.key === categoryKey);
  if (!cat) return list;

  return list.filter((prof) => {
    const haystack = [
      prof.specialization,
      prof.department,
      prof.subject,
      prof.designation
    ].filter(Boolean).join(" ").toLowerCase();
    return cat.keywords.some((kw) => haystack.includes(kw));
  });
}

// ----------------------------------------------------------------------------
// SCHEME INTEGRATION HELPERS (REUSES PHASE 5 — ZERO DUPLICATION)
// ----------------------------------------------------------------------------

/**
 * Classifies each verified scheme from Phase 5's single source of truth so we
 * NEVER falsely label a general scheme as women-exclusive.
 */
export function getWomenSchemeClassification(scheme) {
  if (!scheme) return { eligible: false, tier: "NOT_APPLICABLE" };
  const id = String(scheme.id || "");
  if (OFFICIALLY_WOMEN_DEDICATED_SCHEME_IDS.has(id)) {
    return {
      eligible: true,
      tier: "WOMEN_DEDICATED",
      badgeEn: "Women-Focused / Dedicated Scheme",
      badgeBn: "নারী কৃষক বিশেষ প্রকল্প",
      badgeClass: "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300"
    };
  }
  if (WOMEN_PRIORITY_ENHANCED_SCHEME_IDS.has(id)) {
    return {
      eligible: true,
      tier: "GENERAL_WOMEN_PRIORITY",
      badgeEn: "General Scheme • Higher Women Priority/Subsidy",
      badgeBn: "সাধারণ প্রকল্প • নারীদের অগ্রাধিকার/বেশি ভর্তুকি",
      badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300"
    };
  }
  if (scheme.womenFarmerEligible === true) {
    return {
      eligible: true,
      tier: "GENERAL_WOMEN_ELIGIBLE",
      badgeEn: "General Scheme • Women Farmers Eligible",
      badgeBn: "সাধারণ কৃষি প্রকল্প • নারী কৃষকরা আবেদনযোগ্য",
      badgeClass: "bg-sky-100 text-sky-900 border-sky-300"
    };
  }
  return { eligible: false, tier: "NOT_APPLICABLE" };
}

function scoreWomenSchemePriority(scheme, classification) {
  const st = String(scheme?.applicableState || "").toLowerCase();
  const isWB = st.includes("west bengal");
  const isCentral = scheme?.govtLevel === "CENTRAL" || st.includes("all india");
  let score = 0;
  if (isWB) score += 40; // West Bengal Government priority
  if (classification.tier === "WOMEN_DEDICATED") score += 35;
  else if (classification.tier === "GENERAL_WOMEN_PRIORITY") score += 20;
  if (isCentral) score += 15; // Applicable Central Government priority
  return score;
}

/**
 * Returns women-eligible schemes directly from Phase 5's merged database
 * without duplicating any scheme records, prioritizing West Bengal & applicable
 * Central Government schemes cleanly.
 * @param {Array} cloudSchemes - state.agricultureSchemes
 * @param {Object} filters - { mode: 'ALL'|'WB_PRIORITY'|'CENTRAL_ONLY'|'WOMEN_DEDICATED'|'GENERAL_ELIGIBLE', stateName, category, search }
 */
export function getWomenFarmerSchemes(cloudSchemes = [], filters = {}) {
  const mode = filters.mode || "ALL";
  const allPublicSchemes = mergeAgricultureSchemes(cloudSchemes, false);

  const effectiveState =
    mode === "WB_PRIORITY" && (!filters.stateName || filters.stateName === "ALL")
      ? "West Bengal"
      : (filters.stateName || "ALL");

  // Apply Phase 5's verified state/category/search filter first (zero duplicated logic!)
  const preFiltered = filterAgricultureSchemes(allPublicSchemes, {
    stateName: effectiveState,
    category: filters.category || "ALL",
    search: filters.search || "",
    womenOnly: true
  });

  return preFiltered
    .map((scheme) => ({
      scheme,
      classification: getWomenSchemeClassification(scheme)
    }))
    .filter(({ scheme, classification }) => {
      if (!classification.eligible) return false;
      if (mode === "WOMEN_DEDICATED") return classification.tier === "WOMEN_DEDICATED";
      if (mode === "GENERAL_ELIGIBLE") return classification.tier !== "WOMEN_DEDICATED";
      if (mode === "CENTRAL_ONLY") return scheme.govtLevel === "CENTRAL";
      if (mode === "WB_PRIORITY") {
        const st = String(scheme.applicableState || "").toLowerCase();
        return st.includes("west bengal") || scheme.govtLevel === "CENTRAL";
      }
      return true;
    })
    .sort((a, b) => scoreWomenSchemePriority(b.scheme, b.classification) - scoreWomenSchemePriority(a.scheme, a.classification));
}

// ----------------------------------------------------------------------------
// DISCUSSION FILTERING & THREADED COMMENT HELPERS
// ----------------------------------------------------------------------------

/**
 * Filters Women Farmer Discussion Board posts from the unified /communityPosts
 * collection without altering or translating user-written content.
 */
export function filterWomenDiscussions(communityPosts = [], filters = {}, isAdmin = false) {
  const category = filters.category || "ALL";
  const query = String(filters.search || "").trim().toLowerCase();

  return (Array.isArray(communityPosts) ? communityPosts : [])
    .filter((p) => {
      if (!p) return false;
      if (p.board !== "WOMEN_FARMER") return false;
      if (!isAdmin && p.status !== "ACTIVE") return false;
      if (category !== "ALL" && (p.category || "GENERAL") !== category) return false;
      if (!query) return true;

      const catMeta = getDiscussionCategoryMeta(p.category || "GENERAL");
      const haystack = [
        p.title,
        p.body,
        p.authorName,
        p.district,
        p.collegeGroup,
        catMeta.en,
        catMeta.bn
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => (Number(b.createdAtMs) || 0) - (Number(a.createdAtMs) || 0));
}

/**
 * Organizes flat comments under a post into top-level comments and nested replies
 * while preserving original user text untouched.
 */
export function buildCommentThreads(comments = [], isAdmin = false, currentUid = "") {
  const visible = (Array.isArray(comments) ? comments : []).filter((c) =>
    c && (c.status === "ACTIVE" || isAdmin || (currentUid && c.authorId === currentUid))
  );
  const sorted = [...visible].sort((a, b) => (Number(a.createdAtMs) || 0) - (Number(b.createdAtMs) || 0));
  const byId = new Map(sorted.map((c) => [c.id, c]));
  const roots = [];
  const repliesByParent = new Map();

  for (const c of sorted) {
    const pid = String(c.parentCommentId || "").trim();
    if (pid && byId.has(pid) && pid !== c.id) {
      if (!repliesByParent.has(pid)) repliesByParent.set(pid, []);
      repliesByParent.get(pid).push(c);
    } else {
      roots.push(c);
    }
  }

  return roots.map((root) => ({
    comment: root,
    replies: repliesByParent.get(root.id) || []
  }));
}

// ----------------------------------------------------------------------------
// PHASE 4: WOMEN SUCCESS STORIES — CATEGORIES, VALIDATION & MODERATION HELPERS
// ----------------------------------------------------------------------------

export const WOMEN_STORY_CATEGORIES = [
  { key: "CROP_FARMING", en: "Crop Farming", bn: "ফসল চাষ" },
  { key: "ORGANIC_FARMING", en: "Organic & Natural Farming", bn: "জৈব ও প্রাকৃতিক কৃষি" },
  { key: "DAIRY_LIVESTOCK", en: "Dairy & Livestock", bn: "দুগ্ধ ও পশুপালন" },
  { key: "HORTICULTURE_NURSERY", en: "Horticulture & Nursery", bn: "উদ্যানপালন ও নার্সারি" },
  { key: "POULTRY_FISHERIES", en: "Poultry & Fisheries", bn: "পোল্ট্রি ও মৎস্য চাষ" },
  { key: "SHG_ENTERPRISE", en: "SHG & Rural Enterprise", bn: "SHG ও গ্রামীণ উদ্যোগ" },
  { key: "AGRI_INNOVATION", en: "Agri-Innovation & Mushroom", bn: "কৃষি উদ্ভাবন ও মাশরুম" },
  { key: "RURAL_LEADERSHIP", en: "Women Leadership & Schemes", bn: "নারী নেতৃত্ব ও প্রকল্প" },
  { key: "GENERAL", en: "Other Success Story", bn: "অন্যান্য সাফল্যের গল্প" }
];

export const ALLOWED_STORY_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp"
]);

export const MAX_STORY_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function getStoryCategoryMeta(key) {
  return WOMEN_STORY_CATEGORIES.find((c) => c.key === key) || WOMEN_STORY_CATEGORIES[WOMEN_STORY_CATEGORIES.length - 1];
}

export function hasUnsafeStoryScript(value) {
  const s = String(value || "");
  if (!s) return false;
  return (
    /<\s*(script|iframe|object|embed|svg|style)\b/i.test(s) ||
    /javascript\s*:/i.test(s) ||
    /\bon(error|load|click|mouseover|focus)\s*=/i.test(s)
  );
}

/**
 * Validates Women Success Story submission/edit fields on the client before write.
 * Mirrors firestore.rules constraints to prevent invalid writes and script injection.
 */
export function validateWomenSuccessStoryInput(input = {}, { allowShortLegacyBody = false } = {}) {
  const title = String(input.title || "").trim();
  const body = String(input.body || "").trim();
  const authorName = String(input.authorName || "").trim();
  const location = String(input.location || input.district || "").trim();
  const storyCategory = String(input.storyCategory || "CROP_FARMING").trim();
  const moderationNote = String(input.moderationNote || "").trim();

  if (title.length < 3) {
    return { ok: false, error: "Please enter a story title (at least 3 characters)." };
  }
  if (title.length > 140) {
    return { ok: false, error: "Story title must be 140 characters or fewer." };
  }
  const minBody = allowShortLegacyBody ? 5 : 20;
  if (body.length < minBody) {
    return { ok: false, error: `Please write your success story (at least ${minBody} characters).` };
  }
  if (body.length > 3000) {
    return { ok: false, error: "Story content must be 3,000 characters or fewer." };
  }
  if (authorName.length < 2 || authorName.length > 80) {
    return { ok: false, error: "Please enter an author name (2 to 80 characters)." };
  }
  if (location.length < 2 || location.length > 120) {
    return { ok: false, error: "Please enter your village, district, or state (2 to 120 characters)." };
  }
  if (!WOMEN_STORY_CATEGORIES.some((c) => c.key === storyCategory)) {
    return { ok: false, error: "Please select a valid story category." };
  }
  if (moderationNote.length > 300) {
    return { ok: false, error: "Moderation note must be 300 characters or fewer." };
  }
  if (
    hasUnsafeStoryScript(title) ||
    hasUnsafeStoryScript(body) ||
    hasUnsafeStoryScript(authorName) ||
    hasUnsafeStoryScript(location) ||
    hasUnsafeStoryScript(moderationNote)
  ) {
    return { ok: false, error: "HTML scripts, embedded tags, or executable links are not permitted in story content." };
  }

  return {
    ok: true,
    cleaned: {
      title,
      body,
      authorName,
      location,
      district: location.slice(0, 80),
      storyCategory,
      moderationNote
    }
  };
}

/**
 * Validates optional story image uploads (strict raster images only, max 5 MB).
 */
export function validateStoryImageFile(file) {
  if (!file) return { ok: true, file: null };
  const mime = String(file.type || "").toLowerCase().trim();
  const name = String(file.name || "").toLowerCase().trim();
  const extOk = /\.(jpe?g|png|webp)$/i.test(name);
  if (!ALLOWED_STORY_IMAGE_TYPES.has(mime) || (name && !extOk)) {
    return {
      ok: false,
      error: "Only JPG, PNG, or WEBP photos are allowed for story images."
    };
  }
  if (typeof file.size !== "number" || file.size <= 0) {
    return { ok: false, error: "Selected image file appears empty. Please choose another photo." };
  }
  if (file.size > MAX_STORY_IMAGE_BYTES) {
    return {
      ok: false,
      error: "Image is too large. Maximum allowed story photo size is 5 MB."
    };
  }
  return { ok: true, file };
}

/**
 * Normalizes story moderation state while preserving all legacy Admin-added
 * ACTIVE stories (which may not have an explicit moderationStatus field).
 */
export function getStoryModerationMeta(story = {}) {
  const rawMod = String(story?.moderationStatus || "").toUpperCase();
  const rawStatus = String(story?.status || "ACTIVE").toUpperCase();

  if (rawMod === "DRAFT") {
    return {
      code: "DRAFT",
      isPublic: false,
      labelEn: "Draft (Private)",
      labelBn: "খসড়া (ব্যক্তিগত)",
      badgeClass: "bg-slate-100 text-slate-800 border-slate-300"
    };
  }
  if (rawMod === "PENDING") {
    return {
      code: "PENDING",
      isPublic: false,
      labelEn: "Pending Admin Approval",
      labelBn: "অ্যাডমিন অনুমোদনের অপেক্ষায়",
      badgeClass: "bg-amber-100 text-amber-950 border-amber-300"
    };
  }
  if (rawMod === "REJECTED") {
    return {
      code: "REJECTED",
      isPublic: false,
      labelEn: "Changes Requested / Rejected",
      labelBn: "সংশোধন প্রয়োজন / প্রত্যাখ্যাত",
      badgeClass: "bg-rose-100 text-rose-900 border-rose-300"
    };
  }
  if (rawStatus === "HIDDEN") {
    return {
      code: "HIDDEN",
      isPublic: false,
      labelEn: "Hidden by Admin",
      labelBn: "অ্যাডমিন দ্বারা গোপন",
      badgeClass: "bg-slate-200 text-slate-800 border-slate-300"
    };
  }
  return {
    code: "APPROVED",
    isPublic: true,
    labelEn: "Approved & Public",
    labelBn: "অনুমোদিত ও প্রকাশিত",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300"
  };
}

/**
 * Merges public /communityPosts and private owner myCommunityPosts without
 * duplicates, scoped strictly to Women Farmer Success Stories.
 */
export function mergeWomenSuccessStories(publicPosts = [], myPosts = []) {
  const byId = new Map();
  const ingest = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || !item.id) continue;
      if (item.board !== "WOMEN_FARMER" || item.category !== "SUCCESS_STORIES") continue;
      byId.set(item.id, item);
    }
  };
  ingest(publicPosts);
  ingest(myPosts);
  return Array.from(byId.values()).sort(
    (a, b) => (Number(b.createdAtMs || b.updatedAtMs) || 0) - (Number(a.createdAtMs || a.updatedAtMs) || 0)
  );
}

/**
 * Filters Women Success Stories enforcing public visibility vs owner/Admin access:
 * - Unauthenticated / other users see ONLY Approved + Active stories.
 * - Authenticated authors also see their own Pending / Draft / Rejected stories.
 * - Admins see ALL stories with optional status filtering.
 */
export function filterWomenSuccessStories({
  publicPosts = [],
  myPosts = [],
  storyCategory = "ALL",
  statusFilter = "ALL",
  search = "",
  currentUid = "",
  isAdmin = false
} = {}) {
  const merged = mergeWomenSuccessStories(publicPosts, myPosts);
  const q = String(search || "").trim().toLowerCase();

  return merged.filter((story) => {
    const meta = getStoryModerationMeta(story);
    const isOwner = Boolean(currentUid && story.authorId && story.authorId === currentUid);

    if (!isAdmin) {
      // Never leak another user's pending/draft/rejected/hidden story
      if (!meta.isPublic && !isOwner) return false;
    }

    if (statusFilter === "MINE") {
      if (!isOwner) return false;
    } else if (statusFilter !== "ALL") {
      if (statusFilter === "REJECTED_OR_HIDDEN") {
        if (meta.code !== "REJECTED" && meta.code !== "HIDDEN") return false;
      } else if (meta.code !== statusFilter) {
        return false;
      }
    }

    if (storyCategory && storyCategory !== "ALL") {
      const cat = story.storyCategory || "GENERAL";
      if (cat !== storyCategory) return false;
    }

    if (!q) return true;
    const catMeta = getStoryCategoryMeta(story.storyCategory || "GENERAL");
    const haystack = [
      story.title,
      story.body,
      story.authorName,
      story.location,
      story.district,
      catMeta.en,
      catMeta.bn
    ].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(q);
  });
}

