// ============================================================================
// GURU JI VISION — COMPETITIVE EXAMINATIONS CONTROLLER (STUDENT + ADMIN)
// ============================================================================
// Handles:
//   - Student registration with validated WhatsApp number
//   - Timed exam session (countdown timer, question palette, auto-save, single submit)
//   - Released answer key fetch, performance report download (.txt)
//   - Admin exam CRUD, question + private answer key CRUD, descriptive grading,
//     MCQ auto-grading, result publishing, and CSV export
// ============================================================================

import {
  buildRegistrationsCsv,
  buildResultReportText,
  computeCombinedScore,
  computeMcqGrading,
  formatDurationSeconds,
  validateWhatsAppNumber
} from "./competitive-exam-data.js";

export function createInitialCompExamState() {
  return {
    categoryFilter: "ALL",
    activeExamId: "",
    stage: "list", // list | detail | register | instructions | running | result
    currentIndex: 0,
    mcqAnswers: {},
    descriptiveAnswers: {},
    remainingSec: 0,
    startedAtMs: 0,
    lastSavedLabel: "",
    releasedKeysByExam: {}
  };
}

function downloadTextFile(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function bindCompetitiveExamEvents({
  state,
  firebaseService,
  renderActiveView,
  showToast,
  withBusySubmit,
  openAuthModal
}) {
  let timerHandle = null;

  const stopTimer = () => {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  };

  const getExamById = (examId) =>
    (Array.isArray(state.competitiveExams) ? state.competitiveExams : []).find((e) => e.id === examId) || null;

  const getExamQuestions = (examId) =>
    (Array.isArray(state.competitiveExamQuestions) ? state.competitiveExamQuestions : [])
      .filter((q) => q && q.examId === examId && q.published !== false)
      .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  const getUserReg = (examId) =>
    (Array.isArray(state.competitiveExamRegistrations) ? state.competitiveExamRegistrations : [])
      .find((r) => r.examId === examId && r.userId === state.user?.uid) || null;

  const ensureReleasedKeys = async (exam) => {
    if (!exam?.id || !state.user) return [];
    if (!exam.resultsReleased && !state.isAdmin) return [];
    if (state.compExam.releasedKeysByExam[exam.id]?.length) {
      return state.compExam.releasedKeysByExam[exam.id];
    }
    try {
      const keys = await firebaseService.fetchReleasedAnswerKeysForExam(exam.id);
      state.compExam.releasedKeysByExam[exam.id] = keys;
      return keys;
    } catch (_) {
      return [];
    }
  };

  const persistAttempt = async (exam, status = "IN_PROGRESS") => {
    if (!state.user?.uid || !exam) return;
    const qs = getExamQuestions(exam.id);
    const mcqQs = qs.filter((q) => q.questionType === "MCQ");
    const descQs = qs.filter((q) => q.questionType === "DESCRIPTIVE");
    const reg = getUserReg(exam.id);

    const mcqTotalMarks = mcqQs.reduce((s, q) => s + (Number(q.marks) || 1), 0);
    const descriptiveTotalMarks = descQs.reduce((s, q) => s + (Number(q.marks) || 10), 0);
    const elapsedSec = state.compExam.startedAtMs
      ? Math.max(0, Math.floor((Date.now() - state.compExam.startedAtMs) / 1000))
      : 0;

    let grading = {
      mcqTotalMarks,
      mcqObtainedMarks: 0,
      mcqCorrect: 0,
      mcqIncorrect: 0,
      mcqUnanswered: mcqQs.length
    };
    let evaluationStatus = "PENDING";
    let resultPublished = false;

    if (status === "SUBMITTED" && exam.resultReleaseMode === "IMMEDIATE_AFTER_SUBMIT" && descriptiveTotalMarks === 0) {
      const keys = await ensureReleasedKeys(exam);
      if (keys.length) {
        const keyMap = new Map(keys.map((k) => [k.questionId || k.id, k]));
        grading = computeMcqGrading({
          exam,
          mcqQuestions: mcqQs,
          answerKeyMap: keyMap,
          mcqAnswers: state.compExam.mcqAnswers
        });
        evaluationStatus = "AUTO_GRADED";
        resultPublished = true;
      }
    }

    const combined = computeCombinedScore({
      mcqTotalMarks: grading.mcqTotalMarks,
      mcqObtainedMarks: grading.mcqObtainedMarks,
      descriptiveTotalMarks,
      descriptiveObtainedMarks: 0
    });

    await firebaseService.saveCompetitiveExamAttempt(state.user.uid, {
      examId: exam.id,
      studentName: reg?.studentName || state.userProfile?.displayName || state.user.displayName || "Student",
      examCategory: exam.examCategory || "IBPS_AFO",
      status,
      mcqAnswers: state.compExam.mcqAnswers,
      descriptiveAnswers: state.compExam.descriptiveAnswers,
      timeTakenSec: elapsedSec,
      mcqTotalMarks: grading.mcqTotalMarks,
      mcqObtainedMarks: grading.mcqObtainedMarks,
      mcqCorrect: grading.mcqCorrect,
      mcqIncorrect: grading.mcqIncorrect,
      mcqUnanswered: grading.mcqUnanswered,
      descriptiveTotalMarks,
      totalMarks: combined.totalMarks,
      totalObtainedMarks: combined.totalObtainedMarks,
      percentage: combined.percentage,
      evaluationStatus,
      resultPublished
    });

    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    state.compExam.lastSavedLabel = `Saved ${nowStr}`;
  };

  const startTimer = (exam) => {
    stopTimer();
    timerHandle = setInterval(async () => {
      if (state.compExam.stage !== "running" || state.compExam.activeExamId !== exam.id) {
        stopTimer();
        return;
      }
      state.compExam.remainingSec = Math.max(0, (state.compExam.remainingSec || 0) - 1);
      const badge = document.getElementById("compExamTimerBadge");
      if (badge) {
        badge.textContent = `⏱ ${formatDurationSeconds(state.compExam.remainingSec)}`;
      }
      if (state.compExam.remainingSec <= 0) {
        stopTimer();
        try {
          await persistAttempt(exam, "SUBMITTED");
          state.compExam.stage = "result";
          await ensureReleasedKeys(exam);
          showToast("Time expired — your examination has been automatically submitted.", false);
          renderActiveView();
        } catch (err) {
          showToast(err?.message || "Auto-submit failed. Please tap Submit.", true);
        }
      }
    }, 1000);
  };

  // Delegated click handler
  document.addEventListener("click", async (e) => {
    const target = e.target.closest("button");
    if (!target) return;

    // --- STUDENT ACTIONS ---
    if (target.dataset.ceCat) {
      state.compExam.categoryFilter = target.dataset.ceCat;
      renderActiveView();
      return;
    }

    if (target.dataset.ceBackList) {
      stopTimer();
      state.compExam.activeExamId = "";
      state.compExam.stage = "list";
      renderActiveView();
      return;
    }

    if (target.dataset.ceOpenDetail) {
      stopTimer();
      state.compExam.activeExamId = target.dataset.ceOpenDetail;
      state.compExam.stage = "detail";
      renderActiveView();
      return;
    }

    if (target.dataset.ceGoRegister) {
      if (!state.user) {
        if (openAuthModal) openAuthModal();
        return;
      }
      state.compExam.activeExamId = target.dataset.ceGoRegister;
      state.compExam.stage = "register";
      renderActiveView();
      return;
    }

    if (target.dataset.ceGoInstructions) {
      state.compExam.activeExamId = target.dataset.ceGoInstructions;
      state.compExam.stage = "instructions";
      renderActiveView();
      return;
    }

    if (target.dataset.ceStartExam) {
      const exam = getExamById(target.dataset.ceStartExam);
      if (!exam || !state.user) return;
      const existingAttempt = (state.competitiveExamAttempts || [])
        .find((a) => a.examId === exam.id && a.userId === state.user.uid);
      if (existingAttempt?.status === "SUBMITTED") {
        state.compExam.activeExamId = exam.id;
        state.compExam.stage = "result";
        await ensureReleasedKeys(exam);
        renderActiveView();
        return;
      }
      const totalSec = (exam.durationMinutes || 60) * 60;
      state.compExam.activeExamId = exam.id;
      state.compExam.stage = "running";
      state.compExam.currentIndex = 0;
      state.compExam.mcqAnswers = existingAttempt?.mcqAnswers ? { ...existingAttempt.mcqAnswers } : {};
      state.compExam.descriptiveAnswers = existingAttempt?.descriptiveAnswers ? { ...existingAttempt.descriptiveAnswers } : {};
      const usedSec = existingAttempt?.timeTakenSec || 0;
      state.compExam.remainingSec = Math.max(60, totalSec - usedSec);
      state.compExam.startedAtMs = Date.now() - usedSec * 1000;
      try {
        await persistAttempt(exam, "IN_PROGRESS");
      } catch (_) {}
      startTimer(exam);
      renderActiveView();
      return;
    }

    if (target.dataset.cePickMcq) {
      const qId = target.dataset.cePickMcq;
      const optIdx = parseInt(target.dataset.optIdx, 10);
      if (!Number.isNaN(optIdx)) {
        state.compExam.mcqAnswers[qId] = optIdx;
        renderActiveView();
      }
      return;
    }

    if (target.dataset.ceClearMcq) {
      delete state.compExam.mcqAnswers[target.dataset.ceClearMcq];
      renderActiveView();
      return;
    }

    if (target.dataset.ceGotoIdx !== undefined) {
      const idx = parseInt(target.dataset.ceGotoIdx, 10);
      if (!Number.isNaN(idx)) {
        state.compExam.currentIndex = idx;
        renderActiveView();
      }
      return;
    }

    if (target.dataset.ceSaveDraft) {
      const exam = getExamById(state.compExam.activeExamId);
      if (!exam) return;
      try {
        await persistAttempt(exam, "IN_PROGRESS");
        showToast("Your exam progress has been saved.", false);
        renderActiveView();
      } catch (err) {
        showToast(err?.message || "Could not save draft.", true);
      }
      return;
    }

    if (target.dataset.ceSubmitExam) {
      const exam = getExamById(state.compExam.activeExamId);
      if (!exam) return;
      if (!confirm("Submit your final examination now? Once submitted, answers are permanently locked.")) return;
      stopTimer();
      try {
        await persistAttempt(exam, "SUBMITTED");
        state.compExam.stage = "result";
        await ensureReleasedKeys(exam);
        showToast("Examination submitted successfully!", false);
        renderActiveView();
      } catch (err) {
        showToast(err?.message || "Failed to submit examination.", true);
      }
      return;
    }

    if (target.dataset.ceOpenResult) {
      const exam = getExamById(target.dataset.ceOpenResult);
      if (!exam) return;
      state.compExam.activeExamId = exam.id;
      state.compExam.stage = "result";
      await ensureReleasedKeys(exam);
      renderActiveView();
      return;
    }

    if (target.dataset.ceDownloadReport) {
      const exam = getExamById(target.dataset.ceDownloadReport);
      if (!exam) return;
      const qs = getExamQuestions(exam.id);
      const reg = getUserReg(exam.id);
      const att = (state.competitiveExamAttempts || []).find((a) => a.examId === exam.id && a.userId === state.user?.uid);
      const keys = await ensureReleasedKeys(exam);
      const keyMap = new Map(keys.map((k) => [k.questionId || k.id, k]));
      const text = buildResultReportText(exam, att, reg, qs, keyMap);
      const safeName = String(exam.title || "exam").toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40);
      downloadTextFile(`guruji_vision_result_${safeName}.txt`, text);
      return;
    }

    // --- ADMIN ACTIONS ---
    if (target.dataset.ceAdminSelect) {
      state.skillCms.selectedCompExamId = target.dataset.ceAdminSelect;
      renderActiveView();
      return;
    }

    if (target.dataset.ceAdminPanel) {
      state.skillCms.compExamAdminPanel = target.dataset.ceAdminPanel;
      renderActiveView();
      return;
    }

    if (target.dataset.ceAdminToggleRelease) {
      if (!state.isAdmin) return;
      const examId = target.dataset.ceAdminToggleRelease;
      const nextRel = target.dataset.nextRel === "1";
      try {
        await firebaseService.setCompetitiveExamFlags(examId, { resultsReleased: nextRel });
        showToast(nextRel ? "Answer keys released for signed-in students." : "Answer keys locked (Admin-only).", false);
      } catch (err) {
        showToast(err?.message || "Could not update release status.", true);
      }
      return;
    }

    if (target.dataset.ceAdminEdit) {
      if (!state.isAdmin) return;
      const ex = getExamById(target.dataset.ceAdminEdit);
      if (!ex) return;
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
      setVal("aceEditId", ex.id);
      setVal("aceTitle", ex.title);
      setVal("aceTitleBn", ex.titleBn);
      setVal("aceCategory", ex.examCategory);
      setVal("aceStatus", ex.status);
      setVal("aceDescription", ex.description);
      setVal("aceInstructions", ex.instructions);
      setVal("aceDuration", ex.durationMinutes);
      setVal("aceNegPenalty", ex.negativeMarkPerWrong);
      setVal("aceReleaseMode", ex.resultReleaseMode);
      const negEl = document.getElementById("aceNegEnabled");
      if (negEl) negEl.checked = Boolean(ex.negativeMarkingEnabled);
      const pubEl = document.getElementById("acePublished");
      if (pubEl) pubEl.checked = ex.published !== false;
      const titleEl = document.getElementById("aceFormTitle");
      if (titleEl) titleEl.textContent = "Edit Competitive Exam";
      document.getElementById("aceCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminCompExamForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.id === "aceCancelEdit") {
      document.getElementById("adminCompExamForm")?.reset();
      const editEl = document.getElementById("aceEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("aceFormTitle");
      if (titleEl) titleEl.textContent = "Create Competitive Exam";
      target.classList.add("hidden");
      return;
    }

    if (target.dataset.ceAdminDel) {
      if (!state.isAdmin) return;
      if (!confirm("Delete this Competitive Examination permanently?")) return;
      try {
        await firebaseService.deleteCompetitiveExam(target.dataset.ceAdminDel);
        showToast("Competitive examination deleted.", false);
      } catch (err) {
        showToast(err?.message || "Could not delete exam.", true);
      }
      return;
    }

    if (target.dataset.ceAdminEditQ) {
      if (!state.isAdmin) return;
      const q = (state.competitiveExamQuestions || []).find((x) => x.id === target.dataset.ceAdminEditQ);
      if (!q) return;
      const key = (state.competitiveExamAnswerKeys || []).find((k) => (k.questionId || k.id) === q.id);
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
      setVal("acqEditId", q.id);
      setVal("acqType", q.questionType);
      setVal("acqMarks", q.marks);
      setVal("acqOrder", q.orderIndex);
      setVal("acqSubject", q.subject);
      setVal("acqText", q.questionText);
      setVal("acqTextBn", q.questionTextBn);
      setVal("acqOpt0", q.options?.[0] || "");
      setVal("acqOpt1", q.options?.[1] || "");
      setVal("acqOpt2", q.options?.[2] || "");
      setVal("acqOpt3", q.options?.[3] || "");
      setVal("acqCorrectIndex", key?.correctIndex ?? 0);
      setVal("acqExplanation", key?.explanation || "");
      setVal("acqWordLimit", q.wordLimit || 250);
      setVal("acqModelAnswer", key?.modelAnswer || "");
      document.getElementById("acqMcqFields")?.classList.toggle("hidden", q.questionType === "DESCRIPTIVE");
      document.getElementById("acqDescFields")?.classList.toggle("hidden", q.questionType !== "DESCRIPTIVE");
      const titleEl = document.getElementById("acqFormTitle");
      if (titleEl) titleEl.textContent = "Edit Exam Question";
      document.getElementById("acqCancelEdit")?.classList.remove("hidden");
      return;
    }

    if (target.id === "acqCancelEdit") {
      document.getElementById("adminCompQuestionForm")?.reset();
      const editEl = document.getElementById("acqEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("acqFormTitle");
      if (titleEl) titleEl.textContent = "Add Exam Question";
      document.getElementById("acqMcqFields")?.classList.remove("hidden");
      document.getElementById("acqDescFields")?.classList.add("hidden");
      target.classList.add("hidden");
      return;
    }

    if (target.dataset.ceAdminDelQ) {
      if (!state.isAdmin) return;
      if (!confirm("Delete this exam question and its private answer key?")) return;
      try {
        await firebaseService.deleteCompetitiveExamQuestion(target.dataset.ceAdminDelQ);
        showToast("Question deleted.", false);
      } catch (err) {
        showToast(err?.message || "Could not delete question.", true);
      }
      return;
    }

    if (target.dataset.ceAdminExportCsv) {
      if (!state.isAdmin) return;
      const exam = getExamById(target.dataset.ceAdminExportCsv);
      if (!exam) return;
      const regs = (state.competitiveExamRegistrations || []).filter((r) => r.examId === exam.id);
      const atts = (state.competitiveExamAttempts || []).filter((a) => a.examId === exam.id);
      const csv = buildRegistrationsCsv(exam, regs, atts);
      const safeName = String(exam.title || "exam").toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40);
      downloadTextFile(`guruji_vision_exam_${safeName}.csv`, csv, "text/csv;charset=utf-8");
    }
  });

  // Delegated input & change handlers
  document.addEventListener("input", (e) => {
    if (e.target?.dataset?.ceDescInput) {
      state.compExam.descriptiveAnswers[e.target.dataset.ceDescInput] = e.target.value;
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target?.id === "acqType") {
      const isDesc = e.target.value === "DESCRIPTIVE";
      document.getElementById("acqMcqFields")?.classList.toggle("hidden", isDesc);
      document.getElementById("acqDescFields")?.classList.toggle("hidden", !isDesc);
    }
  });

  // Delegated form submissions
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form) return;

    // 1. Student Registration Form
    if (form.id === "compExamRegisterForm") {
      e.preventDefault();
      if (!state.user) {
        if (openAuthModal) openAuthModal();
        return;
      }
      const examId = document.getElementById("cerExamId")?.value?.trim() || "";
      const exam = getExamById(examId);
      const waCheck = validateWhatsAppNumber(document.getElementById("cerWhatsapp")?.value || "");
      if (!waCheck.ok) {
        showToast(waCheck.error, true);
        return;
      }
      const run = async () => {
        await firebaseService.saveCompetitiveExamRegistration(state.user.uid, {
          examId,
          studentName: document.getElementById("cerStudentName")?.value?.trim() || "",
          whatsappNumber: waCheck.cleaned,
          email: document.getElementById("cerEmail")?.value?.trim() || "",
          institution: document.getElementById("cerInstitution")?.value?.trim() || "",
          examCategory: exam?.examCategory || "IBPS_AFO"
        });
        state.compExam.activeExamId = examId;
        state.compExam.stage = "instructions";
        showToast("Registration saved privately! Review instructions to begin.", false);
        renderActiveView();
      };
      try {
        if (withBusySubmit) await withBusySubmit(form, run);
        else await run();
      } catch (err) {
        showToast(err?.message || "Could not save registration.", true);
      }
      return;
    }

    // 2. Admin Create/Edit Competitive Exam
    if (form.id === "adminCompExamForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) {
        showToast("Admin permission required.", true);
        return;
      }
      const editId = document.getElementById("aceEditId")?.value?.trim() || "";
      const run = async () => {
        const savedId = await firebaseService.saveCompetitiveExam(state.user.uid, {
          title: document.getElementById("aceTitle")?.value?.trim() || "",
          titleBn: document.getElementById("aceTitleBn")?.value?.trim() || "",
          examCategory: document.getElementById("aceCategory")?.value || "IBPS_AFO",
          status: document.getElementById("aceStatus")?.value || "LIVE",
          description: document.getElementById("aceDescription")?.value?.trim() || "",
          instructions: document.getElementById("aceInstructions")?.value?.trim() || "",
          durationMinutes: parseInt(document.getElementById("aceDuration")?.value, 10) || 60,
          negativeMarkingEnabled: Boolean(document.getElementById("aceNegEnabled")?.checked),
          negativeMarkPerWrong: Number(document.getElementById("aceNegPenalty")?.value) || 0,
          resultReleaseMode: document.getElementById("aceReleaseMode")?.value || "ADMIN_RELEASE",
          published: Boolean(document.getElementById("acePublished")?.checked)
        }, editId);
        form.reset();
        const editEl = document.getElementById("aceEditId");
        if (editEl) editEl.value = "";
        const titleEl = document.getElementById("aceFormTitle");
        if (titleEl) titleEl.textContent = "Create Competitive Exam";
        document.getElementById("aceCancelEdit")?.classList.add("hidden");
        if (savedId) state.skillCms.selectedCompExamId = savedId;
        showToast(editId ? "Competitive exam updated." : "Competitive exam saved.", false);
      };
      try {
        if (withBusySubmit) await withBusySubmit(form, run);
        else await run();
      } catch (err) {
        showToast(err?.message || "Could not save competitive exam.", true);
      }
      return;
    }

    // 3. Admin Add/Edit Exam Question + Private Answer Key
    if (form.id === "adminCompQuestionForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) return;
      const editId = document.getElementById("acqEditId")?.value?.trim() || "";
      const qType = document.getElementById("acqType")?.value === "DESCRIPTIVE" ? "DESCRIPTIVE" : "MCQ";
      const run = async () => {
        await firebaseService.saveCompetitiveExamQuestion(state.user.uid, {
          examId: document.getElementById("acqExamId")?.value?.trim() || "",
          questionType: qType,
          marks: Number(document.getElementById("acqMarks")?.value) || 1,
          orderIndex: parseInt(document.getElementById("acqOrder")?.value, 10) || 1,
          subject: document.getElementById("acqSubject")?.value?.trim() || "Agriculture",
          questionText: document.getElementById("acqText")?.value?.trim() || "",
          questionTextBn: document.getElementById("acqTextBn")?.value?.trim() || "",
          options: qType === "MCQ"
            ? [
                document.getElementById("acqOpt0")?.value?.trim() || "",
                document.getElementById("acqOpt1")?.value?.trim() || "",
                document.getElementById("acqOpt2")?.value?.trim() || "",
                document.getElementById("acqOpt3")?.value?.trim() || ""
              ]
            : [],
          correctIndex: parseInt(document.getElementById("acqCorrectIndex")?.value, 10) || 0,
          explanation: document.getElementById("acqExplanation")?.value?.trim() || "",
          wordLimit: parseInt(document.getElementById("acqWordLimit")?.value, 10) || 250,
          modelAnswer: document.getElementById("acqModelAnswer")?.value?.trim() || "",
          published: true
        }, editId);
        form.reset();
        const editEl = document.getElementById("acqEditId");
        if (editEl) editEl.value = "";
        document.getElementById("acqMcqFields")?.classList.remove("hidden");
        document.getElementById("acqDescFields")?.classList.add("hidden");
        document.getElementById("acqCancelEdit")?.classList.add("hidden");
        showToast(editId ? "Exam question updated." : "Exam question & private key saved.", false);
      };
      try {
        if (withBusySubmit) await withBusySubmit(form, run);
        else await run();
      } catch (err) {
        showToast(err?.message || "Could not save question.", true);
      }
      return;
    }

    // 4. Admin Evaluate Attempt (Auto-Grade MCQs + Save Descriptive Marks + Publish)
    if (form.dataset.ceEvalForm) {
      e.preventDefault();
      if (!state.user || !state.isAdmin) return;
      const attemptId = form.dataset.ceEvalForm;
      const examId = form.dataset.examId;
      const exam = getExamById(examId);
      const attempt = (state.competitiveExamAttempts || []).find((a) => a.id === attemptId);
      if (!exam || !attempt) return;

      const qs = getExamQuestions(examId);
      const mcqQs = qs.filter((q) => q.questionType === "MCQ");
      const descQs = qs.filter((q) => q.questionType === "DESCRIPTIVE");
      const keyMap = new Map(
        (state.competitiveExamAnswerKeys || [])
          .filter((k) => k.examId === examId)
          .map((k) => [k.questionId || k.id, k])
      );

      const mcqGrading = computeMcqGrading({
        exam,
        mcqQuestions: mcqQs,
        answerKeyMap: keyMap,
        mcqAnswers: attempt.mcqAnswers || {}
      });

      const descriptiveScores = {};
      let descriptiveObtainedMarks = 0;
      const descriptiveTotalMarks = descQs.reduce((s, q) => s + (Number(q.marks) || 0), 0);
      form.querySelectorAll("input[data-desc-score-q]").forEach((inp) => {
        const qId = inp.dataset.descScoreQ;
        const maxM = Number(inp.max) || 100;
        const val = Math.min(maxM, Math.max(0, Number(inp.value) || 0));
        descriptiveScores[qId] = val;
        descriptiveObtainedMarks += val;
      });

      const combined = computeCombinedScore({
        mcqTotalMarks: mcqGrading.mcqTotalMarks,
        mcqObtainedMarks: mcqGrading.mcqObtainedMarks,
        descriptiveTotalMarks,
        descriptiveObtainedMarks
      });

      const publishResult = Boolean(form.querySelector('input[name="publishResult"]')?.checked);
      const examinerFeedback = form.querySelector('textarea[name="examinerFeedback"]')?.value?.trim() || "";

      const run = async () => {
        await firebaseService.evaluateCompetitiveExamAttemptByAdmin(state.user.uid, attemptId, {
          mcqTotalMarks: mcqGrading.mcqTotalMarks,
          mcqObtainedMarks: mcqGrading.mcqObtainedMarks,
          mcqCorrect: mcqGrading.mcqCorrect,
          mcqIncorrect: mcqGrading.mcqIncorrect,
          mcqUnanswered: mcqGrading.mcqUnanswered,
          descriptiveTotalMarks,
          descriptiveObtainedMarks,
          descriptiveScores,
          totalMarks: combined.totalMarks,
          totalObtainedMarks: combined.totalObtainedMarks,
          percentage: combined.percentage,
          evaluationStatus: publishResult ? "PUBLISHED" : "EVALUATED",
          examinerFeedback,
          resultPublished: publishResult
        });
        showToast(publishResult ? "Evaluation saved and result published to student!" : "Evaluation saved as draft.", false);
      };
      try {
        if (withBusySubmit) await withBusySubmit(form, run);
        else await run();
      } catch (err) {
        showToast(err?.message || "Could not save evaluation.", true);
      }
    }
  });
}
