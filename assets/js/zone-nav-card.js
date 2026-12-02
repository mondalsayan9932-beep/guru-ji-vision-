// ============================================================================
// GURU JI VISION — SHARED MODERN FEATURE NAVIGATION CARD COMPONENT
// ============================================================================
// Unified, responsive, accessible Feature Navigation Card system shared across:
//   1. Student Zone       (zone: "student")
//   2. Farmer Zone        (zone: "farmer")
//   3. Women Farmer Zone  (zone: "women")
//   4. Skill Zone         (zone: "skill")
//   5. Common Services    (zone: "common")
//
// Strictly UI-only: preserves every existing route, data-* attribute, handler,
// and destination without modifying application logic or the Home Dashboard.
// Uses clean Lucide-style inline SVGs (zero external CDN dependency).
// ============================================================================

import { escapeHtml } from "./calculators.js";

const SVG_BASE = `fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"`;

export const LUCIDE_ICONS = Object.freeze({
  // Academic & Student
  graduationCap: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>`,
  bookOpen: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>`,
  playCircle: `<svg class="w-5 h-5" ${SVG_BASE}><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
  clipboardCheck: `<svg class="w-5 h-5" ${SVG_BASE}><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>`,
  fileClock: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><circle cx="8" cy="16" r="6"/><path d="M9.5 17.5 8 16.25V14"/></svg>`,
  scrollText: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/></svg>`,
  library: `<svg class="w-5 h-5" ${SVG_BASE}><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>`,
  compass: `<svg class="w-5 h-5" ${SVG_BASE}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  briefcase: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`,
  calculator: `<svg class="w-5 h-5" ${SVG_BASE}><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>`,
  award: `<svg class="w-5 h-5" ${SVG_BASE}><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></svg>`,
  slidersHorizontal: `<svg class="w-5 h-5" ${SVG_BASE}><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>`,

  // Farmer & Agriculture
  trendingUp: `<svg class="w-5 h-5" ${SVG_BASE}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
  cloudSun: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/></svg>`,
  mapPin: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`,
  sprout: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
  userCheck: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>`,
  landmark: `<svg class="w-5 h-5" ${SVG_BASE}><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`,
  shieldCheck: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,

  // Women Farmer, Empowerment, Sectors & Rights
  users: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  heartHandshake: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"/><path d="m18 15-2-2"/><path d="m15 18-2-2"/></svg>`,
  coins: `<svg class="w-5 h-5" ${SVG_BASE}><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>`,
  flower2: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12"/><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"/><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"/></svg>`,
  milk: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M8 2h8"/><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"/><path d="M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/></svg>`,
  fish: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/></svg>`,
  scale: `<svg class="w-5 h-5" ${SVG_BASE}><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`,
  phoneCall: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/><path d="M14.05 2a9 9 0 0 1 8 7.94"/><path d="M14.05 6A5 5 0 0 1 18 10"/></svg>`,
  layoutGrid: `<svg class="w-5 h-5" ${SVG_BASE}><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg>`,

  // Skill, Common Services & Actions
  layers: `<svg class="w-5 h-5" ${SVG_BASE}><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`,
  checkCircle2: `<svg class="w-5 h-5" ${SVG_BASE}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
  video: `<svg class="w-5 h-5" ${SVG_BASE}><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>`,
  messageSquare: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  sparkles: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>`,
  store: `<svg class="w-5 h-5" ${SVG_BASE}><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></svg>`,
  lightbulb: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  fileSpreadsheet: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/></svg>`,
  rocket: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  building2: `<svg class="w-5 h-5" ${SVG_BASE}><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`,
  arrowUpRight: `<svg class="w-3.5 h-3.5 shrink-0" ${SVG_BASE}><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>`,
  chevronRight: `<svg class="w-4 h-4 shrink-0" ${SVG_BASE}><path d="m9 18 6-6-6-6"/></svg>`
});

function resolveIconSvg(icon) {
  if (!icon) return LUCIDE_ICONS.layers;
  if (typeof icon === "string" && LUCIDE_ICONS[icon]) return LUCIDE_ICONS[icon];
  return icon;
}

function serializeAttrs(attrs = {}) {
  return Object.entries(attrs || {})
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([key, value]) => ` ${key}="${escapeHtml(String(value))}"`)
    .join("");
}

/**
 * Shared Modern Feature Navigation Card Component.
 *
 * Variants:
 * - "default"       : Modern bento feature card (2-col mobile, 3-4 col desktop)
 * - "featured-wide" : Highlighted wide card (e.g., Nearby Services & SHG Search)
 * - "kpi"           : Compact KPI stat card with big metric & clickable shortcut
 * - "tab-card"      : Selectable workspace section menu card (supports active state)
 */
export function renderFeatureNavCard({
  zone = "common",
  accent = "emerald",
  variant = "default",
  route = "",
  title = "",
  subtitle = "",
  badge = "",
  badgeClass = "",
  metric = null,
  icon = "layers",
  featured = false,
  active = false,
  tag = "button",
  attrs = {},
  extraClass = ""
} = {}) {
  const isButton = tag !== "div";
  const iconSvg = resolveIconSvg(icon);
  const routeAttr = route ? ` data-nav="${escapeHtml(route)}"` : "";
  const extraAttrs = serializeAttrs(attrs);

  const variantClass =
    variant === "kpi"
      ? "fnc-card--kpi"
      : variant === "featured-wide"
        ? "fnc-card--wide"
        : variant === "tab-card"
          ? "fnc-card--tab"
          : "fnc-card--default";

  const stateClasses = [
    "fnc-card",
    variantClass,
    featured ? "is-featured" : "",
    active ? "is-active" : "",
    isButton ? "is-interactive" : "is-static",
    extraClass
  ]
    .filter(Boolean)
    .join(" ");

  const openTag = isButton
    ? `<button type="button"${routeAttr}${extraAttrs} data-feature-card="1" data-zone-theme="${escapeHtml(zone)}" data-card-accent="${escapeHtml(accent)}" class="${stateClasses}">`
    : `<div${extraAttrs} data-feature-card="1" data-zone-theme="${escapeHtml(zone)}" data-card-accent="${escapeHtml(accent)}" class="${stateClasses}">`;
  const closeTag = isButton ? "</button>" : "</div>";

  // Compact KPI navigation card (e.g., Women Farmer KPI strip)
  if (variant === "kpi") {
    return `
      ${openTag}
        <div class="fnc-top-row">
          <span class="fnc-icon ${featured ? "is-featured" : ""}">${iconSvg}</span>
          <span class="fnc-metric">${escapeHtml(String(metric ?? ""))}</span>
        </div>
        <div class="fnc-body">
          <div class="fnc-title fnc-title--kpi">${escapeHtml(title)}</div>
          ${subtitle ? `<div class="fnc-kpi-sub">${escapeHtml(subtitle)}</div>` : ""}
        </div>
      ${closeTag}
    `;
  }

  // Wide featured spotlight card (e.g., Nearby Services & SHG Search quick-entry)
  if (variant === "featured-wide") {
    return `
      ${openTag}
        <div class="fnc-wide-inner">
          <span class="fnc-icon ${featured ? "is-featured" : ""}">${iconSvg}</span>
          <div class="fnc-body">
            ${badge ? `<span class="fnc-badge ${badgeClass}">${escapeHtml(badge)}</span>` : ""}
            <h4 class="fnc-title">${escapeHtml(title)}</h4>
            ${subtitle ? `<p class="fnc-desc">${escapeHtml(subtitle)}</p>` : ""}
          </div>
          ${isButton ? `<span class="fnc-arrow" aria-hidden="true">${LUCIDE_ICONS.arrowUpRight}</span>` : ""}
        </div>
      ${closeTag}
    `;
  }

  // Selectable Workspace Tab Card (e.g., Skill Zone 4 main section menu cards)
  if (variant === "tab-card") {
    return `
      ${openTag}
        <div class="fnc-top-row">
          <span class="fnc-icon ${featured || active ? "is-featured" : ""}">${iconSvg}</span>
          <div class="fnc-top-meta">
            ${badge ? `<span class="fnc-badge ${badgeClass}">${escapeHtml(badge)}</span>` : ""}
            ${isButton ? `<span class="fnc-arrow" aria-hidden="true">${LUCIDE_ICONS.arrowUpRight}</span>` : ""}
          </div>
        </div>
        <div class="fnc-body">
          <div class="fnc-title">${escapeHtml(title)}</div>
          ${subtitle ? `<p class="fnc-desc">${escapeHtml(subtitle)}</p>` : ""}
        </div>
      ${closeTag}
    `;
  }

  // Default Modern Feature Navigation Card (bento vertical layout — shines on 2-col mobile & 3-4 col desktop)
  return `
    ${openTag}
      <div class="fnc-top-row">
        <span class="fnc-icon ${featured ? "is-featured" : ""}">${iconSvg}</span>
        ${isButton ? `<span class="fnc-arrow" aria-hidden="true">${LUCIDE_ICONS.arrowUpRight}</span>` : ""}
      </div>
      <div class="fnc-body">
        ${badge ? `<span class="fnc-badge ${badgeClass}">${escapeHtml(badge)}</span>` : ""}
        <div class="fnc-title">${escapeHtml(title)}</div>
        ${subtitle ? `<p class="fnc-desc">${escapeHtml(subtitle)}</p>` : ""}
      </div>
    ${closeTag}
  `;
}

/**
 * Shared Responsive Feature Card Grid wrapper.
 * Supports balanced 2-col mobile layouts and multi-column tablet/desktop layouts.
 */
export function renderFeatureNavGrid(items = [], {
  zone = "common",
  columnsClass = "grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5",
  attrs = {}
} = {}) {
  const extraAttrs = serializeAttrs(attrs);
  return `
    <div data-feature-card-grid="${escapeHtml(zone)}"${extraAttrs} class="grid ${columnsClass}">
      ${items.map((item) => renderFeatureNavCard({ zone, ...item })).join("")}
    </div>
  `;
}
