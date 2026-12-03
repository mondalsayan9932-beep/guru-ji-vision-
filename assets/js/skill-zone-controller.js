// ============================================================================
// GURU JI VISION — SKILL COURSES ZONE & ADMIN SKILL CMS CONTROLLER
// ============================================================================
// Manages:
// 1. 4-card audience navigation, EN/BN language toggle inside Skill Zone,
//    category & format filters, inline Women/Farmer YouTube video modal,
//    Agriculture Students Courses/Competitive Exams switch, Seminar & Workshop
// 2. User Enrolment, Lesson Progress & Strict Certificate Unlock Verification
// 3. Admin Skill CMS CRUD for Training Programs, YouTube Videos (`womenVideos`),
//    Seminars & Workshops (`skillSeminars`), and Career Resources — all guarded
//    with withBusySubmit, normalizeYouTubeUrlForSave, and clear boolean toasts.
// ============================================================================

import { normalizeYouTubeUrlForSave } from "./edu-cms-utils.js";
import {
  evaluateProgramCompletion,
  mergeSkillPrograms,
  normalizeLessons
} from "./skill-zone-data.js";

export function createInitialSkillZoneState() {
  return {
    subTab: "dashboard", // dashboard | programs | seminars | careers | my-learning | connected
    category: "ALL",
    audienceRole: "ALL", // ALL | WOMEN_FARMER | STUDENT | FARMER
    studentSubMode: "courses", // courses | exams
    format: "ALL", // ALL | VIDEO | COURSE | PDF | CERT
    search: "",
    expandedProgramId: "",
    activeVideoModal: null,
    seminarAudience: "ALL",
    seminarCategory: "ALL",
    seminarStatus: "ALL",
    seminarSearch: "",
    expandedSeminarId: "",
    careerPrepCategory: "ALL",
    careerRecordKind: "ALL",
    careerSearch: "",
    viewingCertificateId: ""
  };
}

export function createInitialSkillCmsState() {
  return {
    section: "programs", // programs | videos | seminars | exams | careers
    programCategoryFilter: "ALL",
    programSearch: "",
    videoAudienceFilter: "ALL",
    seminarStatusFilter: "ALL",
    careerKindFilter: "ALL",
    selectedCompExamId: "",
    compExamAdminPanel: "questions"
  };
}

function getCheckedValues(form, name) {
  return Array.from(form.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);
}

export function bindSkillZoneEvents({
  state,
  firebaseService,
  renderActiveView,
  showToast,
  withBusySubmit,
  openAuthModal,
  navigateTo
}) {
  const runBusy = async (form, fn) => {
    if (withBusySubmit) return withBusySubmit(form, fn);
    return fn();
  };

  // Delegated click handler
  document.addEventListener("click", async (e) => {
    const target = e.target.closest("button, a");
    if (!target) return;

    // Deep-link optional Skill CMS sub-section when jumping from Skill Zone to Admin CMS
    if (target.dataset.openScmsSection) {
      state.skillCms.section = target.dataset.openScmsSection;
    }

    // Bilingual EN/BN switcher inside Skill Courses Zone
    if (target.dataset.skillLang) {
      const nextLang = target.dataset.skillLang === "bn" ? "bn" : "en";
      state.lang = nextLang;
      try { localStorage.setItem("gv_lang", nextLang); } catch (_) {}
      renderActiveView();
      return;
    }

    // 4 Square Audience Cards on Skill Courses Zone Landing Page
    if (target.dataset.skillAudienceCard) {
      state.skillZone.audienceRole = target.dataset.skillAudienceCard;
      state.skillZone.subTab = "programs";
      state.skillZone.studentSubMode = "courses";
      if (navigateTo) {
        navigateTo("skill-zone", { section: "programs" });
      } else {
        renderActiveView();
      }
      return;
    }

    if (target.dataset.skillStudentMode) {
      state.skillZone.studentSubMode = target.dataset.skillStudentMode === "exams" ? "exams" : "courses";
      renderActiveView();
      return;
    }

    // Inline YouTube Video Modal for Women Farmer & Farmers sections
    if (target.dataset.skillPlayVideo) {
      const vid = (state.womenVideos || []).find((v) => v.id === target.dataset.skillPlayVideo);
      if (vid) {
        state.skillZone.activeVideoModal = vid;
        renderActiveView();
      }
      return;
    }

    if (target.dataset.skillCloseVideo) {
      state.skillZone.activeVideoModal = null;
      renderActiveView();
      return;
    }

    if (target.dataset.seminarExpand) {
      const id = target.dataset.seminarExpand;
      state.skillZone.expandedSeminarId = state.skillZone.expandedSeminarId === id ? "" : id;
      renderActiveView();
      return;
    }

    // --- PUBLIC / LEARNER SKILL ZONE ACTIONS ---
    if (target.dataset.skillSub) {
      const nextSub = target.dataset.skillSub;
      state.skillZone.subTab = nextSub;
      if (navigateTo) {
        navigateTo("skill-zone", { section: nextSub });
      } else {
        renderActiveView();
      }
      return;
    }

    if (target.dataset.skillRole) {
      state.skillZone.audienceRole = target.dataset.skillRole;
      state.skillZone.studentSubMode = "courses";
      renderActiveView();
      return;
    }

    if (target.dataset.skillCat) {
      state.skillZone.category = target.dataset.skillCat;
      renderActiveView();
      return;
    }

    if (target.dataset.skillCareerCat) {
      state.skillZone.careerPrepCategory = target.dataset.skillCareerCat;
      renderActiveView();
      return;
    }

    if (target.dataset.skillResetFilters) {
      state.skillZone.category = "ALL";
      state.skillZone.format = "ALL";
      state.skillZone.search = "";
      renderActiveView();
      return;
    }

    if (target.dataset.skillExpand) {
      const id = target.dataset.skillExpand;
      state.skillZone.expandedProgramId = state.skillZone.expandedProgramId === id ? "" : id;
      renderActiveView();
      return;
    }

    // Enrol in a Skill Program
    if (target.dataset.skillEnrol) {
      if (!state.user) {
        showToast("Please sign in to enrol in skill programs and save your progress.", true);
        if (openAuthModal) openAuthModal();
        return;
      }
      const progId = target.dataset.skillEnrol;
      const allProgs = mergeSkillPrograms(state.skillPrograms || [], false);
      const program = allProgs.find((p) => p.id === progId);
      if (!program) return;

      const existing = (state.userSkillProgress || []).find((r) => (r.programId || r.id) === progId);
      try {
        await firebaseService.saveUserSkillProgress(state.user.uid, program, {
          enrolled: true,
          completedLessonIds: existing?.completedLessonIds || []
        });
        state.skillZone.expandedProgramId = progId;
        showToast(`Enrolled in "${program.title}". Mark lessons completed as you learn!`, false);
        renderActiveView();
      } catch (err) {
        showToast(err?.message || "Could not save enrolment right now.", true);
      }
      return;
    }

    // View Verified Completion Record / Certificate
    if (target.dataset.skillViewCert) {
      const progId = target.dataset.skillViewCert;
      const allProgs = mergeSkillPrograms(state.skillPrograms || [], false);
      const program = allProgs.find((p) => p.id === progId);
      const progressRec = (state.userSkillProgress || []).find((r) => (r.programId || r.id) === progId);
      const evalRes = evaluateProgramCompletion(program, progressRec?.completedLessonIds || []);
      if (!program || !progressRec?.enrolled || !evalRes.isCompleted) {
        showToast("Complete all defined lessons in this program first to unlock completion & certificate access.", true);
        return;
      }
      state.skillZone.subTab = "my-learning";
      state.skillZone.viewingCertificateId = progId;
      renderActiveView();
      return;
    }

    if (target.dataset.skillCloseCert) {
      state.skillZone.viewingCertificateId = "";
      renderActiveView();
      return;
    }

    // --- ADMIN SKILL CMS ACTIONS ---
    if (target.dataset.scmsSection) {
      state.skillCms.section = target.dataset.scmsSection;
      renderActiveView();
      return;
    }

    if (target.id === "aspCancelEdit") {
      document.getElementById("adminSkillProgramForm")?.reset();
      const editEl = document.getElementById("aspEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("aspFormTitle");
      if (titleEl) titleEl.textContent = "Add Skill Training Program";
      target.classList.add("hidden");
      return;
    }

    if (target.id === "asvCancelEdit") {
      document.getElementById("adminSkillVideoForm")?.reset();
      const editEl = document.getElementById("asvEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("asvFormTitle");
      if (titleEl) titleEl.textContent = "Add Women Farmer / Farmer YouTube Video";
      target.classList.add("hidden");
      return;
    }

    if (target.id === "asemCancelEdit") {
      document.getElementById("adminSkillSeminarForm")?.reset();
      const editEl = document.getElementById("asemEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("asemFormTitle");
      if (titleEl) titleEl.textContent = "Add Seminar / Workshop";
      target.classList.add("hidden");
      return;
    }

    if (target.id === "ascCancelEdit") {
      document.getElementById("adminSkillCareerForm")?.reset();
      const editEl = document.getElementById("ascEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("ascFormTitle");
      if (titleEl) titleEl.textContent = "Add Job / Career Resource";
      target.classList.add("hidden");
      return;
    }

    // Skill Program toggle / edit / delete
    if (target.dataset.scmsToggleProg) {
      if (!state.isAdmin) return;
      const nextPub = target.dataset.nextPub === "1";
      try {
        await firebaseService.setSkillProgramPublished(state.user.uid, target.dataset.scmsToggleProg, nextPub);
        showToast(nextPub ? "Skill program published live." : "Skill program unpublished.", false);
      } catch (err) {
        showToast(err?.message || "Failed to update publish status.", true);
      }
      return;
    }

    if (target.dataset.scmsEditProg) {
      if (!state.isAdmin) return;
      const prog = (state.skillPrograms || []).find((p) => p.id === target.dataset.scmsEditProg);
      if (!prog) return;
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
      setVal("aspEditId", prog.id);
      setVal("aspTitle", prog.title);
      setVal("aspTitleBn", prog.titleBn);
      setVal("aspCategory", prog.category);
      setVal("aspProvider", prog.provider);
      setVal("aspProviderBn", prog.providerBn);
      setVal("aspDescription", prog.description);
      setVal("aspDescriptionBn", prog.descriptionBn);
      setVal("aspEligibility", prog.eligibility);
      setVal("aspEligibilityBn", prog.eligibilityBn);
      setVal("aspDuration", prog.duration);
      setVal("aspDurationBn", prog.durationBn);
      setVal("aspVerifiedFees", prog.verifiedFees);
      setVal("aspCertificateDetails", prog.certificateDetails);
      setVal("aspObjectivesEn", prog.objectivesEn);
      setVal("aspObjectivesBn", prog.objectivesBn);
      setVal("aspMaterialsEn", prog.materialsEn);
      setVal("aspMaterialsBn", prog.materialsBn);
      setVal("aspPracticalEn", prog.practicalActivitiesEn);
      setVal("aspPracticalBn", prog.practicalActivitiesBn);
      setVal("aspInstructionsEn", prog.instructionsEn);
      setVal("aspInstructionsBn", prog.instructionsBn);
      setVal("aspYoutubeUrl", prog.youtubeUrl);
      setVal("aspCourseUrl", prog.courseUrl);
      setVal("aspPdfUrl", prog.pdfUrl);
      setVal("aspApplicationUrl", prog.applicationUrl);
      setVal("aspOfficialSourceUrl", prog.officialSourceUrl);
      setVal("aspCertificateUrl", prog.certificateUrl);
      setVal("aspLessons", (prog.lessons || []).map((l) => (l.titleBn ? `${l.title} | ${l.titleBn}` : l.title)).join("\n"));
      const pubEl = document.getElementById("aspPublished");
      if (pubEl) pubEl.checked = prog.published !== false;
      const roleSet = new Set(Array.isArray(prog.targetRoles) ? prog.targetRoles : ["ALL"]);
      document.querySelectorAll('input[name="aspTargetRoles"]').forEach((cb) => {
        cb.checked = roleSet.has(cb.value);
      });
      const titleEl = document.getElementById("aspFormTitle");
      if (titleEl) titleEl.textContent = "Edit Skill Training Program";
      document.getElementById("aspCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminSkillProgramForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.dataset.scmsDelProg) {
      if (!state.isAdmin) return;
      if (!confirm("Delete this Skill Training Program permanently?")) return;
      try {
        await firebaseService.deleteSkillProgram(target.dataset.scmsDelProg);
        showToast("Skill training program deleted.", false);
      } catch (err) {
        showToast(err?.message || "Could not delete program.", true);
      }
      return;
    }

    // Women Farmer & Farmer YouTube Video toggle / edit / delete
    if (target.dataset.scmsToggleVideo) {
      if (!state.isAdmin) return;
      const nextPub = target.dataset.nextPub === "1";
      try {
        await firebaseService.toggleWomenVideoPublished(target.dataset.scmsToggleVideo, nextPub);
        showToast(nextPub ? "YouTube video published live." : "YouTube video unpublished.", false);
      } catch (err) {
        showToast(err?.message || "Could not update video status.", true);
      }
      return;
    }

    if (target.dataset.scmsEditVideo) {
      if (!state.isAdmin) return;
      const v = (state.womenVideos || []).find((x) => x.id === target.dataset.scmsEditVideo);
      if (!v) return;
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ""; };
      setVal("asvEditId", v.id);
      setVal("asvTitle", v.title);
      setVal("asvTitleBn", v.titleBn);
      setVal("asvYoutubeUrl", v.youtubeUrl);
      setVal("asvAudience", v.audience || "BOTH");
      setVal("asvCategory", v.category || "WOMEN_FARMER_TRAINING");
      setVal("asvLanguage", v.language || "BN");
      setVal("asvSourceName", v.sourceName);
      setVal("asvDescription", v.description);
      setVal("asvDescriptionBn", v.descriptionBn);
      const pubEl = document.getElementById("asvPublished");
      if (pubEl) pubEl.checked = v.published !== false;
      const titleEl = document.getElementById("asvFormTitle");
      if (titleEl) titleEl.textContent = "Edit YouTube Training Video";
      document.getElementById("asvCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminSkillVideoForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.dataset.scmsDelVideo) {
      if (!state.isAdmin) return;
      if (!confirm("Delete this YouTube training video permanently?")) return;
      try {
        await firebaseService.deleteWomenVideo(target.dataset.scmsDelVideo);
        showToast("YouTube training video deleted.", false);
      } catch (err) {
        showToast(err?.message || "Could not delete video.", true);
      }
      return;
    }

    // Seminar & Workshop toggle / edit / delete
    if (target.dataset.scmsToggleSeminar) {
      if (!state.isAdmin) return;
      const nextPub = target.dataset.nextPub === "1";
      try {
        await firebaseService.setSkillSeminarPublished(target.dataset.scmsToggleSeminar, nextPub);
        showToast(nextPub ? "Seminar/Workshop published live." : "Seminar/Workshop unpublished.", false);
      } catch (err) {
        showToast(err?.message || "Could not update seminar status.", true);
      }
      return;
    }

    if (target.dataset.scmsEditSeminar) {
      if (!state.isAdmin) return;
      const ev = (state.skillSeminars || []).find((x) => x.id === target.dataset.scmsEditSeminar);
      if (!ev) return;
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ""; };
      setVal("asemEditId", ev.id);
      setVal("asemTitle", ev.title);
      setVal("asemTitleBn", ev.titleBn);
      setVal("asemDescription", ev.description);
      setVal("asemDescriptionBn", ev.descriptionBn);
      setVal("asemPosterUrl", ev.posterUrl);
      setVal("asemCategory", ev.category || "SEMINAR");
      setVal("asemMode", ev.mode || "ONLINE");
      setVal("asemStatus", ev.status || "UPCOMING");
      setVal("asemEventDate", ev.eventDate);
      setVal("asemEventTime", ev.eventTime);
      setVal("asemVenue", ev.venueOrPlatform);
      setVal("asemSpeaker", ev.speaker);
      setVal("asemOrganizer", ev.organizer);
      setVal("asemRegistrationUrl", ev.registrationUrl);
      setVal("asemMeetingUrl", ev.meetingUrl);
      setVal("asemYoutubeUrl", ev.youtubeUrl);
      setVal("asemContactDetails", ev.contactDetails);
      setVal("asemAdditionalInfo", ev.additionalInfo);
      const pubEl = document.getElementById("asemPublished");
      if (pubEl) pubEl.checked = ev.published !== false;
      const audSet = new Set(Array.isArray(ev.targetAudiences) ? ev.targetAudiences : ["EVERYONE"]);
      document.querySelectorAll('input[name="asemTargetAudiences"]').forEach((cb) => {
        cb.checked = audSet.has(cb.value);
      });
      const titleEl = document.getElementById("asemFormTitle");
      if (titleEl) titleEl.textContent = "Edit Seminar / Workshop";
      document.getElementById("asemCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminSkillSeminarForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.dataset.scmsDelSeminar) {
      if (!state.isAdmin) return;
      if (!confirm("Delete this Seminar / Workshop permanently?")) return;
      try {
        await firebaseService.deleteSkillSeminar(target.dataset.scmsDelSeminar);
        showToast("Seminar/Workshop deleted.", false);
      } catch (err) {
        showToast(err?.message || "Could not delete seminar.", true);
      }
      return;
    }

    // Career resource toggle / edit / delete
    if (target.dataset.scmsToggleCareer) {
      if (!state.isAdmin) return;
      const nextPub = target.dataset.nextPub === "1";
      try {
        await firebaseService.setSkillCareerResourcePublished(state.user.uid, target.dataset.scmsToggleCareer, nextPub);
        showToast(nextPub ? "Career resource published live." : "Career resource unpublished.", false);
      } catch (err) {
        showToast(err?.message || "Could not update career resource.", true);
      }
      return;
    }

    if (target.dataset.scmsEditCareer) {
      if (!state.isAdmin) return;
      const item = (state.skillCareerResources || []).find((c) => c.id === target.dataset.scmsEditCareer);
      if (!item) return;
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
      setVal("ascEditId", item.id);
      setVal("ascTitle", item.title);
      setVal("ascTitleBn", item.titleBn);
      setVal("ascRecordKind", item.recordKind || "CAREER_GUIDANCE");
      setVal("ascPrepCategory", item.prepCategory || "AGRI_JOB_PREP");
      setVal("ascOrganization", item.organization);
      setVal("ascSummary", item.summary);
      setVal("ascEligibility", item.eligibility);
      setVal("ascDeadline", item.deadline);
      setVal("ascOfficialSourceUrl", item.officialSourceUrl);
      setVal("ascApplicationUrl", item.applicationUrl);
      setVal("ascYoutubeUrl", item.youtubeUrl);
      setVal("ascPdfUrl", item.pdfUrl);
      setVal("ascVerifiedNote", item.verifiedNote);
      const pubEl = document.getElementById("ascPublished");
      if (pubEl) pubEl.checked = item.published !== false;
      const roleSet = new Set(Array.isArray(item.targetRoles) ? item.targetRoles : ["ALL"]);
      document.querySelectorAll('input[name="ascTargetRoles"]').forEach((cb) => {
        cb.checked = roleSet.has(cb.value);
      });
      const titleEl = document.getElementById("ascFormTitle");
      if (titleEl) titleEl.textContent = "Edit Job / Career Resource";
      document.getElementById("ascCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminSkillCareerForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.dataset.scmsDelCareer) {
      if (!state.isAdmin) return;
      if (!confirm("Delete this Career Preparation resource permanently?")) return;
      try {
        await firebaseService.deleteSkillCareerResource(target.dataset.scmsDelCareer);
        showToast("Career resource deleted.", false);
      } catch (err) {
        showToast(err?.message || "Could not delete career resource.", true);
      }
    }
  });

  // Delegated input handlers
  document.addEventListener("input", (e) => {
    const id = e.target?.id;
    if (id === "skillSearchInput") {
      state.skillZone.search = e.target.value;
      renderActiveView();
    } else if (id === "seminarSearchInput") {
      state.skillZone.seminarSearch = e.target.value;
      renderActiveView();
    } else if (id === "skillCareerSearchInput") {
      state.skillZone.careerSearch = e.target.value;
      renderActiveView();
    } else if (id === "aspListSearch") {
      state.skillCms.programSearch = e.target.value;
      renderActiveView();
    }
  });

  // Delegated change handlers
  document.addEventListener("change", async (e) => {
    const el = e.target;
    if (!el) return;

    if (el.dataset?.skillLessonToggle) {
      if (!state.user) {
        el.checked = !el.checked;
        showToast("Please sign in to save lesson progress.", true);
        return;
      }
      const progId = el.dataset.skillLessonToggle;
      const lessonId = el.dataset.lessonId;
      const allProgs = mergeSkillPrograms(state.skillPrograms || [], false);
      const program = allProgs.find((p) => p.id === progId);
      if (!program || !lessonId) return;

      const existing = (state.userSkillProgress || []).find((r) => (r.programId || r.id) === progId);
      if (!existing?.enrolled) {
        el.checked = false;
        showToast("Enrol in this program first before marking lessons completed.", true);
        return;
      }

      const nextSet = new Set(Array.isArray(existing.completedLessonIds) ? existing.completedLessonIds : []);
      if (el.checked) nextSet.add(lessonId);
      else nextSet.delete(lessonId);

      const evalRes = evaluateProgramCompletion(program, Array.from(nextSet));
      try {
        await firebaseService.saveUserSkillProgress(state.user.uid, program, {
          enrolled: true,
          completedLessonIds: evalRes.completedLessonIds
        });
        if (evalRes.isCompleted) {
          showToast(`All ${evalRes.totalLessons} lessons completed! Program marked Completed.`, false);
        } else {
          showToast(`Progress saved: ${evalRes.completedCount}/${evalRes.totalLessons} lessons (${evalRes.progressPercent}%).`, false);
        }
      } catch (err) {
        el.checked = !el.checked;
        showToast(err?.message || "Could not update lesson progress.", true);
      }
      return;
    }

    if (el.id === "skillCategorySelect") {
      state.skillZone.category = el.value;
      renderActiveView();
    } else if (el.id === "skillFormatSelect") {
      state.skillZone.format = el.value;
      renderActiveView();
    } else if (el.id === "seminarAudienceSelect") {
      state.skillZone.seminarAudience = el.value;
      renderActiveView();
    } else if (el.id === "seminarCategorySelect") {
      state.skillZone.seminarCategory = el.value;
      renderActiveView();
    } else if (el.id === "seminarStatusSelect") {
      state.skillZone.seminarStatus = el.value;
      renderActiveView();
    } else if (el.id === "skillCareerCatSelect") {
      state.skillZone.careerPrepCategory = el.value;
      renderActiveView();
    } else if (el.id === "skillCareerKindSelect") {
      state.skillZone.careerRecordKind = el.value;
      renderActiveView();
    } else if (el.id === "aspListCatFilter") {
      state.skillCms.programCategoryFilter = el.value;
      renderActiveView();
    } else if (el.id === "asvListAudFilter") {
      state.skillCms.videoAudienceFilter = el.value;
      renderActiveView();
    } else if (el.id === "asemListStatusFilter") {
      state.skillCms.seminarStatusFilter = el.value;
      renderActiveView();
    } else if (el.id === "ascListKindFilter") {
      state.skillCms.careerKindFilter = el.value;
      renderActiveView();
    }
  });

  // Admin Skill CMS form submissions
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form) return;

    // 1. Skill Training Program Form
    if (form.id === "adminSkillProgramForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) {
        showToast("Admin permission required.", true);
        return;
      }
      const rawYoutubeUrl = document.getElementById("aspYoutubeUrl")?.value?.trim() || "";
      let youtubeUrl = "";
      if (rawYoutubeUrl) {
        const ytCheck = normalizeYouTubeUrlForSave(rawYoutubeUrl, { allowPlaylist: true, required: false });
        if (!ytCheck.ok) {
          showToast(ytCheck.error || "Please enter a valid YouTube URL.", true);
          return;
        }
        youtubeUrl = ytCheck.canonicalUrl;
      }
      const lessons = normalizeLessons(document.getElementById("aspLessons")?.value || "");
      if (!lessons.length) {
        showToast("Please define at least 1 lesson (one per line).", true);
        return;
      }
      const targetRoles = getCheckedValues(form, "aspTargetRoles");
      const editId = document.getElementById("aspEditId")?.value?.trim() || "";
      const payload = {
        title: document.getElementById("aspTitle")?.value?.trim() || "",
        titleBn: document.getElementById("aspTitleBn")?.value?.trim() || "",
        category: document.getElementById("aspCategory")?.value || "AGRI_SKILL_DEV",
        provider: document.getElementById("aspProvider")?.value?.trim() || "",
        providerBn: document.getElementById("aspProviderBn")?.value?.trim() || "",
        targetRoles: targetRoles.length ? targetRoles : ["ALL"],
        description: document.getElementById("aspDescription")?.value?.trim() || "",
        descriptionBn: document.getElementById("aspDescriptionBn")?.value?.trim() || "",
        eligibility: document.getElementById("aspEligibility")?.value?.trim() || "",
        eligibilityBn: document.getElementById("aspEligibilityBn")?.value?.trim() || "",
        duration: document.getElementById("aspDuration")?.value?.trim() || "",
        durationBn: document.getElementById("aspDurationBn")?.value?.trim() || "",
        verifiedFees: document.getElementById("aspVerifiedFees")?.value?.trim() || "",
        certificateDetails: document.getElementById("aspCertificateDetails")?.value?.trim() || "",
        objectivesEn: document.getElementById("aspObjectivesEn")?.value?.trim() || "",
        objectivesBn: document.getElementById("aspObjectivesBn")?.value?.trim() || "",
        materialsEn: document.getElementById("aspMaterialsEn")?.value?.trim() || "",
        materialsBn: document.getElementById("aspMaterialsBn")?.value?.trim() || "",
        practicalActivitiesEn: document.getElementById("aspPracticalEn")?.value?.trim() || "",
        practicalActivitiesBn: document.getElementById("aspPracticalBn")?.value?.trim() || "",
        instructionsEn: document.getElementById("aspInstructionsEn")?.value?.trim() || "",
        instructionsBn: document.getElementById("aspInstructionsBn")?.value?.trim() || "",
        youtubeUrl,
        courseUrl: document.getElementById("aspCourseUrl")?.value?.trim() || "",
        pdfUrl: document.getElementById("aspPdfUrl")?.value?.trim() || "",
        applicationUrl: document.getElementById("aspApplicationUrl")?.value?.trim() || "",
        officialSourceUrl: document.getElementById("aspOfficialSourceUrl")?.value?.trim() || "",
        certificateUrl: document.getElementById("aspCertificateUrl")?.value?.trim() || "",
        lessons,
        published: Boolean(document.getElementById("aspPublished")?.checked)
      };

      try {
        await runBusy(form, async () => {
          await firebaseService.saveSkillProgram(state.user.uid, payload, { editId });
        });
        form.reset();
        const editEl = document.getElementById("aspEditId");
        if (editEl) editEl.value = "";
        const titleEl = document.getElementById("aspFormTitle");
        if (titleEl) titleEl.textContent = "Add Skill Training Program";
        document.getElementById("aspCancelEdit")?.classList.add("hidden");
        showToast(editId ? "Skill program updated." : "Skill program saved to Firestore.", false);
      } catch (err) {
        showToast(err?.message || "Could not save skill program.", true);
      }
      return;
    }

    // 2. Women Farmer & Farmer YouTube Video Form (reuses `womenVideos`)
    if (form.id === "adminSkillVideoForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) {
        showToast("Admin permission required.", true);
        return;
      }
      const rawUrl = document.getElementById("asvYoutubeUrl")?.value?.trim() || "";
      const yt = normalizeYouTubeUrlForSave(rawUrl, { allowPlaylist: false, required: true });
      if (!yt.ok) {
        showToast(yt.error || "Please enter a valid single YouTube video link.", true);
        return;
      }
      const editId = document.getElementById("asvEditId")?.value?.trim() || "";
      const payload = {
        title: document.getElementById("asvTitle")?.value?.trim() || "",
        titleBn: document.getElementById("asvTitleBn")?.value?.trim() || "",
        youtubeUrl: yt.watchUrl,
        videoId: yt.videoId,
        thumbnailUrl: yt.thumbnailUrl,
        audience: document.getElementById("asvAudience")?.value || "BOTH",
        category: document.getElementById("asvCategory")?.value || "WOMEN_FARMER_TRAINING",
        language: document.getElementById("asvLanguage")?.value || "BN",
        sourceName: document.getElementById("asvSourceName")?.value?.trim() || "Verified Agricultural Video",
        description: document.getElementById("asvDescription")?.value?.trim() || "",
        descriptionBn: document.getElementById("asvDescriptionBn")?.value?.trim() || "",
        published: Boolean(document.getElementById("asvPublished")?.checked)
      };

      try {
        await runBusy(form, async () => {
          await firebaseService.saveWomenVideo(state.user.uid, payload, editId);
        });
        form.reset();
        const editEl = document.getElementById("asvEditId");
        if (editEl) editEl.value = "";
        const titleEl = document.getElementById("asvFormTitle");
        if (titleEl) titleEl.textContent = "Add Women Farmer / Farmer YouTube Video";
        document.getElementById("asvCancelEdit")?.classList.add("hidden");
        showToast(editId ? "YouTube video updated." : "YouTube video published to Skill Zone!", false);
      } catch (err) {
        showToast(err?.message || "Could not save YouTube video.", true);
      }
      return;
    }

    // 3. Seminar & Workshop Form (`skillSeminars`)
    if (form.id === "adminSkillSeminarForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) {
        showToast("Admin permission required.", true);
        return;
      }
      const rawYt = document.getElementById("asemYoutubeUrl")?.value?.trim() || "";
      let youtubeUrl = "";
      if (rawYt) {
        const ytCheck = normalizeYouTubeUrlForSave(rawYt, { allowPlaylist: true, required: false });
        if (!ytCheck.ok) {
          showToast(ytCheck.error || "Please enter a valid YouTube link.", true);
          return;
        }
        youtubeUrl = ytCheck.canonicalUrl;
      }
      const targetAudiences = getCheckedValues(form, "asemTargetAudiences");
      const editId = document.getElementById("asemEditId")?.value?.trim() || "";
      const payload = {
        title: document.getElementById("asemTitle")?.value?.trim() || "",
        titleBn: document.getElementById("asemTitleBn")?.value?.trim() || "",
        description: document.getElementById("asemDescription")?.value?.trim() || "",
        descriptionBn: document.getElementById("asemDescriptionBn")?.value?.trim() || "",
        posterUrl: document.getElementById("asemPosterUrl")?.value?.trim() || "",
        targetAudiences: targetAudiences.length ? targetAudiences : ["EVERYONE"],
        category: document.getElementById("asemCategory")?.value || "SEMINAR",
        mode: document.getElementById("asemMode")?.value || "ONLINE",
        status: document.getElementById("asemStatus")?.value || "UPCOMING",
        eventDate: document.getElementById("asemEventDate")?.value?.trim() || "",
        eventTime: document.getElementById("asemEventTime")?.value?.trim() || "",
        venueOrPlatform: document.getElementById("asemVenue")?.value?.trim() || "",
        speaker: document.getElementById("asemSpeaker")?.value?.trim() || "",
        organizer: document.getElementById("asemOrganizer")?.value?.trim() || "",
        registrationUrl: document.getElementById("asemRegistrationUrl")?.value?.trim() || "",
        meetingUrl: document.getElementById("asemMeetingUrl")?.value?.trim() || "",
        youtubeUrl,
        contactDetails: document.getElementById("asemContactDetails")?.value?.trim() || "",
        additionalInfo: document.getElementById("asemAdditionalInfo")?.value?.trim() || "",
        published: Boolean(document.getElementById("asemPublished")?.checked)
      };

      try {
        await runBusy(form, async () => {
          await firebaseService.saveSkillSeminar(state.user.uid, payload, editId);
        });
        form.reset();
        const editEl = document.getElementById("asemEditId");
        if (editEl) editEl.value = "";
        const titleEl = document.getElementById("asemFormTitle");
        if (titleEl) titleEl.textContent = "Add Seminar / Workshop";
        document.getElementById("asemCancelEdit")?.classList.add("hidden");
        showToast(editId ? "Seminar / Workshop updated." : "Seminar / Workshop saved!", false);
      } catch (err) {
        showToast(err?.message || "Could not save seminar.", true);
      }
      return;
    }

    // 4. Job & Career Resource Form
    if (form.id === "adminSkillCareerForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) {
        showToast("Admin permission required.", true);
        return;
      }
      const rawYt = document.getElementById("ascYoutubeUrl")?.value?.trim() || "";
      let youtubeUrl = "";
      if (rawYt) {
        const ytCheck = normalizeYouTubeUrlForSave(rawYt, { allowPlaylist: true, required: false });
        if (!ytCheck.ok) {
          showToast(ytCheck.error || "Please enter a valid YouTube URL.", true);
          return;
        }
        youtubeUrl = ytCheck.canonicalUrl;
      }
      const targetRoles = getCheckedValues(form, "ascTargetRoles");
      const editId = document.getElementById("ascEditId")?.value?.trim() || "";
      const payload = {
        title: document.getElementById("ascTitle")?.value?.trim() || "",
        titleBn: document.getElementById("ascTitleBn")?.value?.trim() || "",
        recordKind: document.getElementById("ascRecordKind")?.value || "CAREER_GUIDANCE",
        prepCategory: document.getElementById("ascPrepCategory")?.value || "AGRI_JOB_PREP",
        targetRoles: targetRoles.length ? targetRoles : ["ALL"],
        organization: document.getElementById("ascOrganization")?.value?.trim() || "",
        summary: document.getElementById("ascSummary")?.value?.trim() || "",
        eligibility: document.getElementById("ascEligibility")?.value?.trim() || "",
        deadline: document.getElementById("ascDeadline")?.value?.trim() || "",
        officialSourceUrl: document.getElementById("ascOfficialSourceUrl")?.value?.trim() || "",
        applicationUrl: document.getElementById("ascApplicationUrl")?.value?.trim() || "",
        youtubeUrl,
        pdfUrl: document.getElementById("ascPdfUrl")?.value?.trim() || "",
        verifiedNote: document.getElementById("ascVerifiedNote")?.value?.trim() || "",
        published: Boolean(document.getElementById("ascPublished")?.checked)
      };

      try {
        await runBusy(form, async () => {
          await firebaseService.saveSkillCareerResource(state.user.uid, payload, { editId });
        });
        form.reset();
        const editEl = document.getElementById("ascEditId");
        if (editEl) editEl.value = "";
        const titleEl = document.getElementById("ascFormTitle");
        if (titleEl) titleEl.textContent = "Add Job / Career Resource";
        document.getElementById("ascCancelEdit")?.classList.add("hidden");
        showToast(editId ? "Career resource updated." : "Career resource saved to Firestore.", false);
      } catch (err) {
        showToast(err?.message || "Could not save career resource.", true);
      }
    }
  });
}
