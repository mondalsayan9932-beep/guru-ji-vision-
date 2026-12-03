// ============================================================================
// GURU JI VISION — SKILL COURSES ZONE USER INTERFACE (REDESIGNED & BILINGUAL)
// ============================================================================
// Complete, bilingual (EN + BN), mobile-friendly Skill Courses Zone featuring:
// 1. Four attractive square audience cards in a 2x2 grid:
//      Everyone | Women Farmer | Agriculture Students | Farmers
// 2. Separate 5th section below: Seminar & Workshop
// 3. Preserved courses & categories with working All Skill Categories &
//    All Formats filters (fixed course count message completely removed!)
// 4. Full bilingual (EN + BN) course details, objectives, materials, practical
//    activities, step-by-step instructions, YouTube videos, PDFs & progress
// 5. Women Farmer & Farmer YouTube training videos (reusing `womenVideos`)
// 6. Student Competitive Examinations (inside Agriculture Students)
// ============================================================================

import { escapeHtml, safeUrl } from "./calculators.js";
import { extractYouTubeInfo } from "./edu-cms-utils.js";
import { renderFeatureNavCard } from "./zone-nav-card.js";
import { renderIsolatedSectionHeader } from "./navigation-utils.js";
import {
  CAREER_PREP_CATEGORIES,
  CAREER_PREP_CATEGORY_MAP,
  CAREER_RECORD_KINDS,
  SKILL_AUDIENCE_MAP,
  SKILL_AUDIENCE_ROLES,
  SKILL_AUDIENCE_SECTIONS,
  SKILL_CATEGORIES,
  SKILL_CATEGORY_MAP,
  evaluateProgramCompletion,
  filterSkillCareerResources,
  filterSkillPrograms,
  filterVideosForSkillAudience,
  mergeSkillCareerResources,
  mergeSkillPrograms
} from "./skill-zone-data.js";
import { renderSeminarLandingCard, renderSkillSeminarsUserView } from "./skill-seminars-ui.js";
import { renderStudentCompetitiveExamsView } from "./competitive-exam-ui.js";

function getProgressMap(state) {
  const list = Array.isArray(state.userSkillProgress) ? state.userSkillProgress : [];
  return new Map(list.map((p) => [p.programId || p.id, p]));
}

function pickBi(isBn, bnVal, enVal) {
  if (isBn && typeof bnVal === "string" && bnVal.trim()) return bnVal.trim();
  return String(enVal || bnVal || "").trim();
}

function renderAudienceBadges(targetRoles = ["ALL"], isBn = false) {
  const roles = Array.isArray(targetRoles) && targetRoles.length ? targetRoles : ["ALL"];
  return roles.map((r) => {
    const meta = SKILL_AUDIENCE_MAP[r] || SKILL_AUDIENCE_MAP.ALL;
    const cls = r === "WOMEN_FARMER"
      ? "bg-fuchsia-50 text-fuchsia-900 border-fuchsia-200"
      : r === "FARMER"
        ? "bg-amber-50 text-amber-900 border-amber-200"
        : r === "STUDENT"
          ? "bg-emerald-50 text-emerald-900 border-emerald-200"
          : "bg-slate-100 text-slate-800 border-slate-200";
    return `<span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${cls}">${escapeHtml(isBn ? meta.bn : meta.en)}</span>`;
  }).join("");
}

function renderBilingualSwitch(isBn) {
  return `
    <div class="inline-flex items-center rounded-xl bg-white/15 border border-white/25 p-0.5 text-[11px] font-extrabold" role="group" aria-label="Language switch">
      <button type="button" data-skill-lang="en" class="min-h-[32px] px-2.5 py-1 rounded-lg transition-colors ${!isBn ? "bg-white text-[#14532D] shadow-sm" : "text-white hover:bg-white/10"}">English</button>
      <button type="button" data-skill-lang="bn" class="min-h-[32px] px-2.5 py-1 rounded-lg transition-colors ${isBn ? "bg-white text-[#14532D] shadow-sm" : "text-white hover:bg-white/10"}">বাংলা</button>
    </div>
  `;
}

function renderVideoPlayerModal(state, isBn) {
  const modal = state.skillZone?.activeVideoModal;
  if (!modal || !modal.videoId) return "";
  const watchUrl = safeUrl(modal.youtubeUrl || `https://www.youtube.com/watch?v=${modal.videoId}`);
  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(modal.videoId)}?rel=0&modestbranding=1`;
  const title = pickBi(isBn, modal.titleBn, modal.title) || "Training Video";
  const desc = pickBi(isBn, modal.descriptionBn, modal.description);

  return `
    <div data-skill-video-modal="1" class="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div class="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#CDE0D3]">
        <div class="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#14532D] text-white">
          <h4 class="text-sm font-extrabold line-clamp-1">${escapeHtml(title)}</h4>
          <button type="button" data-skill-close-video="1" class="min-h-[36px] px-3 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold shrink-0">
            ${isBn ? "বন্ধ করুন ✕" : "Close ✕"}
          </button>
        </div>
        <div class="relative w-full aspect-video bg-black">
          <iframe
            src="${escapeHtml(embedUrl)}"
            title="${escapeHtml(title)}"
            class="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
        <div class="p-4 space-y-2.5">
          ${desc ? `<p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(desc)}</p>` : ""}
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            ${modal.sourceName ? `<span class="text-[11px] font-bold text-[#15803D]">${escapeHtml(modal.sourceName)}</span>` : "<span></span>"}
            ${watchUrl ? `
              <a href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold">
                ▶ ${isBn ? "YouTube-এ দেখুন ↗" : "Watch on YouTube ↗"}
              </a>
            ` : ""}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderSkillZoneWorkspace(state, {
  topNavHtml = "",
  commonModulesHtml = "",
  connectedModulesHtml = ""
} = {}) {
  const isBn = state.lang === "bn";
  const sz = state.skillZone || {};
  const rawSub = sz.subTab || "dashboard";
  const validSubTabs = new Set(["dashboard", "programs", "seminars", "careers", "my-learning", "connected"]);
  const subTab = validSubTabs.has(rawSub) ? rawSub : "dashboard";

  const programs = mergeSkillPrograms(state.skillPrograms || [], false);
  const careers = mergeSkillCareerResources(
    state.skillCareerResources || [],
    state.careerOpportunities || [],
    false
  );
  const progressMap = getProgressMap(state);

  const enrolledEntries = programs
    .map((p) => {
      const rec = progressMap.get(p.id);
      if (!rec || rec.enrolled !== true) return null;
      const evalRes = evaluateProgramCompletion(p, rec.completedLessonIds || []);
      return { program: p, progress: rec, evalRes };
    })
    .filter(Boolean);

  const completedCount = enrolledEntries.filter((e) => e.evalRes.isCompleted).length;
  const inProgressCount = enrolledEntries.length - completedCount;

  const secondaryTabs = [
    {
      key: "careers",
      label: isBn ? "চাকরি ও ক্যারিয়ার" : "Job & Career Prep",
      desc: isBn ? "সরকারি নিয়োগ বিজ্ঞপ্তি, ইন্টার্নশিপ ও ক্যারিয়ার গাইড" : "Official exam alerts, internships & career guides",
      badge: isBn ? "ক্যারিয়ার" : "Career Hub",
      icon: "briefcase",
      accent: "emerald"
    },
    {
      key: "my-learning",
      label: isBn ? "আমার অগ্রগতি" : "My Progress",
      desc: isBn ? "এনরোল করা কোর্স, পাঠের অগ্রগতি ও সার্টিফিকেট" : "Enrolled lessons, progress tracker & certificates",
      badge: `${enrolledEntries.length} ${isBn ? "এনরোল্ড" : "Enrolled"}`,
      icon: "checkCircle2",
      accent: "indigo"
    },
    {
      key: "connected",
      label: isBn ? "মেন্টরশিপ ও টুলস" : "Mentorship & Tools",
      desc: isBn ? "ফ্যাকাল্টি মেন্টর, মক টেস্ট ও কৃষি ক্যালকুলেটর" : "Faculty mentors, mock tests, tools & live meets",
      badge: isBn ? "টুলস" : "Modules",
      icon: "compass",
      accent: "sky"
    }
  ];

  // STRICT SECTION-WISE INTERFACE ISOLATION:
  if (subTab !== "dashboard") {
    const activeRole = sz.audienceRole || "ALL";
    const activeAudMeta = SKILL_AUDIENCE_SECTIONS.find((s) => s.key === activeRole) || SKILL_AUDIENCE_SECTIONS[0];

    let headerTitle = "";
    let headerSubtitle = "";
    if (subTab === "programs") {
      headerTitle = isBn ? `${activeAudMeta.bn} — স্কিল কোর্স` : `${activeAudMeta.en} — Skill Courses`;
      headerSubtitle = isBn ? activeAudMeta.shortDescBn : activeAudMeta.shortDescEn;
    } else if (subTab === "seminars") {
      headerTitle = isBn ? "সেমিনার ও ওয়ার্কশপ" : "Seminar & Workshop";
      headerSubtitle = isBn
        ? "কৃষি শিক্ষার্থী, কৃষক ও নারী কৃষকদের জন্য সেমিনার, ওয়ার্কশপ, পোস্টার ও ভিডিও"
        : "Seminars, workshops, posters, schedules, speakers, registration & video links";
    } else {
      const secMeta = secondaryTabs.find((t) => t.key === subTab) || secondaryTabs[0];
      headerTitle = secMeta.label;
      headerSubtitle = secMeta.desc;
    }

    const audienceSwitcherBar = subTab === "programs" ? `
      <div class="gv-card p-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-extrabold text-[#14532D] mr-1">${isBn ? "বিভাগ:" : "Audience:"}</span>
          ${SKILL_AUDIENCE_ROLES.map((r) => {
            const active = activeRole === r.key;
            return `
              <button
                type="button"
                data-skill-role="${r.key}"
                class="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                  active
                    ? "bg-[#14532D] text-white shadow-sm"
                    : "bg-[#F7F9F5] text-[#14532D] hover:bg-[#ECFDF5] border border-[#CDE0D3]"
                }"
              >${escapeHtml(isBn ? r.bn : r.en)}</button>
            `;
          }).join("")}
        </div>
        <div class="inline-flex items-center rounded-xl bg-[#EDF4EE] p-0.5 text-[11px] font-extrabold">
          <button type="button" data-skill-lang="en" class="min-h-[32px] px-2.5 py-1 rounded-lg ${!isBn ? "bg-[#14532D] text-white" : "text-[#14532D]"}">EN</button>
          <button type="button" data-skill-lang="bn" class="min-h-[32px] px-2.5 py-1 rounded-lg ${isBn ? "bg-[#14532D] text-white" : "text-[#14532D]"}">বাংলা</button>
        </div>
      </div>
    ` : "";

    return `
      <div data-module="skill-zone" data-skill-active-section="${escapeHtml(subTab)}" class="space-y-5 animate-fade-up">
        ${renderIsolatedSectionHeader({
          zoneRoute: "skill-zone",
          sectionKey: subTab,
          sectionBadge: isBn ? "স্কিল কোর্স জোন" : "Skill Courses Zone",
          title: headerTitle,
          subtitle: headerSubtitle,
          isBn,
          rightActionsHtml: state.isAdmin ? `
            <button type="button" data-nav="admin" data-from-zone="skill-zone" data-open-admin-sub="skill-cms" class="px-3 py-1.5 min-h-[36px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
              Admin CMS ↗
            </button>
          ` : ""
        })}

        ${audienceSwitcherBar}

        ${subTab === "programs" ? renderSkillProgramsWorkspace(state, programs, progressMap, isBn) : ""}
        ${subTab === "seminars" ? renderSkillSeminarsUserView(state, isBn) : ""}
        ${subTab === "careers" ? renderSkillCareerPrepSection(state, careers, isBn) : ""}
        ${subTab === "my-learning" ? renderUserProgressSection(state, enrolledEntries, inProgressCount, completedCount, isBn) : ""}
        ${subTab === "connected" ? connectedModulesHtml : ""}

        ${renderVideoPlayerModal(state, isBn)}
      </div>
    `;
  }

  // ============================================================================
  // SKILL COURSES ZONE LANDING PAGE (4 SQUARE AUDIENCE CARDS + SEMINAR & WORKSHOP)
  // ============================================================================
  return `
    <div data-zone-dashboard="skill-zone" class="space-y-6">
      ${topNavHtml}

      <!-- Skill Courses Zone Hero Banner -->
      <section class="relative overflow-hidden rounded-3xl gv-hero-agritech text-white p-5 sm:p-7">
        <div class="absolute inset-0 gv-hero-grid pointer-events-none"></div>
        <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-teal-300/25 border border-teal-200/40 text-teal-100 text-[10px] font-extrabold uppercase tracking-wider">
                ${isBn ? "দ্বিভাষিক দক্ষতা উন্নয়ন • প্রশিক্ষণ • সেমিনার • পরীক্ষা" : "Bilingual Skill Training • Videos • Seminars • Competitive Exams"}
              </span>
              ${renderBilingualSwitch(isBn)}
            </div>
            <h2 class="font-display text-2xl sm:text-3xl font-bold leading-tight">
              ${isBn ? "স্কিল কোর্স জোন | দক্ষতা ও প্রশিক্ষণ কেন্দ্র" : "Skill Courses Zone | স্কিল ও প্রশিক্ষণ জোন"}
            </h2>
            <p class="text-xs sm:text-sm text-[#DCFCE7]/95 max-w-2xl">
              ${isBn
                ? "সবার জন্য, নারী কৃষক, কৃষি শিক্ষার্থী এবং কৃষকদের জন্য সহজ বাংলা ও ইংরেজিতে প্রশিক্ষণ কোর্স, YouTube ভিডিও, সেমিনার ও প্রতিযোগিতামূলক পরীক্ষা।"
                : "Choose your learning section below for bilingual courses, hands-on training videos, competitive exams, and live agricultural seminars & workshops."}
            </p>
          </div>
          ${state.isAdmin ? `
            <button type="button" data-nav="admin" data-from-zone="skill-zone" data-open-admin-sub="skill-cms" class="min-h-[42px] px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold shrink-0 self-start lg:self-center shadow-sm">
              ⚙️ Manage Skill CMS ↗
            </button>
          ` : ""}
        </div>
      </section>

      <!-- FOUR AUDIENCE-BASED SQUARE CARDS IN CLEAN 2x2 GRID -->
      <section data-skill-audience-grid="1" class="space-y-3">
        <div class="px-1">
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] tracking-tight">
            ${isBn ? "আপনার শেখার বিভাগ নির্বাচন করুন" : "Choose Your Learning Section"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${isBn ? "যেকোনো কার্ডে ট্যাপ করে সংশ্লিষ্ট কোর্স, ভিডিও ও প্রশিক্ষণ দেখুন।" : "Tap any section card below to explore tailored courses, videos, and resources."}
          </p>
        </div>

        <nav
          aria-label="Skill Courses Audience Sections"
          class="grid grid-cols-2 gap-3 sm:gap-4"
        >
          ${SKILL_AUDIENCE_SECTIONS.map((sec) => `
            <button
              type="button"
              data-skill-audience-card="${sec.key}"
              class="group text-left aspect-square sm:aspect-[4/3] min-h-[168px] rounded-3xl border-2 ${sec.border} bg-gradient-to-br ${sec.gradient} p-4 sm:p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${sec.iconBg} text-white flex items-center justify-center text-2xl sm:text-3xl shadow-sm shrink-0">
                  ${sec.icon}
                </div>
                <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full border text-[10px] font-extrabold ${sec.badgeCls}">
                  ${isBn ? "প্রবেশ করুন →" : "Explore →"}
                </span>
              </div>
              <div class="space-y-1">
                <h4 class="font-display text-sm sm:text-lg font-bold text-[#132219] group-hover:text-[#14532D] leading-snug">
                  ${escapeHtml(isBn ? sec.bn : sec.en)}
                </h4>
                <p class="text-[11px] sm:text-xs text-[#475569] leading-snug line-clamp-3">
                  ${escapeHtml(isBn ? sec.shortDescBn : sec.shortDescEn)}
                </p>
              </div>
            </button>
          `).join("")}
        </nav>
      </section>

      <!-- FIFTH SEPARATE SECTION: SEMINAR & WORKSHOP -->
      ${renderSeminarLandingCard(state, isBn)}

      <!-- Preserved Quick Access Modules (Career Prep, My Progress, Mentorship & Tools) -->
      <section class="space-y-3">
        <div class="px-1">
          <h3 class="text-sm sm:text-base font-extrabold text-[#14532D] tracking-tight">
            ${isBn ? "ক্যারিয়ার, অগ্রগতি ও অতিরিক্ত সহায়তা" : "Career Prep, My Progress & Learning Support"}
          </h3>
        </div>
        <nav
          data-feature-card-grid="skill-sections"
          class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5"
          aria-label="Additional Skill Modules"
        >
          ${secondaryTabs.map((t) => renderFeatureNavCard({
            zone: "skill",
            variant: "tab-card",
            accent: t.accent,
            icon: t.icon,
            title: t.label,
            subtitle: t.desc,
            badge: t.badge,
            attrs: { "data-skill-sub": t.key }
          })).join("")}
        </nav>
      </section>

      <!-- 5 Common Services (ONLY on Skill Zone Home) -->
      ${commonModulesHtml}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 1. AUDIENCE WORKSPACE (COURSES + WOMEN/FARMER VIDEOS + STUDENT EXAMS)
// ----------------------------------------------------------------------------
function renderSkillProgramsWorkspace(state, allPrograms, progressMap, isBn) {
  const sz = state.skillZone || {};
  const activeRole = sz.audienceRole || "ALL";
  const studentMode = sz.studentSubMode || "courses"; // courses | exams

  // Agriculture Students section has a clean switcher: Skill Courses | Competitive Examinations
  const studentModeSwitcher = activeRole === "STUDENT" ? `
    <div class="gv-card p-2.5 flex flex-wrap gap-2 bg-gradient-to-r from-sky-50 via-white to-emerald-50 border border-sky-200">
      <button
        type="button"
        data-skill-student-mode="courses"
        class="flex-1 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
          studentMode === "courses" ? "bg-[#14532D] text-white shadow-sm" : "bg-white text-[#14532D] border border-[#CDE0D3]"
        }"
      >📚 ${isBn ? "কৃষি দক্ষতা কোর্সসমূহ" : "Agriculture Skill Courses"}</button>
      <button
        type="button"
        data-skill-student-mode="exams"
        class="flex-1 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
          studentMode === "exams" ? "bg-[#14532D] text-white shadow-sm" : "bg-white text-[#14532D] border border-[#CDE0D3]"
        }"
      >🎯 ${isBn ? "প্রতিযোগিতামূলক পরীক্ষা (IBPS, NABARD, WBPSC, ICAR)" : "Competitive Examinations (IBPS, NABARD, WBPSC, ICAR)"}</button>
    </div>
  ` : "";

  if (activeRole === "STUDENT" && studentMode === "exams") {
    return `
      <div class="space-y-4">
        ${studentModeSwitcher}
        ${renderStudentCompetitiveExamsView(state, isBn)}
      </div>
    `;
  }

  // Women Farmer & Farmers sections include curated YouTube training videos from existing `womenVideos`
  const audienceVideos = (activeRole === "WOMEN_FARMER" || activeRole === "FARMER")
    ? filterVideosForSkillAudience(state.womenVideos || [], activeRole)
    : [];

  return `
    <div class="space-y-5">
      ${studentModeSwitcher}
      ${renderSkillProgramsSection(state, allPrograms, progressMap, isBn)}
      ${(activeRole === "WOMEN_FARMER" || activeRole === "FARMER")
        ? renderAudienceYouTubeVideosSection(audienceVideos, activeRole, state.isAdmin, isBn)
        : ""}
    </div>
  `;
}

function renderAudienceYouTubeVideosSection(videos, audienceRole, isAdmin, isBn) {
  const isWomen = audienceRole === "WOMEN_FARMER";
  const heading = isWomen
    ? (isBn ? "নারী কৃষকদের জন্য YouTube প্রশিক্ষণ ভিডিও" : "Women Farmer Training Videos (YouTube)")
    : (isBn ? "কৃষকদের জন্য YouTube প্রশিক্ষণ ভিডিও" : "Farmers Agricultural Training Videos (YouTube)");
  const sub = isWomen
    ? (isBn ? "খাদ্য প্রক্রিয়াকরণ, দুগ্ধ, নার্সারি, জৈব চাষ ও স্বনির্ভর দলের ব্যবহারিক ভিডিও।" : "Practical training videos for Women Farmers & SHGs.")
    : (isBn ? "আধুনিক চাষ, রোগ-পোকা দমন, জৈব সার ও খামার ব্যবস্থাপনার প্রশিক্ষণ ভিডিও।" : "Field-level agricultural training videos for Farmers.");

  return `
    <section data-skill-audience-videos="${escapeHtml(audienceRole)}" class="space-y-3 pt-2 border-t border-[#D9EAE0]">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h3 class="text-base font-extrabold text-[#14532D]">▶ ${escapeHtml(heading)}</h3>
          <p class="text-xs text-[#475569]">${escapeHtml(sub)}</p>
        </div>
        ${isAdmin ? `
          <button type="button" data-nav="admin" data-from-zone="skill-zone" data-open-admin-sub="skill-cms" data-open-scms-section="videos" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
            + ${isBn ? "ভিডিও যোগ করুন" : "Add YouTube Video"}
          </button>
        ` : ""}
      </div>

      ${videos.length === 0 ? `
        <div class="gv-card p-5 text-center space-y-1.5">
          <p class="text-xs font-bold text-[#14532D]">
            ${isBn ? "এই বিভাগের জন্য এখনো কোনো YouTube প্রশিক্ষণ ভিডিও প্রকাশিত হয়নি।" : "No published YouTube training videos for this section yet."}
          </p>
          <p class="text-[11px] text-[#64748B]">
            ${isBn ? "অ্যাডমিন ড্যাশবোর্ড থেকে ভিডিও যোগ করলেই এখানে সরাসরি প্লেয়ারসহ দেখা যাবে।" : "Videos added through the Admin Dashboard will appear here with inline playback."}
          </p>
        </div>
      ` : `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${videos.map((v) => {
            const title = pickBi(isBn, v.titleBn, v.title);
            const desc = pickBi(isBn, v.descriptionBn, v.description);
            const thumb = safeUrl(v.thumbnailUrl || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`);
            const watchUrl = safeUrl(v.youtubeUrl || `https://www.youtube.com/watch?v=${v.videoId}`);
            return `
              <article data-skill-yt-card="${escapeHtml(v.id)}" class="gv-card overflow-hidden flex flex-col justify-between border border-[#D9EAE0]">
                <div>
                  <button
                    type="button"
                    data-skill-play-video="${escapeHtml(v.id)}"
                    class="relative w-full aspect-video bg-slate-900 block group overflow-hidden"
                    aria-label="Play ${escapeHtml(title)}"
                  >
                    ${thumb ? `<img src="${escapeHtml(thumb)}" alt="${escapeHtml(title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />` : ""}
                    <span class="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                      <span class="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center text-lg shadow-lg">▶</span>
                    </span>
                  </button>
                  <div class="p-4 space-y-1.5">
                    <h4 class="text-sm font-extrabold text-[#132219] leading-snug line-clamp-2">${escapeHtml(title)}</h4>
                    ${desc ? `<p class="text-[11px] text-[#475569] line-clamp-2">${escapeHtml(desc)}</p>` : ""}
                    ${v.sourceName ? `<p class="text-[10px] font-bold text-[#15803D]">${escapeHtml(v.sourceName)}</p>` : ""}
                  </div>
                </div>
                <div class="px-4 py-3 bg-[#F8FBF8] border-t border-[#E2ECE5] flex items-center justify-between gap-2">
                  <button type="button" data-skill-play-video="${escapeHtml(v.id)}" class="min-h-[36px] px-3 py-1 rounded-xl bg-[#14532D] text-white text-[11px] font-extrabold">
                    ▶ ${isBn ? "ভিডিও দেখুন" : "Play Video"}
                  </button>
                  ${watchUrl ? `
                    <a href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-extrabold text-rose-800 hover:underline">
                      YouTube ↗
                    </a>
                  ` : ""}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// 2. TRAINING PROGRAMS & WORKING FILTERS (NO FIXED COURSE COUNT MESSAGE!)
// ----------------------------------------------------------------------------
function renderSkillProgramsSection(state, allPrograms, progressMap, isBn) {
  const sz = state.skillZone || {};
  const activeCat = sz.category || "ALL";
  const activeRole = sz.audienceRole || "ALL";
  const activeFormat = sz.format || "ALL";
  const search = sz.search || "";
  const expandedId = sz.expandedProgramId || "";

  const filtered = filterSkillPrograms(allPrograms, {
    category: activeCat,
    audienceRole: activeRole,
    format: activeFormat,
    search
  });

  return `
    <section data-skill-programs-view="1" class="space-y-4">
      <!-- Search, All Skill Categories & All Formats Filter Bar -->
      <div class="gv-card p-4 space-y-3">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div class="md:col-span-5">
            <label for="skillSearchInput" class="sr-only">Search skill courses</label>
            <input
              id="skillSearchInput"
              type="search"
              value="${escapeHtml(search)}"
              placeholder="${isBn ? "কোর্স, প্রশিক্ষণ, প্রদানকারী বা বিষয় খুঁজুন..." : "Search skill courses, training providers, topics..."}"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs sm:text-sm bg-white"
            />
          </div>
          <div class="md:col-span-4">
            <label for="skillCategorySelect" class="sr-only">Filter by skill category</label>
            <select id="skillCategorySelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${activeCat === "ALL" ? "selected" : ""}>${isBn ? "সকল দক্ষতা বিভাগ" : "All Skill Categories"}</option>
              ${SKILL_CATEGORIES.map((c) => `
                <option value="${c.key}" ${activeCat === c.key ? "selected" : ""}>
                  ${escapeHtml(isBn ? c.bn : c.en)}
                </option>
              `).join("")}
            </select>
          </div>
          <div class="md:col-span-3">
            <label for="skillFormatSelect" class="sr-only">Filter by resource format</label>
            <select id="skillFormatSelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${activeFormat === "ALL" ? "selected" : ""}>${isBn ? "সব ফরম্যাট" : "All Formats"}</option>
              <option value="VIDEO" ${activeFormat === "VIDEO" ? "selected" : ""}>${isBn ? "YouTube ভিডিও" : "YouTube Video"}</option>
              <option value="COURSE" ${activeFormat === "COURSE" ? "selected" : ""}>${isBn ? "অনলাইন কোর্স" : "Online Course"}</option>
              <option value="PDF" ${activeFormat === "PDF" ? "selected" : ""}>${isBn ? "PDF গাইড" : "PDF Guide"}</option>
              <option value="CERT" ${activeFormat === "CERT" ? "selected" : ""}>${isBn ? "সার্টিফিকেট তথ্য" : "Certificate Info"}</option>
            </select>
          </div>
        </div>

        <!-- Category Quick Chips -->
        <div class="flex flex-wrap gap-1.5" data-skill-category-chips="1">
          <button
            type="button"
            data-skill-cat="ALL"
            class="zn-chip-btn ${activeCat === "ALL" ? "is-active" : ""}"
          >${isBn ? "সকল বিভাগ" : "All Categories"}</button>
          ${SKILL_CATEGORIES.map((c) => `
            <button
              type="button"
              data-skill-cat="${c.key}"
              class="zn-chip-btn ${activeCat === c.key ? "is-active" : ""}"
            >${escapeHtml(isBn ? c.bn : c.en)}</button>
          `).join("")}
        </div>

        ${(activeCat !== "ALL" || activeFormat !== "ALL" || search) ? `
          <div class="flex justify-end">
            <button type="button" data-skill-reset-filters="1" class="text-xs font-extrabold text-[#14532D] underline">
              ${isBn ? "ফিল্টার রিসেট করুন" : "Reset Filters"}
            </button>
          </div>
        ` : ""}
      </div>

      ${filtered.length === 0 ? `
        <div class="gv-card p-6 text-center space-y-2">
          <p class="text-sm font-extrabold text-[#14532D]">${isBn ? "এই ফিল্টারে কোনো প্রশিক্ষণ প্রোগ্রাম পাওয়া যায়নি" : "No skill courses match the selected filters"}</p>
          <p class="text-xs text-[#496052]">${isBn ? "অন্য বিভাগ নির্বাচন করুন অথবা সার্চ শব্দ পরিবর্তন করুন।" : "Try selecting another category, format, or clearing the search box."}</p>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${filtered.map((prog) => renderSkillProgramCard(prog, progressMap.get(prog.id), expandedId === prog.id, state, isBn)).join("")}
        </div>
      `}
    </section>
  `;
}

function renderSkillProgramCard(prog, progressRec, isExpanded, state, isBn) {
  const cat = SKILL_CATEGORY_MAP[prog.category] || SKILL_CATEGORIES[0];
  const enrolled = Boolean(progressRec && progressRec.enrolled === true);
  const evalRes = evaluateProgramCompletion(prog, progressRec?.completedLessonIds || []);
  const completedSet = new Set(evalRes.completedLessonIds);

  const ytInfo = prog.youtubeUrl ? extractYouTubeInfo(prog.youtubeUrl) : null;
  const courseLink = safeUrl(prog.courseUrl || "");
  const pdfLink = safeUrl(prog.pdfUrl || "");
  const applyLink = safeUrl(prog.applicationUrl || "");
  const sourceLink = safeUrl(prog.officialSourceUrl || "");
  const certLink = safeUrl(prog.certificateUrl || "");

  const title = pickBi(isBn, prog.titleBn, prog.title);
  const provider = pickBi(isBn, prog.providerBn, prog.provider);
  const description = pickBi(isBn, prog.descriptionBn, prog.description);
  const eligibility = pickBi(isBn, prog.eligibilityBn, prog.eligibility);
  const duration = pickBi(isBn, prog.durationBn, prog.duration);
  const verifiedFees = pickBi(isBn, prog.verifiedFeesBn, prog.verifiedFees);
  const certDetails = pickBi(isBn, prog.certificateDetailsBn, prog.certificateDetails);

  const objectives = pickBi(isBn, prog.objectivesBn, prog.objectivesEn);
  const materials = pickBi(isBn, prog.materialsBn, prog.materialsEn);
  const trainingMethod = pickBi(isBn, prog.trainingMethodBn, prog.trainingMethodEn);
  const practicalActivities = pickBi(isBn, prog.practicalActivitiesBn, prog.practicalActivitiesEn);
  const instructions = pickBi(isBn, prog.instructionsBn, prog.instructionsEn);
  const completionInfo = pickBi(isBn, prog.completionInfoBn, prog.completionInfoEn);

  return `
    <article data-skill-program-card="${escapeHtml(prog.id)}" class="gv-card p-5 flex flex-col justify-between gap-3 border ${evalRes.isCompleted ? "border-emerald-400 bg-emerald-50/20" : "border-[#D9EAE0]"}">
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(cat.badge)}">${escapeHtml(isBn ? cat.bn : cat.en)}</span>
          ${renderAudienceBadges(prog.targetRoles, isBn)}
          ${enrolled ? `
            <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${evalRes.isCompleted ? "bg-emerald-700 text-white" : "bg-teal-100 text-teal-950"}">
              ${evalRes.isCompleted ? (isBn ? "✓ সম্পন্ন" : "✓ Completed") : `${evalRes.progressPercent}% ${isBn ? "সম্পন্ন" : "Progress"}`}
            </span>
          ` : ""}
        </div>

        <div>
          <h3 class="text-sm sm:text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(title)}</h3>
          ${provider ? `<p class="text-[11px] font-bold text-[#15803D] mt-0.5">${escapeHtml(provider)}</p>` : ""}
        </div>

        <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(description)}</p>

        <!-- Key Bilingual Metadata Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-[#F8FBF8] border border-[#E2ECE5] rounded-2xl p-3">
          ${eligibility ? `<div><span class="font-extrabold text-[#14532D]">${isBn ? "যোগ্যতা:" : "Eligibility:"}</span> <span class="text-[#334155]">${escapeHtml(eligibility)}</span></div>` : ""}
          ${duration ? `<div><span class="font-extrabold text-[#14532D]">${isBn ? "সময়কাল:" : "Duration:"}</span> <span class="text-[#334155]">${escapeHtml(duration)}</span></div>` : ""}
          ${verifiedFees ? `<div><span class="font-extrabold text-[#14532D]">${isBn ? "ফি / খরচ:" : "Verified Fees:"}</span> <span class="text-[#334155]">${escapeHtml(verifiedFees)}</span></div>` : ""}
          ${certDetails ? `<div><span class="font-extrabold text-[#14532D]">${isBn ? "সার্টিফিকেট:" : "Certificate:"}</span> <span class="text-[#334155]">${escapeHtml(certDetails)}</span></div>` : ""}
        </div>

        ${enrolled ? `
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[11px] font-bold text-[#14532D]">
              <span>${isBn ? "পাঠের অগ্রগতি:" : "Lesson Progress:"} ${evalRes.completedCount}/${evalRes.totalLessons}</span>
              <span>${evalRes.progressPercent}%</span>
            </div>
            <div class="w-full h-2 rounded-full bg-[#E2ECE5] overflow-hidden">
              <div class="h-full rounded-full ${evalRes.isCompleted ? "bg-emerald-600" : "bg-teal-600"}" style="width:${evalRes.progressPercent}%"></div>
            </div>
          </div>
        ` : ""}

        <!-- Expanded Complete Bilingual Course Details, Video & Lesson Checklist -->
        ${isExpanded ? `
          <div class="pt-3 border-t border-[#E2ECE5] space-y-3">
            ${(objectives || materials || trainingMethod || practicalActivities || instructions || completionInfo) ? `
              <div class="space-y-2 text-[11px]">
                ${objectives ? `
                  <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                    <div class="font-extrabold text-[#14532D] mb-0.5">🎯 ${isBn ? "শেখার লক্ষ্য (Learning Objectives)" : "Learning Objectives"}</div>
                    <p class="text-[#334155] leading-relaxed">${escapeHtml(objectives)}</p>
                  </div>
                ` : ""}
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${materials ? `
                    <div class="p-3 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5]">
                      <div class="font-extrabold text-[#14532D] mb-0.5">🧰 ${isBn ? "প্রয়োজনীয় উপকরণ" : "Required Materials"}</div>
                      <p class="text-[#334155] leading-relaxed">${escapeHtml(materials)}</p>
                    </div>
                  ` : ""}
                  ${trainingMethod ? `
                    <div class="p-3 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5]">
                      <div class="font-extrabold text-[#14532D] mb-0.5">📘 ${isBn ? "প্রশিক্ষণ পদ্ধতি" : "Training Method"}</div>
                      <p class="text-[#334155] leading-relaxed">${escapeHtml(trainingMethod)}</p>
                    </div>
                  ` : ""}
                </div>
                ${practicalActivities ? `
                  <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                    <div class="font-extrabold text-amber-950 mb-0.5">🌱 ${isBn ? "হাতে-কলমে অনুশীলন (Practical Activities)" : "Practical Activities"}</div>
                    <p class="text-[#334155] leading-relaxed">${escapeHtml(practicalActivities)}</p>
                  </div>
                ` : ""}
                ${instructions ? `
                  <div class="p-3 rounded-xl bg-sky-50/60 border border-sky-200">
                    <div class="font-extrabold text-sky-950 mb-0.5">📋 ${isBn ? "ধাপে ধাপে নির্দেশাবলি" : "Step-by-Step Instructions"}</div>
                    <p class="text-[#334155] whitespace-pre-line leading-relaxed">${escapeHtml(instructions)}</p>
                  </div>
                ` : ""}
                ${completionInfo ? `
                  <div class="p-2.5 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] text-[#496052]">
                    <span class="font-extrabold text-[#14532D]">🏅 ${isBn ? "সম্পূর্ণতা তথ্য:" : "Completion Info:"}</span> ${escapeHtml(completionInfo)}
                  </div>
                ` : ""}
              </div>
            ` : ""}

            ${ytInfo && ytInfo.ok ? `
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11px] font-extrabold text-[#14532D]">▶ ${isBn ? "প্রশিক্ষণ ভিডিও (YouTube)" : "Training Video (YouTube)"}</span>
                  <a href="${escapeHtml(ytInfo.canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-extrabold text-rose-700 hover:underline">
                    ${isBn ? "YouTube-এ খুলুন ↗" : "Watch on YouTube ↗"}
                  </a>
                </div>
                <div class="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#CDE0D3] bg-black">
                  <iframe
                    src="${escapeHtml(ytInfo.embedUrl)}"
                    title="${escapeHtml(title)}"
                    class="w-full h-full"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  ></iframe>
                </div>
              </div>
            ` : ""}

            <div class="space-y-1.5">
              <div class="text-xs font-extrabold text-[#14532D]">
                ${isBn ? `পাঠ তালিকা (${evalRes.totalLessons}টি পাঠ সম্পন্ন হলে কোর্স সম্পূর্ণ হবে)` : `Course Lessons (Complete all ${evalRes.totalLessons} lessons to unlock completion)`}
              </div>
              ${(prog.lessons || []).length === 0 ? `
                <p class="text-[11px] text-[#64748B]">${isBn ? "এই প্রোগ্রামের জন্য কোনো পাঠ যুক্ত করা হয়নি।" : "No lessons defined yet for this program."}</p>
              ` : `
                <div class="space-y-1.5">
                  ${(prog.lessons || []).map((lesson, idx) => {
                    const done = completedSet.has(lesson.id);
                    const lessonLabel = pickBi(isBn, lesson.titleBn, lesson.title);
                    return `
                      <label class="flex items-start gap-2.5 p-2.5 rounded-xl border ${done ? "bg-emerald-50 border-emerald-300" : "bg-white border-[#E2ECE5]"} ${enrolled ? "cursor-pointer hover:bg-[#F8FBF8]" : "opacity-80"}">
                        <input
                          type="checkbox"
                          data-skill-lesson-toggle="${escapeHtml(prog.id)}"
                          data-lesson-id="${escapeHtml(lesson.id)}"
                          ${done ? "checked" : ""}
                          ${!enrolled ? "disabled" : ""}
                          class="mt-0.5 w-4 h-4 accent-[#14532D]"
                        />
                        <span class="text-xs ${done ? "line-through text-emerald-900 font-bold" : "text-[#132219] font-semibold"}">
                          ${idx + 1}. ${escapeHtml(lessonLabel)}
                        </span>
                      </label>
                    `;
                  }).join("")}
                </div>
              `}
              ${!enrolled ? `
                <p class="text-[11px] text-amber-800 font-semibold">
                  ${isBn ? "পাঠ সম্পন্ন হিসেবে চিহ্নিত করতে আগে প্রোগ্রামে এনরোল (Enrol) করুন।" : "Click Enrol in Program below to track lessons and unlock completion."}
                </p>
              ` : ""}
            </div>
          </div>
        ` : ""}
      </div>

      <!-- Actions & Verified Links Footer -->
      <div class="pt-3 border-t border-[#E2ECE5] space-y-2.5">
        <div class="flex flex-wrap gap-1.5">
          ${ytInfo && ytInfo.ok ? `<a href="${escapeHtml(ytInfo.canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 text-[11px] font-extrabold">▶ ${isBn ? "ভিডিও" : "Watch YouTube"}</a>` : ""}
          ${courseLink ? `<a href="${escapeHtml(courseLink)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-extrabold">🌐 ${isBn ? "অনলাইন কোর্স" : "Online Course"}</a>` : ""}
          ${pdfLink ? `<a href="${escapeHtml(pdfLink)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-extrabold">📄 ${isBn ? "PDF গাইড" : "PDF Guide"}</a>` : ""}
          ${applyLink ? `<a href="${escapeHtml(applyLink)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-950 text-[11px] font-extrabold">📝 ${isBn ? "আবেদন / নিবন্ধন" : "Apply / Register"}</a>` : ""}
          ${sourceLink ? `<a href="${escapeHtml(sourceLink)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold">${isBn ? "সরকারি উৎস ↗" : "Official Source ↗"}</a>` : ""}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-skill-expand="${escapeHtml(prog.id)}"
            class="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-xs font-extrabold"
          >
            ${isExpanded
              ? (isBn ? "বিস্তারিত লুকান ▲" : "Hide Details ▲")
              : (isBn ? `বিস্তারিত ও পাঠ (${evalRes.totalLessons}) ▼` : `Full Guide & Lessons (${evalRes.totalLessons}) ▼`)}
          </button>

          ${!enrolled ? `
            <button
              type="button"
              data-skill-enrol="${escapeHtml(prog.id)}"
              class="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold"
            >${isBn ? "+ প্রোগ্রামে এনরোল করুন" : "+ Enrol in Program"}</button>
          ` : evalRes.certificateUnlocked ? `
            <div class="flex flex-wrap items-center gap-1.5">
              ${certLink ? `
                <a href="${escapeHtml(certLink)}" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">
                  🎓 ${isBn ? "সার্টিফিকেট পোর্টাল" : "Provider Certificate ↗"}
                </a>
              ` : ""}
              <button
                type="button"
                data-skill-view-cert="${escapeHtml(prog.id)}"
                class="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold"
              >🏅 ${isBn ? "সম্পূর্ণতা সনদ" : "Completion Record"}</button>
            </div>
          ` : `
            <span class="text-[11px] font-bold text-teal-800">
              ${isBn ? `আরও ${evalRes.remainingCount}টি পাঠ বাকি` : `${evalRes.remainingCount} lesson${evalRes.remainingCount === 1 ? "" : "s"} remaining`}
            </span>
          `}
        </div>
      </div>
    </article>
  `;
}

// ----------------------------------------------------------------------------
// 3. JOB & CAREER PREPARATION (PRESERVED)
// ----------------------------------------------------------------------------
function renderSkillCareerPrepSection(state, allCareers, isBn) {
  const sz = state.skillZone || {};
  const prepCat = sz.careerPrepCategory || "ALL";
  const recordKind = sz.careerRecordKind || "ALL";
  const audienceRole = sz.audienceRole || "ALL";
  const search = sz.careerSearch || "";

  const filtered = filterSkillCareerResources(allCareers, {
    prepCategory: prepCat,
    recordKind,
    audienceRole,
    search
  });

  const verifiedCount = allCareers.filter((c) => c.recordKind === "VERIFIED_NOTIFICATION").length;
  const guidanceCount = allCareers.filter((c) => c.recordKind !== "VERIFIED_NOTIFICATION").length;

  return `
    <section data-skill-careers-view="1" class="space-y-4">
      <div class="rounded-2xl bg-sky-50 border border-sky-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-xs font-extrabold text-sky-950">
            ${isBn ? "স্বচ্ছ ও যাচাইকৃত ক্যারিয়ার নীতি (ভুয়া বিজ্ঞপ্তি মুক্ত)" : "Verified Career Information Standard — Zero Fabricated Vacancies"}
          </div>
          <p class="text-[11px] text-sky-900 leading-relaxed">
            ${isBn
              ? "আমরা কখনোই ভুয়া চাকরির শূন্যপদ, বেতন বা শেষ তারিখ তৈরি করি না। প্রতিটি কার্ডে স্পষ্টভাবে লেখা থাকে এটি অ্যাডমিন-যাচাইকৃত অফিশিয়াল বিজ্ঞপ্তি নাকি সাধারণ ক্যারিয়ার প্রস্তুতি গাইড।"
              : "Guru Ji Vision never invents vacancies, salaries, recruitment deadlines, or job offers. Every card is clearly badged as either an Admin-Verified Official Notification or General Career Guidance."}
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5 shrink-0">
          <span class="px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-950 text-[10px] font-extrabold">
            ✓ Verified Notifications (${verifiedCount})
          </span>
          <span class="px-2.5 py-1 rounded-full bg-white border border-sky-300 text-sky-950 text-[10px] font-extrabold">
            📘 Career Guidance (${guidanceCount})
          </span>
        </div>
      </div>

      <div class="gv-card p-4 space-y-3">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div class="md:col-span-5">
            <label for="skillCareerSearchInput" class="sr-only">Search job and career resources</label>
            <input
              id="skillCareerSearchInput"
              type="search"
              value="${escapeHtml(search)}"
              placeholder="${isBn ? "চাকরি প্রস্তুতি, ইন্টার্নশিপ, রিজিউমে বা পরীক্ষা খুঁজুন..." : "Search agri jobs, internships, apprenticeships, resume, exams..."}"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs sm:text-sm bg-white"
            />
          </div>
          <div class="md:col-span-4">
            <label for="skillCareerCatSelect" class="sr-only">Filter career prep category</label>
            <select id="skillCareerCatSelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${prepCat === "ALL" ? "selected" : ""}>${isBn ? "সকল ক্যারিয়ার বিভাগ" : "All Career Prep Tracks"}</option>
              ${CAREER_PREP_CATEGORIES.map((c) => `
                <option value="${c.key}" ${prepCat === c.key ? "selected" : ""}>${escapeHtml(isBn ? c.bn : c.en)}</option>
              `).join("")}
            </select>
          </div>
          <div class="md:col-span-3">
            <label for="skillCareerKindSelect" class="sr-only">Filter notification vs guidance</label>
            <select id="skillCareerKindSelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${recordKind === "ALL" ? "selected" : ""}>${isBn ? "বিজ্ঞপ্তি ও গাইড (সব)" : "All (Notifications + Guidance)"}</option>
              <option value="VERIFIED_NOTIFICATION" ${recordKind === "VERIFIED_NOTIFICATION" ? "selected" : ""}>${isBn ? "শুধুমাত্র যাচাইকৃত বিজ্ঞপ্তি" : "Verified Official Notifications Only"}</option>
              <option value="CAREER_GUIDANCE" ${recordKind === "CAREER_GUIDANCE" ? "selected" : ""}>${isBn ? "শুধুমাত্র ক্যারিয়ার গাইডেন্স" : "Career Guidance & Prep Only"}</option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-skill-career-cat="ALL" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ${prepCat === "ALL" ? "bg-[#14532D] text-white border-[#14532D]" : "bg-[#F8FBF8] text-[#14532D] border-[#CDE0D3]"}">
            ${isBn ? "সব ট্র্যাক" : "All Tracks"}
          </button>
          ${CAREER_PREP_CATEGORIES.map((c) => `
            <button type="button" data-skill-career-cat="${c.key}" class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${prepCat === c.key ? "bg-[#14532D] text-white border-[#14532D]" : "bg-white text-[#1E3A2F] border-[#D9EAE0]"}">
              ${escapeHtml(isBn ? c.bn : c.en)}
            </button>
          `).join("")}
        </div>
      </div>

      ${filtered.length === 0 ? `
        <div class="gv-card p-6 text-center space-y-2">
          <p class="text-sm font-extrabold text-[#14532D]">
            ${recordKind === "VERIFIED_NOTIFICATION"
              ? (isBn ? "বর্তমানে কোনো অ্যাডমিন-যাচাইকৃত চাকরির বিজ্ঞপ্তি প্রকাশিত হয়নি।" : "No Admin-verified recruitment notifications match this filter right now.")
              : (isBn ? "কোনো ক্যারিয়ার রিসোর্স পাওয়া যায়নি।" : "No career preparation resources match this filter.")}
          </p>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${filtered.map((item) => {
            const cat = CAREER_PREP_CATEGORY_MAP[item.prepCategory] || CAREER_PREP_CATEGORIES[0];
            const kindMeta = CAREER_RECORD_KINDS[item.recordKind] || CAREER_RECORD_KINDS.CAREER_GUIDANCE;
            const srcUrl = safeUrl(item.officialSourceUrl || "");
            const appUrl = safeUrl(item.applicationUrl || "");
            const pdfUrl = safeUrl(item.pdfUrl || "");
            const yt = item.youtubeUrl ? extractYouTubeInfo(item.youtubeUrl) : null;
            return `
              <article data-skill-career-card="${escapeHtml(item.id)}" data-record-kind="${escapeHtml(item.recordKind)}" class="gv-card p-5 flex flex-col justify-between gap-3">
                <div class="space-y-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(kindMeta.cls)}">
                      ${item.recordKind === "VERIFIED_NOTIFICATION" ? "✓ " : "📘 "}${escapeHtml(isBn ? kindMeta.bn : kindMeta.en)}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-bold">${escapeHtml(isBn ? cat.bn : cat.en)}</span>
                    ${renderAudienceBadges(item.targetRoles, isBn)}
                  </div>
                  <h3 class="text-sm sm:text-base font-extrabold text-[#132219] leading-snug">
                    ${escapeHtml(isBn && item.titleBn ? item.titleBn : item.title)}
                  </h3>
                  ${item.organization ? `<p class="text-[11px] font-bold text-[#15803D]">${escapeHtml(item.organization)}</p>` : ""}
                  <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(item.summary || "")}</p>
                  ${item.eligibility ? `<div class="text-[11px] text-[#334155]"><span class="font-extrabold text-[#14532D]">${isBn ? "যোগ্যতা:" : "Eligibility:"}</span> ${escapeHtml(item.eligibility)}</div>` : ""}
                  ${item.deadline ? `<div class="text-[11px] font-bold text-rose-800">${isBn ? "যাচাইকৃত শেষ তারিখ:" : "Verified Deadline:"} ${escapeHtml(item.deadline)}</div>` : ""}
                  ${item.verifiedNote ? `<div class="text-[10px] text-[#64748B] bg-[#F8FBF8] border border-[#E2ECE5] rounded-xl px-2.5 py-1.5">${escapeHtml(item.verifiedNote)}</div>` : ""}
                </div>
                <div class="pt-2 border-t border-[#E2ECE5] flex flex-wrap gap-1.5">
                  ${appUrl ? `<a href="${escapeHtml(appUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0C3B20] text-white text-[11px] font-extrabold">${item.recordKind === "VERIFIED_NOTIFICATION" ? "Official Apply Portal ↗" : "Official Portal ↗"}</a>` : ""}
                  ${srcUrl && srcUrl !== appUrl ? `<a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">Official Source ↗</a>` : ""}
                  ${yt && yt.ok ? `<a href="${escapeHtml(yt.canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-[11px] font-extrabold">▶ Watch Guide</a>` : ""}
                  ${pdfUrl ? `<a href="${escapeHtml(pdfUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-[11px] font-extrabold">📄 PDF Guide</a>` : ""}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// 4. USER LEARNING PROGRESS, COMPLETED TRAINING & VERIFIED CERTIFICATES
// ----------------------------------------------------------------------------
function renderUserProgressSection(state, enrolledEntries, inProgressCount, completedCount, isBn) {
  if (!state.user) {
    return `
      <section data-skill-progress-view="1" class="gv-card p-6 sm:p-8 text-center space-y-3">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-[#ECFDF5] text-[#14532D] flex items-center justify-center text-2xl">🎓</div>
        <h3 class="font-display text-xl font-bold text-[#14532D]">
          ${isBn ? "আপনার শেখার অগ্রগতি ও সার্টিফিকেট সংরক্ষণ করুন" : "Sign In to Track Your Skill Progress & Certificates"}
        </h3>
        <p class="text-xs sm:text-sm text-[#496052] max-w-lg mx-auto">
          ${isBn
            ? "যেকোনো প্রশিক্ষণে এনরোল করতে, প্রতিটি পাঠ সম্পন্ন হিসেবে চিহ্নিত করতে এবং সম্পূর্ণ প্রশিক্ষণের সনদ দেখতে Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
            : "Sign in to enrol in skill programs, save lesson completion in your private cloud account, view completed training, and access unlocked certificates."}
        </p>
        <button type="button" data-action="open-auth" class="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold">
          ${isBn ? "Google দিয়ে সাইন ইন করুন" : "Sign In to Track Progress"}
        </button>
      </section>
    `;
  }

  const completedEntries = enrolledEntries.filter((e) => e.evalRes.isCompleted);
  const activeEntries = enrolledEntries.filter((e) => !e.evalRes.isCompleted);
  const viewingCertId = state.skillZone?.viewingCertificateId || "";
  const viewingCertEntry = completedEntries.find((e) => e.program.id === viewingCertId) || null;

  return `
    <section data-skill-progress-view="1" class="space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="gv-card p-4">
          <div class="text-[11px] font-bold text-[#496052]">${isBn ? "মোট এনরোলকৃত প্রোগ্রাম" : "Enrolled Programs"}</div>
          <div class="text-2xl font-extrabold text-[#14532D] mt-1">${enrolledEntries.length}</div>
        </div>
        <div class="gv-card p-4">
          <div class="text-[11px] font-bold text-[#496052]">${isBn ? "চলমান প্রশিক্ষণ" : "In Progress"}</div>
          <div class="text-2xl font-extrabold text-teal-700 mt-1">${inProgressCount}</div>
        </div>
        <div class="gv-card p-4">
          <div class="text-[11px] font-bold text-[#496052]">${isBn ? "সম্পন্ন প্রশিক্ষণ ও সার্টিফিকেট" : "Completed & Certificates"}</div>
          <div class="text-2xl font-extrabold text-emerald-700 mt-1">${completedCount}</div>
        </div>
      </div>

      ${viewingCertEntry ? `
        <div data-skill-certificate-card="${escapeHtml(viewingCertEntry.program.id)}" class="rounded-3xl bg-gradient-to-br from-[#ECFDF5] via-white to-[#FEF9C3] border-2 border-[#14532D] p-6 space-y-3 shadow-md">
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold uppercase">Verified Learning Completion Record</span>
              <h3 class="font-display text-xl font-bold text-[#14532D] mt-1">Guru Ji Vision — Skill Zone Completion</h3>
            </div>
            <button type="button" data-skill-close-cert="1" class="px-3 py-1 rounded-lg bg-white border border-[#CDE0D3] text-xs font-bold text-[#14532D]">Close ✕</button>
          </div>
          <p class="text-sm text-[#132219]">
            This confirms that <strong>${escapeHtml(state.userProfile?.displayName || state.user.displayName || state.user.email || "Learner")}</strong> completed all <strong>${viewingCertEntry.evalRes.totalLessons} / ${viewingCertEntry.evalRes.totalLessons}</strong> defined learning lessons in:
          </p>
          <div class="p-3.5 rounded-2xl bg-white border border-[#CDE0D3]">
            <div class="text-base font-extrabold text-[#14532D]">${escapeHtml(pickBi(isBn, viewingCertEntry.program.titleBn, viewingCertEntry.program.title))}</div>
            <div class="text-xs text-[#475569] mt-0.5">${escapeHtml(pickBi(isBn, viewingCertEntry.program.providerBn, viewingCertEntry.program.provider))}</div>
          </div>
          <div class="flex flex-wrap gap-2">
            ${safeUrl(viewingCertEntry.program.certificateUrl || "") ? `
              <a href="${escapeHtml(safeUrl(viewingCertEntry.program.certificateUrl))}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
                Open Official Provider Certificate Portal ↗
              </a>
            ` : ""}
          </div>
        </div>
      ` : ""}

      ${enrolledEntries.length === 0 ? `
        <div class="gv-card p-6 text-center space-y-3">
          <p class="text-sm font-extrabold text-[#14532D]">${isBn ? "আপনি এখনো কোনো প্রশিক্ষণ প্রোগ্রামে এনরোল করেননি।" : "You have not enrolled in any skill program yet."}</p>
          <button type="button" data-skill-audience-card="ALL" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
            ${isBn ? "স্কিল কোর্স দেখুন →" : "Browse Skill Courses →"}
          </button>
        </div>
      ` : `
        ${activeEntries.length > 0 ? `
          <div class="space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-[#14532D]">${isBn ? "চলমান প্রশিক্ষণসমূহ" : "In-Progress Training Programs"}</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${activeEntries.map(({ program, evalRes }) => {
                const completedSet = new Set(evalRes.completedLessonIds);
                return `
                  <div class="gv-card p-4 space-y-3">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <h4 class="text-sm font-extrabold text-[#132219]">${escapeHtml(pickBi(isBn, program.titleBn, program.title))}</h4>
                        <p class="text-[11px] text-[#496052]">${evalRes.completedCount}/${evalRes.totalLessons} ${isBn ? "পাঠ সম্পন্ন" : "lessons completed"} (${evalRes.progressPercent}%)</p>
                      </div>
                      <span class="px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 text-[10px] font-extrabold shrink-0">${isBn ? "চলমান" : "In Progress"}</span>
                    </div>
                    <div class="w-full h-2 rounded-full bg-[#E2ECE5] overflow-hidden">
                      <div class="h-full bg-teal-600 rounded-full" style="width:${evalRes.progressPercent}%"></div>
                    </div>
                    <div class="space-y-1.5">
                      ${(program.lessons || []).map((lesson, idx) => {
                        const done = completedSet.has(lesson.id);
                        return `
                          <label class="flex items-start gap-2 p-2 rounded-xl border ${done ? "bg-emerald-50 border-emerald-200" : "bg-[#F8FBF8] border-[#E2ECE5]"} cursor-pointer text-xs">
                            <input type="checkbox" data-skill-lesson-toggle="${escapeHtml(program.id)}" data-lesson-id="${escapeHtml(lesson.id)}" ${done ? "checked" : ""} class="mt-0.5 w-4 h-4 accent-[#14532D]" />
                            <span class="${done ? "line-through text-emerald-900 font-bold" : "text-[#132219]"}">${idx + 1}. ${escapeHtml(pickBi(isBn, lesson.titleBn, lesson.title))}</span>
                          </label>
                        `;
                      }).join("")}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}

        ${completedEntries.length > 0 ? `
          <div class="space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-emerald-900">${isBn ? "সম্পন্ন প্রশিক্ষণ ও সার্টিফিকেট" : "Completed Training & Unlocked Certificates"}</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${completedEntries.map(({ program, evalRes }) => {
                const certUrl = safeUrl(program.certificateUrl || "");
                return `
                  <div class="gv-card p-4 border-2 border-emerald-300 bg-emerald-50/30 space-y-2.5">
                    <div>
                      <span class="px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-extrabold">✓ 100% Completed (${evalRes.completedCount}/${evalRes.totalLessons})</span>
                      <h4 class="text-sm font-extrabold text-[#132219] mt-1">${escapeHtml(pickBi(isBn, program.titleBn, program.title))}</h4>
                      <p class="text-[11px] text-[#496052]">${escapeHtml(pickBi(isBn, program.providerBn, program.provider))}</p>
                    </div>
                    <div class="flex flex-wrap gap-2 pt-1">
                      <button type="button" data-skill-view-cert="${escapeHtml(program.id)}" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
                        🏅 ${isBn ? "সম্পূর্ণতা সনদ দেখুন" : "View Completion Record"}
                      </button>
                      ${certUrl ? `
                        <a href="${escapeHtml(certUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
                          ${isBn ? "অফিশিয়াল সার্টিফিকেট ↗" : "Official Certificate ↗"}
                        </a>
                      ` : ""}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}
      `}
    </section>
  `;
}
