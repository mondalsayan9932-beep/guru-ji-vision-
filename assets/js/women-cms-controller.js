// ============================================================================
// GURU JI VISION — ADMIN WOMEN FARMER CMS CONTROLLER (PHASE 4)
// ============================================================================
// Dedicated modular controller for Admin Control Studio -> Women Farmer CMS:
// 1. YouTube Learning Library CRUD (10 categories, strict YouTube validation)
// 2. Learning Centre Guides CRUD (7 pillars, official source + verified date)
// 3. Automatic Official Scheme Discovery (/.netlify/functions/discover-women-schemes)
//    & Firestore Admin Review Queue (PENDING_REVIEW -> Promote / Approve / Reject)
// 4. Quick jump to full bilingual Government Scheme editor
// ============================================================================

import { firebaseService } from "./firebase-service.js";
import { extractYouTubeInfo, normalizeYouTubeUrlForSave } from "./edu-cms-utils.js";
import { mergeAgricultureSchemes } from "./govt-schemes-data.js";
import {
  mergeWomenSuccessStories,
  validateStoryImageFile,
  validateWomenSuccessStoryInput
} from "./women-farmer-data.js";
import {
  mergeWomenLearningResources,
  mergeWomenVideos
} from "./women-learning-data.js";

export function createInitialWomenCmsState() {
  return {
    section: "videos", // "stories-admin" | "videos" | "learning" | "nearby-admin" | "shg-admin" | "discovery" | "schemes"
    storyStatusFilter: "ALL", // "ALL" | "PENDING" | "APPROVED" | "DRAFT" | "REJECTED_OR_HIDDEN"
    storySearch: "",
    editingStoryId: "",
    storyImageRemoved: false,
    storyImageError: "",
    storyPendingFileName: "",
    storyPendingPreviewUrl: "",
    discoveryQuery: "",
    discoveryLoading: false,
    discoveryStatusMsg: "",
    discoveryResults: [],
    sourceCapabilities: []
  };
}

export function bindWomenCmsEvents({
  state,
  renderActiveView,
  showToast,
  withBusySubmit
}) {
  const ensureCms = () => {
    if (!state.womenCms) state.womenCms = createInitialWomenCmsState();
    return state.womenCms;
  };

  let adminPendingStoryImageFile = null;
  const clearAdminStoryImage = (cms, markRemoved = false) => {
    adminPendingStoryImageFile = null;
    if (cms.storyPendingPreviewUrl && cms.storyPendingPreviewUrl.startsWith("blob:")) {
      try { URL.revokeObjectURL(cms.storyPendingPreviewUrl); } catch (_) {}
    }
    cms.storyPendingPreviewUrl = "";
    cms.storyPendingFileName = "";
    cms.storyImageError = "";
    cms.storyImageRemoved = Boolean(markRemoved);
  };

  // CLICK EVENTS
  document.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-wcms-section], [data-open-admin-women-stories], " +
      "[data-wcms-story-filter], [data-wcms-edit-story], #awsCancelEdit, #awsClearImage, " +
      "[data-wcms-mod-story], [data-wcms-hide-story], [data-wcms-remove-story-img], [data-wcms-del-story], " +
      "[data-wcms-edit-video], [data-wcms-toggle-video], [data-wcms-del-video], " +
      "#awvCancelEdit, [data-wcms-edit-learning], [data-wcms-toggle-learning], [data-wcms-del-learning], " +
      "#awlCancelEdit, #wcmsRunDiscoveryBtn, [data-wcms-queue-candidate], [data-wcms-queue-status], " +
      "[data-wcms-del-queue], [data-wcms-promote-queue], [data-wcms-open-scheme-editor]"
    );
    if (!target) return;
    if (!state.user || !state.isAdmin) {
      showToast("Authorized Admin permissions required.", true);
      return;
    }
    const cms = ensureCms();

    // Direct jump from Community Moderation tab to Women Success Stories Studio
    if (target.dataset.openAdminWomenStories) {
      state.adminSubTab = "women-cms";
      cms.section = "stories-admin";
      renderActiveView();
      return;
    }

    // 1. Sub-section switcher
    if (target.dataset.wcmsSection) {
      cms.section = target.dataset.wcmsSection;
      renderActiveView();
      return;
    }

    // 1B. Phase 4: Women Success Stories Admin Moderation & Management
    if (target.dataset.wcmsStoryFilter) {
      cms.storyStatusFilter = target.dataset.wcmsStoryFilter;
      renderActiveView();
      return;
    }

    if (target.dataset.wcmsEditStory) {
      cms.editingStoryId = target.dataset.wcmsEditStory;
      clearAdminStoryImage(cms, false);
      renderActiveView();
      document.getElementById("adminWomenStoryForm")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    if (target.id === "awsCancelEdit") {
      cms.editingStoryId = "";
      clearAdminStoryImage(cms, false);
      renderActiveView();
      return;
    }

    if (target.id === "awsClearImage") {
      clearAdminStoryImage(cms, true);
      const input = document.getElementById("awsImageInput");
      if (input) input.value = "";
      renderActiveView();
      return;
    }

    if (target.dataset.wcmsModStory) {
      const storyId = target.dataset.wcmsModStory;
      const nextMod = target.dataset.nextMod === "REJECTED" ? "REJECTED" : "APPROVED";
      let note = "";
      if (nextMod === "REJECTED") {
        const entered = window.prompt("Optional feedback note for the author (shown to them so they can edit & resubmit):", "");
        if (entered === null) return;
        note = entered.trim();
      }
      try {
        await firebaseService.moderateWomenSuccessStory(state.user.uid, storyId, {
          moderationStatus: nextMod,
          status: nextMod === "APPROVED" ? "ACTIVE" : "HIDDEN",
          moderationNote: note
        });
        showToast(nextMod === "APPROVED" ? "Success story approved & published publicly!" : "Success story rejected / moved to hidden.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to moderate success story.", true);
      }
      return;
    }

    if (target.dataset.wcmsHideStory) {
      const storyId = target.dataset.wcmsHideStory;
      try {
        await firebaseService.moderateWomenSuccessStory(state.user.uid, storyId, {
          moderationStatus: "APPROVED",
          status: "HIDDEN",
          moderationNote: ""
        });
        showToast("Success story hidden from public view.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to hide success story.", true);
      }
      return;
    }

    if (target.dataset.wcmsRemoveStoryImg) {
      const storyId = target.dataset.wcmsRemoveStoryImg;
      const allStories = mergeWomenSuccessStories(state.communityPosts || [], state.myCommunityPosts || []);
      const story = allStories.find((s) => s.id === storyId);
      if (!story) return;
      if (!window.confirm("Remove the attached photo from this success story?")) return;
      try {
        await firebaseService.clearWomenSuccessStoryImage(state.user.uid, storyId, story.imagePath || "");
        showToast("Story image removed.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to remove story image.", true);
      }
      return;
    }

    if (target.dataset.wcmsDelStory) {
      const storyId = target.dataset.wcmsDelStory;
      const allStories = mergeWomenSuccessStories(state.communityPosts || [], state.myCommunityPosts || []);
      const story = allStories.find((s) => s.id === storyId);
      if (!window.confirm("Delete this Women Success Story permanently?")) return;
      try {
        await firebaseService.deleteCommunityPost(storyId);
        if (story?.imagePath) {
          await firebaseService.deleteWomenStoryImage(story.imagePath);
        }
        if (cms.editingStoryId === storyId) {
          cms.editingStoryId = "";
          clearAdminStoryImage(cms, false);
        }
        showToast("Success story deleted permanently.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to delete success story.", true);
      }
      return;
    }

    // 2. YouTube Library: Edit / Clone / Publish / Unpublish / Delete
    if (target.id === "awvCancelEdit") {
      document.getElementById("adminWomenVideoForm")?.reset();
      const editEl = document.getElementById("awvEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("awvFormTitle");
      if (titleEl) titleEl.textContent = "Add Farmer & Women Farmer YouTube Video";
      target.classList.add("hidden");
      return;
    }

    if (target.dataset.wcmsEditVideo) {
      const id = target.dataset.wcmsEditVideo;
      const allVideos = mergeWomenVideos(state.womenVideos || [], true);
      const vid = allVideos.find((v) => v.id === id);
      if (!vid) return;
      const setVal = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val ?? ""; };
      setVal("awvEditId", vid.fromCloud ? vid.id : "");
      setVal("awvUrl", vid.youtubeUrl || "");
      setVal("awvTitle", vid.title || "");
      setVal("awvTitleBn", vid.titleBn || "");
      setVal("awvCategory", vid.category || "WOMEN_FARMER_TRAINING");
      setVal("awvLanguage", vid.language || "BILINGUAL");
      setVal("awvAudience", vid.audience || "BOTH");
      setVal("awvVerifiedDate", vid.lastVerifiedDate || new Date().toISOString().slice(0, 10));
      setVal("awvSourceName", vid.sourceName || "");
      setVal("awvDesc", vid.description || "");
      setVal("awvDescBn", vid.descriptionBn || "");
      const pubEl = document.getElementById("awvPublished");
      if (pubEl) pubEl.checked = vid.published !== false;
      const titleEl = document.getElementById("awvFormTitle");
      if (titleEl) titleEl.textContent = vid.fromCloud ? "Edit YouTube Video" : "Clone & Customize Reference Video";
      document.getElementById("awvCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminWomenVideoForm")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    if (target.dataset.wcmsToggleVideo) {
      const id = target.dataset.wcmsToggleVideo;
      const nextPub = target.dataset.nextPub === "1";
      try {
        await firebaseService.toggleWomenVideoPublished(id, nextPub);
        showToast(nextPub ? "Video published to Women Farmer Library!" : "Video moved to Draft / Unpublished.");
      } catch (err) {
        showToast(err.message || "Unable to update video status.", true);
      }
      return;
    }

    if (target.dataset.wcmsDelVideo) {
      if (!window.confirm("Delete this Women Farmer YouTube video permanently?")) return;
      try {
        await firebaseService.deleteWomenVideo(target.dataset.wcmsDelVideo);
        showToast("Video deleted.");
      } catch (err) {
        showToast(err.message || "Unable to delete video.", true);
      }
      return;
    }

    // 3. Learning Centre Guides: Edit / Clone / Publish / Unpublish / Delete
    if (target.id === "awlCancelEdit") {
      document.getElementById("adminWomenLearningForm")?.reset();
      const editEl = document.getElementById("awlEditId");
      if (editEl) editEl.value = "";
      const titleEl = document.getElementById("awlFormTitle");
      if (titleEl) titleEl.textContent = "Add Learning Centre Guide";
      target.classList.add("hidden");
      return;
    }

    if (target.dataset.wcmsEditLearning) {
      const id = target.dataset.wcmsEditLearning;
      const allGuides = mergeWomenLearningResources(state.womenLearningResources || [], true);
      const guide = allGuides.find((g) => g.id === id);
      if (!guide) return;
      const setVal = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val ?? ""; };
      setVal("awlEditId", guide.fromCloud ? guide.id : "");
      setVal("awlPillar", guide.pillar || "GOVT_SCHEME_GUIDANCE");
      setVal("awlTitle", guide.title || "");
      setVal("awlTitleBn", guide.titleBn || "");
      setVal("awlSummary", guide.summary || "");
      setVal("awlSummaryBn", guide.summaryBn || "");
      setVal("awlPointsEn", (guide.keyPointsEn || []).join("\n"));
      setVal("awlPointsBn", (guide.keyPointsBn || []).join("\n"));
      setVal("awlSourceName", guide.officialSourceName || "");
      setVal("awlSourceUrl", guide.officialSourceUrl || "");
      setVal("awlVerifiedDate", guide.lastVerifiedDate || new Date().toISOString().slice(0, 10));
      const pubEl = document.getElementById("awlPublished");
      if (pubEl) pubEl.checked = guide.published !== false;
      const titleEl = document.getElementById("awlFormTitle");
      if (titleEl) titleEl.textContent = guide.fromCloud ? "Edit Learning Guide" : "Clone & Customize Baseline Guide";
      document.getElementById("awlCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminWomenLearningForm")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    if (target.dataset.wcmsToggleLearning) {
      const id = target.dataset.wcmsToggleLearning;
      const nextPub = target.dataset.nextPub === "1";
      try {
        await firebaseService.toggleWomenLearningResourcePublished(id, nextPub);
        showToast(nextPub ? "Learning guide published!" : "Learning guide moved to Draft.");
      } catch (err) {
        showToast(err.message || "Unable to update learning guide status.", true);
      }
      return;
    }

    if (target.dataset.wcmsDelLearning) {
      if (!window.confirm("Delete this Learning Centre guide permanently?")) return;
      try {
        await firebaseService.deleteWomenLearningResource(target.dataset.wcmsDelLearning);
        showToast("Learning guide deleted.");
      } catch (err) {
        showToast(err.message || "Unable to delete learning guide.", true);
      }
      return;
    }

    // 4. Automatic Official Scheme Discovery Scan
    if (target.id === "wcmsRunDiscoveryBtn") {
      const qVal = document.getElementById("wcmsDiscoverQuery")?.value?.trim() || "";
      cms.discoveryQuery = qVal;
      cms.discoveryLoading = true;
      cms.discoveryStatusMsg = "Scanning allowlisted official government RSS feeds...";
      renderActiveView();
      try {
        const endpoint = `/.netlify/functions/discover-women-schemes${qVal ? `?q=${encodeURIComponent(qVal)}` : ""}`;
        const res = await fetch(endpoint);
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          throw new Error(data?.error || `Discovery returned HTTP ${res.status}`);
        }
        cms.discoveryResults = Array.isArray(data.discovered) ? data.discovered : [];
        cms.sourceCapabilities = Array.isArray(data.sourceCapabilities) ? data.sourceCapabilities : [];
        cms.discoveryStatusMsg = `Scan complete: ${cms.discoveryResults.length} official candidate(s) found. Review and send relevant items to Admin Review Queue before publishing.`;
      } catch (err) {
        cms.discoveryStatusMsg = `Automatic scan unavailable (${err.message || "offline"}). Use Manual Official Scheme Entry below.`;
      } finally {
        cms.discoveryLoading = false;
        renderActiveView();
      }
      return;
    }

    // 5. Queue Discovered Candidate -> Firestore PENDING_REVIEW
    if (target.dataset.wcmsQueueCandidate !== undefined) {
      const idx = parseInt(target.dataset.wcmsQueueCandidate, 10);
      const cand = (cms.discoveryResults || [])[idx];
      if (!cand) return;
      try {
        await firebaseService.saveDiscoveredWomenScheme(state.user.uid, {
          ...cand,
          reviewStatus: "PENDING_REVIEW"
        });
        showToast("Candidate queued as PENDING_REVIEW for Admin verification!");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to queue discovered candidate.", true);
      }
      return;
    }

    // 6. Queue Status Update (Approve / Reject) or Delete
    if (target.dataset.wcmsQueueStatus) {
      const id = target.dataset.wcmsQueueStatus;
      const status = target.dataset.status || "PENDING_REVIEW";
      try {
        await firebaseService.updateDiscoveredWomenSchemeStatus(state.user.uid, id, status);
        showToast(`Discovery queue item marked as ${status}.`);
      } catch (err) {
        showToast(err.message || "Unable to update queue status.", true);
      }
      return;
    }

    if (target.dataset.wcmsDelQueue) {
      if (!window.confirm("Remove this item from the Discovery Review Queue?")) return;
      try {
        await firebaseService.deleteDiscoveredWomenScheme(target.dataset.wcmsDelQueue);
        showToast("Queue item removed.");
      } catch (err) {
        showToast(err.message || "Unable to delete queue item.", true);
      }
      return;
    }

    // 7. Promote Discovery Queue Item OR Open Scheme Editor in Admin -> Govt Schemes
    if (target.dataset.wcmsPromoteQueue) {
      const item = (state.womenSchemeDiscoveryQueue || []).find((q) => q.id === target.dataset.wcmsPromoteQueue);
      if (!item) return;
      state.adminSubTab = "schemes";
      renderActiveView();
      setTimeout(() => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ""; };
        setVal("asName", item.title || "");
        setVal("asCategory", item.suggestedCategory || "WOMEN_FARMER");
        setVal("asGovtLevel", item.suggestedGovtLevel || "CENTRAL");
        setVal("asState", item.suggestedState || "West Bengal");
        setVal("asPurpose", item.summary || "");
        setVal("asSourceUrl", item.officialSourceUrl || "");
        setVal("asPortalUrl", item.officialSourceUrl || "");
        setVal("asSourceName", item.sourceName || "");
        setVal("asLastVerified", new Date().toISOString().slice(0, 10));
        const womenChk = document.getElementById("asWomenEligible");
        if (womenChk) womenChk.checked = true;
        document.getElementById("adminSchemeForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast("Prefilled Scheme Form — verify all official benefits, eligibility & Bengali translation before saving.");
      }, 60);
      return;
    }

    if (target.dataset.wcmsOpenSchemeEditor) {
      const schemeId = target.dataset.wcmsOpenSchemeEditor;
      const allSchemes = mergeAgricultureSchemes(state.agricultureSchemes || [], true);
      const targetScheme = allSchemes.find((s) => s.id === schemeId);
      state.adminSubTab = "schemes";
      renderActiveView();
      if (targetScheme) {
        setTimeout(() => {
          const editBtn = document.querySelector(`[data-edit-scheme="${CSS.escape(targetScheme.cloudId || targetScheme.id)}"]`);
          if (editBtn) editBtn.click();
          else document.getElementById("adminSchemeForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
      return;
    }
  });

  // FORM SUBMISSIONS
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form) return;

    // Save Farmer / Women Farmer YouTube Video
    if (form.id === "adminWomenVideoForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) { showToast("Admin access required.", true); return; }
      const rawUrl = document.getElementById("awvUrl")?.value?.trim() || "";
      const yt = normalizeYouTubeUrlForSave(rawUrl, { allowPlaylist: false, required: true });
      if (!yt.ok) {
        showToast(yt.error || "Please enter a valid YouTube video URL (youtube.com/watch?v=..., youtu.be/..., embed/, or shorts/).", true);
        return;
      }
      const title = document.getElementById("awvTitle")?.value?.trim() || "";
      if (title.length < 2) { showToast("Please enter a valid English video title (minimum 2 characters).", true); return; }

      await withBusySubmit(form, async () => {
        try {
          const editId = document.getElementById("awvEditId")?.value?.trim() || "";
          await firebaseService.saveWomenVideo(state.user.uid, {
            title,
            titleBn: document.getElementById("awvTitleBn")?.value?.trim() || "",
            description: document.getElementById("awvDesc")?.value?.trim() || "",
            descriptionBn: document.getElementById("awvDescBn")?.value?.trim() || "",
            category: document.getElementById("awvCategory")?.value || "WOMEN_FARMER_TRAINING",
            language: document.getElementById("awvLanguage")?.value || "BILINGUAL",
            audience: document.getElementById("awvAudience")?.value || "BOTH",
            youtubeUrl: yt.watchUrl,
            videoId: yt.videoId,
            thumbnailUrl: yt.thumbnailUrl,
            sourceName: document.getElementById("awvSourceName")?.value?.trim() || "Verified Agricultural Video",
            lastVerifiedDate: document.getElementById("awvVerifiedDate")?.value || new Date().toISOString().slice(0, 10),
            published: Boolean(document.getElementById("awvPublished")?.checked)
          }, editId);
          form.reset();
          const editEl = document.getElementById("awvEditId");
          if (editEl) editEl.value = "";
          const titleEl = document.getElementById("awvFormTitle");
          if (titleEl) titleEl.textContent = "Add Farmer & Women Farmer YouTube Video";
          const dateEl = document.getElementById("awvVerifiedDate");
          if (dateEl) dateEl.value = new Date().toISOString().slice(0, 10);
          document.getElementById("awvCancelEdit")?.classList.add("hidden");
          showToast(editId ? "YouTube video updated!" : "YouTube video saved and published!");
        } catch (err) {
          console.error("Women/Farmer video save failed:", err);
          showToast(err?.message || "Unable to save YouTube video.", true);
        }
      });
      return;
    }

    // Save Women Farmer Learning Centre Guide
    if (form.id === "adminWomenLearningForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) { showToast("Admin access required.", true); return; }
      const title = document.getElementById("awlTitle")?.value?.trim() || "";
      const summary = document.getElementById("awlSummary")?.value?.trim() || "";
      const sourceName = document.getElementById("awlSourceName")?.value?.trim() || "";
      const sourceUrl = document.getElementById("awlSourceUrl")?.value?.trim() || "";
      if (sourceUrl && !/^https:\/\//i.test(sourceUrl)) {
        showToast("Official Source URL must start with https://", true);
        return;
      }
      const splitLines = (raw) => String(raw || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 12);

      await withBusySubmit(form, async () => {
        try {
          const editId = document.getElementById("awlEditId")?.value?.trim() || "";
          await firebaseService.saveWomenLearningResource(state.user.uid, {
            pillar: document.getElementById("awlPillar")?.value || "GOVT_SCHEME_GUIDANCE",
            title,
            titleBn: document.getElementById("awlTitleBn")?.value?.trim() || "",
            summary,
            summaryBn: document.getElementById("awlSummaryBn")?.value?.trim() || "",
            keyPointsEn: splitLines(document.getElementById("awlPointsEn")?.value),
            keyPointsBn: splitLines(document.getElementById("awlPointsBn")?.value),
            officialSourceName: sourceName,
            officialSourceUrl: sourceUrl,
            lastVerifiedDate: document.getElementById("awlVerifiedDate")?.value || new Date().toISOString().slice(0, 10),
            published: Boolean(document.getElementById("awlPublished")?.checked)
          }, editId);
          form.reset();
          const editEl = document.getElementById("awlEditId");
          if (editEl) editEl.value = "";
          document.getElementById("awlCancelEdit")?.classList.add("hidden");
          showToast(editId ? "Learning guide updated!" : "Learning guide published to Women Farmer Learning Centre!");
        } catch (err) {
          showToast(err.message || "Unable to save learning guide.", true);
        }
      });
      return;
    }

    // Save / Edit / Moderate Women Success Story (Admin Studio)
    if (form.id === "adminWomenStoryForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) { showToast("Admin access required.", true); return; }
      const cms = ensureCms();
      const editId = document.getElementById("awsEditId")?.value?.trim() || "";
      const allStories = mergeWomenSuccessStories(state.communityPosts || [], state.myCommunityPosts || []);
      const existingDoc = editId ? allStories.find((s) => s.id === editId) : null;

      const rawInput = {
        title: document.getElementById("awsTitle")?.value || "",
        authorName: document.getElementById("awsAuthorName")?.value || "",
        location: document.getElementById("awsLocation")?.value || "",
        storyCategory: document.getElementById("awsCategory")?.value || "CROP_FARMING",
        body: document.getElementById("awsBody")?.value || "",
        moderationNote: document.getElementById("awsModNote")?.value || ""
      };
      const check = validateWomenSuccessStoryInput(rawInput, { allowShortLegacyBody: true });
      if (!check.ok) {
        showToast(check.error, true);
        return;
      }

      if (adminPendingStoryImageFile) {
        const imgCheck = validateStoryImageFile(adminPendingStoryImageFile);
        if (!imgCheck.ok) {
          cms.storyImageError = imgCheck.error;
          showToast(imgCheck.error, true);
          return;
        }
      }

      const modSelect = document.getElementById("awsModStatus")?.value || "APPROVED_ACTIVE";
      let moderationStatus = "APPROVED";
      let status = "ACTIVE";
      if (modSelect === "APPROVED_HIDDEN") {
        moderationStatus = "APPROVED";
        status = "HIDDEN";
      } else if (["PENDING", "DRAFT", "REJECTED"].includes(modSelect)) {
        moderationStatus = modSelect;
        status = "HIDDEN";
      }

      await withBusySubmit(form, async () => {
        try {
          let imageUrl = cms.storyImageRemoved ? "" : (existingDoc?.imageUrl || "");
          let imagePath = cms.storyImageRemoved ? "" : (existingDoc?.imagePath || "");
          const oldImagePath = (cms.storyImageRemoved || adminPendingStoryImageFile) ? (existingDoc?.imagePath || "") : "";

          if (adminPendingStoryImageFile) {
            const uploaded = await firebaseService.uploadWomenStoryImage(state.user.uid, adminPendingStoryImageFile);
            imageUrl = uploaded.imageUrl;
            imagePath = uploaded.imagePath;
          }

          await firebaseService.saveWomenSuccessStory(
            state.user.uid,
            {
              ...check.cleaned,
              imageUrl,
              imagePath,
              moderationStatus,
              status
            },
            {
              isAdmin: true,
              editId,
              existingDoc
            }
          );

          if (oldImagePath && oldImagePath !== imagePath) {
            await firebaseService.deleteWomenStoryImage(oldImagePath);
          }

          cms.editingStoryId = "";
          clearAdminStoryImage(cms, false);
          showToast(editId ? "Success story updated!" : "Success story saved!");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to save success story.", true);
        }
      });
    }
  });

  // INPUT & CHANGE EVENTS for Admin Women Success Stories search + image picker
  document.addEventListener("input", (e) => {
    if (e.target.id === "awsSearch") {
      const cms = ensureCms();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      cms.storySearch = e.target.value;
      renderActiveView();
      const el = document.getElementById("awsSearch");
      if (el) {
        el.focus();
        try { el.setSelectionRange(start, end); } catch (_) {}
      }
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "awsImageInput") {
      const cms = ensureCms();
      const file = e.target.files?.[0] || null;
      if (!file) {
        clearAdminStoryImage(cms, false);
        renderActiveView();
        return;
      }
      const check = validateStoryImageFile(file);
      if (!check.ok) {
        adminPendingStoryImageFile = null;
        cms.storyImageError = check.error;
        e.target.value = "";
        showToast(check.error, true);
        renderActiveView();
        return;
      }
      if (cms.storyPendingPreviewUrl && cms.storyPendingPreviewUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(cms.storyPendingPreviewUrl); } catch (_) {}
      }
      adminPendingStoryImageFile = file;
      cms.storyImageRemoved = false;
      cms.storyImageError = "";
      cms.storyPendingFileName = file.name;
      try {
        cms.storyPendingPreviewUrl = URL.createObjectURL(file);
      } catch (_) {
        cms.storyPendingPreviewUrl = "";
      }
      const snap = {
        title: document.getElementById("awsTitle")?.value ?? "",
        authorName: document.getElementById("awsAuthorName")?.value ?? "",
        location: document.getElementById("awsLocation")?.value ?? "",
        category: document.getElementById("awsCategory")?.value ?? "CROP_FARMING",
        modStatus: document.getElementById("awsModStatus")?.value ?? "APPROVED_ACTIVE",
        body: document.getElementById("awsBody")?.value ?? "",
        modNote: document.getElementById("awsModNote")?.value ?? ""
      };
      renderActiveView();
      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setV("awsTitle", snap.title);
      setV("awsAuthorName", snap.authorName);
      setV("awsLocation", snap.location);
      setV("awsCategory", snap.category);
      setV("awsModStatus", snap.modStatus);
      setV("awsBody", snap.body);
      setV("awsModNote", snap.modNote);
    }
  });
}
