// ============================================================================
// GURU JI VISION — ADMIN WOMEN FARMER CMS STUDIO (PHASE 4)
// ============================================================================
// Authorized Admin-only studio inside Admin Control Studio for managing:
// 1. Government Schemes (WB & Central Women-Eligible quick manager + link to full editor)
// 2. YouTube Learning Library (all 10 categories — add, edit, publish/unpublish, delete)
// 3. Women Farmer Learning Centre (all 7 pillars — add, edit, publish/unpublish, delete)
// 4. Automatic Official Scheme Discovery + Admin Review Queue (PENDING_REVIEW -> Verified)
// ============================================================================

import { escapeHtml, formatDateShort, safeUrl } from "./calculators.js";
import {
  SCHEME_CATEGORIES,
  evaluateSchemeVerification,
  mergeAgricultureSchemes
} from "./govt-schemes-data.js";
import {
  WOMEN_STORY_CATEGORIES,
  getStoryCategoryMeta,
  getStoryModerationMeta,
  getWomenSchemeClassification,
  mergeWomenSuccessStories
} from "./women-farmer-data.js";
import {
  WOMEN_LEARNING_PILLARS,
  WOMEN_LEARNING_PILLAR_MAP,
  WOMEN_VIDEO_CATEGORIES,
  WOMEN_VIDEO_CATEGORY_MAP,
  isDuplicateDiscoveredScheme,
  mergeWomenLearningResources,
  mergeWomenVideos
} from "./women-learning-data.js";
import {
  NEARBY_SERVICE_CATEGORIES,
  NEARBY_SERVICE_CATEGORY_MAP,
  SHG_GOVT_SUPPORT_OPTIONS,
  WEST_BENGAL_PIN_HUBS,
  computePublishedNearbyCategoryCounts,
  formatShopCountLabel,
  getPublicationBadgeMeta,
  getVerificationBadgeMeta
} from "./women-nearby-data.js";
import {
  ALLOWED_SEARCH_RADII_KM,
  detectDuplicatePairs,
  formatDisplayField,
  formatLastSyncLabel,
  formatSyncTimestamp,
  resolveEffectiveShop,
  resolveLastSuccessfulSyncTimestamp
} from "./women-nearby-sync.js";

const DEFAULT_SOURCE_CAPABILITIES = [
  { name: "PIB — Ministry of Agriculture & Farmers Welfare (Official RSS)", mode: "AUTOMATIC", notes: "Discovers new Central agri & women-farmer announcements for Admin Review." },
  { name: "PIB — Rural Development / Fisheries / Livestock RSS", mode: "AUTOMATIC", notes: "Discovers DAY-NRLM, SHG, PMMSY, NLM & PMFME press releases." },
  { name: "FAO Newsroom RSS (Women in Agriculture)", mode: "AUTOMATIC", notes: "Discovers FAO women-farmer programmes & training notes." },
  { name: "West Bengal Matir Katha, Krishak Bandhu, BSB & Anandadhara Portals", mode: "ADMIN_MANAGED", notes: "No open scheme RSS feed — Admins verify official WB circulars manually." },
  { name: "MyScheme, PMFME & DAY-NRLM Official Portals", mode: "ADMIN_MANAGED", notes: "Manual Admin verification ensures exact eligibility & subsidy accuracy." }
];

export function renderAdminWomenCmsView(state) {
  if (!state.user || !state.isAdmin) {
    return `
      <div class="gv-card p-6 text-center text-sm font-bold text-rose-800 bg-rose-50 border border-rose-200">
        Authorized Admin permissions are required to manage Women Farmer CMS content.
      </div>
    `;
  }

  const cms = state.womenCms || {};
  const section = cms.section || "videos";
  const allSchemes = mergeAgricultureSchemes(state.agricultureSchemes || [], true);
  const womenSchemes = allSchemes.filter((s) => s.womenFarmerEligible !== false);
  const allVideos = mergeWomenVideos(state.womenVideos || [], true);
  const allLearning = mergeWomenLearningResources(state.womenLearningResources || [], true);
  const queue = Array.isArray(state.womenSchemeDiscoveryQueue) ? state.womenSchemeDiscoveryQueue : [];
  const pendingCount = queue.filter((q) => q.reviewStatus === "PENDING_REVIEW").length;
  const allNearby = Array.isArray(state.nearbyServiceListings) ? state.nearbyServiceListings : [];
  const pendingNearbyCount = allNearby.filter((n) => n.verificationStatus === "PENDING_REVIEW").length;
  const allShgs = Array.isArray(state.shgDirectoryListings) ? state.shgDirectoryListings : [];
  const pendingShgCount = allShgs.filter((s) => s.verificationStatus === "PENDING_REVIEW").length;
  const allStories = mergeWomenSuccessStories(state.communityPosts || [], state.myCommunityPosts || []);
  const pendingStoryCount = allStories.filter((s) => getStoryModerationMeta(s).code === "PENDING").length;

  const subTabs = [
    ["stories-admin", `Success Stories (${allStories.length}${pendingStoryCount ? ` • ${pendingStoryCount} Pending` : ""})`],
    ["videos", `YouTube Library (${allVideos.length})`],
    ["learning", `Learning Centre (${allLearning.length})`],
    ["nearby-admin", `Nearby Services (${allNearby.length}${pendingNearbyCount ? ` • ${pendingNearbyCount} Pending` : ""})`],
    ["shg-admin", `SHG Directory (${allShgs.length}${pendingShgCount ? ` • ${pendingShgCount} Pending` : ""})`],
    ["discovery", `Auto Discovery & Queue (${pendingCount} Pending)`],
    ["schemes", `WB & Central Schemes (${womenSchemes.length})`]
  ];

  return `
    <div data-admin-women-cms="1" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#FDF4FF] via-white to-[#ECFDF5]">
        <div>
          <h3 class="font-display text-lg font-bold text-[#14532D]">Women Farmer Zone Content Studio</h3>
          <p class="text-xs text-[#496052]">
            Manage Women Success Stories moderation, West Bengal &amp; Central women-eligible schemes, YouTube Library, Learning Centre, Nearby Services, SHG Directory &amp; Official Discovery Queue.
          </p>
        </div>
        <button type="button" data-nav="women-farmer" class="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold shrink-0">
          Preview Women Farmer Zone →
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        ${subTabs.map(([k, label]) => `
          <button
            type="button"
            data-wcms-section="${k}"
            class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
              section === k ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D]"
            }"
          >${escapeHtml(label)}</button>
        `).join("")}
      </div>

      ${section === "stories-admin" ? renderAdminWomenStoriesSection(state, allStories) : ""}
      ${section === "videos" ? renderAdminWomenVideosSection(state, allVideos) : ""}
      ${section === "learning" ? renderAdminWomenLearningSection(state, allLearning) : ""}
      ${section === "nearby-admin" ? renderAdminNearbyServicesSection(state, allNearby) : ""}
      ${section === "shg-admin" ? renderAdminShgDirectorySection(state, allShgs) : ""}
      ${section === "discovery" ? renderAdminSchemeDiscoverySection(state, queue, allSchemes) : ""}
      ${section === "schemes" ? renderAdminWomenSchemesQuickSection(state, womenSchemes) : ""}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// A. ADMIN YOUTUBE LEARNING LIBRARY CRUD (ALL 10 CATEGORIES)
// ----------------------------------------------------------------------------
function renderAdminWomenVideosSection(state, allVideos) {
  const cloudVideos = Array.isArray(state.womenVideos) ? state.womenVideos : [];
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form id="adminWomenVideoForm" class="lg:col-span-5 gv-card p-5 space-y-2.5 h-fit">
        <div class="flex items-center justify-between">
          <h4 id="awvFormTitle" class="text-base font-extrabold text-[#14532D]">Add Farmer &amp; Women Farmer YouTube Video</h4>
          <button id="awvCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel Edit</button>
        </div>
        <input id="awvEditId" type="hidden" value="" />
        <input id="awvUrl" type="text" required placeholder="YouTube URL * (watch?v=, youtu.be/, embed/, or shorts/)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
        <input id="awvTitle" type="text" required minlength="2" maxlength="160" placeholder="Video Title (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
        <input id="awvTitleBn" type="text" maxlength="200" placeholder="Video Title (Bengali / বাংলা)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <div class="grid grid-cols-2 gap-2">
          <select id="awvCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${WOMEN_VIDEO_CATEGORIES.map((c) => `<option value="${escapeHtml(c.key)}">${escapeHtml(c.en)}</option>`).join("")}
          </select>
          <select id="awvLanguage" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="BILINGUAL">Bengali + English</option>
            <option value="BN">Bengali (বাংলা)</option>
            <option value="EN">English</option>
            <option value="HI">Hindi</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <select id="awvAudience" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="BOTH">Both (Women Farmers &amp; Farmers)</option>
            <option value="WOMEN_FARMER">Women Farmer Only</option>
            <option value="FARMER">Farmer Only</option>
          </select>
          <input id="awvVerifiedDate" type="date" value="${escapeHtml(new Date().toISOString().slice(0, 10))}" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <input id="awvSourceName" type="text" maxlength="160" placeholder="Channel / Official Source Name (e.g., ICAR / KVK / DD Kisan)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <textarea id="awvDesc" rows="2" maxlength="1000" placeholder="Short description (English)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <textarea id="awvDescBn" rows="2" maxlength="1200" placeholder="সংক্ষিপ্ত বিবরণ (বাংলা)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <label class="flex items-center gap-2 text-xs font-bold text-[#14532D] pt-1">
          <input id="awvPublished" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
          Publish immediately (visible in target Zone &amp; Skill Courses Zone)
        </label>
        <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
          Save YouTube Video
        </button>
      </form>

      <div class="lg:col-span-7 gv-card p-5 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-[#14532D]">Curated YouTube Library (${allVideos.length})</h4>
          <span class="text-[11px] font-bold text-[#496052]">${cloudVideos.length} Cloud • ${allVideos.length - cloudVideos.length} Baseline</span>
        </div>
        <div class="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
          ${allVideos.map((v) => {
            const catMeta = WOMEN_VIDEO_CATEGORY_MAP[v.category] || { en: v.category };
            return `
              <div class="p-3.5 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${v.published ? "bg-[#DCFCE7] text-[#14532D]" : "bg-amber-100 text-amber-900"}">
                      ${v.published ? "Published" : "Draft / Unpublished"}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">
                      ${escapeHtml(catMeta.en)}
                    </span>
                    <span class="text-[10px] font-bold text-[#64748B]">${v.fromCloud ? "Cloud" : "Baseline Reference"} • ${escapeHtml(v.videoId || "")}</span>
                  </div>
                  <div class="text-sm font-extrabold text-[#132219] truncate">${escapeHtml(v.title)}</div>
                  ${v.titleBn && v.titleBn !== v.title ? `<div class="text-xs text-[#496052] truncate">${escapeHtml(v.titleBn)}</div>` : ""}
                </div>
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button type="button" data-wcms-edit-video="${escapeHtml(v.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">
                    ${v.fromCloud ? "Edit" : "Clone & Edit"}
                  </button>
                  ${v.fromCloud ? `
                    <button type="button" data-wcms-toggle-video="${escapeHtml(v.id)}" data-next-pub="${v.published ? "0" : "1"}" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                      ${v.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" data-wcms-del-video="${escapeHtml(v.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">
                      Delete
                    </button>
                  ` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// B. ADMIN LEARNING CENTRE CRUD (ALL 7 PILLARS)
// ----------------------------------------------------------------------------
function renderAdminWomenLearningSection(state, allLearning) {
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form id="adminWomenLearningForm" class="lg:col-span-5 gv-card p-5 space-y-2.5 h-fit">
        <div class="flex items-center justify-between">
          <h4 id="awlFormTitle" class="text-base font-extrabold text-[#14532D]">Add Learning Centre Guide</h4>
          <button id="awlCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel Edit</button>
        </div>
        <input id="awlEditId" type="hidden" value="" />
        <select id="awlPillar" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${WOMEN_LEARNING_PILLARS.map((p) => `<option value="${escapeHtml(p.key)}">${escapeHtml(p.en)}</option>`).join("")}
        </select>
        <input id="awlTitle" type="text" required minlength="2" maxlength="180" placeholder="Guide Title (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
        <input id="awlTitleBn" type="text" maxlength="220" placeholder="Guide Title (Bengali / বাংলা)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <textarea id="awlSummary" rows="2" required minlength="5" maxlength="1200" placeholder="Summary / Guidance (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <textarea id="awlSummaryBn" rows="2" maxlength="1500" placeholder="সংক্ষিপ্ত নির্দেশিকা (বাংলা)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <textarea id="awlPointsEn" rows="2" placeholder="Key Action Steps (English — one per line)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <textarea id="awlPointsBn" rows="2" placeholder="গুরুত্বপূর্ণ ধাপসমূহ (বাংলা — প্রতি লাইনে একটি)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <input id="awlSourceName" type="text" required minlength="2" maxlength="180" placeholder="Official Source Name * (e.g., ICAR / WBSRLM / RBI)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <div class="grid grid-cols-2 gap-2">
          <input id="awlSourceUrl" type="url" placeholder="Official Source URL (https://...)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="awlVerifiedDate" type="date" required value="${escapeHtml(new Date().toISOString().slice(0, 10))}" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <label class="flex items-center gap-2 text-xs font-bold text-[#14532D] pt-1">
          <input id="awlPublished" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
          Publish immediately to Women Farmer Learning Centre
        </label>
        <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
          Save Learning Guide
        </button>
      </form>

      <div class="lg:col-span-7 gv-card p-5 space-y-3">
        <h4 class="text-base font-extrabold text-[#14532D]">Women Farmer Learning Centre Guides (${allLearning.length})</h4>
        <div class="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
          ${allLearning.map((g) => {
            const pMeta = WOMEN_LEARNING_PILLAR_MAP[g.pillar] || { en: g.pillar };
            return `
              <div class="p-3.5 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${g.published ? "bg-[#DCFCE7] text-[#14532D]" : "bg-amber-100 text-amber-900"}">
                      ${g.published ? "Published" : "Draft"}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">
                      ${escapeHtml(pMeta.en)}
                    </span>
                    <span class="text-[10px] text-[#64748B]">Verified: ${escapeHtml(g.lastVerifiedDate || "—")}</span>
                  </div>
                  <div class="text-sm font-extrabold text-[#132219] truncate">${escapeHtml(g.title)}</div>
                  <div class="text-[11px] text-[#496052] truncate">${escapeHtml(g.officialSourceName || "")}</div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button type="button" data-wcms-edit-learning="${escapeHtml(g.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">
                    ${g.fromCloud ? "Edit" : "Clone & Edit"}
                  </button>
                  ${g.fromCloud ? `
                    <button type="button" data-wcms-toggle-learning="${escapeHtml(g.id)}" data-next-pub="${g.published ? "0" : "1"}" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                      ${g.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" data-wcms-del-learning="${escapeHtml(g.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">
                      Delete
                    </button>
                  ` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// C. AUTOMATIC OFFICIAL SCHEME DISCOVERY & ADMIN REVIEW QUEUE
// ----------------------------------------------------------------------------
function renderAdminSchemeDiscoverySection(state, queue, allSchemes) {
  const cms = state.womenCms || {};
  const scanResults = Array.isArray(cms.discoveryResults) ? cms.discoveryResults : [];
  const capabilities = Array.isArray(cms.sourceCapabilities) && cms.sourceCapabilities.length
    ? cms.sourceCapabilities
    : DEFAULT_SOURCE_CAPABILITIES;

  return `
    <div class="space-y-4">
      <div class="gv-card p-5 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 class="text-base font-extrabold text-[#14532D]">Automatic Official Scheme Discovery (Allowlist-Only RSS → Review Queue)</h4>
            <p class="text-xs text-[#496052] leading-relaxed">
              Scans permitted official RSS feeds (PIB Ministry of Agriculture, Rural Development/Fisheries/Livestock &amp; FAO). Discovered items NEVER auto-publish — they go strictly to the Admin Review Queue for verification of benefits, eligibility &amp; official links.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <input id="wcmsDiscoverQuery" type="search" value="${escapeHtml(cms.discoveryQuery || "")}" placeholder="Optional filter (e.g., West Bengal, SHG, Fisheries)" class="px-3 py-2 min-h-[42px] rounded-xl border border-[#CDE0D3] text-xs bg-white w-56" />
            <button type="button" id="wcmsRunDiscoveryBtn" ${cms.discoveryLoading ? "disabled" : ""} class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] disabled:opacity-60 text-white text-xs font-extrabold">
              ${cms.discoveryLoading ? "Scanning Official Feeds..." : "Scan Official Feeds Now"}
            </button>
          </div>
        </div>

        ${cms.discoveryStatusMsg ? `
          <div class="rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] px-3.5 py-2 text-xs font-bold text-[#14532D]">
            ${escapeHtml(cms.discoveryStatusMsg)}
          </div>
        ` : ""}

        ${scanResults.length ? `
          <div class="space-y-2 pt-2">
            <div class="text-xs font-extrabold text-[#14532D]">Live Scan Candidates (${scanResults.length}) — Queue for Admin Verification:</div>
            <div class="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              ${scanResults.map((cand, idx) => {
                const isDup = isDuplicateDiscoveredScheme(cand, queue, allSchemes);
                const href = safeUrl(cand.officialSourceUrl);
                return `
                  <div class="p-3 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div class="min-w-0 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10px] font-extrabold">${escapeHtml(cand.suggestedState)} • ${escapeHtml(cand.suggestedGovtLevel)}</span>
                        <span class="px-2 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-900 text-[10px] font-bold">${escapeHtml(cand.suggestedCategory)}</span>
                        <span class="text-[10px] text-[#64748B]">${escapeHtml(cand.publicationDate)}</span>
                      </div>
                      <div class="text-xs font-extrabold text-[#132219]">${escapeHtml(cand.title)}</div>
                      <div class="text-[11px] text-[#496052]">${escapeHtml(cand.sourceName)}</div>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] text-[11px] font-bold">Source ↗</a>` : ""}
                      ${isDup
                        ? `<span class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold">Already Queued / Live</span>`
                        : `<button type="button" data-wcms-queue-candidate="${idx}" class="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-[11px] font-extrabold">+ Send to Review Queue</button>`}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </div>

      <!-- Firestore Admin Review Queue -->
      <div class="gv-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-[#14532D]">Admin Scheme Review Queue (${queue.length})</h4>
          <button type="button" data-admin-sub="schemes" class="px-3 py-1.5 rounded-xl bg-[#EDF4EE] text-[#14532D] text-xs font-extrabold">
            + Manual Official Scheme Entry →
          </button>
        </div>

        ${queue.length === 0 ? `
          <p class="text-xs text-[#64748B]">No items in the Admin Review Queue yet. Click "Scan Official Feeds Now" above or add official West Bengal / Central schemes manually.</p>
        ` : `
          <div class="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            ${queue.map((item) => {
              const href = safeUrl(item.officialSourceUrl);
              const badge =
                item.reviewStatus === "APPROVED_PUBLISHED"
                  ? "bg-[#DCFCE7] text-[#14532D]"
                  : item.reviewStatus === "REJECTED"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-900";
              return `
                <div class="p-3.5 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badge}">${escapeHtml(item.reviewStatus)}</span>
                      <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">${escapeHtml(item.suggestedState || "All India")}</span>
                      <span class="text-[10px] text-[#64748B]">${escapeHtml(item.publicationDate || "")}</span>
                    </div>
                    <div class="text-sm font-extrabold text-[#132219]">${escapeHtml(item.title)}</div>
                    <p class="text-[11px] text-[#496052] line-clamp-2">${escapeHtml(item.summary || "")}</p>
                    <div class="text-[10px] text-[#64748B]">Source: ${escapeHtml(item.sourceName || "")}</div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] text-[11px] font-bold">Verify ↗</a>` : ""}
                    <button type="button" data-wcms-promote-queue="${escapeHtml(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#14532D] text-white text-[11px] font-extrabold">Promote to Scheme Form →</button>
                    ${item.reviewStatus !== "APPROVED_PUBLISHED" ? `<button type="button" data-wcms-queue-status="${escapeHtml(item.id)}" data-status="APPROVED_PUBLISHED" class="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">Approve</button>` : ""}
                    ${item.reviewStatus !== "REJECTED" ? `<button type="button" data-wcms-queue-status="${escapeHtml(item.id)}" data-status="REJECTED" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-extrabold">Reject</button>` : ""}
                    <button type="button" data-wcms-del-queue="${escapeHtml(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">Delete</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      <!-- Source Transparency & Manual Fallback Matrix -->
      <div class="gv-card p-5 space-y-2.5">
        <h4 class="text-sm font-extrabold text-[#14532D]">Official Source Capability &amp; Manual Update Policy</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${capabilities.map((cap) => `
            <div class="p-3 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-[#132219]">${escapeHtml(cap.name)}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${cap.mode === "AUTOMATIC" ? "bg-[#DCFCE7] text-[#14532D]" : "bg-amber-100 text-amber-900"}">
                  ${cap.mode === "AUTOMATIC" ? "Auto RSS" : "Manual Admin"}
                </span>
              </div>
              <p class="text-[11px] text-[#496052]">${escapeHtml(cap.notes || "")}</p>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// D. QUICK WB & CENTRAL WOMEN-ELIGIBLE SCHEMES MANAGER
// ----------------------------------------------------------------------------
function renderAdminWomenSchemesQuickSection(state, womenSchemes) {
  const wbCount = womenSchemes.filter((s) => String(s.applicableState || "").toLowerCase().includes("west bengal")).length;
  const centralCount = womenSchemes.filter((s) => s.govtLevel === "CENTRAL").length;

  return `
    <div class="gv-card p-5 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 class="text-base font-extrabold text-[#14532D]">West Bengal &amp; Central Women-Eligible Schemes (${womenSchemes.length})</h4>
          <p class="text-xs text-[#496052]">
            ${wbCount} West Bengal State/District schemes • ${centralCount} Central Government schemes • Zero duplication (shared with Govt Schemes engine).
          </p>
        </div>
        <button type="button" data-admin-sub="schemes" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold shrink-0">
          + Add / Edit Full Bilingual Scheme →
        </button>
      </div>

      <div class="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
        ${womenSchemes.map((s) => {
          const cls = getWomenSchemeClassification(s);
          const verif = evaluateSchemeVerification(s);
          const portal = safeUrl(s.officialPortalUrl || s.officialSourceUrl);
          return `
            <div class="p-3.5 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(cls.badgeClass || "")}">${escapeHtml(cls.badgeEn || "Women Eligible")}</span>
                  <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">${escapeHtml(s.applicableState || "All India")} (${escapeHtml(s.govtLevel)})</span>
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${escapeHtml(verif.badgeClass)}">${escapeHtml(verif.en)}</span>
                </div>
                <div class="text-sm font-extrabold text-[#132219] truncate">${escapeHtml(s.name)}</div>
                ${s.nameBn ? `<div class="text-xs text-[#496052] truncate">${escapeHtml(s.nameBn)}</div>` : ""}
              </div>
              <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                ${portal ? `<a href="${escapeHtml(portal)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] text-[11px] font-bold">Portal ↗</a>` : ""}
                <button type="button" data-wcms-open-scheme-editor="${escapeHtml(s.id)}" class="px-3 py-1.5 rounded-lg bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-[11px] font-extrabold">
                  Edit / Verify →
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// E. ADMIN AUTOMATIC NEARBY SERVICES MANAGER, MANUAL SYNC, DEDUPE & HISTORY
// ----------------------------------------------------------------------------
function renderAdminNearbyServicesSection(state, allNearby) {
  const nb = state.womenNearby || {};
  const adminF = nb.adminFilters || {};
  const fCat = adminF.category || "ALL";
  const fDist = String(adminF.district || "").trim();
  const fPin = String(adminF.pinCode || "").trim();
  const fStatus = adminF.status || "ALL";
  const syncPin = nb.adminSyncPin || "741235";
  const syncRadius = Number(nb.adminSyncRadiusKm || 10);
  const syncBusy = Boolean(nb.adminSyncLoading);
  const syncMsg = nb.adminSyncMessage || "";
  const syncRuns = Array.isArray(state.nearbySyncRuns) ? state.nearbySyncRuns : [];
  const lastSuccessIso = resolveLastSuccessfulSyncTimestamp(state.nearbySyncMeta || null, allNearby || []);
  const lastSyncLabel = formatLastSyncLabel(lastSuccessIso, false);
  const lastSyncError = state.nearbySyncMeta?.lastStatus === "FAILED" ? String(state.nearbySyncMeta?.lastError || "").trim() : "";

  const resolvedAll = (allNearby || []).map((x) => resolveEffectiveShop(x)).filter(Boolean);
  const duplicates = detectDuplicatePairs(resolvedAll);
  const publishedDirCounts = computePublishedNearbyCategoryCounts(allNearby || []);

  const counts = {
    total: resolvedAll.length,
    published: publishedDirCounts.totalPublished,
    newDiscoveries: resolvedAll.filter((x) => x.verificationStatus === "AUTO_DISCOVERED" && !x.published && !x.isArchived).length,
    pendingReview: resolvedAll.filter((x) => x.verificationStatus === "PENDING_REVIEW" && !x.isArchived).length,
    verifiedLive: resolvedAll.filter((x) => x.verificationStatus === "ADMIN_VERIFIED" && x.published && !x.isArchived).length,
    sourceReview: resolvedAll.filter((x) => (x.sourceChanged || x.sourceMissing) && !x.isArchived).length,
    archived: resolvedAll.filter((x) => x.isArchived).length
  };

  const filteredList = resolvedAll
    .filter((item) => {
      if (fCat !== "ALL" && !(item.categories || [item.category]).includes(fCat)) return false;
      if (fDist && !String(item.district || "").toLowerCase().includes(fDist.toLowerCase())) return false;
      if (fPin && !String(item.pinCode || "").includes(fPin)) return false;
      if (fStatus === "NEW_DISCOVERIES") return item.verificationStatus === "AUTO_DISCOVERED" && !item.published && !item.isArchived;
      if (fStatus === "PENDING_REVIEW") return item.verificationStatus === "PENDING_REVIEW" && !item.isArchived;
      if (fStatus === "ADMIN_VERIFIED") return item.verificationStatus === "ADMIN_VERIFIED" && !item.isArchived;
      if (fStatus === "PUBLISHED") return item.published === true && !item.isArchived;
      if (fStatus === "UNPUBLISHED") return item.published !== true && !item.isArchived;
      if (fStatus === "ARCHIVED") return item.isArchived === true;
      if (fStatus === "SOURCE_REVIEW") return Boolean(item.sourceChanged || item.sourceMissing) && !item.isArchived;
      return true;
    })
    .sort((a, b) => {
      const rank = (x) =>
        x.isArchived ? 5
          : x.sourceMissing || x.sourceChanged ? 0
          : x.verificationStatus === "PENDING_REVIEW" ? 1
          : x.verificationStatus === "AUTO_DISCOVERED" && !x.published ? 2
          : x.verificationStatus === "ADMIN_VERIFIED" ? 3 : 4;
      return rank(a) - rank(b);
    });

  return `
    <div data-admin-nearby-section="1" class="space-y-5">
      <!-- 0. Admin Directory Summary & 6-Category Published Shop Counts -->
      <div data-admin-nearby-counts="1" class="gv-card p-5 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">Nearby Services Directory Counts (Live Firestore)</h4>
            <p class="text-[11px] text-[#496052]">
              Exact published, non-archived, deduplicated shop counts per category (excluding unpublished, pending, rejected &amp; archived records).
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
            <span class="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D]">Published: ${counts.published}</span>
            <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">Pending Review: ${counts.pendingReview}</span>
            <span class="px-2.5 py-1 rounded-full bg-sky-100 text-sky-900">New OSM: ${counts.newDiscoveries}</span>
            <span class="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">Archived: ${counts.archived}</span>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          ${NEARBY_SERVICE_CATEGORIES.map((c) => {
            const cCount = publishedDirCounts.byCategory?.[c.key] ?? 0;
            return `
              <div data-admin-cat-count="${escapeHtml(c.key)}" class="p-2.5 rounded-xl bg-[#F8FBF8] border border-[#D9EAE0] flex flex-col justify-between gap-1">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-base" aria-hidden="true">${c.icon}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${cCount > 0 ? "bg-[#DCFCE7] text-[#14532D]" : "bg-slate-100 text-slate-600"}">
                    ${escapeHtml(formatShopCountLabel(cCount, false))}
                  </span>
                </div>
                <div class="text-[11px] font-extrabold text-[#132219] leading-tight">${escapeHtml(c.en)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- 1. Manual OpenStreetMap Synchronization & Status Panel -->
      <div class="gv-card p-5 space-y-3 border-emerald-200 bg-gradient-to-r from-[#ECFDF5] via-white to-[#F0FDF4]">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="space-y-1">
            <h4 class="text-base font-extrabold text-[#14532D]">Automatic &amp; Manual OpenStreetMap Synchronization</h4>
            <p class="text-xs text-[#496052] leading-relaxed">
              Discovers real OpenStreetMap shops strictly by verified OSM tags (6 categories). Sync updates <code>sourceData</code> only — <strong>Admin edits in <code>adminOverrides</code> are NEVER overwritten</strong>, stored listings are NEVER auto-deleted, and OSM items are NEVER auto-verified as Admin Verified.
            </p>
            <div class="text-[11px] font-bold text-[#14532D]">
              Last Successful Sync: <span data-admin-last-sync="1">${escapeHtml(lastSyncLabel)}</span> •
              Published: <span>${counts.published}</span> •
              New Discoveries: <span>${counts.newDiscoveries}</span> •
              Pending Review: <span>${counts.pendingReview}</span> •
              Source Review: <span>${counts.sourceReview}</span> •
              Archived: <span>${counts.archived}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-end gap-2 shrink-0">
            <div>
              <label for="adminSyncPinInput" class="block text-[10px] font-extrabold text-[#14532D] mb-0.5">6-Digit PIN / WB Hub</label>
              <input id="adminSyncPinInput" list="wbAdminSyncHubs" type="text" inputmode="numeric" maxlength="6" value="${escapeHtml(syncPin)}" class="w-32 px-3 py-2 min-h-[40px] rounded-xl border border-[#CDE0D3] text-xs font-bold bg-white" />
              <datalist id="wbAdminSyncHubs">
                ${WEST_BENGAL_PIN_HUBS.map((h) => `<option value="${escapeHtml(h.pin)}">${escapeHtml(h.areaEn)}</option>`).join("")}
              </datalist>
            </div>
            <div>
              <label for="adminSyncRadiusSelect" class="block text-[10px] font-extrabold text-[#14532D] mb-0.5">Radius</label>
              <select id="adminSyncRadiusSelect" class="px-3 py-2 min-h-[40px] rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
                ${ALLOWED_SEARCH_RADII_KM.map((r) => `<option value="${r}" ${syncRadius === r ? "selected" : ""}>${r} km</option>`).join("")}
              </select>
            </div>
            <button type="button" id="adminRunOsmSyncBtn" ${syncBusy ? "disabled" : ""} class="min-h-[40px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] disabled:opacity-60 text-white text-xs font-extrabold">
              ${syncBusy ? "Syncing Overpass..." : "🔄 Start Manual Synchronization"}
            </button>
          </div>
        </div>
        ${lastSyncError ? `
          <div data-admin-last-sync-error="1" class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-900">
            ⚠️ Last sync attempt error (existing directory preserved): ${escapeHtml(lastSyncError)}
          </div>
        ` : ""}
        ${syncMsg ? `
          <div data-admin-sync-status="1" class="rounded-xl bg-white border border-emerald-200 px-3.5 py-2 text-xs font-bold text-[#14532D]">
            ${escapeHtml(syncMsg)}
          </div>
        ` : ""}
      </div>

      <!-- 2. Duplicate Detection & Merge Panel (shown when duplicates exist) -->
      ${duplicates.length ? `
        <div data-admin-duplicates-panel="1" class="gv-card p-5 space-y-3 border-amber-300 bg-amber-50/50">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-sm font-extrabold text-amber-950">Detected Potential Duplicates (${duplicates.length})</h4>
            <span class="text-[11px] font-bold text-amber-900">Merging preserves primary overrides &amp; archives the duplicate safely</span>
          </div>
          <div class="space-y-2 max-h-[240px] overflow-y-auto pr-1">
            ${duplicates.map((pair) => `
              <div class="p-3 rounded-xl bg-white border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <div class="space-y-0.5">
                  <div class="font-extrabold text-[#132219]">
                    Primary: ${escapeHtml(pair.primary.name)} <span class="text-[10px] text-emerald-800">(${escapeHtml(pair.primary.verificationStatus)})</span>
                  </div>
                  <div class="text-[#475569]">
                    Duplicate: ${escapeHtml(pair.duplicate.name)} • ${escapeHtml(pair.duplicate.pinCode || "No PIN")} • <strong class="text-amber-900">${escapeHtml(pair.reason)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  data-wcms-merge-primary="${escapeHtml(pair.primary.id)}"
                  data-wcms-merge-dup="${escapeHtml(pair.duplicate.id)}"
                  class="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-950 text-white text-[11px] font-extrabold shrink-0"
                >Merge &amp; Archive Duplicate</button>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <!-- 3. Add / Protected Edit Form + Filtered Directory Queue -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form id="adminNearbyForm" class="lg:col-span-5 gv-card p-5 space-y-2.5 h-fit">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-base font-extrabold text-[#14532D]">Add / Edit Shop (Admin Protected)</h4>
            <button id="awnCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel Edit</button>
          </div>
          <p class="text-[11px] text-[#496052]">
            Edits are saved inside protected <code>adminOverrides</code> so future daily OSM syncs never overwrite Admin corrections. Select one or more of the exact 6 shop categories.
          </p>
          <input id="awnEditId" type="hidden" value="" />
          <input id="awnName" type="text" required minlength="2" maxlength="140" placeholder="Shop Name (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="awnNameBn" type="text" maxlength="180" placeholder="Bengali Name (বাংলা নাম — optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />

          <fieldset class="rounded-xl border border-[#CDE0D3] p-2.5 space-y-1.5 bg-[#F8FBF8]">
            <legend class="text-[10px] font-extrabold text-[#14532D] px-1">Shop Categories (Select 1 or more of the 6 categories) *</legend>
            <div class="grid grid-cols-2 gap-1.5">
              ${NEARBY_SERVICE_CATEGORIES.map((c, idx) => `
                <label class="flex items-center gap-1.5 text-[11px] font-bold text-[#132219] cursor-pointer">
                  <input type="checkbox" name="awnCategories" value="${escapeHtml(c.key)}" ${idx === 0 ? "checked" : ""} class="w-3.5 h-3.5 accent-[#14532D]" />
                  <span>${c.icon} ${escapeHtml(c.en)}</span>
                </label>
              `).join("")}
            </div>
          </fieldset>

          <div class="grid grid-cols-2 gap-2">
            <input id="awnPin" type="text" inputmode="numeric" maxlength="6" placeholder="6-Digit PIN (verified)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
            <input id="awnDistrict" type="text" required minlength="2" maxlength="80" value="Nadia" placeholder="District *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          </div>
          <input id="awnAddress" type="text" required minlength="3" maxlength="280" placeholder="Full Street / Village / Bazar Address *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <div class="grid grid-cols-2 gap-2">
            <input id="awnArea" type="text" maxlength="100" placeholder="Village / Locality / Block" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
            <input id="awnPhone" type="tel" maxlength="32" placeholder="Contact Number (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input id="awnWebsite" type="url" maxlength="260" placeholder="Website URL (https://...)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
            <input id="awnOpeningHours" type="text" maxlength="140" placeholder="Opening Hours (e.g. Mo-Sa 08:00-20:00)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input id="awnLat" type="number" step="any" placeholder="Latitude (e.g. 22.975)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
            <input id="awnLng" type="number" step="any" placeholder="Longitude (e.g. 88.434)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          </div>
          <textarea id="awnNotes" rows="2" maxlength="500" placeholder="Additional verified notes (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
          <div class="grid grid-cols-2 gap-2 items-center pt-1">
            <select id="awnVerificationStatus" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
              <option value="ADMIN_VERIFIED">Admin Verified</option>
              <option value="AUTO_DISCOVERED">Automatically Discovered</option>
              <option value="PENDING_REVIEW">Pending Admin Review</option>
            </select>
            <label class="flex items-center gap-2 text-xs font-bold text-[#14532D]">
              <input id="awnPublished" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
              Published (Public)
            </label>
          </div>
          <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
            Save Protected Shop Record
          </button>
        </form>

        <div class="lg:col-span-7 gv-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="text-base font-extrabold text-[#14532D]">Discovered &amp; Managed Shops (${filteredList.length} / ${counts.total})</h4>
            <span class="text-[11px] font-bold text-[#496052]">${counts.verifiedLive} Verified Live • ${counts.newDiscoveries} New OSM</span>
          </div>

          <!-- Admin Multi-Field Filters (Category, District, PIN Code, Status) -->
          <div data-admin-nearby-filters="1" class="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F8FBF8] border border-[#E2ECE5] rounded-xl p-2.5">
            <select id="adminNbFilterCat" class="px-2.5 py-1.5 rounded-lg border border-[#CDE0D3] bg-white text-[11px] font-bold">
              <option value="ALL" ${fCat === "ALL" ? "selected" : ""}>All 6 Categories</option>
              ${NEARBY_SERVICE_CATEGORIES.map((c) => `<option value="${escapeHtml(c.key)}" ${fCat === c.key ? "selected" : ""}>${escapeHtml(c.en)}</option>`).join("")}
            </select>
            <input id="adminNbFilterDistrict" type="search" value="${escapeHtml(fDist)}" placeholder="District..." class="px-2.5 py-1.5 rounded-lg border border-[#CDE0D3] bg-white text-[11px]" />
            <input id="adminNbFilterPin" type="search" maxlength="6" value="${escapeHtml(fPin)}" placeholder="PIN Code..." class="px-2.5 py-1.5 rounded-lg border border-[#CDE0D3] bg-white text-[11px]" />
            <select id="adminNbFilterStatus" class="px-2.5 py-1.5 rounded-lg border border-[#CDE0D3] bg-white text-[11px] font-bold">
              <option value="ALL" ${fStatus === "ALL" ? "selected" : ""}>All Statuses</option>
              <option value="NEW_DISCOVERIES" ${fStatus === "NEW_DISCOVERIES" ? "selected" : ""}>New Discoveries (${counts.newDiscoveries})</option>
              <option value="PENDING_REVIEW" ${fStatus === "PENDING_REVIEW" ? "selected" : ""}>Pending Review (${counts.pendingReview})</option>
              <option value="ADMIN_VERIFIED" ${fStatus === "ADMIN_VERIFIED" ? "selected" : ""}>Admin Verified</option>
              <option value="PUBLISHED" ${fStatus === "PUBLISHED" ? "selected" : ""}>Published</option>
              <option value="UNPUBLISHED" ${fStatus === "UNPUBLISHED" ? "selected" : ""}>Unpublished</option>
              <option value="SOURCE_REVIEW" ${fStatus === "SOURCE_REVIEW" ? "selected" : ""}>Source Changed/Missing (${counts.sourceReview})</option>
              <option value="ARCHIVED" ${fStatus === "ARCHIVED" ? "selected" : ""}>Archived (${counts.archived})</option>
            </select>
          </div>

          ${filteredList.length === 0 ? `
            <p class="text-xs text-[#64748B] py-4 text-center">No shops match the selected filters. Run Manual Synchronization above or add a shop manually.</p>
          ` : `
            <div class="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              ${filteredList.map((item) => {
                const badge = getVerificationBadgeMeta(item.verificationStatus);
                const pubBadge = getPublicationBadgeMeta(item);
                const catNames = (item.categories || [item.category])
                  .map((k) => NEARBY_SERVICE_CATEGORY_MAP[k]?.en || k)
                  .join(", ");
                return `
                  <div class="p-3.5 rounded-2xl border ${item.isArchived ? "bg-slate-50 border-slate-200 opacity-80" : (item.sourceMissing || item.sourceChanged ? "bg-sky-50/70 border-sky-300" : (item.verificationStatus === "PENDING_REVIEW" ? "bg-amber-50/70 border-amber-300" : "bg-[#F8FBF8] border-[#E2ECE5]"))} flex flex-col gap-2.5">
                    <div class="min-w-0 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(badge.cls)}">${escapeHtml(badge.en)}</span>
                        <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(pubBadge.cls)}">${escapeHtml(pubBadge.en)}</span>
                        <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">${escapeHtml(catNames)}</span>
                        <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[10px] font-extrabold text-[#14532D]">PIN ${escapeHtml(item.pinCode || "Not Available")}</span>
                        ${item.hasAdminOverrides ? `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-extrabold">🔒 Admin Override</span>` : ""}
                        ${item.sourceChanged ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300 text-[10px] font-extrabold">OSM Source Changed</span>` : ""}
                        ${item.sourceMissing ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-extrabold">Missing in Latest OSM</span>` : ""}
                      </div>
                      <div class="text-sm font-extrabold text-[#132219]">${escapeHtml(item.name || "Not Available")}</div>
                      <div class="text-[11px] text-[#475569]">
                        ${escapeHtml(formatDisplayField(item.address, false))} • ${escapeHtml(formatDisplayField(item.district, false))}
                        ${item.lat && item.lng ? ` • (${Number(item.lat).toFixed(4)}, ${Number(item.lng).toFixed(4)})` : ""}
                      </div>
                      <div class="text-[11px] text-[#14532D]">
                        📞 ${escapeHtml(formatDisplayField(item.phone, false))} • 🕒 ${escapeHtml(formatDisplayField(item.openingHours, false))}
                      </div>
                      <div class="text-[10px] text-[#64748B]">
                        Source: ${escapeHtml(formatDisplayField(item.dataSource, false))} • Last Synced: ${escapeHtml(formatSyncTimestamp(item.lastSyncedAt || item.updatedAt, false))}
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E2ECE5]">
                      ${!item.isArchived ? `
                        ${item.verificationStatus !== "ADMIN_VERIFIED" ? `
                          <button type="button" data-wcms-verify-nearby="${escapeHtml(item.id)}" data-status="ADMIN_VERIFIED" data-pub="1" class="px-2.5 py-1.5 rounded-lg bg-[#14532D] text-white text-[11px] font-extrabold">
                            ✓ Verify &amp; Publish
                          </button>
                        ` : `
                          <button type="button" data-wcms-verify-nearby="${escapeHtml(item.id)}" data-status="${item.osmElementId ? "AUTO_DISCOVERED" : "PENDING_REVIEW"}" data-pub="0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-extrabold">
                            Unverify
                          </button>
                        `}
                        ${item.published ? `
                          <button type="button" data-wcms-verify-nearby="${escapeHtml(item.id)}" data-status="${escapeHtml(item.verificationStatus)}" data-pub="0" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                            Unpublish
                          </button>
                        ` : (item.verificationStatus === "ADMIN_VERIFIED" || item.verificationStatus === "AUTO_DISCOVERED" ? `
                          <button type="button" data-wcms-verify-nearby="${escapeHtml(item.id)}" data-status="${escapeHtml(item.verificationStatus)}" data-pub="1" class="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                            Publish
                          </button>
                        ` : "")}
                        <button type="button" data-wcms-edit-nearby="${escapeHtml(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">Edit</button>
                        <button type="button" data-wcms-archive-nearby="${escapeHtml(item.id)}" data-next-archive="1" class="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-[11px] font-extrabold">Archive</button>
                      ` : `
                        <button type="button" data-wcms-archive-nearby="${escapeHtml(item.id)}" data-next-archive="0" class="px-2.5 py-1.5 rounded-lg bg-sky-100 text-sky-900 text-[11px] font-extrabold">Restore</button>
                      `}
                      <button type="button" data-wcms-del-nearby="${escapeHtml(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">Delete</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </div>

      <!-- 4. Synchronization History Log (/nearbySyncRuns) -->
      <div data-admin-sync-history="1" class="gv-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-sm font-extrabold text-[#14532D]">Synchronization History (${syncRuns.length})</h4>
          <span class="text-[11px] text-[#496052]">Immutable log of Scheduled Daily Cron &amp; Admin Manual OSM Syncs</span>
        </div>
        ${syncRuns.length === 0 ? `
          <p class="text-xs text-[#64748B]">No synchronization runs recorded yet. Click "Start Manual Synchronization" above to sync OpenStreetMap shops for a West Bengal PIN Code.</p>
        ` : `
          <div class="overflow-x-auto">
            <table class="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr class="border-b border-[#D9EAE0] text-[#14532D]">
                  <th class="py-2 pr-3 font-extrabold">Timestamp</th>
                  <th class="py-2 pr-3 font-extrabold">Trigger</th>
                  <th class="py-2 pr-3 font-extrabold">Area / Radius</th>
                  <th class="py-2 pr-3 font-extrabold">Status</th>
                  <th class="py-2 pr-3 font-extrabold">Discovered / New / Updated / Missing</th>
                  <th class="py-2 pr-3 font-extrabold">Error / Notes</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#EDF4EE]">
                ${syncRuns.slice(0, 15).map((run) => `
                  <tr>
                    <td class="py-2 pr-3 text-[#475569] whitespace-nowrap">${escapeHtml(formatSyncTimestamp(run.createdAt || run.completedAt, false))}</td>
                    <td class="py-2 pr-3 font-bold text-[#132219]">${escapeHtml(run.triggerType === "SCHEDULED_CRON" ? "Daily Cron" : `Manual (${run.triggeredByName || "Admin"})`)}</td>
                    <td class="py-2 pr-3 text-[#334155]">${escapeHtml(run.areaLabel || "—")} (${escapeHtml(String(run.radiusKm || 5))} km)</td>
                    <td class="py-2 pr-3">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${run.status === "SUCCESS" ? "bg-[#DCFCE7] text-[#14532D]" : (run.status === "PARTIAL" ? "bg-amber-100 text-amber-900" : "bg-rose-100 text-rose-800")}">
                        ${escapeHtml(run.status || "—")}
                      </span>
                    </td>
                    <td class="py-2 pr-3 font-semibold text-[#14532D]">
                      ${Number(run.discoveredCount || 0)} found • +${Number(run.newCount || 0)} new • ${Number(run.updatedCount || 0)} upd • ${Number(run.flaggedMissingCount || 0)} missing
                    </td>
                    <td class="py-2 pr-3 text-[11px] ${run.errorMessage ? "text-rose-800 font-semibold" : "text-[#64748B]"}">
                      ${escapeHtml(run.errorMessage || "—")}
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>

      ${renderDirectoryAuditTrailPanel(state, "NEARBY_SHOP")}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// F. ADMIN SHG DIRECTORY VERIFICATION & MANAGER (PHASE 5)
// ----------------------------------------------------------------------------
function renderAdminShgDirectorySection(state, allShgs) {
  const sorted = [...allShgs].sort((a, b) => {
    const rank = (x) => (x.verificationStatus === "PENDING_REVIEW" ? 0 : x.verificationStatus === "ADMIN_VERIFIED" ? 1 : 2);
    return rank(a) - rank(b);
  });
  const pendingCount = sorted.filter((x) => x.verificationStatus === "PENDING_REVIEW").length;
  const verifiedCount = sorted.filter((x) => x.verificationStatus === "ADMIN_VERIFIED" && x.published).length;

  return `
    <div data-admin-shg-section="1" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form id="adminShgForm" class="lg:col-span-5 gv-card p-5 space-y-2.5 h-fit">
        <div class="flex items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-[#14532D]">Add / Verify Women SHG (WB)</h4>
          <button id="awsCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel Edit</button>
        </div>
        <p class="text-[11px] text-[#496052]">
          Verify SHG registration, Village / Gram Panchayat / Block alignment &amp; contact consent before publishing publicly.
        </p>
        <input id="awsEditId" type="hidden" value="" />
        <input id="awsName" type="text" required minlength="2" maxlength="150" placeholder="SHG Name (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
        <input id="awsNameBn" type="text" maxlength="190" placeholder="SHG Bengali Name (বাংলা নাম)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <div class="grid grid-cols-2 gap-2">
          <input id="awsVillage" type="text" required minlength="2" maxlength="120" placeholder="Village / Locality *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="awsGramPanchayat" type="text" maxlength="120" placeholder="Gram Panchayat" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <input id="awsBlock" type="text" maxlength="120" placeholder="Block / Municipality" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="awsDistrict" type="text" required minlength="2" maxlength="80" placeholder="District * (e.g., Nadia)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <input id="awsState" type="text" required minlength="2" maxlength="60" value="West Bengal" placeholder="State * (e.g., West Bengal)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="awsPin" type="text" inputmode="numeric" required maxlength="6" pattern="[1-9][0-9]{5}" placeholder="6-Digit PIN *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
        </div>
        <input id="awsAddress" type="text" required minlength="3" maxlength="280" placeholder="Full Address *" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <div class="grid grid-cols-2 gap-2">
          <input id="awsContactName" type="text" maxlength="80" placeholder="Leader / Contact Name" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="awsContactPhone" type="tel" maxlength="32" placeholder="Verified Contact Phone" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <input id="awsActivities" type="text" required placeholder="Main Activities (comma-separated, e.g., Vegetables, Pickles) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input id="awsServices" type="text" placeholder="Products / Services Offered (comma-separated)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <textarea id="awsEnterprise" rows="2" maxlength="600" placeholder="Women Entrepreneurship &amp; Product Details" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <div class="grid grid-cols-2 gap-2">
          <input id="awsLat" type="number" step="any" placeholder="Latitude (optional, e.g. 22.975)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="awsLng" type="number" step="any" placeholder="Longitude (optional, e.g. 88.434)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <select id="awsGovtSupport" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${SHG_GOVT_SUPPORT_OPTIONS.map((opt) => {
            const label = typeof opt === "string" ? opt : (opt?.en || "");
            return `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`;
          }).join("")}
        </select>
        <label class="flex items-center gap-2 text-xs font-bold text-[#14532D] pt-1">
          <input id="awsPublished" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
          Mark Admin Verified &amp; Publish immediately
        </label>
        <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-fuchsia-800 hover:bg-fuchsia-900 text-white text-sm font-extrabold">
          Save Verified SHG
        </button>
      </form>

      <div class="lg:col-span-7 gv-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-[#14532D]">SHG Verification Queue &amp; Directory (${sorted.length})</h4>
          <span class="text-[11px] font-bold text-[#496052]">${pendingCount} Pending • ${verifiedCount} Verified Live</span>
        </div>

        ${sorted.length === 0 ? `
          <p class="text-xs text-[#64748B]">No Self Help Groups listed yet. Add a verified West Bengal women SHG using the form on the left, or approve contributor SHG submissions here.</p>
        ` : `
          <div class="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            ${sorted.map((shg) => {
              const badge = getVerificationBadgeMeta(shg.verificationStatus);
              const locParts = [shg.village || shg.area, shg.gramPanchayat ? `GP: ${shg.gramPanchayat}` : "", shg.block ? `Block: ${shg.block}` : ""].filter(Boolean);
              const productsList = Array.isArray(shg.products) && shg.products.length ? shg.products : (Array.isArray(shg.services) ? shg.services : []);
              return `
                <div class="p-3.5 rounded-2xl border ${shg.verificationStatus === "PENDING_REVIEW" ? "bg-amber-50/70 border-amber-300" : "bg-[#F8FBF8] border-[#E2ECE5]"} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(badge.cls)}">${escapeHtml(badge.en)}</span>
                      <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[10px] font-extrabold text-[#14532D]">PIN ${escapeHtml(shg.pinCode || "")}</span>
                      <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">${escapeHtml(shg.district || "")}</span>
                      ${shg.approvalStatus ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">${escapeHtml(shg.approvalStatus)}</span>` : ""}
                      ${shg.published ? `<span class="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-[10px] font-extrabold">Public Live</span>` : `<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">Hidden</span>`}
                      ${Number.isFinite(Number(shg.lat)) && Number.isFinite(Number(shg.lng)) ? `<span class="px-2 py-0.5 rounded-full bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 text-[10px] font-bold">OSM Map Pin</span>` : ""}
                    </div>
                    <div class="text-sm font-extrabold text-[#132219]">${escapeHtml(shg.shgName || "")}</div>
                    <div class="text-[11px] text-[#475569]">${escapeHtml(locParts.join(" • ") || shg.address || "")}${shg.address ? ` — ${escapeHtml(shg.address)}` : ""}</div>
                    ${Array.isArray(shg.activities) && shg.activities.length ? `<div class="text-[10px] font-bold text-fuchsia-900">Activities: ${escapeHtml(shg.activities.join(", "))}</div>` : ""}
                    ${productsList.length ? `<div class="text-[10px] text-[#334155]">Products/Services: ${escapeHtml(productsList.join(", "))}</div>` : ""}
                    ${shg.govtSupport ? `<div class="text-[10px] text-[#14532D]">Support: ${escapeHtml(shg.govtSupport)}</div>` : ""}
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    ${!(shg.verificationStatus === "ADMIN_VERIFIED" && shg.published) ? `
                      <button type="button" data-wcms-verify-shg="${escapeHtml(shg.id)}" data-status="ADMIN_VERIFIED" data-pub="1" class="px-2.5 py-1.5 rounded-lg bg-[#14532D] text-white text-[11px] font-extrabold">
                        ✓ Verify &amp; Publish
                      </button>
                    ` : `
                      <button type="button" data-wcms-verify-shg="${escapeHtml(shg.id)}" data-status="ADMIN_VERIFIED" data-pub="0" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                        Unpublish
                      </button>
                    `}
                    ${shg.verificationStatus !== "REJECTED" ? `
                      <button type="button" data-wcms-verify-shg="${escapeHtml(shg.id)}" data-status="REJECTED" data-pub="0" class="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-extrabold">
                        Reject
                      </button>
                    ` : ""}
                    <button type="button" data-wcms-edit-shg="${escapeHtml(shg.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">Edit</button>
                    <button type="button" data-wcms-del-shg="${escapeHtml(shg.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">Delete</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      ${renderDirectoryAuditTrailPanel(state, "SHG")}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// G. IMMUTABLE DIRECTORY SUBMISSIONS & ADMIN APPROVAL AUDIT TRAIL
// ----------------------------------------------------------------------------
function renderDirectoryAuditTrailPanel(state, entityTypeFilter) {
  const allLogs = Array.isArray(state.directoryAuditLogs) ? state.directoryAuditLogs : [];
  const filtered = entityTypeFilter
    ? allLogs.filter((l) => l.entityType === entityTypeFilter)
    : allLogs;
  const visible = filtered.slice(0, 25);

  const actionMeta = (action) => {
    switch (action) {
      case "ADMIN_APPROVED":
        return "bg-emerald-50 text-emerald-900 border-emerald-200";
      case "ADMIN_PUBLISHED":
        return "bg-green-50 text-green-900 border-green-200";
      case "ADMIN_UNPUBLISHED":
        return "bg-amber-50 text-amber-900 border-amber-200";
      case "ADMIN_REJECTED":
      case "ADMIN_DELETED":
        return "bg-rose-50 text-rose-900 border-rose-200";
      case "ADMIN_UPDATED":
        return "bg-sky-50 text-sky-900 border-sky-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return `
    <div data-directory-audit-trail="${escapeHtml(entityTypeFilter || "ALL")}" class="lg:col-span-12 gv-card p-5 space-y-3 border border-[#D8E7DC]">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 class="text-sm font-extrabold text-[#14532D]">
            Immutable Submissions &amp; Admin Approval Audit Trail (${filtered.length})
          </h4>
          <p class="text-[11px] text-[#496052]">
            Append-only log in Firestore (<code>/directoryAuditLogs</code>) recording community submissions, Admin verifications, publishes, unpublishes, rejections, and deletions.
          </p>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-extrabold">
          ${entityTypeFilter === "SHG" ? "SHG Directory Log" : "Nearby Services Log"}
        </span>
      </div>

      ${visible.length === 0 ? `
        <p class="text-xs text-[#64748B]">No audit events recorded yet for this directory. Every submission and Admin review action is logged automatically.</p>
      ` : `
        <div class="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
          ${visible.map((log) => {
            const dt = log.createdAtMs ? new Date(log.createdAtMs).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";
            return `
              <div class="p-2.5 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${actionMeta(log.action)}">${escapeHtml(log.action || "")}</span>
                  <span class="font-extrabold text-[#132219]">${escapeHtml(log.entityName || log.entityId || "")}</span>
                  ${log.pinCode ? `<span class="px-1.5 py-0.5 rounded bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">PIN ${escapeHtml(log.pinCode)}</span>` : ""}
                  ${log.summary ? `<span class="text-[#475569]">— ${escapeHtml(log.summary)}</span>` : ""}
                </div>
                <div class="text-[10px] text-[#64748B] shrink-0">
                  ${escapeHtml(log.actorName || "User")}${dt ? ` • ${escapeHtml(dt)}` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// PHASE 4: ADMIN WOMEN SUCCESS STORIES MODERATION & MANAGEMENT STUDIO
// ----------------------------------------------------------------------------
function renderAdminWomenStoriesSection(state, allStories) {
  const cms = state.womenCms || {};
  const filterStatus = cms.storyStatusFilter || "ALL";
  const search = String(cms.storySearch || "").trim().toLowerCase();
  const editingId = cms.editingStoryId || "";
  const editingStory = editingId ? allStories.find((s) => s.id === editingId) : null;

  const counts = {
    ALL: allStories.length,
    PENDING: allStories.filter((s) => getStoryModerationMeta(s).code === "PENDING").length,
    APPROVED: allStories.filter((s) => getStoryModerationMeta(s).code === "APPROVED").length,
    DRAFT: allStories.filter((s) => getStoryModerationMeta(s).code === "DRAFT").length,
    REJECTED_OR_HIDDEN: allStories.filter((s) => {
      const c = getStoryModerationMeta(s).code;
      return c === "REJECTED" || c === "HIDDEN";
    }).length
  };

  const filtered = allStories.filter((s) => {
    const meta = getStoryModerationMeta(s);
    if (filterStatus === "PENDING" && meta.code !== "PENDING") return false;
    if (filterStatus === "APPROVED" && meta.code !== "APPROVED") return false;
    if (filterStatus === "DRAFT" && meta.code !== "DRAFT") return false;
    if (filterStatus === "REJECTED_OR_HIDDEN" && meta.code !== "REJECTED" && meta.code !== "HIDDEN") return false;
    if (!search) return true;
    const catMeta = getStoryCategoryMeta(s.storyCategory || "GENERAL");
    const hay = [s.title, s.body, s.authorName, s.location, s.district, catMeta.en, catMeta.bn, meta.code]
      .filter(Boolean).join(" ").toLowerCase();
    return hay.includes(search);
  });

  const editModCode = editingStory ? getStoryModerationMeta(editingStory).code : "APPROVED";
  const effectivePreview = cms.storyImageRemoved
    ? ""
    : (cms.storyPendingPreviewUrl || editingStory?.imageUrl || "");

  return `
    <div data-admin-women-stories="1" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left Column: Admin Create / Full Edit Form -->
      <form id="adminWomenStoryForm" class="lg:col-span-5 gv-card p-5 space-y-3 h-fit border border-[#CDE0D3]">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h4 id="awsFormTitle" class="text-base font-extrabold text-[#14532D]">
              ${editingStory ? "Edit & Moderate Success Story" : "Add Official Women Success Story"}
            </h4>
            <p class="text-[11px] text-[#496052]">
              ${editingStory
                ? "Edit content, photo, category, or moderation state. Original author ownership is preserved."
                : "Publish a verified Admin story directly or save as Draft."}
            </p>
          </div>
          ${editingStory ? `
            <button type="button" id="awsCancelEdit" class="text-xs font-extrabold text-rose-600 hover:underline shrink-0">
              Cancel Edit
            </button>
          ` : ""}
        </div>

        <input id="awsEditId" type="hidden" value="${escapeHtml(editingStory?.id || "")}" />

        <label class="block">
          <span class="text-xs font-bold text-[#132219]">Story Title *</span>
          <input id="awsTitle" type="text" required minlength="3" maxlength="140" value="${escapeHtml(editingStory?.title || "")}" placeholder="e.g., Organic Vegetable Cluster Led by Nadia Women SHG" class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
        </label>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label class="block">
            <span class="text-xs font-bold text-[#132219]">Author Name *</span>
            <input id="awsAuthorName" type="text" required minlength="2" maxlength="80" value="${escapeHtml(editingStory?.authorName || state.userProfile?.displayName || state.user?.displayName || "Admin Editorial")}" class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#132219]">Location *</span>
            <input id="awsLocation" type="text" required minlength="2" maxlength="120" value="${escapeHtml(editingStory?.location || editingStory?.district || "")}" placeholder="Village / District / State" class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label class="block">
            <span class="text-xs font-bold text-[#132219]">Story Category *</span>
            <select id="awsCategory" required class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white">
              ${WOMEN_STORY_CATEGORIES.map((c) => `
                <option value="${escapeHtml(c.key)}" ${(editingStory?.storyCategory || "CROP_FARMING") === c.key ? "selected" : ""}>
                  ${escapeHtml(c.en)}
                </option>
              `).join("")}
            </select>
          </label>

          <label class="block">
            <span class="text-xs font-bold text-[#132219]">Moderation &amp; Visibility *</span>
            <select id="awsModStatus" required class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white font-semibold">
              <option value="APPROVED_ACTIVE" ${(editModCode === "APPROVED") ? "selected" : ""}>Approved &amp; Publicly Visible</option>
              <option value="PENDING" ${editModCode === "PENDING" ? "selected" : ""}>Pending Review (Hidden)</option>
              <option value="DRAFT" ${editModCode === "DRAFT" ? "selected" : ""}>Draft (Hidden)</option>
              <option value="REJECTED" ${editModCode === "REJECTED" ? "selected" : ""}>Rejected / Changes Requested (Hidden)</option>
              <option value="APPROVED_HIDDEN" ${editModCode === "HIDDEN" ? "selected" : ""}>Hidden / Unpublished by Admin</option>
            </select>
          </label>
        </div>

        <label class="block">
          <span class="text-xs font-bold text-[#132219]">Story Content * (max 3,000 chars)</span>
          <textarea id="awsBody" rows="5" required minlength="5" maxlength="3000" placeholder="Write the full inspiring success story..." class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white">${escapeHtml(editingStory?.body || "")}</textarea>
        </label>

        <label class="block">
          <span class="text-xs font-bold text-[#132219]">Admin Moderation / Review Note (Optional — visible to author if rejected)</span>
          <input id="awsModNote" type="text" maxlength="300" value="${escapeHtml(editingStory?.moderationNote || "")}" placeholder="e.g., Please remove personal phone number and resubmit." class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
        </label>

        <div class="space-y-2">
          <span class="block text-xs font-bold text-[#132219]">Story Image (Optional — JPG/PNG/WEBP, max 5 MB)</span>
          <input id="awsImageInput" type="file" accept="image/jpeg,image/png,image/webp" class="block w-full text-xs text-[#496052] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-[#ECFDF5] file:text-[#14532D] border border-[#CDE0D3] rounded-xl p-1.5 bg-white" />
          ${cms.storyImageError ? `<p class="text-[11px] font-bold text-rose-700">${escapeHtml(cms.storyImageError)}</p>` : ""}
          ${effectivePreview ? `
            <div class="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#CDE0D3]">
              <img src="${escapeHtml(effectivePreview)}" alt="Admin story preview" class="w-20 h-14 rounded-lg object-cover border border-[#CDE0D3]" />
              <div class="flex-1 min-w-0 text-[11px] text-[#496052] truncate">
                ${escapeHtml(cms.storyPendingFileName || "Attached story image")}
              </div>
              <button type="button" id="awsClearImage" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-extrabold">
                Remove
              </button>
            </div>
          ` : ""}
        </div>

        <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold transition-colors">
          ${editingStory ? "Save Story Changes" : "Save Success Story"}
        </button>
      </form>

      <!-- Right Column: Moderation Queue & All Stories Manager -->
      <div class="lg:col-span-7 space-y-3">
        <div class="gv-card p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
              Submitted &amp; Published Women Success Stories (${filtered.length})
            </h4>
            <input id="awsSearch" type="search" value="${escapeHtml(cms.storySearch || "")}" placeholder="Search stories, authors, locations..." class="w-full sm:w-64 px-3 py-1.5 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
          </div>

          <div class="flex flex-wrap gap-1.5">
            ${[
              ["ALL", `All (${counts.ALL})`],
              ["PENDING", `Pending Approval (${counts.PENDING})`],
              ["APPROVED", `Approved / Public (${counts.APPROVED})`],
              ["DRAFT", `Drafts (${counts.DRAFT})`],
              ["REJECTED_OR_HIDDEN", `Rejected / Hidden (${counts.REJECTED_OR_HIDDEN})`]
            ].map(([k, lbl]) => `
              <button
                type="button"
                data-wcms-story-filter="${k}"
                class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                  filterStatus === k
                    ? (k === "PENDING" ? "bg-amber-600 text-white" : "bg-[#14532D] text-white")
                    : "bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#CDE0D3] text-[#14532D]"
                }"
              >${escapeHtml(lbl)}</button>
            `).join("")}
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div class="gv-card p-8 text-center text-xs sm:text-sm text-[#496052]">
            No Women Success Stories match this filter yet.
          </div>
        ` : `
          <div class="space-y-3">
            ${filtered.map((s) => {
              const modMeta = getStoryModerationMeta(s);
              const catMeta = getStoryCategoryMeta(s.storyCategory || "GENERAL");
              const safeImg = s.imageUrl ? safeUrl(s.imageUrl) : "";
              const loc = String(s.location || s.district || "").trim();
              const dt = formatDateShort(s.createdAtMs || s.updatedAtMs);
              const isSelected = editingId === s.id;
              return `
                <article class="gv-card p-4 space-y-2.5 border ${isSelected ? "border-2 border-[#14532D]" : "border-[#CDE0D3]"}">
                  <div class="flex flex-col sm:flex-row gap-3">
                    ${safeImg ? `
                      <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(s.title || "")}" class="w-full sm:w-28 h-24 rounded-xl object-cover border border-[#CDE0D3] shrink-0" />
                    ` : ""}
                    <div class="flex-1 min-w-0 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${modMeta.badgeClass}">
                          ${escapeHtml(modMeta.labelEn)}
                        </span>
                        <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-bold">
                          ${escapeHtml(catMeta.en)}
                        </span>
                        ${!s.moderationStatus ? `
                          <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-bold">
                            Legacy Admin Story
                          </span>
                        ` : ""}
                      </div>
                      <h5 class="text-sm font-extrabold text-[#14532D]">${escapeHtml(s.title || "")}</h5>
                      <div class="text-[11px] font-semibold text-[#496052]">
                        👤 ${escapeHtml(s.authorName || "Member")}${loc ? ` • 📍 ${escapeHtml(loc)}` : ""}${dt ? ` • 🗓 ${escapeHtml(dt)}` : ""}
                      </div>
                      <p class="text-xs text-[#1F2F25] line-clamp-3 whitespace-pre-line">${escapeHtml(String(s.body || "").slice(0, 260))}${String(s.body || "").length > 260 ? "…" : ""}</p>
                      ${s.moderationNote ? `
                        <div class="text-[11px] text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
                          <strong>Note:</strong> ${escapeHtml(s.moderationNote)}
                        </div>
                      ` : ""}
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E6EFE9]">
                    ${!modMeta.isPublic ? `
                      <button type="button" data-wcms-mod-story="${escapeHtml(s.id)}" data-next-mod="APPROVED" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
                        ✓ Approve &amp; Publish
                      </button>
                    ` : `
                      <button type="button" data-wcms-hide-story="${escapeHtml(s.id)}" class="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold">
                        Hide / Unpublish
                      </button>
                    `}
                    ${modMeta.code !== "REJECTED" ? `
                      <button type="button" data-wcms-mod-story="${escapeHtml(s.id)}" data-next-mod="REJECTED" class="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-extrabold">
                        Reject
                      </button>
                    ` : ""}
                    <button type="button" data-wcms-edit-story="${escapeHtml(s.id)}" class="px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                      Edit
                    </button>
                    ${safeImg ? `
                      <button type="button" data-wcms-remove-story-img="${escapeHtml(s.id)}" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
                        Remove Image
                      </button>
                    ` : ""}
                    <button type="button" data-wcms-del-story="${escapeHtml(s.id)}" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold ml-auto">
                      Delete
                    </button>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        `}
      </div>
    </div>
  `;
}

