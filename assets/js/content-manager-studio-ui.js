// ============================================================================
// GURU JI VISION — DEDICATED CONTENT MANAGER UPLOAD STUDIO UI
// ============================================================================
// Mobile-friendly upload workspace shown ONLY to:
// - Verified Gmail accounts explicitly authorized by Super Admin (ACTIVE)
// - Primary Super Admin (full preview/management access)
// Displays ONLY the content categories & actions permitted for the user.
// Never exposes Admin Settings, Role Management, Owner Telemetry, or private user data.
// ============================================================================

import { escapeHtml, formatDateShort, safeUrl } from "./calculators.js";
import { AGRI_SUBJECTS, EXAM_PREP_CATEGORIES } from "./agri-education-data.js";
import {
  CONTENT_MANAGER_STATUSES,
  CONTENT_ZONE_GROUPS,
  canManageContentCategory,
  canUserUploadFilesInStudio,
  getAllowedCategoriesForState,
  getCategoryMeta,
  getStatusBadgeMeta,
  hasActiveContentManagerAccess
} from "./content-permissions.js";

export function createInitialContentStudioState() {
  return {
    activeCategoryKey: "",
    editingId: "",
    editingRecord: null,
    uploadedFileUrl: "",
    uploadedFileName: "",
    uploadingFile: false
  };
}

function getOwnRecordsForCategory(state, catKey) {
  const uid = state.user?.uid || "";
  const isSuper = Boolean(state.isSuperAdmin);
  const filterOwn = (list) => (list || []).filter((item) => isSuper || item.createdBy === uid || item.authorId === uid);
  const my = state.myUploadedContent || {};

  switch (catKey) {
    case "student_notes_pdf":
      return filterOwn(isSuper ? state.studyMaterials : my.myStudyMaterials)
        .filter((m) => m.category === "NOTES_PDF" || m.category === "PRACTICAL");
    case "student_videos":
      return filterOwn(isSuper ? state.studyMaterials : my.myStudyMaterials)
        .filter((m) => m.category === "VIDEO_LECTURE");
    case "student_pyq":
      return filterOwn(isSuper ? state.studyMaterials : my.myStudyMaterials)
        .filter((m) => m.category === "PYQ");
    case "student_mcq":
      return filterOwn(isSuper ? state.quizzes : my.myQuizzes);
    case "student_mock_tests":
      return filterOwn(isSuper ? state.mockTests : my.myMockTests);
    case "student_syllabus":
      return filterOwn(isSuper ? state.universitySyllabi : my.mySyllabi);
    case "student_resources":
    case "farmer_resources":
    case "shared_resources": {
      const zoneFilter = catKey === "student_resources" ? "STUDENT" : (catKey === "farmer_resources" ? "FARMER" : "SHARED");
      return filterOwn(isSuper ? state.discoveredStudyResources : my.myDiscoveredResources)
        .filter((r) => !r.zoneTag || r.zoneTag === zoneFilter);
    }
    case "student_notices":
      return filterOwn(isSuper ? state.announcements : my.myAnnouncements).filter((a) => a.audience === "STUDENTS");
    case "farmer_notices":
      return filterOwn(isSuper ? state.announcements : my.myAnnouncements).filter((a) => a.audience === "FARMERS");
    case "shared_notices":
      return filterOwn(isSuper ? state.announcements : my.myAnnouncements).filter((a) => a.audience === "ALL");
    case "farmer_crop_guides":
      return filterOwn(isSuper ? state.farmerCropGuides : my.myFarmerCropGuides);
    case "women_training_resources":
      return filterOwn(isSuper ? state.womenLearningResources : my.myWomenLearningResources);
    case "women_videos":
      return filterOwn(isSuper ? state.womenVideos : my.myWomenVideos);
    case "women_stories":
      return filterOwn(isSuper ? state.communityPosts : state.myCommunityPosts)
        .filter((p) => p.board === "WOMEN_FARMER" && p.category === "SUCCESS_STORIES");
    case "skill_programs":
      return filterOwn(isSuper ? state.skillPrograms : my.mySkillPrograms);
    case "agri_entrepreneurship_resources":
      return filterOwn(isSuper ? state.skillPrograms : my.mySkillPrograms)
        .filter((p) => p.category === "ENTREPRENEURSHIP_BUSINESS");
    case "skill_career_resources":
      return filterOwn(isSuper ? state.skillCareerResources : my.mySkillCareerResources);
    default:
      return [];
  }
}

function renderFileUploadBlock(studio, canUploadFiles, currentUrl = "") {
  if (!canUploadFiles) {
    return `
      <div class="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
        Direct PDF file upload is not enabled for your account. You may attach an official verified HTTPS PDF/document URL below.
      </div>
    `;
  }
  const activeUrl = studio.uploadedFileUrl || currentUrl || "";
  return `
    <div class="rounded-2xl border border-dashed border-[#86EFAC] bg-[#F4FBF6] p-3 space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-extrabold text-[#14532D]">📎 Upload PDF / DOC / PPT File (Max 25 MB)</span>
        ${studio.uploadingFile ? `<span class="text-[11px] font-bold text-amber-700">Uploading...</span>` : ""}
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <input id="cmStudioFileInput" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt" class="text-xs max-w-full" />
        <button type="button" data-cm-upload-file="1" class="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-extrabold">
          Upload to Storage
        </button>
      </div>
      ${activeUrl ? `
        <div class="text-[11px] text-emerald-800 break-all">
          <strong>Attached URL:</strong> <a href="${escapeHtml(safeUrl(activeUrl))}" target="_blank" rel="noopener noreferrer" class="underline">${escapeHtml(studio.uploadedFileName || activeUrl)}</a>
        </div>
      ` : ""}
    </div>
  `;
}

function renderCategoryForm(state, catMeta) {
  const studio = state.contentStudio || createInitialContentStudioState();
  const rec = studio.editingRecord || {};
  const isEdit = Boolean(studio.editingId);
  const canCreate = canManageContentCategory(state, catMeta.key, "canCreate");
  const canEdit = canManageContentCategory(state, catMeta.key, "canEditOwn");
  const canUploadFiles = canUserUploadFilesInStudio(state);

  if (!isEdit && !canCreate) {
    return `
      <div class="gv-card p-6 text-center space-y-2 border border-amber-200 bg-amber-50/60">
        <div class="text-xl" aria-hidden="true">ℹ️</div>
        <div class="text-sm font-extrabold text-amber-950">Create Permission Not Enabled</div>
        <p class="text-xs text-amber-900">Your account is currently limited to editing or reviewing existing items in this category.</p>
      </div>
    `;
  }
  if (isEdit && !canEdit) {
    return `
      <div class="gv-card p-6 text-center space-y-2 border border-rose-200 bg-rose-50/60">
        <div class="text-sm font-extrabold text-rose-900">Edit Permission Not Enabled</div>
        <button type="button" data-cm-studio-cancel-edit="1" class="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-700">Back</button>
      </div>
    `;
  }

  const subjectOptions = AGRI_SUBJECTS.map((s) =>
    `<option value="${escapeHtml(s.key)}" ${(rec.subjectKey || "AGRONOMY") === s.key ? "selected" : ""}>${escapeHtml(s.label)}</option>`
  ).join("");

  const examOptions = EXAM_PREP_CATEGORIES.map((e) =>
    `<option value="${escapeHtml(e.key)}" ${(rec.examCategory || "BSC_SEMESTER") === e.key ? "selected" : ""}>${escapeHtml(e.label)}</option>`
  ).join("");

  const reviewNotice = catMeta.publishMode === "REVIEW_WORKFLOW"
    ? `<div class="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-[11px] font-bold text-sky-900">🛡️ Review Workflow: Submitted resources enter the Super Admin approval queue (<code>PENDING_REVIEW</code>) before appearing publicly.</div>`
    : (catMeta.publishMode === "MODERATION_WORKFLOW"
      ? `<div class="rounded-xl bg-fuchsia-50 border border-fuchsia-200 px-3 py-2 text-[11px] font-bold text-fuchsia-900">🛡️ Moderation Workflow: Submitted stories follow the existing Women Success Story review &amp; approval workflow.</div>`
      : "");

  let fieldsHtml = "";

  if (catMeta.key === "student_notes_pdf" || catMeta.key === "student_pyq") {
    const isPyq = catMeta.key === "student_pyq";
    const resolvedUrl = studio.uploadedFileUrl || rec.resourceUrl || "";
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="150" value="${escapeHtml(rec.title || "")}" placeholder="Title (English) *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <input name="titleBn" type="text" maxlength="180" value="${escapeHtml(rec.titleBn || "")}" placeholder="Bengali Title (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <select name="semester" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[1, 2, 3, 4, 5, 6, 7, 8].map((s) => `<option value="${s}" ${Number(rec.semester || 1) === s ? "selected" : ""}>Semester ${s}</option>`).join("")}
        </select>
        <select name="subjectKey" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${subjectOptions}</select>
        ${isPyq ? `
          <select name="examCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${examOptions}</select>
          <input name="examYear" type="text" maxlength="20" value="${escapeHtml(rec.examYear || "")}" placeholder="Exam Year (e.g., 2024)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        ` : `
          <select name="materialCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="NOTES_PDF" ${(rec.category || "NOTES_PDF") === "NOTES_PDF" ? "selected" : ""}>Study Notes / PDF</option>
            <option value="PRACTICAL" ${rec.category === "PRACTICAL" ? "selected" : ""}>Practical Manual</option>
          </select>
          <input name="topic" type="text" maxlength="120" value="${escapeHtml(rec.topic || "")}" placeholder="Topic / Chapter (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        `}
      </div>
      ${renderFileUploadBlock(studio, canUploadFiles, rec.resourceUrl)}
      <input name="resourceUrl" type="url" required value="${escapeHtml(resolvedUrl)}" placeholder="PDF / Document URL (auto-filled after upload or paste HTTPS link) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      ${isPyq ? `<input name="answerKeyUrl" type="url" value="${escapeHtml(rec.answerKeyUrl || "")}" placeholder="Official Answer Key URL (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />` : ""}
      <textarea name="summary" rows="2" required minlength="5" maxlength="1000" placeholder="Short summary / key topics covered *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.summary || "")}</textarea>
      <textarea name="contentText" rows="3" maxlength="12000" placeholder="Detailed study notes text (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.contentText || "")}</textarea>
      <input name="sourceName" type="text" maxlength="140" value="${escapeHtml(rec.sourceName || "")}" placeholder="Source / University / Author Reference" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately to Student Zone
      </label>
    `;
  } else if (catMeta.key === "student_videos") {
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="150" value="${escapeHtml(rec.title || "")}" placeholder="Video Lecture Title *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <select name="semester" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[1, 2, 3, 4, 5, 6, 7, 8].map((s) => `<option value="${s}" ${Number(rec.semester || 1) === s ? "selected" : ""}>Semester ${s}</option>`).join("")}
        </select>
        <select name="subjectKey" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${subjectOptions}</select>
        <select name="language" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${["EN", "BN", "HI", "BILINGUAL"].map((l) => `<option value="${l}" ${(rec.language || "EN") === l ? "selected" : ""}>${l}</option>`).join("")}
        </select>
      </div>
      <input name="youtubeUrl" type="url" required value="${escapeHtml(rec.youtubeUrl || rec.resourceUrl || "")}" placeholder="YouTube Video URL (https://www.youtube.com/watch?v=...) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <input name="topic" type="text" maxlength="120" value="${escapeHtml(rec.topic || "")}" placeholder="Topic / Lecture Unit" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <textarea name="summary" rows="2" required minlength="5" maxlength="1000" placeholder="Lecture summary & learning outcomes *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.summary || "")}</textarea>
      <input name="sourceName" type="text" maxlength="140" value="${escapeHtml(rec.sourceName || "")}" placeholder="Channel / Faculty Name" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately to Video Learning
      </label>
    `;
  } else if (catMeta.key === "student_mcq") {
    const opts = Array.isArray(rec.options) ? rec.options : ["", "", "", ""];
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="120" value="${escapeHtml(rec.title || "")}" placeholder="MCQ Topic / Short Label *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select name="semester" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[1, 2, 3, 4, 5, 6, 7, 8].map((s) => `<option value="${s}" ${Number(rec.semester || 1) === s ? "selected" : ""}>Sem ${s}</option>`).join("")}
        </select>
        <select name="subjectKey" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${subjectOptions}</select>
        <select name="difficulty" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${["EASY", "MEDIUM", "HARD"].map((d) => `<option value="${d}" ${(rec.difficulty || "MEDIUM") === d ? "selected" : ""}>${d}</option>`).join("")}
        </select>
      </div>
      <textarea name="questionText" rows="2" required minlength="5" maxlength="500" placeholder="Question text *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.questionText || "")}</textarea>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input name="opt0" type="text" required maxlength="160" value="${escapeHtml(opts[0] || "")}" placeholder="Option A *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="opt1" type="text" required maxlength="160" value="${escapeHtml(opts[1] || "")}" placeholder="Option B *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="opt2" type="text" required maxlength="160" value="${escapeHtml(opts[2] || "")}" placeholder="Option C *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="opt3" type="text" required maxlength="160" value="${escapeHtml(opts[3] || "")}" placeholder="Option D *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select name="correctIndex" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${["Option A", "Option B", "Option C", "Option D"].map((lbl, i) => `<option value="${i}" ${Number(rec.correctIndex || 0) === i ? "selected" : ""}>Correct Answer: ${lbl}</option>`).join("")}
        </select>
        <select name="examCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${examOptions}</select>
      </div>
      <textarea name="explanation" rows="2" required minlength="3" maxlength="500" placeholder="Answer explanation / concept note *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.explanation || "")}</textarea>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish MCQ immediately
      </label>
    `;
  } else if (catMeta.key === "student_mock_tests") {
    fieldsHtml = `
      <input name="title" type="text" required minlength="3" maxlength="160" value="${escapeHtml(rec.title || "")}" placeholder="Mock Test Title (e.g., ICAR JRF Agronomy Full Mock #1) *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select name="testType" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          <option value="MOCK_TEST" ${(rec.testType || "MOCK_TEST") === "MOCK_TEST" ? "selected" : ""}>Full Mock Test</option>
          <option value="PRACTICE_TEST" ${rec.testType === "PRACTICE_TEST" ? "selected" : ""}>Practice Test</option>
          <option value="PYQ_TEST" ${rec.testType === "PYQ_TEST" ? "selected" : ""}>PYQ Test</option>
        </select>
        <select name="examCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${examOptions}</select>
        <select name="subjectKey" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          <option value="ALL" ${(rec.subjectKey || "ALL") === "ALL" ? "selected" : ""}>All Subjects</option>
          ${subjectOptions}
        </select>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select name="semester" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          <option value="0" ${Number(rec.semester || 0) === 0 ? "selected" : ""}>All Semesters</option>
          ${[1, 2, 3, 4, 5, 6, 7, 8].map((s) => `<option value="${s}" ${Number(rec.semester) === s ? "selected" : ""}>Semester ${s}</option>`).join("")}
        </select>
        <select name="difficulty" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${["MIXED", "EASY", "MEDIUM", "HARD"].map((d) => `<option value="${d}" ${(rec.difficulty || "MIXED") === d ? "selected" : ""}>${d}</option>`).join("")}
        </select>
        <input name="durationMinutes" type="number" min="5" max="180" required value="${escapeHtml(String(rec.durationMinutes || 30))}" placeholder="Duration (min)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <textarea name="description" rows="2" maxlength="500" placeholder="Test instructions & syllabus coverage" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.description || "")}</textarea>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish Mock Test immediately
      </label>
    `;
  } else if (catMeta.key === "student_syllabus") {
    const resolvedPdf = studio.uploadedFileUrl || rec.pdfUrl || "";
    fieldsHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="university" type="text" required minlength="2" maxlength="140" value="${escapeHtml(rec.university || "")}" placeholder="University Name (e.g., BCKV / ICAR) *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="universityShort" type="text" required minlength="2" maxlength="30" value="${escapeHtml(rec.universityShort || "")}" placeholder="Short Code (e.g., BCKV) *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="course" type="text" required value="${escapeHtml(rec.course || "B.Sc. (Hons.) Agriculture")}" placeholder="Course *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <select name="semester" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[1, 2, 3, 4, 5, 6, 7, 8].map((s) => `<option value="${s}" ${Number(rec.semester || 1) === s ? "selected" : ""}>Semester ${s}</option>`).join("")}
        </select>
        <input name="subject" type="text" required maxlength="100" value="${escapeHtml(rec.subject || "")}" placeholder="Subject Title *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="publicationYear" type="text" required maxlength="20" value="${escapeHtml(rec.publicationYear || String(new Date().getFullYear()))}" placeholder="Year (e.g., 2025) *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <textarea name="topics" rows="3" required placeholder="Syllabus units / topics (one per line or comma-separated) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(Array.isArray(rec.topics) ? rec.topics.join("\n") : "")}</textarea>
      <input name="sourceUrl" type="url" required value="${escapeHtml(rec.sourceUrl || "")}" placeholder="Official University Syllabus URL *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      ${renderFileUploadBlock(studio, canUploadFiles, rec.pdfUrl)}
      <input name="pdfUrl" type="url" value="${escapeHtml(resolvedPdf)}" placeholder="Direct PDF URL (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish Syllabus immediately
      </label>
    `;
  } else if (catMeta.key === "student_resources" || catMeta.key === "farmer_resources" || catMeta.key === "shared_resources") {
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="150" value="${escapeHtml(rec.title || "")}" placeholder="Resource Title *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="sourceWebsite" type="text" required maxlength="140" value="${escapeHtml(rec.sourceWebsite || "")}" placeholder="Source Organization / Website (e.g., ICAR / KVK) *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="publicationDate" type="date" required value="${escapeHtml(rec.publicationDate || new Date().toISOString().slice(0, 10))}" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <select name="subjectKey" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">${subjectOptions}</select>
        <input name="topic" type="text" required maxlength="120" value="${escapeHtml(rec.topic || "")}" placeholder="Topic *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <input name="sourceUrl" type="url" required value="${escapeHtml(rec.sourceUrl || "")}" placeholder="Official Verified Resource URL (https://...) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <textarea name="summary" rows="2" maxlength="500" placeholder="Short description of this educational resource" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.summary || "")}</textarea>
    `;
  } else if (catMeta.key === "student_notices" || catMeta.key === "farmer_notices" || catMeta.key === "shared_notices") {
    const lockedAudience = catMeta.key === "student_notices" ? "STUDENTS" : (catMeta.key === "farmer_notices" ? "FARMERS" : "ALL");
    fieldsHtml = `
      <div class="rounded-xl bg-[#EDF4EE] border border-[#CDE0D3] px-3 py-2 text-xs font-bold text-[#14532D]">
        Target Audience (enforced by category permission): <strong>${lockedAudience}</strong>
      </div>
      <input name="audience" type="hidden" value="${lockedAudience}" />
      <input name="title" type="text" required minlength="2" maxlength="120" value="${escapeHtml(rec.title || "")}" placeholder="Notice Headline *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <textarea name="message" rows="3" required minlength="3" maxlength="500" placeholder="Official notice message *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.message || "")}</textarea>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="active" type="checkbox" ${rec.active !== false ? "checked" : ""} class="accent-[#14532D]" />
        Active &amp; visible immediately
      </label>
    `;
  } else if (catMeta.key === "farmer_crop_guides") {
    fieldsHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="cropName" type="text" required minlength="2" maxlength="120" value="${escapeHtml(rec.cropName || "")}" placeholder="Crop Name (English, e.g., Rice / Potato) *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="cropNameBn" type="text" maxlength="140" value="${escapeHtml(rec.cropNameBn || "")}" placeholder="Crop Name in Bengali (optional, e.g., ধান)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <select name="season" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[["KHARIF", "Kharif Season"], ["RABI", "Rabi Season"], ["ZAID", "Zaid / Summer"], ["ALL_SEASON", "All Season"]].map(([v, l]) =>
            `<option value="${v}" ${(rec.season || "KHARIF") === v ? "selected" : ""}>${l}</option>`
          ).join("")}
        </select>
        <select name="topicCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[
            ["CROP_PRODUCTION", "Crop Production"],
            ["CROP_MANAGEMENT", "Crop Management & Nutrients"],
            ["IRRIGATION", "Irrigation Management"],
            ["PEST_MANAGEMENT", "Pest Management (IPM)"],
            ["DISEASE_MANAGEMENT", "Disease Management"],
            ["RESISTANT_VARIETIES", "Resistant & Tolerant Varieties"]
          ].map(([v, l]) => `<option value="${v}" ${(rec.topicCategory || "CROP_PRODUCTION") === v ? "selected" : ""}>${l}</option>`).join("")}
        </select>
      </div>
      <input name="title" type="text" required minlength="2" maxlength="160" value="${escapeHtml(rec.title || "")}" placeholder="Guide Headline (English) *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <input name="titleBn" type="text" maxlength="180" value="${escapeHtml(rec.titleBn || "")}" placeholder="Guide Headline (Bengali, optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <textarea name="summary" rows="2" required minlength="5" maxlength="600" placeholder="Key advisory summary for farmers *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.summary || "")}</textarea>
      <textarea name="content" rows="4" required minlength="10" maxlength="6000" placeholder="Detailed ICAR / KVK crop production, irrigation, pest or disease guidance (English) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.content || "")}</textarea>
      <textarea name="contentBn" rows="3" maxlength="6000" placeholder="Bengali detailed guidance (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.contentBn || "")}</textarea>
      <textarea name="resistantVarieties" rows="2" maxlength="1200" placeholder="Verified Disease/Pest Resistant Varieties (optional — clearly separate disease vs pest resistance)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.resistantVarieties || "")}</textarea>
      <input name="safetyNote" type="text" maxlength="600" value="${escapeHtml(rec.safetyNote || "")}" placeholder="Safe handling / KVK consultation precaution (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="sourceName" type="text" maxlength="140" value="${escapeHtml(rec.sourceName || "")}" placeholder="Verified Source (e.g., ICAR / BCKV / KVK)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="sourceUrl" type="url" value="${escapeHtml(rec.sourceUrl || "")}" placeholder="Official Source URL (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately to Farmer Zone Crop Guide
      </label>
    `;
  } else if (catMeta.key === "women_training_resources") {
    const resolvedUrl = studio.uploadedFileUrl || rec.officialSourceUrl || "";
    fieldsHtml = `
      <select name="pillar" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
        ${[
          ["MODERN_FARMING", "Modern Agriculture & Practices"],
          ["GOVT_SCHEMES", "Government Schemes & Rights"],
          ["SHG_ENTREPRENEURSHIP", "SHG & Rural Entrepreneurship"],
          ["FINANCIAL_LITERACY", "Financial Literacy & Credit"],
          ["ORGANIC_SUSTAINABLE", "Organic & Climate-Smart Farming"],
          ["LEGAL_RIGHTS", "Land Rights & Safety"]
        ].map(([v, l]) => `<option value="${v}" ${(rec.pillar || "MODERN_FARMING") === v ? "selected" : ""}>${l}</option>`).join("")}
      </select>
      <input name="title" type="text" required minlength="2" maxlength="160" value="${escapeHtml(rec.title || "")}" placeholder="Training Guide / PDF Title *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <input name="titleBn" type="text" maxlength="200" value="${escapeHtml(rec.titleBn || "")}" placeholder="Bengali Title (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <textarea name="summary" rows="3" required minlength="5" maxlength="1000" placeholder="Guide summary *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.summary || "")}</textarea>
      <textarea name="keyPointsEn" rows="3" placeholder="Key actionable points (one per line)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(Array.isArray(rec.keyPointsEn) ? rec.keyPointsEn.join("\n") : "")}</textarea>
      ${renderFileUploadBlock(studio, canUploadFiles, rec.officialSourceUrl)}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="officialSourceName" type="text" required maxlength="140" value="${escapeHtml(rec.officialSourceName || "ICAR / NRLM / KVK")}" placeholder="Official Source Name *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="officialSourceUrl" type="url" required value="${escapeHtml(resolvedUrl)}" placeholder="Official Guide / Uploaded PDF URL *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately to Women Farmer Learning Centre
      </label>
    `;
  } else if (catMeta.key === "women_videos") {
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="160" value="${escapeHtml(rec.title || "")}" placeholder="Training Video Title *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select name="category" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[
            "WOMEN_FARMER_TRAINING", "GOVERNMENT_SCHEMES", "MODERN_FARMING", "ORGANIC_FARMING",
            "HORTICULTURE", "DAIRY_LIVESTOCK", "POULTRY_FISHERIES", "ENTREPRENEURSHIP", "SHG_FPO", "FINANCIAL_LITERACY"
          ].map((c) => `<option value="${c}" ${(rec.category || "WOMEN_FARMER_TRAINING") === c ? "selected" : ""}>${c.replace(/_/g, " ")}</option>`).join("")}
        </select>
        <select name="language" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${["EN", "BN", "HI", "BILINGUAL"].map((l) => `<option value="${l}" ${(rec.language || "EN") === l ? "selected" : ""}>${l}</option>`).join("")}
        </select>
        <select name="audience" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          <option value="WOMEN_FARMER" ${(rec.audience || "WOMEN_FARMER") === "WOMEN_FARMER" ? "selected" : ""}>Women Farmers</option>
          <option value="BOTH" ${rec.audience === "BOTH" ? "selected" : ""}>All Farmers</option>
        </select>
      </div>
      <input name="youtubeUrl" type="url" required value="${escapeHtml(rec.youtubeUrl || "")}" placeholder="YouTube URL (https://www.youtube.com/watch?v=...) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <textarea name="description" rows="2" maxlength="1000" placeholder="Video description" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.description || "")}</textarea>
      <input name="sourceName" type="text" maxlength="160" value="${escapeHtml(rec.sourceName || "")}" placeholder="Channel / Organization Name" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately to Women Video Library
      </label>
    `;
  } else if (catMeta.key === "women_stories") {
    fieldsHtml = `
      <input name="title" type="text" required minlength="4" maxlength="120" value="${escapeHtml(rec.title || "")}" placeholder="Success Story Title *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="authorName" type="text" required maxlength="80" value="${escapeHtml(rec.authorName || state.user?.displayName || "")}" placeholder="Farmer / Author Name *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="location" type="text" required maxlength="100" value="${escapeHtml(rec.location || rec.district || "")}" placeholder="Village / District / State *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <textarea name="body" rows="4" required minlength="20" maxlength="2000" placeholder="Write the inspiring farming or SHG success story *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.body || "")}</textarea>
    `;
  } else if (catMeta.key === "skill_programs" || catMeta.key === "agri_entrepreneurship_resources") {
    const isEntrep = catMeta.key === "agri_entrepreneurship_resources";
    const resolvedPdf = studio.uploadedFileUrl || rec.pdfUrl || "";
    const firstLesson = Array.isArray(rec.lessons) && rec.lessons[0] ? rec.lessons[0] : { title: "Module 1: Core Overview", summary: "" };
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="160" value="${escapeHtml(rec.title || "")}" placeholder="${isEntrep ? "Agribusiness / Startup Course Title *" : "Skill Training Program Title *"}" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${isEntrep ? `
          <input name="category" type="hidden" value="ENTREPRENEURSHIP_BUSINESS" />
          <div class="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950">Category: Entrepreneurship &amp; Business</div>
        ` : `
          <select name="category" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${[
              "AGRI_SKILL_DEV", "DIGITAL_AGRI_TECH", "ENTREPRENEURSHIP_BUSINESS", "NURSERY_HORTICULTURE",
              "ORGANIC_NATURAL_FARMING", "DAIRY_LIVESTOCK", "POULTRY_FISHERIES", "FOOD_PROCESSING_VALUE",
              "COMPUTER_DIGITAL", "FINANCIAL_LITERACY", "GOVT_TRAINING_PROGRAMS", "JOB_PREPARATION"
            ].map((c) => `<option value="${c}" ${(rec.category || "AGRI_SKILL_DEV") === c ? "selected" : ""}>${c.replace(/_/g, " ")}</option>`).join("")}
          </select>
        `}
        <input name="provider" type="text" required maxlength="140" value="${escapeHtml(rec.provider || "")}" placeholder="Provider / Institute (e.g., MANAGE / RSETI / KVK) *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="duration" type="text" maxlength="100" value="${escapeHtml(rec.duration || "")}" placeholder="Duration (e.g., 4 Weeks / Self-paced)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="verifiedFees" type="text" maxlength="160" value="${escapeHtml(rec.verifiedFees || "Free / Govt Subsidized")}" placeholder="Fee Details" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <textarea name="description" rows="3" required minlength="5" maxlength="1200" placeholder="Course / resource description *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.description || "")}</textarea>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="lessonTitle" type="text" required maxlength="140" value="${escapeHtml(firstLesson.title || "Module 1: Overview")}" placeholder="First Lesson / Module Title *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="youtubeUrl" type="url" value="${escapeHtml(rec.youtubeUrl || "")}" placeholder="YouTube Video Link (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      ${renderFileUploadBlock(studio, canUploadFiles, rec.pdfUrl)}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="pdfUrl" type="url" value="${escapeHtml(resolvedPdf)}" placeholder="PDF Training Manual URL (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="officialSourceUrl" type="url" value="${escapeHtml(rec.officialSourceUrl || "")}" placeholder="Official Course Portal URL (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately
      </label>
    `;
  } else if (catMeta.key === "skill_career_resources") {
    const resolvedPdf = studio.uploadedFileUrl || rec.pdfUrl || "";
    fieldsHtml = `
      <input name="title" type="text" required minlength="2" maxlength="160" value="${escapeHtml(rec.title || "")}" placeholder="Career / Exam Prep Resource Title *" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm" />
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select name="recordKind" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${[["CAREER_OPPORTUNITY", "Career Opportunity"], ["EXAM_PREP", "Exam Prep Guide"], ["TRAINING_NOTICE", "Training Notice"]].map(([v, l]) =>
            `<option value="${v}" ${(rec.recordKind || "EXAM_PREP") === v ? "selected" : ""}>${l}</option>`
          ).join("")}
        </select>
        <select name="prepCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
          ${["AGRI_GOVT_JOBS", "BANKING_AFO_NABARD", "ICAR_ENTRANCE_JRF", "RURAL_ENTERPRISE", "INTERNSHIP_SCHOLARSHIP"].map((v) =>
            `<option value="${v}" ${(rec.prepCategory || "AGRI_GOVT_JOBS") === v ? "selected" : ""}>${v.replace(/_/g, " ")}</option>`
          ).join("")}
        </select>
        <input name="organization" type="text" required maxlength="140" value="${escapeHtml(rec.organization || "")}" placeholder="Organization *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <textarea name="summary" rows="3" required minlength="5" maxlength="1000" placeholder="Resource summary & guidance *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs">${escapeHtml(rec.summary || "")}</textarea>
      ${renderFileUploadBlock(studio, canUploadFiles, rec.pdfUrl)}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input name="officialSourceUrl" type="url" value="${escapeHtml(rec.officialSourceUrl || "")}" placeholder="Official Website URL (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <input name="pdfUrl" type="url" value="${escapeHtml(resolvedPdf)}" placeholder="PDF Guide URL (optional)" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
      </div>
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#14532D]">
        <input name="published" type="checkbox" ${rec.published !== false ? "checked" : ""} class="accent-[#14532D]" />
        Publish immediately to Skill Zone Career Prep
      </label>
    `;
  }

  return `
    <form id="cmStudioUploadForm" data-category-key="${escapeHtml(catMeta.key)}" class="gv-card p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2ECE5] pb-2.5">
        <div>
          <div class="text-[11px] font-extrabold text-[#15803D]">${escapeHtml(catMeta.zoneName)}</div>
          <h3 class="text-base font-extrabold text-[#14532D]">
            ${isEdit ? `Edit Item — ${escapeHtml(catMeta.label)}` : `Upload New — ${escapeHtml(catMeta.label)}`}
          </h3>
        </div>
        ${isEdit ? `
          <button type="button" data-cm-studio-cancel-edit="1" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold">
            Cancel Edit
          </button>
        ` : ""}
      </div>
      ${reviewNotice}
      ${fieldsHtml}
      <button type="submit" class="w-full min-h-[46px] py-3 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold shadow-sm transition-colors">
        ${isEdit ? "💾 Save Changes" : `⬆️ Submit to ${escapeHtml(catMeta.shortLabel)}`}
      </button>
    </form>
  `;
}

export function renderContentManagerStudioView(state) {
  if (!state.user) {
    return `
      <div class="max-w-lg mx-auto gv-card p-6 sm:p-8 text-center space-y-4 animate-fade-up">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-[#14532D] flex items-center justify-center text-2xl" aria-hidden="true">📤</div>
        <h2 class="font-display text-2xl font-bold text-[#14532D]">Content Manager Upload Studio</h2>
        <p class="text-sm text-[#496052]">
          Sign in with your Google (Gmail) account authorized by the Super Admin to upload and manage assigned educational or agricultural content.
        </p>
        <button type="button" data-action="open-auth" class="w-full min-h-[46px] py-3 rounded-2xl bg-[#14532D] text-white text-sm font-extrabold">
          Sign In with Google
        </button>
      </div>
    `;
  }

  if (!hasActiveContentManagerAccess(state)) {
    const cm = state.contentManagerProfile;
    const statusMeta = cm ? getStatusBadgeMeta(cm.status) : null;
    return `
      <div class="max-w-lg mx-auto gv-card p-6 sm:p-8 text-center space-y-4 animate-fade-up">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center text-2xl" aria-hidden="true">🔒</div>
        <h2 class="font-display text-2xl font-bold text-[#14532D]">Content Upload Access Not Authorized</h2>
        <p class="text-sm text-[#496052] leading-relaxed">
          Signed in as <strong>${escapeHtml(state.user.email || state.user.uid)}</strong>.
          ${cm && cm.status !== CONTENT_MANAGER_STATUSES.ACTIVE
            ? `Your Content Manager status is currently <strong>${escapeHtml(statusMeta.label)}</strong>.`
            : "This Gmail account has not been granted Content Manager upload permissions by the Super Admin."}
        </p>
        <div class="rounded-2xl bg-[#F7F9F5] border border-[#CDE0D3] p-3 text-xs text-[#496052]">
          Only Gmail accounts explicitly authorized inside the Super Admin Dashboard can access upload tools. All permissions are verified server-side by Firebase Security Rules.
        </div>
        <button type="button" data-nav="home" class="px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
          ← Return to Home Dashboard
        </button>
      </div>
    `;
  }

  const allowedCategories = getAllowedCategoriesForState(state);
  const studio = state.contentStudio || createInitialContentStudioState();
  const activeKey = allowedCategories.some((c) => c.key === studio.activeCategoryKey)
    ? studio.activeCategoryKey
    : (allowedCategories[0]?.key || "");
  const activeCat = getCategoryMeta(activeKey);
  const ownItems = activeCat ? getOwnRecordsForCategory(state, activeCat.key) : [];
  const canEditOwn = activeCat ? canManageContentCategory(state, activeCat.key, "canEditOwn") : false;
  const canDeleteOwn = activeCat ? canManageContentCategory(state, activeCat.key, "canDeleteOwn") : false;

  const groupedZones = CONTENT_ZONE_GROUPS
    .map((z) => ({
      ...z,
      categories: allowedCategories.filter((c) => c.zoneId === z.zoneId)
    }))
    .filter((z) => z.categories.length > 0);

  const actions = state.isSuperAdmin
    ? { canCreate: true, canEditOwn: true, canDeleteOwn: true, canUploadFiles: true }
    : (state.contentManagerProfile?.actions || {});

  return `
    <div class="space-y-5 animate-fade-up" data-view="content-studio">
      <!-- HEADER BANNER -->
      <div class="gv-card p-5 bg-gradient-to-r from-[#0C3B20] via-[#14532D] to-[#15803D] text-white space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold uppercase tracking-wider">
              ${state.isSuperAdmin ? "🛡️ Super Admin Full Access" : "✅ Authorized Content Manager"}
            </div>
            <h2 class="font-display text-xl sm:text-2xl font-bold">Content Upload Studio</h2>
            <p class="text-xs text-emerald-100/90">
              Verified Gmail: <strong>${escapeHtml(state.user.email || "")}</strong> • Permitted Categories: <strong>${allowedCategories.length}</strong>
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${state.isSuperAdmin ? `
              <button type="button" data-nav="admin" data-open-admin-sub="content-permissions" class="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
                Manage Permissions →
              </button>
            ` : ""}
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5 text-[10px] font-extrabold">
          <span class="px-2.5 py-1 rounded-full ${actions.canCreate ? "bg-emerald-400/25 text-emerald-100 border border-emerald-300/40" : "bg-black/20 text-white/50 line-through"}">Upload / Create</span>
          <span class="px-2.5 py-1 rounded-full ${actions.canEditOwn ? "bg-emerald-400/25 text-emerald-100 border border-emerald-300/40" : "bg-black/20 text-white/50 line-through"}">Edit Own Items</span>
          <span class="px-2.5 py-1 rounded-full ${actions.canDeleteOwn ? "bg-emerald-400/25 text-emerald-100 border border-emerald-300/40" : "bg-black/20 text-white/50 line-through"}">Delete Own Items</span>
          <span class="px-2.5 py-1 rounded-full ${actions.canUploadFiles ? "bg-emerald-400/25 text-emerald-100 border border-emerald-300/40" : "bg-black/20 text-white/50 line-through"}">PDF / File Upload</span>
        </div>
      </div>

      <!-- ALLOWED CATEGORY SELECTOR (ONLY PERMITTED CATEGORIES ARE RENDERED) -->
      <div class="gv-card p-4 space-y-3">
        <div class="text-xs font-extrabold text-[#14532D] uppercase tracking-wider">Your Permitted Upload Categories</div>
        <div class="space-y-2.5">
          ${groupedZones.map((zone) => `
            <div class="space-y-1.5">
              <div class="text-[11px] font-extrabold text-[#496052]">${zone.icon} ${escapeHtml(zone.zoneLabel)}</div>
              <div class="flex flex-wrap gap-1.5">
                ${zone.categories.map((cat) => `
                  <button
                    type="button"
                    data-cm-studio-cat="${escapeHtml(cat.key)}"
                    class="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                      activeKey === cat.key
                        ? "bg-[#14532D] text-white shadow-xs"
                        : "bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] border border-[#CDE0D3]"
                    }"
                  >
                    ${escapeHtml(cat.shortLabel)}
                  </button>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- UPLOAD FORM + OWN ITEMS LIST -->
      ${activeCat ? `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7">
            ${renderCategoryForm(state, activeCat)}
          </div>

          <div class="lg:col-span-5 space-y-3">
            <div class="gv-card p-4 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-extrabold text-[#14532D]">
                  ${state.isSuperAdmin ? `Recent Items (${ownItems.length})` : `My Uploaded Items (${ownItems.length})`}
                </h3>
                <span class="text-[10px] font-bold text-[#496052]">${escapeHtml(activeCat.shortLabel)}</span>
              </div>
              ${ownItems.length === 0 ? `
                <p class="text-xs text-[#496052] py-4 text-center">No items uploaded in this category yet. Use the form to add your first entry.</p>
              ` : `
                <div class="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                  ${ownItems.slice(0, 40).map((item) => {
                    const label = item.title || item.subject || item.cropName || "Untitled";
                    const statusBadge = item.reviewStatus
                      ? item.reviewStatus
                      : (item.moderationStatus
                        ? item.moderationStatus
                        : (item.published === false || item.active === false ? "DRAFT / INACTIVE" : "PUBLISHED"));
                    return `
                      <div class="rounded-2xl border border-[#CDE0D3] bg-[#F7FBF8] p-3 space-y-1.5">
                        <div class="flex items-start justify-between gap-2">
                          <div class="min-w-0">
                            <div class="text-xs font-extrabold text-[#14532D] break-words">${escapeHtml(label)}</div>
                            <div class="text-[10px] text-[#496052]">
                              ${escapeHtml(statusBadge)} • ${escapeHtml(formatDateShort(item.updatedAtMs || item.createdAtMs))}
                            </div>
                          </div>
                          <div class="flex gap-1.5 shrink-0">
                            ${canEditOwn ? `
                              <button
                                type="button"
                                data-cm-studio-edit="${escapeHtml(item.id)}"
                                data-cm-studio-cat-ref="${escapeHtml(activeCat.key)}"
                                class="px-2.5 py-1 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] text-[11px] font-extrabold hover:bg-[#ECFDF5]"
                              >Edit</button>
                            ` : ""}
                            ${canDeleteOwn ? `
                              <button
                                type="button"
                                data-cm-studio-delete="${escapeHtml(item.id)}"
                                data-cm-studio-cat-ref="${escapeHtml(activeCat.key)}"
                                data-cm-studio-title="${escapeHtml(label)}"
                                class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold hover:bg-rose-100"
                              >Delete</button>
                            ` : ""}
                          </div>
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>
              `}
            </div>
          </div>
        </div>
      ` : ""}
    </div>
  `;
}
