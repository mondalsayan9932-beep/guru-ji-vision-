// ============================================================================
// GURU JI VISION — CONTENT MANAGER GOVERNANCE & UPLOAD STUDIO CONTROLLER
// ============================================================================
// Handles:
// 1. Super Admin Content Manager Permission CRUD (add/edit/disable/revoke/delete)
// 2. Super Admin Audit Log filters
// 3. Authorized Content Manager Studio category switching, PDF upload, CRUD & audit logging
// ============================================================================

import {
  CONTENT_MANAGER_STATUSES,
  CONTENT_PERMISSION_CATEGORIES,
  DEFAULT_CONTENT_ACTIONS,
  PERMISSION_PRESETS,
  buildEmptyCategoryMap,
  canManageContentCategory,
  canUserUploadFilesInStudio,
  getCategoryMeta,
  normalizeActionPermissionMap,
  normalizeCategoryPermissionMap,
  normalizeGmailAddress
} from "./content-permissions.js";
import { createInitialContentAdminUiState } from "./content-manager-admin-ui.js";
import { createInitialContentStudioState } from "./content-manager-studio-ui.js";
import { normalizeYouTubeUrlForSave } from "./edu-cms-utils.js";

function findOwnItem(state, catKey, id) {
  const my = state.myUploadedContent || {};
  const isSuper = Boolean(state.isSuperAdmin);
  const pools = {
    student_notes_pdf: isSuper ? state.studyMaterials : my.myStudyMaterials,
    student_videos: isSuper ? state.studyMaterials : my.myStudyMaterials,
    student_pyq: isSuper ? state.studyMaterials : my.myStudyMaterials,
    student_mcq: isSuper ? state.quizzes : my.myQuizzes,
    student_mock_tests: isSuper ? state.mockTests : my.myMockTests,
    student_syllabus: isSuper ? state.universitySyllabi : my.mySyllabi,
    student_resources: isSuper ? state.discoveredStudyResources : my.myDiscoveredResources,
    farmer_resources: isSuper ? state.discoveredStudyResources : my.myDiscoveredResources,
    shared_resources: isSuper ? state.discoveredStudyResources : my.myDiscoveredResources,
    student_notices: isSuper ? state.announcements : my.myAnnouncements,
    farmer_notices: isSuper ? state.announcements : my.myAnnouncements,
    shared_notices: isSuper ? state.announcements : my.myAnnouncements,
    farmer_crop_guides: isSuper ? state.farmerCropGuides : my.myFarmerCropGuides,
    women_training_resources: isSuper ? state.womenLearningResources : my.myWomenLearningResources,
    women_videos: isSuper ? state.womenVideos : my.myWomenVideos,
    women_stories: isSuper ? state.communityPosts : state.myCommunityPosts,
    skill_programs: isSuper ? state.skillPrograms : my.mySkillPrograms,
    agri_entrepreneurship_resources: isSuper ? state.skillPrograms : my.mySkillPrograms,
    skill_career_resources: isSuper ? state.skillCareerResources : my.mySkillCareerResources
  };
  return (pools[catKey] || []).find((x) => x.id === id) || null;
}

export function bindContentManagerEvents({ state, firebaseService, showToast, renderActiveView }) {
  const ensureAdminUi = () => {
    if (!state.cmAdminUi) state.cmAdminUi = createInitialContentAdminUiState();
    return state.cmAdminUi;
  };
  const ensureStudio = () => {
    if (!state.contentStudio) state.contentStudio = createInitialContentStudioState();
    return state.contentStudio;
  };

  // --- CLICK EVENTS ---
  document.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-cm-preset], [data-cm-toggle-zone], [data-cm-status-filter], [data-cm-edit-email], " +
      "[data-cm-cancel-edit], [data-cm-set-status], [data-cm-delete-email], " +
      "[data-cm-studio-cat], [data-cm-studio-edit], [data-cm-studio-cancel-edit], " +
      "[data-cm-studio-delete], [data-cm-upload-file]"
    );
    if (!target) return;

    // 1. Super Admin Permission Form Presets & Zone Toggles
    if (target.dataset.cmPreset && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      const pid = target.dataset.cmPreset;
      if (pid === "ALL") {
        CONTENT_PERMISSION_CATEGORIES.forEach((c) => { ui.formCategories[c.key] = true; });
      } else if (pid === "NONE") {
        ui.formCategories = buildEmptyCategoryMap();
      } else {
        const preset = PERMISSION_PRESETS.find((p) => p.id === pid);
        if (preset) {
          ui.formCategories = buildEmptyCategoryMap();
          preset.categories.forEach((k) => { ui.formCategories[k] = true; });
          ui.formActions = { ...preset.actions };
        }
      }
      renderActiveView();
      return;
    }

    if (target.dataset.cmToggleZone && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      const zoneId = target.dataset.cmToggleZone;
      const cats = CONTENT_PERMISSION_CATEGORIES.filter((c) => c.zoneId === zoneId);
      const allSelected = cats.every((c) => ui.formCategories[c.key] === true);
      cats.forEach((c) => { ui.formCategories[c.key] = !allSelected; });
      renderActiveView();
      return;
    }

    if (target.dataset.cmStatusFilter && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.statusFilter = target.dataset.cmStatusFilter;
      renderActiveView();
      return;
    }

    if (target.dataset.cmEditEmail && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      const emailLower = normalizeGmailAddress(target.dataset.cmEditEmail);
      const inv = (state.contentManagerInvites || []).find((x) => normalizeGmailAddress(x.email || x.id) === emailLower);
      if (inv) {
        ui.editingEmail = emailLower;
        ui.formEmail = emailLower;
        ui.formDisplayName = inv.displayName || "";
        ui.formNotes = inv.notes || "";
        ui.formStatus = inv.status || CONTENT_MANAGER_STATUSES.ACTIVE;
        ui.formCategories = normalizeCategoryPermissionMap(inv.categories);
        ui.formActions = normalizeActionPermissionMap(inv.actions);
        renderActiveView();
        document.getElementById("cmPermissionForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    if (target.dataset.cmCancelEdit && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.editingEmail = "";
      ui.formEmail = "";
      ui.formDisplayName = "";
      ui.formNotes = "";
      ui.formStatus = CONTENT_MANAGER_STATUSES.ACTIVE;
      ui.formCategories = buildEmptyCategoryMap();
      ui.formActions = { ...DEFAULT_CONTENT_ACTIONS };
      renderActiveView();
      return;
    }

    if (target.dataset.cmSetStatus && state.isSuperAdmin && state.user) {
      const email = target.dataset.cmSetStatus;
      const nextStatus = target.dataset.nextStatus;
      const linkedUid = target.dataset.linkedUid || "";
      try {
        await firebaseService.setContentManagerStatus(state.user, email, nextStatus, linkedUid);
        showToast(`Updated ${email} status to ${nextStatus}.`);
      } catch (err) {
        showToast(err?.message || "Failed to update Content Manager status.");
      }
      return;
    }

    if (target.dataset.cmDeleteEmail && state.isSuperAdmin && state.user) {
      const email = target.dataset.cmDeleteEmail;
      const linkedUid = target.dataset.linkedUid || "";
      if (!window.confirm(`Permanently remove upload permissions for ${email}?`)) return;
      try {
        await firebaseService.deleteContentManagerInvite(state.user, email, linkedUid);
        showToast(`Removed Content Manager access for ${email}.`);
      } catch (err) {
        showToast(err?.message || "Failed to remove Content Manager.");
      }
      return;
    }

    // 2. Content Manager Upload Studio Controls
    if (target.dataset.cmStudioCat) {
      const studio = ensureStudio();
      studio.activeCategoryKey = target.dataset.cmStudioCat;
      studio.editingId = "";
      studio.editingRecord = null;
      studio.uploadedFileUrl = "";
      studio.uploadedFileName = "";
      renderActiveView();
      return;
    }

    if (target.dataset.cmStudioCancelEdit) {
      const studio = ensureStudio();
      studio.editingId = "";
      studio.editingRecord = null;
      studio.uploadedFileUrl = "";
      studio.uploadedFileName = "";
      renderActiveView();
      return;
    }

    if (target.dataset.cmStudioEdit) {
      const catKey = target.dataset.cmStudioCatRef;
      const itemId = target.dataset.cmStudioEdit;
      if (!canManageContentCategory(state, catKey, "canEditOwn")) {
        showToast("Edit permission is not enabled for this category.");
        return;
      }
      const item = findOwnItem(state, catKey, itemId);
      if (item) {
        const studio = ensureStudio();
        studio.activeCategoryKey = catKey;
        studio.editingId = itemId;
        studio.editingRecord = item;
        studio.uploadedFileUrl = "";
        studio.uploadedFileName = "";
        renderActiveView();
        document.getElementById("cmStudioUploadForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    if (target.dataset.cmUploadFile) {
      if (!state.user || !canUserUploadFilesInStudio(state)) {
        showToast("File upload permission is not enabled for your account.");
        return;
      }
      const input = document.getElementById("cmStudioFileInput");
      const file = input?.files?.[0];
      if (!file) {
        showToast("Please select a PDF, DOC, DOCX, PPT, PPTX, or TXT file first.");
        return;
      }
      const studio = ensureStudio();
      studio.uploadingFile = true;
      renderActiveView();
      try {
        const url = await firebaseService.uploadPdfToStorage(file, {
          uploaderUid: state.user.uid,
          useOwnerScopedPath: !state.isAdmin
        });
        studio.uploadedFileUrl = url;
        studio.uploadedFileName = file.name;
        showToast(`Uploaded "${file.name}" successfully.`);
      } catch (err) {
        showToast(err?.message || "Document upload failed. Verify Storage rules or paste an official PDF URL.");
      } finally {
        studio.uploadingFile = false;
        renderActiveView();
      }
      return;
    }

    if (target.dataset.cmStudioDelete && state.user) {
      const catKey = target.dataset.cmStudioCatRef;
      const itemId = target.dataset.cmStudioDelete;
      const itemTitle = target.dataset.cmStudioTitle || "Item";
      if (!canManageContentCategory(state, catKey, "canDeleteOwn")) {
        showToast("Delete permission is not enabled for your account.");
        return;
      }
      if (!window.confirm(`Delete "${itemTitle}"? This cannot be undone.`)) return;
      const catMeta = getCategoryMeta(catKey);
      try {
        switch (catKey) {
          case "student_notes_pdf":
          case "student_videos":
          case "student_pyq":
            await firebaseService.deleteStudyMaterial(itemId);
            break;
          case "student_mcq":
            await firebaseService.deleteQuizQuestion(itemId);
            break;
          case "student_mock_tests":
            await firebaseService.deleteMockTest(itemId);
            break;
          case "student_syllabus":
            await firebaseService.deleteUniversitySyllabus(itemId);
            break;
          case "student_resources":
          case "farmer_resources":
          case "shared_resources":
            await firebaseService.deleteDiscoveredStudyResource(itemId);
            break;
          case "student_notices":
          case "farmer_notices":
          case "shared_notices":
            await firebaseService.deleteAnnouncement(itemId);
            break;
          case "farmer_crop_guides":
            await firebaseService.deleteFarmerCropGuide(itemId);
            break;
          case "women_training_resources":
            await firebaseService.deleteWomenLearningResource(itemId);
            break;
          case "women_videos":
            await firebaseService.deleteWomenVideo(itemId);
            break;
          case "women_stories":
            await firebaseService.deleteCommunityPost(itemId);
            break;
          case "skill_programs":
          case "agri_entrepreneurship_resources":
            await firebaseService.deleteSkillProgram(itemId);
            break;
          case "skill_career_resources":
            await firebaseService.deleteSkillCareerResource(itemId);
            break;
          default:
            throw new Error("Unsupported content category.");
        }
        await firebaseService.logContentUploadAudit(state.user, {
          contentTitle: itemTitle,
          categoryKey: catKey,
          categoryLabel: catMeta?.label || catKey,
          zoneName: catMeta?.zoneName || "Guru Ji Vision",
          collectionName: catMeta?.collection || "content",
          recordId: itemId,
          action: "DELETED",
          details: "Deleted via Content Upload Studio"
        }).catch(() => {});
        showToast(`Deleted "${itemTitle}".`);
      } catch (err) {
        showToast(err?.message || "Delete blocked by Firebase Security Rules.");
      }
    }
  });

  // --- CHANGE / INPUT EVENTS ---
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!t) return;
    if (t.dataset?.cmCatToggle && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.formCategories[t.dataset.cmCatToggle] = Boolean(t.checked);
      return;
    }
    if (t.dataset?.cmActionToggle && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.formActions[t.dataset.cmActionToggle] = Boolean(t.checked);
      return;
    }
    if (t.id === "cmAuditActionFilter" && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.auditActionFilter = t.value || "ALL";
      renderActiveView();
      return;
    }
    if (t.id === "cmAuditZoneFilter" && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.auditZoneFilter = t.value || "ALL";
      renderActiveView();
      return;
    }
  });

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!t) return;
    if (t.id === "cmSearchInput" && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.searchQuery = t.value || "";
      renderActiveView();
      return;
    }
    if (t.id === "cmAuditSearch" && state.isSuperAdmin) {
      const ui = ensureAdminUi();
      ui.auditSearch = t.value || "";
      renderActiveView();
      return;
    }
  });

  // --- FORM SUBMISSIONS ---
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form) return;

    // A. Super Admin Grant / Edit Content Manager Permissions Form
    if (form.id === "cmPermissionForm") {
      e.preventDefault();
      if (!state.user || !state.isSuperAdmin) {
        showToast("Only the Super Admin can manage Content Manager permissions.");
        return;
      }
      const ui = ensureAdminUi();
      const email = normalizeGmailAddress(document.getElementById("cmPermEmail")?.value || ui.formEmail);
      const displayName = document.getElementById("cmPermName")?.value || "";
      const notes = document.getElementById("cmPermNotes")?.value || "";
      const status = document.getElementById("cmPermStatus")?.value || CONTENT_MANAGER_STATUSES.ACTIVE;

      // Sync latest checkbox states from DOM
      const categories = buildEmptyCategoryMap();
      form.querySelectorAll("[data-cm-cat-toggle]").forEach((cb) => {
        categories[cb.dataset.cmCatToggle] = Boolean(cb.checked);
      });
      const actions = { ...DEFAULT_CONTENT_ACTIONS };
      form.querySelectorAll("[data-cm-action-toggle]").forEach((cb) => {
        actions[cb.dataset.cmActionToggle] = Boolean(cb.checked);
      });

      const linked = (state.contentManagers || []).find((m) => normalizeGmailAddress(m.email) === email);

      try {
        await firebaseService.saveContentManagerInvite(state.user, {
          email,
          displayName,
          notes,
          status,
          categories,
          actions,
          linkedUid: linked?.uid || ""
        }, { isEdit: Boolean(ui.editingEmail) });

        ui.editingEmail = "";
        ui.formEmail = "";
        ui.formDisplayName = "";
        ui.formNotes = "";
        ui.formStatus = CONTENT_MANAGER_STATUSES.ACTIVE;
        ui.formCategories = buildEmptyCategoryMap();
        ui.formActions = { ...DEFAULT_CONTENT_ACTIONS };
        showToast(`Saved upload permissions for ${email}.`);
        renderActiveView();
      } catch (err) {
        showToast(err?.message || "Failed to save permissions.");
      }
      return;
    }

    // B. Content Manager Upload Studio Form
    if (form.id === "cmStudioUploadForm") {
      e.preventDefault();
      if (!state.user) {
        showToast("Please sign in first.");
        return;
      }
      const studio = ensureStudio();
      const catKey = form.dataset.categoryKey;
      const catMeta = getCategoryMeta(catKey);
      const isEdit = Boolean(studio.editingId);
      const requiredAction = isEdit ? "canEditOwn" : "canCreate";

      if (!catMeta || !canManageContentCategory(state, catKey, requiredAction)) {
        showToast("You do not have permission for this content action.");
        return;
      }

      const fd = new FormData(form);
      const getStr = (k) => String(fd.get(k) || "").trim();
      const getBool = (k) => form.querySelector(`[name="${k}"]`)?.checked === true;
      const uid = state.user.uid;
      let savedTitle = getStr("title") || getStr("subject") || getStr("cropName") || "Untitled";
      let savedId = studio.editingId || "";

      try {
        if (catKey === "student_notes_pdf" || catKey === "student_pyq") {
          const subjectKey = getStr("subjectKey") || "AGRONOMY";
          await firebaseService.saveStudyMaterial(uid, {
            title: getStr("title"),
            titleBn: getStr("titleBn"),
            semester: parseInt(getStr("semester"), 10) || 1,
            subject: subjectKey.replace(/_/g, " "),
            subjectKey,
            topic: getStr("topic"),
            category: catKey === "student_pyq" ? "PYQ" : (getStr("materialCategory") || "NOTES_PDF"),
            examCategory: catKey === "student_pyq" ? (getStr("examCategory") || "BSC_SEMESTER") : undefined,
            examYear: catKey === "student_pyq" ? getStr("examYear") : undefined,
            answerKeyUrl: catKey === "student_pyq" ? getStr("answerKeyUrl") : undefined,
            resourceUrl: getStr("resourceUrl"),
            summary: getStr("summary"),
            contentText: getStr("contentText"),
            sourceName: getStr("sourceName"),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "student_videos") {
          const yt = normalizeYouTubeUrlForSave(getStr("youtubeUrl"), { allowPlaylist: false, required: true });
          if (!yt.ok) throw new Error(yt.error || "Please enter a valid YouTube video URL.");
          const subjectKey = getStr("subjectKey") || "AGRONOMY";
          await firebaseService.saveStudyMaterial(uid, {
            title: getStr("title"),
            semester: parseInt(getStr("semester"), 10) || 1,
            subject: subjectKey.replace(/_/g, " "),
            subjectKey,
            topic: getStr("topic"),
            category: "VIDEO_LECTURE",
            language: getStr("language") || "EN",
            youtubeUrl: yt.watchUrl,
            youtubeVideoId: yt.videoId,
            thumbnailUrl: yt.thumbnailUrl,
            resourceUrl: yt.watchUrl,
            sourceUrl: yt.watchUrl,
            summary: getStr("summary"),
            sourceName: getStr("sourceName"),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "student_mcq") {
          const subjectKey = getStr("subjectKey") || "AGRONOMY";
          await firebaseService.saveQuizQuestion(uid, {
            title: getStr("title"),
            semester: parseInt(getStr("semester"), 10) || 1,
            subject: subjectKey.replace(/_/g, " "),
            subjectKey,
            difficulty: getStr("difficulty") || "MEDIUM",
            examCategory: getStr("examCategory") || "BSC_SEMESTER",
            questionText: getStr("questionText"),
            options: [getStr("opt0"), getStr("opt1"), getStr("opt2"), getStr("opt3")],
            correctIndex: parseInt(getStr("correctIndex"), 10) || 0,
            explanation: getStr("explanation"),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "student_mock_tests") {
          await firebaseService.saveMockTest(uid, {
            title: getStr("title"),
            testType: getStr("testType") || "MOCK_TEST",
            examCategory: getStr("examCategory") || "BSC_SEMESTER",
            subjectKey: getStr("subjectKey") || "ALL",
            semester: parseInt(getStr("semester"), 10) || 0,
            difficulty: getStr("difficulty") || "MIXED",
            durationMinutes: parseInt(getStr("durationMinutes"), 10) || 30,
            description: getStr("description"),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "student_syllabus") {
          const topics = getStr("topics").split(/[\n,]+/).map((x) => x.trim()).filter(Boolean).slice(0, 40);
          savedTitle = `${getStr("universityShort")} Sem ${getStr("semester")} — ${getStr("subject")}`;
          await firebaseService.saveUniversitySyllabus(uid, {
            university: getStr("university"),
            universityShort: getStr("universityShort"),
            course: getStr("course"),
            semester: parseInt(getStr("semester"), 10) || 1,
            subject: getStr("subject"),
            publicationYear: getStr("publicationYear"),
            topics,
            sourceUrl: getStr("sourceUrl"),
            pdfUrl: getStr("pdfUrl"),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "student_resources" || catKey === "farmer_resources" || catKey === "shared_resources") {
          const zoneTag = catKey === "student_resources" ? "STUDENT" : (catKey === "farmer_resources" ? "FARMER" : "SHARED");
          savedId = await firebaseService.saveDiscoveredStudyResource(uid, {
            title: getStr("title"),
            sourceWebsite: getStr("sourceWebsite"),
            publicationDate: getStr("publicationDate"),
            subjectKey: getStr("subjectKey") || "OTHER",
            topic: getStr("topic"),
            category: "ICAR_RESOURCE",
            sourceUrl: getStr("sourceUrl"),
            summary: getStr("summary"),
            zoneTag,
            reviewStatus: state.isAdmin ? "APPROVED_PUBLISHED" : "PENDING_REVIEW"
          }, studio.editingId, { asContentManager: !state.isAdmin });
        } else if (catKey === "student_notices" || catKey === "farmer_notices" || catKey === "shared_notices") {
          const lockedAudience = catKey === "student_notices" ? "STUDENTS" : (catKey === "farmer_notices" ? "FARMERS" : "ALL");
          await firebaseService.saveAnnouncement(uid, {
            title: getStr("title"),
            message: getStr("message"),
            audience: lockedAudience,
            active: getBool("active")
          }, studio.editingId);
        } else if (catKey === "farmer_crop_guides") {
          savedId = await firebaseService.saveFarmerCropGuide(uid, {
            cropName: getStr("cropName"),
            cropNameBn: getStr("cropNameBn"),
            season: getStr("season"),
            topicCategory: getStr("topicCategory"),
            title: getStr("title"),
            titleBn: getStr("titleBn"),
            summary: getStr("summary"),
            content: getStr("content"),
            contentBn: getStr("contentBn"),
            resistantVarieties: getStr("resistantVarieties"),
            safetyNote: getStr("safetyNote"),
            sourceName: getStr("sourceName"),
            sourceUrl: getStr("sourceUrl"),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "women_training_resources") {
          const keyPointsEn = getStr("keyPointsEn").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12);
          await firebaseService.saveWomenLearningResource(uid, {
            pillar: getStr("pillar"),
            title: getStr("title"),
            titleBn: getStr("titleBn"),
            summary: getStr("summary"),
            keyPointsEn,
            officialSourceName: getStr("officialSourceName"),
            officialSourceUrl: getStr("officialSourceUrl"),
            lastVerifiedDate: new Date().toISOString().slice(0, 10),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "women_videos") {
          const yt = normalizeYouTubeUrlForSave(getStr("youtubeUrl"), { allowPlaylist: false, required: true });
          if (!yt.ok) throw new Error(yt.error || "Please enter a valid YouTube video URL.");
          await firebaseService.saveWomenVideo(uid, {
            title: getStr("title"),
            category: getStr("category"),
            language: getStr("language"),
            audience: getStr("audience"),
            youtubeUrl: yt.watchUrl,
            videoId: yt.videoId,
            thumbnailUrl: yt.thumbnailUrl,
            description: getStr("description"),
            sourceName: getStr("sourceName"),
            lastVerifiedDate: new Date().toISOString().slice(0, 10),
            published: getBool("published")
          }, studio.editingId);
        } else if (catKey === "women_stories") {
          await firebaseService.saveWomenSuccessStory(uid, {
            title: getStr("title"),
            authorName: getStr("authorName"),
            location: getStr("location"),
            body: getStr("body"),
            storyCategory: "SUCCESS_STORIES"
          }, {
            isAdmin: state.isAdmin,
            editId: studio.editingId,
            existingDoc: studio.editingRecord
          });
        } else if (catKey === "skill_programs" || catKey === "agri_entrepreneurship_resources") {
          const category = catKey === "agri_entrepreneurship_resources"
            ? "ENTREPRENEURSHIP_BUSINESS"
            : (getStr("category") || "AGRI_SKILL_DEV");
          const ytCheck = normalizeYouTubeUrlForSave(getStr("youtubeUrl"), { allowPlaylist: true, required: false });
          if (!ytCheck.ok) throw new Error(ytCheck.error || "Please enter a valid YouTube URL.");
          await firebaseService.saveSkillProgram(uid, {
            title: getStr("title"),
            category,
            targetRoles: catKey === "agri_entrepreneurship_resources" ? ["FARMER", "WOMEN_FARMER", "STUDENT"] : ["STUDENT", "FARMER"],
            provider: getStr("provider"),
            duration: getStr("duration"),
            verifiedFees: getStr("verifiedFees"),
            description: getStr("description"),
            youtubeUrl: ytCheck.canonicalUrl || "",
            pdfUrl: getStr("pdfUrl"),
            officialSourceUrl: getStr("officialSourceUrl"),
            lessons: [{ id: "lesson_1", title: getStr("lessonTitle") || "Module 1: Overview" }],
            published: getBool("published")
          }, { editId: studio.editingId });
        } else if (catKey === "skill_career_resources") {
          await firebaseService.saveSkillCareerResource(uid, {
            title: getStr("title"),
            recordKind: getStr("recordKind") || "EXAM_PREP",
            prepCategory: getStr("prepCategory") || "AGRI_GOVT_JOBS",
            targetRoles: ["STUDENT", "FARMER"],
            organization: getStr("organization"),
            summary: getStr("summary"),
            officialSourceUrl: getStr("officialSourceUrl"),
            pdfUrl: getStr("pdfUrl"),
            published: getBool("published")
          }, { editId: studio.editingId });
        }

        await firebaseService.logContentUploadAudit(state.user, {
          contentTitle: savedTitle,
          categoryKey: catKey,
          categoryLabel: catMeta.label,
          zoneName: catMeta.zoneName,
          collectionName: catMeta.collection,
          recordId: savedId || "",
          action: isEdit ? "UPDATED" : "CREATED",
          details: isEdit ? "Updated via Content Upload Studio" : "Uploaded via Content Upload Studio"
        }).catch(() => {});

        studio.editingId = "";
        studio.editingRecord = null;
        studio.uploadedFileUrl = "";
        studio.uploadedFileName = "";
        showToast(isEdit ? `Updated "${savedTitle}" successfully.` : `Saved "${savedTitle}" successfully.`);
        renderActiveView();
      } catch (err) {
        showToast(err?.message || "Upload failed. Check your permissions and fields.");
      }
    }
  });
}
