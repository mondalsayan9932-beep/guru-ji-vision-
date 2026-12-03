// ============================================================================
// GURU JI VISION — COMPETITIVE EXAMINATION DATA, SCORING & REPORT ENGINE
// ============================================================================
// Supports IBPS AFO, NABARD Grade A, WBPSC ADO, Agriculture Officer, ICAR
// Entrance, and Other Competitive Practice Exams inside Skill Zone →
// Agriculture Students.
//
// HONESTY & PRIVACY POLICY:
// - Practice examinations are independent preparation tools hosted by Guru Ji
//   Vision — NEVER claim official affiliation with IBPS, NABARD, WBPSC, or ICAR.
// - Manual WhatsApp sharing uses an encoded https://wa.me/?text=... link that
//   the student explicitly taps; NEVER claim automatic WhatsApp delivery.
// ============================================================================

export const COMP_EXAM_CATEGORIES = [
  { key: "IBPS_AFO", en: "IBPS AFO", bn: "IBPS AFO (অ্যাগ্রিকালচার ফিল্ড অফিসার)", cls: "bg-emerald-100 text-emerald-950 border-emerald-300" },
  { key: "NABARD_GRADE_A", en: "NABARD Grade A", bn: "NABARD গ্রেড A", cls: "bg-teal-100 text-teal-950 border-teal-300" },
  { key: "WBPSC_ADO", en: "WBPSC ADO / ADA", bn: "WBPSC ADO / ADA", cls: "bg-sky-100 text-sky-950 border-sky-300" },
  { key: "AGRICULTURE_OFFICER", en: "Agriculture Officer", bn: "অ্যাগ্রিকালচার অফিসার", cls: "bg-indigo-100 text-indigo-950 border-indigo-300" },
  { key: "ICAR_ENTRANCE", en: "ICAR Entrance / JRF", bn: "ICAR প্রবেশিকা / JRF", cls: "bg-amber-100 text-amber-950 border-amber-300" },
  { key: "OTHER", en: "Other Competitive Exam", bn: "অন্যান্য প্রতিযোগিতামূলক পরীক্ষা", cls: "bg-slate-100 text-slate-800 border-slate-300" }
];

export const COMP_EXAM_CATEGORY_MAP = Object.fromEntries(COMP_EXAM_CATEGORIES.map((c) => [c.key, c]));

export function validateWhatsAppNumber(raw) {
  const cleaned = String(raw || "").trim().replace(/[\s\-()]/g, "");
  if (!cleaned) {
    return { ok: false, cleaned: "", error: "Please enter your WhatsApp mobile number (10–15 digits)." };
  }
  if (!/^\+?[0-9]{10,15}$/.test(cleaned)) {
    return {
      ok: false,
      cleaned: "",
      error: "Enter a valid 10–15 digit WhatsApp number (e.g., 9876543210 or +919876543210)."
    };
  }
  return { ok: true, cleaned, error: "" };
}

export function round2(val) {
  return Math.round((Number(val) || 0) * 100) / 100;
}

export function computeMcqGrading({
  exam,
  mcqQuestions = [],
  answerKeyMap = new Map(),
  mcqAnswers = {}
}) {
  const negEnabled = Boolean(exam?.negativeMarkingEnabled);
  const negPenalty = negEnabled ? Math.max(0, Number(exam?.negativeMarkPerWrong) || 0) : 0;

  let mcqTotalMarks = 0;
  let mcqObtainedMarks = 0;
  let mcqCorrect = 0;
  let mcqIncorrect = 0;
  let mcqUnanswered = 0;
  const subjectStats = new Map();

  mcqQuestions.forEach((q) => {
    const qMarks = Math.max(0.5, Number(q.marks) || 1);
    mcqTotalMarks += qMarks;

    const subject = String(q.subject || "Agriculture").trim();
    if (!subjectStats.has(subject)) {
      subjectStats.set(subject, { subject, total: 0, correct: 0, incorrect: 0, unanswered: 0, marksObtained: 0, marksTotal: 0 });
    }
    const st = subjectStats.get(subject);
    st.total += 1;
    st.marksTotal = round2(st.marksTotal + qMarks);

    const selected = mcqAnswers[q.id];
    const hasSelected = selected !== undefined && selected !== null && selected !== "" && Number.isInteger(Number(selected));
    const key = answerKeyMap instanceof Map ? answerKeyMap.get(q.id) : answerKeyMap?.[q.id];

    if (!hasSelected) {
      mcqUnanswered += 1;
      st.unanswered += 1;
      return;
    }

    if (key && Number.isInteger(Number(key.correctIndex))) {
      if (Number(selected) === Number(key.correctIndex)) {
        mcqCorrect += 1;
        mcqObtainedMarks += qMarks;
        st.correct += 1;
        st.marksObtained = round2(st.marksObtained + qMarks);
      } else {
        mcqIncorrect += 1;
        mcqObtainedMarks -= negPenalty;
        st.incorrect += 1;
        st.marksObtained = round2(st.marksObtained - negPenalty);
      }
    }
  });

  return {
    mcqTotalMarks: round2(mcqTotalMarks),
    mcqObtainedMarks: round2(mcqObtainedMarks),
    mcqCorrect,
    mcqIncorrect,
    mcqUnanswered,
    subjectBreakdown: Array.from(subjectStats.values())
  };
}

export function computeCombinedScore({
  mcqTotalMarks = 0,
  mcqObtainedMarks = 0,
  descriptiveTotalMarks = 0,
  descriptiveObtainedMarks = 0
}) {
  const totalMarks = round2((Number(mcqTotalMarks) || 0) + (Number(descriptiveTotalMarks) || 0));
  const totalObtainedMarks = round2((Number(mcqObtainedMarks) || 0) + (Number(descriptiveObtainedMarks) || 0));
  const percentage = totalMarks > 0 ? round2((totalObtainedMarks / totalMarks) * 100) : 0;
  return { totalMarks, totalObtainedMarks, percentage };
}

export function formatDurationSeconds(sec = 0) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function buildManualWhatsAppShareUrl(exam, attempt, reg) {
  const cat = COMP_EXAM_CATEGORY_MAP[exam?.examCategory] || COMP_EXAM_CATEGORIES[0];
  const studentName = reg?.studentName || attempt?.studentName || "Student";
  const scoreLine = `${attempt?.totalObtainedMarks ?? 0} / ${attempt?.totalMarks ?? 0} (${attempt?.percentage ?? 0}%)`;
  const lines = [
    "Guru Ji Vision — Competitive Practice Exam Result",
    `Exam: ${exam?.title || "Practice Examination"} (${cat.en})`,
    `Candidate: ${studentName}`,
    `Total Score: ${scoreLine}`,
    `MCQ: ${attempt?.mcqObtainedMarks ?? 0}/${attempt?.mcqTotalMarks ?? 0} (Correct: ${attempt?.mcqCorrect ?? 0}, Wrong: ${attempt?.mcqIncorrect ?? 0}, Skipped: ${attempt?.mcqUnanswered ?? 0})`
  ];
  if ((attempt?.descriptiveTotalMarks || 0) > 0) {
    lines.push(`Descriptive: ${attempt?.descriptiveObtainedMarks ?? 0}/${attempt?.descriptiveTotalMarks ?? 0}`);
  }
  if (attempt?.examinerFeedback) {
    lines.push(`Examiner Feedback: ${attempt.examinerFeedback}`);
  }
  lines.push("Note: Practice evaluation via Guru Ji Vision (independent preparation platform).");
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildResultReportText(exam, attempt, reg, questions = [], answerKeyMap = new Map()) {
  const cat = COMP_EXAM_CATEGORY_MAP[exam?.examCategory] || COMP_EXAM_CATEGORIES[0];
  const lines = [
    "================================================================",
    "GURU JI VISION — COMPETITIVE PRACTICE EXAMINATION RESULT REPORT",
    "================================================================",
    `Exam Title       : ${exam?.title || "Competitive Exam"}`,
    `Exam Category    : ${cat.en}`,
    `Candidate Name   : ${reg?.studentName || attempt?.studentName || "Student"}`,
    `Institution      : ${reg?.institution || "N/A"}`,
    `Evaluation Status: ${attempt?.evaluationStatus || "SUBMITTED"}`,
    `Time Taken       : ${formatDurationSeconds(attempt?.timeTakenSec || 0)}`,
    "----------------------------------------------------------------",
    `MCQ Score        : ${attempt?.mcqObtainedMarks ?? 0} / ${attempt?.mcqTotalMarks ?? 0}`,
    `MCQ Breakdown    : Correct ${attempt?.mcqCorrect ?? 0} | Incorrect ${attempt?.mcqIncorrect ?? 0} | Unanswered ${attempt?.mcqUnanswered ?? 0}`,
    `Descriptive Score: ${attempt?.descriptiveObtainedMarks ?? 0} / ${attempt?.descriptiveTotalMarks ?? 0}`,
    `TOTAL SCORE      : ${attempt?.totalObtainedMarks ?? 0} / ${attempt?.totalMarks ?? 0} (${attempt?.percentage ?? 0}%)`,
    "----------------------------------------------------------------"
  ];
  if (attempt?.examinerFeedback) {
    lines.push(`Examiner Feedback: ${attempt.examinerFeedback}`);
    lines.push("----------------------------------------------------------------");
  }
  const sorted = [...questions].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  sorted.forEach((q, idx) => {
    const key = answerKeyMap instanceof Map ? answerKeyMap.get(q.id) : answerKeyMap?.[q.id];
    lines.push(`Q${idx + 1} [${q.questionType} • ${q.subject || "Agriculture"} • ${q.marks} marks]: ${q.questionText}`);
    if (q.questionType === "MCQ") {
      const chosen = attempt?.mcqAnswers?.[q.id];
      const chosenLabel = chosen !== undefined && q.options?.[chosen] ? `${String.fromCharCode(65 + Number(chosen))}. ${q.options[chosen]}` : "Not Answered";
      lines.push(`   Your Answer   : ${chosenLabel}`);
      if (key && Number.isInteger(Number(key.correctIndex)) && q.options?.[key.correctIndex]) {
        lines.push(`   Correct Answer: ${String.fromCharCode(65 + Number(key.correctIndex))}. ${q.options[key.correctIndex]}`);
      }
      if (key?.explanation) {
        lines.push(`   Explanation   : ${key.explanation}`);
      }
    } else {
      const ansText = attempt?.descriptiveAnswers?.[q.id] || "(Not Answered)";
      const awarded = attempt?.descriptiveScores?.[q.id];
      lines.push(`   Your Answer   : ${ansText}`);
      if (awarded !== undefined) {
        lines.push(`   Marks Awarded : ${awarded} / ${q.marks}`);
      }
      if (key?.modelAnswer) {
        lines.push(`   Model Answer  : ${key.modelAnswer}`);
      }
    }
    lines.push("");
  });
  lines.push("Disclaimer: Independent preparation assessment hosted on Guru Ji Vision.");
  return lines.join("\n");
}

export function buildRegistrationsCsv(exam, registrations = [], attempts = []) {
  const attemptByUid = new Map(attempts.map((a) => [a.userId, a]));
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const headers = [
    "Exam Title", "Category", "Student Name", "WhatsApp Number", "Email", "Institution",
    "Attempt Status", "MCQ Obtained", "MCQ Total", "Descriptive Obtained", "Descriptive Total",
    "Total Obtained", "Total Marks", "Percentage", "Evaluation Status", "Result Published"
  ];
  const rows = [headers.map(esc).join(",")];
  registrations.forEach((r) => {
    const att = attemptByUid.get(r.userId);
    rows.push([
      exam?.title || "",
      exam?.examCategory || "",
      r.studentName || "",
      r.whatsappNumber || "",
      r.email || "",
      r.institution || "",
      att?.status || "NOT_STARTED",
      att?.mcqObtainedMarks ?? "",
      att?.mcqTotalMarks ?? "",
      att?.descriptiveObtainedMarks ?? "",
      att?.descriptiveTotalMarks ?? "",
      att?.totalObtainedMarks ?? "",
      att?.totalMarks ?? "",
      att?.percentage ?? "",
      att?.evaluationStatus || "",
      att?.resultPublished ? "YES" : "NO"
    ].map(esc).join(","));
  });
  return rows.join("\n");
}
