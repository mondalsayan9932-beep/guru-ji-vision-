// ============================================================================
// GURU JI VISION — ADMIN COMPETITIVE EXAMINATIONS CMS & EVALUATION PANEL
// ============================================================================
// Mounted inside Admin Control Studio → Skill Zone CMS → Competitive Exams.
// Enables authorized Admins to:
//   1. Create, edit, publish, unpublish, open/close, and delete exams
//   2. Add/edit/delete MCQ & Descriptive questions (answer keys stored privately)
//   3. View private student registrations & download CSV
//   4. Auto-grade MCQs, manually grade Descriptive answers with feedback, and
//      publish official practice results
// ============================================================================

import { escapeHtml } from "./calculators.js";
import {
  COMP_EXAM_CATEGORIES,
  COMP_EXAM_CATEGORY_MAP,
  buildManualWhatsAppShareUrl
} from "./competitive-exam-data.js";

export function renderAdminCompetitiveExamsSection(state) {
  const exams = Array.isArray(state.competitiveExams) ? state.competitiveExams : [];
  const allQuestions = Array.isArray(state.competitiveExamQuestions) ? state.competitiveExamQuestions : [];
  const allKeys = Array.isArray(state.competitiveExamAnswerKeys) ? state.competitiveExamAnswerKeys : [];
  const allRegs = Array.isArray(state.competitiveExamRegistrations) ? state.competitiveExamRegistrations : [];
  const allAttempts = Array.isArray(state.competitiveExamAttempts) ? state.competitiveExamAttempts : [];

  const cms = state.skillCms || {};
  const selectedExamId = cms.selectedCompExamId || (exams[0]?.id || "");
  const selectedExam = exams.find((e) => e.id === selectedExamId) || null;
  const subPanel = cms.compExamAdminPanel || "questions"; // questions | registrations | evaluate

  const examQuestions = selectedExam
    ? allQuestions.filter((q) => q.examId === selectedExam.id).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
    : [];
  const keyMap = new Map(allKeys.filter((k) => !selectedExam || k.examId === selectedExam.id).map((k) => [k.questionId || k.id, k]));
  const examRegs = selectedExam ? allRegs.filter((r) => r.examId === selectedExam.id) : [];
  const examAttempts = selectedExam ? allAttempts.filter((a) => a.examId === selectedExam.id) : [];

  return `
    <div data-admin-comp-exams="1" class="space-y-5">
      <!-- Top Row: Create/Edit Exam + Exam List -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form id="adminCompExamForm" class="lg:col-span-5 gv-card p-5 space-y-2.5 h-fit">
          <div class="flex items-center justify-between gap-2">
            <h4 id="aceFormTitle" class="text-base font-extrabold text-[#14532D]">Create Competitive Exam</h4>
            <button id="aceCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel Edit</button>
          </div>
          <input id="aceEditId" type="hidden" value="" />
          <input id="aceTitle" type="text" required minlength="3" maxlength="180" placeholder="Exam Title (e.g., IBPS AFO Practice Mock Test #1) *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="aceTitleBn" type="text" maxlength="220" placeholder="Bengali Title (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select id="aceCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
              ${COMP_EXAM_CATEGORIES.map((c) => `<option value="${c.key}">${escapeHtml(c.en)}</option>`).join("")}
            </select>
            <select id="aceStatus" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
              <option value="LIVE">LIVE (Open for Exam)</option>
              <option value="UPCOMING">UPCOMING</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>

          <textarea id="aceDescription" rows="2" required minlength="5" maxlength="1500" placeholder="Exam Description & Syllabus Scope *" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
          <textarea id="aceInstructions" rows="2" maxlength="2000" placeholder="Special Exam Instructions (optional)" class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label for="aceDuration" class="block text-[10px] font-bold text-[#496052] mb-0.5">Duration (min)</label>
              <input id="aceDuration" type="number" min="5" max="360" value="60" class="w-full px-2.5 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
            </div>
            <div>
              <label for="aceNegPenalty" class="block text-[10px] font-bold text-[#496052] mb-0.5">Neg. Mark / Wrong</label>
              <input id="aceNegPenalty" type="number" step="0.05" min="0" max="5" value="0.25" class="w-full px-2.5 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
            </div>
            <div>
              <label for="aceReleaseMode" class="block text-[10px] font-bold text-[#496052] mb-0.5">Result Release</label>
              <select id="aceReleaseMode" class="w-full px-2 py-2 rounded-xl border border-[#CDE0D3] bg-white text-[11px] font-bold">
                <option value="ADMIN_RELEASE">Admin Release</option>
                <option value="IMMEDIATE_AFTER_SUBMIT">Immediate (MCQ)</option>
              </select>
            </div>
          </div>

          <div class="flex flex-wrap gap-4 pt-1 text-xs font-bold text-[#14532D]">
            <label class="inline-flex items-center gap-1.5">
              <input id="aceNegEnabled" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
              Negative Marking
            </label>
            <label class="inline-flex items-center gap-1.5">
              <input id="acePublished" type="checkbox" checked class="w-4 h-4 accent-[#14532D]" />
              Publish Exam Live
            </label>
          </div>
          <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
            Save Competitive Exam
          </button>
        </form>

        <div class="lg:col-span-7 gv-card p-5 space-y-3">
          <h4 class="text-base font-extrabold text-[#14532D]">Managed Competitive Exams (${exams.length})</h4>
          ${exams.length === 0 ? `
            <p class="text-xs text-[#64748B]">No competitive exams created yet. Create an exam on the left, then add MCQ &amp; Descriptive questions below.</p>
          ` : `
            <div class="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              ${exams.map((ex) => {
                const cat = COMP_EXAM_CATEGORY_MAP[ex.examCategory] || COMP_EXAM_CATEGORIES[0];
                const qCount = allQuestions.filter((q) => q.examId === ex.id).length;
                const rCount = allRegs.filter((r) => r.examId === ex.id).length;
                const aCount = allAttempts.filter((a) => a.examId === ex.id).length;
                const isSel = selectedExam && selectedExam.id === ex.id;
                return `
                  <div class="p-3.5 rounded-2xl border-2 ${isSel ? "border-[#14532D] bg-[#ECFDF5]/60" : "border-[#E2ECE5] bg-[#F8FBF8]"} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="min-w-0 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${ex.published ? "bg-[#DCFCE7] text-[#14532D]" : "bg-amber-200 text-amber-950"}">${ex.published ? "Published" : "Draft"}</span>
                        <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(cat.cls)}">${escapeHtml(cat.en)}</span>
                        <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[10px] font-bold">${escapeHtml(ex.status)}</span>
                        <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-900 text-[10px] font-bold">${qCount} Qs • ${rCount} Regs • ${aCount} Attempts</span>
                      </div>
                      <div class="text-sm font-extrabold text-[#132219]">${escapeHtml(ex.title || "")}</div>
                      <div class="text-[11px] text-[#475569]">${ex.durationMinutes} min • Neg: ${ex.negativeMarkingEnabled ? `-${ex.negativeMarkPerWrong}` : "Off"} • Keys Released: ${ex.resultsReleased ? "Yes" : "No"}</div>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button type="button" data-ce-admin-select="${escapeHtml(ex.id)}" class="px-2.5 py-1.5 rounded-lg ${isSel ? "bg-[#14532D] text-white" : "bg-white border border-[#CDE0D3] text-[#14532D]"} text-[11px] font-extrabold">
                        ${isSel ? "Selected ✓" : "Manage Qs & Grading"}
                      </button>
                      <button type="button" data-ce-admin-toggle-release="${escapeHtml(ex.id)}" data-next-rel="${ex.resultsReleased ? "0" : "1"}" class="px-2.5 py-1.5 rounded-lg ${ex.resultsReleased ? "bg-emerald-100 text-emerald-900" : "bg-sky-100 text-sky-900"} text-[11px] font-extrabold">
                        ${ex.resultsReleased ? "Lock Keys" : "Release Keys"}
                      </button>
                      <button type="button" data-ce-admin-edit="${escapeHtml(ex.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-extrabold">Edit</button>
                      <button type="button" data-ce-admin-del="${escapeHtml(ex.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-extrabold">Delete</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </div>

      <!-- Selected Exam Sub-Workspace: Questions | Registrations | Evaluation -->
      ${selectedExam ? `
        <div class="gv-card p-5 space-y-4 border-2 border-[#14532D]/30">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2ECE5] pb-3">
            <div>
              <span class="text-[10px] font-extrabold uppercase text-emerald-800">Active Exam Management</span>
              <h4 class="text-base font-extrabold text-[#14532D]">${escapeHtml(selectedExam.title || "")}</h4>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" data-ce-admin-panel="questions" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${subPanel === "questions" ? "bg-[#14532D] text-white" : "bg-[#EDF4EE] text-[#14532D]"}">
                Questions &amp; Keys (${examQuestions.length})
              </button>
              <button type="button" data-ce-admin-panel="registrations" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${subPanel === "registrations" ? "bg-[#14532D] text-white" : "bg-[#EDF4EE] text-[#14532D]"}">
                Registrations (${examRegs.length})
              </button>
              <button type="button" data-ce-admin-panel="evaluate" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${subPanel === "evaluate" ? "bg-[#14532D] text-white" : "bg-[#EDF4EE] text-[#14532D]"}">
                Grade &amp; Publish Results (${examAttempts.length})
              </button>
            </div>
          </div>

          ${subPanel === "questions" ? renderAdminExamQuestionsPanel(selectedExam, examQuestions, keyMap) : ""}
          ${subPanel === "registrations" ? renderAdminExamRegistrationsPanel(selectedExam, examRegs, examAttempts) : ""}
          ${subPanel === "evaluate" ? renderAdminExamEvaluationPanel(selectedExam, examQuestions, examRegs, examAttempts) : ""}
        </div>
      ` : ""}
    </div>
  `;
}

function renderAdminExamQuestionsPanel(exam, questions, keyMap) {
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form id="adminCompQuestionForm" class="lg:col-span-5 space-y-2.5 p-4 rounded-2xl bg-[#F8FBF8] border border-[#E2ECE5] h-fit">
        <div class="flex items-center justify-between gap-2">
          <h5 id="acqFormTitle" class="text-sm font-extrabold text-[#14532D]">Add Exam Question</h5>
          <button id="acqCancelEdit" type="button" class="hidden text-xs font-bold text-rose-600">Cancel</button>
        </div>
        <input id="acqExamId" type="hidden" value="${escapeHtml(exam.id)}" />
        <input id="acqEditId" type="hidden" value="" />
        <div class="grid grid-cols-3 gap-2">
          <select id="acqType" class="px-2.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="MCQ">MCQ</option>
            <option value="DESCRIPTIVE">Descriptive</option>
          </select>
          <input id="acqMarks" type="number" step="0.5" min="0.5" max="100" value="1" placeholder="Marks" class="px-2.5 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
          <input id="acqOrder" type="number" min="1" max="500" value="${questions.length + 1}" placeholder="Order #" class="px-2.5 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
        </div>
        <input id="acqSubject" type="text" required value="Agronomy" maxlength="100" placeholder="Subject / Topic (e.g., Soil Science)" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
        <textarea id="acqText" rows="2" required minlength="5" maxlength="1200" placeholder="Question Text (English) *" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
        <textarea id="acqTextBn" rows="2" maxlength="1400" placeholder="Bengali Question Text (optional)" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>

        <div id="acqMcqFields" class="space-y-2">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input id="acqOpt0" type="text" maxlength="240" placeholder="Option A *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
            <input id="acqOpt1" type="text" maxlength="240" placeholder="Option B *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
            <input id="acqOpt2" type="text" maxlength="240" placeholder="Option C *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
            <input id="acqOpt3" type="text" maxlength="240" placeholder="Option D *" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
          </div>
          <select id="acqCorrectIndex" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="0">Correct Option: A</option>
            <option value="1">Correct Option: B</option>
            <option value="2">Correct Option: C</option>
            <option value="3">Correct Option: D</option>
          </select>
          <textarea id="acqExplanation" rows="2" maxlength="1200" placeholder="Answer Explanation (kept private until released)" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white"></textarea>
        </div>

        <div id="acqDescFields" class="hidden space-y-2">
          <input id="acqWordLimit" type="number" min="50" max="3000" value="250" placeholder="Suggested Word Limit" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
          <textarea id="acqModelAnswer" rows="3" maxlength="2000" placeholder="Model Answer / Examiner Rubric (private until released)" class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white"></textarea>
        </div>

        <button type="submit" class="w-full min-h-[42px] py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
          Save Question &amp; Private Key
        </button>
      </form>

      <div class="lg:col-span-7 space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
        ${questions.length === 0 ? `
          <p class="text-xs text-[#64748B]">No questions added for this exam yet.</p>
        ` : questions.map((q) => {
          const key = keyMap.get(q.id);
          return `
            <div class="p-3.5 rounded-2xl border border-[#E2ECE5] bg-white space-y-1.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold">#${q.orderIndex || 1}</span>
                  <span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-900 text-[10px] font-extrabold">${escapeHtml(q.questionType)}</span>
                  <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-bold">${escapeHtml(q.subject || "")} • ${q.marks}m</span>
                </div>
                <div class="flex gap-1">
                  <button type="button" data-ce-admin-edit-q="${escapeHtml(q.id)}" class="px-2 py-1 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[10px] font-extrabold">Edit</button>
                  <button type="button" data-ce-admin-del-q="${escapeHtml(q.id)}" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-extrabold">Delete</button>
                </div>
              </div>
              <div class="font-bold text-[#132219]">${escapeHtml(q.questionText)}</div>
              ${q.questionType === "MCQ" && key ? `
                <div class="text-[11px] text-emerald-900 font-bold">
                  Private Answer Key: Option ${String.fromCharCode(65 + Number(key.correctIndex || 0))} — ${escapeHtml(q.options?.[key.correctIndex] || "")}
                </div>
              ` : ""}
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderAdminExamRegistrationsPanel(exam, regs, attempts) {
  const attMap = new Map(attempts.map((a) => [a.userId, a]));
  return `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs text-[#496052]">Private student registrations (visible ONLY to authorized Admins).</p>
        <button type="button" data-ce-admin-export-csv="${escapeHtml(exam.id)}" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
          📥 Export Registrations &amp; Scores CSV
        </button>
      </div>
      ${regs.length === 0 ? `
        <p class="text-xs text-[#64748B]">No students have registered for this exam yet.</p>
      ` : `
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#CDE0D3] text-[#14532D]">
                <th class="py-2 pr-3">Candidate</th>
                <th class="py-2 pr-3">WhatsApp</th>
                <th class="py-2 pr-3">Email / Institution</th>
                <th class="py-2">Status &amp; Score</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E2ECE5]">
              ${regs.map((r) => {
                const att = attMap.get(r.userId);
                return `
                  <tr>
                    <td class="py-2.5 pr-3 font-extrabold text-[#132219]">${escapeHtml(r.studentName || "")}</td>
                    <td class="py-2.5 pr-3 font-mono">${escapeHtml(r.whatsappNumber || "")}</td>
                    <td class="py-2.5 pr-3 text-[#475569]">${escapeHtml([r.email, r.institution].filter(Boolean).join(" • ") || "—")}</td>
                    <td class="py-2.5 font-bold">${att ? `${escapeHtml(att.status)} (${att.totalObtainedMarks ?? 0}/${att.totalMarks ?? 0})` : "Registered"}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function renderAdminExamEvaluationPanel(exam, questions, regs, attempts) {
  const regMap = new Map(regs.map((r) => [r.userId, r]));
  const descQs = questions.filter((q) => q.questionType === "DESCRIPTIVE");

  if (attempts.length === 0) {
    return `<p class="text-xs text-[#64748B]">No exam attempts submitted yet.</p>`;
  }

  return `
    <div class="space-y-4">
      ${attempts.map((att) => {
        const reg = regMap.get(att.userId);
        const waShareUrl = buildManualWhatsAppShareUrl(exam, att, reg);
        return `
          <form data-ce-eval-form="${escapeHtml(att.id)}" data-exam-id="${escapeHtml(exam.id)}" class="p-4 rounded-2xl border border-[#CDE0D3] bg-[#F8FBF8] space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-sm font-extrabold text-[#14532D]">${escapeHtml(reg?.studentName || att.studentName || "Candidate")}</div>
                <div class="text-[11px] text-[#475569]">
                  Status: <strong>${escapeHtml(att.status)}</strong> • Eval: <strong>${escapeHtml(att.evaluationStatus)}</strong>
                  • Published: <strong>${att.resultPublished ? "YES" : "NO"}</strong>
                  ${reg?.whatsappNumber ? ` • WA: ${escapeHtml(reg.whatsappNumber)}` : ""}
                </div>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <span class="px-2.5 py-1 rounded-lg bg-white border border-[#CDE0D3] text-[11px] font-extrabold text-[#14532D]">
                  Total: ${att.totalObtainedMarks ?? 0} / ${att.totalMarks ?? 0} (${att.percentage ?? 0}%)
                </span>
                <a href="${escapeHtml(waShareUrl)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold">
                  WhatsApp Summary ↗
                </a>
              </div>
            </div>

            ${descQs.length > 0 ? `
              <div class="space-y-2">
                <div class="text-xs font-extrabold text-[#14532D]">Descriptive Answers Grading</div>
                ${descQs.map((q, i) => `
                  <div class="p-3 rounded-xl bg-white border border-[#E2ECE5] space-y-1.5 text-xs">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-[#14532D]">Desc Q${i + 1}: ${escapeHtml(q.questionText)}</span>
                      <label class="inline-flex items-center gap-1 shrink-0 font-extrabold">
                        Marks (/${q.marks}):
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="${q.marks}"
                          data-desc-score-q="${escapeHtml(q.id)}"
                          value="${att.descriptiveScores?.[q.id] ?? 0}"
                          class="w-20 px-2 py-1 rounded-lg border border-[#CDE0D3] text-xs font-bold"
                        />
                      </label>
                    </div>
                    <p class="p-2 rounded-lg bg-[#F8FBF8] text-[11px] text-[#334155] whitespace-pre-line">
                      ${escapeHtml(att.descriptiveAnswers?.[q.id] || "(No descriptive answer written)")}
                    </p>
                  </div>
                `).join("")}
              </div>
            ` : ""}

            <textarea
              name="examinerFeedback"
              rows="2"
              maxlength="1500"
              placeholder="Examiner Feedback for Student (optional)"
              class="w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs"
            >${escapeHtml(att.examinerFeedback || "")}</textarea>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <label class="inline-flex items-center gap-2 text-xs font-extrabold text-[#14532D]">
                <input type="checkbox" name="publishResult" ${att.resultPublished ? "checked" : ""} class="w-4 h-4 accent-[#14532D]" />
                Publish Result to Student
              </label>
              <button type="submit" class="min-h-[40px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
                Auto-Grade MCQs + Save Evaluation
              </button>
            </div>
          </form>
        `;
      }).join("")}
    </div>
  `;
}
