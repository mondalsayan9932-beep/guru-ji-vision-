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
import { filterWomenDiscussions } from "./women-farmer-data.js";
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

  // CLICK EVENTS
  document.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-wf-lang], [data-wf-tab], [data-wf-area-action], [data-wf-scheme-group], [data-wf-scheme-mode], " +
      "[data-wf-nonagri-mode], [data-wf-reset-scheme-filters], [data-wf-open-scheme-detail], [data-wf-close-scheme-detail], " +
      "[data-wf-helpline-cat], [data-wf-training-tab], [data-wf-expert-cat], [data-wf-select-advisor], " +
      "[data-wf-learning-pillar], [data-wf-reset-learning], [data-wf-video-cat], [data-wf-reset-videos], " +
      "[data-wf-play-video], [data-wf-close-video], [data-wf-toggle-video-embed], [data-wf-force-embed], " +
      "[data-wf-disc-cat], " +
      "[data-wf-like-post], [data-wf-toggle-comments], [data-wf-edit-post], [data-wf-cancel-edit-post], " +
      "[data-wf-del-post], [data-wf-mod-post], [data-wf-report-post], [data-wf-reply-comment], " +
      "[data-wf-cancel-reply], [data-wf-edit-comment], [data-wf-cancel-edit-comment], " +
      "[data-wf-del-comment], [data-wf-mod-comment], [data-wf-report-comment]"
    );
    // Allow clicking directly on the dark video modal backdrop to close playback cleanly
    if (!target && e.target?.dataset?.wfVideoBackdrop) {
      const wf = ensureWfState();
      if (wf.activeVideoUrl || wf.activeVideoId) {
        closeActiveVideoPlayer(wf);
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

    // 2. Sub-tab switcher (with legacy alias normalization & clean section isolation)
    if (target.dataset.wfTab) {
      const nextRaw = target.dataset.wfTab;
      if (nextRaw === "videos") {
        wf.subTab = "training";
        wf.trainingSubTab = "videos";
      } else if (nextRaw === "learning") {
        wf.subTab = "training";
        wf.trainingSubTab = "guides";
      } else if (nextRaw === "rights") {
        wf.subTab = "helpline";
      } else {
        wf.subTab = nextRaw;
      }
      if (wf.subTab !== "expert") {
        state.activeDoubtChat = null;
      }
      if (wf.activeVideoUrl || wf.activeVideoId) {
        closeActiveVideoPlayer(wf);
      }
      wf.editingPostId = "";
      renderActiveView();
      if (isBoardSubTab(wf.subTab)) subscribeVisiblePostLikes();
      else unsubscribeAllVisiblePostLikes();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // 3. Legacy area action routing (kept backwards compatible)
    if (target.dataset.wfAreaAction) {
      const action = target.dataset.wfAreaAction;
      const val = target.dataset.wfAreaValue || "";
      if (action === "wf-schemes") {
        wf.subTab = "schemes";
        wf.schemeGroup = "AGRI";
        wf.schemeMode = val || "ALL";
        wf.schemeCategory = "ALL";
        unsubscribeAllVisiblePostLikes();
        renderActiveView();
      } else if (action === "wf-scheme-cat") {
        wf.subTab = "schemes";
        wf.schemeGroup = "AGRI";
        wf.schemeMode = "ALL";
        wf.schemeCategory = val || "ALL";
        unsubscribeAllVisiblePostLikes();
        renderActiveView();
      } else if (action === "wf-scheme-detail") {
        wf.subTab = "schemes";
        wf.selectedSchemeId = val || "";
        unsubscribeAllVisiblePostLikes();
        renderActiveView();
      } else if (action === "wf-discussion") {
        wf.subTab = val === "SUCCESS_STORIES" ? "stories" : "discussion";
        wf.discussionCategory = val || "ALL";
        renderActiveView();
        subscribeVisiblePostLikes();
      } else if (action === "wf-rights") {
        wf.subTab = "helpline";
        unsubscribeAllVisiblePostLikes();
        renderActiveView();
      } else if (action === "route" && val) {
        unsubscribeAllVisiblePostLikes();
        state.lastZone = "women-farmer";
        navigateTo(val);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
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
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.womenFarmer?.activeVideoUrl) {
      state.womenFarmer.activeVideoUrl = "";
      state.womenFarmer.activeVideoTitle = "";
      renderActiveView();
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

    // Create / Edit Women Success Story (reuses WOMEN_FARMER + SUCCESS_STORIES)
    if (form.id === "wfStoryForm") {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      const editId = document.getElementById("wfStoryEditId")?.value || "";
      const district = document.getElementById("wfStoryDistrict")?.value?.trim() || "";
      const title = document.getElementById("wfStoryTitle")?.value?.trim() || "";
      const body = document.getElementById("wfStoryBody")?.value?.trim() || "";
      if (title.length < 3 || body.length < 5) {
        showToast("Please enter a story headline (min 3 chars) and story text (min 5 chars).", true);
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
              category: "SUCCESS_STORIES",
              district,
              title,
              body
            },
            editId
          );
          wf.editingPostId = "";
          form.reset();
          showToast(editId ? "Success story updated!" : "Success story published!");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to save success story.", true);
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

  // Close video modal cleanly when user presses Escape
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const wf = state.womenFarmer;
    if (wf && (wf.activeVideoUrl || wf.activeVideoId)) {
      closeActiveVideoPlayer(wf);
      renderActiveView();
    }
  });
}
