// ============================================================================
// Guru Ji Vision — Canonical Zone Context, Isolation & Non-Destructive Legacy Analyzer
// Phase 5: Zone-Wise Common Services Data Separation
// ============================================================================

export const VALID_COMMON_ZONE_IDS = Object.freeze([
  "student",
  "farmer",
  "women_farmer",
  "skill",
  "agri_entrepreneurship"
]);

export const DEDICATED_SUBCOLLECTION_ZONE_IDS = Object.freeze([
  "women_farmer",
  "skill",
  "agri_entrepreneurship"
]);

export const ZONE_FINANCIAL_CATEGORIES = Object.freeze({
  women_farmer: Object.freeze({
    EXPENSE: Object.freeze([
      { id: "SHG_CONTRIBUTION", labelEn: "SHG Thrift / Contribution", labelBn: "স্বনির্ভর গোষ্ঠী সঞ্চয়" },
      { id: "SEEDS_INPUTS", labelEn: "Seeds, Saplings & Inputs", labelBn: "বীজ ও কৃষি উপকরণ" },
      { id: "DAIRY_POULTRY_FEED", labelEn: "Dairy / Goat / Poultry Feed", labelBn: "দুগ্ধ ও পশুপালন খরচ" },
      { id: "HOME_ENTERPRISE", labelEn: "Home Enterprise & Packaging", labelBn: "গৃহভিত্তিক উদ্যোগ ও প্যাকেজিং" },
      { id: "TOOLS_EQUIPMENT", labelEn: "Tools & Equipment", labelBn: "যন্ত্রপাতি ও সরঞ্জাম" },
      { id: "TRANSPORT_MARKET", labelEn: "Market & Transport Cost", labelBn: "বাজার ও পরিবহন" },
      { id: "SHG_LOAN_REPAYMENT", labelEn: "SHG / Micro-Loan Repayment", labelBn: "ঋণ পরিশোধ" },
      { id: "TRAINING_WORKSHOP", labelEn: "Training & Workshop", labelBn: "প্রশিক্ষণ ও কর্মশালা" },
      { id: "HOUSEHOLD_SAVINGS", labelEn: "Household Reserve / Savings", labelBn: "পারিবারিক সঞ্চয়" },
      { id: "OTHER_ZONE_EXPENSE", labelEn: "Other Women Farmer Expense", labelBn: "অন্যান্য ব্যয়" }
    ]),
    INCOME: Object.freeze([
      { id: "PRODUCE_SALES", labelEn: "Crop / Vegetable Sales", labelBn: "ফসল ও সবজি বিক্রি" },
      { id: "DAIRY_POULTRY_INCOME", labelEn: "Milk / Egg / Livestock Sales", labelBn: "দুধ ও পশুপালন আয়" },
      { id: "SHG_ENTERPRISE_INCOME", labelEn: "SHG / Value-Added Product Sales", labelBn: "SHG ও পণ্য বিক্রি" },
      { id: "WOMEN_SCHEME_BENEFIT", labelEn: "Women Welfare / Scheme Benefit", labelBn: "সরকারি প্রকল্প সুবিধা" },
      { id: "SHG_LOAN_RECEIVED", labelEn: "SHG / Micro-Credit Received", labelBn: "SHG ঋণ প্রাপ্তি" },
      { id: "TRAINING_STIPEND", labelEn: "Training Stipend / Honorarium", labelBn: "প্রশিক্ষণ ভাতা" },
      { id: "OTHER_ZONE_INCOME", labelEn: "Other Women Farmer Income", labelBn: "অন্যান্য আয়" }
    ])
  }),
  skill: Object.freeze({
    EXPENSE: Object.freeze([
      { id: "COURSE_FEES", labelEn: "Course / Certification Fee", labelBn: "কোর্স ও সার্টিফিকেট ফি" },
      { id: "TRAINING_MATERIALS", labelEn: "Training Kit & Study Tools", labelBn: "প্রশিক্ষণ সরঞ্জাম ও বই" },
      { id: "EXAM_ASSESSMENT", labelEn: "Skill Test / Assessment Fee", labelBn: "দক্ষতা পরীক্ষা ফি" },
      { id: "TRAVEL_WORKSHOP", labelEn: "Workshop Travel & Stay", labelBn: "কর্মশালা যাতায়াত" },
      { id: "PRACTICE_SUPPLIES", labelEn: "Lab / Practical Supplies", labelBn: "ব্যবহারিক সামগ্রী" },
      { id: "EQUIPMENT_PURCHASE", labelEn: "Skill Tools / Device", labelBn: "যন্ত্রপাতি ও ডিভাইস" },
      { id: "OTHER_ZONE_EXPENSE", labelEn: "Other Skill Expense", labelBn: "অন্যান্য ব্যয়" }
    ]),
    INCOME: Object.freeze([
      { id: "TRAINING_STIPEND", labelEn: "Apprenticeship / Training Stipend", labelBn: "প্রশিক্ষণ ভাতা" },
      { id: "SKILL_SCHOLARSHIP", labelEn: "Skill Grant / Scholarship", labelBn: "বৃত্তি ও অনুদান" },
      { id: "FREELANCE_SERVICE", labelEn: "Skill Service / Freelance Income", labelBn: "দক্ষতা ভিত্তিক আয়" },
      { id: "PLACEMENT_BONUS", labelEn: "Placement / Internship Income", labelBn: "ইন্টার্নশিপ ও বেতন" },
      { id: "OTHER_ZONE_INCOME", labelEn: "Other Skill Income", labelBn: "অন্যান্য আয়" }
    ])
  }),
  agri_entrepreneurship: Object.freeze({
    EXPENSE: Object.freeze([
      { id: "RAW_MATERIALS", labelEn: "Raw Materials & Agri Inputs", labelBn: "কাঁচামাল ও কৃষি উপকরণ" },
      { id: "PACKAGING_BRANDING", labelEn: "Packaging, Grading & Branding", labelBn: "প্যাকেজিং ও ব্র্যান্ডিং" },
      { id: "PROCESSING_MACHINERY", labelEn: "Processing Equipment & Rent", labelBn: "প্রক্রিয়াকরণ যন্ত্র ও ভাড়া" },
      { id: "LOGISTICS_COLDCHAIN", labelEn: "Logistics & Cold Storage", labelBn: "পরিবহন ও হিমঘর" },
      { id: "LICENSING_DPR", labelEn: "FSSAI / Registration / DPR", labelBn: "লাইসেন্স ও DPR খরচ" },
      { id: "STAFF_LABOUR", labelEn: "Staff & Operations Labour", labelBn: "কর্মী ও শ্রম ব্যয়" },
      { id: "MARKETING_SALES", labelEn: "Marketing & Buyer Outreach", labelBn: "বিপণন ও প্রচার" },
      { id: "VENTURE_LOAN_REPAYMENT", labelEn: "Business Loan EMI / Interest", labelBn: "ব্যবসায়িক ঋণ কিস্তি" },
      { id: "OTHER_ZONE_EXPENSE", labelEn: "Other Venture Expense", labelBn: "অন্যান্য ব্যয়" }
    ]),
    INCOME: Object.freeze([
      { id: "PRODUCT_REVENUE", labelEn: "Product / B2B Sales Revenue", labelBn: "পণ্য বিক্রয় আয়" },
      { id: "FPO_BUYER_CONTRACT", labelEn: "FPO / Buyer Contract Payout", labelBn: "চুক্তিভিত্তিক বিক্রয় আয়" },
      { id: "STARTUP_GRANT", labelEn: "Startup Grant / RKVY-RAFTAAR / Subsidy", labelBn: "স্টার্টআপ অনুদান ও ভর্তুকি" },
      { id: "BUSINESS_LOAN_INFLOW", labelEn: "Working Capital / MUDRA Loan", labelBn: "কার্যকরী মূলধন ও ঋণ" },
      { id: "INVESTOR_EQUITY", labelEn: "Founder / Investor Capital", labelBn: "মূলধন বিনিয়োগ" },
      { id: "OTHER_ZONE_INCOME", labelEn: "Other Venture Income", labelBn: "অন্যান্য আয়" }
    ])
  })
});

export const ALL_ZONE_FINANCIAL_CATEGORY_IDS = Object.freeze(
  Array.from(
    new Set(
      Object.values(ZONE_FINANCIAL_CATEGORIES).flatMap((z) => [
        ...z.EXPENSE.map((c) => c.id),
        ...z.INCOME.map((c) => c.id)
      ])
    )
  )
);

export const COMMON_ZONE_CONFIG = Object.freeze({
  student: Object.freeze({
    zoneId: "student",
    route: "student-zone",
    titleEn: "Student Zone",
    titleBn: "শিক্ষার্থী জোন",
    shortEn: "Student",
    icon: "🎓",
    badgeClass: "bg-emerald-100 text-[#14532D] border-emerald-200",
    headerGradient: "from-[#0C3B20] via-[#14532D] to-[#1E7E45]",
    moneyTitleEn: "Student Zone Money Management",
    moneySubEn: "Private personal ledger for hostel, mess, books, scholarships, allowance, and student savings.",
    meetingTitleEn: "Student Zone Meeting",
    meetingSubEn: "Live academic lectures, ICAR/exam mentoring, and student counseling Google Meet sessions.",
    communityTitleEn: "Student Zone Community & Discussion",
    communitySubEn: "Subject doubts, semester study notes, exam prep discussions, and campus updates exclusively for Student Zone.",
    tagFieldLabel: "Shared With (Optional)",
    tagPlaceholder: "e.g. Roommate / Study Group",
    defaultGroup: "B.Sc. Agriculture Students",
    communityCircles: Object.freeze([
      { key: "ALL", labelEn: "All Student Posts", labelBn: "সব শিক্ষার্থী পোস্ট", matchGroup: "" },
      { key: "JUNIOR", labelEn: "Junior Students (Sem 1-4)", labelBn: "জুনিয়র শিক্ষার্থী", matchGroup: "Junior Student Community" },
      { key: "SENIOR", labelEn: "Senior Students (Sem 5-8)", labelBn: "সিনিয়র শিক্ষার্থী", matchGroup: "Senior Student Community" },
      { key: "EXAM", labelEn: "Exam & JRF Aspirants", labelBn: "পরীক্ষা ও JRF প্রস্তুতি", matchGroup: "Exam & JRF Aspirants" }
    ])
  }),
  farmer: Object.freeze({
    zoneId: "farmer",
    route: "farmer-zone",
    titleEn: "Farmer Zone",
    titleBn: "কৃষক জোন",
    shortEn: "Farmer",
    icon: "🌾",
    badgeClass: "bg-amber-100 text-amber-950 border-amber-200",
    headerGradient: "from-[#14532D] via-[#166534] to-[#15803D]",
    moneyTitleEn: "Farmer Zone Money Management",
    moneySubEn: "Private farm income, seed/fertilizer/labour costs, crop profit & loss, subsidies, and farm savings.",
    meetingTitleEn: "Farmer Zone Meeting",
    meetingSubEn: "Live crop advisory clinics, mandi strategy briefings, and Kisan Google Meet sessions.",
    communityTitleEn: "Farmer Zone Community & Discussion",
    communitySubEn: "Crop troubleshooting, mandi observations, irrigation tips, and farmer-to-farmer discussion.",
    tagFieldLabel: "Crop / Season Tag (Optional)",
    tagPlaceholder: "e.g. Kharif Paddy / Potato",
    defaultGroup: "Farmer Community",
    communityCircles: Object.freeze([
      { key: "ALL", labelEn: "All Farmer Posts", labelBn: "সব কৃষক পোস্ট", matchGroup: "" },
      { key: "CROP", labelEn: "Crop & Soil Talk", labelBn: "ফসল ও মাটি আলোচনা", matchGroup: "Farmer Community" },
      { key: "MANDI", labelEn: "Mandi & Selling", labelBn: "বাজার ও বিক্রয়", matchGroup: "Farmer Mandi Circle" }
    ])
  }),
  women_farmer: Object.freeze({
    zoneId: "women_farmer",
    route: "women-farmer",
    titleEn: "Women Farmer Zone",
    titleBn: "নারী কৃষক জোন",
    shortEn: "Women Farmer",
    icon: "👩‍🌾",
    badgeClass: "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-200",
    headerGradient: "from-[#701A75] via-[#86198F] to-[#A21CAF]",
    moneyTitleEn: "Women Farmer Zone Money Management",
    moneySubEn: "Private ledger for SHG thrift & micro-credit, dairy/poultry, kitchen garden, produce sales, and women enterprise savings.",
    meetingTitleEn: "Women Farmer Zone Meeting",
    meetingSubEn: "Live SHG workshops, women agriculture training classes, and expert mentoring Google Meet sessions.",
    communityTitleEn: "Women Farmer Zone Discussion & Community",
    communitySubEn: "Dedicated Women Farmer discussion space for SHG exchange, crop care, training, and women rights.",
    tagFieldLabel: "SHG / Activity Tag (Optional)",
    tagPlaceholder: "e.g. Lakshmi SHG / Dairy Unit",
    defaultGroup: "Women Farmer Community",
    communityCircles: Object.freeze([
      { key: "ALL", labelEn: "All Women Farmer Posts", labelBn: "সব নারী কৃষক পোস্ট", matchGroup: "" },
      { key: "SHG", labelEn: "SHG & Enterprise", labelBn: "SHG ও উদ্যোগ", matchGroup: "Women SHG Circle" },
      { key: "FARM", labelEn: "Kitchen Garden & Dairy", labelBn: "বাগান ও দুগ্ধপালন", matchGroup: "Women Farmer Community" }
    ])
  }),
  skill: Object.freeze({
    zoneId: "skill",
    route: "skill-zone",
    titleEn: "Skill Zone",
    titleBn: "দক্ষতা জোন",
    shortEn: "Skill",
    icon: "🛠️",
    badgeClass: "bg-sky-100 text-sky-950 border-sky-200",
    headerGradient: "from-[#0C4A6E] via-[#075985] to-[#0369A1]",
    moneyTitleEn: "Skill Zone Money Management",
    moneySubEn: "Private ledger for training fees, certification costs, toolkits, stipends, and skill-based earnings.",
    meetingTitleEn: "Skill Zone Meeting",
    meetingSubEn: "Live hands-on workshops, certification orientations, and placement mentoring sessions.",
    communityTitleEn: "Skill Zone Community & Discussion",
    communitySubEn: "Share workshop notes, practical queries, certification tips, and apprenticeship updates in Skill Zone.",
    tagFieldLabel: "Course / Skill Tag (Optional)",
    tagPlaceholder: "e.g. Drone Spraying / Soil Lab",
    defaultGroup: "Skill Zone Learners",
    communityCircles: Object.freeze([
      { key: "ALL", labelEn: "All Skill Posts", labelBn: "সব দক্ষতা পোস্ট", matchGroup: "" },
      { key: "TRAINING", labelEn: "Training & Workshops", labelBn: "প্রশিক্ষণ ও কর্মশালা", matchGroup: "Skill Zone Learners" },
      { key: "CAREER", labelEn: "Apprenticeship & Jobs", labelBn: "অ্যাপ্রেন্টিসশিপ ও চাকরি", matchGroup: "Skill Career Circle" }
    ])
  }),
  agri_entrepreneurship: Object.freeze({
    zoneId: "agri_entrepreneurship",
    route: "agri-entrepreneurship",
    titleEn: "Agri-Entrepreneurship Zone",
    titleBn: "কৃষি উদ্যোক্তা জোন",
    shortEn: "Agri-Entrepreneurship",
    icon: "🚀",
    badgeClass: "bg-indigo-100 text-indigo-950 border-indigo-200",
    headerGradient: "from-[#312E81] via-[#3730A3] to-[#4338CA]",
    moneyTitleEn: "Agri-Entrepreneurship Money Management",
    moneySubEn: "Private startup & agribusiness cashflow ledger: raw materials, processing, grants, sales revenue, and venture budgets.",
    meetingTitleEn: "Agri-Entrepreneurship Zone Meeting",
    meetingSubEn: "Live agribusiness mentoring, DPR clinics, FPO networking, and startup funding guidance sessions.",
    communityTitleEn: "Agri-Entrepreneurship Community & Discussion",
    communitySubEn: "Connect with agri-founders, discuss value addition, FSSAI licensing, market linkages, and funding schemes.",
    tagFieldLabel: "Venture / Project Tag (Optional)",
    tagPlaceholder: "e.g. Mushroom Unit / Organic Honey",
    defaultGroup: "Agri-Entrepreneurs Circle",
    communityCircles: Object.freeze([
      { key: "ALL", labelEn: "All Agri-Business Posts", labelBn: "সব উদ্যোক্তা পোস্ট", matchGroup: "" },
      { key: "IDEAS", labelEn: "Agribusiness Ideas & DPR", labelBn: "ব্যবসার ধারণা ও DPR", matchGroup: "Agri-Entrepreneurs Circle" },
      { key: "FUNDING", labelEn: "Funding, FPO & Market", labelBn: "অর্থায়ন ও বাজার", matchGroup: "Agri Startup Funding Circle" }
    ])
  })
});

const ROUTE_TO_ZONE = Object.freeze({
  "student-zone": "student",
  "student": "student",
  "farmer-zone": "farmer",
  "farmer": "farmer",
  "farmer-finance": "farmer",
  "women-farmer": "women_farmer",
  "women_farmer": "women_farmer",
  "women": "women_farmer",
  "skill-zone": "skill",
  "skill": "skill",
  "agri-entrepreneurship": "agri_entrepreneurship",
  "agri_entrepreneurship": "agri_entrepreneurship",
  "agribusiness": "agri_entrepreneurship"
});

export function normalizeCommonZoneId(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  if (VALID_COMMON_ZONE_IDS.includes(s)) return s;
  if (ROUTE_TO_ZONE[s]) return ROUTE_TO_ZONE[s];
  if (s === "women-farmer-zone" || s === "women farmer") return "women_farmer";
  if (s === "agri-entrepreneurship-zone" || s === "agri entrepreneurship") return "agri_entrepreneurship";
  return "";
}

export function getCommonZoneMeta(zoneId) {
  const id = normalizeCommonZoneId(zoneId) || "student";
  return COMMON_ZONE_CONFIG[id] || COMMON_ZONE_CONFIG.student;
}

export function resolveCommonZoneContext({ explicitZone = "", lastZone = "", userProfile = null } = {}) {
  const fromExplicit = normalizeCommonZoneId(explicitZone);
  if (fromExplicit) return fromExplicit;
  const fromLast = normalizeCommonZoneId(lastZone);
  if (fromLast) return fromLast;
  const role = String(userProfile?.role || "").trim().toUpperCase();
  if (role === "FARMER") return "farmer";
  return "student";
}

export function isDedicatedZoneFinancialLedger(zoneId) {
  return DEDICATED_SUBCOLLECTION_ZONE_IDS.includes(normalizeCommonZoneId(zoneId));
}

export function getZoneFinancialCategoryLabel(zoneId, catId, lang = "en") {
  const zId = normalizeCommonZoneId(zoneId);
  const cfg = ZONE_FINANCIAL_CATEGORIES[zId];
  if (!cfg) return catId || "Other";
  const found = [...cfg.EXPENSE, ...cfg.INCOME].find((c) => c.id === catId);
  if (!found) return catId || "Other";
  return lang === "bn" ? found.labelBn : found.labelEn;
}

export function sanitizeZoneFinancialCategory(zoneId, type, rawCat) {
  const zId = normalizeCommonZoneId(zoneId);
  const cfg = ZONE_FINANCIAL_CATEGORIES[zId];
  const txType = type === "INCOME" ? "INCOME" : "EXPENSE";
  if (!cfg) return txType === "INCOME" ? "OTHER_ZONE_INCOME" : "OTHER_ZONE_EXPENSE";
  const allValid = [...cfg.EXPENSE, ...cfg.INCOME].map((c) => c.id);
  if (allValid.includes(rawCat)) return rawCat;
  return txType === "INCOME" ? "OTHER_ZONE_INCOME" : "OTHER_ZONE_EXPENSE";
}

export function buildZoneFinancialTransactionPayload({
  uid,
  zoneId,
  tx = {},
  createdAtValue,
  updatedAtValue
}) {
  const zId = normalizeCommonZoneId(zoneId);
  if (!DEDICATED_SUBCOLLECTION_ZONE_IDS.includes(zId)) {
    throw new Error("Invalid zoneId for dedicated zone financial transaction.");
  }
  const type = tx.type === "INCOME" ? "INCOME" : "EXPENSE";
  const amount = Math.min(10000000, Math.max(0.01, parseFloat(tx.amount) || 0));
  const payload = {
    userId: String(uid || "").trim(),
    zoneId: zId,
    title: String(tx.title || "").trim().slice(0, 100),
    amount,
    type,
    category: sanitizeZoneFinancialCategory(zId, type, tx.category),
    note: String(tx.note || "").trim().slice(0, 300),
    dateLabel: String(tx.dateLabel || new Date().toISOString().slice(0, 10)).trim().slice(0, 30),
    tag: String(tx.tag || "").trim().slice(0, 60),
    updatedAt: updatedAtValue
  };
  if (createdAtValue !== undefined) {
    payload.createdAt = createdAtValue;
  }
  return payload;
}

export function buildZoneFinancialBudgetPayload({
  uid,
  zoneId,
  goal = {},
  createdAtValue,
  updatedAtValue
}) {
  const zId = normalizeCommonZoneId(zoneId);
  if (!DEDICATED_SUBCOLLECTION_ZONE_IDS.includes(zId)) {
    throw new Error("Invalid zoneId for dedicated zone financial budget.");
  }
  const kind = ["MONTHLY_BUDGET", "SAVINGS_GOAL", "OPENING_BALANCE"].includes(goal.kind)
    ? goal.kind
    : "MONTHLY_BUDGET";
  const minTarget = kind === "OPENING_BALANCE" ? 0 : 1;
  const payload = {
    userId: String(uid || "").trim(),
    zoneId: zId,
    name: String(goal.name || (kind === "OPENING_BALANCE" ? "Opening Balance" : "Budget")).trim().slice(0, 80),
    kind,
    targetAmount: Math.min(10000000, Math.max(minTarget, parseFloat(goal.targetAmount) || 0)),
    savedAmount: Math.min(10000000, Math.max(0, parseFloat(goal.savedAmount) || 0)),
    monthKey: String(goal.monthKey || new Date().toISOString().slice(0, 7)).trim().slice(0, 20),
    updatedAt: updatedAtValue
  };
  if (createdAtValue !== undefined) {
    payload.createdAt = createdAtValue;
  }
  return payload;
}

// ----------------------------------------------------------------------------
// NON-DESTRUCTIVE LEGACY RECORD CLASSIFICATION (ZERO SILENT MISATTRIBUTION)
// ----------------------------------------------------------------------------

const STRICT_LEGACY_STUDENT_CATS = new Set([
  "EDUCATION", "BOOKS_STATIONERY", "HOSTEL_RENT", "FOOD_MESS",
  "PERSONAL_EXPENSE", "TRAVEL_RECHARGE", "SHARED", "ALLOWANCE",
  "SCHOLARSHIP", "SAVINGS_RETURN"
]);

const STRICT_LEGACY_FARMER_CATS = new Set([
  "CROP_EXPENSE", "SEEDS", "FERTILIZERS", "PESTICIDES", "LABOUR_COSTS",
  "IRRIGATION", "LAND_LEASE", "FARM_LOAN_REPAYMENT", "MACHINERY_TRANSPORT",
  "LIVESTOCK_DAIRY", "CROP_SALES", "FARM_LOAN_RECEIVED", "GOVT_SUBSIDY",
  "LAND_LEASE_INCOME", "OTHER_FARM",
  "SEEDS_FERTILIZER", "IRRIGATION_PESTICIDE", "LABOUR_MACHINERY", "HARVEST_SALE"
]);

/**
 * Classifies a legacy `/users/{uid}/transactions` record strictly WITHOUT guessing.
 * Returns `{ zoneId, confidence: "EXACT" | "AMBIGUOUS", reason }`.
 * Ambiguous records (e.g. no ledgerScope + generic category OTHER/SAVINGS) are NEVER
 * silently assigned to an arbitrary zone.
 */
export function classifyLegacyMoneyTransactionStrict(docData = {}) {
  const explicitZone = normalizeCommonZoneId(docData.zoneId);
  if (explicitZone) {
    return { zoneId: explicitZone, confidence: "EXACT", reason: `Explicit zoneId="${explicitZone}"` };
  }
  const scope = String(docData.ledgerScope || "").trim().toUpperCase();
  if (scope === "STUDENT") {
    return { zoneId: "student", confidence: "EXACT", reason: 'Explicit ledgerScope="STUDENT"' };
  }
  if (scope === "FARMER") {
    return { zoneId: "farmer", confidence: "EXACT", reason: 'Explicit ledgerScope="FARMER"' };
  }
  const cat = String(docData.category || "").trim().toUpperCase();
  if (STRICT_LEGACY_FARMER_CATS.has(cat) || (typeof docData.cropTag === "string" && docData.cropTag.trim().length > 0)) {
    return { zoneId: "farmer", confidence: "EXACT", reason: `Unambiguous legacy farmer category/cropTag (${cat || "cropTag"})` };
  }
  if (STRICT_LEGACY_STUDENT_CATS.has(cat) || (typeof docData.sharedWith === "string" && docData.sharedWith.trim().length > 0)) {
    return { zoneId: "student", confidence: "EXACT", reason: `Unambiguous legacy student category/sharedWith (${cat || "sharedWith"})` };
  }
  return {
    zoneId: "",
    confidence: "AMBIGUOUS",
    reason: `No zoneId/ledgerScope and generic category "${cat || "UNKNOWN"}" — requires manual review.`
  };
}

/**
 * Classifies a `/meetings` record by zone without silently reassigning legacy untagged docs.
 */
export function classifyMeetingZone(meeting = {}) {
  const raw = String(meeting?.zoneId || "").trim().toLowerCase();
  if (raw === "all") {
    return { zoneId: "all", confidence: "ALL", reason: 'Explicitly marked zoneId="all"' };
  }
  const normalized = normalizeCommonZoneId(raw);
  if (normalized) {
    return { zoneId: normalized, confidence: "EXACT", reason: `Explicit zoneId="${normalized}"` };
  }
  return {
    zoneId: "",
    confidence: "AMBIGUOUS",
    reason: "Legacy meeting created before zone separation (missing zoneId) — needs Host/Admin zone assignment."
  };
}

/**
 * Strictly filters meetings for a target zone.
 * Legacy untagged meetings (missing `zoneId`) are separated into `legacyUnassigned`
 * so they NEVER bleed silently across unrelated zones, while remaining visible for
 * Host/Admin review and non-destructive zone tagging.
 */
export function filterMeetingsForZone(meetings = [], targetZoneId = "student") {
  const zId = normalizeCommonZoneId(targetZoneId) || "student";
  const zoneMeetings = [];
  const legacyUnassigned = [];
  for (const m of Array.isArray(meetings) ? meetings : []) {
    const cls = classifyMeetingZone(m);
    if (cls.zoneId === zId || cls.zoneId === "all") {
      zoneMeetings.push(m);
    } else if (cls.confidence === "AMBIGUOUS") {
      legacyUnassigned.push(m);
    }
  }
  return { zoneMeetings, legacyUnassigned };
}

/**
 * Classifies a `/communityPosts` record without deleting or silently misattributing ambiguous records.
 */
export function classifyCommunityPostZone(post = {}) {
  const explicitZone = normalizeCommonZoneId(post?.zoneId);
  if (explicitZone) {
    return { zoneId: explicitZone, confidence: "EXACT", reason: `Explicit zoneId="${explicitZone}"` };
  }
  if (post?.board === "WOMEN_FARMER") {
    return { zoneId: "women_farmer", confidence: "EXACT", reason: 'Dedicated board="WOMEN_FARMER"' };
  }
  const grp = String(post?.collegeGroup || "").trim();
  const topic = String(post?.topic || "").trim().toUpperCase();
  if (grp === "Junior Student Community" || grp === "Senior Student Community" || topic === "EXAM_PREP" || topic === "NOTES_SHARE") {
    return { zoneId: "student", confidence: "INFERRED", reason: `Legacy Student signal (${grp || topic})` };
  }
  if (grp === "Farmer Community" || topic === "FARM_TALK") {
    return { zoneId: "farmer", confidence: "INFERRED", reason: `Legacy Farmer signal (${grp || topic})` };
  }
  return {
    zoneId: "",
    confidence: "AMBIGUOUS",
    reason: `Legacy general post without zoneId (group="${grp}", topic="${topic}") — needs Admin manual review.`
  };
}

/**
 * Filters community forum posts strictly for a given zone (excludes Women Success Stories).
 * Legacy posts with ambiguous zone are returned separately in `legacyAmbiguous` for Admin review
 * and are NOT mixed into unrelated zones.
 */
export function filterCommunityPostsForZone(posts = [], targetZoneId = "student") {
  const zId = normalizeCommonZoneId(targetZoneId) || "student";
  const zonePosts = [];
  const legacyAmbiguous = [];
  for (const p of Array.isArray(posts) ? posts : []) {
    if (p.board === "WOMEN_FARMER" && p.category === "SUCCESS_STORIES") continue;
    const cls = classifyCommunityPostZone(p);
    if (cls.zoneId === zId) {
      zonePosts.push({ ...p, _zoneClassification: cls });
    } else if (cls.confidence === "AMBIGUOUS") {
      legacyAmbiguous.push({ ...p, _zoneClassification: cls });
    }
  }
  return { zonePosts, legacyAmbiguous };
}

/**
 * Builds a clean JSON backup payload for a user's zone financial ledger
 * (used for safe user/admin backup before any migration or manual review).
 */
export function buildZoneMoneyBackupPayload({ uid, zoneId, openingBalance = 0, transactions = [], budgets = [] }) {
  const meta = getCommonZoneMeta(zoneId);
  return {
    schemaVersion: "gjv-phase5-zone-money-backup-v1",
    exportedAtIso: new Date().toISOString(),
    userId: uid || "",
    zoneId: meta.zoneId,
    zoneTitle: meta.titleEn,
    openingBalance: Number(openingBalance) || 0,
    transactionCount: Array.isArray(transactions) ? transactions.length : 0,
    budgetCount: Array.isArray(budgets) ? budgets.length : 0,
    transactions: Array.isArray(transactions) ? transactions : [],
    budgets: Array.isArray(budgets) ? budgets : []
  };
}
