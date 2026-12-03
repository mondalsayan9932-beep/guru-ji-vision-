// ============================================================================
// GURU JI VISION — STUDENT COMPETITIVE EXAMINATIONS USER INTERFACE
// ============================================================================
// Mounted inside Skill Courses Zone → Agriculture Students → Competitive Exams.
// Supports:
//   1. Available Published Exams List (zero fake exams or sample results!)
//   2. Exam Details & Private Registration (validated WhatsApp number + privacy notice)
//   3. Exam Instructions & Rules
//   4. Timed Exam Runner (MCQ + Descriptive text answers, palette, auto-save, single submit)
//   5. Result & Performance Report (downloadable report + manual WhatsApp share link)
// ============================================================================

import { escapeHtml } from "./calculators.js";
import {
  COMP_EXAM_CATEGORIES,
  COMP_EXAM_CATEGORY_MAP,
  buildManualWhatsAppShareUrl,
  formatDurationSeconds
} from "./competitive-exam-data.js";

function getExamQuestions(state, examId) {
  return (Array.isArray(state.competitiveExamQuestions) ? state.competitiveExamQuestions : [])
    .filter((q) => q && q.examId === examId && q.published !== false)
    .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
}

function getUserRegistration(state, examId) {
  if (!state.user?.uid) return null;
  return (Array.isArray(state.competitiveExamRegistrations) ? state.competitiveExamRegistrations : [])
    .find((r) => r.examId === examId && r.userId === state.user.uid) || null;
}

function getUserAttempt(state, examId) {
  if (!state.user?.uid) return null;
  return (Array.isArray(state.competitiveExamAttempts) ? state.competitiveExamAttempts : [])
    .find((a) => a.examId === examId && a.userId === state.user.uid) || null;
}

export function renderStudentCompetitiveExamsView(state, isBn = false) {
  const ce = state.compExam || {};
  const exams = (Array.isArray(state.competitiveExams) ? state.competitiveExams : [])
    .filter((e) => e && e.published === true);

  const selectedExam = exams.find((e) => e.id === ce.activeExamId) || null;
  const stage = selectedExam ? (ce.stage || "detail") : "list";

  if (selectedExam && stage === "running") {
    return renderActiveExamRunner(state, selectedExam, isBn);
  }
  if (selectedExam && stage === "result") {
    return renderExamResultReport(state, selectedExam, isBn);
  }
  if (selectedExam && stage === "register") {
    return renderExamRegistrationForm(state, selectedExam, isBn);
  }
  if (selectedExam && stage === "instructions") {
    return renderExamInstructions(state, selectedExam, isBn);
  }
  if (selectedExam && stage === "detail") {
    return renderExamDetailView(state, selectedExam, isBn);
  }

  return renderExamListView(state, exams, isBn);
}

function renderExamListView(state, exams, isBn) {
  const ce = state.compExam || {};
  const catFilter = ce.categoryFilter || "ALL";
  const filtered = exams.filter((e) => catFilter === "ALL" || e.examCategory === catFilter);

  return `
    <section data-comp-exam-list="1" class="space-y-4">
      <!-- Honest Disclaimer Banner -->
      <div class="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-xs sm:text-sm font-extrabold text-sky-950">
            🎯 ${isBn ? "কৃষি প্রতিযোগিতামূলক অনুশীলন পরীক্ষা (IBPS AFO, NABARD, WBPSC, ICAR)" : "Agriculture Competitive Practice Examinations"}
          </h4>
          <span class="px-2.5 py-0.5 rounded-full bg-white border border-sky-300 text-sky-900 text-[10px] font-extrabold">
            ${isBn ? "স্বতন্ত্র প্রস্তুতি পরীক্ষা" : "Independent Practice Platform"}
          </span>
        </div>
        <p class="text-[11px] text-sky-900 leading-relaxed">
          ${isBn
            ? "এই পরীক্ষাগুলো গুরু জি ভিশনের স্বতন্ত্র অনুশীলন ও মূল্যায়ন পরীক্ষা (IBPS, NABARD, WBPSC বা ICAR-এর কোনো অফিশিয়াল দাবি নয়)। সময়ভিত্তিক MCQ ও বর্ণনামূলক (Descriptive) উত্তর লিখে নিজের প্রস্তুতি যাচাই করুন।"
            : "These timed MCQ & descriptive practice examinations are independently hosted by Guru Ji Vision for preparation purposes and are not officially affiliated with IBPS, NABARD, WBPSC, or ICAR."}
        </p>
      </div>

      <!-- Category Filter Chips -->
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-ce-cat="ALL" class="zn-chip-btn ${catFilter === "ALL" ? "is-active" : ""}">
          ${isBn ? "সকল পরীক্ষা" : "All Categories"}
        </button>
        ${COMP_EXAM_CATEGORIES.map((c) => `
          <button type="button" data-ce-cat="${c.key}" class="zn-chip-btn ${catFilter === c.key ? "is-active" : ""}">
            ${escapeHtml(isBn ? c.bn : c.en)}
          </button>
        `).join("")}
      </div>

      ${filtered.length === 0 ? `
        <div class="gv-card p-6 sm:p-8 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-2xl">📝</div>
          <h4 class="text-base font-extrabold text-[#14532D]">
            ${exams.length === 0
              ? (isBn ? "বর্তমানে কোনো প্রকাশিত প্রতিযোগিতামূলক পরীক্ষা নেই" : "No Published Competitive Examinations Yet")
              : (isBn ? "এই বিভাগে কোনো প্রকাশিত পরীক্ষা নেই" : "No Exams in Selected Category")}
          </h4>
          <p class="text-xs text-[#496052] max-w-lg mx-auto leading-relaxed">
            ${exams.length === 0
              ? (isBn
                  ? "আমরা ভুয়া পরীক্ষা বা নমুনা ফলাফল দেখাই না। অ্যাডমিন ড্যাশবোর্ড থেকে নতুন পরীক্ষা প্রকাশ করলেই এখানে নিবন্ধন ও পরীক্ষা দেওয়ার সুযোগ চালু হবে।"
                  : "We never show fake exams or sample results. As soon as an Admin publishes a competitive exam with questions, it will appear here for registration and timed testing.")
              : (isBn ? "অন্য বিভাগ নির্বাচন করে দেখুন।" : "Try selecting All Categories above.")}
          </p>
          ${state.isAdmin ? `
            <button type="button" data-nav="admin" data-from-zone="skill-zone" data-open-admin-sub="skill-cms" data-open-scms-section="exams" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
              + ${isBn ? "অ্যাডমিন CMS-এ নতুন পরীক্ষা তৈরি করুন" : "Create Competitive Exam in Admin CMS"}
            </button>
          ` : ""}
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${filtered.map((exam) => {
            const cat = COMP_EXAM_CATEGORY_MAP[exam.examCategory] || COMP_EXAM_CATEGORIES[0];
            const qs = getExamQuestions(state, exam.id);
            const mcqCount = qs.filter((q) => q.questionType === "MCQ").length;
            const descCount = qs.filter((q) => q.questionType === "DESCRIPTIVE").length;
            const totalMarks = qs.reduce((s, q) => s + (Number(q.marks) || 0), 0);
            const reg = getUserRegistration(state, exam.id);
            const att = getUserAttempt(state, exam.id);
            const title = isBn && exam.titleBn ? exam.titleBn : exam.title;
            const desc = isBn && exam.descriptionBn ? exam.descriptionBn : exam.description;
            return `
              <article data-comp-exam-card="${escapeHtml(exam.id)}" class="gv-card p-5 flex flex-col justify-between gap-3 border border-[#D9EAE0]">
                <div class="space-y-2.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(cat.cls)}">${escapeHtml(isBn ? cat.bn : cat.en)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      exam.status === "LIVE" ? "bg-emerald-700 text-white" : exam.status === "UPCOMING" ? "bg-amber-100 text-amber-950" : "bg-slate-200 text-slate-700"
                    }">${escapeHtml(exam.status || "LIVE")}</span>
                    ${att?.status === "SUBMITTED" ? `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-extrabold">✓ ${isBn ? "জমা দেওয়া হয়েছে" : "Submitted"}</span>` : ""}
                    ${att?.resultPublished ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-extrabold">🏅 ${isBn ? "ফলাফল প্রকাশিত" : "Result Ready"}</span>` : ""}
                  </div>
                  <h3 class="text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(title || "")}</h3>
                  <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(desc || "")}</p>
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] bg-[#F8FBF8] border border-[#E2ECE5] rounded-2xl p-3">
                    <div><span class="font-extrabold text-[#14532D]">⏱ ${isBn ? "সময়:" : "Duration:"}</span> ${exam.durationMinutes || 60} ${isBn ? "মিনিট" : "min"}</div>
                    <div><span class="font-extrabold text-[#14532D]">📋 MCQ:</span> ${mcqCount}</div>
                    <div><span class="font-extrabold text-[#14532D]">✍️ ${isBn ? "বর্ণনামূলক:" : "Descriptive:"}</span> ${descCount}</div>
                    <div><span class="font-extrabold text-[#14532D]">🏆 ${isBn ? "মোট নম্বর:" : "Total Marks:"}</span> ${totalMarks}</div>
                    <div class="col-span-2"><span class="font-extrabold text-[#14532D]">⚖️ ${isBn ? "নেগেটিভ মার্কিং:" : "Negative Marking:"}</span> ${exam.negativeMarkingEnabled ? `-${exam.negativeMarkPerWrong} / wrong` : (isBn ? "নেই" : "None")}</div>
                  </div>
                </div>
                <div class="pt-2 border-t border-[#E2ECE5] flex flex-wrap items-center justify-between gap-2">
                  <span class="text-[11px] font-semibold text-[#496052]">
                    ${reg ? (isBn ? "✓ নিবন্ধিত" : "✓ Registered") : (isBn ? "পরীক্ষার আগে নিবন্ধন প্রয়োজন" : "Registration required")}
                  </span>
                  <div class="flex flex-wrap gap-1.5">
                    ${att?.status === "SUBMITTED" ? `
                      <button type="button" data-ce-open-result="${escapeHtml(exam.id)}" class="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">
                        ${isBn ? "ফলাফল ও রিপোর্ট দেখুন →" : "View Result & Report →"}
                      </button>
                    ` : `
                      <button type="button" data-ce-open-detail="${escapeHtml(exam.id)}" class="min-h-[40px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
                        ${isBn ? "বিস্তারিত ও শুরু করুন →" : "Open Exam Details →"}
                      </button>
                    `}
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    </section>
  `;
}

function renderExamDetailView(state, exam, isBn) {
  const cat = COMP_EXAM_CATEGORY_MAP[exam.examCategory] || COMP_EXAM_CATEGORIES[0];
  const qs = getExamQuestions(state, exam.id);
  const mcqQs = qs.filter((q) => q.questionType === "MCQ");
  const descQs = qs.filter((q) => q.questionType === "DESCRIPTIVE");
  const totalMarks = qs.reduce((s, q) => s + (Number(q.marks) || 0), 0);
  const reg = getUserRegistration(state, exam.id);
  const att = getUserAttempt(state, exam.id);
  const title = isBn && exam.titleBn ? exam.titleBn : exam.title;
  const desc = isBn && exam.descriptionBn ? exam.descriptionBn : exam.description;

  return `
    <section data-comp-exam-detail="${escapeHtml(exam.id)}" class="gv-card p-5 sm:p-6 space-y-4">
      <button type="button" data-ce-back-list="1" class="text-xs font-extrabold text-[#14532D] hover:underline">
        ← ${isBn ? "সকল পরীক্ষার তালিকায় ফিরুন" : "Back to All Competitive Exams"}
      </button>

      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(cat.cls)}">${escapeHtml(isBn ? cat.bn : cat.en)}</span>
          <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-extrabold">${escapeHtml(exam.status || "LIVE")}</span>
        </div>
        <h3 class="font-display text-xl font-bold text-[#14532D]">${escapeHtml(title || "")}</h3>
        <p class="text-xs sm:text-sm text-[#475569] leading-relaxed">${escapeHtml(desc || "")}</p>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#F8FBF8] border border-[#E2ECE5] rounded-2xl p-4">
        <div><div class="text-[10px] font-bold text-[#496052]">${isBn ? "সময়কাল" : "Duration"}</div><div class="font-extrabold text-[#14532D] mt-0.5">${exam.durationMinutes} min</div></div>
        <div><div class="text-[10px] font-bold text-[#496052]">${isBn ? "মোট প্রশ্ন" : "Questions"}</div><div class="font-extrabold text-[#14532D] mt-0.5">${mcqQs.length} MCQ • ${descQs.length} Desc</div></div>
        <div><div class="text-[10px] font-bold text-[#496052]">${isBn ? "মোট নম্বর" : "Total Marks"}</div><div class="font-extrabold text-[#14532D] mt-0.5">${totalMarks}</div></div>
        <div><div class="text-[10px] font-bold text-[#496052]">${isBn ? "ফলাফল প্রকাশ" : "Result Release"}</div><div class="font-extrabold text-[#14532D] mt-0.5">${exam.resultReleaseMode === "IMMEDIATE_AFTER_SUBMIT" ? (isBn ? "তাৎক্ষণিক (MCQ)" : "Immediate (MCQ)") : (isBn ? "অ্যাডমিন মূল্যায়ন পর" : "After Evaluation")}</div></div>
      </div>

      ${!state.user ? `
        <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p class="text-xs font-bold text-amber-950">
            ${isBn ? "নিবন্ধন ও পরীক্ষা শুরু করতে প্রথমে Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।" : "Please sign in with your Google account to register and take this timed examination."}
          </p>
          <button type="button" data-action="open-auth" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold shrink-0">
            ${isBn ? "সাইন ইন করুন" : "Sign In"}
          </button>
        </div>
      ` : exam.status !== "LIVE" ? `
        <div class="rounded-2xl bg-slate-100 border border-slate-300 p-4 text-xs font-bold text-slate-800">
          ${exam.status === "UPCOMING"
            ? (isBn ? "এই পরীক্ষাটি এখনো শুরু হয়নি (Upcoming)।" : "This examination is currently marked Upcoming and not yet open for attempts.")
            : (isBn ? "এই পরীক্ষাটি বন্ধ হয়ে গেছে (Closed)।" : "This examination is currently Closed.")}
        </div>
      ` : qs.length === 0 ? `
        <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-950">
          ${isBn ? "এই পরীক্ষায় এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।" : "Questions have not been published for this examination yet."}
        </div>
      ` : att?.status === "SUBMITTED" ? `
        <div class="flex flex-wrap gap-2">
          <button type="button" data-ce-open-result="${escapeHtml(exam.id)}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-extrabold">
            ${isBn ? "আপনার ফলাফল ও রিপোর্ট দেখুন →" : "View Your Result & Performance Report →"}
          </button>
        </div>
      ` : `
        <div class="flex flex-wrap items-center gap-2.5 pt-2">
          ${!reg ? `
            <button type="button" data-ce-go-register="${escapeHtml(exam.id)}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
              📝 ${isBn ? "পরীক্ষার জন্য নিবন্ধন করুন →" : "Register for Examination →"}
            </button>
          ` : `
            <button type="button" data-ce-go-instructions="${escapeHtml(exam.id)}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
              ▶ ${att?.status === "IN_PROGRESS" ? (isBn ? "পরীক্ষা চালিয়ে যান →" : "Resume Examination →") : (isBn ? "নির্দেশাবলি দেখে পরীক্ষা শুরু করুন →" : "Proceed to Instructions & Start →")}
            </button>
            <button type="button" data-ce-go-register="${escapeHtml(exam.id)}" class="min-h-[44px] px-4 py-2 rounded-xl bg-[#EDF4EE] text-[#14532D] text-xs font-extrabold">
              ${isBn ? "নিবন্ধন তথ্য সম্পাদনা" : "Edit Registration Details"}
            </button>
          `}
        </div>
      `}
    </section>
  `;
}

function renderExamRegistrationForm(state, exam, isBn) {
  const reg = getUserRegistration(state, exam.id);
  const defaultName = reg?.studentName || state.userProfile?.displayName || state.user?.displayName || "";
  const defaultEmail = reg?.email || state.user?.email || "";
  const defaultInst = reg?.institution || state.userProfile?.institutionOrVillage || "";
  const defaultWa = reg?.whatsappNumber || state.userProfile?.phoneNumber || "";

  return `
    <section data-comp-exam-register="${escapeHtml(exam.id)}" class="gv-card p-5 sm:p-6 space-y-4">
      <button type="button" data-ce-open-detail="${escapeHtml(exam.id)}" class="text-xs font-extrabold text-[#14532D] hover:underline">
        ← ${isBn ? "পরীক্ষার বিবরণে ফিরুন" : "Back to Exam Details"}
      </button>

      <div>
        <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
          ${isBn ? "পরীক্ষা নিবন্ধন ফর্ম" : "Private Candidate Registration"}
        </h3>
        <p class="text-xs text-[#496052] mt-0.5">${escapeHtml(exam.title || "")}</p>
      </div>

      <div class="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-[11px] text-emerald-950 leading-relaxed">
        🔒 <strong>${isBn ? "গোপনীয়তা নিশ্চয়তা:" : "Privacy Notice:"}</strong>
        ${isBn
          ? "আপনার হোয়াটসঅ্যাপ নম্বর ও ব্যক্তিগত তথ্য সম্পূর্ণ গোপন থাকবে — শুধুমাত্র আপনি ও অনুমোদিত অ্যাডমিন এটি দেখতে পারবেন। এটি কখনোই পাবলিক বা অন্য শিক্ষার্থীর কাছে প্রদর্শিত হবে না।"
          : "Your WhatsApp number and registration details are stored privately and readable ONLY by you and authorized Exam Admins — never publicly displayed to other students."}
      </div>

      <form id="compExamRegisterForm" class="space-y-3">
        <input type="hidden" id="cerExamId" value="${escapeHtml(exam.id)}" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="cerStudentName" class="block text-xs font-extrabold text-[#14532D] mb-1">${isBn ? "পূর্ণ নাম *" : "Full Name *"}</label>
            <input id="cerStudentName" type="text" required minlength="2" maxlength="100" value="${escapeHtml(defaultName)}" class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          </div>
          <div>
            <label for="cerWhatsapp" class="block text-xs font-extrabold text-[#14532D] mb-1">${isBn ? "হোয়াটসঅ্যাপ মোবাইল নম্বর *" : "WhatsApp Mobile Number *"}</label>
            <input id="cerWhatsapp" type="tel" required minlength="10" maxlength="16" value="${escapeHtml(defaultWa)}" placeholder="e.g., 9876543210 or +919876543210" class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="cerEmail" class="block text-xs font-extrabold text-[#14532D] mb-1">${isBn ? "ইমেল (ঐচ্ছিক)" : "Email (Optional)"}</label>
            <input id="cerEmail" type="email" maxlength="120" value="${escapeHtml(defaultEmail)}" class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          </div>
          <div>
            <label for="cerInstitution" class="block text-xs font-extrabold text-[#14532D] mb-1">${isBn ? "কলেজ / বিশ্ববিদ্যালয় (ঐচ্ছিক)" : "College / University (Optional)"}</label>
            <input id="cerInstitution" type="text" maxlength="140" value="${escapeHtml(defaultInst)}" placeholder="e.g., BCKV / UBKV / Visva-Bharati" class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          </div>
        </div>
        <label class="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] text-xs text-[#132219] cursor-pointer">
          <input id="cerConsent" type="checkbox" required ${reg ? "checked" : ""} class="mt-0.5 w-4 h-4 accent-[#14532D]" />
          <span>
            ${isBn
              ? "আমি নিশ্চিত করছি যে উপরের তথ্য সঠিক এবং এটি একটি স্বতন্ত্র অনুশীলন পরীক্ষা (অফিশিয়াল সরকারি পরীক্ষার পরিবর্তে নয়)।"
              : "I confirm the above details are accurate and understand this is an independent practice examination hosted on Guru Ji Vision."}
          </span>
        </label>
        <button type="submit" class="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
          ${isBn ? "নিবন্ধন সংরক্ষণ করে পরবর্তী ধাপে যান →" : "Save Registration & Continue →"}
        </button>
      </form>
    </section>
  `;
}

function renderExamInstructions(state, exam, isBn) {
  const qs = getExamQuestions(state, exam.id);
  const mcqCount = qs.filter((q) => q.questionType === "MCQ").length;
  const descCount = qs.filter((q) => q.questionType === "DESCRIPTIVE").length;

  return `
    <section data-comp-exam-instructions="${escapeHtml(exam.id)}" class="gv-card p-5 sm:p-6 space-y-4">
      <button type="button" data-ce-open-detail="${escapeHtml(exam.id)}" class="text-xs font-extrabold text-[#14532D] hover:underline">
        ← ${isBn ? "ফিরে যান" : "Back"}
      </button>
      <h3 class="font-display text-xl font-bold text-[#14532D]">
        📋 ${isBn ? "পরীক্ষার নির্দেশাবলি" : "Examination Instructions"}
      </h3>
      <ul class="space-y-2 text-xs sm:text-sm text-[#334155] list-disc pl-5">
        <li>${isBn ? `মোট সময়: ${exam.durationMinutes} মিনিট। সময় শেষ হলে উত্তর স্বয়ংক্রিয়ভাবে জমা হয়ে যাবে।` : `Total Time: ${exam.durationMinutes} minutes. Answers auto-submit when the countdown reaches zero.`}</li>
        <li>${isBn ? `প্রশ্ন সংখ্যা: ${mcqCount}টি MCQ এবং ${descCount}টি বর্ণনামূলক (Descriptive) প্রশ্ন।` : `Questions: ${mcqCount} Multiple Choice (MCQ) and ${descCount} Descriptive / Broad Answer questions.`}</li>
        <li>${exam.negativeMarkingEnabled
          ? (isBn ? `প্রতিটি ভুল MCQ উত্তরের জন্য -${exam.negativeMarkPerWrong} নম্বর কাটা যাবে।` : `Negative Marking: -${exam.negativeMarkPerWrong} marks per wrong MCQ answer.`)
          : (isBn ? "এই পরীক্ষায় কোনো নেগেটিভ মার্কিং নেই।" : "No negative marking applies in this examination.")}</li>
        <li>${isBn ? "প্রতিটি প্রার্থী শুধুমাত্র একবারই চূড়ান্ত উত্তর জমা দিতে পারবেন (জমা দেওয়ার পর আর পরিবর্তন করা যাবে না)।" : "Single-submission lock: Once submitted, your answers are permanently locked and cannot be edited."}</li>
        <li>${isBn ? "আপনার উত্তর নিয়মিত অটো-সেভ হবে; বর্ণনামূলক প্রশ্নের নম্বর অ্যাডমিন পরীক্ষক যাচাই করে প্রকাশ করবেন।" : "Your progress auto-saves as you answer. Descriptive answers are evaluated by the Admin Examiner before final publication."}</li>
      </ul>
      ${exam.instructions ? `
        <div class="p-3.5 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5] text-xs text-[#334155] whitespace-pre-line">
          <div class="font-extrabold text-[#14532D] mb-1">${isBn ? "বিশেষ নির্দেশনা:" : "Examiner Notes:"}</div>
          ${escapeHtml(exam.instructions)}
        </div>
      ` : ""}
      <div class="pt-2 flex flex-wrap gap-2">
        <button type="button" data-ce-start-exam="${escapeHtml(exam.id)}" class="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold shadow-sm">
          🚀 ${isBn ? "এখনই পরীক্ষা শুরু করুন" : "Start Timed Examination Now"}
        </button>
      </div>
    </section>
  `;
}

function renderActiveExamRunner(state, exam, isBn) {
  const ce = state.compExam || {};
  const qs = getExamQuestions(state, exam.id);
  const idx = Math.min(Math.max(0, ce.currentIndex || 0), Math.max(0, qs.length - 1));
  const q = qs[idx];
  const mcqAnswers = ce.mcqAnswers || {};
  const descAnswers = ce.descriptiveAnswers || {};
  const remainingSec = Math.max(0, Number(ce.remainingSec ?? (exam.durationMinutes || 60) * 60));

  const answeredCount = qs.filter((item) => {
    if (item.questionType === "MCQ") return mcqAnswers[item.id] !== undefined && mcqAnswers[item.id] !== null;
    return String(descAnswers[item.id] || "").trim().length > 0;
  }).length;

  return `
    <section data-comp-exam-runner="${escapeHtml(exam.id)}" class="space-y-4">
      <!-- Sticky Top Timer & Status Bar -->
      <div class="gv-card p-4 flex flex-wrap items-center justify-between gap-3 border-2 border-[#14532D] bg-[#F8FBF8]">
        <div>
          <div class="text-xs font-extrabold text-[#14532D]">${escapeHtml(exam.title || "")}</div>
          <div class="text-[11px] text-[#496052]">
            ${isBn ? `উত্তর দেওয়া হয়েছে: ${answeredCount}/${qs.length}` : `Answered: ${answeredCount}/${qs.length}`}
            ${ce.lastSavedLabel ? ` • ${escapeHtml(ce.lastSavedLabel)}` : ""}
          </div>
        </div>
        <div class="flex items-center gap-2.5">
          <div id="compExamTimerBadge" class="px-3.5 py-2 rounded-xl font-mono text-sm font-extrabold ${remainingSec <= 300 ? "bg-rose-600 text-white" : "bg-[#14532D] text-white"}">
            ⏱ ${formatDurationSeconds(remainingSec)}
          </div>
          <button type="button" data-ce-save-draft="1" class="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CDE0D3] text-[#14532D] text-xs font-extrabold">
            💾 ${isBn ? "সেভ" : "Save"}
          </button>
          <button type="button" data-ce-submit-exam="1" class="min-h-[40px] px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
            ✓ ${isBn ? "জমা দিন" : "Submit Exam"}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Main Question Card -->
        <div class="lg:col-span-8 gv-card p-5 space-y-4">
          ${q ? `
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2ECE5] pb-3">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[11px] font-extrabold">Q ${idx + 1} / ${qs.length}</span>
                <span class="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-[10px] font-extrabold">${escapeHtml(q.questionType)}</span>
                <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-bold">${escapeHtml(q.subject || "Agriculture")}</span>
              </div>
              <span class="text-xs font-extrabold text-emerald-900">${q.marks} ${isBn ? "নম্বর" : "Marks"}</span>
            </div>

            <div class="space-y-1.5">
              <p class="text-sm sm:text-base font-bold text-[#132219] leading-relaxed whitespace-pre-line">
                ${escapeHtml(isBn && q.questionTextBn ? q.questionTextBn : q.questionText)}
              </p>
              ${isBn && q.questionTextBn && q.questionText !== q.questionTextBn ? `
                <p class="text-xs text-[#64748B] whitespace-pre-line">${escapeHtml(q.questionText)}</p>
              ` : ""}
            </div>

            ${q.questionType === "MCQ" ? `
              <div class="space-y-2">
                ${(q.options || []).map((opt, optIdx) => {
                  const chosen = mcqAnswers[q.id] === optIdx;
                  return `
                    <button
                      type="button"
                      data-ce-pick-mcq="${escapeHtml(q.id)}"
                      data-opt-idx="${optIdx}"
                      class="w-full text-left min-h-[48px] p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                        chosen
                          ? "bg-emerald-50 border-[#14532D] text-[#14532D] font-extrabold"
                          : "bg-white border-[#E2ECE5] hover:border-[#86EFAC] text-[#132219] font-semibold"
                      }"
                    >
                      <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${chosen ? "bg-[#14532D] text-white" : "bg-[#EDF4EE] text-[#14532D]"}">
                        ${String.fromCharCode(65 + optIdx)}
                      </span>
                      <span class="text-xs sm:text-sm leading-snug">${escapeHtml(opt)}</span>
                    </button>
                  `;
                }).join("")}
                ${mcqAnswers[q.id] !== undefined ? `
                  <button type="button" data-ce-clear-mcq="${escapeHtml(q.id)}" class="text-xs font-bold text-rose-700 underline pt-1">
                    ${isBn ? "উত্তর মুছুন (Clear Selection)" : "Clear Selected Option"}
                  </button>
                ` : ""}
              </div>
            ` : `
              <div class="space-y-2">
                <div class="flex items-center justify-between text-[11px] font-bold text-[#496052]">
                  <span>${isBn ? "বর্ণনামূলক উত্তর লিখুন:" : "Write your descriptive / broad answer below:"}</span>
                  ${q.wordLimit ? `<span>${isBn ? "শব্দসীমা:" : "Suggested Limit:"} ~${q.wordLimit} words</span>` : ""}
                </div>
                <textarea
                  id="compExamDescInput"
                  data-ce-desc-input="${escapeHtml(q.id)}"
                  rows="8"
                  maxlength="5000"
                  placeholder="${isBn ? "এখানে স্পষ্টভাবে আপনার উত্তর লিখুন..." : "Type your clear, structured answer here..."}"
                  class="w-full p-3.5 rounded-2xl border border-[#CDE0D3] text-sm leading-relaxed bg-white"
                >${escapeHtml(descAnswers[q.id] || "")}</textarea>
              </div>
            `}

            <!-- Prev / Next Navigation -->
            <div class="pt-3 border-t border-[#E2ECE5] flex items-center justify-between gap-2">
              <button type="button" data-ce-goto-idx="${Math.max(0, idx - 1)}" ${idx === 0 ? "disabled" : ""} class="min-h-[42px] px-4 py-2 rounded-xl bg-[#EDF4EE] text-[#14532D] text-xs font-extrabold disabled:opacity-40">
                ← ${isBn ? "পূর্ববর্তী" : "Previous"}
              </button>
              ${idx < qs.length - 1 ? `
                <button type="button" data-ce-goto-idx="${idx + 1}" class="min-h-[42px] px-5 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
                  ${isBn ? "পরবর্তী প্রশ্ন →" : "Next Question →"}
                </button>
              ` : `
                <button type="button" data-ce-submit-exam="1" class="min-h-[42px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
                  ✓ ${isBn ? "পরীক্ষা জমা দিন" : "Finish & Submit Exam"}
                </button>
              `}
            </div>
          ` : `<p class="text-xs text-rose-700">No questions available.</p>`}
        </div>

        <!-- Question Palette -->
        <aside class="lg:col-span-4 gv-card p-4 space-y-3 h-fit">
          <div class="text-xs font-extrabold text-[#14532D]">${isBn ? "প্রশ্ন প্যালেট (Question Palette)" : "Question Palette"}</div>
          <div class="grid grid-cols-5 gap-2">
            ${qs.map((item, i) => {
              const isAns = item.questionType === "MCQ"
                ? (mcqAnswers[item.id] !== undefined && mcqAnswers[item.id] !== null)
                : String(descAnswers[item.id] || "").trim().length > 0;
              const isCurr = i === idx;
              return `
                <button
                  type="button"
                  data-ce-goto-idx="${i}"
                  class="min-h-[40px] rounded-xl text-xs font-extrabold border-2 transition-all ${
                    isCurr
                      ? "bg-[#14532D] text-white border-[#14532D]"
                      : isAns
                        ? "bg-emerald-100 text-emerald-950 border-emerald-400"
                        : "bg-white text-[#475569] border-[#D9EAE0]"
                  }"
                >${i + 1}</button>
              `;
            }).join("")}
          </div>
          <div class="flex flex-wrap gap-3 text-[10px] font-bold text-[#496052] pt-2 border-t border-[#E2ECE5]">
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-emerald-100 border border-emerald-400"></span> ${isBn ? "উত্তরকৃত" : "Answered"}</span>
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-white border border-[#D9EAE0]"></span> ${isBn ? "বাকি" : "Unanswered"}</span>
          </div>
        </aside>
      </div>
    </section>
  `;
}

function renderExamResultReport(state, exam, isBn) {
  const qs = getExamQuestions(state, exam.id);
  const reg = getUserRegistration(state, exam.id);
  const att = getUserAttempt(state, exam.id);
  const keyMap = new Map(
    (Array.isArray(state.compExam?.releasedKeysByExam?.[exam.id]) ? state.compExam.releasedKeysByExam[exam.id] : [])
      .map((k) => [k.questionId || k.id, k])
  );

  if (!att) {
    return `
      <div class="gv-card p-6 text-center space-y-3">
        <p class="text-sm font-bold text-[#14532D]">${isBn ? "কোনো জমা দেওয়া পরীক্ষার রেকর্ড পাওয়া যায়নি।" : "No submitted exam attempt found."}</p>
        <button type="button" data-ce-back-list="1" class="px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">← Back</button>
      </div>
    `;
  }

  const isPublished = Boolean(att.resultPublished || (exam.resultsReleased && att.evaluationStatus === "AUTO_GRADED" && (att.descriptiveTotalMarks || 0) === 0));
  const waShareUrl = buildManualWhatsAppShareUrl(exam, att, reg);

  return `
    <section data-comp-exam-result="${escapeHtml(exam.id)}" class="space-y-4">
      <button type="button" data-ce-back-list="1" class="text-xs font-extrabold text-[#14532D] hover:underline">
        ← ${isBn ? "সকল পরীক্ষার তালিকায় ফিরুন" : "Back to Competitive Exams"}
      </button>

      <div class="gv-card p-5 sm:p-6 space-y-4 border-2 border-[#14532D]">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 text-[10px] font-extrabold uppercase">
              ${isPublished ? (isBn ? "ফলাফল প্রকাশিত" : "Performance Report Ready") : (isBn ? "মূল্যায়ন প্রক্রিয়াধীন" : "Submitted • Pending Evaluation")}
            </span>
            <h3 class="font-display text-xl font-bold text-[#14532D] mt-1">${escapeHtml(exam.title || "")}</h3>
            <p class="text-xs text-[#496052]">
              ${isBn ? "পরীক্ষার্থী:" : "Candidate:"} <strong>${escapeHtml(reg?.studentName || att.studentName || "")}</strong>
              • ${isBn ? "ব্যয়িত সময়:" : "Time Taken:"} ${formatDurationSeconds(att.timeTakenSec || 0)}
            </p>
          </div>
          ${isPublished ? `
            <div class="text-right px-4 py-2.5 rounded-2xl bg-[#14532D] text-white">
              <div class="text-[10px] uppercase font-bold text-[#DCFCE7]">${isBn ? "মোট স্কোর" : "Total Score"}</div>
              <div class="text-xl font-extrabold">${att.totalObtainedMarks ?? 0} / ${att.totalMarks ?? 0}</div>
              <div class="text-xs font-bold text-amber-300">${att.percentage ?? 0}%</div>
            </div>
          ` : ""}
        </div>

        ${!isPublished ? `
          <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 leading-relaxed">
            ⏳ ${isBn
              ? "আপনার পরীক্ষা সফলভাবে জমা হয়েছে! অ্যাডমিন পরীক্ষক আপনার উত্তরপত্র মূল্যায়ন করে ফলাফল প্রকাশ করলেই এখানে বিস্তারিত নম্বর, সঠিক উত্তর ও রিপোর্ট দেখতে পারবেন।"
              : "Your examination has been submitted and locked. Once the Admin Examiner finishes evaluating responses and publishes results, your full marks, feedback, and answer key review will appear here."}
          </div>
        ` : `
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div class="p-3 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5]">
              <div class="text-[10px] font-bold text-[#496052]">MCQ Score</div>
              <div class="text-base font-extrabold text-[#14532D] mt-0.5">${att.mcqObtainedMarks ?? 0} / ${att.mcqTotalMarks ?? 0}</div>
              <div class="text-[10px] text-[#475569]">✓${att.mcqCorrect ?? 0} • ✕${att.mcqIncorrect ?? 0} • ○${att.mcqUnanswered ?? 0}</div>
            </div>
            <div class="p-3 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5]">
              <div class="text-[10px] font-bold text-[#496052]">${isBn ? "বর্ণনামূলক নম্বর" : "Descriptive Score"}</div>
              <div class="text-base font-extrabold text-[#14532D] mt-0.5">${att.descriptiveObtainedMarks ?? 0} / ${att.descriptiveTotalMarks ?? 0}</div>
            </div>
            <div class="p-3 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5]">
              <div class="text-[10px] font-bold text-[#496052]">${isBn ? "শতকরা" : "Percentage"}</div>
              <div class="text-base font-extrabold text-emerald-700 mt-0.5">${att.percentage ?? 0}%</div>
            </div>
            <div class="p-3 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5]">
              <div class="text-[10px] font-bold text-[#496052]">${isBn ? "অবস্থা" : "Status"}</div>
              <div class="text-sm font-extrabold text-[#14532D] mt-0.5">${escapeHtml(att.evaluationStatus || "PUBLISHED")}</div>
            </div>
          </div>

          ${att.examinerFeedback ? `
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
              <div class="font-extrabold mb-1">💬 ${isBn ? "পরীক্ষকের মন্তব্য (Examiner Feedback):" : "Examiner Feedback:"}</div>
              <p class="whitespace-pre-line leading-relaxed">${escapeHtml(att.examinerFeedback)}</p>
            </div>
          ` : ""}

          <!-- Download Report & Explicit Manual WhatsApp Share -->
          <div class="pt-2 border-t border-[#E2ECE5] space-y-2">
            <div class="flex flex-wrap gap-2">
              <button type="button" data-ce-download-report="${escapeHtml(exam.id)}" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
                📥 ${isBn ? "রিপোর্ট ডাউনলোড করুন (.txt)" : "Download Performance Report (.txt)"}
              </button>
              <a href="${escapeHtml(waShareUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[42px] inline-flex items-center px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
                💬 ${isBn ? "হোয়াটসঅ্যাপে নিজে শেয়ার করুন ↗" : "Share Result via WhatsApp (Manual) ↗"}
              </a>
            </div>
            <p class="text-[10px] text-[#64748B]">
              ${isBn
                ? "নোট: হোয়াটসঅ্যাপ বাটনে ট্যাপ করলে আপনার নিজের হোয়াটসঅ্যাপ অ্যাপে ফলাফলের বার্তা প্রস্তুত হবে — এটি স্বয়ংক্রিয় মেসেজ পাঠায় না।"
                : "Note: Tapping Share via WhatsApp opens WhatsApp on your device with a pre-filled summary that you manually choose whether to send (no automated WhatsApp messaging is claimed)."}
            </p>
          </div>
        `}
      </div>

      ${isPublished && qs.length > 0 ? `
        <div class="gv-card p-5 space-y-3">
          <h4 class="text-sm font-extrabold text-[#14532D]">${isBn ? "প্রশ্নভিত্তিক পর্যালোচনা ও উত্তরমালা" : "Question-by-Question Review & Answer Key"}</h4>
          <div class="space-y-3">
            ${qs.map((q, i) => {
              const key = keyMap.get(q.id);
              const chosen = att.mcqAnswers?.[q.id];
              const isCorrect = q.questionType === "MCQ" && key && Number(chosen) === Number(key.correctIndex);
              return `
                <div class="p-3.5 rounded-2xl border ${q.questionType === "MCQ" ? (isCorrect ? "bg-emerald-50/50 border-emerald-300" : "bg-white border-[#E2ECE5]") : "bg-[#F8FBF8] border-[#E2ECE5]"} space-y-1.5 text-xs">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-extrabold text-[#14532D]">Q${i + 1}. [${escapeHtml(q.questionType)} • ${escapeHtml(q.subject || "Agriculture")}]</span>
                    <span class="font-bold text-[#496052]">${q.marks} marks</span>
                  </div>
                  <p class="font-semibold text-[#132219] whitespace-pre-line">${escapeHtml(q.questionText)}</p>
                  ${q.questionType === "MCQ" ? `
                    <div class="text-[11px] text-[#334155]">
                      <strong>Your Answer:</strong> ${chosen !== undefined && q.options?.[chosen] ? escapeHtml(`${String.fromCharCode(65 + Number(chosen))}. ${q.options[chosen]}`) : "Not Answered"}
                    </div>
                    ${key && Number.isInteger(Number(key.correctIndex)) && q.options?.[key.correctIndex] ? `
                      <div class="text-[11px] font-bold text-emerald-900">
                        <strong>Correct Answer:</strong> ${escapeHtml(`${String.fromCharCode(65 + Number(key.correctIndex))}. ${q.options[key.correctIndex]}`)}
                      </div>
                    ` : ""}
                    ${key?.explanation ? `<div class="text-[11px] text-[#475569]"><strong>Explanation:</strong> ${escapeHtml(key.explanation)}</div>` : ""}
                  ` : `
                    <div class="p-2.5 rounded-xl bg-white border border-[#E2ECE5] text-[11px] whitespace-pre-line">
                      <strong>Your Response:</strong> ${escapeHtml(att.descriptiveAnswers?.[q.id] || "(Not Answered)")}
                    </div>
                    ${att.descriptiveScores?.[q.id] !== undefined ? `
                      <div class="text-[11px] font-extrabold text-emerald-900">Marks Awarded: ${att.descriptiveScores[q.id]} / ${q.marks}</div>
                    ` : ""}
                    ${key?.modelAnswer ? `<div class="text-[11px] text-[#475569]"><strong>Model Answer:</strong> ${escapeHtml(key.modelAnswer)}</div>` : ""}
                  `}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}
    </section>
  `;
}
