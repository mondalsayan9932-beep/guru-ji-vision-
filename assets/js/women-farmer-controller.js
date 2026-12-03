// ============================================================================
// GURU JI VISION — WOMEN FARMER ZONE & DISCUSSION BOARD CONTROLLER (PHASE 6)
// ============================================================================
// Modular controller keeping app.js clean and zero-flicker:
// - Manages Women Farmer Zone state (subTab, bilingual lang, scheme filters,
//   discussion category/search, expanded post threads, comments, likes, edit/reply)
// - Subscribes to per-post comments & likes via FirebaseService on demand
// - Connects directly to Phase 5 Scheme Detail view (zero duplicate scheme pages)
// - Preserves caret focus during bilingual search input typing
// ============================================================================

import { firebaseService } from "./firebase-service.js";
import { resolveVideoYouTubeInfo } from "./edu-cms-utils.js";
import {
  filterWomenDiscussions,
  filterWomenSuccessStories,
  mergeWomenSuccessStories,
  validateStoryImageFile,
  validateWomenSuccessStoryInput
} from "./women-farmer-data.js";
import { checkYouTubeVideoEmbeddability } from "./women-learning-data.js";

export function createInitialWomenFarmerState() {
  return {
    subTab: "dashboard", // "dashboard" | "schemes" | "helpline" | "discussion" | "nearby" | "shg" | "training" | "enterprise" | "stories" | "expert"
    lang: "", // "" inherits app lang, or explicit "EN" | "BN"
    schemeGroup: "AGRI", // "AGRI" | "NON_AGRI"
    schemeMode: "WB_PRIORITY", // "WB_PRIORITY" | "WOMEN_DEDICATED" | "CENTRAL_ONLY" | "GENERAL_ELIGIBLE" | "ALL"
    nonAgriMode: "ALL", // "ALL" | "RURAL_ONLY" | "WB_STATE" | "CENTRAL"
    schemeState: "ALL",
    schemeCategory: "ALL",
    schemeSearch: "",
    selectedSchemeId: "",
    helplineCategory: "ALL",
    trainingSubTab: "guides", // "guides" | "videos"
    learningPillar: "ALL",
    learningSearch: "",
    videoCategory: "ALL",
    videoLanguage: "ALL",
    videoSearch: "",
    activeVideoUrl: "",
    activeVideoId: "",
    activeVideoTitle: "",
    activeVideoThumb: "",
    activeVideoPrivacyEmbed: false,
    activeVideoStatus: "IDLE", // "IDLE" | "CHECKING" | "EMBEDDABLE" | "EMBED_DISABLED" | "UNAVAILABLE" | "INVALID" | "UNKNOWN"
    activeVideoStatusReason: "",
    discussionCategory: "ALL",
    discussionSearch: "",
    storySearch: "",
    storyCategoryFilter: "ALL",
    storyStatusFilter: "ALL", // "ALL" | "MINE" | "PENDING"
    storyFormOpen: false,
    editingStoryId: "",
    readingStoryId: "",
    storyImageRemoved: false,
    storyImageError: "",
    storyPendingFileName: "",
    storyPendingPreviewUrl: "",
    storyFeedback: null, // { text, isError }
    expertCategory: "AGRICULTURE",
    selectedExpertProfId: "",
    editingPostId: "",
    editingComment: null, // { postId, commentId }
    replyingTo: null, // { postId, commentId, authorName }
    expandedPostIds: {}, // { [postId]: true }
    commentsByPost: {}, // { [postId]: Array<Comment> }
    likesByPost: {} // { [postId]: Array<Like> }
  };
}

export function clearWomenFarmerTransientState(state) {
  if (!state.womenFarmer) return;
  state.womenFarmer.editingPostId = "";
  state.womenFarmer.editingStoryId = "";
  state.womenFarmer.storyFormOpen = false;
  state.womenFarmer.readingStoryId = "";
  state.womenFarmer.storyImageRemoved = false;
  state.womenFarmer.storyImageError = "";
  state.womenFarmer.storyPendingFileName = "";
  if (state.womenFarmer.storyPendingPreviewUrl && state.womenFarmer.storyPendingPreviewUrl.startsWith("blob:")) {
    try { URL.revokeObjectURL(state.womenFarmer.storyPendingPreviewUrl); } catch (_) {}
  }
  state.womenFarmer.storyPendingPreviewUrl = "";
  state.womenFarmer.storyFeedback = null;
  state.womenFarmer.editingComment = null;
  state.womenFarmer.replyingTo = null;
  state.womenFarmer.expandedPostIds = {};
  state.womenFarmer.commentsByPost = {};
  state.womenFarmer.likesByPost = {};
}

export function bindWomenFarmerEvents({
  state,
  renderActiveView,
  showToast,
  withBusySubmit,
  openAuthModal,
  navigateTo,
  openConsultationRoom
}) {
  const subscribedLikePostIds = new Set();
  let activeVideoCheckSeq = 0;

  const ensureWfState = () => {
    if (!state.womenFarmer) state.womenFarmer = createInitialWomenFarmerState();
    return state.womenFarmer;
  };

  const closeActiveVideoPlayer = (wf) => {
    activeVideoCheckSeq += 1;
    wf.activeVideoUrl = "";
    wf.activeVideoId = "";
    wf.activeVideoTitle = "";
    wf.activeVideoThumb = "";
    wf.activeVideoPrivacyEmbed = false;
    wf.activeVideoStatus = "IDLE";
    wf.activeVideoStatusReason = "";
  };

  const renderSearchPreservingFocus = (inputId, selectionStart, selectionEnd) => {
    renderActiveView();
    const el = document.getElementById(inputId);
    if (el) {
      el.focus();
      if (typeof selectionStart === "number" && typeof selectionEnd === "number") {
        try {
          el.setSelectionRange(selectionStart, selectionEnd);
        } catch (_) {}
      }
    }
  };

  const unsubscribeAllVisiblePostLikes = () => {
    for (const postId of subscribedLikePostIds) {
      firebaseService.unsubscribePostLikes(postId);
    }
    subscribedLikePostIds.clear();
  };

  const isBoardSubTab = (tab) => tab === "discussion" || tab === "stories";

  const subscribeVisiblePostLikes = () => {
    const wf = ensureWfState();
    if (state.route !== "women-farmer" || !isBoardSubTab(wf.subTab)) {
      unsubscribeAllVisiblePostLikes();
      return;
    }
    const posts = filterWomenDiscussions(
      state.communityPosts || [],
      wf.subTab === "stories"
        ? { category: "SUCCESS_STORIES", search: wf.storySearch || "" }
        : { category: wf.discussionCategory, search: wf.discussionSearch },
      Boolean(state.isAdmin)
    ).slice(0, 25);

    const visibleIds = new Set(posts.map((p) => p.id));
    for (const postId of Array.from(subscribedLikePostIds)) {
      if (!visibleIds.has(postId) && !wf.expandedPostIds?.[postId]) {
        firebaseService.unsubscribePostLikes(postId);
        subscribedLikePostIds.delete(postId);
      }
    }

    posts.forEach((p) => {
      if (subscribedLikePostIds.has(p.id)) return;
      subscribedLikePostIds.add(p.id);
      firebaseService.subscribePostLikes(p.id, (likes) => {
        wf.likesByPost[p.id] = likes;
        if (state.route === "women-farmer" && isBoardSubTab(wf.subTab)) {
          renderActiveView({ fromLiveUpdate: true });
        }
      });
    });
  };

  const openPostComments = (postId) => {
    const wf = ensureWfState();
    wf.expandedPostIds[postId] = true;
    firebaseService.subscribePostComments(postId, Boolean(state.isAdmin), (comments) => {
      wf.commentsByPost[postId] = comments;
      if (state.route === "women-farmer" && isBoardSubTab(wf.subTab)) {
        renderActiveView({ fromLiveUpdate: true });
      }
    });
    subscribedLikePostIds.add(postId);
    firebaseService.subscribePostLikes(postId, (likes) => {
      wf.likesByPost[postId] = likes;
      if (state.route === "women-farmer" && isBoardSubTab(wf.subTab)) {
        renderActiveView({ fromLiveUpdate: true });
      }
    });
  };

  let pendingStoryImageFile = null;
  let storySubmitLocked = false;

  const clearPendingStoryImage = (wf, markRemoved = false) => {
    pendingStoryImageFile = null;
    if (wf.storyPendingPreviewUrl && wf.storyPendingPreviewUrl.startsWith("blob:")) {
      try { URL.revokeObjectURL(wf.storyPendingPreviewUrl); } catch (_) {}
    }
    wf.storyPendingPreviewUrl = "";
    wf.storyPendingFileName = "";
    wf.storyImageError = "";
    wf.storyImageRemoved = Boolean(markRemoved);
  };

  const findAccessibleStoryById = (storyId) => {
    if (!storyId) return null;
    const all = mergeWomenSuccessStories(state.communityPosts || [], state.myCommunityPosts || []);
    return all.find((s) => s.id === storyId) || null;
  };

  // CLICK EVENTS
  document.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-wf-lang], [data-wf-tab], [data-wf-area-action], [data-wf-scheme-group], [data-wf-scheme-mode], " +
      "[data-wf-nonagri-mode], [data-wf-reset-scheme-filters], [data-wf-open-scheme-detail], [data-wf-close-scheme-detail], " +
      "[data-wf-helpline-cat], [data-wf-training-tab], [data-wf-expert-cat], [data-wf-select-advisor], " +
      "[data-wf-learning-pillar], [data-wf-reset-learning], [data-wf-video-cat], [data-wf-reset-videos], " +
      "[data-wf-play-video], [data-wf-close-video], [data-wf-toggle-video-embed], [data-wf-force-embed], " +
      "[data-wf-disc-cat], " +
      "[data-wf-open-story-form], [data-wf-cancel-story-form], [data-wf-dismiss-story-feedback], " +
      "[data-wf-story-status], [data-wf-read-story], [data-wf-close-story-reader], " +
      "[data-wf-edit-story], [data-wf-del-story], [data-wf-clear-story-image], " +
      "[data-wf-story-save-draft], [data-wf-admin-story-mod], [data-wf-open-admin-stories], " +
      "[data-wf-like-post], [data-wf-toggle-comments], [data-wf-edit-post], [data-wf-cancel-edit-post], " +
      "[data-wf-del-post], [data-wf-mod-post], [data-wf-report-post], [data-wf-reply-comment], " +
      "[data-wf-cancel-reply], [data-wf-edit-comment], [data-wf-cancel-edit-comment], " +
      "[data-wf-del-comment], [data-wf-mod-comment], [data-wf-report-comment]"
    );
    // Allow clicking directly on dark modal backdrops to close cleanly
    if (!target && e.target?.dataset?.wfVideoBackdrop) {
      const wf = ensureWfState();
      if (wf.activeVideoUrl || wf.activeVideoId) {
        closeActiveVideoPlayer(wf);
        renderActiveView();
      }
      return;
    }
    if (!target && e.target?.dataset?.wfStoryBackdrop) {
      const wf = ensureWfState();
      if (wf.readingStoryId) {
        wf.readingStoryId = "";
        renderActiveView();
      }
      return;
    }
    if (!target) return;
    const wf = ensureWfState();

    // 1. Bilingual EN / BN switcher
    if (target.dataset.wfLang) {
      wf.lang = target.dataset.wfLang === "BN" ? "BN" : "EN";
      renderActiveView();
      return;
    }

    // 2. Sub-tab switcher (syncs real browser history entry for accurate Back navigation & deep links)
    if (target.dataset.wfTab) {
      const nextRaw = target.dataset.wfTab;
      let nextSub = nextRaw;
      if (nextRaw === "videos") {
        nextSub = "training";
        wf.trainingSubTab = "videos";
      } else if (nextRaw === "learning") {
        nextSub = "training";
        wf.trainingSubTab = "guides";
      } else if (nextRaw === "rights") {
        nextSub = "helpline";
      }
      wf.subTab = nextSub;
      if (wf.subTab !== "expert") {
        state.activeDoubtChat = null;
      }
      if (wf.activeVideoUrl || wf.activeVideoId) {
        closeActiveVideoPlayer(wf);
      }
      wf.editingPostId = "";
      if (isBoardSubTab(wf.subTab)) subscribeVisiblePostLikes();
      else unsubscribeAllVisiblePostLikes();
      if (navigateTo) {
        navigateTo("women-farmer", { section: wf.subTab });
      } else {
        renderActiveView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    // 3. Legacy area action routing (kept backwards compatible + history-aware)
    if (target.dataset.wfAreaAction) {
      const action = target.dataset.wfAreaAction;
      const val = target.dataset.wfAreaValue || "";
      if (action === "wf-schemes") {
        wf.subTab = "schemes";
        wf.schemeGroup = "AGRI";
        wf.schemeMode = val || "ALL";
        wf.schemeCategory = "ALL";
        unsubscribeAllVisiblePostLikes();
        if (navigateTo) navigateTo("women-farmer", { section: "schemes" });
        else renderActiveView();
      } else if (action === "wf-scheme-cat") {
        wf.subTab = "schemes";
        wf.schemeGroup = "AGRI";
        wf.schemeMode = "ALL";
        wf.schemeCategory = val || "ALL";
        unsubscribeAllVisiblePostLikes();
        if (navigateTo) navigateTo("women-farmer", { section: "schemes" });
        else renderActiveView();
      } else if (action === "wf-scheme-detail") {
        wf.subTab = "schemes";
        wf.selectedSchemeId = val || "";
        unsubscribeAllVisiblePostLikes();
        if (navigateTo) navigateTo("women-farmer", { section: "schemes" });
        else renderActiveView();
      } else if (action === "wf-discussion") {
        wf.subTab = val === "SUCCESS_STORIES" ? "stories" : "discussion";
        wf.discussionCategory = val || "ALL";
        if (navigateTo) navigateTo("women-farmer", { section: wf.subTab });
        else renderActiveView();
        subscribeVisiblePostLikes();
      } else if (action === "wf-rights") {
        wf.subTab = "helpline";
        unsubscribeAllVisiblePostLikes();
        if (navigateTo) navigateTo("women-farmer", { section: "helpline" });
        else renderActiveView();
      } else if (action === "route" && val) {
        unsubscribeAllVisiblePostLikes();
        navigateTo(val, { fromZone: "women-farmer" });
      }
      return;
    }

    // 4. Scheme group (Agriculture vs Non-Agriculture Rural), mode, reset & inline detail
    if (target.dataset.wfSchemeGroup) {
      wf.schemeGroup = target.dataset.wfSchemeGroup === "NON_AGRI" ? "NON_AGRI" : "AGRI";
      wf.selectedSchemeId = "";
      wf.schemeSearch = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfSchemeMode) {
      wf.schemeMode = target.dataset.wfSchemeMode;
      wf.selectedSchemeId = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfNonagriMode) {
      wf.nonAgriMode = target.dataset.wfNonagriMode;
      wf.selectedSchemeId = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfResetSchemeFilters) {
      wf.schemeMode = "WB_PRIORITY";
      wf.nonAgriMode = "ALL";
      wf.schemeState = "ALL";
      wf.schemeCategory = "ALL";
      wf.schemeSearch = "";
      wf.selectedSchemeId = "";
      renderActiveView();
      return;
    }

    // 4B. Official Helpline category filter
    if (target.dataset.wfHelplineCat) {
      wf.helplineCategory = target.dataset.wfHelplineCat;
      renderActiveView();
      return;
    }

    // 4C. Women Agriculture Training internal sub-toggle (guides vs videos)
    if (target.dataset.wfTrainingTab) {
      if (wf.activeVideoUrl || wf.activeVideoId) {
        closeActiveVideoPlayer(wf);
      }
      wf.trainingSubTab = target.dataset.wfTrainingTab === "videos" ? "videos" : "guides";
      renderActiveView();
      return;
    }

    // 4D. Expert Guidance category & advisor picker
    if (target.dataset.wfExpertCat) {
      wf.expertCategory = target.dataset.wfExpertCat;
      wf.selectedExpertProfId = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfSelectAdvisor) {
      wf.selectedExpertProfId = target.dataset.wfSelectAdvisor;
      renderActiveView();
      document.getElementById("wfExpertForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // 5. Open full 15-field bilingual Scheme Detail inline right inside Women Farmer Zone
    if (target.dataset.wfOpenSchemeDetail) {
      wf.subTab = "schemes";
      wf.selectedSchemeId = target.dataset.wfOpenSchemeDetail;
      renderActiveView();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (target.dataset.wfCloseSchemeDetail) {
      wf.selectedSchemeId = "";
      renderActiveView();
      return;
    }

    // 5B. Learning Centre pillar filter & reset
    if (target.dataset.wfLearningPillar) {
      wf.learningPillar = target.dataset.wfLearningPillar;
      renderActiveView();
      return;
    }
    if (target.dataset.wfResetLearning) {
      wf.learningPillar = "ALL";
      wf.learningSearch = "";
      renderActiveView();
      return;
    }

    // 5C. YouTube Learning Library category filter, reset & safe inline video modal
    if (target.dataset.wfVideoCat) {
      wf.videoCategory = target.dataset.wfVideoCat;
      renderActiveView();
      return;
    }
    if (target.dataset.wfResetVideos) {
      wf.videoCategory = "ALL";
      wf.videoLanguage = "ALL";
      wf.videoSearch = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfPlayVideo !== undefined) {
      const rawUrl = target.dataset.wfPlayVideo || "";
      const rawId = target.dataset.wfPlayVideoId || "";
      const yt = resolveVideoYouTubeInfo({ youtubeUrl: rawUrl, videoId: rawId });

      wf.activeVideoUrl = yt.ok ? (yt.watchUrl || yt.canonicalUrl) : rawUrl;
      wf.activeVideoId = yt.ok ? (yt.videoId || yt.playlistId || "") : rawId;
      wf.activeVideoTitle = target.dataset.wfPlayTitle || "Women Farmer Educational Video";
      wf.activeVideoThumb = target.dataset.wfPlayThumb || (yt.ok ? yt.thumbnailUrl : "");
      wf.activeVideoPrivacyEmbed = false;
      wf.activeVideoStatus = yt.ok ? "CHECKING" : "INVALID";
      wf.activeVideoStatusReason = yt.ok ? "" : (yt.error || "Invalid YouTube link.");
      renderActiveView();

      if (yt.ok && yt.watchUrl) {
        const seq = ++activeVideoCheckSeq;
        checkYouTubeVideoEmbeddability(yt.watchUrl).then((check) => {
          if (seq !== activeVideoCheckSeq) return;
          if (!wf.activeVideoUrl && !wf.activeVideoId) return;
          wf.activeVideoStatus = check.status || "UNKNOWN";
          wf.activeVideoStatusReason = check.reason || "";
          if (check.status === "EMBED_DISABLED" || check.status === "UNAVAILABLE") {
            renderActiveView();
          }
        });
      }
      return;
    }
    if (target.dataset.wfToggleVideoEmbed) {
      wf.activeVideoPrivacyEmbed = !wf.activeVideoPrivacyEmbed;
      renderActiveView();
      return;
    }
    if (target.dataset.wfForceEmbed) {
      wf.activeVideoStatus = "EMBEDDABLE";
      wf.activeVideoStatusReason = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfCloseVideo) {
      closeActiveVideoPlayer(wf);
      renderActiveView();
      return;
    }

    // 6. Discussion category filter
    if (target.dataset.wfDiscCat) {
      wf.discussionCategory = target.dataset.wfDiscCat;
      renderActiveView();
      subscribeVisiblePostLikes();
      return;
    }

    // 6B. Phase 4: Women Success Stories controls (Add / Edit / Read / Delete / Draft / Admin Quick Mod)
    if (target.dataset.wfOpenStoryForm) {
      if (!state.user) { openAuthModal(); return; }
      if (wf.editingStoryId) {
        wf.editingStoryId = "";
        wf.storyFormOpen = true;
      } else {
        wf.storyFormOpen = !wf.storyFormOpen;
      }
      clearPendingStoryImage(wf, false);
      wf.storyFeedback = null;
      renderActiveView();
      if (wf.storyFormOpen) {
        document.getElementById("wfStoryForm")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    if (target.dataset.wfCancelStoryForm) {
      wf.storyFormOpen = false;
      wf.editingStoryId = "";
      clearPendingStoryImage(wf, false);
      renderActiveView();
      return;
    }

    if (target.dataset.wfDismissStoryFeedback) {
      wf.storyFeedback = null;
      renderActiveView();
      return;
    }

    if (target.dataset.wfStoryStatus) {
      wf.storyStatusFilter = target.dataset.wfStoryStatus;
      renderActiveView();
      return;
    }

    if (target.dataset.wfReadStory) {
      wf.readingStoryId = target.dataset.wfReadStory;
      renderActiveView();
      return;
    }

    if (target.dataset.wfCloseStoryReader) {
      wf.readingStoryId = "";
      renderActiveView();
      return;
    }

    if (target.dataset.wfOpenAdminStories) {
      if (!state.isAdmin) return;
      if (!state.womenCms) state.womenCms = {};
      state.womenCms.section = "stories-admin";
      state.adminSubTab = "women-cms";
      navigateTo("admin");
      return;
    }

    if (target.dataset.wfEditStory) {
      if (!state.user) { openAuthModal(); return; }
      const story = findAccessibleStoryById(target.dataset.wfEditStory);
      if (!story) {
        showToast("Story not found.", true);
        return;
      }
      const isOwner = story.authorId === state.user.uid;
      if (!isOwner && !state.isAdmin) {
        showToast("You can only edit your own submitted success stories.", true);
        return;
      }
      wf.readingStoryId = "";
      wf.editingStoryId = story.id;
      wf.storyFormOpen = true;
      wf.storyFeedback = null;
      clearPendingStoryImage(wf, false);
      renderActiveView();
      document.getElementById("wfStoryForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.dataset.wfClearStoryImage) {
      clearPendingStoryImage(wf, true);
      const fileInput = document.getElementById("wfStoryImageInput");
      if (fileInput) fileInput.value = "";
      renderActiveView();
      return;
    }

    if (target.dataset.wfStorySaveDraft) {
      const intentInput = document.getElementById("wfStorySubmitIntent");
      if (intentInput) intentInput.value = "DRAFT";
      const form = document.getElementById("wfStoryForm");
      if (form) form.requestSubmit();
      return;
    }

    if (target.dataset.wfDelStory) {
      if (!state.user) { openAuthModal(); return; }
      const story = findAccessibleStoryById(target.dataset.wfDelStory);
      if (!story) return;
      const isOwner = story.authorId === state.user.uid;
      if (!isOwner && !state.isAdmin) {
        showToast("You can only delete your own submitted success stories.", true);
        return;
      }
      if (!confirm("Delete this success story permanently?")) return;
      try {
        await firebaseService.deleteCommunityPost(story.id);
        if (story.imagePath) {
          await firebaseService.deleteWomenStoryImage(story.imagePath);
        }
        if (wf.editingStoryId === story.id) {
          wf.editingStoryId = "";
          wf.storyFormOpen = false;
        }
        if (wf.readingStoryId === story.id) wf.readingStoryId = "";
        wf.storyFeedback = { text: "Success story deleted.", isError: false };
        showToast("Success story deleted.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to delete success story.", true);
      }
      return;
    }

    if (target.dataset.wfAdminStoryMod) {
      if (!state.user || !state.isAdmin) return;
      const storyId = target.dataset.wfAdminStoryMod;
      const nextMod = target.dataset.nextMod === "REJECTED" ? "REJECTED" : "APPROVED";
      let note = "";
      if (nextMod === "REJECTED") {
        const entered = prompt("Optional feedback note for the author (leave blank to reject without note):", "");
        if (entered === null) return; // Admin cancelled
        note = entered.trim();
      }
      try {
        await firebaseService.moderateWomenSuccessStory(state.user.uid, storyId, {
          moderationStatus: nextMod,
          status: nextMod === "APPROVED" ? "ACTIVE" : "HIDDEN",
          moderationNote: note
        });
        showToast(nextMod === "APPROVED" ? "Success story approved & published publicly!" : "Story marked as Rejected / Changes Requested.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to update story moderation status.", true);
      }
      return;
    }

    // 7. Toggle per-user like / support on a post
    if (target.dataset.wfLikePost) {
      if (!state.user) {
        openAuthModal();
        return;
      }
      const postId = target.dataset.wfLikePost;
      const alreadyLiked = target.dataset.wfLiked === "1";
      try {
        await firebaseService.togglePostLike(postId, state.user.uid, alreadyLiked, "SUPPORT");
        firebaseService.subscribePostLikes(postId, (likes) => {
          wf.likesByPost[postId] = likes;
          if (state.route === "women-farmer") renderActiveView({ fromLiveUpdate: true });
        });
        showToast(alreadyLiked ? "Reaction removed." : "Marked helpful & supportive!");
      } catch (err) {
        showToast(err.message || "Unable to update reaction.", true);
      }
      return;
    }

    // 8. Expand / collapse threaded comments & replies
    if (target.dataset.wfToggleComments) {
      const postId = target.dataset.wfToggleComments;
      if (wf.expandedPostIds[postId]) {
        delete wf.expandedPostIds[postId];
        firebaseService.unsubscribePostComments(postId);
      } else {
        openPostComments(postId);
      }
      renderActiveView();
      return;
    }

    // 9. Edit own post
    if (target.dataset.wfEditPost) {
      const postId = target.dataset.wfEditPost;
      const post = (state.communityPosts || []).find((p) => p.id === postId);
      if (post && state.user && post.authorId === state.user.uid) {
        wf.editingPostId = post.id;
        renderActiveView();
        (document.getElementById("wfPostForm") || document.getElementById("wfStoryForm"))
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    if (target.dataset.wfCancelEditPost) {
      wf.editingPostId = "";
      renderActiveView();
      return;
    }

    // 10. Delete own post (or Admin delete)
    if (target.dataset.wfDelPost) {
      if (!state.user) { openAuthModal(); return; }
      const postId = target.dataset.wfDelPost;
      if (!confirm("Delete this discussion post permanently?")) return;
      try {
        await firebaseService.deleteCommunityPost(postId);
        if (wf.editingPostId === postId) wf.editingPostId = "";
        delete wf.expandedPostIds[postId];
        delete wf.commentsByPost[postId];
        delete wf.likesByPost[postId];
        firebaseService.unsubscribePostComments(postId);
        firebaseService.unsubscribePostLikes(postId);
        showToast("Discussion post deleted.");
        renderActiveView();
      } catch (err) {
        showToast(err.message || "Unable to delete post.", true);
      }
      return;
    }

    // 11. Moderator Hide / Restore post (Admin only)
    if (target.dataset.wfModPost) {
      if (!state.isAdmin) return;
      try {
        await firebaseService.moderateCommunityPost(target.dataset.wfModPost, target.dataset.wfModStatus);
        showToast(target.dataset.wfModStatus === "HIDDEN" ? "Post hidden by moderator." : "Post restored.");
      } catch (err) {
        showToast(err.message || "Moderation failed.", true);
      }
      return;
    }

    // 12. Report inappropriate post
    if (target.dataset.wfReportPost) {
      if (!state.user) { openAuthModal(); return; }
      const post = (state.communityPosts || []).find((p) => p.id === target.dataset.wfReportPost);
      const reason = prompt("Why are you reporting this post? (Spam, abuse, misinformation, personal data, etc.)");
      if (post && reason && reason.trim().length >= 3) {
        try {
          await firebaseService.reportCommunityPost(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Member",
            post,
            reason
          );
          showToast("Report submitted to Admin Moderation.");
        } catch (err) {
          showToast(err.message || "Unable to submit report.", true);
        }
      }
      return;
    }

    // 13. Reply to comment
    if (target.dataset.wfReplyComment) {
      if (!state.user) { openAuthModal(); return; }
      wf.replyingTo = {
        postId: target.dataset.wfReplyComment,
        commentId: target.dataset.wfParentId || "",
        authorName: target.dataset.wfParentAuthor || "Member"
      };
      openPostComments(wf.replyingTo.postId);
      renderActiveView();
      return;
    }
    if (target.dataset.wfCancelReply) {
      wf.replyingTo = null;
      renderActiveView();
      return;
    }

    // 14. Edit own comment
    if (target.dataset.wfEditComment) {
      if (!state.user) { openAuthModal(); return; }
      wf.editingComment = {
        postId: target.dataset.wfEditComment,
        commentId: target.dataset.wfCommentId || ""
      };
      renderActiveView();
      return;
    }
    if (target.dataset.wfCancelEditComment) {
      wf.editingComment = null;
      renderActiveView();
      return;
    }

    // 15. Delete own comment (or Admin delete)
    if (target.dataset.wfDelComment) {
      if (!state.user) { openAuthModal(); return; }
      const postId = target.dataset.wfDelComment;
      const commentId = target.dataset.wfCommentId;
      if (!confirm("Delete this comment?")) return;
      try {
        await firebaseService.deletePostComment(postId, commentId);
        if (wf.editingComment?.commentId === commentId) wf.editingComment = null;
        showToast("Comment deleted.");
      } catch (err) {
        showToast(err.message || "Unable to delete comment.", true);
      }
      return;
    }

    // 16. Moderator Hide / Restore comment (Admin only)
    if (target.dataset.wfModComment) {
      if (!state.isAdmin) return;
      try {
        await firebaseService.moderatePostComment(
          target.dataset.wfModComment,
          target.dataset.wfCommentId,
          target.dataset.wfModStatus
        );
        showToast(target.dataset.wfModStatus === "HIDDEN" ? "Comment hidden by moderator." : "Comment restored.");
      } catch (err) {
        showToast(err.message || "Unable to moderate comment.", true);
      }
      return;
    }

    // 17. Report inappropriate comment
    if (target.dataset.wfReportComment) {
      if (!state.user) { openAuthModal(); return; }
      const postId = target.dataset.wfReportComment;
      const commentId = target.dataset.wfCommentId;
      const comment = (wf.commentsByPost[postId] || []).find((c) => c.id === commentId);
      const reason = prompt("Why are you reporting this comment? (Spam, abuse, misinformation, etc.)");
      if (comment && reason && reason.trim().length >= 3) {
        try {
          await firebaseService.reportCommunityComment(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Member",
            postId,
            comment,
            reason
          );
          showToast("Comment report submitted to Admin Moderation.");
        } catch (err) {
          showToast(err.message || "Unable to submit report.", true);
        }
      }
      return;
    }
  });

  // INPUT & CHANGE EVENTS (Caret-preserving bilingual search + State/Category dropdowns)
  document.addEventListener("input", (e) => {
    const wf = ensureWfState();
    if (e.target.id === "wfSchemeSearch") {
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      wf.schemeSearch = e.target.value;
      renderSearchPreservingFocus("wfSchemeSearch", start, end);
      return;
    }
    if (e.target.id === "wfDiscussionSearch") {
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      wf.discussionSearch = e.target.value;
      renderSearchPreservingFocus("wfDiscussionSearch", start, end);
      return;
    }
    if (e.target.id === "wfStorySearch") {
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      wf.storySearch = e.target.value;
      renderSearchPreservingFocus("wfStorySearch", start, end);
      return;
    }
    if (e.target.id === "wfStoryBody") {
      const counter = document.getElementById("wfStoryBodyCount");
      if (counter) counter.textContent = `${e.target.value.length} / 3000`;
      return;
    }
    if (e.target.id === "wfLearningSearch") {
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      wf.learningSearch = e.target.value;
      renderSearchPreservingFocus("wfLearningSearch", start, end);
      return;
    }
    if (e.target.id === "wfVideoSearch") {
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      wf.videoSearch = e.target.value;
      renderSearchPreservingFocus("wfVideoSearch", start, end);
      return;
    }
  });

  document.addEventListener("change", (e) => {
    const wf = ensureWfState();
    if (e.target.id === "wfSchemeState") {
      wf.schemeState = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "wfSchemeCategory") {
      wf.schemeCategory = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "wfVideoLanguage") {
      wf.videoLanguage = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "wfStoryCategoryFilter") {
      wf.storyCategoryFilter = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "wfStoryImageInput") {
      const file = e.target.files?.[0] || null;
      if (!file) {
        clearPendingStoryImage(wf, false);
        renderActiveView();
        return;
      }
      const check = validateStoryImageFile(file);
      if (!check.ok) {
        pendingStoryImageFile = null;
        wf.storyImageError = check.error;
        e.target.value = "";
        showToast(check.error, true);
        renderActiveView();
        return;
      }
      if (wf.storyPendingPreviewUrl && wf.storyPendingPreviewUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(wf.storyPendingPreviewUrl); } catch (_) {}
      }
      pendingStoryImageFile = file;
      wf.storyImageRemoved = false;
      wf.storyImageError = "";
      wf.storyPendingFileName = file.name;
      try {
        wf.storyPendingPreviewUrl = URL.createObjectURL(file);
      } catch (_) {
        wf.storyPendingPreviewUrl = "";
      }
      // Re-render preview while preserving currently typed values in the form
      const snapshot = {
        title: document.getElementById("wfStoryTitle")?.value ?? "",
        authorName: document.getElementById("wfStoryAuthorName")?.value ?? "",
        location: document.getElementById("wfStoryLocation")?.value ?? "",
        storyCategory: document.getElementById("wfStoryCategory")?.value ?? "CROP_FARMING",
        body: document.getElementById("wfStoryBody")?.value ?? ""
      };
      renderActiveView();
      const restore = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
      restore("wfStoryTitle", snapshot.title);
      restore("wfStoryAuthorName", snapshot.authorName);
      restore("wfStoryLocation", snapshot.location);
      restore("wfStoryCategory", snapshot.storyCategory);
      restore("wfStoryBody", snapshot.body);
      const cnt = document.getElementById("wfStoryBodyCount");
      if (cnt) cnt.textContent = `${snapshot.body.length} / 3000`;
      return;
    }
  });

  // SUBMIT EVENTS (Create/Edit Post, Add Comment/Reply, Edit Comment)
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    const wf = ensureWfState();

    // Create / Edit Women Farmer Discussion Post
    if (form.id === "wfPostForm") {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      const editId = document.getElementById("wfPostEditId")?.value || "";
      const category = document.getElementById("wfPostCategory")?.value || "GENERAL";
      const district = document.getElementById("wfPostDistrict")?.value?.trim() || "";
      const title = document.getElementById("wfPostTitle")?.value?.trim() || "";
      const body = document.getElementById("wfPostBody")?.value?.trim() || "";
      if (title.length < 3 || body.length < 5) {
        showToast("Please enter a title (min 3 chars) and message (min 5 chars).", true);
        return;
      }

      await withBusySubmit(form, async () => {
        try {
          await firebaseService.saveCommunityPost(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Women Farmer Member",
            {
              board: "WOMEN_FARMER",
              topic: "FARM_TALK",
              collegeGroup: "Women Farmer Zone",
              category,
              district,
              title,
              body
            },
            editId
          );
          wf.editingPostId = "";
          form.reset();
          showToast(editId ? "Discussion post updated!" : "Discussion published to Women Farmer Board!");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to save discussion post.", true);
        }
      });
      return;
    }

    // Create / Edit Women Success Story (Phase 4: User Contribution, Image Upload & Moderation)
    if (form.id === "wfStoryForm") {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      if (storySubmitLocked) return;

      const intentInput = document.getElementById("wfStorySubmitIntent");
      const saveAsDraft = (intentInput?.value || "SUBMIT") === "DRAFT";
      if (intentInput) intentInput.value = "SUBMIT";

      const editId = document.getElementById("wfStoryEditId")?.value?.trim() || "";
      const existingDoc = editId ? findAccessibleStoryById(editId) : null;

      if (editId && existingDoc && !state.isAdmin && existingDoc.authorId !== state.user.uid) {
        showToast("You can only edit your own submitted success stories.", true);
        return;
      }

      const rawInput = {
        title: document.getElementById("wfStoryTitle")?.value || "",
        authorName: document.getElementById("wfStoryAuthorName")?.value || state.userProfile?.displayName || state.user.displayName || "",
        location: document.getElementById("wfStoryLocation")?.value || "",
        storyCategory: document.getElementById("wfStoryCategory")?.value || "CROP_FARMING",
        body: document.getElementById("wfStoryBody")?.value || ""
      };

      const check = validateWomenSuccessStoryInput(rawInput, { allowShortLegacyBody: Boolean(editId) });
      if (!check.ok) {
        wf.storyFeedback = { text: check.error, isError: true };
        showToast(check.error, true);
        return;
      }

      if (pendingStoryImageFile) {
        const imgCheck = validateStoryImageFile(pendingStoryImageFile);
        if (!imgCheck.ok) {
          wf.storyImageError = imgCheck.error;
          showToast(imgCheck.error, true);
          return;
        }
      }

      storySubmitLocked = true;
      await withBusySubmit(form, async () => {
        try {
          let imageUrl = wf.storyImageRemoved ? "" : (existingDoc?.imageUrl || "");
          let imagePath = wf.storyImageRemoved ? "" : (existingDoc?.imagePath || "");
          const oldImagePathToDelete = (wf.storyImageRemoved || pendingStoryImageFile) ? (existingDoc?.imagePath || "") : "";

          if (pendingStoryImageFile) {
            const uploaded = await firebaseService.uploadWomenStoryImage(state.user.uid, pendingStoryImageFile);
            imageUrl = uploaded.imageUrl;
            imagePath = uploaded.imagePath;
          }

          const res = await firebaseService.saveWomenSuccessStory(
            state.user.uid,
            {
              ...check.cleaned,
              imageUrl,
              imagePath,
              saveAsDraft,
              moderationStatus: state.isAdmin
                ? (saveAsDraft ? "DRAFT" : "APPROVED")
                : (saveAsDraft ? "DRAFT" : "PENDING")
            },
            {
              isAdmin: Boolean(state.isAdmin),
              editId,
              existingDoc
            }
          );

          if (oldImagePathToDelete && oldImagePathToDelete !== imagePath) {
            await firebaseService.deleteWomenStoryImage(oldImagePathToDelete);
          }

          clearPendingStoryImage(wf, false);
          wf.editingStoryId = "";
          wf.storyFormOpen = false;
          if (!state.isAdmin && !saveAsDraft) {
            wf.storyStatusFilter = "MINE";
          } else if (saveAsDraft) {
            wf.storyStatusFilter = "MINE";
          }

          const msg = state.isAdmin
            ? (saveAsDraft ? "Success story saved as Draft." : (editId ? "Success story updated & published!" : "Success story published!"))
            : (saveAsDraft
                ? "Your success story has been saved as a private Draft under My Stories."
                : (editId
                    ? "Your success story updates were saved and submitted for Admin approval."
                    : "Thank you! Your success story has been submitted for Admin approval. You can view or edit it under My Stories."));

          wf.storyFeedback = { text: msg, isError: false };
          showToast(msg);
          renderActiveView();
          return res;
        } catch (err) {
          const errMsg = err?.message || "Unable to save success story. Your text has been preserved — please retry.";
          wf.storyFeedback = { text: errMsg, isError: true };
          showToast(errMsg, true);
        } finally {
          storySubmitLocked = false;
        }
      });
      return;
    }

    // Submit Expert Guidance Question (reuses existing real doubt-thread / advisor system)
    if (form.id === "wfExpertForm") {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      const profId = document.getElementById("wfExpertProfSelect")?.value || "";
      const prof = (state.professors || []).find((p) => p.id === profId);
      if (!prof) {
        showToast("Please select a configured advisor.", true);
        return;
      }
      const title = document.getElementById("wfExpertTitle")?.value?.trim() || "";
      const text = document.getElementById("wfExpertMessage")?.value?.trim() || "";
      if (title.length < 3 || text.length < 5) {
        showToast("Please enter a clear subject and question.", true);
        return;
      }
      const senderName = state.userProfile?.displayName || state.user.displayName || "Women Farmer";
      const categoryKey = `WF_${wf.expertCategory || "AGRICULTURE"}`;

      await withBusySubmit(form, async () => {
        try {
          const sent = await firebaseService.sendDoubtMessage({
            uid: state.user.uid,
            professor: prof,
            studentId: state.user.uid,
            studentName: senderName,
            studentSemester: 0,
            senderRole: "STUDENT",
            senderName,
            text,
            imageBase64: "",
            serviceType: "FARMER_ADVISOR",
            questionTitle: title,
            questionCategory: categoryKey,
            contactInfo: ""
          });

          form.reset();

          if (sent.hasConfiguredProfessorEmail) {
            const emailRes = await firebaseService.triggerProfessorEmailDelivery({
              chatId: sent.chatId,
              messageId: sent.messageId,
              professorId: prof.id,
              serviceType: "FARMER_ADVISOR",
              senderName,
              contactInfo: "",
              questionTitle: title,
              questionCategory: categoryKey,
              questionText: text,
              hasAttachment: false
            });
            showToast(emailRes.ok
              ? `Question saved & emailed directly to ${prof.name}!`
              : `Question saved for ${prof.name}! (Visible in Advisor Dashboard)`
            );
          } else {
            showToast(`Question sent to ${prof.name}!`);
          }

          if (typeof openConsultationRoom === "function") {
            openConsultationRoom({
              professor: prof,
              studentId: state.user.uid,
              studentName: senderName,
              studentSemester: 0,
              asProfessor: false,
              serviceType: "FARMER_ADVISOR",
              chatIdOverride: sent.chatId,
              questionTitle: title
            });
          } else {
            renderActiveView();
          }
        } catch (err) {
          showToast(err.message || "Unable to send question to advisor.", true);
        }
      });
      return;
    }

    // Add Comment or Reply
    if (form.dataset.wfCommentForm) {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      const postId = form.dataset.wfCommentForm;
      const bodyInput = form.querySelector("input[name='body'], textarea[name='body']");
      const parentInput = form.querySelector("input[name='parentCommentId']");
      const body = bodyInput?.value?.trim() || "";
      const parentCommentId = parentInput?.value?.trim() || "";
      if (!body) return;

      await withBusySubmit(form, async () => {
        try {
          await firebaseService.savePostComment(
            postId,
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Member",
            { body, parentCommentId },
            ""
          );
          wf.replyingTo = null;
          if (bodyInput) bodyInput.value = "";
          showToast(parentCommentId ? "Reply added!" : "Comment posted!");
        } catch (err) {
          showToast(err.message || "Unable to post comment.", true);
        }
      });
      return;
    }

    // Save Edited Comment
    if (form.dataset.wfEditCommentForm) {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      const postId = form.dataset.wfEditCommentForm;
      const commentId = form.dataset.wfCommentId;
      const bodyInput = form.querySelector("textarea[name='body']");
      const body = bodyInput?.value?.trim() || "";
      if (!body) return;

      await withBusySubmit(form, async () => {
        try {
          await firebaseService.savePostComment(
            postId,
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Member",
            { body },
            commentId
          );
          wf.editingComment = null;
          showToast("Comment updated!");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to update comment.", true);
        }
      });
      return;
    }
  });

  // Close video player or full story reader modal cleanly when user presses Escape
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const wf = state.womenFarmer;
    if (!wf) return;
    if (wf.readingStoryId) {
      wf.readingStoryId = "";
      renderActiveView();
      return;
    }
    if (wf.activeVideoUrl || wf.activeVideoId) {
      closeActiveVideoPlayer(wf);
      renderActiveView();
    }
  });
}
