// ============================================================================
// GURU JI VISION — SKILL ZONE SEMINARS & WORKSHOPS (USER VIEW + ADMIN CMS)
// ============================================================================
// Separate 5th section in Skill Courses Zone for Students, Farmers, Women
// Farmers, and Everyone. Strictly displays ONLY real Admin-published seminars
// and workshops from Firestore (/skillSeminars) — zero fake or sample events.
// ============================================================================

import { escapeHtml, safeUrl } from "./calculators.js";
import { extractYouTubeInfo } from "./edu-cms-utils.js";

export const SEMINAR_AUDIENCES = [
  { key: "EVERYONE", en: "Everyone", bn: "সবার জন্য", cls: "bg-slate-100 text-slate-800 border-slate-200" },
  { key: "WOMEN_FARMER", en: "Women Farmer", bn: "নারী কৃষক", cls: "bg-fuchsia-50 text-fuchsia-900 border-fuchsia-200" },
  { key: "AGRICULTURE_STUDENTS", en: "Agriculture Students", bn: "কৃষি শিক্ষার্থী", cls: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  { key: "FARMERS", en: "Farmers", bn: "কৃষক", cls: "bg-amber-50 text-amber-900 border-amber-200" }
];

export const SEMINAR_AUDIENCE_MAP = Object.fromEntries(SEMINAR_AUDIENCES.map((a) => [a.key, a]));

export const SEMINAR_CATEGORIES = [
  { key: "SEMINAR", en: "Seminar", bn: "সেমিনার" },
  { key: "WORKSHOP", en: "Hands-on Workshop", bn: "হাতে-কলমে ওয়ার্কশপ" },
  { key: "WEBINAR", en: "Online Webinar", bn: "অনলাইন ওয়েবিনার" },
  { key: "FIELD_DEMO", en: "Field Demonstration", bn: "মাঠ পর্যায়ের প্রদর্শনী" },
  { key: "TRAINING_CAMP", en: "Training Camp", bn: "প্রশিক্ষণ শিবির" },
  { key: "CONFERENCE", en: "Agri Conference", bn: "কৃষি সম্মেলন" }
];

export const SEMINAR_CATEGORY_MAP = Object.fromEntries(SEMINAR_CATEGORIES.map((c) => [c.key, c]));

export const SEMINAR_MODES = [
  { key: "ONLINE", en: "Online", bn: "অনলাইন" },
  { key: "OFFLINE", en: "In-Person / Venue", bn: "সরাসরি / ভেন্যু" },
  { key: "HYBRID", en: "Hybrid (Online + Venue)", bn: "হাইব্রিড (অনলাইন ও সরাসরি)" }
];

export const SEMINAR_STATUSES = [
  { key: "UPCOMING", en: "Upcoming", bn: "আসন্ন", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" },
  { key: "ONGOING", en: "Ongoing / Live", bn: "চলমান", cls: "bg-amber-100 text-amber-950 border-amber-300" },
  { key: "COMPLETED", en: "Completed / Archive", bn: "সম্পন্ন", cls: "bg-slate-100 text-slate-700 border-slate-300" }
];

export const SEMINAR_STATUS_MAP = Object.fromEntries(SEMINAR_STATUSES.map((s) => [s.key, s]));

export function getPublishedSeminars(state) {
  return (Array.isArray(state.skillSeminars) ? state.skillSeminars : [])
    .filter((s) => s && s.published === true);
}

// 5th standalone section banner/card on Skill Courses Zone Landing Page
export function renderSeminarLandingCard(state, isBn = false) {
  const published = getPublishedSeminars(state);
  const upcomingCount = published.filter((s) => s.status === "UPCOMING" || s.status === "ONGOING").length;

  return `
    <section data-skill-seminar-banner="1" class="space-y-3">
      <div class="flex flex-wrap items-end justify-between gap-2 px-1">
        <div>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] tracking-tight">
            ${isBn ? "সেমিনার ও ওয়ার্কশপ" : "Seminar & Workshop"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${isBn
              ? "কৃষি শিক্ষার্থী, কৃষক এবং নারী কৃষকদের জন্য বিশেষজ্ঞ সেমিনার, ওয়েবিনার, মাঠ প্রদর্শনী ও হাতে-কলমে প্রশিক্ষণ শিবির।"
              : "Live seminars, workshops, field demonstrations, speaker sessions & recordings for Students, Farmers, and Women Farmers."}
          </p>
        </div>
      </div>

      <button
        type="button"
        data-skill-sub="seminars"
        class="w-full text-left group relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#FFFBEB] via-white to-[#ECFDF5] p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-[#14532D] transition-all"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#14532D] to-[#15803D] text-white flex items-center justify-center text-2xl sm:text-3xl shadow-sm shrink-0">
              🎤
            </div>
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[10px] font-extrabold uppercase">
                  ${isBn ? "৫ম বিশেষ বিভাগ" : "Dedicated Events Hub"}
                </span>
                ${upcomingCount > 0 ? `
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-extrabold">
                    ${upcomingCount} ${isBn ? "টি আসন্ন / চলমান" : "Upcoming / Live"}
                  </span>
                ` : ""}
              </div>
              <h4 class="font-display text-lg sm:text-xl font-bold text-[#14532D] group-hover:text-[#0C3B20]">
                ${isBn ? "সেমিনার ও ওয়ার্কশপ (Seminar & Workshop)" : "Seminar & Workshop"}
              </h4>
              <p class="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-2xl">
                ${isBn
                  ? "ইভেন্ট পোস্টার, তারিখ ও সময়, বক্তার তথ্য, রেজিস্ট্রেশন লিংক, Google Meet এবং YouTube ভিডিও রেকর্ডিং এক জায়গায় দেখুন।"
                  : "Browse verified agricultural seminars, workshops, posters, schedules, speakers, registration links, Google Meet rooms, and YouTube session recordings."}
              </p>
              <div class="flex flex-wrap gap-1.5 pt-1">
                ${SEMINAR_AUDIENCES.map((a) => `
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${escapeHtml(a.cls)}">${escapeHtml(isBn ? a.bn : a.en)}</span>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#14532D] group-hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold shadow-sm">
              ${isBn ? "সেমিনার ও ওয়ার্কশপ খুলুন →" : "Open Seminar & Workshop →"}
            </span>
          </div>
        </div>
      </button>
    </section>
  `;
}

// Full User View for Seminar & Workshop section
export function renderSkillSeminarsUserView(state, isBn = false) {
  const sz = state.skillZone || {};
  const audFilter = sz.seminarAudience || "ALL";
  const catFilter = sz.seminarCategory || "ALL";
  const statusFilter = sz.seminarStatus || "ALL";
  const search = String(sz.seminarSearch || "").trim().toLowerCase();
  const expandedId = sz.expandedSeminarId || "";

  const allPublished = getPublishedSeminars(state);
  const filtered = allPublished.filter((ev) => {
    if (audFilter !== "ALL") {
      const auds = Array.isArray(ev.targetAudiences) ? ev.targetAudiences : ["EVERYONE"];
      if (!auds.includes("EVERYONE") && !auds.includes(audFilter)) return false;
    }
    if (catFilter !== "ALL" && ev.category !== catFilter) return false;
    if (statusFilter !== "ALL" && ev.status !== statusFilter) return false;
    if (search) {
      const hay = [
        ev.title, ev.titleBn, ev.description, ev.descriptionBn,
        ev.speaker, ev.organizer, ev.venueOrPlatform, ev.additionalInfo
      ].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  return `
    <section data-skill-seminars-view="1" class="space-y-4">
      <!-- Filter Bar -->
      <div class="gv-card p-4 space-y-3">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div class="md:col-span-5">
            <label for="seminarSearchInput" class="sr-only">Search seminars and workshops</label>
            <input
              id="seminarSearchInput"
              type="search"
              value="${escapeHtml(sz.seminarSearch || "")}"
              placeholder="${isBn ? "সেমিনার, ওয়ার্কশপ, বক্তা বা আয়োজক খুঁজুন..." : "Search seminars, workshops, speakers, organizers..."}"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs sm:text-sm bg-white"
            />
          </div>
          <div class="md:col-span-3">
            <label for="seminarAudienceSelect" class="sr-only">Filter by target audience</label>
            <select id="seminarAudienceSelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${audFilter === "ALL" ? "selected" : ""}>${isBn ? "সকল অংশগ্রহণকারী" : "All Audiences"}</option>
              ${SEMINAR_AUDIENCES.map((a) => `
                <option value="${a.key}" ${audFilter === a.key ? "selected" : ""}>${escapeHtml(isBn ? a.bn : a.en)}</option>
              `).join("")}
            </select>
          </div>
          <div class="md:col-span-2">
            <label for="seminarCategorySelect" class="sr-only">Filter by event type</label>
            <select id="seminarCategorySelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${catFilter === "ALL" ? "selected" : ""}>${isBn ? "সব ধরন" : "All Types"}</option>
              ${SEMINAR_CATEGORIES.map((c) => `
                <option value="${c.key}" ${catFilter === c.key ? "selected" : ""}>${escapeHtml(isBn ? c.bn : c.en)}</option>
              `).join("")}
            </select>
          </div>
          <div class="md:col-span-2">
            <label for="seminarStatusSelect" class="sr-only">Filter by event status</label>
            <select id="seminarStatusSelect" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold text-[#14532D]">
              <option value="ALL" ${statusFilter === "ALL" ? "selected" : ""}>${isBn ? "সব অবস্থা" : "All Status"}</option>
              ${SEMINAR_STATUSES.map((s) => `
                <option value="${s.key}" ${statusFilter === s.key ? "selected" : ""}>${escapeHtml(isBn ? s.bn : s.en)}</option>
              `).join("")}
            </select>
          </div>
        </div>
      </div>

      ${filtered.length === 0 ? `
        <div class="gv-card p-6 sm:p-8 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl">🎤</div>
          <h4 class="text-base font-extrabold text-[#14532D]">
            ${allPublished.length === 0
              ? (isBn ? "বর্তমানে কোনো প্রকাশিত সেমিনার বা ওয়ার্কশপ নেই" : "No Published Seminars or Workshops Yet")
              : (isBn ? "নির্বাচিত ফিল্টারে কোনো সেমিনার পাওয়া যায়নি" : "No Seminars Match Your Filter")}
          </h4>
          <p class="text-xs text-[#496052] max-w-lg mx-auto leading-relaxed">
            ${allPublished.length === 0
              ? (isBn
                  ? "আমরা কখনোই ভুয়া ইভেন্ট দেখাই না। অ্যাডমিন ড্যাশবোর্ড থেকে নতুন সেমিনার বা ওয়ার্কশপ প্রকাশ করা মাত্রই এখানে পোস্টার, সময়সূচি ও লিংকসহ দেখা যাবে।"
                  : "We only show authentic, Admin-published events — never placeholder seminars. As soon as an authorized Admin publishes a seminar or workshop, it will appear here with its poster, schedule, and links.")
              : (isBn ? "অন্য ফিল্টার বেছে নিয়ে আবার চেষ্টা করুন।" : "Try clearing your search or choosing All Audiences / All Status.")}
          </p>
          ${state.isAdmin ? `
            <button type="button" data-nav="admin" data-from-zone="skill-zone" data-open-admin-sub="skill-cms" data-open-scms-section="seminars" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
              + ${isBn ? "নতুন সেমিনার বা ওয়ার্কশপ যোগ করুন" : "Add Seminar / Workshop in Admin CMS"}
            </button>
          ` : ""}
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${filtered.map((ev) => renderSeminarCard(ev, expandedId === ev.id, isBn)).join("")}
        </div>
      `}
    </section>
  `;
}

function renderSeminarCard(ev, isExpanded, isBn) {
  const cat = SEMINAR_CATEGORY_MAP[ev.category] || SEMINAR_CATEGORIES[0];
  const st = SEMINAR_STATUS_MAP[ev.status] || SEMINAR_STATUSES[0];
  const poster = safeUrl(ev.posterUrl || "");
  const regUrl = safeUrl(ev.registrationUrl || "");
  const meetUrl = safeUrl(ev.meetingUrl || "");
  const yt = ev.youtubeUrl ? extractYouTubeInfo(ev.youtubeUrl) : null;
  const auds = Array.isArray(ev.targetAudiences) && ev.targetAudiences.length ? ev.targetAudiences : ["EVERYONE"];
  const title = isBn && ev.titleBn ? ev.titleBn : ev.title;
  const desc = isBn && ev.descriptionBn ? ev.descriptionBn : ev.description;

  return `
    <article data-seminar-card="${escapeHtml(ev.id)}" class="gv-card overflow-hidden flex flex-col justify-between border border-[#D9EAE0]">
      ${poster ? `
        <div class="relative w-full aspect-[16/9] bg-[#F1F5F1] overflow-hidden border-b border-[#E2ECE5]">
          <img src="${escapeHtml(poster)}" alt="${escapeHtml(title || "Event poster")}" loading="lazy" class="w-full h-full object-cover" />
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full border text-[10px] font-extrabold shadow-sm ${escapeHtml(st.cls)}">
            ${escapeHtml(isBn ? st.bn : st.en)}
          </span>
        </div>
      ` : ""}

      <div class="p-5 space-y-3 flex-1">
        <div class="flex flex-wrap items-center gap-1.5">
          ${!poster ? `<span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(st.cls)}">${escapeHtml(isBn ? st.bn : st.en)}</span>` : ""}
          <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-extrabold">${escapeHtml(isBn ? cat.bn : cat.en)}</span>
          <span class="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-[10px] font-bold">${escapeHtml(ev.mode || "ONLINE")}</span>
          ${auds.map((aKey) => {
            const a = SEMINAR_AUDIENCE_MAP[aKey] || SEMINAR_AUDIENCES[0];
            return `<span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${escapeHtml(a.cls)}">${escapeHtml(isBn ? a.bn : a.en)}</span>`;
          }).join("")}
        </div>

        <h3 class="text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(title || "")}</h3>
        <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(desc || "")}</p>

        <!-- Schedule & Logistics -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-[#F8FBF8] border border-[#E2ECE5] rounded-2xl p-3">
          ${ev.eventDate ? `<div><span class="font-extrabold text-[#14532D]">📅 ${isBn ? "তারিখ:" : "Date:"}</span> ${escapeHtml(ev.eventDate)}</div>` : ""}
          ${ev.eventTime ? `<div><span class="font-extrabold text-[#14532D]">🕒 ${isBn ? "সময়:" : "Time:"}</span> ${escapeHtml(ev.eventTime)}</div>` : ""}
          ${ev.venueOrPlatform ? `<div class="sm:col-span-2"><span class="font-extrabold text-[#14532D]">📍 ${isBn ? "স্থান / মাধ্যম:" : "Venue / Platform:"}</span> ${escapeHtml(ev.venueOrPlatform)}</div>` : ""}
          ${ev.speaker ? `<div><span class="font-extrabold text-[#14532D]">🎙️ ${isBn ? "বক্তা:" : "Speaker:"}</span> ${escapeHtml(ev.speaker)}</div>` : ""}
          ${ev.organizer ? `<div><span class="font-extrabold text-[#14532D]">🏛️ ${isBn ? "আয়োজক:" : "Organizer:"}</span> ${escapeHtml(ev.organizer)}</div>` : ""}
        </div>

        ${isExpanded ? `
          <div class="pt-2 border-t border-[#E2ECE5] space-y-3">
            ${ev.additionalInfo ? `
              <div class="text-xs text-[#334155] bg-amber-50/60 border border-amber-200 rounded-xl p-3">
                <div class="font-extrabold text-amber-950 mb-1">${isBn ? "অতিরিক্ত তথ্য:" : "Additional Information:"}</div>
                <p class="whitespace-pre-line leading-relaxed">${escapeHtml(ev.additionalInfo)}</p>
              </div>
            ` : ""}
            ${ev.contactDetails ? `
              <div class="text-xs text-[#334155]">
                <span class="font-extrabold text-[#14532D]">📞 ${isBn ? "যোগাযোগ:" : "Contact:"}</span> ${escapeHtml(ev.contactDetails)}
              </div>
            ` : ""}
            ${yt && yt.ok ? `
              <div class="space-y-1.5">
                <div class="text-[11px] font-extrabold text-[#14532D]">${isBn ? "সেমিনার ভিডিও / রেকর্ডিং (YouTube)" : "Session Video / Recording (YouTube)"}</div>
                <div class="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#CDE0D3] bg-black">
                  <iframe
                    src="${escapeHtml(yt.embedUrl)}"
                    title="${escapeHtml(title || "Seminar Video")}"
                    class="w-full h-full"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  ></iframe>
                </div>
              </div>
            ` : ""}
          </div>
        ` : ""}
      </div>

      <!-- Action Links Footer -->
      <div class="px-5 py-3.5 bg-[#FBFDFB] border-t border-[#E2ECE5] flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-1.5">
          ${regUrl ? `<a href="${escapeHtml(regUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center px-3 py-1.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-[11px] font-extrabold">📝 ${isBn ? "রেজিস্ট্রেশন" : "Register"} ↗</a>` : ""}
          ${meetUrl ? `<a href="${escapeHtml(meetUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-extrabold">🎥 ${isBn ? "মিটিং লিংক" : "Join Meeting"} ↗</a>` : ""}
          ${yt && yt.ok ? `<a href="${escapeHtml(yt.canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 text-[11px] font-extrabold">▶ ${isBn ? "YouTube ভিডিও" : "Watch YouTube"} ↗</a>` : ""}
        </div>
        ${(ev.additionalInfo || ev.contactDetails || (yt && yt.ok)) ? `
          <button type="button" data-seminar-expand="${escapeHtml(ev.id)}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-[11px] font-extrabold">
            ${isExpanded ? (isBn ? "কম দেখুন ▲" : "Less ▲") : (isBn ? "বিস্তারিত ও ভিডিও ▼" : "Details & Video ▼")}
          </button>
        ` : ""}
      </div>
    </article>
  `;
}

// ----------------------------------------------------------------------------
// ADMIN SKILL CMS: SEMINAR & WORKSHOP MANAGEMENT SECTION
// ----------------------------------------------------------------------------
export function renderAdminSkillSeminarsSection(state) {
  const list = Array.isArray(state.skillSeminars) ? state.skillSeminars : [];
  const filterStatus = state.skillCms?.seminarStatusFilter || "ALL";
  const visible = list.filter((s) => filterStatus === "ALL" || s.status === filterStatus);

  return `
    <div data-admin-skill-seminars="1" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form id="adminSkillSeminarForm" class="lg:col-span-5 gv-card p-5 space-y-2.5 h-fit">
        <div class="flex items-center justify-between gap-2">
          <h4 id="asemFormTitle" class="text-base font-extrabold text-[#14532D]">Add Seminar / Workshop</h4>
          <button id="asemCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel Edit</button>
        </div>
        <p class="text-[11px] text-[#496052]">
          Published seminars appear in Skill Courses Zone → <strong>Seminar &amp; Workshop</strong> with posters, schedules, registration, Google Meet, and YouTube links.
        </p>
        <input id="asemEditId" type="hidden" value="" />
        <input id="asemTitle" type="text" required minlength="2" maxlength="180" placeholder="Seminar / Workshop Title (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
        <input id="asemTitleBn" type="text" maxlength="220" placeholder="Bengali Title (বাংলা শিরোনাম — optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />

        <textarea id="asemDescription" rows="2" required minlength="5" maxlength="2000" placeholder="Event Description &amp; Key Topics (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <textarea id="asemDescriptionBn" rows="2" maxlength="2500" placeholder="Bengali Description (বাংলা বিবরণ — optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>

        <input id="asemPosterUrl" type="text" maxlength="600" placeholder="Event Poster / Banner Image URL (https://..., optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />

        <div class="p-3 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] space-y-1.5">
          <div class="text-[11px] font-extrabold text-[#14532D]">Target Audience *</div>
          <div class="flex flex-wrap gap-3 text-xs">
            ${SEMINAR_AUDIENCES.map((a) => `
              <label class="inline-flex items-center gap-1.5 font-bold text-[#1E3A2F]">
                <input type="checkbox" name="asemTargetAudiences" value="${a.key}" ${a.key === "EVERYONE" ? "checked" : ""} class="w-4 h-4 accent-[#14532D]" />
                <span>${escapeHtml(a.en)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select id="asemCategory" class="px-2.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${SEMINAR_CATEGORIES.map((c) => `<option value="${c.key}">${escapeHtml(c.en)}</option>`).join("")}
          </select>
          <select id="asemMode" class="px-2.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${SEMINAR_MODES.map((m) => `<option value="${m.key}">${escapeHtml(m.en)}</option>`).join("")}
          </select>
          <select id="asemStatus" class="px-2.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${SEMINAR_STATUSES.map((s) => `<option value="${s.key}">${escapeHtml(s.en)}</option>`).join("")}
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input id="asemEventDate" type="date" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="asemEventTime" type="text" maxlength="40" placeholder="Time (e.g., 11:00 AM – 1:00 PM)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>
        <input id="asemVenue" type="text" maxlength="200" placeholder="Venue or Online Platform (e.g., KVK Auditorium / Google Meet)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input id="asemSpeaker" type="text" maxlength="160" placeholder="Speaker / Resource Person" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="asemOrganizer" type="text" maxlength="160" placeholder="Organizer / Institution" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        </div>

        <input id="asemRegistrationUrl" type="text" maxlength="400" placeholder="Registration Form / Link (https://..., optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input id="asemMeetingUrl" type="text" maxlength="400" placeholder="Google Meet / Zoom / Live Link (https://..., optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input id="asemYoutubeUrl" type="text" maxlength="400" placeholder="YouTube Video / Recording Link (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input id="asemContactDetails" type="text" maxlength="240" placeholder="Contact Details (helpline / email, optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <textarea id="asemAdditionalInfo" rows="2" maxlength="1200" placeholder="Additional Event Notes, Agenda, or Eligibility (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>

        <label class="flex items-center gap-2 text-xs font-bold text-[#14532D] pt-1">
          <input id="asemPublished" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
          Publish immediately in Seminar &amp; Workshop section
        </label>
        <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
          Save Seminar / Workshop
        </button>
      </form>

      <div class="lg:col-span-7 gv-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-[#14532D]">Managed Seminars &amp; Workshops (${visible.length})</h4>
          <select id="asemListStatusFilter" class="px-2.5 py-1.5 rounded-lg border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="ALL" ${filterStatus === "ALL" ? "selected" : ""}>All Status</option>
            ${SEMINAR_STATUSES.map((s) => `<option value="${s.key}" ${filterStatus === s.key ? "selected" : ""}>${escapeHtml(s.en)}</option>`).join("")}
          </select>
        </div>

        ${visible.length === 0 ? `
          <p class="text-xs text-[#64748B]">No seminars or workshops added yet. Use the form on the left to schedule an authentic seminar, workshop, field demo, or webinar.</p>
        ` : `
          <div class="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            ${visible.map((ev) => {
              const st = SEMINAR_STATUS_MAP[ev.status] || SEMINAR_STATUSES[0];
              const cat = SEMINAR_CATEGORY_MAP[ev.category] || SEMINAR_CATEGORIES[0];
              return `
                <div class="p-3.5 rounded-2xl border ${ev.published ? "bg-[#F8FBF8] border-[#E2ECE5]" : "bg-amber-50/60 border-amber-300"} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${ev.published ? "bg-[#DCFCE7] text-[#14532D]" : "bg-amber-200 text-amber-950"}">${ev.published ? "Published Live" : "Draft"}</span>
                      <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(st.cls)}">${escapeHtml(st.en)}</span>
                      <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">${escapeHtml(cat.en)}</span>
                    </div>
                    <div class="text-sm font-extrabold text-[#132219]">${escapeHtml(ev.title || "")}</div>
                    <div class="text-[11px] text-[#475569]">
                      ${[ev.eventDate, ev.eventTime, ev.venueOrPlatform, ev.speaker].filter(Boolean).map(escapeHtml).join(" • ")}
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button type="button" data-scms-toggle-seminar="${escapeHtml(ev.id)}" data-next-pub="${ev.published ? "0" : "1"}" class="px-2.5 py-1.5 rounded-lg ${ev.published ? "bg-amber-100 text-amber-900" : "bg-[#14532D] text-white"} text-[11px] font-extrabold">
                      ${ev.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" data-scms-edit-seminar="${escapeHtml(ev.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">Edit</button>
                    <button type="button" data-scms-del-seminar="${escapeHtml(ev.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">Delete</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>
    </div>
  `;
}
