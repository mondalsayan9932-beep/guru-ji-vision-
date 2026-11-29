// ============================================================================
// GURU JI VISION — WOMEN FARMER ZONE & DISCUSSION BOARD UI (PHASE 6)
// ============================================================================
// Module: Women Farmer Zone | নারী কৃষক সহায়তা কেন্দ্র
// - Bilingual UI switcher (English & simple Bengali)
// - International Year of the Woman Farmer (2026) recognition banner (UN / FAO)
// - All 15 Women Farmer Zone dashboard areas
// - Zero-duplication integration with Phase 5 verified schemes database
// - Full Women Farmer Discussion Board with 11 categories, threaded comments,
//   replies, per-user likes, owner edit/delete, moderator controls & reporting
// - Original user-written posts & comments are NEVER modified or auto-translated
// - Strict XSS escaping on every user-supplied field; no personal phone/email shown
// ============================================================================

import { escapeHtml, formatDateShort, safeUrl } from "./calculators.js";
import { getAllStatesList } from "./india-mandi-directory.js";
import { renderSharedCommonModulesSection, renderZoneTopNavBar } from "./ui-public.js";
import {
  SCHEME_CATEGORIES,
  SCHEME_CATEGORY_MAP,
  evaluateSchemeVerification
} from "./govt-schemes-data.js";
import {
  INTERNATIONAL_WOMEN_FARMER_BANNER,
  WOMEN_DISCUSSION_CATEGORIES,
  WOMEN_DISCUSSION_POST_CATEGORIES,
  WOMEN_FARMER_DASHBOARD_AREAS,
  WOMEN_FARMER_RIGHTS_INFO,
  WOMEN_OFFICIAL_HELPLINES,
  buildCommentThreads,
  filterWomenDiscussions,
  getDiscussionCategoryMeta,
  getWomenFarmerSchemes
} from "./women-farmer-data.js";
import {
  mergeWomenLearningResources,
  mergeWomenVideos
} from "./women-learning-data.js";
import {
  renderWomenLearningCentreSubView,
  renderWomenSchemeDetailPanel,
  renderWomenYouTubeLibrarySubView
} from "./women-learning-ui.js";
import {
  renderWomenEnterpriseFinanceSubView,
  renderWomenNearbyServicesSubView,
  renderWomenShgDiscoverySubView
} from "./women-nearby-ui.js";

function resolveLang(state) {
  const wfLang = state.womenFarmer?.lang;
  if (wfLang === "BN" || wfLang === "EN") return wfLang;
  return state.lang === "bn" ? "BN" : "EN";
}

const WF_NAV_ICONS = {
  schemes: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
  videos: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
  learning: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
  nearby: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  shg: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  enterprise: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  dashboard: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg>`,
  discussion: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
  rights: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  chevron: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`
};

function renderBilingualBar(lang) {
  return `
    <div class="inline-flex items-center gap-1 bg-white/15 border border-white/25 p-1 rounded-xl shrink-0" role="group" aria-label="Language Switcher">
      <button type="button" data-wf-lang="BN" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold transition-colors ${
        lang === "BN" ? "bg-white text-[#14532D] shadow-sm" : "text-white hover:bg-white/15"
      }">বাংলা</button>
      <button type="button" data-wf-lang="EN" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold transition-colors ${
        lang === "EN" ? "bg-white text-[#14532D] shadow-sm" : "text-white hover:bg-white/15"
      }">English</button>
    </div>
  `;
}

function renderInternationalBanner(lang) {
  const b = INTERNATIONAL_WOMEN_FARMER_BANNER;
  const bn = lang === "BN";
  const faoUrl = safeUrl(b.officialUrl);
  return `
    <section data-wf-banner="iywf-2026" class="rounded-3xl border border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 via-rose-50/70 to-emerald-50/80 p-4 sm:p-5 space-y-2.5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-100 border border-fuchsia-300 text-fuchsia-950 text-[11px] font-extrabold">
          <span>🌾</span>
          <span>${escapeHtml(bn ? b.badgeBn : b.badgeEn)}</span>
        </span>
        ${faoUrl ? `
          <a href="${escapeHtml(faoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-white border border-fuchsia-200 hover:bg-fuchsia-50 text-fuchsia-900 text-[11px] font-extrabold">
            <span>${escapeHtml(bn ? b.officialLabelBn : b.officialLabelEn)} ↗</span>
          </a>
        ` : ""}
      </div>
      <h3 class="text-sm sm:text-base font-extrabold text-[#14532D]">${escapeHtml(bn ? b.titleBn : b.titleEn)}</h3>
      <p class="text-xs sm:text-sm text-[#1E293B] leading-relaxed">${escapeHtml(bn ? b.bodyBn : b.bodyEn)}</p>
      <p class="text-[11px] text-[#475569] italic">${escapeHtml(bn ? b.noteBn : b.noteEn)}</p>
    </section>
  `;
}

function renderDashboardSubView(state, lang, stats) {
  const bn = lang === "BN";
  const groups = [
    {
      key: "SCHEMES_AND_BENEFITS",
      titleEn: "Government Schemes, Benefits & Credit",
      titleBn: "সরকারি প্রকল্প, সহায়তা ও কৃষি ঋণ"
    },
    {
      key: "FARMING_SECTORS",
      titleEn: "Crop, Horticulture, Dairy & Fisheries Support",
      titleBn: "ফসল, উদ্যানপালন, দুগ্ধ-পশুপালন ও মৎস্য চাষ"
    },
    {
      key: "SKILLS_AND_ENTERPRISE",
      titleEn: "Training, SHG, Women-Led FPO & Agri-Business",
      titleBn: "প্রশিক্ষণ, স্বনির্ভর গোষ্ঠী (SHG), নারী FPO ও কৃষি ব্যবসা"
    },
    {
      key: "RIGHTS_AND_COMMUNITY",
      titleEn: "Women Farmer Rights, Helplines & Success Stories",
      titleBn: "নারী কৃষক অধিকার, সরকারি হেল্পলাইন ও সাফল্যের গল্প"
    }
  ];

  return `
    <div class="space-y-6">
      <!-- Quick KPI Navigation Strip -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button type="button" data-wf-tab="schemes" class="zn-area-card min-h-[104px] group">
          <div class="flex items-center justify-between gap-2">
            <span class="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#CFF3DC] text-[#15803D] flex items-center justify-center">${WF_NAV_ICONS.schemes}</span>
            <span class="text-xl font-extrabold text-[#14532D]">${stats.totalEligibleSchemes}</span>
          </div>
          <div>
            <div class="text-xs font-extrabold text-[#0F172A] group-hover:text-[#14532D]">${bn ? "নারীদের যোগ্য প্রকল্প" : "Women-Eligible Schemes"}</div>
            <div class="text-[10px] text-[#15803D] font-bold mt-0.5">${bn ? `${stats.dedicatedSchemes}টি বিশেষ নারী প্রকল্প` : `${stats.dedicatedSchemes} Women-Dedicated`}</div>
          </div>
        </button>
        <button type="button" data-wf-tab="discussion" class="zn-area-card min-h-[104px] group">
          <div class="flex items-center justify-between gap-2">
            <span class="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#CFF3DC] text-[#15803D] flex items-center justify-center">${WF_NAV_ICONS.discussion}</span>
            <span class="text-xl font-extrabold text-[#14532D]">${stats.discussionCount}</span>
          </div>
          <div>
            <div class="text-xs font-extrabold text-[#0F172A] group-hover:text-[#14532D]">${bn ? "আলোচনা ও প্রশ্নোত্তর" : "Discussion Posts"}</div>
            <div class="text-[10px] text-[#15803D] font-bold mt-0.5">${bn ? "১১টি কৃষি বিষয়" : "11 Farming Topics"}</div>
          </div>
        </button>
        <button type="button" data-wf-tab="rights" class="zn-area-card min-h-[104px] group">
          <div class="flex items-center justify-between gap-2">
            <span class="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#CFF3DC] text-[#15803D] flex items-center justify-center">${WF_NAV_ICONS.rights}</span>
            <span class="text-xl font-extrabold text-[#14532D]">${WOMEN_OFFICIAL_HELPLINES.length}</span>
          </div>
          <div>
            <div class="text-xs font-extrabold text-[#0F172A] group-hover:text-[#14532D]">${bn ? "সরকারি হেল্পলাইন" : "Official Helplines"}</div>
            <div class="text-[10px] text-[#15803D] font-bold mt-0.5">1800-180-1551 • 181 • 15100</div>
          </div>
        </button>
        <div class="zn-area-card min-h-[104px]">
          <div class="flex items-center justify-between gap-2">
            <span class="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#CFF3DC] text-[#15803D] flex items-center justify-center">${WF_NAV_ICONS.dashboard}</span>
            <span class="text-xl font-extrabold text-[#14532D]">${WOMEN_FARMER_DASHBOARD_AREAS.length}</span>
          </div>
          <div>
            <div class="text-xs font-extrabold text-[#0F172A]">${bn ? "সাহায্য বিভাগ" : "Support Areas"}</div>
            <div class="text-[10px] text-[#15803D] font-bold mt-0.5">${bn ? "বাংলা ও English" : "Bilingual EN & BN"}</div>
          </div>
        </div>
      </div>

      <!-- Direct Quick Access inside Women Farmer Zone: Nearby Services (6 Shop Categories) & SHG Search -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <button type="button" data-wf-tab="nearby" data-wf-quick-entry="nearby" class="zn-nav-card group border-emerald-200/90 bg-gradient-to-br from-[#F4FCF7] via-white to-[#ECFDF5]/60">
          <div class="flex items-start gap-3.5 min-w-0">
            <span class="zn-card-icon is-featured">${WF_NAV_ICONS.nearby}</span>
            <div class="min-w-0 space-y-1">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold uppercase tracking-wider">
                ${bn ? "৬টি দোকান বিভাগ • India Post + OpenStreetMap" : "6 Shop Categories • India Post + OpenStreetMap"}
              </span>
              <h4 class="text-sm sm:text-base font-extrabold text-[#14532D] leading-snug">${bn ? "নিকটবর্তী পরিষেবা (Nearby Services)" : "Nearby Services — PIN Code Shop Finder"}</h4>
              <p class="text-xs text-[#475569] leading-relaxed line-clamp-2">
                ${bn
                  ? "ওষুধের দোকান, সারের দোকান, বীজের দোকান, কীটনাশকের দোকান, মুদিখানা দোকান এবং কৃষি যন্ত্রপাতির দোকান খুঁজুন — পিন কোড ও OpenStreetMap ম্যাপসহ।"
                  : "Medical Store, Fertilizer Shop, Seed Shop, Pesticide Shop, Grocery Shop & Agricultural Equipment Shop with 6-digit PIN lookup & Leaflet OpenStreetMap."}
              </p>
            </div>
          </div>
          <span class="zn-card-arrow" aria-hidden="true">${WF_NAV_ICONS.chevron}</span>
        </button>

        <button type="button" data-wf-tab="shg" data-wf-quick-entry="shg" class="zn-nav-card group border-emerald-200/90 bg-gradient-to-br from-[#F4FCF7] via-white to-[#ECFDF5]/60">
          <div class="flex items-start gap-3.5 min-w-0">
            <span class="zn-card-icon is-featured">${WF_NAV_ICONS.shg}</span>
            <div class="min-w-0 space-y-1">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold uppercase tracking-wider">
                ${bn ? "স্বতন্ত্র বিভাগ • স্বনির্ভর গোষ্ঠী (SHG)" : "Dedicated Sub-Section • Women SHGs"}
              </span>
              <h4 class="text-sm sm:text-base font-extrabold text-[#14532D] leading-snug">${bn ? "SHG অনুসন্ধান (SHG Search)" : "SHG Search — Women Self Help Groups"}</h4>
              <p class="text-xs text-[#475569] leading-relaxed line-clamp-2">
                ${bn
                  ? "পিন কোড, গ্রাম, গ্রাম পঞ্চায়েত, ব্লক ও জেলা অনুযায়ী অ্যাডমিন-যাচাইকৃত নারী স্বনির্ভর গোষ্ঠী (SHG) ও তাদের পণ্য/কার্যক্রম খুঁজুন।"
                  : "Search Admin-verified Women Self Help Groups by PIN Code, Village, Gram Panchayat, Block & District with List and OpenStreetMap Map views."}
              </p>
            </div>
          </div>
          <span class="zn-card-arrow" aria-hidden="true">${WF_NAV_ICONS.chevron}</span>
        </button>
      </div>

      <!-- All 15 Women Farmer Zone Areas Organized Cleanly -->
      ${groups.map((grp) => {
        const items = WOMEN_FARMER_DASHBOARD_AREAS.filter((a) => a.group === grp.key);
        const grpIcon = grp.key === "SCHEMES_AND_BENEFITS"
          ? WF_NAV_ICONS.schemes
          : grp.key === "FARMING_SECTORS"
            ? WF_NAV_ICONS.learning
            : grp.key === "SKILLS_AND_ENTERPRISE"
              ? WF_NAV_ICONS.enterprise
              : WF_NAV_ICONS.rights;
        return `
          <section class="space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-[#14532D] px-1">${escapeHtml(bn ? grp.titleBn : grp.titleEn)}</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              ${items.map((item) => `
                <button
                  type="button"
                  data-wf-area-id="${escapeHtml(item.id)}"
                  data-wf-area-action="${escapeHtml(item.actionType)}"
                  data-wf-area-value="${escapeHtml(item.actionValue)}"
                  class="zn-area-card group"
                >
                  <div class="space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold">
                        ${grpIcon}
                        <span>${escapeHtml(bn ? item.badgeBn : item.badgeEn)}</span>
                      </span>
                      <span class="zn-card-arrow" aria-hidden="true">${WF_NAV_ICONS.chevron}</span>
                    </div>
                    <h4 class="text-sm sm:text-[15px] font-extrabold text-[#0F172A] group-hover:text-[#14532D] leading-snug transition-colors">${escapeHtml(bn ? item.bn : item.en)}</h4>
                    <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(bn ? item.descBn : item.descEn)}</p>
                  </div>
                </button>
              `).join("")}
            </div>
          </section>
        `;
      }).join("")}
    </div>
  `;
}

function renderSchemesSubView(state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const mode = wf.schemeMode || "WB_PRIORITY";
  const stateFilter = wf.schemeState || "ALL";
  const catFilter = wf.schemeCategory || "ALL";
  const search = wf.schemeSearch || "";

  const matched = getWomenFarmerSchemes(state.agricultureSchemes || [], {
    mode,
    stateName: stateFilter,
    category: catFilter,
    search
  });

  const allWomenList = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "ALL" });
  const allCount = allWomenList.length;
  const wbPriorityCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "WB_PRIORITY" }).length;
  const centralCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "CENTRAL_ONLY" }).length;
  const dedicatedCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "WOMEN_DEDICATED" }).length;
  const generalCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "GENERAL_ELIGIBLE" }).length;

  const selectedEntry = wf.selectedSchemeId
    ? allWomenList.find((x) => x.scheme.id === wf.selectedSchemeId)
    : null;

  return `
    <div class="space-y-4">
      <!-- Transparency Notice (Never Falsely Claiming Women-Exclusivity) -->
      <div class="rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-4 space-y-1">
        <div class="text-xs sm:text-sm font-extrabold text-[#14532D]">
          ${bn
            ? "পশ্চিমবঙ্গ ও কেন্দ্রীয় সরকারের যাচাইকৃত কৃষি প্রকল্প (একক ডাটাবেস)"
            : "West Bengal & Central Government Verified Schemes (Single Source of Truth)"}
        </div>
        <p class="text-xs text-[#334155] leading-relaxed">
          ${bn
            ? "এখানে পশ্চিমবঙ্গ সরকার ও কেন্দ্রীয় সরকারের নারী-যোগ্য প্রকল্পগুলো অগ্রাধিকার ভিত্তিতে দেখানো হয়েছে। শুধুমাত্র সরকারি নিয়মে নারী-নির্ধারিত প্রকল্পগুলোকেই 'নারী কৃষক বিশেষ প্রকল্প' এবং সাধারণ প্রকল্পগুলোকে 'সাধারণ কৃষি প্রকল্প • নারী কৃষকরা আবেদনযোগ্য' হিসেবে চিহ্নিত করা হয়েছে।"
            : "Prioritizes West Bengal Government and applicable Central Government schemes for women farmers, SHGs, FPOs, horticulture, dairy, poultry & fisheries. General schemes open to women are accurately labeled — never falsely marked women-exclusive."}
        </p>
      </div>

      ${selectedEntry ? renderWomenSchemeDetailPanel(selectedEntry.scheme, selectedEntry.classification, lang) : ""}

      <!-- Mode Pills -->
      <div class="flex flex-wrap gap-2">
        <button type="button" data-wf-scheme-mode="WB_PRIORITY" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
          mode === "WB_PRIORITY" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
        }">${bn ? `পশ্চিমবঙ্গ + কেন্দ্রীয় অগ্রাধিকার (${wbPriorityCount})` : `West Bengal + Central Priority (${wbPriorityCount})`}</button>
        <button type="button" data-wf-scheme-mode="WOMEN_DEDICATED" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
          mode === "WOMEN_DEDICATED" ? "bg-fuchsia-800 text-white shadow-sm" : "bg-white border border-fuchsia-200 text-fuchsia-900 hover:bg-fuchsia-50"
        }">${bn ? `শুধু নারী-বিশেষ প্রকল্প (${dedicatedCount})` : `Women-Dedicated (${dedicatedCount})`}</button>
        <button type="button" data-wf-scheme-mode="CENTRAL_ONLY" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
          mode === "CENTRAL_ONLY" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
        }">${bn ? `কেন্দ্রীয় সরকার (${centralCount})` : `Central Govt (${centralCount})`}</button>
        <button type="button" data-wf-scheme-mode="GENERAL_ELIGIBLE" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
          mode === "GENERAL_ELIGIBLE" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
        }">${bn ? `সাধারণ প্রকল্পে নারী যোগ্য (${generalCount})` : `General Eligible (${generalCount})`}</button>
        <button type="button" data-wf-scheme-mode="ALL" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
          mode === "ALL" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
        }">${bn ? `সকল রাজ্য (${allCount})` : `All States (${allCount})`}</button>
      </div>

      <!-- Search, State & Category Filters -->
      <div class="gv-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label class="block">
          <span class="text-[11px] font-bold text-[#496052]">${bn ? "প্রকল্প খুঁজুন (বাংলা বা English)" : "Search Schemes"}</span>
          <input id="wfSchemeSearch" type="search" value="${escapeHtml(search)}" placeholder="${bn ? "যেমন: MKSP, ড্রোন, PM-KISAN, মাছ..." : "e.g., MKSP, Drone, PM-KISAN, Dairy..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
        </label>
        <label class="block">
          <span class="text-[11px] font-bold text-[#496052]">${bn ? "রাজ্য / কেন্দ্রশাসিত অঞ্চল (৩৬)" : "State / UT Filter (All 36)"}</span>
          <select id="wfSchemeState" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
            <option value="ALL">${bn ? "সারা ভারত + সব রাজ্য" : "All India + All States"}</option>
            ${getAllStatesList().map((st) => {
              const stName = typeof st === "string" ? st : (st?.name || "");
              return `<option value="${escapeHtml(stName)}" ${stateFilter === stName ? "selected" : ""}>${escapeHtml(stName)}</option>`;
            }).join("")}
          </select>
        </label>
        <label class="block">
          <span class="text-[11px] font-bold text-[#496052]">${bn ? "কৃষি বিভাগ" : "Scheme Category"}</span>
          <select id="wfSchemeCategory" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
            <option value="ALL">${bn ? "সব বিভাগ" : "All Categories"}</option>
            ${SCHEME_CATEGORIES.map((c) => `
              <option value="${escapeHtml(c.key)}" ${catFilter === c.key ? "selected" : ""}>${escapeHtml(bn ? c.bn : c.en)}</option>
            `).join("")}
          </select>
        </label>
      </div>

      <!-- Matched Schemes List -->
      ${matched.length === 0 ? `
        <div class="gv-card p-8 text-center space-y-2">
          <p class="text-sm font-bold text-[#14532D]">${bn ? "এই ফিল্টারে কোনো প্রকল্প পাওয়া যায়নি।" : "No schemes match the selected filter."}</p>
          <button type="button" data-wf-reset-scheme-filters="1" class="px-4 py-2 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
            ${bn ? "সব ফিল্টার রিসেট করুন" : "Reset Scheme Filters"}
          </button>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${matched.map(({ scheme, classification }) => {
            const verif = evaluateSchemeVerification(scheme);
            const catMeta = SCHEME_CATEGORY_MAP[scheme.category] || { en: scheme.category || "Agriculture", bn: scheme.category || "কৃষি" };
            const portalUrl = safeUrl(scheme.officialPortalUrl || scheme.officialSourceUrl);
            const titleText = bn && scheme.nameBn ? scheme.nameBn : scheme.name;
            const subTitle = bn && scheme.nameBn ? scheme.name : (scheme.nameBn || "");
            const summaryText = bn
              ? (scheme.purposeBn || scheme.summaryBn || scheme.purpose || scheme.summary || scheme.benefitsBn || "")
              : (scheme.purpose || scheme.summary || scheme.benefits || "");
            const deptText = bn ? (scheme.departmentBn || scheme.department || "") : (scheme.department || "");
            const womenNote = bn
              ? (scheme.eligibility?.womenFarmersBn || scheme.eligibility?.womenFarmers || "")
              : (scheme.eligibility?.womenFarmers || "");
            const rawDocs = (bn && Array.isArray(scheme.requiredDocumentsBn) && scheme.requiredDocumentsBn.length)
              ? scheme.requiredDocumentsBn
              : (Array.isArray(scheme.requiredDocuments) ? scheme.requiredDocuments : []);
            const docs = rawDocs
              .map((d) => (typeof d === "string" ? d : (bn ? (d?.bn || d?.en || "") : (d?.en || d?.bn || ""))))
              .filter(Boolean);
            return `
              <article class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div class="space-y-2.5">
                  <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
                    <span class="px-2.5 py-0.5 rounded-full border ${classification.badgeClass}">
                      ${escapeHtml(bn ? classification.badgeBn : classification.badgeEn)}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D]">
                      ${escapeHtml(scheme.applicableState || "All India")}
                    </span>
                    <span class="px-2 py-0.5 rounded-full border ${verif.badgeClass}">
                      ${escapeHtml(bn ? verif.bn : verif.en)}
                    </span>
                  </div>

                  <div>
                    <h4 class="text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(titleText)}</h4>
                    ${subTitle ? `<div class="text-xs font-semibold text-[#1E7E45] mt-0.5">${escapeHtml(subTitle)}</div>` : ""}
                    <div class="text-[11px] text-[#496052] mt-0.5">${escapeHtml(bn ? catMeta.bn : catMeta.en)}${deptText ? ` • ${escapeHtml(deptText)}` : ""}</div>
                  </div>

                  ${summaryText ? `<p class="text-xs sm:text-sm text-[#334155] leading-relaxed">${escapeHtml(summaryText)}</p>` : ""}

                  ${womenNote ? `
                    <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-xs text-[#1E293B]">
                      <strong class="text-[#14532D]">${bn ? "নারী কৃষকদের যোগ্যতা:" : "Women Farmer Eligibility:"}</strong>
                      ${escapeHtml(womenNote)}
                    </div>
                  ` : ""}

                  ${docs.length ? `
                    <div class="text-[11px] text-[#475569]">
                      <strong class="text-[#14532D]">${bn ? "প্রয়োজনীয় নথি:" : "Key Documents:"}</strong>
                      ${escapeHtml(docs.slice(0, 4).join(" • "))}
                    </div>
                  ` : ""}

                  <div class="text-[11px] text-[#496052]">
                    ${bn ? "সর্বশেষ যাচাই:" : "Last Verified:"} <strong>${escapeHtml(scheme.lastVerifiedDate || "—")}</strong>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-50">
                  <button type="button" data-wf-open-scheme-detail="${escapeHtml(scheme.id)}" class="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold transition-colors">
                    ${bn ? "সম্পূর্ণ নিয়ম ও আবেদন পদ্ধতি দেখুন →" : "Full Eligibility & How to Apply →"}
                  </button>
                  ${portalUrl ? `
                    <a href="${escapeHtml(portalUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[42px] inline-flex items-center px-3 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                      ${bn ? "সরকারি পোর্টাল ↗" : "Official Portal ↗"}
                    </a>
                  ` : ""}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    </div>
  `;
}

function renderCommentItem(postId, comment, isReply, state, lang, editingComment) {
  const bn = lang === "BN";
  const isOwner = Boolean(state.user && state.user.uid === comment.authorId);
  const canDelete = Boolean(state.user && (isOwner || state.isAdmin));
  const isEditingThis = Boolean(editingComment && editingComment.postId === postId && editingComment.commentId === comment.id);
  const isHidden = comment.status === "HIDDEN";

  return `
    <div class="${isReply ? "ml-5 sm:ml-8 border-l-2 border-emerald-200 pl-3" : ""} rounded-2xl ${isHidden ? "bg-amber-50/70 border border-amber-200" : "bg-[#F8FAFC] border border-[#E2E8F0]"} p-3 space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
        <div class="flex items-center gap-1.5">
          <span class="font-extrabold text-[#14532D]">${escapeHtml(comment.authorName || "Member")}</span>
          ${isReply ? `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold">${bn ? "উত্তর" : "Reply"}</span>` : ""}
          ${isHidden ? `<span class="px-1.5 py-0.5 rounded bg-amber-200 text-amber-950 text-[10px] font-extrabold">HIDDEN</span>` : ""}
        </div>
        <span class="text-[#64748B]">${escapeHtml(formatDateShort(comment.createdAtMs || comment.updatedAtMs))}</span>
      </div>

      ${isEditingThis ? `
        <form data-wf-edit-comment-form="${escapeHtml(postId)}" data-wf-comment-id="${escapeHtml(comment.id)}" class="space-y-2">
          <textarea name="body" rows="2" required minlength="1" maxlength="1000" class="w-full px-3 py-2 rounded-xl border border-[#15803D] bg-white text-xs sm:text-sm">${escapeHtml(comment.body || "")}</textarea>
          <div class="flex gap-2">
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-extrabold">${bn ? "সংরক্ষণ করুন" : "Save Edit"}</button>
            <button type="button" data-wf-cancel-edit-comment="1" class="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">${bn ? "বাতিল" : "Cancel"}</button>
          </div>
        </form>
      ` : `
        <p class="text-xs sm:text-sm text-[#1E293B] whitespace-pre-line leading-relaxed">${escapeHtml(comment.body || "")}</p>
      `}

      <div class="flex flex-wrap items-center gap-2 text-[11px]">
        ${!isReply && state.user ? `
          <button type="button" data-wf-reply-comment="${escapeHtml(postId)}" data-wf-parent-id="${escapeHtml(comment.id)}" data-wf-parent-author="${escapeHtml(comment.authorName || "Member")}" class="px-2.5 py-1 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] font-bold hover:bg-[#ECFDF5]">
            ↩ ${bn ? "উত্তর দিন" : "Reply"}
          </button>
        ` : ""}
        ${isOwner && !isEditingThis ? `
          <button type="button" data-wf-edit-comment="${escapeHtml(postId)}" data-wf-comment-id="${escapeHtml(comment.id)}" class="px-2.5 py-1 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] font-bold hover:bg-[#ECFDF5]">
            ${bn ? "সম্পাদনা" : "Edit"}
          </button>
        ` : ""}
        ${canDelete ? `
          <button type="button" data-wf-del-comment="${escapeHtml(postId)}" data-wf-comment-id="${escapeHtml(comment.id)}" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold hover:bg-rose-100">
            ${bn ? "মুছুন" : "Delete"}
          </button>
        ` : ""}
        ${state.isAdmin ? `
          <button type="button" data-wf-mod-comment="${escapeHtml(postId)}" data-wf-comment-id="${escapeHtml(comment.id)}" data-wf-mod-status="${isHidden ? "ACTIVE" : "HIDDEN"}" class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 font-bold">
            ${isHidden ? (bn ? "পুনরুদ্ধার" : "Restore") : (bn ? "লুকান" : "Hide")}
          </button>
        ` : ""}
        ${state.user && !isOwner ? `
          <button type="button" data-wf-report-comment="${escapeHtml(postId)}" data-wf-comment-id="${escapeHtml(comment.id)}" class="ml-auto text-slate-500 hover:text-rose-700 font-bold">
            ⚑ ${bn ? "রিপোর্ট" : "Report"}
          </button>
        ` : ""}
      </div>
    </div>
  `;
}

function renderDiscussionSubView(state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const activeCat = wf.discussionCategory || "ALL";
  const search = wf.discussionSearch || "";
  const editingPostId = wf.editingPostId || "";
  const editingPost = editingPostId ? (state.communityPosts || []).find((p) => p.id === editingPostId) : null;
  const expandedMap = wf.expandedPostIds || {};
  const commentsByPost = wf.commentsByPost || {};
  const likesByPost = wf.likesByPost || {};
  const replyingTo = wf.replyingTo || null;
  const editingComment = wf.editingComment || null;

  const posts = filterWomenDiscussions(state.communityPosts || [], {
    category: activeCat,
    search
  }, Boolean(state.isAdmin));

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left Column: Post Creation / Edit Form -->
      <div class="lg:col-span-4 space-y-3 h-fit">
        <div class="gv-card p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-base font-extrabold text-[#14532D]">
              ${editingPost
                ? (bn ? "আপনার পোস্ট সম্পাদনা করুন" : "Edit Your Discussion Post")
                : (bn ? "নতুন আলোচনা / প্রশ্ন পোস্ট করুন" : "Start a Discussion / Ask a Question")}
            </h3>
            ${editingPost ? `
              <button type="button" data-wf-cancel-edit-post="1" class="text-xs font-extrabold text-rose-600 hover:underline">
                ${bn ? "বাতিল" : "Cancel Edit"}
              </button>
            ` : ""}
          </div>

          <p class="text-[11px] text-[#475569] leading-relaxed bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
            ${bn
              ? "আপনি বাংলা বা English যেকোনো ভাষায় লিখতে পারেন। আপনার লেখা স্বয়ংক্রিয়ভাবে পরিবর্তন করা হবে না। গোপনীয়তার জন্য ব্যক্তিগত ফোন নম্বর বা ইমেইল পোস্টে লিখবেন না।"
              : "Write freely in Bengali or English — your original text is never modified or auto-translated. For your safety, never share personal phone numbers, Aadhaar, or bank details publicly."}
          </p>

          ${!state.user ? `
            <div class="space-y-2.5 pt-1">
              <p class="text-xs text-[#496052]">
                ${bn
                  ? "পোস্ট লিখতে, মন্তব্য করতে, উত্তর দিতে বা লাইক করতে আপনার Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
                  : "Sign in with your Google account to create discussions, comment, reply, react, or report abuse."}
              </p>
              <button type="button" data-action="open-auth" class="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold">
                ${bn ? "Google দিয়ে সাইন ইন করুন" : "Sign In with Google to Post"}
              </button>
            </div>
          ` : `
            <form id="wfPostForm" class="space-y-3">
              <input id="wfPostEditId" type="hidden" value="${escapeHtml(editingPost?.id || "")}" />
              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "আলোচনার বিষয় (১১টি বিভাগ) *" : "Category (11 Topics) *"}</span>
                <select id="wfPostCategory" required class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] bg-white text-sm">
                  ${WOMEN_DISCUSSION_POST_CATEGORIES.map((c) => {
                    const selected = editingPost
                      ? (editingPost.category === c.key)
                      : (activeCat !== "ALL" ? activeCat === c.key : c.key === "CROP_CULTIVATION");
                    return `<option value="${escapeHtml(c.key)}" ${selected ? "selected" : ""}>${escapeHtml(bn ? `${c.bn} (${c.en})` : `${c.en} | ${c.bn}`)}</option>`;
                  }).join("")}
                </select>
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "জেলা / রাজ্য (ঐচ্ছিক)" : "District / State (Optional)"}</span>
                <input id="wfPostDistrict" type="text" maxlength="80" value="${escapeHtml(editingPost?.district || "")}" placeholder="${bn ? "যেমন: নদীয়া, পশ্চিমবঙ্গ" : "e.g., Nadia, West Bengal"}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "শিরোনাম *" : "Title *"}</span>
                <input id="wfPostTitle" type="text" required minlength="3" maxlength="140" value="${escapeHtml(editingPost?.title || "")}" placeholder="${bn ? "সংক্ষিপ্ত শিরোনাম লিখুন..." : "Short clear headline..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "বিস্তারিত লিখুন *" : "Your Question, Experience or Story *"}</span>
                <textarea id="wfPostBody" rows="4" required minlength="5" maxlength="1500" placeholder="${bn ? "চাষের অভিজ্ঞতা, ফসলের রোগ, সরকারি প্রকল্প বা আপনার সাফল্যের কথা লিখুন..." : "Share your farming question, crop issue, scheme experience, or success story..."}" class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm bg-white">${escapeHtml(editingPost?.body || "")}</textarea>
              </label>

              <button type="submit" class="w-full min-h-[48px] py-3 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold transition-colors">
                ${editingPost ? (bn ? "পরিবর্তন সংরক্ষণ করুন" : "Save Changes") : (bn ? "আলোচনা প্রকাশ করুন" : "Publish Discussion")}
              </button>
            </form>
          `}
        </div>
      </div>

      <!-- Right Column: Search, 11 Category Filters & Discussion Feed -->
      <div class="lg:col-span-8 space-y-4">
        <div class="gv-card p-3.5 sm:p-4 space-y-3">
          <div class="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <input id="wfDiscussionSearch" type="search" value="${escapeHtml(search)}" placeholder="${bn ? "আলোচনা খুঁজুন (বাংলা বা English)..." : "Search discussions in Bengali or English..."}" class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
            <span class="px-3 py-2 rounded-xl bg-[#ECFDF5] border border-[#D9EAE0] text-xs font-extrabold text-[#14532D] text-center shrink-0">
              ${posts.length} ${bn ? "টি আলোচনা" : (posts.length === 1 ? "Post" : "Posts")}
            </span>
          </div>

          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Discussion Categories">
            ${WOMEN_DISCUSSION_CATEGORIES.map((c) => `
              <button type="button" data-wf-disc-cat="${escapeHtml(c.key)}" class="px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition-colors ${
                activeCat === c.key
                  ? "bg-[#14532D] text-white shadow-sm"
                  : "bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#D9EAE0] text-[#14532D]"
              }">${escapeHtml(bn ? c.bn : c.en)}</button>
            `).join("")}
          </div>
        </div>

        ${posts.length === 0 ? `
          <div class="gv-card p-8 text-center space-y-2">
            <div class="text-base font-extrabold text-[#14532D]">
              ${bn ? "এই বিভাগে এখনো কোনো আলোচনা নেই।" : "No discussions in this topic yet."}
            </div>
            <p class="text-xs sm:text-sm text-[#496052]">
              ${bn
                ? "প্রথম আলোচনা শুরু করুন — আপনার প্রশ্ন, অভিজ্ঞতা বা সাফল্যের গল্প শেয়ার করুন।"
                : "Be the first to share a question, crop experience, scheme tip, or success story!"}
            </p>
          </div>
        ` : posts.map((post) => {
          const catMeta = getDiscussionCategoryMeta(post.category || "GENERAL");
          const isOwner = Boolean(state.user && state.user.uid === post.authorId);
          const canDelete = Boolean(state.user && (isOwner || state.isAdmin));
          const isHidden = post.status === "HIDDEN";
          const isExpanded = Boolean(expandedMap[post.id]);
          const postComments = commentsByPost[post.id] || [];
          const threads = buildCommentThreads(postComments, Boolean(state.isAdmin), state.user?.uid || "");
          const totalCommentCount = isExpanded ? postComments.filter((c) => c.status === "ACTIVE" || state.isAdmin).length : (Number(post.commentCount) || postComments.length || 0);
          const postLikes = likesByPost[post.id] || [];
          const userLiked = Boolean(state.user && postLikes.some((l) => l.userId === state.user.uid || l.id === state.user.uid));
          const likeCount = postLikes.length > 0 ? postLikes.length : (Number(post.helpfulCount) || 0);

          return `
            <article data-wf-post-card="${escapeHtml(post.id)}" class="gv-card p-4 sm:p-5 space-y-3 ${isHidden ? "border-amber-300 bg-amber-50/40" : ""}">
              <!-- Header: Category, District, Author, Date -->
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2.5 py-0.5 rounded-full bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-950 text-[11px] font-extrabold">
                    ${escapeHtml(bn ? catMeta.bn : catMeta.en)}
                  </span>
                  ${post.district ? `
                    <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[11px] font-bold">
                      📍 ${escapeHtml(post.district)}
                    </span>
                  ` : ""}
                  ${isHidden ? `
                    <span class="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-extrabold">HIDDEN BY MODERATOR</span>
                  ` : ""}
                </div>
                <div class="text-[11px] text-[#496052]">
                  <strong class="text-[#14532D]">${escapeHtml(post.authorName || "Member")}</strong> • ${escapeHtml(formatDateShort(post.createdAtMs || post.updatedAtMs))}
                </div>
              </div>

              <!-- Original Untouched User Title & Body -->
              <h4 class="text-base sm:text-lg font-extrabold text-[#132219] leading-snug">${escapeHtml(post.title || "")}</h4>
              <p class="text-sm text-[#334155] whitespace-pre-line leading-relaxed">${escapeHtml(post.body || "")}</p>

              <!-- Action Row -->
              <div class="flex flex-wrap items-center gap-2 pt-2.5 border-t border-emerald-50">
                <button
                  type="button"
                  data-wf-like-post="${escapeHtml(post.id)}"
                  data-wf-liked="${userLiked ? "1" : "0"}"
                  class="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                    userLiked
                      ? "bg-[#14532D] text-white"
                      : "bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D]"
                  }"
                >
                  ${userLiked ? "♥" : "♡"} ${bn ? "পছন্দ" : "Support"} (${likeCount})
                </button>

                <button
                  type="button"
                  data-wf-toggle-comments="${escapeHtml(post.id)}"
                  class="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                    isExpanded
                      ? "bg-[#1E7E45] text-white"
                      : "bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#D9EAE0] text-[#14532D]"
                  }"
                >
                  💬 ${bn ? "মন্তব্য ও উত্তর" : "Comments & Replies"}${totalCommentCount > 0 ? ` (${totalCommentCount})` : ""}
                </button>

                ${state.user && !isOwner ? `
                  <button type="button" data-wf-report-post="${escapeHtml(post.id)}" class="min-h-[40px] px-3 py-1.5 rounded-xl text-slate-500 hover:text-rose-700 text-xs font-bold">
                    ⚑ ${bn ? "রিপোর্ট" : "Report"}
                  </button>
                ` : ""}

                <div class="ml-auto flex flex-wrap gap-1.5">
                  ${isOwner ? `
                    <button type="button" data-wf-edit-post="${escapeHtml(post.id)}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EDF4EE] hover:bg-[#D8F3DC] text-[#14532D] text-xs font-bold">
                      ${bn ? "সম্পাদনা" : "Edit"}
                    </button>
                  ` : ""}
                  ${state.isAdmin ? `
                    <button type="button" data-wf-mod-post="${escapeHtml(post.id)}" data-wf-mod-status="${isHidden ? "ACTIVE" : "HIDDEN"}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-bold">
                      ${isHidden ? (bn ? "পুনরুদ্ধার" : "Restore") : (bn ? "লুকান" : "Hide")}
                    </button>
                  ` : ""}
                  ${canDelete ? `
                    <button type="button" data-wf-del-post="${escapeHtml(post.id)}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">
                      ${bn ? "মুছুন" : "Delete"}
                    </button>
                  ` : ""}
                </div>
              </div>

              <!-- Threaded Comments & Replies Section -->
              ${isExpanded ? `
                <div class="pt-3 border-t border-[#E2E8F0] space-y-3">
                  ${threads.length === 0 ? `
                    <p class="text-xs text-[#64748B]">${bn ? "এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্য লিখুন।" : "No comments yet. Share a helpful reply below."}</p>
                  ` : `
                    <div class="space-y-2.5">
                      ${threads.map(({ comment, replies }) => `
                        <div class="space-y-2">
                          ${renderCommentItem(post.id, comment, false, state, lang, editingComment)}
                          ${replies.map((rep) => renderCommentItem(post.id, rep, true, state, lang, editingComment)).join("")}
                        </div>
                      `).join("")}
                    </div>
                  `}

                  ${state.user ? `
                    <form data-wf-comment-form="${escapeHtml(post.id)}" class="space-y-2 pt-1">
                      ${replyingTo && replyingTo.postId === post.id ? `
                        <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#14532D]">
                          <span>↩ ${bn ? "উত্তর দিচ্ছেন:" : "Replying to:"} <strong>${escapeHtml(replyingTo.authorName || "Member")}</strong></span>
                          <button type="button" data-wf-cancel-reply="1" class="text-rose-600 font-bold">${bn ? "বাতিল" : "Cancel"}</button>
                        </div>
                        <input type="hidden" name="parentCommentId" value="${escapeHtml(replyingTo.commentId)}" />
                      ` : `<input type="hidden" name="parentCommentId" value="" />`}
                      <div class="flex flex-col sm:flex-row gap-2">
                        <input name="body" type="text" required minlength="1" maxlength="1000" placeholder="${
                          replyingTo && replyingTo.postId === post.id
                            ? (bn ? "আপনার উত্তর লিখুন..." : "Write your reply...")
                            : (bn ? "আপনার মন্তব্য লিখুন (বাংলা বা English)..." : "Write a comment in Bengali or English...")
                        }" class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-xs sm:text-sm bg-white" />
                        <button type="submit" class="min-h-[44px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold shrink-0">
                          ${replyingTo && replyingTo.postId === post.id ? (bn ? "উত্তর পাঠান" : "Post Reply") : (bn ? "মন্তব্য করুন" : "Add Comment")}
                        </button>
                      </div>
                    </form>
                  ` : `
                    <button type="button" data-action="open-auth" class="px-4 py-2 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                      ${bn ? "মন্তব্য বা উত্তর দিতে সাইন ইন করুন" : "Sign in to comment or reply"}
                    </button>
                  `}
                </div>
              ` : ""}
            </article>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderRightsAndHelplinesSubView(lang) {
  const bn = lang === "BN";
  return `
    <div class="space-y-6">
      <!-- Rights, FPO & Agri-Business Guidance -->
      <section class="space-y-3">
        <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] px-1">
          ${bn ? "নারী কৃষকদের অধিকার, FPO ও কৃষি ব্যবসা নির্দেশিকা" : "Women Farmer Rights, FPOs & Agri-Business Guidance"}
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${WOMEN_FARMER_RIGHTS_INFO.map((item) => `
            <article class="gv-card p-5 space-y-2">
              <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">${escapeHtml(bn ? item.titleBn : item.titleEn)}</h4>
              <p class="text-xs sm:text-sm text-[#334155] leading-relaxed">${escapeHtml(bn ? item.bodyBn : item.bodyEn)}</p>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- Verified Official Helplines & Grievance Portals -->
      <section class="space-y-3">
        <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] px-1">
          ${bn ? "সরকারি হেল্পলাইন ও অভিযোগ নিষ্পত্তি কেন্দ্র" : "Verified Official Helplines & Grievance Portals"}
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${WOMEN_OFFICIAL_HELPLINES.map((h) => {
            const href = safeUrl(h.url);
            return `
              <div class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <div class="text-sm font-extrabold text-[#132219]">${escapeHtml(bn ? h.nameBn : h.nameEn)}</div>
                  <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(bn ? h.descBn : h.descEn)}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2 pt-1">
                  ${h.tel ? `
                    <a href="tel:${escapeHtml(h.tel)}" class="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
                      📞 ${escapeHtml(h.number)}
                    </a>
                  ` : ""}
                  ${href ? `
                    <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                      ${bn ? "সরকারি ওয়েবসাইট ↗" : "Official Portal ↗"}
                    </a>
                  ` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    </div>
  `;
}

export function renderWomenFarmerZoneView(state) {
  const lang = resolveLang(state);
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const activeTab = wf.subTab || "dashboard";

  const allWomenSchemes = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "ALL" });
  const dedicatedSchemes = allWomenSchemes.filter((x) => x.classification.tier === "WOMEN_DEDICATED").length;
  const discussionPosts = filterWomenDiscussions(state.communityPosts || [], { category: "ALL" }, Boolean(state.isAdmin));
  const totalVideos = mergeWomenVideos(state.womenVideos || [], false).length;
  const totalLearning = mergeWomenLearningResources(state.womenLearningResources || [], false).length;

  const verifiedNearbyCount = (state.nearbyServiceListings || []).filter(
    (x) => x.verificationStatus === "ADMIN_VERIFIED" && x.published === true
  ).length;
  const verifiedShgCount = (state.shgDirectoryListings || []).filter(
    (x) => x.verificationStatus === "ADMIN_VERIFIED" && x.published === true
  ).length;

  const stats = {
    totalEligibleSchemes: allWomenSchemes.length,
    dedicatedSchemes,
    discussionCount: discussionPosts.length,
    totalVideos,
    totalLearning,
    verifiedNearbyCount,
    verifiedShgCount
  };

  const tabs = [
    { key: "schemes", en: "Govt Schemes", bn: "সরকারি প্রকল্প", count: stats.totalEligibleSchemes, icon: WF_NAV_ICONS.schemes },
    { key: "videos", en: "Video Learning", bn: "ভিডিও লার্নিং", count: stats.totalVideos, icon: WF_NAV_ICONS.videos },
    { key: "learning", en: "Learning Centre", bn: "লার্নিং সেন্টার", count: stats.totalLearning, icon: WF_NAV_ICONS.learning },
    { key: "nearby", en: "Nearby Services", bn: "নিকটবর্তী পরিষেবা", count: null, icon: WF_NAV_ICONS.nearby },
    { key: "shg", en: "SHG Search", bn: "SHG অনুসন্ধান", count: null, icon: WF_NAV_ICONS.shg },
    { key: "enterprise", en: "Entrepreneurship & Finance", bn: "উদ্যোক্তা ও আর্থিক সহায়তা", count: null, icon: WF_NAV_ICONS.enterprise },
    { key: "dashboard", en: "15 Support Areas", bn: "১৫টি সহায়তা কেন্দ্র", count: null, icon: WF_NAV_ICONS.dashboard },
    { key: "discussion", en: "Discussion Board", bn: "আলোচনা বোর্ড", count: stats.discussionCount, icon: WF_NAV_ICONS.discussion }
  ];

  return `
    <div data-module="women-farmer-zone" data-zone-dashboard="women-farmer" class="space-y-6">
      ${renderZoneTopNavBar("women-farmer")}

      <!-- Hero Header -->
      <section class="relative overflow-hidden rounded-3xl gv-hero-agritech text-white p-5 sm:p-7">
        <div class="absolute inset-0 gv-hero-grid pointer-events-none"></div>
        <div class="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-fuchsia-400/25 border border-fuchsia-300/40 text-fuchsia-100 text-[10px] font-extrabold uppercase tracking-wider">
              ${bn ? "স্বতন্ত্র জোন • নারী কৃষক ক্ষমতায়ন" : "Zone 3 • Women Farmer Empowerment"}
            </span>
            <h2 class="font-display text-2xl sm:text-3xl font-bold leading-tight">
              Women Farmer Zone | নারী কৃষক সহায়তা কেন্দ্র
            </h2>
            <p class="text-xs sm:text-sm text-[#DCFCE7]/95 max-w-2xl">
              ${bn
                ? "পশ্চিমবঙ্গ ও কেন্দ্রীয় সরকারি প্রকল্প, ভিডিও লার্নিং, লার্নিং সেন্টার, পিন কোড ভিত্তিক নিকটবর্তী পরিষেবা, স্বনির্ভর গোষ্ঠী (SHG) অনুসন্ধান, উদ্যোক্তা ও আর্থিক সহায়তা, অধিকার, হেল্পলাইন ও আলোচনা বোর্ড।"
                : "West Bengal & Central government schemes, Video Learning, Learning Centre, PIN-based Nearby Services, SHG Search, Entrepreneurship & Financial Support, rights, helplines & discussion board."}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${state.isAdmin ? `
              <button type="button" data-nav="admin" data-open-admin-sub="women-cms" class="px-3 py-1.5 min-h-[36px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
                Admin CMS ↗
              </button>
            ` : ""}
            ${renderBilingualBar(lang)}
          </div>
        </div>
      </section>

      <!-- International Year of the Woman Farmer (2026) Banner -->
      ${renderInternationalBanner(lang)}

      <!-- Sub-Navigation Tabs (Unified Sample 1 Floating Pill Dock) -->
      <nav class="zn-tab-bar zn-tab-bar-wrap no-scrollbar" aria-label="Women Farmer Zone Navigation">
        ${tabs.map((t) => {
          const isActive = activeTab === t.key;
          return `
            <button
              type="button"
              data-wf-tab="${t.key}"
              aria-current="${isActive ? "page" : "false"}"
              class="zn-tab-btn ${isActive ? "is-active" : ""}"
            >
              ${t.icon}
              <span>${escapeHtml(bn ? t.bn : t.en)}</span>
              ${t.count !== null ? `<span class="zn-tab-count">${t.count}</span>` : ""}
            </button>
          `;
        }).join("")}
      </nav>

      <!-- Active Sub-View -->
      ${activeTab === "dashboard" ? renderDashboardSubView(state, lang, stats) : ""}
      ${activeTab === "schemes" ? renderSchemesSubView(state, lang) : ""}
      ${activeTab === "learning" ? renderWomenLearningCentreSubView(state, lang) : ""}
      ${activeTab === "videos" ? renderWomenYouTubeLibrarySubView(state, lang) : ""}
      ${activeTab === "nearby" ? renderWomenNearbyServicesSubView(state, lang) : ""}
      ${activeTab === "shg" ? renderWomenShgDiscoverySubView(state, lang) : ""}
      ${activeTab === "enterprise" ? renderWomenEnterpriseFinanceSubView(state, lang) : ""}
      ${activeTab === "discussion" ? renderDiscussionSubView(state, lang) : ""}
      ${activeTab === "rights" ? renderRightsAndHelplinesSubView(lang) : ""}

      <!-- Shared Common Services (accessible across all 4 Zones) -->
      ${renderSharedCommonModulesSection(state, "women-farmer")}
    </div>
  `;
}
