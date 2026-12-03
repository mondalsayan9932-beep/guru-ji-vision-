// ============================================================================
// GURU JI VISION — PHASE 6 SKILL ZONE DATA, TAXONOMY & PROGRESS ENGINE
// ============================================================================
// Comprehensive Skill Zone taxonomy, verified official training portal seeds,
// honest career preparation guides, role-based filtering & strict completion
// evaluation for Students, Farmers, Women Farmers, and all registered users.
//
// DATA INTEGRITY POLICY:
// - NEVER invent job vacancies, salaries, recruitment deadlines, or job offers.
// - Clearly distinguish VERIFIED_NOTIFICATION (official verified job/training
//   notice added by Admin) from CAREER_GUIDANCE (general preparation guidance).
// - NEVER mark a program completed or unlock a certificate unless ALL defined
//   completion conditions (every lesson in the program) are actually completed.
// ============================================================================

export const SKILL_CATEGORIES = [
  { key: "AGRI_SKILL_DEV", en: "Agriculture Skill Development", bn: "কৃষি দক্ষতা উন্নয়ন", badge: "bg-emerald-100 text-emerald-950 border-emerald-200" },
  { key: "COMPUTER_DIGITAL", en: "Computer and Digital Skills", bn: "কম্পিউটার ও ডিজিটাল দক্ষতা", badge: "bg-sky-100 text-sky-950 border-sky-200" },
  { key: "DIGITAL_AGRI_TECH", en: "Digital Agriculture and Agri-Tech", bn: "ডিজিটাল কৃষি ও অ্যাগ্রি-টেক", badge: "bg-teal-100 text-teal-950 border-teal-200" },
  { key: "ENTREPRENEURSHIP_BUSINESS", en: "Entrepreneurship and Business Skills", bn: "উদ্যোক্তা ও ব্যবসা দক্ষতা", badge: "bg-amber-100 text-amber-950 border-amber-200" },
  { key: "NURSERY_HORTICULTURE", en: "Nursery and Horticulture Training", bn: "নার্সারি ও উদ্যানপালন প্রশিক্ষণ", badge: "bg-lime-100 text-lime-950 border-lime-200" },
  { key: "ORGANIC_NATURAL_FARMING", en: "Organic and Natural Farming", bn: "জৈব ও প্রাকৃতিক কৃষি", badge: "bg-green-100 text-green-950 border-green-200" },
  { key: "DAIRY_LIVESTOCK", en: "Dairy and Livestock", bn: "দুগ্ধ ও পশুপালন", badge: "bg-orange-100 text-orange-950 border-orange-200" },
  { key: "POULTRY_FISHERIES", en: "Poultry and Fisheries", bn: "পোল্ট্রি ও মৎস্য চাষ", badge: "bg-cyan-100 text-cyan-950 border-cyan-200" },
  { key: "FOOD_PROCESSING_VALUE", en: "Food Processing and Value Addition", bn: "খাদ্য প্রক্রিয়াকরণ ও মূল্য সংযোজন", badge: "bg-rose-100 text-rose-950 border-rose-200" },
  { key: "COMMUNICATION_SOFT_SKILLS", en: "Communication and Soft Skills", bn: "যোগাযোগ ও সফট স্কিলস", badge: "bg-indigo-100 text-indigo-950 border-indigo-200" },
  { key: "FINANCIAL_LITERACY", en: "Financial Literacy", bn: "আর্থিক সাক্ষরতা", badge: "bg-yellow-100 text-yellow-950 border-yellow-200" },
  { key: "GOVT_TRAINING_PROGRAMS", en: "Government Training Programs", bn: "সরকারি প্রশিক্ষণ কর্মসূচি", badge: "bg-emerald-100 text-emerald-950 border-emerald-300" },
  { key: "INTERNSHIP_APPRENTICESHIP", en: "Internship and Apprenticeship", bn: "ইন্টার্নশিপ ও অ্যাপ্রেন্টিসশিপ", badge: "bg-purple-100 text-purple-950 border-purple-200" },
  { key: "JOB_PREPARATION", en: "Job Preparation", bn: "চাকরির প্রস্তুতি", badge: "bg-blue-100 text-blue-950 border-blue-200" },
  { key: "COMPETITIVE_EXAM_PREP", en: "Competitive Exam Preparation", bn: "প্রতিযোগিতামূলক পরীক্ষার প্রস্তুতি", badge: "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-200" }
];

export const SKILL_CATEGORY_MAP = Object.fromEntries(SKILL_CATEGORIES.map((c) => [c.key, c]));
export const SKILL_CATEGORY_KEYS = SKILL_CATEGORIES.map((c) => c.key);

export const SKILL_AUDIENCE_ROLES = [
  { key: "ALL", en: "Everyone", bn: "সবার জন্য" },
  { key: "WOMEN_FARMER", en: "Women Farmer", bn: "নারী কৃষক" },
  { key: "STUDENT", en: "Agriculture Students", bn: "কৃষি শিক্ষার্থী" },
  { key: "FARMER", en: "Farmers", bn: "কৃষক" }
];

export const SKILL_AUDIENCE_MAP = Object.fromEntries(SKILL_AUDIENCE_ROLES.map((r) => [r.key, r]));

// Four Primary Audience Cards for the 2x2 Square Grid on Skill Courses Zone Landing Page
export const SKILL_AUDIENCE_SECTIONS = [
  {
    key: "ALL",
    en: "Everyone",
    bn: "সবার জন্য",
    shortDescEn: "Digital literacy, financial awareness, government training & open skill courses for all learners.",
    shortDescBn: "ডিজিটাল দক্ষতা, আর্থিক সাক্ষরতা, সরকারি প্রশিক্ষণ ও সবার জন্য উন্মুক্ত স্কিল কোর্স।",
    icon: "🌍",
    gradient: "from-emerald-50 via-white to-teal-50",
    border: "border-emerald-200 hover:border-emerald-500",
    iconBg: "from-emerald-600 to-teal-700",
    badgeCls: "bg-emerald-100 text-emerald-950 border-emerald-200"
  },
  {
    key: "WOMEN_FARMER",
    en: "Women Farmer",
    bn: "নারী কৃষক",
    shortDescEn: "SHG food processing, dairy, poultry, nursery, organic skills & practical YouTube training videos in Bengali.",
    shortDescBn: "নারী কৃষক ও স্বনির্ভর দলের জন্য খাদ্য প্রক্রিয়াকরণ, দুগ্ধ, নার্সারি, জৈব চাষ ও বাংলা প্রশিক্ষণ ভিডিও।",
    icon: "👩‍🌾",
    gradient: "from-fuchsia-50 via-white to-rose-50",
    border: "border-fuchsia-200 hover:border-fuchsia-500",
    iconBg: "from-fuchsia-600 to-rose-600",
    badgeCls: "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-200"
  },
  {
    key: "STUDENT",
    en: "Agriculture Students",
    bn: "কৃষি শিক্ষার্থী",
    shortDescEn: "Agri-tech, internships, ACABC, job readiness & timed Competitive Exams (IBPS AFO, NABARD, WBPSC, ICAR).",
    shortDescBn: "অ্যাগ্রি-টেক, ইন্টার্নশিপ, চাকরির প্রস্তুতি ও প্রতিযোগিতামূলক পরীক্ষা (IBPS AFO, NABARD, WBPSC, ICAR)।",
    icon: "🎓",
    gradient: "from-sky-50 via-white to-indigo-50",
    border: "border-sky-200 hover:border-sky-500",
    iconBg: "from-sky-600 to-indigo-700",
    badgeCls: "bg-sky-100 text-sky-950 border-sky-200"
  },
  {
    key: "FARMER",
    en: "Farmers",
    bn: "কৃষক",
    shortDescEn: "Modern cultivation, organic farming, dairy, fisheries, KCC banking & hands-on YouTube field training.",
    shortDescBn: "আধুনিক ও জৈব চাষ, দুগ্ধ, মৎস্য, নার্সারি, KCC ব্যাংকিং ও মাঠ-পর্যায়ের বাংলা প্রশিক্ষণ ভিডিও।",
    icon: "🌾",
    gradient: "from-amber-50 via-white to-lime-50",
    border: "border-amber-200 hover:border-amber-500",
    iconBg: "from-amber-600 to-green-700",
    badgeCls: "bg-amber-100 text-amber-950 border-amber-200"
  }
];

export const CAREER_PREP_CATEGORIES = [
  { key: "AGRI_JOB_PREP", en: "Agriculture Job Preparation", bn: "কৃষি চাকরির প্রস্তুতি" },
  { key: "GOVT_JOB_PREP", en: "Government Job Preparation", bn: "সরকারি চাকরির প্রস্তুতি" },
  { key: "PRIVATE_SECTOR", en: "Private-Sector Opportunities", bn: "বেসরকারি খাতের সুযোগ" },
  { key: "INTERNSHIP", en: "Internship Information", bn: "ইন্টার্নশিপ তথ্য" },
  { key: "APPRENTICESHIP", en: "Apprenticeship Information", bn: "অ্যাপ্রেন্টিসশিপ তথ্য" },
  { key: "INTERVIEW_PREP", en: "Interview Preparation", bn: "ইন্টারভিউ প্রস্তুতি" },
  { key: "RESUME_CAREER", en: "Resume & Career Guidance", bn: "রিজিউমে ও ক্যারিয়ার গাইডেন্স" },
  { key: "COMPETITIVE_EXAM", en: "Competitive Exam Resources", bn: "প্রতিযোগিতামূলক পরীক্ষার রিসোর্স" }
];

export const CAREER_PREP_CATEGORY_MAP = Object.fromEntries(CAREER_PREP_CATEGORIES.map((c) => [c.key, c]));
export const CAREER_PREP_CATEGORY_KEYS = CAREER_PREP_CATEGORIES.map((c) => c.key);

export const CAREER_RECORD_KINDS = {
  VERIFIED_NOTIFICATION: {
    key: "VERIFIED_NOTIFICATION",
    en: "Verified Official Notification",
    bn: "যাচাইকৃত অফিশিয়াল বিজ্ঞপ্তি",
    cls: "bg-emerald-100 text-emerald-950 border-emerald-300"
  },
  CAREER_GUIDANCE: {
    key: "CAREER_GUIDANCE",
    en: "Career Guidance & Preparation",
    bn: "ক্যারিয়ার গাইডেন্স ও প্রস্তুতি",
    cls: "bg-sky-100 text-sky-950 border-sky-300"
  }
};

// ----------------------------------------------------------------------------
// VERIFIED OFFICIAL GOVERNMENT & PUBLIC SKILL TRAINING PROGRAMS (SEED CATALOG)
// Every entry references an authentic public/government institution.
// Zero invented fees, zero fake promises, zero fabricated vacancies.
// ----------------------------------------------------------------------------
export const VERIFIED_SEED_SKILL_PROGRAMS = [
  {
    id: "seed_skill_asci_sidh",
    title: "Skill India Digital Hub — Agriculture Skill Council (ASCI) Courses",
    titleBn: "স্কিল ইন্ডিয়া ডিজিটাল হাব — কৃষি দক্ষতা কাউন্সিল (ASCI) প্রশিক্ষণ",
    category: "AGRI_SKILL_DEV",
    targetRoles: ["ALL", "STUDENT", "FARMER", "WOMEN_FARMER"],
    provider: "Ministry of Skill Development & Entrepreneurship (MSDE) / ASCI",
    description: "Official Government of India Skill India Digital Hub catalogue of NSQF-aligned agriculture job roles, field technician courses, and micro-credentials.",
    eligibility: "Open to Indian citizens; specific NSQF courses list minimum educational or farming experience requirements on the portal.",
    duration: "Self-paced / Short-term (varies by chosen course on portal)",
    verifiedFees: "Free for PMKVY / open online modules (verify specific course fee on official portal)",
    certificateDetails: "Official Skill India / NSDC digital certificate awarded by the training provider upon passing their assessment.",
    youtubeUrl: "",
    courseUrl: "https://www.skillindiadigital.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://www.skillindiadigital.gov.in/courses",
    officialSourceUrl: "https://asci-india.com/",
    certificateUrl: "https://www.skillindiadigital.gov.in/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Explore NSQF Agriculture Job Roles on ASCI & Skill India Digital Hub" },
      { id: "l2", title: "Verify Eligibility, Training Centre & Course Duration" },
      { id: "l3", title: "Complete Online Registration & Assessment Guidelines Review" }
    ]
  },
  {
    id: "seed_skill_pmgdisha_digital",
    title: "Computer Basics, Smartphone Literacy & Digital Public Services",
    titleBn: "কম্পিউটার বেসিক, স্মার্টফোন ও ডিজিটাল পরিষেবা প্রশিক্ষণ",
    category: "COMPUTER_DIGITAL",
    targetRoles: ["ALL", "STUDENT", "FARMER", "WOMEN_FARMER"],
    provider: "National Institute of Electronics & Information Technology (NIELIT) / Digital India",
    description: "Structured foundational digital literacy track covering computer essentials, Bangla/English typing, safe UPI payments, e-Governance portals, and online form submission.",
    eligibility: "Open to students, farmers, SHG members, and rural learners.",
    duration: "4 self-paced practical modules",
    verifiedFees: "Free open learning guidance (official NIELIT CCC exam fees apply only if registering on student.nielit.gov.in)",
    certificateDetails: "Official NIELIT CCC certificate available separately via NIELIT examination; Guru Ji Vision tracks learning completion only after all lessons are completed.",
    youtubeUrl: "",
    courseUrl: "https://student.nielit.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://student.nielit.gov.in/",
    officialSourceUrl: "https://www.nielit.gov.in/",
    certificateUrl: "https://student.nielit.gov.in/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Computer Hardware, File Management & Safe Internet Habits" },
      { id: "l2", title: "Document Creation (Word/PDF) & Spreadsheet Basics for Farm/Study Records" },
      { id: "l3", title: "Using Official Govt Portals (Digilocker, Bangla Sahayata Kendra, UMANG)" },
      { id: "l4", title: "Digital Payment Safety, OTP Protection & Fraud Prevention" }
    ]
  },
  {
    id: "seed_skill_digital_agri_swayam",
    title: "Digital Agriculture, GIS & Precision Farming Foundations (SWAYAM / ICAR)",
    titleBn: "ডিজিটাল কৃষি, GIS ও প্রিসিশন ফার্মিং ফাউন্ডেশন",
    category: "DIGITAL_AGRI_TECH",
    targetRoles: ["STUDENT", "FARMER"],
    provider: "SWAYAM / NPTEL / ICAR e-Courses",
    description: "Learn weather advisory interpretation, soil health card analytics, remote sensing basics, drone spraying regulations, and agri-advisory mobile applications.",
    eligibility: "Ideal for B.Sc. Agriculture students and progressive farmers.",
    duration: "4–12 weeks (depending on SWAYAM semester course)",
    verifiedFees: "Free online audit on SWAYAM (optional proctored exam fee notified by SWAYAM)",
    certificateDetails: "Official SWAYAM / NPTEL certificate issued by partner institution after passing proctored exam.",
    youtubeUrl: "",
    courseUrl: "https://swayam.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://swayam.gov.in/",
    officialSourceUrl: "https://ecourses.icar.gov.in/",
    certificateUrl: "https://swayam.gov.in/",
    language: "EN",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Interpreting Soil Health Cards & Balanced NPK Calculations" },
      { id: "l2", title: "Using IMD / Open Weather Forecasts for Sowing & Spraying Decisions" },
      { id: "l3", title: "Introduction to GIS Mapping, Crop Scouting & Drone Safety Rules" }
    ]
  },
  {
    id: "seed_skill_manage_acabc",
    title: "Agri-Clinics & Agri-Business Centres (ACABC) Entrepreneurship Training",
    titleBn: "অ্যাগ্রি-ক্লিনিক ও অ্যাগ্রি-বিজনেস সেন্টার (ACABC) উদ্যোক্তা প্রশিক্ষণ",
    category: "ENTREPRENEURSHIP_BUSINESS",
    targetRoles: ["STUDENT", "WOMEN_FARMER", "FARMER"],
    provider: "MANAGE (National Institute of Agricultural Extension Management), Govt. of India",
    description: "Flagship central residential/online training program helping agriculture graduates, diploma holders, and agri-entrepreneurs establish viable agri-ventures with bank-linked credit guidance.",
    eligibility: "Agriculture & allied graduates, diploma holders, or eligible candidates as specified on official ACABC portal.",
    duration: "45 days residential training (as per official MANAGE guidelines)",
    verifiedFees: "Free residential training funded by Ministry of Agriculture & Farmers Welfare for eligible selected candidates",
    certificateDetails: "Official MANAGE ACABC completion certificate issued by Nodal Training Institute upon completing training.",
    youtubeUrl: "",
    courseUrl: "https://www.agriclinics.net/",
    pdfUrl: "",
    applicationUrl: "https://www.agriclinics.net/",
    officialSourceUrl: "https://www.manage.gov.in/",
    certificateUrl: "https://www.agriclinics.net/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Understand ACABC Eligibility & Nodal Training Institutes (NTIs)" },
      { id: "l2", title: "Draft a Detailed Project Report (DPR) for an Agri-Enterprise" },
      { id: "l3", title: "Review NABARD Subsidy & Bank Credit Linkage Process" }
    ]
  },
  {
    id: "seed_skill_nursery_horticulture",
    title: "Commercial Nursery Management, Grafting & Horticulture Skills",
    titleBn: "বাণিজ্যিক নার্সারি ব্যবস্থাপনা, কলম তৈরি ও উদ্যানপালন প্রশিক্ষণ",
    category: "NURSERY_HORTICULTURE",
    targetRoles: ["FARMER", "WOMEN_FARMER", "STUDENT"],
    provider: "National Horticulture Board (NHB) / ICAR-KVK West Bengal",
    description: "Practical nursery skills covering quality mother-plant selection, protray vegetable seedling production, budding/grafting, shade-net management, and nursery accreditation standards.",
    eligibility: "Farmers, rural youth, women SHGs, and horticulture learners.",
    duration: "3 structured practical lessons + KVK field training guide",
    verifiedFees: "Free public reference (verify KVK batch fees directly with district KVK)",
    certificateDetails: "District KVK issues training certificates for attended offline batches.",
    youtubeUrl: "",
    courseUrl: "https://nhb.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://kvk.icar.gov.in/",
    officialSourceUrl: "https://nhb.gov.in/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Cocopeat & Protray Media Preparation for Disease-Free Seedlings" },
      { id: "l2", title: "Vegetative Propagation: Softwood Grafting, Layering & Hardening" },
      { id: "l3", title: "NHB Quality Nursery Standards & Local KVK Registration Steps" }
    ]
  },
  {
    id: "seed_skill_organic_natural",
    title: "Organic Farming, Vermicomposting & Natural Farming Practices (NCONF)",
    titleBn: "জৈব কৃষি, ভার্মিকম্পোস্ট ও প্রাকৃতিক কৃষি প্রশিক্ষণ",
    category: "ORGANIC_NATURAL_FARMING",
    targetRoles: ["FARMER", "WOMEN_FARMER", "STUDENT"],
    provider: "National Centre for Organic and Natural Farming (NCONF) / PKVY",
    description: "Hands-on curriculum on vermicompost bed setup, Jeevamrit/Beejamrit preparation, botanical pest management, soil organic carbon restoration, and PGS-India organic certification.",
    eligibility: "Open to all farmers, women SHGs, FPOs, and agriculture students.",
    duration: "4 practical modules",
    verifiedFees: "Free official training resources (PGS-India group certification guidelines available on official portal)",
    certificateDetails: "Official PGS-India organic farm certification is processed through Regional Councils; Guru Ji Vision tracks module completion.",
    youtubeUrl: "",
    courseUrl: "https://pgsindia-ncof.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://naturalfarming.dac.gov.in/",
    officialSourceUrl: "https://nconf.dac.gov.in/",
    certificateUrl: "https://pgsindia-ncof.gov.in/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Setting Up a Low-Cost Vermicompost Unit (Eisenia fetida)" },
      { id: "l2", title: "Preparing Bio-Inputs, Neem Extracts & Mulching Protocols" },
      { id: "l3", title: "Understanding PGS-India Participatory Organic Certification" }
    ]
  },
  {
    id: "seed_skill_dairy_livestock",
    title: "Scientific Dairy Farming, Balanced Ration & Clean Milk Production",
    titleBn: "বৈজ্ঞানিক দুগ্ধ চাষ, সুষম খাদ্য ও স্বাস্থ্যসম্মত দুধ উৎপাদন",
    category: "DAIRY_LIVESTOCK",
    targetRoles: ["FARMER", "WOMEN_FARMER"],
    provider: "National Dairy Development Board (NDDB) / DAHD",
    description: "Practical dairy & livestock care covering shed hygiene, balanced green/dry fodder rationing, mastitis prevention, vaccination calendar, and dairy cooperative linkage.",
    eligibility: "Dairy farmers, women livestock rearers, and rural entrepreneurs.",
    duration: "3 structured practical lessons",
    verifiedFees: "Free official reference guides via NDDB / DAHD portals",
    certificateDetails: "Offline hands-on training certificates are issued by State Livestock Development Boards / KVKs.",
    youtubeUrl: "",
    courseUrl: "https://www.nddb.coop/",
    pdfUrl: "",
    applicationUrl: "https://dahd.nic.in/",
    officialSourceUrl: "https://www.nddb.coop/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Cattle Shed Hygiene, Ventilation & Clean Milking Steps" },
      { id: "l2", title: "Balanced Ration Formulation, Azolla & Mineral Mixture Use" },
      { id: "l3", title: "Preventive Vaccination Schedule & Veterinary Helpline Access" }
    ]
  },
  {
    id: "seed_skill_poultry_fisheries",
    title: "Backyard Poultry & Composite Freshwater Fish Farming (NFDB / PMMSY)",
    titleBn: "বাড়ির আঙিনায় হাঁস-মুরগি ও মিশ্র মৎস্য চাষ প্রশিক্ষণ",
    category: "POULTRY_FISHERIES",
    targetRoles: ["FARMER", "WOMEN_FARMER", "STUDENT"],
    provider: "National Fisheries Development Board (NFDB) / ICAR-CIFA",
    description: "Foundational rural livelihood training on backyard poultry brooding & biosecurity, plus composite carp culture, pond liming, water quality testing, and PMMSY support awareness.",
    eligibility: "Farmers, fisherwomen, SHGs, and agri/fisheries students.",
    duration: "3 structured modules",
    verifiedFees: "Free official portal guidance (check NFDB/State Fisheries Dept for batch training)",
    certificateDetails: "Official training certificates issued by NFDB / State Fisheries Extension Centres for attended batches.",
    youtubeUrl: "",
    courseUrl: "https://nfdb.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://pmmsy.dof.gov.in/",
    officialSourceUrl: "https://nfdb.gov.in/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Pond Preparation, Liming & Composite Carp Stocking Ratios" },
      { id: "l2", title: "Dissolved Oxygen, Feeding Schedule & Disease Prevention" },
      { id: "l3", title: "Backyard Poultry Chick Brooding, Biosecurity & Vaccination" }
    ]
  },
  {
    id: "seed_skill_food_processing_pmfme",
    title: "Food Processing, FSSAI Hygiene & Value Addition (PMFME / NIFTEM)",
    titleBn: "খাদ্য প্রক্রিয়াকরণ, FSSAI স্বাস্থ্যবিধি ও মূল্য সংযোজন (PMFME)",
    category: "FOOD_PROCESSING_VALUE",
    targetRoles: ["WOMEN_FARMER", "FARMER", "STUDENT"],
    provider: "Ministry of Food Processing Industries (MoFPI) — PMFME / NIFTEM",
    description: "Learn hygienic processing of spices, pickles, dehydrated vegetables, mushroom products, packaging, labelling, and FSSAI registration for rural & women-led micro food enterprises.",
    eligibility: "Women SHG members, FPOs, farmers, and aspiring food entrepreneurs.",
    duration: "3 practical lessons + official NIFTEM training guides",
    verifiedFees: "Free official PMFME capacity-building resources (verify DPR/FSSAI govt registration fee on official portals)",
    certificateDetails: "Official PMFME / FoSTaC training certificates provided by MoFPI/FSSAI authorized partners.",
    youtubeUrl: "",
    courseUrl: "https://pmfme.mofpi.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://pmfme.mofpi.gov.in/",
    officialSourceUrl: "https://niftem.ac.in/",
    certificateUrl: "https://fostac.fssai.gov.in/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Selecting High-Demand Local Agri Value-Added Products" },
      { id: "l2", title: "FSSAI Basic Hygiene, Food-Grade Packaging & Shelf-Life Labelling" },
      { id: "l3", title: "Exploring PMFME Seed Capital & Micro-Enterprise Support" }
    ]
  },
  {
    id: "seed_skill_comm_soft",
    title: "Professional Communication, Extension Presentation & Workplace Skills",
    titleBn: "পেশাদার যোগাযোগ, উপস্থাপনা ও কর্মক্ষেত্রের দক্ষতা",
    category: "COMMUNICATION_SOFT_SKILLS",
    targetRoles: ["STUDENT", "WOMEN_FARMER", "ALL"],
    provider: "SWAYAM / National Career Service (NCS) Soft Skills Guides",
    description: "Build confident spoken & written communication, farmer extension presentation skills, SHG/FPO meeting leadership, and professional workplace etiquette.",
    eligibility: "Open to all students, SHG leaders, and job seekers.",
    duration: "3 self-paced lessons",
    verifiedFees: "Free open learning module",
    certificateDetails: "Guru Ji Vision completion record unlocked after completing all 3 lessons.",
    youtubeUrl: "",
    courseUrl: "https://www.ncs.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://www.ncs.gov.in/",
    officialSourceUrl: "https://swayam.gov.in/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Structured Self-Introduction & Clear Extension Communication" },
      { id: "l2", title: "Writing Formal Applications, Emails & Field Reports" },
      { id: "l3", title: "Group Leadership, Negotiation & Buyer Pitching for Farmers/SHGs" }
    ]
  },
  {
    id: "seed_skill_financial_literacy",
    title: "Rural Financial Literacy, KCC Banking & Farm Bookkeeping (RBI / NABARD)",
    titleBn: "গ্রামীণ আর্থিক সাক্ষরতা, KCC ব্যাংকিং ও খামারের হিসাবরক্ষণ",
    category: "FINANCIAL_LITERACY",
    targetRoles: ["FARMER", "WOMEN_FARMER", "STUDENT", "ALL"],
    provider: "Reserve Bank of India (RBI Financial Education) / NABARD",
    description: "Practical financial literacy covering formal bank accounts, Kisan Credit Card (KCC) interest subvention rules, SHG-Bank linkage bookkeeping, crop insurance claims, and avoiding predatory debt.",
    eligibility: "Open to all farmers, women SHG members, and students.",
    duration: "3 structured lessons",
    verifiedFees: "Free public financial literacy initiative",
    certificateDetails: "Guru Ji Vision completion record unlocked after all 3 lessons are completed.",
    youtubeUrl: "",
    courseUrl: "https://www.rbi.org.in/financialeducation/",
    pdfUrl: "",
    applicationUrl: "https://www.rbi.org.in/financialeducation/",
    officialSourceUrl: "https://www.nabard.org/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Understanding Formal Interest Rates, KCC & Subvention Terms" },
      { id: "l2", title: "Maintaining Seasonal Crop Cost, Revenue & SHG Cashbooks" },
      { id: "l3", title: "Digital Banking Safety, Crop Insurance Claim Documentation & Grievance Rights" }
    ]
  },
  {
    id: "seed_skill_rseti_govt",
    title: "RSETI & West Bengal Utkarsh Bangla Government Skill Training",
    titleBn: "RSETI ও পশ্চিমবঙ্গ উৎকর্ষ বাংলা সরকারি দক্ষতা প্রশিক্ষণ",
    category: "GOVT_TRAINING_PROGRAMS",
    targetRoles: ["ALL", "FARMER", "WOMEN_FARMER", "STUDENT"],
    provider: "Ministry of Rural Development (RSETI) & Govt. of West Bengal (PBSSD — Utkarsh Bangla)",
    description: "Official government-funded residential and short-term vocational skill training programs through Rural Self Employment Training Institutes (RSETIs) and West Bengal's Utkarsh Bangla portal.",
    eligibility: "Rural youth, women SHG members, farmers, and West Bengal residents per official scheme eligibility.",
    duration: "1–6 weeks (course-specific on official portal)",
    verifiedFees: "Free government-sponsored training for eligible candidates",
    certificateDetails: "Official RSETI / PBSSD Utkarsh Bangla certificate issued by the government training institute upon completion.",
    youtubeUrl: "",
    courseUrl: "https://pbssd.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://pbssd.gov.in/",
    officialSourceUrl: "https://nirdpr.org.in/",
    certificateUrl: "https://pbssd.gov.in/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Identify Your District RSETI or Utkarsh Bangla Training Centre" },
      { id: "l2", title: "Review Trade List (Agri, Dairy, Tailoring, Food Processing, Computer)" },
      { id: "l3", title: "Prepare Aadhaar, Age/Address Proof & Apply via Official Portal" }
    ]
  },
  {
    id: "seed_skill_naps_apprenticeship",
    title: "National Apprenticeship Promotion Scheme (NAPS) & RAWE Internship Guide",
    titleBn: "জাতীয় অ্যাপ্রেন্টিসশিপ স্কিম (NAPS) ও কৃষি ইন্টার্নশিপ গাইড",
    category: "INTERNSHIP_APPRENTICESHIP",
    targetRoles: ["STUDENT", "ALL"],
    provider: "Ministry of Skill Development & Entrepreneurship (NAPS) / ICAR",
    description: "Official step-by-step orientation to registering on the Government of India Apprenticeship Portal (NAPS), preparing for B.Sc. Agriculture RAWE/AIA internships, and verifying stipend rules.",
    eligibility: "ITI, diploma, B.Sc. Agriculture, and eligible graduate candidates.",
    duration: "3 onboarding lessons",
    verifiedFees: "Free registration on official Government portal (never pay third-party agents)",
    certificateDetails: "Official National Apprenticeship Certificate (NAC) issued upon completing a registered NAPS apprenticeship.",
    youtubeUrl: "",
    courseUrl: "https://www.apprenticeshipindia.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://www.apprenticeshipindia.gov.in/",
    officialSourceUrl: "https://www.apprenticeshipindia.gov.in/",
    certificateUrl: "https://www.apprenticeshipindia.gov.in/",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Create & e-KYC Verify Your Candidate Profile on ApprenticeshipIndia.gov.in" },
      { id: "l2", title: "Search Verified Agriculture, Food & Rural Establishments Safely" },
      { id: "l3", title: "Prepare Academic Documents & RAWE Field Diary Portfolio" }
    ]
  },
  {
    id: "seed_skill_job_prep_ncs",
    title: "Agriculture Career & Job Readiness Track (NCS + Resume + Interview)",
    titleBn: "কৃষি চাকরি ও ক্যারিয়ার প্রস্তুতি ট্র্যাক",
    category: "JOB_PREPARATION",
    targetRoles: ["STUDENT", "ALL"],
    provider: "National Career Service (NCS — Ministry of Labour & Employment) & Guru Ji Vision",
    description: "End-to-end job readiness covering official NCS portal registration, building a factual agriculture CV/resume, technical interview preparation, and spotting fake job scams.",
    eligibility: "Agriculture graduates, diploma holders, and rural job seekers.",
    duration: "3 structured lessons",
    verifiedFees: "Free official NCS portal & learning track",
    certificateDetails: "Guru Ji Vision completion record unlocked after finishing all 3 lessons.",
    youtubeUrl: "",
    courseUrl: "https://www.ncs.gov.in/",
    pdfUrl: "",
    applicationUrl: "https://www.ncs.gov.in/",
    officialSourceUrl: "https://www.ncs.gov.in/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Build a Clean, Truthful Agriculture CV Highlighting Fieldwork & RAWE" },
      { id: "l2", title: "Register & Search Verified Employers on National Career Service (NCS)" },
      { id: "l3", title: "Practice Common Technical & HR Interview Questions for Agri Roles" }
    ]
  },
  {
    id: "seed_skill_competitive_exam_prep",
    title: "Competitive Agriculture Exam Roadmap (ICAR JRF/SRF, IBPS AFO, NABARD, WBPSC ADA)",
    titleBn: "প্রতিযোগিতামূলক কৃষি পরীক্ষার প্রস্তুতি (ICAR, IBPS AFO, NABARD, WBPSC)",
    category: "COMPETITIVE_EXAM_PREP",
    targetRoles: ["STUDENT"],
    provider: "ICAR / NTA / IBPS / NABARD / WBPSC Official Exam Portals (Guidance)",
    description: "Structured preparation methodology covering official syllabus mapping, standard textbooks, previous-year paper analysis, and weekly mock test discipline for Indian agriculture competitive exams.",
    eligibility: "B.Sc. / M.Sc. Agriculture & allied science students.",
    duration: "4 structured strategy modules",
    verifiedFees: "Free preparation roadmap (check official exam portals for official exam application fees when announced)",
    certificateDetails: "Guru Ji Vision study completion record unlocked once all 4 strategy lessons are completed.",
    youtubeUrl: "",
    courseUrl: "https://icar.nta.nic.in/",
    pdfUrl: "",
    applicationUrl: "https://www.ibps.in/",
    officialSourceUrl: "https://www.nabard.org/",
    certificateUrl: "",
    language: "BILINGUAL",
    published: true,
    verifiedOfficial: true,
    lastVerifiedDate: "2026-11-26",
    lessons: [
      { id: "l1", title: "Map Official Syllabus & Weightage Across Agronomy, Soil Science & Horticulture" },
      { id: "l2", title: "Master Prelims Aptitude + Mains Agriculture Core for IBPS AFO & NABARD" },
      { id: "l3", title: "Review Official ICAR JRF/SRF & State ADA/AO Notification Portals" },
      { id: "l4", title: "Weekly Timed Mock Test & Error-Log Revision Protocol" }
    ]
  }
];

// ----------------------------------------------------------------------------
// VERIFIED CAREER GUIDANCE & OFFICIAL PORTAL DIRECTORY (ZERO INVENTED VACANCIES)
// Notice: All seed items here are strictly CAREER_GUIDANCE. Live recruitment
// notifications are NEVER fabricated — they appear as VERIFIED_NOTIFICATION
// ONLY when verified and published by Admin in Firestore!
// ----------------------------------------------------------------------------
export const VERIFIED_SEED_CAREER_RESOURCES = [
  {
    id: "seed_career_ibps_afo_guide",
    title: "IBPS Specialist Officer (Agriculture Field Officer — AFO) Preparation Guide",
    titleBn: "IBPS অ্যাগ্রিকালচার ফিল্ড অফিসার (AFO) প্রস্তুতি গাইড",
    prepCategory: "AGRI_JOB_PREP",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT"],
    organization: "IBPS Official Portal (Preparation Guidance)",
    summary: "Role overview, Prelims + Mains (Professional Knowledge in Agriculture) syllabus checklist, and interview preparation strategy. Always check ibps.in for official yearly notifications and dates.",
    eligibility: "4-year Degree (Graduation) in Agriculture / Horticulture / Animal Husbandry / Fisheries / Dairy / Allied streams as per official IBPS notification.",
    officialSourceUrl: "https://www.ibps.in/",
    applicationUrl: "https://www.ibps.in/",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "General preparation guide — check official IBPS portal for live vacancies, dates, and official rules.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_wbpsc_nabard_govt",
    title: "Government Agriculture Jobs Roadmap (WBPSC ADA, State AO, NABARD, FCI, CWC)",
    titleBn: "সরকারি কৃষি চাকরি রোডম্যাপ (WBPSC ADA, NABARD, FCI)",
    prepCategory: "GOVT_JOB_PREP",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT", "ALL"],
    organization: "WBPSC / NABARD / Central Govt Official Portals",
    summary: "Verified list of official government recruitment portals where West Bengal and Central agriculture vacancies are officially published. Never rely on unverified social media job forwards.",
    eligibility: "Varies by post (check official gazette notification on respective commission website).",
    officialSourceUrl: "https://psc.wb.gov.in/",
    applicationUrl: "https://www.nabard.org/careers-notices1.aspx",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "Guidance resource only — no active vacancy or deadline is claimed here.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_private_agritech",
    title: "Private-Sector Agri-Input, Seed, Food Processing & Agri-Tech Career Pathways",
    titleBn: "বেসরকারি বীজ, খাদ্য প্রক্রিয়াকরণ ও অ্যাগ্রি-টেক ক্যারিয়ার গাইড",
    prepCategory: "PRIVATE_SECTOR",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT", "FARMER", "WOMEN_FARMER"],
    organization: "National Career Service (NCS) & Agri Industry Skill Tracks",
    summary: "Guidance on roles in seed quality testing, soil laboratories, farm advisory, dairy collection centres, cold-chain logistics, and FPO management via official National Career Service listings.",
    eligibility: "Agriculture graduates, diploma holders, and trained rural youth.",
    officialSourceUrl: "https://www.ncs.gov.in/",
    applicationUrl: "https://www.ncs.gov.in/",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "Career guidance — search live verified employers directly on NCS.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_rawe_internship",
    title: "Agriculture Internship Guide (ICAR RAWE, KVK Field Attachment & Research Labs)",
    titleBn: "কৃষি ইন্টার্নশিপ গাইড (RAWE, KVK ও গবেষণাগার)",
    prepCategory: "INTERNSHIP",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT"],
    organization: "ICAR / State Agricultural Universities (BCKV, UBKV) / KVK",
    summary: "How to prepare applications for Rural Agricultural Work Experience (RAWE), ICAR institute summer fellowships, and district Krishi Vigyan Kendra (KVK) field attachments.",
    eligibility: "Enrolled B.Sc. / M.Sc. Agriculture & allied students with university forwarding.",
    officialSourceUrl: "https://icar.org.in/",
    applicationUrl: "https://kvk.icar.gov.in/",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "Guidance resource — verify current intake windows with your university or target institute.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_naps_apprenticeship_guide",
    title: "Official Apprenticeship Information (NAPS & NATS Government Portals)",
    titleBn: "অফিশিয়াল অ্যাপ্রেন্টিসশিপ তথ্য (NAPS ও NATS সরকারি পোর্টাল)",
    prepCategory: "APPRENTICESHIP",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT", "ALL"],
    organization: "Govt. of India — NAPS (MSDE) & NATS (Ministry of Education)",
    summary: "How graduates, diploma holders, and skill trainees register legitimately for paid apprenticeships under the Apprentices Act via NAPS and NATS without middlemen.",
    eligibility: "Registered trainees / diploma / graduate candidates meeting portal age and qualification criteria.",
    officialSourceUrl: "https://www.apprenticeshipindia.gov.in/",
    applicationUrl: "https://nats.education.gov.in/",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "Official government portal guidance — stipends and openings are displayed directly on NAPS/NATS.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_interview_prep",
    title: "Agriculture Technical & Banking Interview Preparation Checklist",
    titleBn: "কৃষি ও ব্যাংকিং ইন্টারভিউ প্রস্তুতি চেকলিস্ট",
    prepCategory: "INTERVIEW_PREP",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT", "WOMEN_FARMER", "ALL"],
    organization: "Guru Ji Vision Career Mentorship Guide",
    summary: "Practical preparation checklist covering local crop calendar knowledge, West Bengal soil & scheme awareness, farm credit basics, confident body language, and honest answering.",
    eligibility: "All job, fellowship, and FPO/SHG leadership interview candidates.",
    officialSourceUrl: "https://www.ncs.gov.in/",
    applicationUrl: "",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "General interview preparation guidance.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_resume_guide",
    title: "ATS-Friendly Agriculture Resume & Portfolio Building Guide",
    titleBn: "কৃষি রিজিউমে ও ক্যারিয়ার পোর্টফোলিও গাইড",
    prepCategory: "RESUME_CAREER",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT", "ALL"],
    organization: "Guru Ji Vision Career Guidance",
    summary: "Structure a factual 1-page agriculture CV featuring degree/OGPA, RAWE & practical lab skills, soil/crop tools, KVK/ASCI certificates, and verified references — with zero exaggeration.",
    eligibility: "Students, fresh graduates, and skill trainees.",
    officialSourceUrl: "https://www.ncs.gov.in/",
    applicationUrl: "",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "General resume and career documentation guidance.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  },
  {
    id: "seed_career_competitive_exams",
    title: "Official Competitive Exam Portals (ICAR AIEEA PG/PhD, ASRB NET, GATE XL/AG)",
    titleBn: "প্রতিযোগিতামূলক পরীক্ষার অফিশিয়াল পোর্টালসমূহ",
    prepCategory: "COMPETITIVE_EXAM",
    recordKind: "CAREER_GUIDANCE",
    targetRoles: ["STUDENT"],
    organization: "NTA ICAR / ASRB / IIT GATE Official Portals",
    summary: "Direct links to official exam authorities for syllabus downloads, previous bulletins, and authentic exam schedules for higher studies and research careers in agriculture.",
    eligibility: "Graduates / Postgraduates in Agriculture & allied sciences per official information bulletin.",
    officialSourceUrl: "https://asrb.org.in/",
    applicationUrl: "https://icar.nta.nic.in/",
    youtubeUrl: "",
    pdfUrl: "",
    verifiedNote: "Official reference links — verify live exam dates exclusively on official bulletins.",
    published: true,
    lastVerifiedDate: "2026-11-26"
  }
];

// ----------------------------------------------------------------------------
// FULL BILINGUAL (BENGALI & ENGLISH) COURSE ENRICHMENT FOR ALL 15 SEED COURSES
// Preserves all existing seed IDs while providing complete Bengali descriptions,
// learning objectives, materials, training methods, practical activities,
// step-by-step instructions, completion info, and Bengali lesson titles.
// ----------------------------------------------------------------------------
export const SKILL_BILINGUAL_ENRICHMENT = {
  seed_skill_asci_sidh: {
    providerBn: "দক্ষতা উন্নয়ন ও উদ্যোক্তা মন্ত্রক (MSDE) / কৃষি দক্ষতা কাউন্সিল (ASCI)",
    descriptionBn: "ভারত সরকারের স্কিল ইন্ডিয়া ডিজিটাল হাবের অধীনে NSQF অনুমোদিত কৃষি কাজের ভূমিকা, ফিল্ড টেকনিশিয়ান কোর্স এবং মাইক্রো-স্কিল প্রশিক্ষণের সরকারি ক্যাটালগ।",
    eligibilityBn: "ভারতের যেকোনো নাগরিক অংশ নিতে পারবেন; নির্দিষ্ট কোর্সের জন্য পোর্টালে উল্লেখিত ন্যূনতম শিক্ষাগত বা কৃষি অভিজ্ঞতা প্রয়োজন।",
    durationBn: "নিজস্ব গতিতে / স্বল্পমেয়াদী (পোর্টালে নির্বাচিত কোর্স অনুযায়ী ভিন্ন)",
    verifiedFeesBn: "PMKVY ও উন্মুক্ত অনলাইন মডিউল বিনামূল্যে (নির্দিষ্ট কোর্সের ফি সরকারি পোর্টালে যাচাই করুন)",
    certificateDetailsBn: "মূল্যায়নে উত্তীর্ণ হলে প্রশিক্ষণ প্রদানকারী সংস্থা সরকারি Skill India / NSDC ডিজিটাল সার্টিফিকেট প্রদান করে।",
    objectivesEn: "Identify NSQF-certified agriculture job roles, verify free PMKVY batches, and register safely on Skill India Digital Hub.",
    objectivesBn: "NSQF অনুমোদিত কৃষি দক্ষতা কোর্স চিহ্নিত করা, বিনামূল্যে সরকারি ব্যাচ যাচাই করা এবং নিরাপদে অনলাইনে নিবন্ধন সম্পন্ন করা।",
    materialsEn: "Smartphone or computer with internet, Aadhaar card for e-KYC, basic educational/farming documents.",
    materialsBn: "ইন্টারনেটসহ স্মার্টফোন বা কম্পিউটার, ই-কেওয়াইসি-র জন্য আধার কার্ড এবং প্রাথমিক পরিচয়পত্র।",
    trainingMethodEn: "Self-paced online discovery paired with official government online or centre-based training.",
    trainingMethodBn: "নিজস্ব গতিতে অনলাইন নির্দেশিকা এবং সরকারি অনুমোদিত অনলাইন বা প্রশিক্ষণ কেন্দ্রে হাতে-কলমে শিক্ষা।",
    practicalActivitiesEn: "Search 3 agriculture roles on Skill India Digital Hub, compare duration & centre location, and note required eligibility.",
    practicalActivitiesBn: "স্কিল ইন্ডিয়া পোর্টালে ৩টি কৃষি কোর্স খুঁজে বের করুন, সময়কাল ও নিকটস্থ কেন্দ্র তুলনা করুন এবং যোগ্যতা নোট করুন।",
    instructionsEn: "1. Open Skill India Digital Hub.\n2. Filter by Agriculture sector.\n3. Verify free/PMKVY eligibility and register with mobile OTP.",
    instructionsBn: "১. স্কিল ইন্ডিয়া ডিজিটাল হাব খুলুন।\n২. Agriculture বিভাগ নির্বাচন করুন।\n৩. বিনামূল্যের ব্যাচ যাচাই করে মোবাইল OTP দিয়ে নিবন্ধন করুন।",
    completionInfoEn: "Complete all 3 lessons in Guru Ji Vision to record your progress; official certificates are issued by Skill India / ASCI.",
    completionInfoBn: "গুরু জি ভিশনে ৩টি পাঠ সম্পন্ন করলে আপনার শেখার রেকর্ড সংরক্ষিত হবে; সরকারি সনদ Skill India / ASCI থেকে প্রদান করা হয়।",
    lessonsBn: [
      "ASCI ও স্কিল ইন্ডিয়া ডিজিটাল হাবে NSQF কৃষি কোর্সসমূহ দেখুন",
      "কোর্সের যোগ্যতা, প্রশিক্ষণ কেন্দ্র ও সময়কাল যাচাই করুন",
      "অনলাইন নিবন্ধন ও মূল্যায়ন নির্দেশিকা পর্যালোচনা করুন"
    ]
  },
  seed_skill_pmgdisha_digital: {
    providerBn: "ন্যাশনাল ইনস্টিটিউট অফ ইলেকট্রনিক্স অ্যান্ড ইনফরমেশন টেকনোলজি (NIELIT) / ডিজিটাল ইন্ডিয়া",
    descriptionBn: "কম্পিউটারের প্রাথমিক ব্যবহার, বাংলা ও ইংরেজি টাইপিং, নিরাপদ UPI লেনদেন, সরকারি ই-গভর্ন্যান্স পোর্টাল এবং অনলাইন ফর্ম পূরণের ব্যবহারিক ডিজিটাল প্রশিক্ষণ।",
    eligibilityBn: "শিক্ষার্থী, কৃষক, নারী স্বনির্ভর দলের সদস্য এবং গ্রামীণ সকল শিক্ষার্থীর জন্য উন্মুক্ত।",
    durationBn: "৪টি ব্যবহারিক মডিউল (নিজস্ব গতিতে)",
    verifiedFeesBn: "বিনামূল্যে শেখার নির্দেশিকা (শুধুমাত্র NIELIT CCC সরকারি পরীক্ষার জন্য নির্ধারিত ফি প্রযোজ্য)",
    certificateDetailsBn: "NIELIT পরীক্ষায় উত্তীর্ণ হলে সরকারি CCC সার্টিফিকেট পাওয়া যায়; এখানে সব পাঠ শেষে শেখার রেকর্ড সংরক্ষিত হয়।",
    objectivesEn: "Operate computers and smartphones safely, create documents/spreadsheets, use DigiLocker & BSK portals, and avoid digital scams.",
    objectivesBn: "নিরাপদে স্মার্টফোন ও কম্পিউটার ব্যবহার করা, হিসাবের শীট তৈরি করা, ডিজিলকার/বাংলা সহায়তা কেন্দ্র ব্যবহার ও সাইবার প্রতারণা থেকে সুরক্ষা।",
    materialsEn: "Android smartphone or basic PC, notebook for step notes.",
    materialsBn: "অ্যান্ড্রয়েড স্মার্টফোন বা কম্পিউটার এবং নোট নেওয়ার খাতা।",
    trainingMethodEn: "Step-by-step practical self-learning with real portal walkthroughs.",
    trainingMethodBn: "ধাপে ধাপে ব্যবহারিক অনুশীলন ও সরকারি পোর্টাল ব্যবহারের হাতে-কলমে শিক্ষা।",
    practicalActivitiesEn: "Practice creating a 1-page farm/study expense sheet and verifying a document on DigiLocker.",
    practicalActivitiesBn: "খামার বা পড়াশোনার ১ পৃষ্ঠার খরচের তালিকা তৈরি করুন এবং ডিজিলকার বা বাংলা সহায়তা কেন্দ্রের পরিষেবা যাচাই করুন।",
    instructionsEn: "1. Never share OTP, UPI PIN, or Aadhaar biometric blindly.\n2. Practice each module on your device.\n3. Verify official .gov.in URLs before entering details.",
    instructionsBn: "১. কখনোই কাউকে OTP বা UPI পিন দেবেন না।\n২. প্রতিটি পাঠ নিজের ফোনে বা কম্পিউটারে অনুশীলন করুন।\n৩. তথ্য দেওয়ার আগে সরকারি .gov.in ওয়েবসাইট যাচাই করুন।",
    completionInfoEn: "Mark all 4 lessons complete to unlock your Guru Ji Vision completion record.",
    completionInfoBn: "৪টি পাঠ সম্পন্ন করলে গুরু জি ভিশন সম্পূর্ণতা সনদ আনলক হবে।",
    lessonsBn: [
      "কম্পিউটার হার্ডওয়্যার, ফাইল সংরক্ষণ ও নিরাপদ ইন্টারনেট ব্যবহার",
      "ডকুমেন্ট (Word/PDF) এবং খামার ও পড়াশোনার স্প্রেডশিট হিসাব তৈরি",
      "সরকারি পোর্টাল ব্যবহার (DigiLocker, বাংলা সহায়তা কেন্দ্র, UMANG)",
      "ডিজিটাল পেমেন্ট সুরক্ষা, OTP নিরাপত্তা ও প্রতারণা প্রতিরোধ"
    ]
  },
  seed_skill_digital_agri_swayam: {
    providerBn: "স্বয়ম (SWAYAM) / NPTEL / ICAR ই-কোর্স",
    descriptionBn: "আবহাওয়ার পূর্বাভাস বিশ্লেষণ, সয়েল হেলথ কার্ড অনুযায়ী সার হিসাব, রিমোট সেন্সিং, ড্রোন স্প্রে নিয়মাবলি এবং কৃষি মোবাইল অ্যাপের আধুনিক ব্যবহার শিখুন।",
    eligibilityBn: "বি.এসসি. কৃষি শিক্ষার্থী এবং আধুনিক প্রযুক্তিতে আগ্রহী প্রগতিশীল কৃষকদের জন্য উপযুক্ত।",
    durationBn: "৪–১২ সপ্তাহ (SWAYAM সেমিস্টার কোর্স অনুযায়ী)",
    verifiedFeesBn: "SWAYAM-এ অনলাইনে বিনামূল্যে শেখা যায় (সার্টিফিকেট পরীক্ষার জন্য ঐচ্ছিক সরকারি ফি প্রযোজ্য)",
    certificateDetailsBn: "নির্ধারিত পরীক্ষায় উত্তীর্ণ হলে SWAYAM / NPTEL অনুমোদিত বিশ্ববিদ্যালয় থেকে সরকারি সনদ প্রদান করা হয়।",
    objectivesEn: "Apply Soil Health Card values, IMD weather advisories, GIS scouting, and legal drone rules to precision crop decisions.",
    objectivesBn: "সয়েল হেলথ কার্ড বিশ্লেষণ, IMD আবহাওয়া পরামর্শ, GIS ও ড্রোন ব্যবহারের নিয়ম মেনে সঠিক কৃষি সিদ্ধান্ত নেওয়া।",
    materialsEn: "Sample Soil Health Card, smartphone, SWAYAM/ICAR account.",
    materialsBn: "মাটি পরীক্ষা কার্ড (নমুনা), স্মার্টফোন এবং SWAYAM/ICAR অ্যাকাউন্ট।",
    trainingMethodEn: "Online video lectures, case-study calculations, and ICAR e-course reading.",
    trainingMethodBn: "অনলাইন লেকচার, বাস্তব উদাহরণসহ সার ও আবহাওয়া হিসাব এবং ICAR ই-কোর্স অধ্যয়ন।",
    practicalActivitiesEn: "Calculate balanced NPK doses from a Soil Health Card and check 5-day rain probability before planning a spray.",
    practicalActivitiesBn: "সয়েল হেলথ কার্ড দেখে সুষম NPK সারের মাত্রা নির্ণয় করুন এবং স্প্রে করার আগে ৫ দিনের আবহাওয়া পূর্বাভাস যাচাই করুন।",
    instructionsEn: "1. Register free on swayam.gov.in.\n2. Study the 3 core digital agriculture modules.\n3. Apply NPK and weather checks on a sample plot.",
    instructionsBn: "১. swayam.gov.in পোর্টালে বিনামূল্যে নিবন্ধন করুন।\n২. ৩টি ডিজিটাল কৃষি পাঠ মন দিয়ে পড়ুন।\n৩. নিজের বা নমুনা জমির জন্য সার ও আবহাওয়া হিসাব অনুশীলন করুন।",
    completionInfoEn: "Complete all 3 modules to finish this foundational digital agriculture track.",
    completionInfoBn: "৩টি মডিউল সম্পন্ন করে ডিজিটাল কৃষি ফাউন্ডেশন ট্র্যাক সম্পূর্ণ করুন।",
    lessonsBn: [
      "সয়েল হেলথ কার্ড বিশ্লেষণ ও সুষম NPK সারের হিসাব",
      "বীজ বপন ও স্প্রে সিদ্ধান্তে IMD আবহাওয়া পূর্বাভাসের ব্যবহার",
      "GIS ম্যাপিং, ফসল পর্যবেক্ষণ ও কৃষি ড্রোন নিরাপত্তা বিধি পরিচিতি"
    ]
  },
  seed_skill_manage_acabc: {
    providerBn: "ম্যানেজ (MANAGE), কৃষি ও কৃষক কল্যাণ মন্ত্রক, ভারত সরকার",
    descriptionBn: "কৃষি স্নাতক, ডিপ্লোমাধারী ও কৃষি-উদ্যোক্তাদের জন্য কেন্দ্রীয় সরকারের ৪৫ দিনের প্রশিক্ষণ, যা ব্যাংক ঋণ ও ভর্তুকিসহ নিজস্ব কৃষি-ব্যবসা গড়ে তুলতে সাহায্য করে।",
    eligibilityBn: "কৃষি ও সংশ্লিষ্ট বিষয়ে স্নাতক, ডিপ্লোমা বা সরকারি ACABC পোর্টালে উল্লেখিত যোগ্য প্রার্থী।",
    durationBn: "৪৫ দিনের আবাসিক প্রশিক্ষণ (সরকারি MANAGE নির্দেশিকা অনুযায়ী)",
    verifiedFeesBn: "নির্বাচিত যোগ্য প্রার্থীদের জন্য ভারত সরকারের অর্থে সম্পূর্ণ বিনামূল্যে আবাসিক প্রশিক্ষণ",
    certificateDetailsBn: "প্রশিক্ষণ শেষে নোডাল ট্রেনিং ইনস্টিটিউট (NTI) থেকে সরকারি MANAGE ACABC সার্টিফিকেট প্রদান করা হয়।",
    objectivesEn: "Understand ACABC eligibility, prepare a bankable Detailed Project Report (DPR), and navigate NABARD credit-linked subsidy steps.",
    objectivesBn: "ACABC যোগ্যতা জানা, ব্যাংক-গ্রহণযোগ্য প্রজেক্ট রিপোর্ট (DPR) তৈরি করা এবং NABARD ভর্তুকি ও ঋণ প্রক্রিয়া বোঝা।",
    materialsEn: "Academic certificates, business idea outline, calculator/notebook for cost-benefit DPR draft.",
    materialsBn: "শিক্ষাগত সনদপত্র, কৃষি-ব্যবসার প্রাথমিক পরিকল্পনা এবং খরচ-আয়ের হিসাব করার খাতা।",
    trainingMethodEn: "Structured entrepreneurship preparation + official MANAGE Nodal Training Institute registration.",
    trainingMethodBn: "কাঠামোবদ্ধ উদ্যোক্তা প্রস্তুতি এবং সরকারি MANAGE নোডাল ট্রেনিং ইনস্টিটিউটে নিবন্ধন।",
    practicalActivitiesEn: "Draft a 1-page cost & revenue table for one agri-venture (soil lab, nursery, input centre, or vermicompost unit).",
    practicalActivitiesBn: "একটি কৃষি ব্যবসার (মাটি পরীক্ষা কেন্দ্র, নার্সারি বা ভার্মিকম্পোস্ট ইউনিট) ১ পৃষ্ঠার আয়-ব্যয়ের হিসাব তৈরি করুন।",
    instructionsEn: "1. Check nearest Nodal Training Institute on agriclinics.net.\n2. Prepare a realistic local demand survey.\n3. Verify NABARD subsidy terms before applying for bank credit.",
    instructionsBn: "১. agriclinics.net-এ নিকটস্থ নোডাল ট্রেনিং ইনস্টিটিউট খুঁজুন।\n২. স্থানীয় বাজারের চাহিদা যাচাই করুন।\n৩. ব্যাংক ঋণের আগে NABARD ভর্তুকির শর্তাবলি ভালোভাবে জেনে নিন।",
    completionInfoEn: "Complete all 3 entrepreneurship lessons to unlock completion tracking.",
    completionInfoBn: "৩টি উদ্যোক্তা পাঠ সম্পন্ন করে আপনার অগ্রগতি সম্পূর্ণ করুন।",
    lessonsBn: [
      "ACABC যোগ্যতা ও নোডাল ট্রেনিং ইনস্টিটিউট (NTI) সম্পর্কে জানুন",
      "কৃষি-ব্যবসার জন্য একটি বাস্তবসম্মত প্রজেক্ট রিপোর্ট (DPR) তৈরি করুন",
      "NABARD ভর্তুকি ও ব্যাংক ঋণ সংযোগ প্রক্রিয়া পর্যালোচনা করুন"
    ]
  },
  seed_skill_nursery_horticulture: {
    providerBn: "জাতীয় উদ্যানপালন বোর্ড (NHB) / ICAR-কৃষি বিজ্ঞান কেন্দ্র (KVK) পশ্চিমবঙ্গ",
    descriptionBn: "মানসম্মত মাতৃগাছ নির্বাচন, প্রোট্রে পদ্ধতিতে রোগমুক্ত সবজির চারা উৎপাদন, কলম তৈরি (গ্রাফটিং), শেড-নেট ব্যবস্থাপনা এবং বাণিজ্যিক নার্সারি পরিচালনার হাতে-কলমে প্রশিক্ষণ।",
    eligibilityBn: "কৃষক, গ্রামীণ যুবক, নারী স্বনির্ভর দল এবং উদ্যানপালনে আগ্রহী শিক্ষার্থীরা।",
    durationBn: "৩টি ব্যবহারিক পাঠ + জেলা KVK মাঠ-প্রশিক্ষণ নির্দেশিকা",
    verifiedFeesBn: "বিনামূল্যে শেখার গাইড (জেলা KVK-এর সরাসরি ব্যাচ ফি সংশ্লিষ্ট কেন্দ্র থেকে যাচাই করুন)",
    certificateDetailsBn: "জেলা KVK-এর সরাসরি প্রশিক্ষণ ব্যাচে অংশ নিলে কেন্দ্র থেকে সরকারি প্রশিক্ষণ সনদ দেওয়া হয়।",
    objectivesEn: "Produce disease-free protray seedlings, perform softwood grafting/layering, and maintain quality nursery hygiene.",
    objectivesBn: "রোগমুক্ত প্রোট্রে সবজির চারা তৈরি, কলম বাঁধা ও লেয়ারিং শেখা এবং স্বাস্থ্যসম্মত বাণিজ্যিক নার্সারি পরিচালনা।",
    materialsEn: "Protrays, sterilized cocopeat, vermicompost, clean grafting knife, polythene strips, quality seeds/scion.",
    materialsBn: "প্রোট্রে, জীবাণুমুক্ত কোকোপিট, কেঁচো সার, পরিষ্কার গ্রাফটিং ছুরি, পলিথিন ফিতে এবং উন্নত মানের বীজ/সায়ন।",
    trainingMethodEn: "Hands-on nursery demonstrations supported by NHB guidelines and local KVK workshops.",
    trainingMethodBn: "হাতে-কলমে চারা তৈরি ও কলম অনুশীলন, NHB নির্দেশিকা এবং স্থানীয় KVK প্রশিক্ষণের সমন্বয়।",
    practicalActivitiesEn: "Prepare a 3:1:1 cocopeat-vermicompost-perlite mix in one seedling tray and practice clean-cut grafting on a practice twig.",
    practicalActivitiesBn: "কোকোপিট ও কেঁচো সার মিশিয়ে ১টি প্রোট্রে-তে বীজ বপন অনুশীলন করুন এবং পরিত্যক্ত ডালে গ্রাফটিং কাট চর্চা করুন।",
    instructionsEn: "1. Always sterilize tools before cutting.\n2. Keep seedling trays under 50% shade net during peak summer.\n3. Contact your district KVK for certified mother plants.",
    instructionsBn: "১. কলম কাটার আগে ছুরি সর্বদা জীবাণুমুক্ত করুন।\n২. তীব্র রোদে চারাগুলিকে ৫০% শেড-নেটের নিচে রাখুন।\n৩. উন্নত মাতৃগাছের জন্য জেলা KVK-তে যোগাযোগ করুন।",
    completionInfoEn: "Finish all 3 nursery lessons to record completion and access KVK directory links.",
    completionInfoBn: "৩টি নার্সারি পাঠ সম্পন্ন করে আপনার প্রশিক্ষণ রেকর্ড সম্পূর্ণ করুন।",
    lessonsBn: [
      "রোগমুক্ত চারার জন্য কোকোপিট ও প্রোট্রে মিডিয়া প্রস্তুতি",
      "কলম তৈরি পদ্ধতি: সফটউড গ্রাফটিং, গুটি কলম ও চারা শক্ত করা",
      "NHB মানসম্মত নার্সারি বিধি ও জেলা KVK-তে প্রশিক্ষণ নিবন্ধন"
    ]
  },
  seed_skill_organic_natural: {
    providerBn: "ন্যাশনাল সেন্টার ফর অর্গানিক অ্যান্ড ন্যাচারাল ফার্মিং (NCONF) / PKVY",
    descriptionBn: "কম খরচে ভার্মিকম্পোস্ট (কেঁচো সার) ইউনিট তৈরি, জীবামৃত ও বীজামৃত প্রস্তুতি, নিম ও ভেষজ কীটনাশক তৈরি, মাটির জৈব কার্বন বৃদ্ধি এবং PGS-India জৈব সার্টিফিকেশনের হাতে-কলমে প্রশিক্ষণ।",
    eligibilityBn: "সকল কৃষক, নারী কৃষক, স্বনির্ভর দল, FPO এবং কৃষি শিক্ষার্থীদের জন্য উন্মুক্ত।",
    durationBn: "৩টি হাতে-কলমে ব্যবহারিক মডিউল",
    verifiedFeesBn: "সরকারি পোর্টালের মাধ্যমে সম্পূর্ণ বিনামূল্যে প্রশিক্ষণ তথ্য",
    certificateDetailsBn: "আঞ্চলিক কাউন্সিলের মাধ্যমে PGS-India দলগত জৈব সনদ পাওয়া যায়; এখানে পাঠ সম্পন্ন হলে শেখার রেকর্ড সংরক্ষিত হয়।",
    objectivesEn: "Set up a low-cost vermicompost bed, prepare natural bio-inputs safely, and understand PGS-India group organic certification.",
    objectivesBn: "কম খরচে কেঁচো সার উৎপাদন, নিরাপদে জীবামৃত ও নিমপাতার নির্যাস তৈরি এবং PGS-India দলগত জৈব সনদ প্রক্রিয়া শেখা।",
    materialsEn: "Semi-decomposed cow dung, crop residue, Eisenia fetida earthworms, shade cover, plastic drum, neem leaves, jaggery.",
    materialsBn: "আধা-পচা গোবর, ফসলের অবশিষ্টাংশ, লাল কেঁচো (Eisenia fetida), ছাউনি, প্লাস্টিক ড্রাম, নিমপাতা ও গুড়।",
    trainingMethodEn: "Practical farm-level preparation guides with step-by-step ratios and NCONF reference manuals.",
    trainingMethodBn: "খামার পর্যায়ে সঠিক অনুপাতসহ হাতে-কলমে প্রস্তুতি পদ্ধতি ও সরকারি NCONF ম্যানুয়াল।",
    practicalActivitiesEn: "Prepare a small 10-litre batch of neem leaf extract or start a trial vermicompost pit in a shaded corner.",
    practicalActivitiesBn: "ছায়াযুক্ত স্থানে ছোট্ট কেঁচো সার বেড শুরু করুন অথবা ১০ লিটার জৈব নিমপাতার নির্যাস তৈরি অনুশীলন করুন।",
    instructionsEn: "1. Never use fresh hot cow dung directly with earthworms (cool it for 15 days).\n2. Maintain 50–60% moisture in the vermibed.\n3. Keep a farm input logbook if applying for PGS-India certification.",
    instructionsBn: "১. কাঁচা গরম গোবর সরাসরি কেঁচোর বেডে দেবেন না (১৫ দিন ঠান্ডা করে নিন)।\n২. বেডে ৫০–৬০% আর্দ্রতা বজায় রাখুন।\n৩. PGS-India জৈব সনদের জন্য খামারের কাজের দিনলিপি (লগবুক) রাখুন।",
    completionInfoEn: "Complete all 3 organic farming lessons to unlock completion tracking.",
    completionInfoBn: "৩টি জৈব কৃষি পাঠ সম্পন্ন করলে সম্পূর্ণতা সনদ আনলক হবে।",
    lessonsBn: [
      "কম খরচে কেঁচো সার (ভার্মিকম্পোস্ট) ইউনিট তৈরি পদ্ধতি",
      "জৈব সার (জীবামৃত), নিম নির্যাস ও মালচিং ব্যবহারের নিয়ম",
      "PGS-India দলগত জৈব কৃষি সার্টিফিকেশন প্রক্রিয়া বোঝা"
    ]
  },
  seed_skill_dairy_livestock: {
    providerBn: "জাতীয় দুগ্ধ উন্নয়ন বোর্ড (NDDB) / পশুপালন ও দুগ্ধ বিভাগ (DAHD)",
    descriptionBn: "গোয়ালের পরিচ্ছন্নতা ও বায়ু চলাচল, গবাদিপশুর সুষম কাঁচা ও শুকনো ঘাসের রেশন, অ্যাজোলা ও খনিজ মিশ্রণ ব্যবহার, ম্যাস্টাইটিস প্রতিরোধ, টিকাদান ক্যালেন্ডার এবং স্বাস্থ্যসম্মত দুধ উৎপাদনের ব্যবহারিক শিক্ষা।",
    eligibilityBn: "দুগ্ধ খামারি, নারী পশুপালক, স্বনির্ভর দলের সদস্য ও গ্রামীণ উদ্যোক্তা।",
    durationBn: "৩টি ব্যবহারিক পাঠ",
    verifiedFeesBn: "NDDB / DAHD সরকারি পোর্টালে বিনামূল্যে প্রশিক্ষণ নির্দেশিকা",
    certificateDetailsBn: "রাজ্য পশুপালন উন্নয়ন পর্ষদ / জেলা KVK-এর সরাসরি প্রশিক্ষণ ব্যাচ শেষে সরকারি সনদ প্রদান করা হয়।",
    objectivesEn: "Improve milk hygiene, reduce feed cost using balanced rations & Azolla, prevent mastitis, and follow timely vaccination.",
    objectivesBn: "স্বাস্থ্যসম্মত দুধ উৎপাদন, সুষম খাদ্য ও অ্যাজোলা দিয়ে খরচ কমানো, ওলান প্রদাহ (ম্যাস্টাইটিস) প্রতিরোধ ও সময়মতো টিকাদান।",
    materialsEn: "Clean milking utensils, teat-dip solution, mineral mixture, green fodder / Azolla tank, livestock health card.",
    materialsBn: "পরিষ্কার দুধ দোহনের পাত্র, টিট-ডিপ দ্রবণ, খনিজ মিশ্রণ, সবুজ ঘাস/অ্যাজোলা এবং পশুস্বাস্থ্য টিকাদান কার্ড।",
    trainingMethodEn: "Practical daily shed management checklist with NDDB scientific ration guidelines.",
    trainingMethodBn: "প্রতিদিনের গোয়াল ব্যবস্থাপনা চেকলিস্ট ও NDDB-র বৈজ্ঞানিক খাদ্য নির্দেশিকা।",
    practicalActivitiesEn: "Audit your cattle shed drainage/ventilation and prepare a yearly FMD, HS & BQ vaccination reminder chart.",
    practicalActivitiesBn: "আপনার গোয়ালের পরিচ্ছন্নতা ও নিকাশি ব্যবস্থা পরীক্ষা করুন এবং বার্ষিক টিকাদান (FMD, HS, BQ) চার্ট তৈরি করুন।",
    instructionsEn: "1. Wash hands and udder with clean water before milking and dry with a clean cloth.\n2. Provide 50g mineral mixture daily as advised by local vet.\n3. Never self-prescribe antibiotics — consult the Block Livestock Development Officer.",
    instructionsBn: "১. দুধ দোহনের আগে হাত ও ওলান পরিষ্কার জল দিয়ে ধুয়ে পরিষ্কার কাপড়ে মুছে নিন।\n২. পশুচিকিৎসকের পরামর্শে প্রতিদিন সুষম খনিজ মিশ্রণ দিন।\n৩. নিজে অ্যান্টিবায়োটিক দেবেন না — ব্লক পশুচিকিৎসা কেন্দ্রে যোগাযোগ করুন।",
    completionInfoEn: "Mark all 3 dairy lessons complete to save your learning completion record.",
    completionInfoBn: "৩টি দুগ্ধ ও পশুপালন পাঠ সম্পন্ন করে আপনার সম্পূর্ণতা রেকর্ড সংরক্ষণ করুন।",
    lessonsBn: [
      "গোয়ালঘরের পরিচ্ছন্নতা, আলো-বাতাস ও স্বাস্থ্যসম্মত দুধ দোহনের নিয়ম",
      "সুষম গোখাদ্য তৈরি, অ্যাজোলা চাষ ও খনিজ মিশ্রণের সঠিক ব্যবহার",
      "প্রতিরোধমূলক টিকাদান সময়সূচি ও সরকারি পশুচিকিৎসা সহায়তা"
    ]
  },
  seed_skill_poultry_fisheries: {
    providerBn: "জাতীয় মৎস্য উন্নয়ন বোর্ড (NFDB) / ICAR-CIFA",
    descriptionBn: "বাড়ির আঙিনায় উন্নত জাতের হাঁস-মুরগি (বনরাজা, কড়কনাথ, খাকি ক্যাম্পবেল) পালন, বাচ্চা ব্রুডিং ও টিকাদান, পাশাপাশি পুকুর প্রস্তুতি, চুন প্রয়োগ, মিশ্র মাছ চাষ (রুই-কাতলা-মৃগেল) এবং PMMSY প্রকল্প সম্পর্কে সম্পূর্ণ ব্যবহারিক প্রশিক্ষণ।",
    eligibilityBn: "কৃষক, নারী মৎস্য ও হাঁস-মুরগি পালক, স্বনির্ভর দল এবং কৃষি/মৎস্য শিক্ষার্থী।",
    durationBn: "৩টি ব্যবহারিক মডিউল",
    verifiedFeesBn: "বিনামূল্যে সরকারি তথ্য ও নির্দেশিকা (ব্যাচ প্রশিক্ষণের জন্য জেলা মৎস্য বা প্রাণিসম্পদ দপ্তরে যোগাযোগ করুন)",
    certificateDetailsBn: "NFDB / রাজ্য মৎস্য সম্প্রসারণ কেন্দ্রের সরাসরি ব্যাচে অংশ নিলে সরকারি সনদ পাওয়া যায়।",
    objectivesEn: "Prepare fish ponds scientifically, balance carp stocking ratios, maintain dissolved oxygen, and rear healthy backyard poultry.",
    objectivesBn: "বৈজ্ঞানিকভাবে পুকুর তৈরি, মিশ্র মাছের সঠিক অনুপাত, জলের অক্সিজেন নিয়ন্ত্রণ এবং বাড়ির আঙিনায় লাভজনক হাঁস-মুরগি পালন।",
    materialsEn: "Agricultural lime, pH strips, poultry brooder bulb/guard, clean feeders & drinkers, vaccination calendar.",
    materialsBn: "কৃষি চুন, জলের pH স্ট্রিপ, বাচ্চার ব্রুডার বাল্ব/ঘেরা, পরিষ্কার খাদ্য ও জলের পাত্র এবং টিকাদান তালিকা।",
    trainingMethodEn: "Dual-track rural livelihood modules combining composite aquaculture and backyard poultry biosecurity.",
    trainingMethodBn: "মিশ্র মৎস্য চাষ এবং বাড়ির আঙিনায় হাঁস-মুরগি পালনের ব্যবহারিক ধাপভিত্তিক প্রশিক্ষণ।",
    practicalActivitiesEn: "Measure pond water colour/pH and draft a 4-week chick brooding temperature & Ranikhet vaccination checklist.",
    practicalActivitiesBn: "পুকুরের জলের রঙ ও pH পরীক্ষা করুন এবং মুরগির বাচ্চার প্রথম ৪ সপ্তাহের ব্রুডিং ও রানীক্ষেত টিকার তালিকা বানান।",
    instructionsEn: "1. Apply agricultural lime based on pond soil pH before stocking fingerlings.\n2. Keep poultry shed dry with clean litter and daily fresh drinking water.\n3. Check PMMSY subsidy eligibility through the District Fisheries Officer.",
    instructionsBn: "১. মাছের পোনা ছাড়ার আগে মাটির pH অনুযায়ী পুকুরে চুন প্রয়োগ করুন।\n২. হাঁস-মুরগির ঘর সর্বদা শুকনো ও পরিষ্কার রাখুন এবং প্রতিদিন টাটকা জল দিন।\n৩. PMMSY প্রকল্পের সুবিধার জন্য জেলা মৎস্য আধিকারিকের সাথে যোগাযোগ করুন।",
    completionInfoEn: "Complete all 3 modules to record your completion in Guru Ji Vision.",
    completionInfoBn: "৩টি মডিউল সম্পন্ন করে আপনার প্রশিক্ষণ রেকর্ড সম্পূর্ণ করুন।",
    lessonsBn: [
      "পুকুর প্রস্তুতি, চুন প্রয়োগ ও মিশ্র কার্প মাছ ছাড়ার সঠিক অনুপাত",
      "জলের অক্সিজেন, মাছের খাদ্য সময়সূচি ও রোগ প্রতিরোধ ব্যবস্থা",
      "বাড়ির আঙিনায় হাঁস-মুরগির বাচ্চা ব্রুডিং, জৈব-সুরক্ষা ও টিকাদান"
    ]
  },
  seed_skill_food_processing_pmfme: {
    providerBn: "খাদ্য প্রক্রিয়াকরণ শিল্প মন্ত্রক (MoFPI) — PMFME / NIFTEM",
    descriptionBn: "স্বাস্থ্যসম্মত উপায়ে মশলা গুঁড়ো, আচার, জ্যাম-জেলি, শুকনো সবজি, মাশরুম ও বড়ি তৈরি, খাদ্য-মানের প্যাকেজিং, লেবেলিং, FSSAI নিবন্ধন এবং নারী স্বনির্ভর দলের জন্য PMFME প্রকল্পে প্রাথমিক মূলধন সহায়তার পূর্ণাঙ্গ প্রশিক্ষণ।",
    eligibilityBn: "নারী স্বনির্ভর দলের (SHG) সদস্য, নারী কৃষক, FPO এবং ক্ষুদ্র খাদ্য উদ্যোক্তারা।",
    durationBn: "৩টি ব্যবহারিক পাঠ + NIFTEM সরকারি প্রশিক্ষণ নির্দেশিকা",
    verifiedFeesBn: "PMFME প্রশিক্ষণ নির্দেশিকা বিনামূল্যে (FSSAI নিবন্ধনের সরকারি ফি পোর্টালে যাচাই করুন)",
    certificateDetailsBn: "MoFPI / FSSAI অনুমোদিত কেন্দ্র থেকে FoSTaC ও PMFME সরকারি সনদ প্রদান করা হয়।",
    objectivesEn: "Select profitable local value-added food products, maintain FSSAI food safety & packaging, and access PMFME SHG seed capital.",
    objectivesBn: "স্থানীয় চাহিদাসম্পন্ন খাদ্যপণ্য নির্বাচন, FSSAI স্বাস্থ্যবিধি ও আকর্ষণীয় প্যাকেজিং শেখা এবং PMFME-তে নারী SHG মূলধন সহায়তা জানা।",
    materialsEn: "Stainless steel utensils, digital weighing scale, food-grade pouches, heat sealer, FSSAI hygiene checklist.",
    materialsBn: "স্টেইনলেস স্টিলের পাত্র, ডিজিটাল ওজন যন্ত্র, ফুড-গ্রেড পাউচ, সিলিং মেশিন এবং FSSAI স্বাস্থ্যবিধি তালিকা।",
    trainingMethodEn: "Women-entrepreneur focused micro-enterprise training aligned with NIFTEM & MoFPI PMFME standards.",
    trainingMethodBn: "নারী কৃষক ও স্বনির্ভর দলের উপযোগী ক্ষুদ্র খাদ্য-ব্যবসা ও NIFTEM মানদণ্ড অনুযায়ী হাতে-কলমে শিক্ষা।",
    practicalActivitiesEn: "Design a compliant product label (Product Name, Net Weight, Ingredients, Mfg/Best Before date, FSSAI No.) for one local food product.",
    practicalActivitiesBn: "আপনার তৈরি একটি খাদ্যপণ্যের (যেমন আচার/মশলা) জন্য সঠিক লেবেল (নাম, ওজন, উপাদান, তৈরির তারিখ, FSSAI নং) নকশা করুন।",
    instructionsEn: "1. Always wear clean apron/head-cover during food preparation.\n2. Calculate true unit cost (raw material + fuel + packaging + transport) before fixing selling price.\n3. Apply for PMFME SHG seed capital only via official State Nodal Agency / NRLM.",
    instructionsBn: "১. খাদ্য তৈরির সময় সর্বদা পরিষ্কার অ্যাপ্রন ও মাথায় কাপড় ব্যবহার করুন।\n২. বিক্রয়মূল্য ঠিক করার আগে কাঁচামাল, জ্বালানি, প্যাকেট ও পরিবহনের প্রকৃত খরচ হিসাব করুন।\n৩. PMFME অনুদানের জন্য শুধুমাত্র সরকারি পোর্টাল বা NRLM/ব্লক অফিসের মাধ্যমে আবেদন করুন।",
    completionInfoEn: "Finish all 3 food processing lessons to unlock completion tracking.",
    completionInfoBn: "৩টি খাদ্য প্রক্রিয়াকরণ পাঠ সম্পন্ন করলে সম্পূর্ণতা সনদ আনলক হবে।",
    lessonsBn: [
      "স্থানীয় বাজারে উচ্চ চাহিদাসম্পন্ন কৃষি মূল্য-সংযোজিত খাদ্যপণ্য নির্বাচন",
      "FSSAI প্রাথমিক স্বাস্থ্যবিধি, ফুড-গ্রেড প্যাকেজিং ও লেবেলিং নিয়ম",
      "PMFME সিড ক্যাপিটাল ও ক্ষুদ্র খাদ্য-উদ্যোগ সরকারি সহায়তা জানুন"
    ]
  },
  seed_skill_comm_soft: {
    providerBn: "SWAYAM / ন্যাশনাল ক্যারিয়ার সার্ভিস (NCS) সফট স্কিলস গাইড",
    descriptionBn: "আত্মবিশ্বাসের সাথে কথা বলা ও লেখা, কৃষক সম্প্রসারণ উপস্থাপনা, স্বনির্ভর দল/FPO মিটিং পরিচালনা, ক্রেতার সাথে দরদাম এবং পেশাদার কর্মক্ষেত্রের আচরণ শেখার ব্যবহারিক মডিউল।",
    eligibilityBn: "শিক্ষার্থী, নারী স্বনির্ভর দলের নেত্রী, কৃষক ও চাকরিপ্রার্থী সকলের জন্য উন্মুক্ত।",
    durationBn: "৩টি নিজস্ব গতির পাঠ",
    verifiedFeesBn: "সম্পূর্ণ বিনামূল্যে উন্মুক্ত প্রশিক্ষণ মডিউল",
    certificateDetailsBn: "৩টি পাঠ সম্পন্ন হলে গুরু জি ভিশন সম্পূর্ণতা সনদ আনলক হবে।",
    objectivesEn: "Communicate clearly in meetings & interviews, write formal applications/emails, and negotiate confidently with buyers.",
    objectivesBn: "মিটিং ও ইন্টারভিউতে আত্মবিশ্বাসের সাথে কথা বলা, প্রাতিষ্ঠানিক আবেদনপত্র/ইমেল লেখা এবং ক্রেতার সাথে সফল আলোচনা করা।",
    materialsEn: "Notebook, smartphone voice recorder for self-practice.",
    materialsBn: "খাতা ও কলম, অনুশীলনের জন্য স্মার্টফোন।",
    trainingMethodEn: "Interactive speaking, writing, and role-play exercises.",
    trainingMethodBn: "কথা বলা, লেখা এবং বাস্তব পরিস্থিতির অনুশীলনভিত্তিক শিক্ষা।",
    practicalActivitiesEn: "Practice a 60-second introduction of yourself or your farm/SHG product clearly without hesitation.",
    practicalActivitiesBn: "নিজের পরিচয় বা আপনার খামার/SHG পণ্য সম্পর্কে ১ মিনিটের একটি স্পষ্ট উপস্থাপনা অনুশীলন করুন।",
    instructionsEn: "1. Structure every talk in 3 parts: Greeting → Key Point → Clear Action.\n2. Keep written applications short and factual.\n3. Listen carefully before quoting product prices.",
    instructionsBn: "১. যেকোনো কথা ৩ ভাগে বলুন: শুভেচ্ছা → মূল বিষয় → স্পষ্ট প্রস্তাব।\n২. আবেদনপত্র সর্বদা সংক্ষিপ্ত ও তথ্যভিত্তিক রাখুন।\n৩. পণ্যের দাম বলার আগে ক্রেতার চাহিদা মন দিয়ে শুনুন।",
    completionInfoEn: "Complete all 3 lessons to unlock your completion record.",
    completionInfoBn: "৩টি পাঠ সম্পন্ন করে আপনার সম্পূর্ণতা রেকর্ড সংরক্ষণ করুন।",
    lessonsBn: [
      "গুছিয়ে আত্মপরিচয় দেওয়া ও স্পষ্ট কৃষি-সম্প্রসারণ যোগাযোগ",
      "প্রাতিষ্ঠানিক আবেদনপত্র, ইমেল ও মাঠ-পর্যায়ের রিপোর্ট লেখা",
      "দলীয় নেতৃত্ব, দরকষাকষি ও কৃষক/SHG পণ্য বিক্রির উপস্থাপনা"
    ]
  },
  seed_skill_financial_literacy: {
    providerBn: "ভারতীয় রিজার্ভ ব্যাংক (RBI আর্থিক শিক্ষা) / NABARD",
    descriptionBn: "ব্যাংক অ্যাকাউন্ট ও সরকারি সঞ্চয়, কিষাণ ক্রেডিট কার্ড (KCC) সুদের ভর্তুকি নিয়ম, নারী স্বনির্ভর দলের (SHG) হিসাব খাতা সংরক্ষণ, ফসল বীমা দাবি এবং মহাজনি ঋণের ফাঁদ এড়ানোর ব্যবহারিক আর্থিক শিক্ষা।",
    eligibilityBn: "কৃষক, নারী কৃষক, স্বনির্ভর দলের সদস্য এবং শিক্ষার্থীদের জন্য উন্মুক্ত।",
    durationBn: "৩টি কাঠামোবদ্ধ পাঠ",
    verifiedFeesBn: "সম্পূর্ণ বিনামূল্যে সরকারি আর্থিক সাক্ষরতা উদ্যোগ",
    certificateDetailsBn: "৩টি পাঠ সম্পন্ন হলে গুরু জি ভিশন সম্পূর্ণতা সনদ আনলক হবে।",
    objectivesEn: "Understand KCC interest subvention, maintain seasonal farm & SHG cashbooks, document crop insurance claims, and stay safe from financial fraud.",
    objectivesBn: "KCC সুদ ছাড়ের নিয়ম জানা, ফসলের আয়-ব্যয় ও SHG ক্যাশবুক লেখা, ফসল বীমা নথি রাখা এবং আর্থিক প্রতারণা থেকে সুরক্ষিত থাকা।",
    materialsEn: "Farm/SHG ledger notebook, bank passbook copy (for personal reference only — never share PIN/OTP).",
    materialsBn: "খামার/SHG হিসাবের খাতা এবং নিজের নথিপত্র (কখনোই PIN বা OTP কারও সাথে শেয়ার করবেন না)।",
    trainingMethodEn: "Simple everyday farm-budgeting and banking literacy lessons.",
    trainingMethodBn: "সহজ ভাষায় খামারের হিসাব ও নিরাপদ ব্যাংকিং শিক্ষা।",
    practicalActivitiesEn: "Record one full crop cycle's seed, fertilizer, irrigation, labour cost, and harvest income in your Expense Tracker.",
    practicalActivitiesBn: "একটি ফসলের বীজ, সার, সেচ ও মজুরির খরচ এবং বিক্রয় আয় আপনার হিসাবের খাতায় বা অ্যাপের ফিন্যান্স ট্র্যাকারে লিখুন।",
    instructionsEn: "1. Repay KCC loans within the due date to receive prompt-repayment interest subvention.\n2. Keep receipts of seed/fertilizer purchase and crop insurance.\n3. Report any banking fraud immediately to RBI helpline 1930.",
    instructionsBn: "১. সময়মতো KCC ঋণ পরিশোধ করে সরকারি সুদের ভর্তুকি নিন।\n২. বীজ-সার কেনা ও ফসল বীমার রসিদ যত্নে রাখুন।\n৩. কোনো ডিজিটাল প্রতারণা হলে সঙ্গে সঙ্গে ১৯৩০ নম্বরে অভিযোগ জানান।",
    completionInfoEn: "Complete all 3 lessons to unlock your financial literacy completion record.",
    completionInfoBn: "৩টি আর্থিক সাক্ষরতা পাঠ সম্পন্ন করে সম্পূর্ণতা সনদ আনলক করুন।",
    lessonsBn: [
      "ব্যাংক সুদের হার, কিষাণ ক্রেডিট কার্ড (KCC) ও সুদ ভর্তুকির নিয়ম",
      "মৌসুমি ফসলের খরচ-আয় ও স্বনির্ভর দলের (SHG) ক্যাশবুক সংরক্ষণ",
      "নিরাপদ ডিজিটাল ব্যাংকিং, ফসল বীমা দাবি ও গ্রাহক সুরক্ষা অধিকার"
    ]
  },
  seed_skill_rseti_govt: {
    providerBn: "গ্রামীণ উন্নয়ন মন্ত্রক (RSETI) ও পশ্চিমবঙ্গ সরকার (PBSSD — উৎকর্ষ বাংলা)",
    descriptionBn: "গ্রামীণ স্ব-নিযুক্তি প্রশিক্ষণ প্রতিষ্ঠান (RSETI) এবং পশ্চিমবঙ্গ সরকারের উৎকর্ষ বাংলা পোর্টালের মাধ্যমে সম্পূর্ণ বিনামূল্যে আবাসিক ও স্বল্পমেয়াদী বৃত্তিমূলক প্রশিক্ষণ (কৃষি, দুগ্ধ, সেলাই, খাদ্য প্রক্রিয়াকরণ, কম্পিউটার)।",
    eligibilityBn: "গ্রামীণ যুবক-যুবতী, নারী স্বনির্ভর দলের সদস্য, কৃষক এবং পশ্চিমবঙ্গের যোগ্য বাসিন্দারা।",
    durationBn: "১–৬ সপ্তাহ (সরকারি পোর্টালে নির্বাচিত ট্রেড অনুযায়ী)",
    verifiedFeesBn: "যোগ্য প্রার্থীদের জন্য সম্পূর্ণ বিনামূল্যে সরকারি প্রশিক্ষণ",
    certificateDetailsBn: "প্রশিক্ষণ শেষে RSETI / PBSSD উৎকর্ষ বাংলা থেকে সরকারি সনদ প্রদান করা হয়।",
    objectivesEn: "Locate your district RSETI or Utkarsh Bangla centre, compare free trades, and apply directly with required KYC documents.",
    objectivesBn: "নিজের জেলার RSETI বা উৎকর্ষ বাংলা কেন্দ্র খুঁজে বের করা, বিনামূল্যের ট্রেড তালিকা দেখা এবং সরাসরি আবেদন প্রক্রিয়া শেখা।",
    materialsEn: "Aadhaar card, age & residence proof, passport photo, bank account details.",
    materialsBn: "আধার কার্ড, বয়স ও ঠিকানার প্রমাণপত্র, পাসপোর্ট ছবি এবং ব্যাংক অ্যাকাউন্টের তথ্য।",
    trainingMethodEn: "Official government portal orientation + district training centre enrolment steps.",
    trainingMethodBn: "সরকারি পোর্টাল পরিচিতি এবং জেলা প্রশিক্ষণ কেন্দ্রে সরাসরি ভর্তির ধাপসমূহ।",
    practicalActivitiesEn: "Find your district's nearest RSETI or Utkarsh Bangla training centre and shortlist 2 suitable vocational trades.",
    practicalActivitiesBn: "আপনার জেলার নিকটস্থ RSETI বা উৎকর্ষ বাংলা প্রশিক্ষণ কেন্দ্র খুঁজে বের করুন এবং পছন্দের ২টি ট্রেড বাছাই করুন।",
    instructionsEn: "1. Never pay middlemen for free RSETI or Utkarsh Bangla admission.\n2. Keep original documents ready for verification at the centre.\n3. Attend 100% of practical classes to receive the government certificate.",
    instructionsBn: "১. বিনামূল্যের RSETI বা উৎকর্ষ বাংলা ভর্তির জন্য কখনোই দালালকে টাকা দেবেন না।\n২. ভর্তির সময় আসল নথিপত্র সাথে রাখুন।\n৩. সরকারি সার্টিফিকেট পেতে নিয়মিত ব্যবহারিক ক্লাসে উপস্থিত থাকুন।",
    completionInfoEn: "Complete all 3 orientation lessons to save your completion record.",
    completionInfoBn: "৩টি পাঠ সম্পন্ন করে আপনার সম্পূর্ণতা রেকর্ড সংরক্ষণ করুন।",
    lessonsBn: [
      "আপনার জেলার RSETI বা উৎকর্ষ বাংলা প্রশিক্ষণ কেন্দ্র চিহ্নিত করুন",
      "ট্রেড তালিকা দেখুন (কৃষি, দুগ্ধ, সেলাই, খাদ্য প্রক্রিয়াকরণ, কম্পিউটার)",
      "আধার ও প্রয়োজনীয় নথি প্রস্তুত করে সরকারি পোর্টালে আবেদন করুন"
    ]
  },
  seed_skill_naps_apprenticeship: {
    providerBn: "দক্ষতা উন্নয়ন ও উদ্যোক্তা মন্ত্রক (NAPS) / ICAR",
    descriptionBn: "ভারত সরকারের অ্যাপ্রেন্টিসশিপ পোর্টাল (NAPS)-এ নিবন্ধন, বি.এসসি. কৃষি শিক্ষার্থীদের RAWE/AIA ইন্টার্নশিপ প্রস্তুতি এবং সরকারি স্টাইপেন্ড নিয়মাবলি সম্পর্কে ধাপে ধাপে নির্দেশিকা।",
    eligibilityBn: "ITI, ডিপ্লোমা, বি.এসসি. কৃষি এবং যোগ্য স্নাতক প্রার্থীরা।",
    durationBn: "৩টি অনবোর্ডিং পাঠ",
    verifiedFeesBn: "সরকারি পোর্টালে সম্পূর্ণ বিনামূল্যে নিবন্ধন (তৃতীয় পক্ষকে কখনোই টাকা দেবেন না)",
    certificateDetailsBn: "নিবন্ধিত NAPS অ্যাপ্রেন্টিসশিপ সম্পন্ন হলে সরকারি National Apprenticeship Certificate (NAC) পাওয়া যায়।",
    objectivesEn: "Complete Aadhaar e-KYC on ApprenticeshipIndia.gov.in, verify authentic establishments, and build a strong RAWE field diary.",
    objectivesBn: "ApprenticeshipIndia.gov.in-এ ই-কেওয়াইসি সম্পন্ন করা, প্রকৃত কৃষি প্রতিষ্ঠান যাচাই করা এবং RAWE ফিল্ড ডায়েরি প্রস্তুত করা।",
    materialsEn: "Aadhaar-linked mobile, bank passbook, academic marksheets, RAWE field notebook.",
    materialsBn: "আধার-সংযুক্ত মোবাইল নম্বর, ব্যাংক তথ্য, মার্কশিট এবং RAWE ফিল্ড ডায়েরি।",
    trainingMethodEn: "Guided portal registration walkthrough + academic portfolio preparation.",
    trainingMethodBn: "সরকারি পোর্টালে ধাপে ধাপে নিবন্ধন ও অ্যাকাডেমিক পোর্টফোলিও প্রস্তুতি।",
    practicalActivitiesEn: "Verify your candidate profile checklist and outline your RAWE village/crop attachment summary.",
    practicalActivitiesBn: "অ্যাপ্রেন্টিসশিপ প্রোফাইলের নথি তালিকা যাচাই করুন এবং RAWE মাঠ-অভিজ্ঞতার সংক্ষিপ্তসার তৈরি করুন।",
    instructionsEn: "1. Register only on apprenticeshipindia.gov.in or nats.education.gov.in.\n2. Cross-check stipend & duration in the official apprenticeship contract.\n3. Keep university forwarding letters ready for RAWE/ICAR internships.",
    instructionsBn: "১. শুধুমাত্র apprenticeshipindia.gov.in বা nats.education.gov.in-এ নিবন্ধন করুন।\n২. সরকারি চুক্তিপত্রে স্টাইপেন্ড ও সময়কাল যাচাই করুন।\n৩. RAWE/ICAR ইন্টার্নশিপের জন্য বিশ্ববিদ্যালয়ের অনুমোদনপত্র প্রস্তুত রাখুন।",
    completionInfoEn: "Complete all 3 lessons to mark this internship & apprenticeship track complete.",
    completionInfoBn: "৩টি পাঠ সম্পন্ন করে আপনার ইন্টার্নশিপ প্রস্তুতি ট্র্যাক সম্পূর্ণ করুন।",
    lessonsBn: [
      "ApprenticeshipIndia.gov.in-এ প্রার্থী প্রোফাইল ও ই-কেওয়াইসি সম্পূর্ণ করুন",
      "নিরাপদে যাচাইকৃত কৃষি, খাদ্য ও গ্রামীণ প্রতিষ্ঠান খুঁজুন",
      "অ্যাকাডেমিক নথিপত্র ও RAWE ফিল্ড ডায়েরি পোর্টফোলিও প্রস্তুত করুন"
    ]
  },
  seed_skill_job_prep_ncs: {
    providerBn: "ন্যাশনাল ক্যারিয়ার সার্ভিস (NCS — শ্রম ও কর্মসংস্থান মন্ত্রক) ও গুরু জি ভিশন",
    descriptionBn: "সরকারি NCS পোর্টালে নিবন্ধন, বাস্তবসম্মত কৃষি সিভি/রিজিউমে তৈরি, টেকনিক্যাল ও HR ইন্টারভিউ প্রস্তুতি এবং ভুয়া চাকরির প্রতারণা চেনার সম্পূর্ণ ক্যারিয়ার প্রস্তুতি ট্র্যাক।",
    eligibilityBn: "কৃষি স্নাতক, ডিপ্লোমাধারী এবং গ্রামীণ চাকরিপ্রার্থীরা।",
    durationBn: "৩টি কাঠামোবদ্ধ পাঠ",
    verifiedFeesBn: "বিনামূল্যে সরকারি NCS পোর্টাল ও শেখার ট্র্যাক",
    certificateDetailsBn: "৩টি পাঠ সম্পন্ন হলে গুরু জি ভিশন সম্পূর্ণতা সনদ আনলক হবে।",
    objectivesEn: "Create a truthful 1-page agriculture CV, register on NCS safely, and answer technical & HR interview questions confidently.",
    objectivesBn: "তথ্যভিত্তিক ১ পৃষ্ঠার কৃষি সিভি তৈরি করা, নিরাপদে NCS-এ নিবন্ধন করা এবং টেকনিক্যাল ইন্টারভিউয়ের জন্য প্রস্তুত হওয়া।",
    materialsEn: "Academic details, RAWE/project notes, smartphone/PC for CV drafting.",
    materialsBn: "শিক্ষাগত তথ্য, RAWE/প্রজেক্ট নোট এবং সিভি লেখার জন্য ফোন বা কম্পিউটার।",
    trainingMethodEn: "Practical resume, job-portal, and mock interview preparation modules.",
    trainingMethodBn: "ব্যবহারিক সিভি তৈরি, সরকারি জব পোর্টাল ও ইন্টারভিউ প্রস্তুতি মডিউল।",
    practicalActivitiesEn: "Draft a clean 1-page CV listing your verified degree, RAWE skills, crop/soil knowledge, and languages.",
    practicalActivitiesBn: "আপনার ডিগ্রি, RAWE অভিজ্ঞতা, ফসল/মাটি জ্ঞান ও ভাষা উল্লেখ করে ১ পৃষ্ঠার পরিচ্ছন্ন সিভি তৈরি করুন।",
    instructionsEn: "1. Never pay money for job offers or interview calls.\n2. Verify every recruitment circular on the official organization website.\n3. Revise core agronomy, soil science, and local scheme basics before interviews.",
    instructionsBn: "১. চাকরির প্রস্তাব বা ইন্টারভিউয়ের জন্য কখনোই কাউকে টাকা দেবেন না।\n২. যেকোনো নিয়োগ বিজ্ঞপ্তি সংশ্লিষ্ট সংস্থার অফিশিয়াল ওয়েবসাইটে যাচাই করুন।\n৩. ইন্টারভিউয়ের আগে মূল কৃষিবিজ্ঞান ও সরকারি প্রকল্পগুলো ঝালিয়ে নিন।",
    completionInfoEn: "Complete all 3 job readiness lessons to unlock your completion record.",
    completionInfoBn: "৩টি পাঠ সম্পন্ন করে আপনার চাকরি প্রস্তুতি রেকর্ড আনলক করুন।",
    lessonsBn: [
      "RAWE ও মাঠ-অভিজ্ঞতাসহ পরিচ্ছন্ন ও সত্যনিষ্ঠ কৃষি সিভি তৈরি করুন",
      "ন্যাশনাল ক্যারিয়ার সার্ভিস (NCS)-এ নিবন্ধন ও যাচাইকৃত নিয়োগকর্তা খুঁজুন",
      "কৃষি চাকরির সাধারণ টেকনিক্যাল ও HR ইন্টারভিউ প্রশ্ন অনুশীলন করুন"
    ]
  },
  seed_skill_competitive_exam_prep: {
    providerBn: "ICAR / NTA / IBPS / NABARD / WBPSC অফিশিয়াল পরীক্ষা পোর্টাল (প্রস্তুতি নির্দেশিকা)",
    descriptionBn: "IBPS AFO, NABARD গ্রেড A, WBPSC ADO/ADA এবং ICAR JRF/SRF পরীক্ষার জন্য অফিশিয়াল সিলেবাস বিশ্লেষণ, প্রামাণ্য পাঠ্যবই, বিগত বছরের প্রশ্নপত্র পর্যালোচনা এবং সাপ্তাহিক মক টেস্ট কৌশল।",
    eligibilityBn: "বি.এসসি. / এম.এসসি. কৃষি ও সংশ্লিষ্ট বিজ্ঞান বিভাগের শিক্ষার্থীরা।",
    durationBn: "৪টি কৌশলগত প্রস্তুতি মডিউল",
    verifiedFeesBn: "বিনামূল্যে প্রস্তুতি রোডম্যাপ (অফিশিয়াল পরীক্ষার আবেদন ফি সংশ্লিষ্ট বোর্ডের বিজ্ঞপ্তি অনুযায়ী)",
    certificateDetailsBn: "৪টি প্রস্তুতি পাঠ সম্পন্ন হলে গুরু জি ভিশন অধ্যয়ন সম্পূর্ণতা সনদ আনলক হবে।",
    objectivesEn: "Map high-weightage agriculture topics, master Prelims + Mains patterns, track official notifications, and build weekly test discipline.",
    objectivesBn: "গুরুত্বপূর্ণ কৃষি বিষয়ের নম্বর বণ্টন বোঝা, প্রিলিমস ও মেইনস কৌশল শেখা এবং নিয়মিত মক টেস্ট ও ভুল সংশোধন অভ্যাস গড়ে তোলা।",
    materialsEn: "Official exam syllabus PDF, standard agriculture textbooks, error-log notebook.",
    materialsBn: "অফিশিয়াল সিলেবাস, প্রামাণ্য কৃষি পাঠ্যবই এবং ভুল সংশোধনের নোটখাতা।",
    trainingMethodEn: "Structured exam roadmap integrated with Guru Ji Vision's timed Competitive Examinations portal.",
    trainingMethodBn: "পরিকল্পিত পরীক্ষা কৌশল এবং গুরু জি ভিশনের সময়ভিত্তিক প্রতিযোগিতামূলক পরীক্ষার সমন্বয়।",
    practicalActivitiesEn: "Attempt a timed practice exam in the Competitive Examinations tab and maintain a subject-wise error notebook.",
    practicalActivitiesBn: "প্রতিযোগিতামূলক পরীক্ষা ট্যাবে একটি সময়ভিত্তিক পরীক্ষা দিন এবং বিষয়ভিত্তিক ভুলের তালিকা তৈরি করুন।",
    instructionsEn: "1. Always verify exam eligibility & dates on official ibps.in, nabard.org, psc.wb.gov.in, or icar.nta.nic.in.\n2. Avoid blind guessing in negative-marking exams.\n3. Revise incorrect answers within 24 hours of every practice test.",
    instructionsBn: "১. পরীক্ষার তারিখ ও যোগ্যতা সর্বদা অফিশিয়াল পোর্টালে (ibps.in, nabard.org, psc.wb.gov.in) যাচাই করুন।\n২. নেগেটিভ মার্কিং থাকায় অনুমান করে উত্তর দেওয়া এড়িয়ে চলুন।\n৩. প্রতিটি পরীক্ষার ২৪ ঘণ্টার মধ্যে ভুল উত্তরগুলো পুনরায় অনুশীলন করুন।",
    completionInfoEn: "Complete all 4 strategy lessons and take timed exams in the Competitive Examinations section.",
    completionInfoBn: "৪টি কৌশল পাঠ সম্পন্ন করুন এবং প্রতিযোগিতামূলক পরীক্ষা বিভাগে নিয়মিত অনুশীলন পরীক্ষা দিন।",
    lessonsBn: [
      "অ্যাগ্রোনমি, মৃত্তিকা বিজ্ঞান ও উদ্যানপালনের অফিশিয়াল সিলেবাস ও গুরুত্ব বিশ্লেষণ",
      "IBPS AFO ও NABARD-এর জন্য প্রিলিমস ও মেইনস কৃষি মূল বিষয় আয়ত্ত করা",
      "ICAR JRF/SRF ও রাজ্য ADA/ADO অফিশিয়াল বিজ্ঞপ্তি পোর্টাল পর্যালোচনা",
      "সাপ্তাহিক সময়ভিত্তিক মক টেস্ট ও ভুল সংশোধন (Error-Log) অনুশীলন"
    ]
  }
};

// ----------------------------------------------------------------------------
// NORMALIZATION & MERGING HELPERS
// ----------------------------------------------------------------------------
export function normalizeLessons(rawLessons = []) {
  if (Array.isArray(rawLessons)) {
    return rawLessons
      .map((item, idx) => {
        if (typeof item === "string") {
          const title = item.trim().slice(0, 180);
          return title ? { id: `l${idx + 1}`, title } : null;
        }
        if (item && typeof item === "object") {
          const title = String(item.title || "").trim().slice(0, 180);
          const id = String(item.id || `l${idx + 1}`).trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || `l${idx + 1}`;
          if (!title) return null;
          const out = { id, title };
          if (typeof item.titleBn === "string" && item.titleBn.trim()) {
            out.titleBn = item.titleBn.trim().slice(0, 200);
          }
          return out;
        }
        return null;
      })
      .filter(Boolean)
      .slice(0, 30);
  }
  if (typeof rawLessons === "string") {
    return rawLessons
      .split(/\r?\n/)
      .map((line, idx) => {
        const cleanLine = line.replace(/^[-*•\d.)\s]+/, "").trim();
        if (!cleanLine) return null;
        const parts = cleanLine.split("|").map((s) => s.trim());
        const title = (parts[0] || "").slice(0, 180);
        if (!title) return null;
        const out = { id: `l${idx + 1}`, title };
        if (parts[1]) out.titleBn = parts[1].slice(0, 200);
        return out;
      })
      .filter(Boolean)
      .slice(0, 30);
  }
  return [];
}

export function normalizeTargetRoles(rawRoles = []) {
  const valid = new Set(["ALL", "STUDENT", "FARMER", "WOMEN_FARMER"]);
  const arr = (Array.isArray(rawRoles) ? rawRoles : [rawRoles])
    .map((r) => String(r || "").trim().toUpperCase())
    .filter((r) => valid.has(r));
  return arr.length ? Array.from(new Set(arr)) : ["ALL"];
}

function enrichSeedProgram(seed) {
  const extra = SKILL_BILINGUAL_ENRICHMENT[seed.id] || {};
  const lessonsBn = Array.isArray(extra.lessonsBn) ? extra.lessonsBn : [];
  const lessons = (seed.lessons || []).map((l, idx) => ({
    ...l,
    titleBn: l.titleBn || lessonsBn[idx] || ""
  }));
  const { lessonsBn: _ignore, ...restExtra } = extra;
  return { ...seed, ...restExtra, lessons, fromCloud: false };
}

export function mergeSkillPrograms(cloudList = [], includeDrafts = false) {
  const cloud = (Array.isArray(cloudList) ? cloudList : [])
    .filter((item) => item && (includeDrafts || item.published === true))
    .map((item) => ({
      ...item,
      category: SKILL_CATEGORY_MAP[item.category] ? item.category : "AGRI_SKILL_DEV",
      targetRoles: normalizeTargetRoles(item.targetRoles),
      lessons: normalizeLessons(item.lessons),
      fromCloud: true
    }));

  const cloudIds = new Set(cloud.map((c) => c.id));
  const seeds = VERIFIED_SEED_SKILL_PROGRAMS
    .filter((s) => !cloudIds.has(s.id))
    .map(enrichSeedProgram);

  return [...cloud, ...seeds];
}

// Reuse existing `womenVideos` collection for Women Farmer & Farmer YouTube videos in Skill Courses Zone
export function filterVideosForSkillAudience(womenVideos = [], audienceRole = "ALL") {
  const published = (Array.isArray(womenVideos) ? womenVideos : [])
    .filter((v) => v && v.published === true && v.videoId);
  if (audienceRole === "WOMEN_FARMER") {
    return published.filter((v) => v.audience === "WOMEN_FARMER" || v.audience === "BOTH");
  }
  if (audienceRole === "FARMER") {
    return published.filter((v) => v.audience === "FARMER" || v.audience === "BOTH");
  }
  return [];
}

export function mergeSkillCareerResources(cloudList = [], legacyCareerOpportunities = [], includeDrafts = false) {
  const cloud = (Array.isArray(cloudList) ? cloudList : [])
    .filter((item) => item && (includeDrafts || item.published === true))
    .map((item) => ({
      ...item,
      prepCategory: CAREER_PREP_CATEGORY_MAP[item.prepCategory] ? item.prepCategory : "AGRI_JOB_PREP",
      recordKind: item.recordKind === "VERIFIED_NOTIFICATION" ? "VERIFIED_NOTIFICATION" : "CAREER_GUIDANCE",
      targetRoles: normalizeTargetRoles(item.targetRoles),
      fromCloud: true
    }));

  // Also include Admin-published verified entries from existing /careerOpportunities without duplicating
  const legacyMapCategory = (cat) => {
    switch (cat) {
      case "GOVT_JOB": return "GOVT_JOB_PREP";
      case "PRIVATE_JOB": return "PRIVATE_SECTOR";
      case "INTERNSHIP": return "INTERNSHIP";
      case "COMPETITIVE_EXAM": return "COMPETITIVE_EXAM";
      default: return "AGRI_JOB_PREP";
    }
  };
  const existingCareerItems = (Array.isArray(legacyCareerOpportunities) ? legacyCareerOpportunities : [])
    .filter((c) => c && c.published !== false && c.fromCloud !== false && c.id && !String(c.id).startsWith("fallback_"))
    .map((c) => ({
      id: `career_opp_${c.id}`,
      title: c.title || "",
      titleBn: "",
      prepCategory: legacyMapCategory(c.category),
      recordKind: "VERIFIED_NOTIFICATION",
      targetRoles: ["STUDENT", "ALL"],
      organization: c.organization || "Verified Organization",
      summary: c.description || "",
      eligibility: c.eligibility || "",
      deadline: c.deadline || "",
      officialSourceUrl: c.applyUrl || "",
      applicationUrl: c.applyUrl || "",
      youtubeUrl: "",
      pdfUrl: "",
      verifiedNote: "Admin-published listing from Guru Ji Vision Careers directory.",
      published: true,
      fromLegacyCareers: true
    }));

  const existingIds = new Set(cloud.map((c) => c.id));
  const seeds = VERIFIED_SEED_CAREER_RESOURCES
    .filter((s) => !existingIds.has(s.id))
    .map((s) => ({ ...s, fromCloud: false }));

  return [...cloud, ...existingCareerItems, ...seeds];
}

// ----------------------------------------------------------------------------
// ROLE-BASED & CATEGORY FILTERING
// ----------------------------------------------------------------------------
export function matchesAudienceRole(targetRoles = ["ALL"], selectedRole = "ALL") {
  if (!selectedRole || selectedRole === "ALL") return true;
  const roles = normalizeTargetRoles(targetRoles);
  return roles.includes("ALL") || roles.includes(selectedRole);
}

export function filterSkillPrograms(programs = [], {
  category = "ALL",
  audienceRole = "ALL",
  format = "ALL",
  search = ""
} = {}) {
  const q = String(search || "").trim().toLowerCase();
  return (Array.isArray(programs) ? programs : []).filter((p) => {
    if (!p) return false;
    if (category !== "ALL" && p.category !== category) return false;
    if (!matchesAudienceRole(p.targetRoles, audienceRole)) return false;
    if (format === "VIDEO" && !p.youtubeUrl) return false;
    if (format === "COURSE" && !p.courseUrl) return false;
    if (format === "PDF" && !p.pdfUrl) return false;
    if (format === "CERT" && !p.certificateDetails) return false;
    if (q) {
      const cat = SKILL_CATEGORY_MAP[p.category] || { en: "", bn: "" };
      const hay = [
        p.title, p.titleBn, p.provider, p.providerBn, p.description, p.descriptionBn,
        p.eligibility, p.eligibilityBn, p.verifiedFees, p.certificateDetails,
        p.objectivesEn, p.objectivesBn, cat.en, cat.bn,
        ...(p.lessons || []).flatMap((l) => [l.title, l.titleBn])
      ].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterSkillCareerResources(resources = [], {
  prepCategory = "ALL",
  recordKind = "ALL",
  audienceRole = "ALL",
  search = ""
} = {}) {
  const q = String(search || "").trim().toLowerCase();
  return (Array.isArray(resources) ? resources : []).filter((r) => {
    if (!r) return false;
    if (prepCategory !== "ALL" && r.prepCategory !== prepCategory) return false;
    if (recordKind !== "ALL" && r.recordKind !== recordKind) return false;
    if (!matchesAudienceRole(r.targetRoles, audienceRole)) return false;
    if (q) {
      const cat = CAREER_PREP_CATEGORY_MAP[r.prepCategory] || { en: "", bn: "" };
      const hay = [
        r.title, r.titleBn, r.organization, r.summary, r.eligibility,
        r.verifiedNote, cat.en, cat.bn
      ].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// ----------------------------------------------------------------------------
// STRICT USER PROGRESS & COMPLETION EVALUATION ENGINE
// NEVER marks a course completed or unlocks a certificate unless ALL defined
// lessons in the program are verified completed!
// ----------------------------------------------------------------------------
export function evaluateProgramCompletion(program, rawCompletedLessonIds = []) {
  const lessons = normalizeLessons(program?.lessons || []);
  const validIds = new Set(lessons.map((l) => l.id));
  const completedUnique = Array.from(
    new Set(
      (Array.isArray(rawCompletedLessonIds) ? rawCompletedLessonIds : [])
        .map((id) => String(id || "").trim())
        .filter((id) => validIds.has(id))
    )
  );
  const totalLessons = lessons.length;
  const completedCount = completedUnique.length;
  const remainingCount = Math.max(0, totalLessons - completedCount);

  // Strict completion rule: must have at least 1 defined lesson AND every single lesson completed
  const isCompleted = totalLessons > 0 && completedCount === totalLessons;
  const progressPercent = totalLessons > 0
    ? (isCompleted ? 100 : Math.min(99, Math.round((completedCount / totalLessons) * 100)))
    : 0;

  return {
    totalLessons,
    completedCount,
    remainingCount,
    completedLessonIds: completedUnique,
    progressPercent,
    isCompleted,
    certificateUnlocked: isCompleted
  };
}

export function resolveDefaultAudienceFromProfile(userProfile) {
  const role = String(userProfile?.role || "").toUpperCase();
  if (role === "FARMER") return "FARMER";
  if (role === "WOMEN_FARMER") return "WOMEN_FARMER";
  if (role === "STUDENT") return "STUDENT";
  return "ALL";
}
