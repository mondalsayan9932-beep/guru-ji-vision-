// ============================================================================
// GURU JI VISION — WOMEN FARMER ZONE UI (PHASE 1 ORGANIZED ARCHITECTURE)
// ============================================================================
// Module: Women Farmer Zone | নারী কৃষক সহায়তা কেন্দ্র
// Exact 9-Feature Order:
//   1. Women Eligibility Schemes (Agriculture + Rural Non-Agriculture, EN/BN)
//   2. Official Helpline (5 Verified Categories + Women Rights Reference)
//   3. Discussion Posts (Isolated WOMEN_FARMER Board, Comments, Moderation)
//   4. Nearby Services (Existing 6-Category PIN & OSM Directory — Preserved)
//   5. SHG Search – Women Self Help Groups (Existing Directory — Preserved)
//   6. Women Agriculture Training (Existing Learning Centre + Video Library)
//   7. Women Agri-Entrepreneurship (All 10 Required Focus Areas)
//   8. Women Success Stories (Reusing WOMEN_FARMER SUCCESS_STORIES Posts)
//   9. Expert Guidance (4 Categories, Real Configured Advisors & Consultations)
//
// Strict Section-Wise Isolation:
// - Zone Home displays ONLY the 9 ordered feature navigation cards (+ header,
//   IYWF banner, and Common Services).
// - Opening ANY feature shows ONLY that feature + "← Back to Women Farmer Zone"
//   bar (no unrelated tabs, dashboard cards, or unrelated Common Services).
// - Strict XSS escaping via escapeHtml / safeUrl; zero fabricated data.
// ============================================================================

import { escapeHtml, formatDateShort, safeUrl } from "./calculators.js";
import { getAllStatesList } from "./india-mandi-directory.js";
import { renderSharedCommonModulesSection, renderZoneTopNavBar } from "./ui-public.js";
import { renderConsultationChatRoom } from "./ui-private.js";
import { renderFeatureNavGrid } from "./zone-nav-card.js";
import {
  SCHEME_CATEGORIES,
  SCHEME_CATEGORY_MAP,
  evaluateSchemeVerification
} from "./govt-schemes-data.js";
import {
  INTERNATIONAL_WOMEN_FARMER_BANNER,
  WOMEN_DISCUSSION_CATEGORIES,
  WOMEN_DISCUSSION_POST_CATEGORIES,
  WOMEN_EXPERT_CATEGORIES,
  WOMEN_FARMER_RIGHTS_INFO,
  WOMEN_HELPLINE_CATEGORIES,
  WOMEN_OFFICIAL_HELPLINES,
  WOMEN_RURAL_NON_AGRI_SCHEMES,
  WOMEN_STORY_CATEGORIES,
  buildCommentThreads,
  filterWomenDiscussions,
  filterWomenSuccessStories,
  getAdvisorsForWomenCategory,
  getDiscussionCategoryMeta,
  getStoryCategoryMeta,
  getStoryModerationMeta,
  getWomenFarmerSchemes,
  getWomenNonAgriSchemes,
  mergeWomenSuccessStories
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

function normalizeActiveTab(rawTab) {
  const tab = String(rawTab || "dashboard");
  if (tab === "learning" || tab === "videos") return "training";
  if (tab === "rights") return "helpline";
  const valid = new Set([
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
  return valid.has(tab) ? tab : "dashboard";
}

const WF_SECTION_META = {
  schemes: {
    num: 1,
    en: "Women Eligibility Schemes",
    bn: "নারীদের যোগ্য সরকারি প্রকল্প",
    descEn: "Agriculture & Rural Non-Agriculture verified schemes in Bengali and English.",
    descBn: "কৃষি ও গ্রামীণ নারীদের যোগ্য অ-কৃষি সরকারি প্রকল্প (বাংলা ও English)।"
  },
  helpline: {
    num: 2,
    en: "Official Helpline",
    bn: "সরকারি হেল্পলাইন ও সহায়তা",
    descEn: "Verified national & state helplines categorized for quick emergency and support calls.",
    descBn: "নারী সুরক্ষা, কৃষি, সরকারি প্রকল্প, স্বাস্থ্য-জরুরি এবং SHG সহায়তার যাচাইকৃত সরকারি হেল্পলাইন।"
  },
  discussion: {
    num: 3,
    en: "Discussion Posts",
    bn: "আলোচনা বোর্ড (Discussion Posts)",
    descEn: "Dedicated Women Farmer discussion board — ask questions, share tips & reply safely.",
    descBn: "নারী কৃষকদের নিজস্ব আলোচনা বোর্ড — বাংলা বা English-এ প্রশ্ন করুন ও অভিজ্ঞতা শেয়ার করুন।"
  },
  nearby: {
    num: 4,
    en: "Nearby Services",
    bn: "নিকটবর্তী পরিষেবা (Nearby Services)",
    descEn: "Find local medical, fertilizer, seed, pesticide, grocery & agri-equipment shops by PIN code.",
    descBn: "পিন কোড ও ম্যাপের সাহায্যে ৬ ধরনের নিকটবর্তী স্থানীয় দোকান খুঁজুন।"
  },
  shg: {
    num: 5,
    en: "SHG Search – Women Self Help Groups",
    bn: "SHG অনুসন্ধান – নারী স্বনির্ভর গোষ্ঠী",
    descEn: "Discover verified Women Self Help Groups by PIN code, village, Gram Panchayat, block & district.",
    descBn: "পিন কোড, গ্রাম, পঞ্চায়েত, ব্লক ও জেলা অনুযায়ী নারী স্বনির্ভর গোষ্ঠী (SHG) খুঁজুন।"
  },
  training: {
    num: 6,
    en: "Women Agriculture Training",
    bn: "নারী কৃষি প্রশিক্ষণ ও ভিডিও লার্নিং",
    descEn: "Structured KVK/ATMA learning guides and curated agricultural training videos.",
    descBn: "KVK/ATMA কৃষি প্রশিক্ষণ গাইড এবং বাংলা ও ইংরেজি শিক্ষামূলক ভিডিও লাইব্রেরি।"
  },
  enterprise: {
    num: 7,
    en: "Women Agri-Entrepreneurship",
    bn: "নারী কৃষি-উদ্যোক্তা ও ক্ষুদ্র ব্যবসা",
    descEn: "10 practical pathways from agribusiness ideas & food processing to SHG enterprises & markets.",
    descBn: "কৃষি ব্যবসার ধারণা, খাদ্য প্রক্রিয়াকরণ, নার্সারি, মাশরুম, SHG উদ্যোগ, পরিকল্পনা ও বাজারের ১০টি ক্ষেত্র।"
  },
  stories: {
    num: 8,
    en: "Women Success Stories",
    bn: "নারী কৃষকদের সাফল্যের গল্প",
    descEn: "Inspiring real journeys shared by women farmers, SHGs, and rural agri-leaders.",
    descBn: "নারী কৃষক, স্বনির্ভর গোষ্ঠী ও গ্রামীণ কৃষি উদ্যোক্তাদের বাস্তব সাফল্যের গল্প পড়ুন ও শেয়ার করুন।"
  },
  expert: {
    num: 9,
    en: "Expert Guidance",
    bn: "বিশেষজ্ঞ পরামর্শ (Expert Guidance)",
    descEn: "Connect with configured agricultural advisors for crops, entrepreneurship, schemes & training.",
    descBn: "কৃষি, উদ্যোক্তা উন্নয়ন, সরকারি প্রকল্প ও প্রশিক্ষণ বিষয়ে নিযুক্ত বিশেষজ্ঞদের সরাসরি পরামর্শ নিন।"
  }
};

function renderBilingualBar(lang, lightSurface = false) {
  return `
    <div class="inline-flex items-center gap-1 ${
      lightSurface
        ? "bg-[#EDF4EE] border border-[#CDE0D3]"
        : "bg-white/15 border border-white/25"
    } p-1 rounded-xl shrink-0" role="group" aria-label="Language Switcher">
      <button type="button" data-wf-lang="BN" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold transition-colors ${
        lang === "BN"
          ? (lightSurface ? "bg-[#14532D] text-white shadow-sm" : "bg-white text-[#14532D] shadow-sm")
          : (lightSurface ? "text-[#14532D] hover:bg-white" : "text-white hover:bg-white/15")
      }">বাংলা</button>
      <button type="button" data-wf-lang="EN" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold transition-colors ${
        lang === "EN"
          ? (lightSurface ? "bg-[#14532D] text-white shadow-sm" : "bg-white text-[#14532D] shadow-sm")
          : (lightSurface ? "text-[#14532D] hover:bg-white" : "text-white hover:bg-white/15")
      }">English</button>
    </div>
  `;
}

function renderInternationalBanner(lang) {
  const b = INTERNATIONAL_WOMEN_FARMER_BANNER;
  const bn = lang === "BN";
  const faoUrl = safeUrl(b.officialUrl);
  return `
    <section data-wf-banner="iywf-2026" class="rounded-3xl border border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 via-rose-50/70 to-emerald-50/80 p-4 sm:p-5 space-y-2 shadow-sm">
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
    </section>
  `;
}

// ----------------------------------------------------------------------------
// WOMEN FARMER ZONE HOME — EXACT 9 FEATURES IN EXACT ORDER (1 → 9)
// ----------------------------------------------------------------------------
function renderWomenZoneHomeGrid(state, lang, stats) {
  const bn = lang === "BN";
  const totalAllSchemes = stats.totalAgriSchemes + stats.totalNonAgriSchemes;

  // STRICT REQUIRED ORDER (1 to 9):
  const featureCards = [
    {
      icon: "landmark",
      accent: "fuchsia",
      featured: true,
      badge: bn
        ? `১ • ${totalAllSchemes}টি প্রকল্প (কৃষি + গ্রামীণ)`
        : `1 • ${totalAllSchemes} Schemes (Agri + Rural)`,
      title: bn ? "নারীদের যোগ্য সরকারি প্রকল্প (Women Eligibility Schemes)" : "Women Eligibility Schemes",
      subtitle: bn
        ? "কৃষি প্রকল্প ও গ্রামীণ নারীদের যোগ্য অ-কৃষি প্রকল্প — বাংলা ও English-এ সহজ তথ্য।"
        : "Verified Agriculture & Rural Women Non-Agriculture schemes with Bengali/English switch.",
      attrs: { "data-wf-tab": "schemes", "data-wf-feature-order": "1" }
    },
    {
      icon: "phoneCall",
      accent: "rose",
      badge: bn ? `২ • ৫টি বিভাগ • ${WOMEN_OFFICIAL_HELPLINES.length}টি যোগাযোগ` : `2 • 5 Categories • ${WOMEN_OFFICIAL_HELPLINES.length} Contacts`,
      title: bn ? "সরকারি হেল্পলাইন (Official Helpline)" : "Official Helpline",
      subtitle: bn
        ? "নারী হেল্পলাইন (১৮১), কিষাণ কল সেন্টার (১৮০০-১৮০-১৫৫১), স্বাস্থ্য (১১২/১০৮) ও SHG সহায়তা।"
        : "Categorized verified helplines: Women (181), Agriculture, Schemes, Health/Emergency (112/108) & SHG.",
      attrs: { "data-wf-tab": "helpline", "data-wf-feature-order": "2" }
    },
    {
      icon: "messageSquare",
      accent: "emerald",
      badge: bn ? `৩ • ${stats.discussionCount}টি আলোচনা` : `3 • ${stats.discussionCount} Posts`,
      title: bn ? "আলোচনা বোর্ড (Discussion Posts)" : "Discussion Posts",
      subtitle: bn
        ? "ফসল, রোগ-পোকা, প্রকল্প ও চাষের অভিজ্ঞতা নিয়ে নারী কৃষকদের স্বতন্ত্র আলোচনা বোর্ড।"
        : "Dedicated Women Farmer discussion board for questions, farming tips, comments & replies.",
      attrs: { "data-wf-tab": "discussion", "data-wf-feature-order": "3" }
    },
    {
      icon: "mapPin",
      accent: "teal",
      featured: true,
      badge: bn ? "৪ • ৬টি দোকান বিভাগ • পিন কোড ও ম্যাপ" : "4 • 6 Shop Categories • PIN & Map",
      title: bn ? "নিকটবর্তী পরিষেবা (Nearby Services)" : "Nearby Services",
      subtitle: bn
        ? "ওষুধ, সার, বীজ, কীটনাশক, মুদিখানা ও কৃষি যন্ত্রপাতির স্থানীয় দোকান খুঁজুন।"
        : "Find nearby Medical, Fertilizer, Seed, Pesticide, Grocery & Agri-Equipment shops.",
      attrs: { "data-wf-tab": "nearby", "data-wf-feature-order": "4" }
    },
    {
      icon: "users",
      accent: "violet",
      badge: bn ? "৫ • স্বনির্ভর গোষ্ঠী (SHG)" : "5 • Self Help Groups",
      title: bn ? "SHG অনুসন্ধান – নারী স্বনির্ভর গোষ্ঠী" : "SHG Search – Women Self Help Groups",
      subtitle: bn
        ? "পিন কোড, গ্রাম, পঞ্চায়েত, ব্লক ও জেলা অনুযায়ী যাচাইকৃত নারী স্বনির্ভর গোষ্ঠী খুঁজুন।"
        : "Search verified Women Self Help Groups by PIN code, village, block & district.",
      attrs: { "data-wf-tab": "shg", "data-wf-feature-order": "5" }
    },
    {
      icon: "graduationCap",
      accent: "sky",
      badge: bn
        ? `৬ • ${stats.totalLearning}টি গাইড ও ${stats.totalVideos}টি ভিডিও`
        : `6 • ${stats.totalLearning} Guides & ${stats.totalVideos} Videos`,
      title: bn ? "নারী কৃষি প্রশিক্ষণ (Women Agriculture Training)" : "Women Agriculture Training",
      subtitle: bn
        ? "KVK/ATMA প্রশিক্ষণ গাইড, কৃষি সখী পাঠ্য এবং বাংলা-ইংরেজি কৃষি ভিডিও লাইব্রেরি।"
        : "KVK/ATMA training guides, practical farming pillars & curated YouTube video library.",
      attrs: { "data-wf-tab": "training", "data-wf-feature-order": "6" }
    },
    {
      icon: "briefcase",
      accent: "orange",
      badge: bn ? "৭ • ১০টি উদ্যোক্তা ক্ষেত্র" : "7 • 10 Enterprise Areas",
      title: bn ? "নারী কৃষি-উদ্যোক্তা (Women Agri-Entrepreneurship)" : "Women Agri-Entrepreneurship",
      subtitle: bn
        ? "খাদ্য প্রক্রিয়াকরণ, নার্সারি, মাশরুম, SHG ব্যবসা, পরিকল্পনা, ঋণ ও বাজারের সুযোগ।"
        : "Agribusiness ideas, food processing, nursery, mushroom, SHG units, planning & markets.",
      attrs: { "data-wf-tab": "enterprise", "data-wf-feature-order": "7" }
    },
    {
      icon: "award",
      accent: "amber",
      badge: bn ? `৮ • ${stats.storiesCount}টি সাফল্যের গল্প` : `8 • ${stats.storiesCount} Stories`,
      title: bn ? "নারী কৃষকদের সাফল্যের গল্প (Women Success Stories)" : "Women Success Stories",
      subtitle: bn
        ? "নারী কৃষক ও স্বনির্ভর গোষ্ঠীর অনুপ্রেরণামূলক বাস্তব সাফল্যের গল্প পড়ুন ও শেয়ার করুন।"
        : "Read and share real achievements of women farmers, SHGs & rural agri-entrepreneurs.",
      attrs: { "data-wf-tab": "stories", "data-wf-feature-order": "8" }
    },
    {
      icon: "userCheck",
      accent: "indigo",
      badge: bn
        ? `৯ • ${stats.advisorCount} জন নিযুক্ত বিশেষজ্ঞ`
        : `9 • ${stats.advisorCount} Configured Advisors`,
      title: bn ? "বিশেষজ্ঞ পরামর্শ (Expert Guidance)" : "Expert Guidance",
      subtitle: bn
        ? "কৃষি, উদ্যোক্তা উন্নয়ন, সরকারি প্রকল্প ও প্রশিক্ষণ বিষয়ে সরাসরি বিশেষজ্ঞের কাছে প্রশ্ন করুন।"
        : "Ask configured agricultural advisors about crops, entrepreneurship, schemes & training.",
      attrs: { "data-wf-tab": "expert", "data-wf-feature-order": "9" }
    }
  ];

  return `
    <section data-wf-home-features="1" class="space-y-3" aria-label="Women Farmer Zone Features">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <h3 class="text-sm sm:text-base font-extrabold text-[#14532D]">
          ${bn ? "নারী কৃষক জোনের ৯টি মূল পরিষেবা" : "Women Farmer Zone — 9 Core Services"}
        </h3>
        <span class="text-[11px] font-bold text-[#496052]">
          ${bn ? "যেকোনো কার্ডে ট্যাপ করে বিভাগটি খুলুন" : "Tap any card to open its dedicated view"}
        </span>
      </div>
      ${renderFeatureNavGrid(featureCards, {
        zone: "women",
        columnsClass: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5"
      })}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// 1. WOMEN ELIGIBILITY SCHEMES (AGRICULTURE + RURAL NON-AGRICULTURE + EN/BN)
// ----------------------------------------------------------------------------
function renderSchemeCard(scheme, classification, lang, isNonAgri = false) {
  const bn = lang === "BN";
  const verif = evaluateSchemeVerification(scheme);
  const catMeta = isNonAgri
    ? { en: scheme.categoryLabelEn || "Rural Women Scheme", bn: scheme.categoryLabelBn || "গ্রামীণ নারী প্রকল্প" }
    : (SCHEME_CATEGORY_MAP[scheme.category] || { en: scheme.category || "Agriculture", bn: scheme.category || "কৃষি" });
  const portalUrl = safeUrl(scheme.officialPortalUrl || scheme.officialSourceUrl);
  const titleText = bn && scheme.nameBn ? scheme.nameBn : scheme.name;
  const subTitle = bn && scheme.nameBn ? scheme.name : (scheme.nameBn || "");
  const summaryText = bn
    ? (scheme.purposeBn || scheme.summaryBn || scheme.purpose || scheme.summary || scheme.benefitsBn || "")
    : (scheme.purpose || scheme.summary || scheme.benefits || "");
  const benefitsText = bn ? (scheme.benefitsBn || scheme.benefits || "") : (scheme.benefits || "");
  const deptText = bn ? (scheme.departmentBn || scheme.department || "") : (scheme.department || "");
  const womenNote = bn
    ? (scheme.eligibility?.womenFarmersBn || scheme.eligibility?.womenFarmers || "")
    : (scheme.eligibility?.womenFarmers || "");
  const residencyNote = bn
    ? (scheme.eligibility?.residencyBn || scheme.eligibility?.residency || "")
    : (scheme.eligibility?.residency || "");
  const rawDocs = (bn && Array.isArray(scheme.requiredDocumentsBn) && scheme.requiredDocumentsBn.length)
    ? scheme.requiredDocumentsBn
    : (Array.isArray(scheme.requiredDocuments) ? scheme.requiredDocuments : []);
  const docs = rawDocs
    .map((d) => (typeof d === "string" ? d : (bn ? (d?.bn || d?.en || "") : (d?.en || d?.bn || ""))))
    .filter(Boolean);

  return `
    <article data-wf-scheme-card="${escapeHtml(scheme.id)}" data-wf-scheme-kind="${isNonAgri ? "NON_AGRI" : "AGRI"}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
          <span class="px-2.5 py-0.5 rounded-full border ${escapeHtml(classification.badgeClass || "")}">
            ${escapeHtml(bn ? classification.badgeBn : classification.badgeEn)}
          </span>
          <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D]">
            ${escapeHtml(scheme.applicableState || "All India")}
          </span>
          <span class="px-2 py-0.5 rounded-full border ${escapeHtml(verif.badgeClass)}">
            ${escapeHtml(bn ? verif.bn : verif.en)}
          </span>
        </div>

        <div>
          <h4 class="text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(titleText)}</h4>
          ${subTitle ? `<div class="text-xs font-semibold text-[#1E7E45] mt-0.5">${escapeHtml(subTitle)}</div>` : ""}
          <div class="text-[11px] text-[#496052] mt-0.5">${escapeHtml(bn ? catMeta.bn : catMeta.en)}${deptText ? ` • ${escapeHtml(deptText)}` : ""}</div>
        </div>

        ${summaryText ? `<p class="text-xs sm:text-sm text-[#334155] leading-relaxed">${escapeHtml(summaryText)}</p>` : ""}

        ${benefitsText ? `
          <div class="rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] p-2.5 text-xs text-[#132219]">
            <strong class="text-[#14532D]">${bn ? "প্রধান সুবিধা:" : "Key Benefits:"}</strong>
            ${escapeHtml(benefitsText)}
          </div>
        ` : ""}

        ${womenNote ? `
          <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-xs text-[#1E293B]">
            <strong class="text-[#14532D]">${bn ? (isNonAgri ? "গ্রামীণ নারীদের যোগ্যতা:" : "নারী কৃষকদের যোগ্যতা:") : (isNonAgri ? "Rural Women Eligibility:" : "Women Farmer Eligibility:")}</strong>
            ${escapeHtml(womenNote)}
          </div>
        ` : ""}

        ${isNonAgri && scheme.ruralEligibility === "RURAL_ONLY" ? `
          <div class="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] font-bold text-amber-950">
            ${bn
              ? "⚠️ শুধুমাত্র গ্রামীণ (গ্রাম পঞ্চায়েত) পরিবারের জন্য — শহর/পুরসভা (Urban) এলাকার বাসিন্দারা এই প্রকল্পে আবেদনযোগ্য নন।"
              : "⚠️ Strictly Rural Areas Only (Gram Panchayat households) — Urban/municipal residents are NOT eligible for this scheme."}
          </div>
        ` : (isNonAgri && residencyNote ? `
          <div class="text-[11px] text-[#475569]">
            <strong class="text-[#14532D]">${bn ? "বসবাসের শর্ত:" : "Residency:"}</strong> ${escapeHtml(residencyNote)}
          </div>
        ` : "")}

        ${docs.length ? `
          <div class="text-[11px] text-[#475569]">
            <strong class="text-[#14532D]">${bn ? "প্রয়োজনীয় নথি:" : "Required Documents:"}</strong>
            ${escapeHtml(docs.slice(0, 4).join(" • "))}
          </div>
        ` : ""}

        <div class="text-[11px] text-[#496052]">
          ${bn ? "সর্বশেষ যাচাই:" : "Last Verified:"} <strong>${escapeHtml(scheme.lastVerifiedDate || "—")}</strong>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-50">
        <button type="button" data-wf-open-scheme-detail="${escapeHtml(scheme.id)}" class="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold transition-colors">
          ${bn ? "সম্পূর্ণ যোগ্যতা ও আবেদন পদ্ধতি →" : "Full Eligibility & How to Apply →"}
        </button>
        ${portalUrl ? `
          <a href="${escapeHtml(portalUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[42px] inline-flex items-center px-3 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
            ${bn ? "সরকারি পোর্টাল ↗" : "Official Portal ↗"}
          </a>
        ` : ""}
      </div>
    </article>
  `;
}

function renderSchemesSubView(state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const schemeGroup = wf.schemeGroup === "NON_AGRI" ? "NON_AGRI" : "AGRI";
  const mode = wf.schemeMode || "WB_PRIORITY";
  const nonAgriMode = wf.nonAgriMode || "ALL";
  const stateFilter = wf.schemeState || "ALL";
  const catFilter = wf.schemeCategory || "ALL";
  const search = wf.schemeSearch || "";

  const allAgriWomenList = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "ALL" });
  const allNonAgriList = getWomenNonAgriSchemes({ ruralMode: "ALL" });

  const matchedAgri = schemeGroup === "AGRI"
    ? getWomenFarmerSchemes(state.agricultureSchemes || [], {
        mode,
        stateName: stateFilter,
        category: catFilter,
        search
      })
    : [];

  const matchedNonAgri = schemeGroup === "NON_AGRI"
    ? getWomenNonAgriSchemes({
        ruralMode: nonAgriMode,
        stateName: stateFilter,
        search
      })
    : [];

  const wbPriorityCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "WB_PRIORITY" }).length;
  const centralCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "CENTRAL_ONLY" }).length;
  const dedicatedCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "WOMEN_DEDICATED" }).length;
  const generalCount = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "GENERAL_ELIGIBLE" }).length;

  const ruralOnlyNonAgriCount = allNonAgriList.filter((x) => x.scheme.ruralEligibility === "RURAL_ONLY").length;
  const wbNonAgriCount = allNonAgriList.filter((x) => String(x.scheme.applicableState || "").toLowerCase().includes("west bengal")).length;
  const centralNonAgriCount = allNonAgriList.filter((x) => x.scheme.govtLevel === "CENTRAL").length;

  const selectedEntry = wf.selectedSchemeId
    ? (allAgriWomenList.find((x) => x.scheme.id === wf.selectedSchemeId)
      || allNonAgriList.find((x) => x.scheme.id === wf.selectedSchemeId))
    : null;

  return `
    <div data-wf-section="schemes" class="space-y-4">
      <!-- Dual-Category Header + Prominent Bengali/English Switch -->
      <div class="rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-4 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="text-sm sm:text-base font-extrabold text-[#14532D]">
              ${bn
                ? "নারীদের যোগ্য সরকারি প্রকল্প (কৃষি ও অ-কৃষি গ্রামীণ প্রকল্প)"
                : "Women Eligibility Schemes — Agriculture & Rural Non-Agriculture"}
            </div>
            <p class="text-xs text-[#334155] leading-relaxed">
              ${bn
                ? "বাংলা অথবা English বেছে নিন। এখানে সরকারি নথি অনুযায়ী যাচাইকৃত কৃষি প্রকল্প এবং গ্রামীণ নারীদের জন্য যোগ্য অ-কৃষি সরকারি প্রকল্প আলাদাভাবে সাজানো আছে।"
                : "Switch easily between Bengali (বাংলা) and English. Organized into verified Agriculture-Related Schemes and Non-Agriculture Schemes for which rural women qualify."}
            </p>
          </div>
          ${renderBilingualBar(lang, true)}
        </div>

        <!-- Primary Group Switcher: A. Agriculture vs B. Non-Agriculture (Rural Women Eligible) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1" role="tablist" aria-label="Scheme Categories">
          <button
            type="button"
            role="tab"
            aria-selected="${schemeGroup === "AGRI" ? "true" : "false"}"
            data-wf-scheme-group="AGRI"
            class="min-h-[52px] px-4 py-3 rounded-2xl text-left border-2 transition-all ${
              schemeGroup === "AGRI"
                ? "bg-[#14532D] text-white border-[#14532D] shadow-sm"
                : "bg-white text-[#14532D] border-[#CDE0D3] hover:bg-[#F7FBF8]"
            }"
          >
            <div class="text-xs sm:text-sm font-extrabold">
              🌾 ${bn ? `ক. কৃষি-সম্পর্কিত প্রকল্প (${allAgriWomenList.length})` : `A. Agriculture-Related Schemes (${allAgriWomenList.length})`}
            </div>
            <div class="text-[11px] mt-0.5 ${schemeGroup === "AGRI" ? "text-emerald-100" : "text-[#496052]"}">
              ${bn ? "MKSP, আনন্দধারা, নমো ড্রোন দিদি, PM-KISAN, KCC, PMFBY, PMMSY, PMFME ইত্যাদি" : "MKSP, Anandadhara, Namo Drone Didi, PM-KISAN, KCC, PMFBY, PMMSY, PMFME & more"}
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected="${schemeGroup === "NON_AGRI" ? "true" : "false"}"
            data-wf-scheme-group="NON_AGRI"
            class="min-h-[52px] px-4 py-3 rounded-2xl text-left border-2 transition-all ${
              schemeGroup === "NON_AGRI"
                ? "bg-fuchsia-900 text-white border-fuchsia-900 shadow-sm"
                : "bg-white text-fuchsia-950 border-fuchsia-200 hover:bg-fuchsia-50/50"
            }"
          >
            <div class="text-xs sm:text-sm font-extrabold">
              🏡 ${bn ? `খ. অ-কৃষি প্রকল্প — গ্রামীণ নারী যোগ্য (${allNonAgriList.length})` : `B. Non-Agriculture Schemes — Rural Women Eligible (${allNonAgriList.length})`}
            </div>
            <div class="text-[11px] mt-0.5 ${schemeGroup === "NON_AGRI" ? "text-fuchsia-100" : "text-[#496052]"}">
              ${bn ? "PMAY-G (গ্রামীণ), MGNREGA (গ্রামীণ), লক্ষ্মীর ভাণ্ডার, উজ্জ্বলা, স্বাস্থ্যসাথী, রূপশ্রী, PMMVY, SSY" : "PMAY-G (Rural Only), MGNREGA (Rural Only), Lakshmir Bhandar, Ujjwala, Swasthya Sathi, Rupashree, PMMVY, SSY"}
            </div>
          </button>
        </div>
      </div>

      ${selectedEntry ? renderWomenSchemeDetailPanel(selectedEntry.scheme, selectedEntry.classification, lang) : ""}

      ${schemeGroup === "AGRI" ? `
        <!-- AGRICULTURE SCHEME FILTERS -->
        <div class="flex flex-wrap gap-2">
          <button type="button" data-wf-scheme-mode="WB_PRIORITY" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            mode === "WB_PRIORITY" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `পশ্চিমবঙ্গ + কেন্দ্রীয় (${wbPriorityCount})` : `West Bengal + Central (${wbPriorityCount})`}</button>
          <button type="button" data-wf-scheme-mode="WOMEN_DEDICATED" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            mode === "WOMEN_DEDICATED" ? "bg-fuchsia-800 text-white shadow-sm" : "bg-white border border-fuchsia-200 text-fuchsia-900 hover:bg-fuchsia-50"
          }">${bn ? `শুধু নারী-বিশেষ (${dedicatedCount})` : `Women-Dedicated (${dedicatedCount})`}</button>
          <button type="button" data-wf-scheme-mode="CENTRAL_ONLY" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            mode === "CENTRAL_ONLY" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `কেন্দ্রীয় সরকার (${centralCount})` : `Central Govt (${centralCount})`}</button>
          <button type="button" data-wf-scheme-mode="GENERAL_ELIGIBLE" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            mode === "GENERAL_ELIGIBLE" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `সাধারণ প্রকল্পে নারী যোগ্য (${generalCount})` : `General Eligible (${generalCount})`}</button>
          <button type="button" data-wf-scheme-mode="ALL" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            mode === "ALL" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `সকল রাজ্য (${allAgriWomenList.length})` : `All States (${allAgriWomenList.length})`}</button>
        </div>

        <div class="gv-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "কৃষি প্রকল্প খুঁজুন" : "Search Agriculture Schemes"}</span>
            <input id="wfSchemeSearch" type="search" value="${escapeHtml(search)}" placeholder="${bn ? "যেমন: MKSP, ড্রোন, PM-KISAN, মাছ..." : "e.g., MKSP, Drone, PM-KISAN, Dairy..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "রাজ্য / কেন্দ্রশাসিত অঞ্চল" : "State / UT Filter"}</span>
            <select id="wfSchemeState" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
              <option value="ALL">${bn ? "সারা ভারত + সব রাজ্য" : "All India + All States"}</option>
              ${getAllStatesList().map((st) => {
                const stName = typeof st === "string" ? st : (st?.name || "");
                return `<option value="${escapeHtml(stName)}" ${stateFilter === stName ? "selected" : ""}>${escapeHtml(stName)}</option>`;
              }).join("")}
            </select>
          </label>
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "কৃষি বিভাগ" : "Agriculture Category"}</span>
            <select id="wfSchemeCategory" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
              <option value="ALL">${bn ? "সব বিভাগ" : "All Categories"}</option>
              ${SCHEME_CATEGORIES.map((c) => `
                <option value="${escapeHtml(c.key)}" ${catFilter === c.key ? "selected" : ""}>${escapeHtml(bn ? c.bn : c.en)}</option>
              `).join("")}
            </select>
          </label>
        </div>

        ${matchedAgri.length === 0 ? `
          <div class="gv-card p-8 text-center space-y-2">
            <p class="text-sm font-bold text-[#14532D]">${bn ? "এই ফিল্টারে কোনো কৃষি প্রকল্প পাওয়া যায়নি।" : "No agriculture schemes match the selected filter."}</p>
            <button type="button" data-wf-reset-scheme-filters="1" class="px-4 py-2 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              ${bn ? "সব ফিল্টার রিসেট করুন" : "Reset Scheme Filters"}
            </button>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${matchedAgri.map(({ scheme, classification }) => renderSchemeCard(scheme, classification, lang, false)).join("")}
          </div>
        `}
      ` : `
        <!-- NON-AGRICULTURE RURAL WOMEN ELIGIBLE SCHEMES -->
        <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 leading-relaxed">
          <strong>${bn ? "গ্রামীণ যোগ্যতার স্পষ্ট নিয়ম:" : "Rural Eligibility Clarity:"}</strong>
          ${bn
            ? "এখানে শুধুমাত্র সেই অ-কৃষি সরকারি প্রকল্পগুলো দেখানো হয়েছে যেগুলোতে গ্রামীণ নারীরা সরকারি শর্ত অনুযায়ী যোগ্য। PMAY-G ও MGNREGA শুধুমাত্র গ্রামীণ (গ্রাম পঞ্চায়েত) পরিবারের জন্য — শহর বা পুরসভা এলাকার বাসিন্দারা এগুলোতে যোগ্য নন।"
            : "Every non-agriculture scheme listed here is a verified official scheme for which rural women qualify. Schemes labeled 'Rural Areas Only' (such as PMAY-G & MGNREGA) are strictly for rural Gram Panchayat households — urban residents are NOT eligible."}
        </div>

        <div class="flex flex-wrap gap-2">
          <button type="button" data-wf-nonagri-mode="ALL" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            nonAgriMode === "ALL" ? "bg-fuchsia-900 text-white shadow-sm" : "bg-white border border-fuchsia-200 text-fuchsia-950 hover:bg-fuchsia-50"
          }">${bn ? `সব গ্রামীণ-যোগ্য প্রকল্প (${allNonAgriList.length})` : `All Rural-Eligible (${allNonAgriList.length})`}</button>
          <button type="button" data-wf-nonagri-mode="RURAL_ONLY" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            nonAgriMode === "RURAL_ONLY" ? "bg-amber-800 text-white shadow-sm" : "bg-white border border-amber-300 text-amber-950 hover:bg-amber-50"
          }">${bn ? `শুধু গ্রামীণ এলাকা (${ruralOnlyNonAgriCount})` : `Rural Areas Only (${ruralOnlyNonAgriCount})`}</button>
          <button type="button" data-wf-nonagri-mode="WB_STATE" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            nonAgriMode === "WB_STATE" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `পশ্চিমবঙ্গ সরকার (${wbNonAgriCount})` : `West Bengal State (${wbNonAgriCount})`}</button>
          <button type="button" data-wf-nonagri-mode="CENTRAL" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
            nonAgriMode === "CENTRAL" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `কেন্দ্রীয় সরকার (${centralNonAgriCount})` : `Central Govt (${centralNonAgriCount})`}</button>
        </div>

        <div class="gv-card p-4">
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "অ-কৃষি গ্রামীণ প্রকল্প খুঁজুন (বাংলা বা English)" : "Search Rural Non-Agriculture Schemes (Bengali or English)"}</span>
            <input id="wfSchemeSearch" type="search" value="${escapeHtml(search)}" placeholder="${bn ? "যেমন: লক্ষ্মীর ভাণ্ডার, PMAY-G, উজ্জ্বলা, স্বাস্থ্যসাথী, MGNREGA..." : "e.g., Lakshmir Bhandar, PMAY-G, Ujjwala, Swasthya Sathi, MGNREGA..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        ${matchedNonAgri.length === 0 ? `
          <div class="gv-card p-8 text-center space-y-2">
            <p class="text-sm font-bold text-[#14532D]">${bn ? "এই অনুসন্ধানে কোনো অ-কৃষি প্রকল্প পাওয়া যায়নি।" : "No non-agriculture schemes match your search."}</p>
            <button type="button" data-wf-reset-scheme-filters="1" class="px-4 py-2 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              ${bn ? "ফিল্টার রিসেট করুন" : "Reset Filters"}
            </button>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${matchedNonAgri.map(({ scheme, classification }) => renderSchemeCard(scheme, classification, lang, true)).join("")}
          </div>
        `}
      `}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 2. OFFICIAL HELPLINE (5 CATEGORIZED VERIFIED GROUPS + RIGHTS REFERENCE)
// ----------------------------------------------------------------------------
function renderOfficialHelplineSubView(state, lang) {
  const bn = lang === "BN";
  const activeCat = state.womenFarmer?.helplineCategory || "ALL";
  const visibleGroups = activeCat === "ALL"
    ? WOMEN_HELPLINE_CATEGORIES
    : WOMEN_HELPLINE_CATEGORIES.filter((c) => c.key === activeCat);

  return `
    <div data-wf-section="helpline" class="space-y-6">
      <div class="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-white to-emerald-50 p-4 sm:p-5 space-y-2">
        <div class="text-sm sm:text-base font-extrabold text-[#14532D]">
          ${bn ? "যাচাইকৃত সরকারি হেল্পলাইন ও জরুরি যোগাযোগ" : "Verified Official Helplines & Emergency Contacts"}
        </div>
        <p class="text-xs sm:text-sm text-[#334155] leading-relaxed">
          ${bn
            ? "নিচে কেবল সরকারিভাবে যাচাইকৃত টোল-ফ্রি হেল্পলাইন নম্বর ও সরকারি পোর্টাল ৫টি বিভাগে সাজানো হয়েছে। সরাসরি কল করতে ফোন নম্বরে ট্যাপ করুন।"
            : "Organized into 5 clear support categories using verified official government helpline numbers and portals only. Tap any phone number to dial immediately."}
        </p>

        <!-- Category Filter Chips -->
        <div class="flex flex-wrap gap-1.5 pt-1" role="group" aria-label="Helpline Categories">
          <button type="button" data-wf-helpline-cat="ALL" class="px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-extrabold transition-colors ${
            activeCat === "ALL" ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
          }">${bn ? `সব বিভাগ (${WOMEN_OFFICIAL_HELPLINES.length})` : `All Categories (${WOMEN_OFFICIAL_HELPLINES.length})`}</button>
          ${WOMEN_HELPLINE_CATEGORIES.map((cat) => {
            const count = WOMEN_OFFICIAL_HELPLINES.filter((h) => h.category === cat.key).length;
            return `
              <button type="button" data-wf-helpline-cat="${escapeHtml(cat.key)}" class="px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-extrabold transition-colors ${
                activeCat === cat.key ? "bg-[#14532D] text-white shadow-sm" : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
              }">${escapeHtml(bn ? cat.bn : cat.en)} (${count})</button>
            `;
          }).join("")}
        </div>
      </div>

      <!-- 5 Categorized Helpline Sections -->
      ${visibleGroups.map((cat) => {
        const items = WOMEN_OFFICIAL_HELPLINES.filter((h) => h.category === cat.key);
        return `
          <section data-wf-helpline-group="${escapeHtml(cat.key)}" class="space-y-3">
            <div class="flex items-center gap-2 px-1">
              <span class="px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${escapeHtml(cat.badgeClass)}">
                ${escapeHtml(bn ? cat.bn : cat.en)}
              </span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              ${items.map((h) => {
                const href = safeUrl(h.url);
                return `
                  <article class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
                    <div class="space-y-1.5">
                      <h4 class="text-sm font-extrabold text-[#132219] leading-snug">${escapeHtml(bn ? h.nameBn : h.nameEn)}</h4>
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
                          ${bn ? "সরকারি পোর্টাল ↗" : "Official Portal ↗"}
                        </a>
                      ` : ""}
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}

      <!-- Women Farmer Rights Awareness Reference -->
      <section class="space-y-3 pt-2 border-t border-[#E2ECE5]">
        <h3 class="text-sm sm:text-base font-extrabold text-[#14532D] px-1">
          ${bn ? "নারী কৃষকদের অধিকার ও আইনি সচেতনতা" : "Women Farmer Rights & Legal Awareness"}
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${WOMEN_FARMER_RIGHTS_INFO.map((item) => `
            <article class="gv-card p-4 sm:p-5 space-y-1.5">
              <h4 class="text-sm font-extrabold text-[#14532D]">${escapeHtml(bn ? item.titleBn : item.titleEn)}</h4>
              <p class="text-xs text-[#334155] leading-relaxed">${escapeHtml(bn ? item.bodyBn : item.bodyEn)}</p>
            </article>
          `).join("")}
        </div>
      </section>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// SHARED COMMENT + POST CARD RENDERER (REUSED BY DISCUSSION POSTS & STORIES)
// ----------------------------------------------------------------------------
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

function renderWomenPostCard(post, state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const expandedMap = wf.expandedPostIds || {};
  const commentsByPost = wf.commentsByPost || {};
  const likesByPost = wf.likesByPost || {};
  const replyingTo = wf.replyingTo || null;
  const editingComment = wf.editingComment || null;

  const catMeta = getDiscussionCategoryMeta(post.category || "GENERAL");
  const isOwner = Boolean(state.user && state.user.uid === post.authorId);
  const canDelete = Boolean(state.user && (isOwner || state.isAdmin));
  const isHidden = post.status === "HIDDEN";
  const isExpanded = Boolean(expandedMap[post.id]);
  const postComments = commentsByPost[post.id] || [];
  const threads = buildCommentThreads(postComments, Boolean(state.isAdmin), state.user?.uid || "");
  const totalCommentCount = isExpanded
    ? postComments.filter((c) => c.status === "ACTIVE" || state.isAdmin).length
    : (Number(post.commentCount) || postComments.length || 0);
  const postLikes = likesByPost[post.id] || [];
  const userLiked = Boolean(state.user && postLikes.some((l) => l.userId === state.user.uid || l.id === state.user.uid));
  const likeCount = postLikes.length > 0 ? postLikes.length : (Number(post.helpfulCount) || 0);

  return `
    <article data-wf-post-card="${escapeHtml(post.id)}" class="gv-card p-4 sm:p-5 space-y-3 ${isHidden ? "border-amber-300 bg-amber-50/40" : ""}">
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

      <h4 class="text-base sm:text-lg font-extrabold text-[#132219] leading-snug">${escapeHtml(post.title || "")}</h4>
      <p class="text-sm text-[#334155] whitespace-pre-line leading-relaxed">${escapeHtml(post.body || "")}</p>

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
}

// ----------------------------------------------------------------------------
// 3. DISCUSSION POSTS (ISOLATED WOMEN FARMER DISCUSSION BOARD — PRESERVED)
// ----------------------------------------------------------------------------
function renderDiscussionSubView(state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const activeCat = wf.discussionCategory || "ALL";
  const search = wf.discussionSearch || "";
  const editingPostId = wf.editingPostId || "";
  const editingPost = editingPostId ? (state.communityPosts || []).find((p) => p.id === editingPostId) : null;

  const posts = filterWomenDiscussions(state.communityPosts || [], {
    category: activeCat,
    search
  }, Boolean(state.isAdmin));

  return `
    <div data-wf-section="discussion" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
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
        ` : posts.map((post) => renderWomenPostCard(post, state, lang)).join("")}
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 6. WOMEN AGRICULTURE TRAINING (UNIFIED LEARNING CENTRE + VIDEO LIBRARY)
// ----------------------------------------------------------------------------
function renderWomenTrainingSubView(state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const mode = wf.trainingSubTab === "videos" ? "videos" : "guides";
  const totalLearning = mergeWomenLearningResources(state.womenLearningResources || [], false).length;
  const totalVideos = mergeWomenVideos(state.womenVideos || [], false).length;

  return `
    <div data-wf-section="training" class="space-y-4">
      <!-- Internal 2-Mode Switcher: Guides | Videos -->
      <div class="gv-card p-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-2" role="tablist" aria-label="Training Sections">
          <button
            type="button"
            role="tab"
            aria-selected="${mode === "guides" ? "true" : "false"}"
            data-wf-training-tab="guides"
            class="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors ${
              mode === "guides"
                ? "bg-[#14532D] text-white shadow-sm"
                : "bg-[#F8FAFC] border border-[#CDE0D3] text-[#14532D] hover:bg-[#ECFDF5]"
            }"
          >
            📚 ${bn ? `প্রশিক্ষণ গাইড ও KVK/ATMA (${totalLearning})` : `Training Guides & KVK/ATMA (${totalLearning})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="${mode === "videos" ? "true" : "false"}"
            data-wf-training-tab="videos"
            class="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors ${
              mode === "videos"
                ? "bg-fuchsia-900 text-white shadow-sm"
                : "bg-[#F8FAFC] border border-fuchsia-200 text-fuchsia-950 hover:bg-fuchsia-50"
            }"
          >
            ▶ ${bn ? `কৃষি ভিডিও লাইব্রেরি (${totalVideos})` : `YouTube Training Videos (${totalVideos})`}
          </button>
        </div>
      </div>

      ${mode === "videos"
        ? renderWomenYouTubeLibrarySubView(state, lang)
        : renderWomenLearningCentreSubView(state, lang)}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 8. WOMEN SUCCESS STORIES (USER CONTRIBUTION, MODERATION & FULL STORY READER)
// Reuses /communityPosts (board: "WOMEN_FARMER", category: "SUCCESS_STORIES")
// ----------------------------------------------------------------------------
function renderWomenStoryCard(story, state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const uid = state.user?.uid || "";
  const isOwner = Boolean(uid && story.authorId && story.authorId === uid);
  const canEdit = Boolean(isOwner || state.isAdmin);
  const canDelete = Boolean(isOwner || state.isAdmin);
  const modMeta = getStoryModerationMeta(story);
  const catMeta = getStoryCategoryMeta(story.storyCategory || "GENERAL");
  const locationText = String(story.location || story.district || "").trim();
  const safeImg = story.imageUrl ? safeUrl(story.imageUrl) : "";
  const dateLabel = formatDateShort(story.createdAtMs || story.updatedAtMs);
  const bodyText = String(story.body || "");
  const isLong = bodyText.length > 230;
  const excerpt = isLong ? `${bodyText.slice(0, 230).trim()}…` : bodyText;

  const likes = wf.likesByPost?.[story.id] || [];
  const likedByMe = Boolean(uid && likes.some((l) => l.id === uid || l.userId === uid));
  const likeCount = Math.max(likes.length, Number(story.helpfulCount) || 0);

  return `
    <article
      data-wf-story-card="${escapeHtml(story.id)}"
      data-story-status="${escapeHtml(modMeta.code)}"
      class="gv-card overflow-hidden flex flex-col justify-between border ${
        modMeta.code === "PENDING"
          ? "border-amber-300 bg-amber-50/20"
          : modMeta.code === "REJECTED"
            ? "border-rose-300 bg-rose-50/20"
            : modMeta.code === "DRAFT" || modMeta.code === "HIDDEN"
              ? "border-slate-300 bg-slate-50/40"
              : "border-[#CDE0D3] bg-white"
      }"
    >
      <div>
        ${safeImg ? `
          <button
            type="button"
            data-wf-read-story="${escapeHtml(story.id)}"
            class="block w-full aspect-[16/9] bg-[#ECFDF5] overflow-hidden text-left group focus:outline-none"
            aria-label="${escapeHtml(`Read full story: ${story.title}`)}"
          >
            <img
              src="${escapeHtml(safeImg)}"
              alt="${escapeHtml(story.title || "Women Farmer Success Story")}"
              loading="lazy"
              class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </button>
        ` : ""}

        <div class="p-4 sm:p-5 space-y-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-200 text-[10px] font-extrabold">
              ${escapeHtml(bn ? catMeta.bn : catMeta.en)}
            </span>
            ${(!modMeta.isPublic || state.isAdmin || isOwner) ? `
              <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${modMeta.badgeClass}">
                ${escapeHtml(bn ? modMeta.labelBn : modMeta.labelEn)}
              </span>
            ` : ""}
            ${isOwner ? `
              <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-bold">
                ${bn ? "আপনার গল্প" : "Your Story"}
              </span>
            ` : ""}
          </div>

          <button
            type="button"
            data-wf-read-story="${escapeHtml(story.id)}"
            class="block text-left w-full group"
          >
            <h4 class="font-display text-base sm:text-lg font-bold text-[#14532D] group-hover:text-[#1E7E45] leading-snug transition-colors">
              ${escapeHtml(story.title || "")}
            </h4>
          </button>

          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-[#496052]">
            <span>👤 ${escapeHtml(story.authorName || "Women Farmer Member")}</span>
            ${locationText ? `<span>📍 ${escapeHtml(locationText)}</span>` : ""}
            ${dateLabel ? `<span>🗓 ${escapeHtml(dateLabel)}</span>` : ""}
          </div>

          <p class="text-xs sm:text-sm text-[#1F2F25] leading-relaxed whitespace-pre-line">
            ${escapeHtml(excerpt)}
          </p>

          ${(story.moderationNote && (isOwner || state.isAdmin)) ? `
            <div class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-900">
              <span class="font-extrabold">${bn ? "অ্যাডমিন মন্তব্য:" : "Admin Review Note:"}</span>
              ${escapeHtml(story.moderationNote)}
            </div>
          ` : ""}
        </div>
      </div>

      <div class="px-4 sm:px-5 pb-4 pt-2 border-t border-[#E6EFE9] flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-wf-read-story="${escapeHtml(story.id)}"
            class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold transition-colors"
          >
            ${bn ? "সম্পূর্ণ গল্প পড়ুন →" : "Read Full Story →"}
          </button>

          ${modMeta.isPublic ? `
            <button
              type="button"
              data-wf-like-post="${escapeHtml(story.id)}"
              data-wf-liked="${likedByMe ? "1" : "0"}"
              class="min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                likedByMe
                  ? "bg-rose-50 border-rose-300 text-rose-800"
                  : "bg-[#F8FAFC] hover:bg-[#ECFDF5] border-[#CDE0D3] text-[#14532D]"
              }"
            >
              ${likedByMe ? "♥" : "♡"} ${likeCount}
            </button>
          ` : ""}
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          ${state.isAdmin && modMeta.code !== "APPROVED" ? `
            <button
              type="button"
              data-wf-admin-story-mod="${escapeHtml(story.id)}"
              data-next-mod="APPROVED"
              class="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold"
            >
              ✓ Approve
            </button>
          ` : ""}
          ${state.isAdmin && modMeta.code === "PENDING" ? `
            <button
              type="button"
              data-wf-admin-story-mod="${escapeHtml(story.id)}"
              data-next-mod="REJECTED"
              class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 text-[11px] font-extrabold"
            >
              Reject
            </button>
          ` : ""}
          ${canEdit ? `
            <button
              type="button"
              data-wf-edit-story="${escapeHtml(story.id)}"
              class="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-extrabold"
            >
              ${bn ? "সম্পাদনা" : "Edit"}
            </button>
          ` : ""}
          ${canDelete ? `
            <button
              type="button"
              data-wf-del-story="${escapeHtml(story.id)}"
              class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-extrabold"
            >
              ${bn ? "মুছুন" : "Delete"}
            </button>
          ` : ""}
        </div>
      </div>
    </article>
  `;
}

function renderWomenStoryDetailModal(story, state, lang) {
  if (!story) return "";
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const uid = state.user?.uid || "";
  const isOwner = Boolean(uid && story.authorId && story.authorId === uid);
  const modMeta = getStoryModerationMeta(story);
  const catMeta = getStoryCategoryMeta(story.storyCategory || "GENERAL");
  const locationText = String(story.location || story.district || "").trim();
  const safeImg = story.imageUrl ? safeUrl(story.imageUrl) : "";
  const dateLabel = formatDateShort(story.createdAtMs || story.updatedAtMs);
  const likes = wf.likesByPost?.[story.id] || [];
  const likedByMe = Boolean(uid && likes.some((l) => l.id === uid || l.userId === uid));
  const likeCount = Math.max(likes.length, Number(story.helpfulCount) || 0);

  return `
    <div
      data-wf-story-backdrop="1"
      role="dialog"
      aria-modal="true"
      aria-label="${escapeHtml(story.title || "Success Story")}"
      class="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#CDE0D3] shadow-2xl">
        <div class="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-white/95 backdrop-blur border-b border-[#E6EFE9]">
          <div class="flex flex-wrap items-center gap-1.5 min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-200 text-[11px] font-extrabold">
              ${escapeHtml(bn ? catMeta.bn : catMeta.en)}
            </span>
            ${(!modMeta.isPublic || state.isAdmin || isOwner) ? `
              <span class="px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${modMeta.badgeClass}">
                ${escapeHtml(bn ? modMeta.labelBn : modMeta.labelEn)}
              </span>
            ` : ""}
          </div>
          <button
            type="button"
            data-wf-close-story-reader="1"
            aria-label="Close full story"
            class="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-extrabold shrink-0"
          >
            ✕ ${bn ? "বন্ধ করুন" : "Close"}
          </button>
        </div>

        ${safeImg ? `
          <div class="w-full max-h-[360px] bg-[#0C3B20]/5 overflow-hidden">
            <img
              src="${escapeHtml(safeImg)}"
              alt="${escapeHtml(story.title || "Success Story Photo")}"
              class="w-full max-h-[360px] object-contain mx-auto bg-slate-50"
            />
          </div>
        ` : ""}

        <div class="p-5 sm:p-6 space-y-4">
          <div class="space-y-2">
            <h3 class="font-display text-xl sm:text-2xl font-bold text-[#14532D] leading-snug">
              ${escapeHtml(story.title || "")}
            </h3>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[#496052]">
              <span>👤 ${escapeHtml(story.authorName || "Women Farmer Member")}</span>
              ${locationText ? `<span>📍 ${escapeHtml(locationText)}</span>` : ""}
              ${dateLabel ? `<span>🗓 ${escapeHtml(dateLabel)}</span>` : ""}
            </div>
          </div>

          ${(story.moderationNote && (isOwner || state.isAdmin)) ? `
            <div class="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
              <span class="font-extrabold">${bn ? "অ্যাডমিন মন্তব্য:" : "Admin Review Note:"}</span>
              ${escapeHtml(story.moderationNote)}
            </div>
          ` : ""}

          <div class="rounded-2xl bg-[#F8FBF9] border border-[#E2EFE6] p-4 sm:p-5 text-sm sm:text-[15px] text-[#132219] leading-relaxed whitespace-pre-line">
            ${escapeHtml(story.body || "")}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6EFE9]">
            <div class="flex flex-wrap items-center gap-2">
              ${modMeta.isPublic ? `
                <button
                  type="button"
                  data-wf-like-post="${escapeHtml(story.id)}"
                  data-wf-liked="${likedByMe ? "1" : "0"}"
                  class="min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-extrabold ${
                    likedByMe
                      ? "bg-rose-50 border-rose-300 text-rose-800"
                      : "bg-[#ECFDF5] hover:bg-[#DCFCE7] border-[#BBF7D0] text-[#14532D]"
                  }"
                >
                  ${likedByMe ? "♥" : "♡"} ${bn ? "অনুপ্রেরণাদায়ক" : "Inspiring"} (${likeCount})
                </button>
              ` : ""}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              ${(isOwner || state.isAdmin) ? `
                <button
                  type="button"
                  data-wf-edit-story="${escapeHtml(story.id)}"
                  class="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold"
                >
                  ${bn ? "গল্প সম্পাদনা করুন" : "Edit Story"}
                </button>
              ` : ""}
              <button
                type="button"
                data-wf-close-story-reader="1"
                class="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold"
              >
                ${bn ? "তালিকায় ফিরুন" : "Back to Stories"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderWomenSuccessStoriesSubView(state, lang) {
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const uid = state.user?.uid || "";
  const isAdmin = Boolean(state.isAdmin);
  const search = wf.storySearch || "";
  const activeCat = wf.storyCategoryFilter || "ALL";
  const activeStatusFilter = wf.storyStatusFilter || "ALL";

  const allAccessibleStories = filterWomenSuccessStories({
    publicPosts: state.communityPosts || [],
    myPosts: state.myCommunityPosts || [],
    storyCategory: "ALL",
    statusFilter: "ALL",
    search: "",
    currentUid: uid,
    isAdmin
  });

  const approvedCount = allAccessibleStories.filter((s) => getStoryModerationMeta(s).isPublic).length;
  const myStoriesCount = uid ? allAccessibleStories.filter((s) => s.authorId === uid).length : 0;
  const pendingCount = isAdmin ? allAccessibleStories.filter((s) => getStoryModerationMeta(s).code === "PENDING").length : 0;

  const visibleStories = filterWomenSuccessStories({
    publicPosts: state.communityPosts || [],
    myPosts: state.myCommunityPosts || [],
    storyCategory: activeCat,
    statusFilter: activeStatusFilter,
    search,
    currentUid: uid,
    isAdmin
  });

  const editingStoryId = wf.editingStoryId || "";
  const editingStory = editingStoryId
    ? allAccessibleStories.find((s) => s.id === editingStoryId && (isAdmin || (uid && s.authorId === uid)))
    : null;

  const readingStoryId = wf.readingStoryId || "";
  const readingStory = readingStoryId
    ? allAccessibleStories.find((s) => s.id === readingStoryId)
    : null;

  const isFormOpen = Boolean(wf.storyFormOpen || editingStory);
  const defaultAuthor = editingStory?.authorName || state.userProfile?.displayName || state.user?.displayName || "";
  const defaultLocation = editingStory?.location || editingStory?.district || "";
  const existingImageUrl = wf.storyImageRemoved ? "" : (wf.storyPendingPreviewUrl || editingStory?.imageUrl || "");
  const feedback = wf.storyFeedback || null;

  return `
    <div data-wf-section="stories" class="space-y-5">
      <!-- Top Hero Banner + Primary "Add Your Success Story" CTA -->
      <section class="gv-card p-4 sm:p-5 bg-gradient-to-r from-amber-50/90 via-white to-[#ECFDF5] border border-amber-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
            <span>🏆 ${bn ? "নারী কৃষকদের বাস্তব সাফল্যের গল্প" : "Inspiring Women Farmer Achievements"}</span>
          </div>
          <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
            ${bn ? "আপনার সাফল্যের গল্প অন্যদের অনুপ্রেরণা দিক" : "Inspire Fellow Women Farmers with Your Journey"}
          </h3>
          <p class="text-xs sm:text-sm text-[#496052] max-w-2xl">
            ${bn
              ? "চাষাবাদ, জৈব কৃষি, পশুপালন, মাশরুম, নার্সারি বা SHG উদ্যোগে আপনার বাস্তব সাফল্য শেয়ার করুন। অ্যাডমিন যাচাইয়ের পর গল্পটি সকলের জন্য প্রকাশিত হবে।"
              : "Share your real achievement in crop farming, dairy, SHG enterprise, mushroom cultivation, or rural leadership. Submitted stories are reviewed by Admin before public display."}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          ${state.user ? `
            <button
              type="button"
              data-wf-open-story-form="1"
              class="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
            >
              ${isFormOpen && !editingStory
                ? (bn ? "✕ ফর্ম বন্ধ করুন" : "✕ Close Story Form")
                : (bn ? "＋ আপনার সাফল্যের গল্প যোগ করুন" : "＋ Add Your Success Story")}
            </button>
          ` : `
            <button
              type="button"
              data-action="open-auth"
              class="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
            >
              ${bn ? "＋ গল্প যোগ করতে সাইন ইন করুন" : "＋ Add Your Success Story (Sign In)"}
            </button>
          `}

          ${isAdmin ? `
            <button
              type="button"
              data-wf-open-admin-stories="1"
              class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold transition-colors"
            >
              Admin Moderation (${pendingCount} Pending) ↗
            </button>
          ` : ""}
        </div>
      </section>

      ${feedback?.text ? `
        <div
          role="status"
          class="rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold flex items-center justify-between gap-3 ${
            feedback.isError
              ? "bg-rose-50 border-rose-300 text-rose-900"
              : "bg-emerald-50 border-emerald-300 text-emerald-900"
          }"
        >
          <span>${escapeHtml(feedback.text)}</span>
          <button type="button" data-wf-dismiss-story-feedback="1" class="text-xs font-extrabold underline shrink-0">
            ${bn ? "বন্ধ করুন" : "Dismiss"}
          </button>
        </div>
      ` : ""}

      <!-- Collapsible "Add / Edit Your Success Story" Form -->
      ${(isFormOpen && state.user) ? `
        <section class="gv-card p-5 sm:p-6 border-2 border-[#14532D]/25 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="font-display text-lg font-bold text-[#14532D]">
                ${editingStory
                  ? (bn ? "আপনার সাফল্যের গল্প সম্পাদনা করুন" : "Edit Your Success Story")
                  : (bn ? "আপনার সাফল্যের গল্প যোগ করুন" : "Add Your Success Story")}
              </h4>
              <p class="text-[11px] text-[#496052]">
                ${isAdmin
                  ? "Admin submissions can be published immediately or saved as a draft."
                  : (bn
                      ? "আপনার গল্পটি জমা দেওয়ার পর অ্যাডমিন অনুমোদনের জন্য অপেক্ষমাণ থাকবে। আপনি যেকোনো সময় 'আমার গল্প' থেকে সম্পাদনা করতে পারবেন।"
                      : "Your story will be submitted for Admin approval before public display. You can view and edit your submission anytime under My Stories.")}
              </p>
            </div>
            <button
              type="button"
              data-wf-cancel-story-form="1"
              class="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold"
            >
              ${bn ? "বাতিল করুন" : "Cancel"}
            </button>
          </div>

          <form id="wfStoryForm" class="space-y-4">
            <input id="wfStoryEditId" type="hidden" value="${escapeHtml(editingStory?.id || "")}" />
            <input id="wfStorySubmitIntent" type="hidden" value="SUBMIT" />

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <label class="block md:col-span-2">
                <span class="text-xs font-bold text-[#132219]">${bn ? "গল্পের শিরোনাম *" : "Story Title *"}</span>
                <input
                  id="wfStoryTitle"
                  type="text"
                  required
                  minlength="3"
                  maxlength="140"
                  value="${escapeHtml(editingStory?.title || "")}"
                  placeholder="${bn ? "যেমন: স্বনির্ভর গোষ্ঠীর মাধ্যমে মাশরুম চাষে মাসিক আয় বৃদ্ধি" : "e.g., How Our Women SHG Built a Profitable Mushroom Enterprise"}"
                  class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white"
                />
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "লেখক / নারী কৃষকের নাম *" : "Author Name *"}</span>
                <input
                  id="wfStoryAuthorName"
                  type="text"
                  required
                  minlength="2"
                  maxlength="80"
                  value="${escapeHtml(defaultAuthor)}"
                  placeholder="${bn ? "আপনার নাম লিখুন" : "Your full name or SHG name"}"
                  class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white"
                />
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "স্থান (গ্রাম / ব্লক / জেলা / রাজ্য) *" : "Location (Village / District / State) *"}</span>
                <input
                  id="wfStoryLocation"
                  type="text"
                  required
                  minlength="2"
                  maxlength="120"
                  value="${escapeHtml(defaultLocation)}"
                  placeholder="${bn ? "যেমন: কালনা, পূর্ব বর্ধমান, পশ্চিমবঙ্গ" : "e.g., Kalna, Purba Bardhaman, West Bengal"}"
                  class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white"
                />
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "গল্পের বিভাগ *" : "Story Category *"}</span>
                <select id="wfStoryCategory" required class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
                  ${WOMEN_STORY_CATEGORIES.map((c) => {
                    const sel = (editingStory?.storyCategory || "CROP_FARMING") === c.key;
                    return `<option value="${escapeHtml(c.key)}" ${sel ? "selected" : ""}>${escapeHtml(bn ? `${c.bn} (${c.en})` : `${c.en} | ${c.bn}`)}</option>`;
                  }).join("")}
                </select>
              </label>

              <div class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "গল্পের ছবি আপলোড (ঐচ্ছিক — JPG/PNG/WEBP, সর্বোচ্চ ৫ MB)" : "Optional Story Photo (JPG, PNG, or WEBP • Max 5 MB)"}</span>
                <input
                  id="wfStoryImageInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  class="mt-1 block w-full text-xs text-[#496052] file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#ECFDF5] file:text-[#14532D] hover:file:bg-[#DCFCE7] border border-[#CDE0D3] rounded-xl p-1.5 bg-white"
                />
                ${wf.storyImageError ? `
                  <p class="mt-1 text-[11px] font-bold text-rose-700">${escapeHtml(wf.storyImageError)}</p>
                ` : ""}
              </div>
            </div>

            ${existingImageUrl ? `
              <div class="flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-[#CDE0D3]">
                <img src="${escapeHtml(existingImageUrl)}" alt="Story preview" class="w-24 h-16 rounded-xl object-cover border border-[#CDE0D3]" />
                <div class="flex-1 min-w-[160px] text-xs text-[#496052]">
                  <div class="font-bold text-[#14532D]">${wf.storyPendingFileName ? escapeHtml(wf.storyPendingFileName) : (bn ? "বর্তমান গল্পের ছবি" : "Current Story Photo")}</div>
                  <div class="text-[11px]">${bn ? "সংরক্ষণ করলে এই ছবিটি গল্পের সাথে যুক্ত হবে।" : "This photo will be displayed with your story."}</div>
                </div>
                <button
                  type="button"
                  data-wf-clear-story-image="1"
                  class="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold"
                >
                  ${bn ? "ছবি সরান" : "Remove Photo"}
                </button>
              </div>
            ` : ""}

            <label class="block">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-[#132219]">${bn ? "বিস্তারিত সাফল্যের গল্প লিখুন *" : "Story Content *"}</span>
                <span id="wfStoryBodyCount" class="text-[11px] font-semibold text-[#496052]">
                  ${(editingStory?.body || "").length} / 3000
                </span>
              </div>
              <textarea
                id="wfStoryBody"
                rows="6"
                required
                minlength="20"
                maxlength="3000"
                placeholder="${bn ? "কীভাবে শুরু করেছিলেন, কী কী চ্যালেঞ্জ পার হলেন, কোন প্রশিক্ষণ বা সরকারি প্রকল্প সাহায্য করেছে এবং অন্যান্য নারী কৃষকদের জন্য আপনার পরামর্শ লিখুন..." : "Share how you started, challenges you overcame, training or schemes that helped, and practical tips for other women farmers..."}"
                class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm bg-white leading-relaxed"
              >${escapeHtml(editingStory?.body || "")}</textarea>
            </label>

            <div class="text-[11px] text-[#496052] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
              ${bn
                ? "নিরাপত্তা নির্দেশিকা: ব্যক্তিগত ফোন নম্বর, আধার নম্বর বা ব্যাংক অ্যাকাউন্ট নম্বর গল্পে লিখবেন না। বাংলা বা English যেকোনো ভাষায় লিখতে পারেন।"
                : "Safety Note: Never include private phone numbers, Aadhaar, or bank details in your story. You may write in Bengali or English."}
            </div>

            <div class="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                data-story-intent="SUBMIT"
                class="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold transition-colors"
              >
                ${isAdmin
                  ? (editingStory ? "Save & Publish Story" : "Publish Success Story")
                  : (editingStory ? (bn ? "পরিবর্তন জমা দিন (অনুমোদনের জন্য)" : "Save & Resubmit for Approval") : (bn ? "গল্প জমা দিন (অনুমোদনের জন্য)" : "Submit Story for Approval"))}
              </button>

              <button
                type="button"
                data-wf-story-save-draft="1"
                class="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs sm:text-sm font-extrabold transition-colors"
              >
                ${bn ? "খসড়া হিসেবে সংরক্ষণ করুন" : "Save as Draft"}
              </button>

              <button
                type="button"
                data-wf-cancel-story-form="1"
                class="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 border border-[#CDE0D3] text-[#496052] text-xs sm:text-sm font-bold"
              >
                ${bn ? "বাতিল" : "Cancel"}
              </button>
            </div>
          </form>
        </section>
      ` : ""}

      <!-- Search, Scope Tabs (All / My Stories / Admin Queue) & Category Filter -->
      <section class="gv-card p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Story Scope Filter">
            <button
              type="button"
              data-wf-story-status="ALL"
              class="px-3.5 py-1.5 min-h-[38px] rounded-xl text-xs font-extrabold transition-colors ${
                activeStatusFilter === "ALL"
                  ? "bg-[#14532D] text-white shadow-sm"
                  : "bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#CDE0D3] text-[#14532D]"
              }"
            >
              🏆 ${bn ? `প্রকাশিত গল্প (${approvedCount})` : `Published Stories (${approvedCount})`}
            </button>

            ${state.user ? `
              <button
                type="button"
                data-wf-story-status="MINE"
                class="px-3.5 py-1.5 min-h-[38px] rounded-xl text-xs font-extrabold transition-colors ${
                  activeStatusFilter === "MINE"
                    ? "bg-[#14532D] text-white shadow-sm"
                    : "bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#CDE0D3] text-[#14532D]"
                }"
              >
                ✍️ ${bn ? `আমার গল্প (${myStoriesCount})` : `My Stories (${myStoriesCount})`}
              </button>
            ` : ""}

            ${isAdmin ? `
              <button
                type="button"
                data-wf-story-status="PENDING"
                class="px-3.5 py-1.5 min-h-[38px] rounded-xl text-xs font-extrabold transition-colors ${
                  activeStatusFilter === "PENDING"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950"
                }"
              >
                ⏳ Pending (${pendingCount})
              </button>
            ` : ""}
          </div>

          <span class="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-950">
            ${visibleStories.length} ${bn ? "টি গল্প প্রদর্শিত" : (visibleStories.length === 1 ? "Story Shown" : "Stories Shown")}
          </span>
        </div>

        <div class="flex flex-col sm:flex-row gap-2.5">
          <input
            id="wfStorySearch"
            type="search"
            value="${escapeHtml(search)}"
            placeholder="${bn ? "শিরোনাম, লেখক, জেলা বা বিষয় লিখে খুঁজুন..." : "Search stories by title, author, location, or topic..."}"
            class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white"
          />
          <select
            id="wfStoryCategoryFilter"
            aria-label="Filter stories by category"
            class="sm:w-64 px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white font-semibold text-[#14532D]"
          >
            <option value="ALL" ${activeCat === "ALL" ? "selected" : ""}>${bn ? "সব বিভাগ (All Categories)" : "All Categories"}</option>
            ${WOMEN_STORY_CATEGORIES.map((c) => `
              <option value="${escapeHtml(c.key)}" ${activeCat === c.key ? "selected" : ""}>
                ${escapeHtml(bn ? c.bn : c.en)}
              </option>
            `).join("")}
          </select>
        </div>
      </section>

      <!-- Stories Grid -->
      ${visibleStories.length === 0 ? `
        <div class="gv-card p-8 text-center space-y-3">
          <div class="text-base font-extrabold text-[#14532D]">
            ${activeStatusFilter === "MINE"
              ? (bn ? "আপনি এখনো কোনো সাফল্যের গল্প জমা দেননি।" : "You have not submitted a success story yet.")
              : (bn ? "কোনো সাফল্যের গল্প পাওয়া যায়নি।" : "No matching success stories found.")}
          </div>
          <p class="text-xs sm:text-sm text-[#496052] max-w-lg mx-auto">
            ${bn
              ? "উপরের 'আপনার সাফল্যের গল্প যোগ করুন' বাটনে ক্লিক করে আপনার কৃষি বা SHG সাফল্যের অভিজ্ঞতা শেয়ার করুন।"
              : "Click \"Add Your Success Story\" above to share your farming journey, SHG achievement, or rural enterprise milestone."}
          </p>
          ${state.user && !isFormOpen ? `
            <button type="button" data-wf-open-story-form="1" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold">
              ${bn ? "＋ আপনার সাফল্যের গল্প যোগ করুন" : "＋ Add Your Success Story"}
            </button>
          ` : ""}
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${visibleStories.map((story) => renderWomenStoryCard(story, state, lang)).join("")}
        </div>
      `}

      ${readingStory ? renderWomenStoryDetailModal(readingStory, state, lang) : ""}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 9. EXPERT GUIDANCE (4 CATEGORIES, REAL CONFIGURED ADVISORS & CONSULTATIONS)
// ----------------------------------------------------------------------------
function renderWomenExpertGuidanceSubView(state, lang) {
  if (state.activeDoubtChat) {
    return renderConsultationChatRoom(state, state.activeDoubtChat);
  }

  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const activeCat = wf.expertCategory || "AGRICULTURE";
  const catMeta = WOMEN_EXPERT_CATEGORIES.find((c) => c.key === activeCat) || WOMEN_EXPERT_CATEGORIES[0];
  const allConfiguredAdvisors = Array.isArray(state.professors) ? state.professors : [];
  const matchedAdvisors = getAdvisorsForWomenCategory(allConfiguredAdvisors, activeCat);
  const selectedProfId = matchedAdvisors.some((p) => p.id === wf.selectedExpertProfId)
    ? wf.selectedExpertProfId
    : (matchedAdvisors[0]?.id || "");

  const myConsultations = (state.studentDoubtThreads || []).filter(
    (t) => t && (t.serviceType === "FARMER_ADVISOR" || String(t.questionCategory || "").startsWith("WF_"))
  );

  return `
    <div data-wf-section="expert" class="space-y-5">
      <!-- 4 Guidance Category Selector -->
      <section class="gv-card p-4 sm:p-5 space-y-3">
        <div class="space-y-1">
          <h3 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${bn ? "পরামর্শের বিভাগ নির্বাচন করুন (৪টি বিভাগ)" : "Choose Guidance Category (4 Focus Areas)"}
          </h3>
          <p class="text-xs text-[#496052]">
            ${bn
              ? "শুধুমাত্র গুরু জি ভিশনে নিযুক্ত প্রকৃত কৃষি বিশেষজ্ঞদের তালিকা এখানে দেখানো হয়। কোনো কাল্পনিক নাম বা যোগাযোগ নম্বর ব্যবহার করা হয় না।"
              : "Displays only verified advisors configured in Guru Ji Vision's official advisor directory. No fabricated advisor profiles or contact details."}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5" role="tablist" aria-label="Expert Guidance Categories">
          ${WOMEN_EXPERT_CATEGORIES.map((c) => {
            const count = getAdvisorsForWomenCategory(allConfiguredAdvisors, c.key).length;
            const isSelected = activeCat === c.key;
            return `
              <button
                type="button"
                role="tab"
                aria-selected="${isSelected ? "true" : "false"}"
                data-wf-expert-cat="${escapeHtml(c.key)}"
                class="p-3.5 rounded-2xl border-2 text-left transition-all ${
                  isSelected
                    ? "bg-[#14532D] text-white border-[#14532D] shadow-sm"
                    : "bg-[#F8FAFC] text-[#14532D] border-[#CDE0D3] hover:bg-[#ECFDF5]"
                }"
              >
                <div class="text-xs sm:text-sm font-extrabold leading-snug">${escapeHtml(bn ? c.bn : c.en)}</div>
                <div class="text-[11px] mt-1 ${isSelected ? "text-emerald-100" : "text-[#496052]"}">
                  ${count} ${bn ? "জন নিযুক্ত বিশেষজ্ঞ" : (count === 1 ? "Configured Advisor" : "Configured Advisors")}
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </section>

      <!-- Configured Advisors for Selected Category -->
      <section class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">${escapeHtml(bn ? catMeta.bn : catMeta.en)}</h4>
            <p class="text-xs text-[#496052]">${escapeHtml(bn ? catMeta.descBn : catMeta.descEn)}</p>
          </div>
        </div>

        ${matchedAdvisors.length === 0 ? `
          <div data-wf-expert-empty="1" class="gv-card p-6 text-center space-y-2 border border-amber-200 bg-amber-50/50">
            <div class="text-sm font-extrabold text-amber-950">
              ${bn
                ? "এই বিভাগে বর্তমানে কোনো বিশেষজ্ঞ নিযুক্ত নেই।"
                : "No advisor is currently configured for this guidance category."}
            </div>
            <p class="text-xs text-[#475569] max-w-xl mx-auto leading-relaxed">
              ${bn
                ? "অনুগ্রহ করে অন্য পরামর্শ বিভাগ দেখুন অথবা কিষাণ কল সেন্টার (১৮০০-১৮০-১৫৫১) / সরকারি হেল্পলাইন ব্যবহার করুন।"
                : "Please check another guidance category above, or use the verified Official Helpline (Kisan Call Centre 1800-180-1551) for immediate government support."}
            </p>
            <button type="button" data-wf-tab="helpline" class="px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
              ${bn ? "সরকারি হেল্পলাইন দেখুন →" : "Open Official Helpline →"}
            </button>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            ${matchedAdvisors.map((prof) => {
              const isPicked = prof.id === selectedProfId;
              const existingThread = state.user ? myConsultations.find((t) => t.professorId === prof.id) : null;
              const hasEmail = Boolean(prof.email && prof.email.trim());
              return `
                <article data-wf-advisor-card="${escapeHtml(prof.id)}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3 ${isPicked ? "border-2 border-[#14532D]" : ""}">
                  <div class="space-y-1.5">
                    <div class="flex items-start justify-between gap-2">
                      <div class="w-10 h-10 rounded-2xl bg-[#D8F3DC] text-[#14532D] font-extrabold text-xs flex items-center justify-center shrink-0">
                        ${escapeHtml(prof.name.replace(/^Dr\.\s*/i, "").slice(0, 2).toUpperCase())}
                      </div>
                      <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold ${hasEmail ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-600"}">
                        ${hasEmail ? (bn ? "📧 ইমেইল ও অ্যাপ উত্তর" : "📧 Email & In-App Reply") : (bn ? "💬 অ্যাপের মাধ্যমে উত্তর" : "💬 In-App Reply")}
                      </span>
                    </div>
                    <h5 class="text-sm sm:text-base font-extrabold text-[#14532D] pt-0.5">${escapeHtml(prof.name)}</h5>
                    <p class="text-xs font-bold text-[#1E7E45]">
                      ${escapeHtml(prof.designation || "")}${prof.qualification ? ` • ${escapeHtml(prof.qualification)}` : ""}
                    </p>
                    <p class="text-[11px] text-[#496052]">
                      ${escapeHtml(prof.department || "")}${prof.subject ? ` • ${escapeHtml(prof.subject)}` : ""}
                    </p>
                    <div class="rounded-xl bg-[#F1F7F2] border border-[#CDE0D3] p-2.5 text-xs font-semibold text-[#132219]">
                      ${escapeHtml(prof.specialization || "")}
                    </div>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button type="button" data-wf-select-advisor="${escapeHtml(prof.id)}" class="flex-1 min-h-[40px] px-3 py-2 rounded-xl ${
                      isPicked ? "bg-[#14532D] text-white" : "bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D]"
                    } text-xs font-extrabold transition-colors">
                      ${isPicked ? (bn ? "✓ নির্বাচিত বিশেষজ্ঞ" : "✓ Selected Advisor") : (bn ? "এই বিশেষজ্ঞকে প্রশ্ন করুন" : "Ask This Advisor")}
                    </button>
                    ${existingThread ? `
                      <button type="button" data-open-student-thread="${escapeHtml(existingThread.id)}" class="min-h-[40px] px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs font-extrabold">
                        ${bn ? "উত্তর দেখুন →" : "Open Chat →"}
                      </button>
                    ` : ""}
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        `}
      </section>

      <!-- Question Submission + Live Consultation Status -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Ask Question Form -->
        <div class="lg:col-span-6 gv-card p-5 space-y-3.5">
          <h4 class="text-base font-extrabold text-[#14532D]">
            ${bn ? "বিশেষজ্ঞের কাছে প্রশ্ন পাঠান" : "Submit Your Question to an Advisor"}
          </h4>
          ${!state.user ? `
            <p class="text-xs sm:text-sm text-[#496052]">
              ${bn
                ? "বিশেষজ্ঞের কাছে সরাসরি প্রশ্ন পাঠাতে এবং উত্তর দেখতে Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
                : "Sign in with your Google account to submit questions to configured advisors and track their responses."}
            </p>
            <button type="button" data-action="open-auth" class="w-full min-h-[46px] py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-extrabold">
              ${bn ? "Google দিয়ে সাইন ইন করুন" : "Sign In with Google to Ask"}
            </button>
          ` : matchedAdvisors.length === 0 ? `
            <p class="text-xs text-[#496052]">
              ${bn
                ? "প্রশ্ন পাঠানোর জন্য উপরে নিযুক্ত বিশেষজ্ঞ থাকা একটি বিভাগ নির্বাচন করুন।"
                : "Select a guidance category that has a configured advisor above to send a question."}
            </p>
          ` : `
            <form id="wfExpertForm" class="space-y-3">
              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "বিশেষজ্ঞ নির্বাচন করুন *" : "Select Configured Advisor *"}</span>
                <select id="wfExpertProfSelect" required class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] bg-white text-sm font-semibold">
                  ${matchedAdvisors.map((p) => `
                    <option value="${escapeHtml(p.id)}" ${p.id === selectedProfId ? "selected" : ""}>
                      ${escapeHtml(p.name)} — ${escapeHtml(p.specialization || p.department || "")}
                    </option>
                  `).join("")}
                </select>
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "প্রশ্নের বিষয় *" : "Question Subject / Crop / Scheme *"}</span>
                <input id="wfExpertTitle" type="text" required minlength="3" maxlength="140" placeholder="${bn ? "যেমন: মাশরুম চাষ শুরু বা পাতার দাগ সমস্যা" : "e.g., Oyster mushroom unit setup or Paddy leaf blight"}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
              </label>

              <label class="block">
                <span class="text-xs font-bold text-[#132219]">${bn ? "বিস্তারিত প্রশ্ন লিখুন *" : "Describe Your Question *"}</span>
                <textarea id="wfExpertMessage" rows="3" required minlength="5" maxlength="2000" placeholder="${bn ? "বাংলা বা English-এ আপনার সমস্যা বা প্রশ্ন বিস্তারিত লিখুন..." : "Write your question in Bengali or English..."}" class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm bg-white"></textarea>
              </label>

              <button type="submit" class="w-full min-h-[48px] py-3 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold transition-colors">
                ${bn ? "বিশেষজ্ঞের কাছে প্রশ্ন পাঠান" : "Send Question to Advisor"}
              </button>
            </form>
          `}
        </div>

        <!-- Consultation History & Response Status -->
        <div class="lg:col-span-6 gv-card p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-base font-extrabold text-[#14532D]">
              ${bn ? `আপনার প্রশ্ন ও উত্তরের অবস্থা (${myConsultations.length})` : `Your Questions & Response Status (${myConsultations.length})`}
            </h4>
          </div>

          ${!state.user ? `
            <p class="text-xs sm:text-sm text-[#496052]">
              ${bn ? "আপনার পাঠানো প্রশ্ন ও বিশেষজ্ঞের উত্তর দেখতে সাইন ইন করুন।" : "Sign in to view your submitted questions and advisor response status."}
            </p>
          ` : myConsultations.length === 0 ? `
            <p class="text-xs sm:text-sm text-[#496052]">
              ${bn ? "এখনো কোনো প্রশ্ন পাঠানো হয়নি। বাম দিকের ফর্মে আপনার প্রশ্ন পাঠান।" : "No questions submitted yet. Send your first question using the form on the left."}
            </p>
          ` : `
            <div class="space-y-2.5 max-h-[440px] overflow-y-auto">
              ${myConsultations.map((th) => {
                const isReplied = th.lastSenderRole === "PROFESSOR" || (Number(th.unreadForStudent) || 0) > 0;
                return `
                  <button type="button" data-open-student-thread="${escapeHtml(th.id)}" class="w-full text-left rounded-2xl border border-[#CDE0D3] bg-[#F7F9F5] hover:bg-[#EDF4EE] p-3.5 space-y-1.5 transition-colors">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="font-extrabold text-sm text-[#14532D]">${escapeHtml(th.professorName || "Advisor")}</span>
                      <div class="flex items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          isReplied ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-950"
                        }">
                          ${isReplied ? (bn ? "উত্তর এসেছে" : "Replied") : (bn ? "অপেক্ষমাণ (Open)" : "Awaiting Reply")}
                        </span>
                        ${th.unreadForStudent > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">${th.unreadForStudent} ${bn ? "নতুন" : "new"}</span>` : ""}
                      </div>
                    </div>
                    ${th.questionTitle ? `<div class="text-xs font-bold text-[#1E7E45]">${escapeHtml(th.questionTitle)}</div>` : ""}
                    <p class="text-xs text-[#496052] truncate">${escapeHtml(th.lastMessagePreview || "")}</p>
                    <div class="text-[10px] text-[#496052]">
                      ${bn ? "সর্বশেষ আপডেট:" : "Updated"} ${escapeHtml(formatDateShort(th.updatedAtMs))} • ${bn ? "বিস্তারিত ও উত্তর দেখতে ট্যাপ করুন →" : "Tap to view full conversation →"}
                    </div>
                  </button>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// ISOLATED SECTION TOP BAR ("← Back to Women Farmer Zone" + Section Title)
// ----------------------------------------------------------------------------
function renderIsolatedFeatureHeader(state, activeTab, lang) {
  const bn = lang === "BN";
  const meta = WF_SECTION_META[activeTab];
  if (!meta) return "";
  return `
    <div data-wf-isolated-header="${escapeHtml(activeTab)}" class="rounded-3xl border border-[#CDE0D3] bg-white p-4 sm:p-5 shadow-sm space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          data-nav-back="women-farmer"
          data-wf-back-home="1"
          class="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs sm:text-sm font-extrabold transition-colors"
        >
          <span>←</span>
          <span>${bn ? "নারী কৃষক জোনে ফিরুন" : "Back to Women Farmer Zone"}</span>
        </button>

        <div class="flex flex-wrap items-center gap-2">
          ${state.isAdmin ? `
            <button type="button" data-nav="admin" data-open-admin-sub="women-cms" class="px-3 py-1.5 min-h-[36px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
              Admin CMS ↗
            </button>
          ` : ""}
          ${renderBilingualBar(lang, true)}
        </div>
      </div>

      <div class="space-y-0.5">
        <div class="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-fuchsia-900">
          <span>${bn ? `নারী কৃষক জোন • বিভাগ ${meta.num}/৯` : `Women Farmer Zone • Section ${meta.num} of 9`}</span>
        </div>
        <h2 class="font-display text-xl sm:text-2xl font-bold text-[#14532D] leading-tight">
          ${escapeHtml(bn ? meta.bn : meta.en)}
        </h2>
        <p class="text-xs sm:text-sm text-[#496052]">
          ${escapeHtml(bn ? meta.descBn : meta.descEn)}
        </p>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// MAIN EXPORT — WOMEN FARMER ZONE ENTRY POINT
// ----------------------------------------------------------------------------
export function renderWomenFarmerZoneView(state) {
  const lang = resolveLang(state);
  const bn = lang === "BN";
  const wf = state.womenFarmer || {};
  const activeTab = normalizeActiveTab(wf.subTab);

  // If inside ANY opened feature (1..9), enforce strict section-wise isolation:
  // ONLY render the Back-to-Zone header + the active feature's content!
  if (activeTab !== "dashboard") {
    return `
      <div data-module="women-farmer-zone" data-wf-active-section="${escapeHtml(activeTab)}" class="space-y-5 animate-fade-up">
        ${renderIsolatedFeatureHeader(state, activeTab, lang)}

        ${activeTab === "schemes" ? renderSchemesSubView(state, lang) : ""}
        ${activeTab === "helpline" ? renderOfficialHelplineSubView(state, lang) : ""}
        ${activeTab === "discussion" ? renderDiscussionSubView(state, lang) : ""}
        ${activeTab === "nearby" ? renderWomenNearbyServicesSubView(state, lang) : ""}
        ${activeTab === "shg" ? renderWomenShgDiscoverySubView(state, lang) : ""}
        ${activeTab === "training" ? renderWomenTrainingSubView(state, lang) : ""}
        ${activeTab === "enterprise" ? renderWomenEnterpriseFinanceSubView(state, lang) : ""}
        ${activeTab === "stories" ? renderWomenSuccessStoriesSubView(state, lang) : ""}
        ${activeTab === "expert" ? renderWomenExpertGuidanceSubView(state, lang) : ""}
      </div>
    `;
  }

  // Women Farmer Zone Home (dashboard)
  const allAgriSchemes = getWomenFarmerSchemes(state.agricultureSchemes || [], { mode: "ALL" });
  const discussionPosts = filterWomenDiscussions(state.communityPosts || [], { category: "ALL" }, Boolean(state.isAdmin));
  const storiesPosts = filterWomenSuccessStories({
    publicPosts: state.communityPosts || [],
    myPosts: state.myCommunityPosts || [],
    currentUid: state.user?.uid || "",
    isAdmin: Boolean(state.isAdmin)
  });
  const totalVideos = mergeWomenVideos(state.womenVideos || [], false).length;
  const totalLearning = mergeWomenLearningResources(state.womenLearningResources || [], false).length;

  const stats = {
    totalAgriSchemes: allAgriSchemes.length,
    totalNonAgriSchemes: WOMEN_RURAL_NON_AGRI_SCHEMES.length,
    discussionCount: discussionPosts.length,
    storiesCount: storiesPosts.length,
    totalVideos,
    totalLearning,
    advisorCount: Array.isArray(state.professors) ? state.professors.length : 0
  };

  return `
    <div data-module="women-farmer-zone" data-zone-dashboard="women-farmer" class="space-y-6">
      ${renderZoneTopNavBar("women-farmer")}

      <!-- Compact Hero Header -->
      <section class="relative overflow-hidden rounded-3xl gv-hero-agritech text-white p-5 sm:p-7">
        <div class="absolute inset-0 gv-hero-grid pointer-events-none"></div>
        <div class="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-fuchsia-400/25 border border-fuchsia-300/40 text-fuchsia-100 text-[10px] font-extrabold uppercase tracking-wider">
              ${bn ? "নারী কৃষক ক্ষমতায়ন জোন" : "Women Farmer Empowerment Zone"}
            </span>
            <h2 class="font-display text-2xl sm:text-3xl font-bold leading-tight">
              Women Farmer Zone | নারী কৃষক সহায়তা কেন্দ্র
            </h2>
            <p class="text-xs sm:text-sm text-[#DCFCE7]/95 max-w-2xl">
              ${bn
                ? "সরকারি প্রকল্প (কৃষি ও গ্রামীণ), সরকারি হেল্পলাইন, আলোচনা বোর্ড, নিকটবর্তী পরিষেবা, SHG অনুসন্ধান, কৃষি প্রশিক্ষণ, নারী কৃষি-উদ্যোক্তা, সাফল্যের গল্প এবং বিশেষজ্ঞ পরামর্শ।"
                : "Women Eligibility Schemes, Official Helpline, Discussion Posts, Nearby Services, SHG Search, Women Agriculture Training, Women Agri-Entrepreneurship, Women Success Stories & Expert Guidance."}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${state.isAdmin ? `
              <button type="button" data-nav="admin" data-open-admin-sub="women-cms" class="px-3 py-1.5 min-h-[36px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
                Admin CMS ↗
              </button>
            ` : ""}
            ${renderBilingualBar(lang, false)}
          </div>
        </div>
      </section>

      <!-- International Year of the Woman Farmer (2026) Banner -->
      ${renderInternationalBanner(lang)}

      <!-- Exact 9 Features in Exact Required Order (1 → 9) -->
      ${renderWomenZoneHomeGrid(state, lang, stats)}

      <!-- Shared Common Services (ONLY on Women Farmer Zone Home) -->
      ${renderSharedCommonModulesSection(state, "women-farmer")}
    </div>
  `;
}
