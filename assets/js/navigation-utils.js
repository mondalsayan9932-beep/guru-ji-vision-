// ============================================================================
// GURU JI VISION — SHARED GLOBAL NAVIGATION, DEEP-LINK & ISOLATED HEADER UTILS
// ============================================================================
// Single source of truth for:
// 1. Canonical route + section hash parsing & building (#route or #route/section)
// 2. Zone-to-parent resolution for direct deep links and refresh recovery
// 3. Duplicate-free browser history & in-app Back stack coordination
// 4. Consistent compact isolated feature header across all 5 zones
// ============================================================================

import { escapeHtml } from "./calculators.js";
import { normalizeCommonZoneId, COMMON_ZONE_CONFIG } from "./common-zone-utils.js";

export const PRIMARY_ZONE_ROUTE_SET = new Set([
  "women-farmer",
  "student-zone",
  "farmer-zone",
  "skill-zone",
  "agri-entrepreneurship"
]);

export const ZONE_LABEL_MAP = {
  "women-farmer": { en: "Women Farmer Zone", bn: "নারী কৃষক জোন" },
  "student-zone": { en: "Student Zone", bn: "শিক্ষার্থী জোন" },
  "farmer-zone": { en: "Farmer Zone", bn: "কৃষক জোন" },
  "skill-zone": { en: "Skill Zone", bn: "স্কিল জোন" },
  "agri-entrepreneurship": { en: "Agri-Entrepreneurship Zone", bn: "কৃষি উদ্যোক্তা জোন" }
};

export const VALID_WF_SECTIONS = new Set([
  "dashboard",
  "schemes",
  "helpline",
  "discussion",
  "nearby",
  "shg",
  "training",
  "enterprise",
  "stories",
  "expert"
]);

export const VALID_STUDENT_SECTIONS = new Set([
  "materials",
  "videos",
  "quiz",
  "pyq",
  "syllabus",
  "resources",
  "dashboard"
]);

export const VALID_FARMER_ZONE_SECTIONS = new Set(["overview", "nearby"]);

export const VALID_FARMER_FINANCE_SECTIONS = new Set(["schemes", "helplines"]);

export const VALID_SKILL_SECTIONS = new Set([
  "dashboard",
  "programs",
  "careers",
  "my-learning",
  "connected"
]);

export const VALID_AE_SECTIONS = new Set([
  "dashboard",
  "ideas",
  "planning",
  "funding",
  "schemes",
  "training",
  "market",
  "stories",
  "experts"
]);

const DEFAULT_PARENT_ZONE_BY_ROUTE = {
  student: "student-zone",
  "student-calculator": "student-zone",
  "career-guidance": "student-zone",
  market: "farmer-zone",
  weather: "farmer-zone",
  farmer: "farmer-zone",
  "farmer-advisor": "farmer-zone",
  "farmer-finance": "farmer-zone",
  tools: "farmer-zone"
};

export function normalizeSectionForRoute(route, rawSection) {
  const sec = String(rawSection || "").trim().toLowerCase();
  switch (route) {
    case "women-farmer": {
      if (!sec || sec === "dashboard") return "dashboard";
      if (sec === "videos" || sec === "learning") return "training";
      if (sec === "rights") return "helpline";
      return VALID_WF_SECTIONS.has(sec) ? sec : "dashboard";
    }
    case "farmer-zone": {
      return sec === "nearby" ? "nearby" : "overview";
    }
    case "skill-zone": {
      if (!sec || sec === "dashboard") return "dashboard";
      return VALID_SKILL_SECTIONS.has(sec) ? sec : "dashboard";
    }
    case "agri-entrepreneurship": {
      if (!sec || sec === "dashboard") return "dashboard";
      return VALID_AE_SECTIONS.has(sec) ? sec : "dashboard";
    }
    case "student": {
      if (!sec) return "materials";
      if (sec === "saved") return "dashboard";
      return VALID_STUDENT_SECTIONS.has(sec) ? sec : "materials";
    }
    case "farmer-finance": {
      return (sec === "helplines" || sec === "rights") ? "helplines" : "schemes";
    }
    case "money":
    case "meeting":
    case "community": {
      return normalizeCommonZoneId(sec) || "";
    }
    default:
      return "";
  }
}

export function isZoneHomeState(route, section = "") {
  if (route === "student-zone") return true;
  if (route === "women-farmer") return normalizeSectionForRoute(route, section) === "dashboard";
  if (route === "farmer-zone") return normalizeSectionForRoute(route, section) === "overview";
  if (route === "skill-zone") return normalizeSectionForRoute(route, section) === "dashboard";
  if (route === "agri-entrepreneurship") return normalizeSectionForRoute(route, section) === "dashboard";
  return false;
}

export function parseLocationHash(rawHash, validRoutes) {
  const cleaned = String(rawHash || "").replace(/^#\/?/, "").trim();
  if (!cleaned) {
    return { route: "home", section: "", sub: "" };
  }
  const parts = cleaned.split("/").map((p) => decodeURIComponent(p.trim())).filter(Boolean);
  const rawRoute = parts[0] || "home";
  const route = validRoutes && !validRoutes.has(rawRoute) ? "home" : rawRoute;
  if (route === "home") {
    return { route: "home", section: "", sub: "" };
  }
  const section = normalizeSectionForRoute(route, parts[1] || "");
  const sub = (route === "community" && parts[2] === "careers") ? "careers" : "";
  return { route, section, sub };
}

export function buildRouteHash(route, section = "", sub = "") {
  if (!route || route === "home") return "";
  const normSection = normalizeSectionForRoute(route, section);
  if (route === "women-farmer" || route === "skill-zone" || route === "agri-entrepreneurship") {
    return normSection && normSection !== "dashboard" ? `#${route}/${normSection}` : `#${route}`;
  }
  if (route === "farmer-zone") {
    return normSection === "nearby" ? `#farmer-zone/nearby` : `#farmer-zone`;
  }
  if (route === "student") {
    return `#student/${normSection || "materials"}`;
  }
  if (route === "farmer-finance") {
    return `#farmer-finance/${normSection || "schemes"}`;
  }
  if (route === "money" || route === "meeting") {
    return normSection ? `#${route}/${normSection}` : `#${route}`;
  }
  if (route === "community") {
    if (normSection && sub === "careers") return `#community/${normSection}/careers`;
    return normSection ? `#community/${normSection}` : `#community`;
  }
  return `#${route}`;
}

export function resolveParentZoneRoute(route, lastZone = "", activeCommonZone = "") {
  if (PRIMARY_ZONE_ROUTE_SET.has(route)) {
    return route;
  }
  if (route === "money" || route === "meeting" || route === "community") {
    const zId = normalizeCommonZoneId(activeCommonZone || lastZone);
    if (zId && COMMON_ZONE_CONFIG[zId]?.route) {
      return COMMON_ZONE_CONFIG[zId].route;
    }
  }
  if (lastZone && PRIMARY_ZONE_ROUTE_SET.has(lastZone)) {
    return lastZone;
  }
  return DEFAULT_PARENT_ZONE_BY_ROUTE[route] || "";
}

export function getZoneBackLabel(zoneRoute, isBn = false) {
  const meta = ZONE_LABEL_MAP[zoneRoute];
  if (!meta) return isBn ? "হোমে ফিরুন" : "Back to Home";
  return isBn ? `${meta.bn}-এ ফিরুন` : `Back to ${meta.en}`;
}

/**
 * Shared compact isolated feature header used across all in-zone feature pages
 * (Women Farmer Zone sections, Farmer Zone Nearby Services, Skill Zone sections,
 * Agri-Entrepreneurship Zone sections).
 *
 * The Back button triggers `data-nav-back="<zoneRoute>"`, which executes the
 * unified history-aware `navigateBack(zoneRoute)` handler so in-app Back and
 * browser/device Back behave 100% identically without duplicate history entries.
 */
export function renderIsolatedSectionHeader({
  zoneRoute,
  sectionKey,
  sectionBadge = "",
  title = "",
  subtitle = "",
  isBn = false,
  rightActionsHtml = "",
  extraClass = ""
}) {
  const backLabel = getZoneBackLabel(zoneRoute, isBn);
  const backIcon = `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`;
  return `
    <div
      data-isolated-section-header="${escapeHtml(zoneRoute)}:${escapeHtml(sectionKey)}"
      class="rounded-3xl border border-[#CDE0D3] bg-white p-4 sm:p-5 shadow-sm space-y-3 ${extraClass}"
    >
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          data-nav-back="${escapeHtml(zoneRoute)}"
          class="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs sm:text-sm font-extrabold transition-colors"
        >
          ${backIcon}
          <span>${escapeHtml(backLabel)}</span>
        </button>
        ${rightActionsHtml ? `<div class="flex flex-wrap items-center gap-2">${rightActionsHtml}</div>` : ""}
      </div>
      <div class="space-y-0.5">
        ${sectionBadge ? `<div class="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#15803D]">${sectionBadge}</div>` : ""}
        <h2 class="font-display text-xl sm:text-2xl font-bold text-[#14532D] leading-tight">
          ${escapeHtml(title)}
        </h2>
        ${subtitle ? `<p class="text-xs sm:text-sm text-[#496052]">${escapeHtml(subtitle)}</p>` : ""}
      </div>
    </div>
  `;
}
