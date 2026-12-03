// ============================================================================
// GURU JI VISION — CENTRALIZED CONTENT UPLOAD PERMISSION SCHEMA & HELPERS
// ============================================================================
// Single source of truth for:
// 1. Zone-wise content upload categories mapped strictly to existing collections
// 2. Action-level permissions (canCreate, canEditOwn, canDeleteOwn, canUploadFiles)
// 3. Strict email normalization & Gmail validation
// 4. Role resolution helpers (Super Admin vs Authorized Content Manager)
// 5. Audit log metadata formatting
// ============================================================================

export const CONTENT_MANAGER_STATUSES = {
  ACTIVE: "ACTIVE",
  DISABLED: "DISABLED",
  REVOKED: "REVOKED"
};

export const VALID_CM_STATUS_LIST = ["ACTIVE", "DISABLED", "REVOKED"];

export const DEFAULT_CONTENT_ACTIONS = {
  canCreate: true,
  canEditOwn: true,
  canDeleteOwn: false,
  canUploadFiles: true
};

export const CONTENT_ACTION_DEFS = [
  {
    key: "canCreate",
    label: "Upload / Create New Content",
    desc: "Allows adding new items in assigned categories."
  },
  {
    key: "canEditOwn",
    label: "Edit Own Uploaded Items",
    desc: "Allows editing only items uploaded by this account."
  },
  {
    key: "canDeleteOwn",
    label: "Delete Own Uploaded Items",
    desc: "Allows deleting only items uploaded by this account."
  },
  {
    key: "canUploadFiles",
    label: "Upload PDF / Document Files",
    desc: "Allows attaching PDF/DOC/PPT files to Firebase Storage."
  }
];

export const CONTENT_ZONE_GROUPS = [
  {
    zoneId: "student",
    zoneLabel: "Student Zone",
    badgeClass: "bg-emerald-50 border-emerald-200 text-[#14532D]",
    icon: "🎓"
  },
  {
    zoneId: "farmer",
    zoneLabel: "Farmer Zone",
    badgeClass: "bg-lime-50 border-lime-300 text-lime-950",
    icon: "🌾"
  },
  {
    zoneId: "women_farmer",
    zoneLabel: "Women Farmer Zone",
    badgeClass: "bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900",
    icon: "👩‍🌾"
  },
  {
    zoneId: "skill",
    zoneLabel: "Skill Zone",
    badgeClass: "bg-teal-50 border-teal-200 text-teal-900",
    icon: "🛠️"
  },
  {
    zoneId: "agri_entrepreneurship",
    zoneLabel: "Agri-Entrepreneurship Zone",
    badgeClass: "bg-amber-50 border-amber-200 text-amber-950",
    icon: "🚀"
  },
  {
    zoneId: "shared",
    zoneLabel: "Shared Content",
    badgeClass: "bg-sky-50 border-sky-200 text-sky-900",
    icon: "📢"
  }
];

export const CONTENT_PERMISSION_CATEGORIES = [
  // --- STUDENT ZONE ---
  {
    key: "student_notes_pdf",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "Study Notes & PDF Uploads",
    shortLabel: "Notes & PDFs",
    collection: "studyMaterials",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Upload semester study notes, practical manuals, and PDF/DOC files."
  },
  {
    key: "student_videos",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "YouTube Video Links",
    shortLabel: "Video Lectures",
    collection: "studyMaterials",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Add verified YouTube agriculture lecture links with subject & semester tags."
  },
  {
    key: "student_mcq",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "Agriculture MCQ Questions",
    shortLabel: "MCQ Bank",
    collection: "quizzes",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Create 4-option agriculture MCQs with correct answer and explanation."
  },
  {
    key: "student_mock_tests",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "Mock Test Questions & Sets",
    shortLabel: "Mock Tests",
    collection: "mockTests",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Build timed mock test papers linked to ICAR / B.Sc. / AFO exam categories."
  },
  {
    key: "student_pyq",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "PYQ Papers",
    shortLabel: "PYQ Papers",
    collection: "studyMaterials",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Upload Previous Year Question papers with exam year and answer key links."
  },
  {
    key: "student_syllabus",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "Agriculture Syllabus",
    shortLabel: "Syllabus",
    collection: "syllabi",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Publish university-wise B.Sc./M.Sc. agriculture semester syllabi."
  },
  {
    key: "student_resources",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "Student Learning Resources",
    shortLabel: "Learning Resources",
    collection: "discoveredStudyResources",
    supportsFileUpload: false,
    publishMode: "REVIEW_WORKFLOW",
    description: "Submit verified ICAR/university study links (enters review queue for Super Admin approval)."
  },
  {
    key: "student_notices",
    zoneId: "student",
    zoneName: "Student Zone",
    label: "Student Notices",
    shortLabel: "Student Notices",
    collection: "announcements",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Post official student academic/exam notices."
  },

  // --- FARMER ZONE ---
  {
    key: "farmer_crop_guides",
    zoneId: "farmer",
    zoneName: "Farmer Zone",
    label: "Crop Production, Irrigation, Pest, Disease & Resistant Varieties",
    shortLabel: "Crop Guides & IPM",
    collection: "farmerCropGuides",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Add bilingual crop production, irrigation, pest, disease & resistant variety advisories."
  },
  {
    key: "farmer_resources",
    zoneId: "farmer",
    zoneName: "Farmer Zone",
    label: "Farmer Educational Resources",
    shortLabel: "Farmer Resources",
    collection: "discoveredStudyResources",
    supportsFileUpload: false,
    publishMode: "REVIEW_WORKFLOW",
    description: "Submit verified KVK/ICAR farmer guides and bulletins (enters review queue)."
  },
  {
    key: "farmer_notices",
    zoneId: "farmer",
    zoneName: "Farmer Zone",
    label: "Farmer Notices & Advisories",
    shortLabel: "Farmer Notices",
    collection: "announcements",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Publish official advisories and alerts targeted to farmers."
  },

  // --- WOMEN FARMER ZONE ---
  {
    key: "women_training_resources",
    zoneId: "women_farmer",
    zoneName: "Women Farmer Zone",
    label: "Women Training Guides & Educational PDFs",
    shortLabel: "Women Training",
    collection: "womenLearningResources",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Add Women Farmer Learning Centre training guides, manuals, and official PDF links."
  },
  {
    key: "women_videos",
    zoneId: "women_farmer",
    zoneName: "Women Farmer Zone",
    label: "Women Farmer YouTube Videos",
    shortLabel: "Women Videos",
    collection: "womenVideos",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Curate verified YouTube training videos for women farmers & SHGs."
  },
  {
    key: "women_stories",
    zoneId: "women_farmer",
    zoneName: "Women Farmer Zone",
    label: "Women Success Stories (Moderated)",
    shortLabel: "Success Stories",
    collection: "communityPosts",
    supportsFileUpload: false,
    publishMode: "MODERATION_WORKFLOW",
    description: "Submit Women Success Stories under the existing moderation & approval workflow."
  },

  // --- SKILL ZONE ---
  {
    key: "skill_programs",
    zoneId: "skill",
    zoneName: "Skill Zone",
    label: "Skill Training Materials & Courses",
    shortLabel: "Skill Courses",
    collection: "skillPrograms",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Publish agri-skill courses, lesson modules, video & PDF training resources."
  },
  {
    key: "skill_career_resources",
    zoneId: "skill",
    zoneName: "Skill Zone",
    label: "Skill Learning & Career Prep Resources",
    shortLabel: "Career Prep",
    collection: "skillCareerResources",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Add job/exam preparation links, notifications, and career resource PDFs."
  },

  // --- AGRI-ENTREPRENEURSHIP ZONE ---
  {
    key: "agri_entrepreneurship_resources",
    zoneId: "agri_entrepreneurship",
    zoneName: "Agri-Entrepreneurship Zone",
    label: "Agribusiness, Startup & Value-Addition Training",
    shortLabel: "Agri-Enterprise",
    collection: "skillPrograms",
    supportsFileUpload: true,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Publish agribusiness startup guides, FPO/SHG enterprise modules & PDFs."
  },

  // --- SHARED CONTENT ---
  {
    key: "shared_notices",
    zoneId: "shared",
    zoneName: "Shared Content",
    label: "Official Platform Notices (All Users)",
    shortLabel: "Official Notices",
    collection: "announcements",
    supportsFileUpload: false,
    publishMode: "DIRECT_OR_DRAFT",
    description: "Publish official platform-wide announcements visible across zones."
  },
  {
    key: "shared_resources",
    zoneId: "shared",
    zoneName: "Shared Content",
    label: "Common Educational Resources",
    shortLabel: "Common Resources",
    collection: "discoveredStudyResources",
    supportsFileUpload: false,
    publishMode: "REVIEW_WORKFLOW",
    description: "Submit cross-zone agricultural publications & reference links (review queue)."
  }
];

export const VALID_PERMISSION_CATEGORY_KEYS = CONTENT_PERMISSION_CATEGORIES.map((c) => c.key);

export const PERMISSION_CATEGORY_MAP = Object.fromEntries(
  CONTENT_PERMISSION_CATEGORIES.map((c) => [c.key, c])
);

export const PERMISSION_PRESETS = [
  {
    id: "student_contributor",
    label: "Student Zone Contributor",
    categories: [
      "student_notes_pdf",
      "student_videos",
      "student_mcq",
      "student_mock_tests",
      "student_pyq",
      "student_syllabus",
      "student_resources",
      "student_notices"
    ],
    actions: { canCreate: true, canEditOwn: true, canDeleteOwn: false, canUploadFiles: true }
  },
  {
    id: "farmer_advisor_editor",
    label: "Farmer Zone Advisory Editor",
    categories: ["farmer_crop_guides", "farmer_resources", "farmer_notices"],
    actions: { canCreate: true, canEditOwn: true, canDeleteOwn: false, canUploadFiles: false }
  },
  {
    id: "women_farmer_editor",
    label: "Women Farmer Content Manager",
    categories: ["women_training_resources", "women_videos", "women_stories"],
    actions: { canCreate: true, canEditOwn: true, canDeleteOwn: false, canUploadFiles: true }
  },
  {
    id: "skill_enterprise_editor",
    label: "Skill & Enterprise Manager",
    categories: ["skill_programs", "skill_career_resources", "agri_entrepreneurship_resources"],
    actions: { canCreate: true, canEditOwn: true, canDeleteOwn: false, canUploadFiles: true }
  }
];

export function normalizeGmailAddress(rawEmail) {
  return String(rawEmail || "").trim().toLowerCase();
}

export function isValidGmailOrEmail(rawEmail, { gmailOnly = true } = {}) {
  const clean = normalizeGmailAddress(rawEmail);
  if (!clean || clean.length < 6 || clean.length > 120) return false;
  if (/\s/.test(clean) || clean.includes("/")) return false;
  if (gmailOnly) {
    return /^[a-z0-9._%+\-]+@(gmail\.com|googlemail\.com)$/.test(clean);
  }
  return /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(clean);
}

export function buildEmptyCategoryMap() {
  const map = {};
  VALID_PERMISSION_CATEGORY_KEYS.forEach((k) => {
    map[k] = false;
  });
  return map;
}

export function normalizeCategoryPermissionMap(raw) {
  const map = buildEmptyCategoryMap();
  if (!raw || typeof raw !== "object") return map;
  VALID_PERMISSION_CATEGORY_KEYS.forEach((k) => {
    map[k] = raw[k] === true;
  });
  return map;
}

export function normalizeActionPermissionMap(raw) {
  const src = raw && typeof raw === "object" ? raw : DEFAULT_CONTENT_ACTIONS;
  return {
    canCreate: src.canCreate !== false,
    canEditOwn: src.canEditOwn !== false,
    canDeleteOwn: src.canDeleteOwn === true,
    canUploadFiles: src.canUploadFiles !== false
  };
}

export function getEnabledCategoryKeys(permissionDoc) {
  if (!permissionDoc || permissionDoc.status !== CONTENT_MANAGER_STATUSES.ACTIVE) return [];
  const cats = permissionDoc.categories || {};
  return VALID_PERMISSION_CATEGORY_KEYS.filter((k) => cats[k] === true);
}

export function hasActiveContentManagerAccess(state) {
  if (!state?.user) return false;
  if (state.isSuperAdmin) return true;
  const cm = state.contentManagerProfile;
  if (!cm || cm.status !== CONTENT_MANAGER_STATUSES.ACTIVE) return false;
  return getEnabledCategoryKeys(cm).length > 0;
}

export function canManageContentCategory(state, categoryKey, actionKey = "canCreate") {
  if (!state?.user) return false;
  if (state.isSuperAdmin) return true;
  if (!PERMISSION_CATEGORY_MAP[categoryKey]) return false;
  const cm = state.contentManagerProfile;
  if (!cm || cm.status !== CONTENT_MANAGER_STATUSES.ACTIVE) return false;
  if (cm.categories?.[categoryKey] !== true) return false;
  if (actionKey && cm.actions?.[actionKey] !== true) return false;
  return true;
}

export function getAllowedCategoriesForState(state) {
  if (!state?.user) return [];
  if (state.isSuperAdmin) return [...CONTENT_PERMISSION_CATEGORIES];
  const cm = state.contentManagerProfile;
  if (!cm || cm.status !== CONTENT_MANAGER_STATUSES.ACTIVE) return [];
  return CONTENT_PERMISSION_CATEGORIES.filter((c) => cm.categories?.[c.key] === true);
}

export function canUserUploadFilesInStudio(state) {
  if (!state?.user) return false;
  if (state.isSuperAdmin) return true;
  const cm = state.contentManagerProfile;
  return Boolean(cm && cm.status === CONTENT_MANAGER_STATUSES.ACTIVE && cm.actions?.canUploadFiles === true);
}

export function getCategoryMeta(categoryKey) {
  return PERMISSION_CATEGORY_MAP[categoryKey] || null;
}

export function getStatusBadgeMeta(status) {
  const s = String(status || "REVOKED").toUpperCase();
  if (s === "ACTIVE") {
    return {
      code: "ACTIVE",
      label: "Active",
      badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300"
    };
  }
  if (s === "DISABLED") {
    return {
      code: "DISABLED",
      label: "Temporarily Disabled",
      badgeClass: "bg-amber-100 text-amber-900 border-amber-300"
    };
  }
  return {
    code: "REVOKED",
    label: "Revoked",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300"
  };
}
