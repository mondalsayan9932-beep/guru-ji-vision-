// ============================================================================
// Guru Ji Vision — Firebase v10 Modular CDN Data & Authentication Layer
// Preserves exact Firestore collections, field schemas, and security rules
// from com.aistudio.gurujivision.v2prod (ZERO weakening of firestore.rules)
// ============================================================================

import {
  FIREBASE_CONFIG,
  FIRESTORE_DATABASE_ID,
  FOUNDER_EMAIL,
  OFFICIAL_FACULTY,
  KNOWN_FACULTY_EMAILS,
  DEFAULT_APP_SETTINGS
} from "./config.js";
import { buildDoubtChatId, getTimestampMs, isValidGoogleMeetUrl, parseMeetingEpochMs } from "./calculators.js";
import { normalizeYouTubeUrlForSave } from "./edu-cms-utils.js";
import {
  buildScopedBudgetPayload,
  buildScopedTransactionPayload,
  classifyLegacyBudget,
  getAllowedFinancialProfiles,
  getBudgetCollectionName,
  getTransactionCollectionName,
  normalizeProfileType
} from "./money-profile-utils.js";
import {
  buildZoneFinancialBudgetPayload,
  buildZoneFinancialTransactionPayload,
  classifyLegacyMoneyTransactionStrict,
  isDedicatedZoneFinancialLedger,
  normalizeCommonZoneId
} from "./common-zone-utils.js";
import {
  CONTENT_MANAGER_STATUSES,
  VALID_CM_STATUS_LIST,
  isValidGmailOrEmail,
  normalizeActionPermissionMap,
  normalizeCategoryPermissionMap,
  normalizeGmailAddress
} from "./content-permissions.js";
import {
  buildMergedShopPayload,
  computeSyncUpsertPlan
} from "./women-nearby-sync.js";
import {
  DEFAULT_HOME_PROMO_BANNER,
  normalizeHomePromoBanner
} from "./iywf-banner.js";

const FB_CDN = "https://www.gstatic.com/firebasejs/10.14.1";

const REDIRECT_PENDING_KEY = "gjv_google_redirect_pending";
const REDIRECT_PENDING_TTL_MS = 5 * 60 * 1000;

class FirebaseService {
  constructor() {
    this.ready = false;
    this.app = null;
    this.auth = null;
    this.db = null;
    this.storage = null;
    this.mods = null;
    this.authInFlight = false;
    this.redirectHandled = false;
    this.lastRedirectReturnedEmpty = false;
    this.activeUnsubs = new Map();
    this.initPromise = null;
    this.authUnsub = null;
    this.authInitialized = false;
    this.publicSubScopeKey = null;
    this.nearbySubScopeKey = null;
    this.shgSubScopeKey = null;
    this.lastPublicOnUpdate = null;
    this.privateSubKey = null;
    this.financialProfileSubKey = null;
    this.activeZoneMoneySubKey = null;
    this.activeZoneMeetingsSubKey = null;
    this.activeZoneCommunitySubKey = null;
    this.migratedFinancialScopeKeys = new Set();
    this.profileSubUid = null;
    this.doubtSubKey = null;
    this.ownerTelemetrySubscribed = false;
  }

  getEffectiveFirebaseConfig() {
    const cfg = { ...FIREBASE_CONFIG };
    if (
      typeof window !== "undefined" &&
      window.GJV_USE_SAME_ORIGIN_AUTH_DOMAIN === true &&
      window.location?.protocol === "https:" &&
      window.location?.hostname
    ) {
      cfg.authDomain = window.location.hostname;
    }
    return cfg;
  }

  isMobileOrStandaloneBrowser() {
    if (typeof window === "undefined" || typeof navigator === "undefined") return false;
    const ua = navigator.userAgent || "";
    const isMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
    const isStandalone =
      Boolean(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      Boolean(navigator.standalone);
    return isMobileUa || isStandalone;
  }

  markRedirectPending() {
    try {
      sessionStorage.setItem(REDIRECT_PENDING_KEY, String(Date.now()));
    } catch (_) {}
  }

  clearRedirectPending() {
    try {
      sessionStorage.removeItem(REDIRECT_PENDING_KEY);
    } catch (_) {}
  }

  hasPendingRedirect() {
    try {
      const raw = sessionStorage.getItem(REDIRECT_PENDING_KEY);
      if (!raw) return false;
      const ts = Number(raw);
      if (!Number.isFinite(ts) || Date.now() - ts > REDIRECT_PENDING_TTL_MS) {
        sessionStorage.removeItem(REDIRECT_PENDING_KEY);
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async init(onAuthCallback, onPublicUpdate, onRedirectOutcome) {
    if (this.initPromise) {
      return this.initPromise;
    }
    this.initPromise = (async () => {
      try {
        const [appMod, authMod, fsMod, storageMod] = await Promise.all([
          import(`${FB_CDN}/firebase-app.js`),
          import(`${FB_CDN}/firebase-auth.js`),
          import(`${FB_CDN}/firebase-firestore.js`),
          import(`${FB_CDN}/firebase-storage.js`)
        ]);

        // Initialize Firebase strictly once — never create a second app instance
        const effectiveConfig = this.getEffectiveFirebaseConfig();
        this.app = appMod.getApps().length > 0 ? appMod.getApp() : appMod.initializeApp(effectiveConfig);
        this.auth = authMod.getAuth(this.app);
        this.db = fsMod.getFirestore(this.app, FIRESTORE_DATABASE_ID);
        this.storage = storageMod.getStorage(this.app);
        this.mods = { appMod, authMod, fsMod, storageMod };
        this.ready = true;

        // Persist authenticated session reliably across page refreshes & mobile tabs
        try {
          await authMod.setPersistence(this.auth, authMod.browserLocalPersistence);
        } catch (persistErr) {
          console.warn("Auth persistence fallback:", persistErr);
        }

        // Immediately subscribe to public collections so visitors see live updates without login
        if (onPublicUpdate) {
          this.subscribePublicCollections({ isAdmin: false, isSuperAdmin: false, isAuthorizedMeetingHost: false, onUpdate: onPublicUpdate });
        }

        // Process Google Sign-In redirect result strictly ONCE during app initialization
        if (!this.redirectHandled) {
          this.redirectHandled = true;
          const wasRedirectPending = this.hasPendingRedirect();
          this.clearRedirectPending();

          try {
            const redirectRes = await authMod.getRedirectResult(this.auth);
            if (redirectRes?.user) {
              this.lastRedirectReturnedEmpty = false;
              if (onRedirectOutcome) {
                onRedirectOutcome({ ok: true, user: redirectRes.user, fromRedirect: true });
              }
            } else if (wasRedirectPending && !this.auth.currentUser) {
              // Browser blocked third-party redirect storage (e.g. strict mobile/Safari cookie blocking)
              this.lastRedirectReturnedEmpty = true;
              if (onRedirectOutcome) {
                onRedirectOutcome({
                  ok: false,
                  redirectEmpty: true,
                  error: "Your browser blocked login cookies during full-page redirect. Tap 'Continue with Google' again to sign in via direct Google popup."
                });
              }
            }
          } catch (redirectErr) {
            if (onRedirectOutcome) {
              onRedirectOutcome({
                ok: false,
                code: redirectErr?.code || "",
                error: this.formatAuthError(redirectErr)
              });
            }
          }
        }

        // Attach strictly ONE onAuthStateChanged listener for the lifetime of the app
        if (typeof this.authUnsub === "function") {
          try { this.authUnsub(); } catch (_) {}
        }
        this.authUnsub = authMod.onAuthStateChanged(this.auth, async (user) => {
          this.authInitialized = true;
          if (onAuthCallback) await onAuthCallback(user);
        });
        return true;
      } catch (err) {
        console.warn("Firebase CDN unavailable; running in offline/fallback mode.", err);
        this.ready = false;
        this.authInitialized = true;
        if (onAuthCallback) await onAuthCallback(null);
        return false;
      }
    })();
    return this.initPromise;
  }

  // --------------------------------------------------------------------------
  // GOOGLE-ONLY AUTHENTICATION (Desktop Popup + Mobile Redirect + Safe Linking)
  // --------------------------------------------------------------------------
  formatAuthError(err) {
    const code = err?.code || "";
    if (code === "auth/unauthorized-domain") {
      const host = typeof window !== "undefined" ? window.location.hostname : "this domain";
      return `The domain "${host}" is not yet listed in Firebase Console → Authentication → Settings → Authorized domains. Add it in Firebase Console to enable Google Sign-In.`;
    }
    if (code === "auth/popup-blocked") {
      return "Your browser blocked the Google Sign-In popup. Switching to full-page Google Sign-In...";
    }
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      return "Google Sign-In was closed before finishing. Tap 'Continue with Google' to try again, or use the full-page redirect option below.";
    }
    if (code === "auth/network-request-failed") {
      return "Network connection error. Please check your internet connection and try again.";
    }
    if (code === "auth/account-exists-with-different-credential") {
      return "An account already exists with this email under another sign-in method. Please sign in with your existing account to link Google safely.";
    }
    if (code === "auth/credential-already-in-use") {
      return "This Google Account is already linked to another Guru Ji Vision account. Sign out and continue with that Google Account directly to preserve its data.";
    }
    if (code === "auth/provider-already-linked") {
      return "Your Google Account is already linked to this Guru Ji Vision profile.";
    }
    if (code === "auth/operation-not-allowed") {
      return "Google Sign-In is not enabled in Firebase Console → Authentication → Sign-in method → Google.";
    }
    if (code === "auth/too-many-requests") {
      return "Too many sign-in attempts from this device. Please wait a moment and try again.";
    }
    if (code === "auth/web-storage-unsupported") {
      return "Browser cookies or storage are disabled. Please enable cookies for this site and try again.";
    }
    return err?.message || "Google Sign-In could not be completed. Please try again.";
  }

  async signInWithGoogle({ forceMethod = "" } = {}) {
    if (!this.ready) {
      return { ok: false, error: "Firebase Authentication is currently offline. Please check your internet connection." };
    }
    if (this.authInFlight) {
      return { ok: false, inFlight: true, error: "Google Sign-In is already in progress. Please wait..." };
    }

    this.authInFlight = true;
    try {
      const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = this.mods.authMod;
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });

      // On Android Chrome, mobile browsers, and installed PWAs, prefer signInWithRedirect()
      // to prevent popup blocking & accidental popup closure.
      // If a previous redirect returned empty due to strict third-party cookie blocking, fall back to popup.
      const shouldUseRedirect =
        forceMethod === "redirect" ||
        (forceMethod !== "popup" && this.isMobileOrStandaloneBrowser() && !this.lastRedirectReturnedEmpty);

      if (shouldUseRedirect) {
        this.markRedirectPending();
        await signInWithRedirect(this.auth, provider);
        return { ok: true, redirecting: true };
      }

      // Desktop browsers (or popup fallback)
      try {
        const res = await signInWithPopup(this.auth, provider);
        this.lastRedirectReturnedEmpty = false;
        return { ok: true, user: res.user };
      } catch (popupErr) {
        const code = popupErr?.code || "";
        // Automatic safe redirect fallback for browser popup limitations
        if (
          code === "auth/popup-blocked" ||
          code === "auth/operation-not-supported-in-this-environment" ||
          code === "auth/web-storage-unsupported" ||
          code === "auth/internal-error"
        ) {
          this.markRedirectPending();
          await signInWithRedirect(this.auth, provider);
          return { ok: true, redirecting: true };
        }
        const offerRedirectFallback =
          code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request";
        return {
          ok: false,
          code,
          offerRedirectFallback,
          error: this.formatAuthError(popupErr)
        };
      }
    } catch (err) {
      this.clearRedirectPending();
      return { ok: false, code: err?.code || "", error: this.formatAuthError(err) };
    } finally {
      this.authInFlight = false;
    }
  }

  // Safe migration helper: allows any legacy non-Google session to link Google to the same UID
  async linkGoogleAccount() {
    if (!this.ready || !this.auth.currentUser) {
      return { ok: false, error: "Sign in first to link your Google Account." };
    }
    if (this.authInFlight) {
      return { ok: false, inFlight: true, error: "Request already in progress." };
    }

    this.authInFlight = true;
    try {
      const { GoogleAuthProvider, linkWithPopup, linkWithRedirect } = this.mods.authMod;
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });

      if (this.isMobileOrStandaloneBrowser() && !this.lastRedirectReturnedEmpty) {
        this.markRedirectPending();
        await linkWithRedirect(this.auth.currentUser, provider);
        return { ok: true, redirecting: true };
      }

      try {
        const res = await linkWithPopup(this.auth.currentUser, provider);
        return { ok: true, user: res.user };
      } catch (err) {
        const code = err?.code || "";
        if (
          code === "auth/popup-blocked" ||
          code === "auth/operation-not-supported-in-this-environment" ||
          code === "auth/web-storage-unsupported"
        ) {
          this.markRedirectPending();
          await linkWithRedirect(this.auth.currentUser, provider);
          return { ok: true, redirecting: true };
        }
        return { ok: false, code, error: this.formatAuthError(err) };
      }
    } catch (err) {
      this.clearRedirectPending();
      return { ok: false, code: err?.code || "", error: this.formatAuthError(err) };
    } finally {
      this.authInFlight = false;
    }
  }

  async signOutUser() {
    this.unsubscribePrivate();
    this.clearRedirectPending();
    this.lastRedirectReturnedEmpty = false;
    if (this.ready && this.auth.currentUser) {
      await this.mods.authMod.signOut(this.auth);
    }
  }

  // --------------------------------------------------------------------------
  // ROLE VERIFICATION (Strictly server/token/Firestore backed — zero hardcoded pass)
  // --------------------------------------------------------------------------
  async resolveUserRoles(user) {
    if (!user || !this.ready) {
      return {
        isSuperAdmin: false,
        isAdmin: false,
        facultyIdentity: { isAuthorizedProfessor: false, canHostMeetings: false, professorId: "", professorName: "", matchedByEmail: "", matchedByAccountLink: false }
      };
    }

    const emailLower = (user.email || "").trim().toLowerCase();
    const isVerifiedEmail = Boolean(user.emailVerified && emailLower);
    let idTokenClaims = {};
    try {
      const tokenRes = await user.getIdTokenResult();
      idTokenClaims = tokenRes?.claims || {};
    } catch (_) {}

    const isSuperAdmin =
      (isVerifiedEmail && emailLower === FOUNDER_EMAIL) ||
      idTokenClaims.founder === true ||
      idTokenClaims.role === "FOUNDER";

    let isAdmin = isSuperAdmin;
    if (!isAdmin) {
      try {
        const snap = await this.mods.fsMod.getDoc(this.mods.fsMod.doc(this.db, "admins", user.uid));
        isAdmin = snap.exists();
      } catch (_) {}
    }

    // Check professor identity via /professorAccounts/{uid} OR verified known faculty email
    let facultyIdentity = {
      isAuthorizedProfessor: false,
      canHostMeetings: isAdmin,
      professorId: "",
      professorName: "",
      matchedByEmail: "",
      matchedByAccountLink: false
    };

    try {
      const profAccSnap = await this.mods.fsMod.getDoc(this.mods.fsMod.doc(this.db, "professorAccounts", user.uid));
      if (profAccSnap.exists()) {
        const d = profAccSnap.data();
        if (d.active && d.professorId) {
          const matched = OFFICIAL_FACULTY.find((p) => p.id === d.professorId);
          facultyIdentity = {
            isAuthorizedProfessor: true,
            canHostMeetings: Boolean(d.canHostMeetings) || isAdmin,
            professorId: d.professorId,
            professorName: matched?.name || user.displayName || "Professor",
            matchedByEmail: isVerifiedEmail ? emailLower : "",
            matchedByAccountLink: true
          };
        }
      }
    } catch (_) {}

    if (!facultyIdentity.isAuthorizedProfessor && isVerifiedEmail && KNOWN_FACULTY_EMAILS.has(emailLower)) {
      const matched = OFFICIAL_FACULTY.find((p) => p.email.toLowerCase() === emailLower);
      if (matched) {
        facultyIdentity = {
          isAuthorizedProfessor: true,
          canHostMeetings: Boolean(matched.canHostMeetings) || isAdmin,
          professorId: matched.id,
          professorName: matched.name,
          matchedByEmail: emailLower,
          matchedByAccountLink: false
        };
      }
    }

    // Check centralized Content Manager permission via Super-Admin-controlled invite doc + UID binding
    let contentManagerProfile = null;
    if (isVerifiedEmail) {
      try {
        const inviteRef = this.mods.fsMod.doc(this.db, "contentManagerInvites", emailLower);
        const inviteSnap = await this.mods.fsMod.getDoc(inviteRef);
        if (inviteSnap.exists()) {
          const inv = inviteSnap.data();
          contentManagerProfile = {
            email: emailLower,
            displayName: inv.displayName || user.displayName || "",
            status: inv.status || CONTENT_MANAGER_STATUSES.REVOKED,
            categories: normalizeCategoryPermissionMap(inv.categories),
            actions: normalizeActionPermissionMap(inv.actions),
            grantedAtMs: getTimestampMs(inv.grantedAt),
            updatedAtMs: getTimestampMs(inv.updatedAt),
            revokedAtMs: inv.revokedAt ? getTimestampMs(inv.revokedAt) : 0,
            uid: user.uid
          };
          if (inv.status === CONTENT_MANAGER_STATUSES.ACTIVE) {
            await this.ensureContentManagerUidBinding(user, inv).catch(() => {});
          }
        }
      } catch (_) {}
    }

    return { isSuperAdmin, isAdmin, facultyIdentity, contentManagerProfile };
  }

  async ensureContentManagerUidBinding(user, inviteData = null) {
    if (!this.ready || !user?.uid || !user?.emailVerified) return;
    const emailLower = normalizeGmailAddress(user.email);
    if (!emailLower) return;
    const { doc, getDoc, setDoc, serverTimestamp } = this.mods.fsMod;
    const ref = doc(this.db, "contentManagers", user.uid);
    const prevSnap = await getDoc(ref).catch(() => null);
    const prev = prevSnap && prevSnap.exists() ? prevSnap.data() : null;
    if (prev && prev.email === emailLower && prev.status === CONTENT_MANAGER_STATUSES.ACTIVE && prev.role === "CONTENT_MANAGER") {
      return;
    }
    await setDoc(ref, {
      uid: user.uid,
      email: emailLower,
      displayName: String(inviteData?.displayName || user.displayName || "").trim().slice(0, 100),
      role: "CONTENT_MANAGER",
      status: CONTENT_MANAGER_STATUSES.ACTIVE,
      linkedAt: prev?.linkedAt || serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  // --------------------------------------------------------------------------
  // SUBSCRIPTION MANAGER
  // --------------------------------------------------------------------------
  setSub(key, unsub) {
    const prev = this.activeUnsubs.get(key);
    if (typeof prev === "function") {
      try { prev(); } catch (_) {}
    }
    if (typeof unsub === "function") {
      this.activeUnsubs.set(key, unsub);
    } else {
      this.activeUnsubs.delete(key);
    }
  }

  unsubscribePrivate() {
    const publicKeys = new Set([
      "studyMaterials", "quizzes", "careerOpportunities", "communityPosts",
      "announcements", "meetings", "professors", "appSettings", "homePromoBanner", "firestoreMarketPrices",
      "agricultureSchemes", "universitySyllabi", "discoveredStudyResources", "mockTests",
      "womenVideos", "womenLearningResources", "womenSchemeDiscoveryQueue",
      "skillPrograms", "skillCareerResources", "skillSeminars",
      "competitiveExams", "competitiveExamQuestions", "farmerCropGuides",
      "nearbyServiceListings", "nearbySyncMeta", "shgDirectoryListings"
    ]);
    for (const [key, unsub] of this.activeUnsubs.entries()) {
      if (!publicKeys.has(key)) {
        try { unsub(); } catch (_) {}
        this.activeUnsubs.delete(key);
      }
    }
    this.privateSubKey = null;
    this.financialProfileSubKey = null;
    this.activeZoneMoneySubKey = null;
    this.migratedFinancialScopeKeys.clear();
    this.profileSubUid = null;
    this.doubtSubKey = null;
    this.ownerTelemetrySubscribed = false;
  }

  unsubscribeAll() {
    for (const unsub of this.activeUnsubs.values()) {
      try { unsub(); } catch (_) {}
    }
    this.activeUnsubs.clear();
    this.publicSubScopeKey = null;
    this.nearbySubScopeKey = null;
    this.shgSubScopeKey = null;
    this.privateSubKey = null;
    this.financialProfileSubKey = null;
    this.activeZoneMoneySubKey = null;
    this.activeZoneMeetingsSubKey = null;
    this.activeZoneCommunitySubKey = null;
    this.migratedFinancialScopeKeys.clear();
    this.profileSubUid = null;
    this.doubtSubKey = null;
    this.ownerTelemetrySubscribed = false;
  }

  getActiveSubscriptionStats() {
    return {
      count: this.activeUnsubs.size,
      keys: Array.from(this.activeUnsubs.keys()),
      publicSubScopeKey: this.publicSubScopeKey,
      privateSubKey: this.privateSubKey,
      hasAuthListener: typeof this.authUnsub === "function"
    };
  }

  // --------------------------------------------------------------------------
  // 1. USER PROFILE (/users/{uid}) — Preserves existing fields & anti-escalation
  // --------------------------------------------------------------------------
  async getUserProfileOnce(uid) {
    if (!this.ready || !uid) return null;
    try {
      const snap = await this.mods.fsMod.getDoc(this.mods.fsMod.doc(this.db, "users", uid));
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (_) {
      return null;
    }
  }

  // Zero-Friction Automatic Google Profile Provisioning:
  // - Returning users: returns existing Firestore profile UNTOUCHED (never overwrites role or saved data).
  // - First-time Google users: creates a safe basic profile immediately so they enter the app in one click.
  async ensureGoogleUserProfile(user, defaultLanguage = "EN") {
    if (!this.ready || !user) return { profile: null, isNewUser: false };
    const existing = await this.getUserProfileOnce(user.uid);
    if (existing) {
      return { profile: existing, isNewUser: false };
    }

    const { doc, setDoc, serverTimestamp } = this.mods.fsMod;
    const email = (user.email || `${user.uid.slice(0, 12)}@user.gurujivision.app`).trim().slice(0, 120);
    const displayName = (user.displayName || (user.email ? user.email.split("@")[0] : "Scholar")).trim().slice(0, 80) || "Scholar";
    const language = defaultLanguage === "BN" ? "BN" : "EN";

    const newProfile = {
      userId: user.uid,
      displayName,
      email,
      phoneNumber: String(user.phoneNumber || "").trim().slice(0, 25),
      role: "STUDENT",
      requestedRole: "STUDENT",
      professorApprovalStatus: "NONE",
      institutionOrVillage: "",
      district: "",
      state: "",
      department: "",
      subjectSpecialization: "",
      semester: 1,
      language,
      photoUrl: String(user.photoURL || "").slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastActiveAt: serverTimestamp()
    };

    try {
      await setDoc(doc(this.db, "users", user.uid), newProfile);
      return { profile: { id: user.uid, ...newProfile }, isNewUser: true };
    } catch (err) {
      console.warn("Auto-creating initial Google user profile failed:", err);
      return { profile: null, isNewUser: true };
    }
  }

  subscribeUserProfile(uid, onData) {
    if (!this.ready || !uid) return;
    if (this.profileSubUid === uid && this.activeUnsubs.has("userProfile")) return;
    this.profileSubUid = uid;
    const { doc, onSnapshot } = this.mods.fsMod;
    const unsub = onSnapshot(
      doc(this.db, "users", uid),
      (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
      () => onData(null)
    );
    this.setSub("userProfile", unsub);
  }

  async saveUserProfile(user, profileData, existingProfile = null) {
    if (!this.ready || !user) throw new Error("Sign in required.");
    const { doc, setDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const ref = doc(this.db, "users", user.uid);
    const isExisting = Boolean(existingProfile);

    // Schema requires email string 3..120; preserve real email if present or generate phone-scoped address
    const fallbackEmail = user.phoneNumber
      ? `${user.phoneNumber.replace(/[^\d]/g, "")}@phone.gurujivision.app`
      : `${user.uid.slice(0, 12)}@user.gurujivision.app`;
    const email = (profileData.email || user.email || existingProfile?.email || fallbackEmail).trim().slice(0, 120);
    const displayName = (profileData.displayName || user.displayName || existingProfile?.displayName || "Scholar").trim().slice(0, 80) || "Scholar";

    // STRICT PROFESSOR ROLE SECURITY:
    // Non-admin users can register as STUDENT or FARMER directly.
    // Selecting PROFESSOR submits a PENDING verification request; base role stays STUDENT unless already APPROVED by Admin.
    const selectedRole = String(profileData.requestedRole || profileData.role || "STUDENT").toUpperCase();
    const isAlreadyApprovedProf = existingProfile?.role === "PROFESSOR" && existingProfile?.professorApprovalStatus === "APPROVED";

    let safeRole = "STUDENT";
    let requestedRole = "STUDENT";
    let professorApprovalStatus = existingProfile?.professorApprovalStatus || "NONE";

    if (selectedRole === "FARMER") {
      safeRole = "FARMER";
      requestedRole = "FARMER";
      if (!isAlreadyApprovedProf) professorApprovalStatus = "NONE";
    } else if (selectedRole === "PROFESSOR") {
      safeRole = isAlreadyApprovedProf ? "PROFESSOR" : "STUDENT";
      requestedRole = "PROFESSOR";
      professorApprovalStatus = isAlreadyApprovedProf ? "APPROVED" : "PENDING";
    } else {
      safeRole = "STUDENT";
      requestedRole = "STUDENT";
      if (!isAlreadyApprovedProf) professorApprovalStatus = "NONE";
    }

    const semester = safeRole === "STUDENT"
      ? Math.min(8, Math.max(0, parseInt(profileData.semester, 10) || 1))
      : 0;
    const language = profileData.language === "BN" ? "BN" : "EN";
    const phoneNumber = String(user.phoneNumber || profileData.phoneNumber || existingProfile?.phoneNumber || "").trim().slice(0, 25);

    const payload = {
      displayName,
      email,
      phoneNumber,
      role: safeRole,
      requestedRole,
      professorApprovalStatus,
      institutionOrVillage: String(profileData.institutionOrVillage || "").trim().slice(0, 120),
      district: String(profileData.district || "").trim().slice(0, 80),
      state: String(profileData.state || "").trim().slice(0, 80),
      department: String(profileData.department || "").trim().slice(0, 100),
      subjectSpecialization: String(profileData.subjectSpecialization || "").trim().slice(0, 160),
      semester,
      language,
      photoUrl: String(profileData.photoUrl || user.photoURL || existingProfile?.photoUrl || "").slice(0, 500),
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    if (isExisting) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        userId: user.uid,
        ...payload,
        createdAt: serverTimestamp()
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. PUBLIC COLLECTIONS LISTENERS (Runs immediately even BEFORE login!)
  // --------------------------------------------------------------------------
  subscribePublicCollections({ isAdmin = false, isSuperAdmin = false, isAuthorizedMeetingHost = false, onUpdate }) {
    if (!this.ready || !onUpdate) return;
    this.lastPublicOnUpdate = onUpdate;

    // Always synchronize Nearby Services & SHG Directory after auth initialization so auth transitions
    // (INIT -> GUEST -> AUTHENTICATED USER -> ADMIN) never stay stuck on a dead pre-auth listener.
    this.subscribeNearbyServicesCollections({ isAdmin, onUpdate });
    this.subscribeShgDirectoryCollections({ isAdmin, onUpdate });

    const scopeKey = `${Boolean(isAdmin)}|${Boolean(isSuperAdmin)}|${Boolean(isAuthorizedMeetingHost)}`;
    const requiredPublicKeys = [
      "studyMaterials", "quizzes", "careerOpportunities", "communityPosts",
      "announcements", "meetings", "professors", "firestoreMarketPrices", "agricultureSchemes",
      "universitySyllabi", "discoveredStudyResources", "mockTests",
      "womenVideos", "womenLearningResources", "womenSchemeDiscoveryQueue",
      "skillPrograms", "skillCareerResources", "skillSeminars",
      "competitiveExams", "competitiveExamQuestions", "farmerCropGuides",
      "appSettings", "homePromoBanner"
    ];
    // Prevent duplicate tear-down and re-subscription when the public query scope has not changed
    if (this.publicSubScopeKey === scopeKey && requiredPublicKeys.every((k) => this.activeUnsubs.has(k))) {
      return;
    }
    this.publicSubScopeKey = scopeKey;
    const { collection, doc, query, where, limit, onSnapshot } = this.mods.fsMod;

    // Study Materials (Notes, Video Learning, Official PYQs, Practicals)
    const matQ = isAdmin
      ? query(collection(this.db, "studyMaterials"), limit(250))
      : query(collection(this.db, "studyMaterials"), where("published", "==", true), limit(250));
    this.setSub("studyMaterials", onSnapshot(matQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("studyMaterials", list, true);
    }, () => {}));

    // Quizzes / MCQs
    const quizQ = isAdmin
      ? query(collection(this.db, "quizzes"), limit(250))
      : query(collection(this.db, "quizzes"), where("published", "==", true), limit(250));
    this.setSub("quizzes", onSnapshot(quizQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("quizzes", list, true);
    }, () => {}));

    // Career Opportunities
    const carQ = isAdmin
      ? query(collection(this.db, "careerOpportunities"), limit(150))
      : query(collection(this.db, "careerOpportunities"), where("published", "==", true), limit(150));
    this.setSub("careerOpportunities", onSnapshot(carQ, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt) }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("careerOpportunities", list, true);
    }, () => {}));

    // Community Posts
    const postQ = isAdmin
      ? query(collection(this.db, "communityPosts"), limit(150))
      : query(collection(this.db, "communityPosts"), where("status", "==", "ACTIVE"), limit(150));
    this.setSub("communityPosts", onSnapshot(postQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt || d.data().updatedAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("communityPosts", list, true);
    }, () => {}));

    // Announcements
    const annQ = isAdmin
      ? query(collection(this.db, "announcements"), limit(100))
      : query(collection(this.db, "announcements"), where("active", "==", true), limit(100));
    this.setSub("announcements", onSnapshot(annQ, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt), fromCloud: true }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("announcements", list, true);
    }, () => {}));

    // Meetings
    const meetQ = isAuthorizedMeetingHost
      ? query(collection(this.db, "meetings"), limit(120))
      : query(collection(this.db, "meetings"), where("published", "==", true), limit(120));
    this.setSub("meetings", onSnapshot(meetQ, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.scheduledAtEpochMs || 0) - (b.scheduledAtEpochMs || 0));
      onUpdate("meetings", list, true);
    }, () => {}));

    // Professors Directory (merged with authoritative 9 faculty)
    const profQ = isSuperAdmin
      ? query(collection(this.db, "professors"), limit(100))
      : query(collection(this.db, "professors"), where("active", "==", true), limit(100));
    this.setSub("professors", onSnapshot(profQ, (snap) => {
      const map = new Map();
      OFFICIAL_FACULTY.forEach((p) => map.set(p.id, { ...p }));
      snap.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() }));
      const merged = Array.from(map.values())
        .filter((p) => isSuperAdmin || p.active !== false)
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
      onUpdate("professors", merged, true);
    }, () => {}));

    // Verified Market Prices (Admin-curated & published)
    const mpQ = isAdmin
      ? query(collection(this.db, "marketPrices"), limit(200))
      : query(collection(this.db, "marketPrices"), where("published", "==", true), limit(200));
    this.setSub("firestoreMarketPrices", onSnapshot(mpQ, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt) }))
        .sort((a, b) => String(b.reportDate || "").localeCompare(String(a.reportDate || "")) || b.updatedAtMs - a.updatedAtMs);
      onUpdate("firestoreMarketPrices", list, true);
    }, () => {}));

    // Agriculture Government Schemes (Admin-managed overrides & additions; public reads published == true only)
    const schemeQ = isAdmin
      ? query(collection(this.db, "agricultureSchemes"), limit(200))
      : query(collection(this.db, "agricultureSchemes"), where("published", "==", true), limit(200));
    this.setSub("agricultureSchemes", onSnapshot(schemeQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("agricultureSchemes", list, true);
    }, () => {}));

    // Agriculture Scheme Update History (Admin-only append-only audit log)
    if (isAdmin) {
      const histQ = query(collection(this.db, "agricultureSchemeHistory"), limit(100));
      this.setSub("agricultureSchemeHistory", onSnapshot(histQ, (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAtMs: getTimestampMs(d.data().createdAt)
        })).sort((a, b) => b.createdAtMs - a.createdAtMs);
        onUpdate("agricultureSchemeHistory", list, true);
      }, () => {}));
    } else {
      const prevHistUnsub = this.activeUnsubs.get("agricultureSchemeHistory");
      if (prevHistUnsub) {
        try { prevHistUnsub(); } catch (_) {}
        this.activeUnsubs.delete("agricultureSchemeHistory");
      }
      onUpdate("agricultureSchemeHistory", [], true);
    }

    // Phase 7 & Phase 3: University-Wise Official Syllabi (/syllabi)
    const sylQ = isAdmin
      ? query(collection(this.db, "syllabi"), limit(200))
      : query(collection(this.db, "syllabi"), where("published", "==", true), limit(200));
    this.setSub("universitySyllabi", onSnapshot(sylQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => (Number(a.semester) || 0) - (Number(b.semester) || 0) || b.updatedAtMs - a.updatedAtMs);
      onUpdate("universitySyllabi", list, true);
    }, () => {}));

    // Phase 7 & Phase 3: Agricultural Learning Resources & Auto-Discovery Queue (/discoveredStudyResources)
    const discQ = isAdmin
      ? query(collection(this.db, "discoveredStudyResources"), limit(250))
      : query(collection(this.db, "discoveredStudyResources"), where("reviewStatus", "==", "APPROVED_PUBLISHED"), limit(200));
    this.setSub("discoveredStudyResources", onSnapshot(discQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => String(b.publicationDate || "").localeCompare(String(a.publicationDate || "")) || b.updatedAtMs - a.updatedAtMs);
      onUpdate("discoveredStudyResources", list, true);
    }, () => {}));

    // Phase 3: Admin-Managed Practice Tests & Mock Tests (/mockTests)
    const mockQ = isAdmin
      ? query(collection(this.db, "mockTests"), limit(150))
      : query(collection(this.db, "mockTests"), where("published", "==", true), limit(150));
    this.setSub("mockTests", onSnapshot(mockQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("mockTests", list, true);
    }, () => {}));

    // Phase 4: Women Farmer YouTube Learning Library (/womenVideos)
    const wVidQ = isAdmin
      ? query(collection(this.db, "womenVideos"), limit(200))
      : query(collection(this.db, "womenVideos"), where("published", "==", true), limit(200));
    this.setSub("womenVideos", onSnapshot(wVidQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("womenVideos", list, true);
    }, () => {}));

    // Phase 4: Women Farmer Learning Centre Guides (/womenLearningResources)
    const wLearnQ = isAdmin
      ? query(collection(this.db, "womenLearningResources"), limit(200))
      : query(collection(this.db, "womenLearningResources"), where("published", "==", true), limit(200));
    this.setSub("womenLearningResources", onSnapshot(wLearnQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("womenLearningResources", list, true);
    }, () => {}));

    // Phase 4: Women Farmer Automatic Scheme Discovery Queue (/womenSchemeDiscoveryQueue)
    const wDiscQ = isAdmin
      ? query(collection(this.db, "womenSchemeDiscoveryQueue"), limit(200))
      : query(collection(this.db, "womenSchemeDiscoveryQueue"), where("reviewStatus", "==", "APPROVED_PUBLISHED"), limit(100));
    this.setSub("womenSchemeDiscoveryQueue", onSnapshot(wDiscQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => String(b.publicationDate || "").localeCompare(String(a.publicationDate || "")) || b.updatedAtMs - a.updatedAtMs);
      onUpdate("womenSchemeDiscoveryQueue", list, true);
    }, () => {}));

    // Nearby Services (/nearbyServiceListings & /nearbySyncMeta/latest) are managed
    // by subscribeNearbyServicesCollections() once Firebase Auth state is initialized.

    // Phase 5: Women Farmer SHG Directory (/shgDirectoryListings) is managed by
    // subscribeShgDirectoryCollections() with loading, error & retry lifecycle handling.

    // Phase 6: Skill Zone Training Programs (/skillPrograms)
    const skillProgQ = isAdmin
      ? query(collection(this.db, "skillPrograms"), limit(250))
      : query(collection(this.db, "skillPrograms"), where("published", "==", true), limit(250));
    this.setSub("skillPrograms", onSnapshot(skillProgQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("skillPrograms", list, true);
    }, () => {}));

    // Phase 6: Skill Zone Job & Career Preparation (/skillCareerResources)
    const skillCareerQ = isAdmin
      ? query(collection(this.db, "skillCareerResources"), limit(250))
      : query(collection(this.db, "skillCareerResources"), where("published", "==", true), limit(250));
    this.setSub("skillCareerResources", onSnapshot(skillCareerQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("skillCareerResources", list, true);
    }, () => {}));

    // Skill Zone Seminars & Workshops (/skillSeminars)
    const skillSemQ = isAdmin
      ? query(collection(this.db, "skillSeminars"), limit(150))
      : query(collection(this.db, "skillSeminars"), where("published", "==", true), limit(150));
    this.setSub("skillSeminars", onSnapshot(skillSemQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("skillSeminars", list, true);
    }, () => {}));

    // Student Competitive Examinations (/competitiveExams & /competitiveExamQuestions)
    const compExamsQ = isAdmin
      ? query(collection(this.db, "competitiveExams"), limit(120))
      : query(collection(this.db, "competitiveExams"), where("published", "==", true), limit(120));
    this.setSub("competitiveExams", onSnapshot(compExamsQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("competitiveExams", list, true);
    }, () => {}));

    const compQsQ = isAdmin
      ? query(collection(this.db, "competitiveExamQuestions"), limit(600))
      : query(collection(this.db, "competitiveExamQuestions"), where("published", "==", true), limit(600));
    this.setSub("competitiveExamQuestions", onSnapshot(compQsQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => (Number(a.orderIndex) || 0) - (Number(b.orderIndex) || 0));
      onUpdate("competitiveExamQuestions", list, true);
    }, () => {}));

    // Farmer Zone Dynamic Crop Production, Irrigation, Pest, Disease & Resistant Variety Guides (/farmerCropGuides)
    const cropGuidesQ = isAdmin
      ? query(collection(this.db, "farmerCropGuides"), limit(200))
      : query(collection(this.db, "farmerCropGuides"), where("published", "==", true), limit(200));
    this.setSub("farmerCropGuides", onSnapshot(cropGuidesQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt),
        fromCloud: true
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("farmerCropGuides", list, true);
    }, () => {}));

    // App Settings (/appSettings/global — public read for WhatsApp Helpline & Notices)
    this.setSub("appSettings", onSnapshot(doc(this.db, "appSettings", "global"), (snap) => {
      if (snap.exists()) {
        onUpdate("appSettings", { ...DEFAULT_APP_SETTINGS, ...snap.data() }, true);
      }
    }, () => {}));

    // Home Promo Banner (/app_settings/home_promo_banner — public read, Admin write)
    this.setSub("homePromoBanner", onSnapshot(doc(this.db, "app_settings", "home_promo_banner"), (snap) => {
      if (snap.exists()) {
        onUpdate("homePromoBanner", normalizeHomePromoBanner(snap.data()), true);
      } else {
        onUpdate("homePromoBanner", normalizeHomePromoBanner(DEFAULT_HOME_PROMO_BANNER), true);
      }
    }, () => {}));
  }

  // --------------------------------------------------------------------------
  // 2A-NEARBY. AUTH-AWARE NEARBY SERVICES DIRECTORY SUBSCRIPTION
  // Waits for Firebase Auth state initialization before querying Firestore so
  // loading state is never mistaken for a permanent permission denial.
  // --------------------------------------------------------------------------
  subscribeNearbyServicesCollections({ isAdmin = false, onUpdate, force = false } = {}) {
    if (!this.ready) return;
    const cb = onUpdate || this.lastPublicOnUpdate;
    if (!cb) return;
    if (this.auth && !this.authInitialized) {
      cb("nearbyDirectoryLoading", true);
      cb("nearbyDirectoryError", "");
      return;
    }

    const authUid = this.auth?.currentUser?.uid || "GUEST";
    const nextScope = `${authUid}|${Boolean(isAdmin)}`;
    if (
      !force &&
      this.nearbySubScopeKey === nextScope &&
      this.activeUnsubs.has("nearbyServiceListings") &&
      this.activeUnsubs.has("nearbySyncMeta")
    ) {
      return;
    }
    this.nearbySubScopeKey = nextScope;
    cb("nearbyDirectoryLoading", true);
    cb("nearbyDirectoryError", "");

    const { collection, doc, query, where, limit, onSnapshot } = this.mods.fsMod;
    const mapNearbySnap = (snap) =>
      snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);

    const nearbyQ = isAdmin
      ? query(collection(this.db, "nearbyServiceListings"), limit(500))
      : query(
          collection(this.db, "nearbyServiceListings"),
          where("published", "==", true),
          limit(500)
        );

    this.setSub("nearbyServiceListings", onSnapshot(nearbyQ, (snap) => {
      cb("nearbyDirectoryError", "");
      cb("nearbyDirectoryLoading", false);
      cb("nearbyServiceListings", mapNearbySnap(snap), true);
    }, (err) => {
      // Remove terminated listener so auth transitions or retries re-subscribe cleanly
      this.activeUnsubs.delete("nearbyServiceListings");
      this.nearbySubScopeKey = null;

      if (!isAdmin && err?.code === "permission-denied") {
        const legacyPublicQ = query(
          collection(this.db, "nearbyServiceListings"),
          where("verificationStatus", "==", "ADMIN_VERIFIED"),
          where("published", "==", true),
          limit(250)
        );
        this.setSub("nearbyServiceListings", onSnapshot(legacyPublicQ, (snap) => {
          cb("nearbyDirectoryError", "");
          cb("nearbyDirectoryLoading", false);
          cb("nearbyServiceListings", mapNearbySnap(snap), true);
        }, (legacyErr) => {
          this.activeUnsubs.delete("nearbyServiceListings");
          this.nearbySubScopeKey = null;
          cb("nearbyDirectoryLoading", false);
          cb("nearbyDirectoryError", legacyErr?.message || err?.message || "Missing or insufficient permissions.");
        }));
      } else {
        cb("nearbyDirectoryLoading", false);
        cb("nearbyDirectoryError", err?.message || "Unable to load Nearby Services directory from Firestore.");
      }
    }));

    this.setSub("nearbySyncMeta", onSnapshot(doc(this.db, "nearbySyncMeta", "latest"), (snap) => {
      cb("nearbySyncMeta", snap.exists() ? { id: snap.id, ...snap.data() } : null, true);
    }, () => {
      this.activeUnsubs.delete("nearbySyncMeta");
    }));
  }

  refreshNearbyServiceListings({ isAdmin = false, onUpdate } = {}) {
    this.subscribeNearbyServicesCollections({ isAdmin, onUpdate, force: true });
  }

  /**
   * Dedicated real-time subscription for /shgDirectoryListings with explicit
   * loading, error, and manual-retry states so the SHG directory stays synced
   * without redundant reads or silent failures.
   */
  subscribeShgDirectoryCollections({ isAdmin = false, onUpdate, force = false } = {}) {
    if (!this.ready) return;
    const cb = onUpdate || this.lastPublicOnUpdate;
    if (!cb) return;
    this.lastPublicOnUpdate = cb;

    const uid = this.auth?.currentUser?.uid || "GUEST";
    const scopeKey = `${this.authInitialized ? "AUTH_READY" : "INIT"}|${uid}|${Boolean(isAdmin)}`;
    if (!force && this.shgSubScopeKey === scopeKey && this.activeUnsubs.has("shgDirectoryListings")) {
      return;
    }

    const hadActiveSub = this.activeUnsubs.has("shgDirectoryListings");
    this.shgSubScopeKey = scopeKey;
    if (!hadActiveSub || force) {
      cb("shgDirectoryLoading", true);
      cb("shgDirectoryError", "");
    }

    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const shgQ = isAdmin
      ? query(collection(this.db, "shgDirectoryListings"), limit(300))
      : query(
          collection(this.db, "shgDirectoryListings"),
          where("verificationStatus", "==", "ADMIN_VERIFIED"),
          where("published", "==", true),
          limit(250)
        );

    this.setSub("shgDirectoryListings", onSnapshot(shgQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      cb("shgDirectoryError", "");
      cb("shgDirectoryLoading", false);
      cb("shgDirectoryListings", list, true);
    }, (err) => {
      this.activeUnsubs.delete("shgDirectoryListings");
      this.shgSubScopeKey = null;
      cb("shgDirectoryLoading", false);
      cb("shgDirectoryError", err?.message || "Unable to load SHG directory from Firestore.");
    }));
  }

  refreshShgDirectoryListings({ isAdmin = false, onUpdate } = {}) {
    this.subscribeShgDirectoryCollections({ isAdmin, onUpdate, force: true });
  }

  // --------------------------------------------------------------------------
  // 2B. AUTHENTICATED & PRIVATE OWNER-ONLY COLLECTIONS LISTENERS
  // --------------------------------------------------------------------------
  subscribeEcosystemCollections({ isAdmin, isSuperAdmin, isAuthorizedMeetingHost, uid, onUpdate }) {
    if (!this.ready || !uid) return;
    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;

    // Upgrade public subscriptions ONLY if role scope actually changed
    this.subscribePublicCollections({ isAdmin, isSuperAdmin, isAuthorizedMeetingHost, onUpdate });

    const privKey = `${uid}|${Boolean(isAdmin)}`;
    const requiredPrivateKeys = [
      "farmerQueries", "quizAttempts", "studyBookmarks",
      "myPendingNearbyListings", "myPendingShgListings", "myCommunityPosts",
      "userSkillProgress", "competitiveExamRegistrations", "competitiveExamAttempts",
      ...(isAdmin ? ["directoryAuditLogs", "nearbySyncRuns", "competitiveExamAnswerKeys"] : [])
    ];
    if (this.privateSubKey === privKey && requiredPrivateKeys.every((k) => this.activeUnsubs.has(k))) {
      return;
    }
    this.privateSubKey = privKey;

    // Farmer Queries (own queries or all for Admin)
    const fqQ = isAdmin
      ? query(collection(this.db, "farmerQueries"), limit(150))
      : query(collection(this.db, "farmerQueries"), where("userId", "==", uid), limit(100));
    this.setSub("farmerQueries", onSnapshot(fqQ, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt) }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("farmerQueries", list);
    }, () => {}));

    // PRIVATE OWNER-ONLY: Quiz Attempts
    this.setSub("quizAttempts", onSnapshot(query(collection(this.db, "users", uid, "quizAttempts"), limit(100)), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAtMs: getTimestampMs(d.data().createdAt) }))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate("quizAttempts", list);
    }, () => {}));

    // PRIVATE OWNER-ONLY: Study Bookmarks & Continue Learning Progress (Phase 7)
    this.setSub("studyBookmarks", onSnapshot(query(collection(this.db, "users", uid, "studyBookmarks"), limit(200)), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("studyBookmarks", list);
    }, () => {}));

    // Phase 5: Contributor's own pending Nearby Services & SHG submissions (strictly private to submitter + Admin)
    this.setSub("myPendingNearbyListings", onSnapshot(
      query(collection(this.db, "nearbyServiceListings"), where("submittedBy", "==", uid), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
        })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onUpdate("myPendingNearbyListings", list);
      },
      () => {}
    ));

    this.setSub("myPendingShgListings", onSnapshot(
      query(collection(this.db, "shgDirectoryListings"), where("submittedBy", "==", uid), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
        })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onUpdate("myPendingShgListings", list);
      },
      () => {}
    ));

    // Phase 4: Authenticated author's own community posts & Women Success Stories (including Pending/Draft/Rejected)
    this.setSub("myCommunityPosts", onSnapshot(
      query(collection(this.db, "communityPosts"), where("authorId", "==", uid), limit(100)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAtMs: getTimestampMs(d.data().createdAt || d.data().updatedAt),
          updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
        })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onUpdate("myCommunityPosts", list);
      },
      () => {}
    ));

    // Competitive Exam Private Registrations (Owner-only or Admin)
    const regQ = isAdmin
      ? query(collection(this.db, "competitiveExamRegistrations"), limit(500))
      : query(collection(this.db, "competitiveExamRegistrations"), where("userId", "==", uid), limit(100));
    this.setSub("competitiveExamRegistrations", onSnapshot(regQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("competitiveExamRegistrations", list);
    }, () => {}));

    // Competitive Exam Private Attempts (Owner-only or Admin)
    const attQ = isAdmin
      ? query(collection(this.db, "competitiveExamAttempts"), limit(500))
      : query(collection(this.db, "competitiveExamAttempts"), where("userId", "==", uid), limit(100));
    this.setSub("competitiveExamAttempts", onSnapshot(attQ, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        submittedAtMs: getTimestampMs(d.data().submittedAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("competitiveExamAttempts", list);
    }, () => {}));

    if (isAdmin) {
      this.setSub("competitiveExamAnswerKeys", onSnapshot(
        query(collection(this.db, "competitiveExamAnswerKeys"), limit(600)),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          onUpdate("competitiveExamAnswerKeys", list);
        },
        () => {}
      ));
    }

    // Phase 6: Private Owner-Only User Skill Enrolment & Progress (/users/{uid}/skillProgress)
    this.setSub("userSkillProgress", onSnapshot(
      query(collection(this.db, "users", uid, "skillProgress"), limit(150)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().enrolledAt)
        })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onUpdate("userSkillProgress", list);
      },
      () => {}
    ));

    // Phase 5: Immutable Submissions & Admin Approval Audit Trail (/directoryAuditLogs — Admin-only full read)
    if (isAdmin) {
      this.setSub("directoryAuditLogs", onSnapshot(
        query(collection(this.db, "directoryAuditLogs"), limit(120)),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            createdAtMs: getTimestampMs(d.data().createdAt)
          })).sort((a, b) => b.createdAtMs - a.createdAtMs);
          onUpdate("directoryAuditLogs", list);
        },
        () => {}
      ));
      this.setSub("nearbySyncRuns", onSnapshot(
        query(collection(this.db, "nearbySyncRuns"), limit(40)),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            createdAtMs: getTimestampMs(d.data().createdAt)
          })).sort((a, b) => b.createdAtMs - a.createdAtMs);
          onUpdate("nearbySyncRuns", list);
        },
        () => {}
      ));
    } else {
      this.setSub("directoryAuditLogs", null);
      this.setSub("nearbySyncRuns", null);
    }
  }

  // --------------------------------------------------------------------------
  // 2C. STRICTLY ISOLATED STUDENT & FARMER FINANCIAL PROFILE SUBSCRIPTIONS
  // Enforced at query, subcollection, and Firestore Security Rules layers!
  // --------------------------------------------------------------------------
  subscribeFinancialProfiles({ uid, userProfile, onUpdate }) {
    if (!this.ready || !uid) return;
    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const allowedProfiles = getAllowedFinancialProfiles(userProfile);
    const hasStudent = allowedProfiles.includes("student");
    const hasFarmer = allowedProfiles.includes("farmer");
    const scopeKey = `${uid}|${allowedProfiles.slice().sort().join(",")}`;

    const expectedKeys = [
      ...(hasStudent ? ["studentMoneyTransactions", "studentMoneyBudgets"] : []),
      ...(hasFarmer ? ["farmerMoneyTransactions", "farmerMoneyBudgets"] : [])
    ];
    if (this.financialProfileSubKey === scopeKey && expectedKeys.every((k) => this.activeUnsubs.has(k))) {
      return;
    }
    this.financialProfileSubKey = scopeKey;

    // 1. STUDENT FINANCIAL PROFILE (Subscribed ONLY if user has Student / Dual access)
    if (hasStudent) {
      const studentTxQ = query(
        collection(this.db, "users", uid, "studentFinancialTransactions"),
        where("userId", "==", uid),
        where("profileType", "==", "student"),
        limit(400)
      );
      this.setSub("studentMoneyTransactions", onSnapshot(studentTxQ, (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data(), createdAtMs: getTimestampMs(d.data().createdAt) }))
          .filter((d) => d.userId === uid && d.profileType === "student")
          .sort((a, b) => (b.dateLabel || "").localeCompare(a.dateLabel || "") || b.createdAtMs - a.createdAtMs);
        onUpdate("studentMoneyTransactions", list);
      }, () => {}));

      const studentBudgetsQ = query(
        collection(this.db, "users", uid, "studentFinancialBudgets"),
        where("userId", "==", uid),
        where("profileType", "==", "student"),
        limit(100)
      );
      this.setSub("studentMoneyBudgets", onSnapshot(studentBudgetsQ, (snap) => {
        const all = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.userId === uid && d.profileType === "student");
        const openingDoc = all.find((d) => d.kind === "OPENING_BALANCE" || d.id === "opening_balance");
        const goals = all.filter((d) => d.kind !== "OPENING_BALANCE" && d.id !== "opening_balance");
        onUpdate("studentMoneyBudgets", goals);
        if (openingDoc) {
          onUpdate("studentOpeningBalance", Number(openingDoc.targetAmount) || 0);
        }
      }, () => {}));
    } else {
      this.setSub("studentMoneyTransactions", null);
      this.setSub("studentMoneyBudgets", null);
      onUpdate("studentMoneyTransactions", []);
      onUpdate("studentMoneyBudgets", []);
      onUpdate("studentOpeningBalance", 0);
    }

    // 2. FARMER FINANCIAL PROFILE (Subscribed ONLY if user has Farmer / Dual access)
    if (hasFarmer) {
      const farmerTxQ = query(
        collection(this.db, "users", uid, "farmerFinancialTransactions"),
        where("userId", "==", uid),
        where("profileType", "==", "farmer"),
        limit(400)
      );
      this.setSub("farmerMoneyTransactions", onSnapshot(farmerTxQ, (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data(), createdAtMs: getTimestampMs(d.data().createdAt) }))
          .filter((d) => d.userId === uid && d.profileType === "farmer")
          .sort((a, b) => (b.dateLabel || "").localeCompare(a.dateLabel || "") || b.createdAtMs - a.createdAtMs);
        onUpdate("farmerMoneyTransactions", list);
      }, () => {}));

      const farmerBudgetsQ = query(
        collection(this.db, "users", uid, "farmerFinancialBudgets"),
        where("userId", "==", uid),
        where("profileType", "==", "farmer"),
        limit(100)
      );
      this.setSub("farmerMoneyBudgets", onSnapshot(farmerBudgetsQ, (snap) => {
        const all = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.userId === uid && d.profileType === "farmer");
        const openingDoc = all.find((d) => d.kind === "OPENING_BALANCE" || d.id === "opening_balance");
        const goals = all.filter((d) => d.kind !== "OPENING_BALANCE" && d.id !== "opening_balance");
        onUpdate("farmerMoneyBudgets", goals);
        if (openingDoc) {
          onUpdate("farmerOpeningBalance", Number(openingDoc.targetAmount) || 0);
        }
      }, () => {}));
    } else {
      this.setSub("farmerMoneyTransactions", null);
      this.setSub("farmerMoneyBudgets", null);
      onUpdate("farmerMoneyTransactions", []);
      onUpdate("farmerMoneyBudgets", []);
      onUpdate("farmerOpeningBalance", 0);
    }
  }

  // --------------------------------------------------------------------------
  // 2D. STRICTLY ZONE-ISOLATED FINANCIAL LEDGER SUBSCRIPTION
  // For Women Farmer, Skill, and Agri-Entrepreneurship Zones:
  // Uses users/{uid}/zoneFinancialTransactions & zoneFinancialBudgets filtered by zoneId.
  // Clears stale state immediately whenever switching zones!
  // --------------------------------------------------------------------------
  subscribeZoneFinancialLedger({ uid, zoneId, onUpdate, onError }) {
    const zId = normalizeCommonZoneId(zoneId);
    if (!this.ready || !uid || !isDedicatedZoneFinancialLedger(zId)) {
      this.setSub("zoneMoneyTransactions", null);
      this.setSub("zoneMoneyBudgets", null);
      this.activeZoneMoneySubKey = null;
      if (onUpdate) {
        onUpdate("zoneMoneyTransactions", []);
        onUpdate("zoneMoneyBudgets", []);
        onUpdate("zoneOpeningBalance", 0);
      }
      return;
    }

    const subKey = `${uid}|${zId}`;
    if (
      this.activeZoneMoneySubKey === subKey &&
      this.activeUnsubs.has("zoneMoneyTransactions") &&
      this.activeUnsubs.has("zoneMoneyBudgets")
    ) {
      return;
    }

    // Immediately clear stale data from any previously opened zone before attaching new listener
    this.setSub("zoneMoneyTransactions", null);
    this.setSub("zoneMoneyBudgets", null);
    this.activeZoneMoneySubKey = subKey;
    onUpdate("zoneMoneyTransactions", []);
    onUpdate("zoneMoneyBudgets", []);
    onUpdate("zoneOpeningBalance", 0);

    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;

    const txQ = query(
      collection(this.db, "users", uid, "zoneFinancialTransactions"),
      where("userId", "==", uid),
      where("zoneId", "==", zId),
      limit(400)
    );
    this.setSub("zoneMoneyTransactions", onSnapshot(
      txQ,
      (snap) => {
        if (this.activeZoneMoneySubKey !== subKey) return;
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data(), createdAtMs: getTimestampMs(d.data().createdAt) }))
          .filter((d) => d.userId === uid && d.zoneId === zId)
          .sort((a, b) => (b.dateLabel || "").localeCompare(a.dateLabel || "") || b.createdAtMs - a.createdAtMs);
        onUpdate("zoneMoneyTransactions", list);
      },
      (err) => {
        if (onError) onError(err);
      }
    ));

    const budgetQ = query(
      collection(this.db, "users", uid, "zoneFinancialBudgets"),
      where("userId", "==", uid),
      where("zoneId", "==", zId),
      limit(150)
    );
    this.setSub("zoneMoneyBudgets", onSnapshot(
      budgetQ,
      (snap) => {
        if (this.activeZoneMoneySubKey !== subKey) return;
        const all = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.userId === uid && d.zoneId === zId);
        const openingDocId = `opening_balance_${zId}`;
        const openingDoc = all.find((d) => d.kind === "OPENING_BALANCE" || d.id === openingDocId);
        const goals = all.filter((d) => d.kind !== "OPENING_BALANCE" && d.id !== openingDocId);
        onUpdate("zoneMoneyBudgets", goals);
        onUpdate("zoneOpeningBalance", openingDoc ? (Number(openingDoc.targetAmount) || 0) : 0);
      },
      (err) => {
        if (onError) onError(err);
      }
    ));
  }

  // Safe, idempotent, non-destructive classification & migration of legacy
  // users/{uid}/transactions and users/{uid}/budgets into isolated Student / Farmer profiles.
  // NEVER deletes or modifies legacy documents, and NEVER silently assigns ambiguous records!
  async migrateLegacyMoneyRecords(uid, userProfile) {
    if (!this.ready || !uid) return null;
    const allowedProfiles = getAllowedFinancialProfiles(userProfile);
    const scopeKey = `${uid}|${allowedProfiles.slice().sort().join(",")}`;
    if (this.migratedFinancialScopeKeys.has(scopeKey)) return null;
    this.migratedFinancialScopeKeys.add(scopeKey);

    const { collection, doc, getDoc, getDocs, setDoc, query, limit, serverTimestamp } = this.mods.fsMod;
    const result = {
      migratedStudentTx: 0,
      migratedFarmerTx: 0,
      migratedBudgets: 0,
      otherProfileLegacyCount: 0,
      ambiguousLegacyRecords: []
    };

    try {
      const legacyTxSnap = await getDocs(query(collection(this.db, "users", uid, "transactions"), limit(400)));
      for (const d of legacyTxSnap.docs) {
        const raw = d.data();
        const strict = classifyLegacyMoneyTransactionStrict(raw);
        if (strict.confidence !== "EXACT" || !strict.zoneId) {
          // Preserve untouched — NEVER silently assign ambiguous legacy records to an arbitrary zone
          result.ambiguousLegacyRecords.push({
            id: d.id,
            collection: "transactions",
            title: raw.title || "Untitled",
            amount: raw.amount || 0,
            category: raw.category || "",
            reason: strict.reason
          });
          continue;
        }
        const targetProfile = normalizeProfileType(strict.zoneId);
        if (!targetProfile) continue;
        if (!allowedProfiles.includes(targetProfile)) {
          result.otherProfileLegacyCount += 1;
          continue;
        }
        const targetCol = getTransactionCollectionName(targetProfile);
        const migratedId = `legacy_${d.id}`.slice(0, 128);
        const targetRef = doc(this.db, "users", uid, targetCol, migratedId);
        const existingSnap = await getDoc(targetRef);
        if (existingSnap.exists()) continue;

        const payload = buildScopedTransactionPayload({
          uid,
          profileType: targetProfile,
          tx: raw,
          createdAtValue: raw.createdAt || serverTimestamp(),
          updatedAtValue: raw.updatedAt || serverTimestamp(),
          migratedFromLegacyId: d.id
        });
        await setDoc(targetRef, payload);
        if (targetProfile === "farmer") result.migratedFarmerTx += 1;
        else result.migratedStudentTx += 1;
      }

      const legacyBudgetSnap = await getDocs(query(collection(this.db, "users", uid, "budgets"), limit(100)));
      for (const d of legacyBudgetSnap.docs) {
        const raw = d.data();
        const explicitProfile = normalizeProfileType(raw.profileType || raw.ledgerScope || raw.zoneId);
        if (!explicitProfile) {
          // Preserve ambiguous legacy budgets untouched for manual review
          result.ambiguousLegacyRecords.push({
            id: d.id,
            collection: "budgets",
            title: raw.name || "Budget",
            amount: raw.targetAmount || 0,
            category: raw.kind || "",
            reason: "Legacy budget without explicit ledgerScope/zoneId — preserved untouched for manual review."
          });
          continue;
        }
        const targetProfile = classifyLegacyBudget({ id: d.id, ...raw }, userProfile?.role);
        if (!allowedProfiles.includes(targetProfile)) {
          result.otherProfileLegacyCount += 1;
          continue;
        }
        const targetCol = getBudgetCollectionName(targetProfile);
        const isOpening = raw.kind === "OPENING_BALANCE" || d.id === "opening_balance";
        const migratedId = isOpening ? "opening_balance" : `legacy_${d.id}`.slice(0, 128);
        const targetRef = doc(this.db, "users", uid, targetCol, migratedId);
        const existingSnap = await getDoc(targetRef);
        if (existingSnap.exists()) continue;

        const payload = buildScopedBudgetPayload({
          uid,
          profileType: targetProfile,
          goal: raw,
          createdAtValue: raw.createdAt || serverTimestamp(),
          updatedAtValue: raw.updatedAt || serverTimestamp(),
          migratedFromLegacyId: d.id
        });
        await setDoc(targetRef, payload);
        result.migratedBudgets += 1;
      }
    } catch (_) {
      // Allow retry if a transient network error occurred
      this.migratedFinancialScopeKeys.delete(scopeKey);
    }

    return result;
  }

  async updateFinancialProfiles(uid, profiles) {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const clean = Array.from(new Set((profiles || []).map((p) => normalizeProfileType(p)).filter(Boolean))).slice(0, 2);
    if (clean.length === 0) throw new Error("At least one financial profile is required.");
    await updateDoc(doc(this.db, "users", uid), {
      financialProfiles: clean,
      updatedAt: serverTimestamp()
    });
    return clean;
  }

  // --------------------------------------------------------------------------
  // 3. PRIVATE ZONE-WISE FINANCIAL LEDGER CRUD (All 5 Zones Strictly Isolated)
  // --------------------------------------------------------------------------
  async saveMoneyTransaction(uid, zoneOrProfile, tx, editId = "") {
    if (!this.ready || !uid) throw new Error("Sign in required to save personal financial entries.");
    const zId = normalizeCommonZoneId(zoneOrProfile);
    if (!zId) throw new Error("A valid zoneId is required to save financial entries.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;

    if (isDedicatedZoneFinancialLedger(zId)) {
      if (editId) {
        const fullPayload = buildZoneFinancialTransactionPayload({
          uid,
          zoneId: zId,
          tx,
          updatedAtValue: serverTimestamp()
        });
        const { userId: _u, zoneId: _z, ...mutableFields } = fullPayload;
        await updateDoc(doc(this.db, "users", uid, "zoneFinancialTransactions", editId), mutableFields);
      } else {
        const createPayload = buildZoneFinancialTransactionPayload({
          uid,
          zoneId: zId,
          tx,
          createdAtValue: serverTimestamp(),
          updatedAtValue: serverTimestamp()
        });
        await addDoc(collection(this.db, "users", uid, "zoneFinancialTransactions"), createPayload);
      }
      return;
    }

    const profile = normalizeProfileType(zId);
    if (!profile) throw new Error("A valid financial profile ('student' or 'farmer') is required.");
    const colName = getTransactionCollectionName(profile);

    if (editId) {
      const fullPayload = buildScopedTransactionPayload({
        uid,
        profileType: profile,
        tx,
        updatedAtValue: serverTimestamp()
      });
      // Omit immutable ownership, profile & zoneId fields on updateDoc (enforced by firestore.rules)
      const { userId: _u, profileType: _p, ledgerScope: _l, zoneId: _z, migratedFromLegacyId: _m, ...mutableFields } = fullPayload;
      await updateDoc(doc(this.db, "users", uid, colName, editId), mutableFields);
    } else {
      const createPayload = buildScopedTransactionPayload({
        uid,
        profileType: profile,
        tx,
        createdAtValue: serverTimestamp(),
        updatedAtValue: serverTimestamp()
      });
      await addDoc(collection(this.db, "users", uid, colName), createPayload);
    }
  }

  async deleteMoneyTransaction(uid, zoneOrProfile, txId) {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const zId = normalizeCommonZoneId(zoneOrProfile);
    if (!zId) throw new Error("A valid zoneId is required.");
    const { doc, deleteDoc } = this.mods.fsMod;
    if (isDedicatedZoneFinancialLedger(zId)) {
      await deleteDoc(doc(this.db, "users", uid, "zoneFinancialTransactions", txId));
      return;
    }
    const profile = normalizeProfileType(zId);
    if (!profile) throw new Error("A valid financial profile ('student' or 'farmer') is required.");
    await deleteDoc(doc(this.db, "users", uid, getTransactionCollectionName(profile), txId));
  }

  async saveOpeningBalance(uid, zoneOrProfile, amount) {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const zId = normalizeCommonZoneId(zoneOrProfile);
    if (!zId) throw new Error("A valid zoneId is required.");
    const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const cleanAmt = Math.max(0, Math.min(10000000, Number(amount) || 0));

    if (isDedicatedZoneFinancialLedger(zId)) {
      const ref = doc(this.db, "users", uid, "zoneFinancialBudgets", `opening_balance_${zId}`);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          name: "Opening Balance",
          kind: "OPENING_BALANCE",
          targetAmount: cleanAmt,
          savedAmount: cleanAmt,
          monthKey: "GLOBAL",
          updatedAt: serverTimestamp()
        });
      } else {
        const createPayload = buildZoneFinancialBudgetPayload({
          uid,
          zoneId: zId,
          goal: {
            name: "Opening Balance",
            kind: "OPENING_BALANCE",
            targetAmount: cleanAmt,
            savedAmount: cleanAmt,
            monthKey: "GLOBAL"
          },
          createdAtValue: serverTimestamp(),
          updatedAtValue: serverTimestamp()
        });
        await setDoc(ref, createPayload);
      }
      return;
    }

    const profile = normalizeProfileType(zId);
    if (!profile) throw new Error("A valid financial profile ('student' or 'farmer') is required.");
    const colName = getBudgetCollectionName(profile);
    const ref = doc(this.db, "users", uid, colName, "opening_balance");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: "Opening Balance",
        kind: "OPENING_BALANCE",
        targetAmount: cleanAmt,
        savedAmount: cleanAmt,
        monthKey: "GLOBAL",
        updatedAt: serverTimestamp()
      });
    } else {
      const createPayload = buildScopedBudgetPayload({
        uid,
        profileType: profile,
        goal: {
          name: "Opening Balance",
          kind: "OPENING_BALANCE",
          targetAmount: cleanAmt,
          savedAmount: cleanAmt,
          monthKey: "GLOBAL"
        },
        createdAtValue: serverTimestamp(),
        updatedAtValue: serverTimestamp()
      });
      await setDoc(ref, createPayload);
    }
  }

  async saveFinancialGoal(uid, zoneOrProfile, goal, editId = "") {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const zId = normalizeCommonZoneId(zoneOrProfile);
    if (!zId) throw new Error("A valid zoneId is required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;

    if (isDedicatedZoneFinancialLedger(zId)) {
      if (editId) {
        const fullPayload = buildZoneFinancialBudgetPayload({
          uid,
          zoneId: zId,
          goal,
          updatedAtValue: serverTimestamp()
        });
        const { userId: _u, zoneId: _z, ...mutableFields } = fullPayload;
        await updateDoc(doc(this.db, "users", uid, "zoneFinancialBudgets", editId), mutableFields);
      } else {
        const createPayload = buildZoneFinancialBudgetPayload({
          uid,
          zoneId: zId,
          goal,
          createdAtValue: serverTimestamp(),
          updatedAtValue: serverTimestamp()
        });
        await addDoc(collection(this.db, "users", uid, "zoneFinancialBudgets"), createPayload);
      }
      return;
    }

    const profile = normalizeProfileType(zId);
    if (!profile) throw new Error("A valid financial profile ('student' or 'farmer') is required.");
    const colName = getBudgetCollectionName(profile);

    if (editId) {
      const fullPayload = buildScopedBudgetPayload({
        uid,
        profileType: profile,
        goal,
        updatedAtValue: serverTimestamp()
      });
      const { userId: _u, profileType: _p, ledgerScope: _l, zoneId: _z, migratedFromLegacyId: _m, ...mutableFields } = fullPayload;
      await updateDoc(doc(this.db, "users", uid, colName, editId), mutableFields);
    } else {
      const createPayload = buildScopedBudgetPayload({
        uid,
        profileType: profile,
        goal,
        createdAtValue: serverTimestamp(),
        updatedAtValue: serverTimestamp()
      });
      await addDoc(collection(this.db, "users", uid, colName), createPayload);
    }
  }

  async deleteFinancialGoal(uid, zoneOrProfile, goalId) {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const zId = normalizeCommonZoneId(zoneOrProfile);
    if (!zId) throw new Error("A valid zoneId is required.");
    const { doc, deleteDoc } = this.mods.fsMod;
    if (isDedicatedZoneFinancialLedger(zId)) {
      await deleteDoc(doc(this.db, "users", uid, "zoneFinancialBudgets", goalId));
      return;
    }
    const profile = normalizeProfileType(zId);
    if (!profile) throw new Error("A valid financial profile ('student' or 'farmer') is required.");
    await deleteDoc(doc(this.db, "users", uid, getBudgetCollectionName(profile), goalId));
  }

  // --------------------------------------------------------------------------
  // 4. QUIZ ATTEMPT + EXAM STATS
  // --------------------------------------------------------------------------
  async recordQuizAttempt(uid, semester, score, totalQuestions, meta = {}) {
    const { collection, addDoc, serverTimestamp } = this.mods.fsMod;
    const sem = Math.min(8, Math.max(1, parseInt(semester, 10) || 1));
    const total = Math.max(1, Math.min(200, parseInt(totalQuestions, 10) || 1));
    const sc = Math.min(total, Math.max(0, parseInt(score, 10) || 0));
    const pct = Math.round((sc * 100) / total);

    const attemptPayload = {
      semester: sem,
      score: sc,
      totalQuestions: total,
      createdAt: serverTimestamp()
    };
    const validModes = ["PRACTICE", "MOCK_TEST", "PYQ_SET"];
    if (meta.mode && validModes.includes(meta.mode)) {
      attemptPayload.mode = meta.mode;
    }
    const validExams = [
      "ALL", "BSC_SEMESTER", "ICAR_ENTRANCE", "ICAR_JRF", "CUET_PG", "IBPS_AFO", "NABARD", "STATE_AO", "OTHER_COMPETITIVE"
    ];
    if (meta.examCategory && validExams.includes(meta.examCategory)) {
      attemptPayload.examCategory = meta.examCategory;
    }
    if (meta.subjectKey && typeof meta.subjectKey === "string") {
      attemptPayload.subjectKey = meta.subjectKey.trim().slice(0, 40);
    }

    await addDoc(collection(this.db, "users", uid, "quizAttempts"), attemptPayload);
    await addDoc(collection(this.db, "examStats"), {
      userId: uid,
      semester: sem,
      score: sc,
      totalQuestions: total,
      percentage: pct,
      createdAt: serverTimestamp()
    }).catch(() => {});
  }

  // --------------------------------------------------------------------------
  // 5. FARMER QUERIES (/farmerQueries — Full Create / Edit / Delete + Photo)
  // --------------------------------------------------------------------------
  async createFarmerQuery(uid, farmerName, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const payload = {
      cropName: String(data.cropName || "").trim().slice(0, 80),
      category: ["DISEASE", "PEST", "FERTILIZER", "SOIL", "WEATHER", "OTHER"].includes(data.category) ? data.category : "DISEASE",
      description: String(data.description || "").trim().slice(0, 1000),
      district: String(data.district || "").trim().slice(0, 80),
      hasImage: Boolean(data.imageBase64 || data.hasImage),
      imageSummary: String(data.imageSummary || (data.imageBase64 ? "Crop photograph uploaded" : "")).trim().slice(0, 400),
      updatedAt: serverTimestamp()
    };
    if (data.imageBase64) payload.imageBase64 = data.imageBase64;

    if (editId) {
      await updateDoc(doc(this.db, "farmerQueries", editId), payload);
    } else {
      await addDoc(collection(this.db, "farmerQueries"), {
        ...payload,
        userId: uid,
        farmerName: String(farmerName || "Farmer").trim().slice(0, 80),
        status: "OPEN",
        adminReply: "",
        createdAt: serverTimestamp()
      });
    }
  }

  async deleteFarmerQuery(queryId) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "farmerQueries", queryId));
  }

  async replyFarmerQueryAsAdmin(queryId, status, adminReply) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "farmerQueries", queryId), {
      status: ["OPEN", "IN_REVIEW", "RESOLVED"].includes(status) ? status : "RESOLVED",
      adminReply: String(adminReply || "").trim().slice(0, 1000),
      updatedAt: serverTimestamp()
    });
  }

  // --------------------------------------------------------------------------
  // 6. COMMUNITY POSTS & REPORTS (/communityPosts, /contentReports)
  // --------------------------------------------------------------------------
  async saveCommunityPost(uid, authorName, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validCategories = [
      "GENERAL", "CROP_CULTIVATION", "DISEASE_PEST", "GOVT_SCHEMES",
      "WOMEN_RIGHTS", "AGRI_TRAINING", "AGRI_BUSINESS", "HORTICULTURE",
      "DAIRY_LIVESTOCK", "FISHERIES", "SUCCESS_STORIES"
    ];
    const base = {
      collegeGroup: String(data.collegeGroup || "General Agriculture").trim().slice(0, 100),
      topic: ["DOUBT", "NOTES_SHARE", "EXAM_PREP", "FARM_TALK"].includes(data.topic) ? data.topic : "DOUBT",
      title: String(data.title || "").trim().slice(0, 140),
      body: String(data.body || "").trim().slice(0, 1500),
      updatedAt: serverTimestamp()
    };
    if (data.category && validCategories.includes(data.category)) {
      base.category = data.category;
    }
    if (typeof data.district === "string") {
      base.district = data.district.trim().slice(0, 80);
    }

    if (editId) {
      await updateDoc(doc(this.db, "communityPosts", editId), base);
    } else {
      const createPayload = {
        ...base,
        authorId: uid,
        authorName: String(authorName || "Member").trim().slice(0, 80),
        helpfulCount: 0,
        status: "ACTIVE",
        createdAt: serverTimestamp()
      };
      if (data.board === "WOMEN_FARMER" || data.board === "GENERAL") {
        createPayload.board = data.board;
      }
      const normalizedZone = normalizeCommonZoneId(data.zoneId);
      if (data.board === "WOMEN_FARMER") {
        createPayload.zoneId = "women_farmer";
        createPayload.commentCount = 0;
        if (!createPayload.category) createPayload.category = "GENERAL";
      } else if (normalizedZone) {
        createPayload.zoneId = normalizedZone;
      }
      await addDoc(collection(this.db, "communityPosts"), createPayload);
    }
  }

  async createCommunityPost(uid, authorName, data) {
    return this.saveCommunityPost(uid, authorName, data, "");
  }

  async upvoteCommunityPost(postId, currentCount) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "communityPosts", postId), {
      helpfulCount: (Number(currentCount) || 0) + 1,
      updatedAt: serverTimestamp()
    });
  }

  async moderateCommunityPost(postId, status) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "communityPosts", postId), {
      status: status === "HIDDEN" ? "HIDDEN" : "ACTIVE",
      updatedAt: serverTimestamp()
    });
  }

  async assignCommunityPostZone(postId, zoneId) {
    if (!this.ready || !postId) throw new Error("Invalid post.");
    const zId = normalizeCommonZoneId(zoneId);
    if (!zId) throw new Error("Select a valid zone.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "communityPosts", postId), {
      zoneId: zId,
      updatedAt: serverTimestamp()
    });
  }

  subscribeZoneCommunityPosts({ zoneId, isAdmin = false, onUpdate }) {
    const zId = normalizeCommonZoneId(zoneId);
    if (!this.ready || !zId || !onUpdate) {
      this.setSub("zoneCommunityPosts", null);
      this.activeZoneCommunitySubKey = null;
      if (onUpdate) onUpdate("zoneCommunityPosts", []);
      return;
    }
    const subKey = `${zId}|${Boolean(isAdmin)}`;
    if (this.activeZoneCommunitySubKey === subKey && this.activeUnsubs.has("zoneCommunityPosts")) {
      return;
    }
    this.setSub("zoneCommunityPosts", null);
    this.activeZoneCommunitySubKey = subKey;
    onUpdate("zoneCommunityPosts", []);

    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const q = isAdmin
      ? query(collection(this.db, "communityPosts"), where("zoneId", "==", zId), limit(150))
      : query(collection(this.db, "communityPosts"), where("status", "==", "ACTIVE"), where("zoneId", "==", zId), limit(150));
    this.setSub("zoneCommunityPosts", onSnapshot(q, (snap) => {
      if (this.activeZoneCommunitySubKey !== subKey) return;
      const list = snap.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAtMs: getTimestampMs(d.data().createdAt || d.data().updatedAt),
          updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
        }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("zoneCommunityPosts", list, true);
    }, () => {}));
  }

  async deleteCommunityPost(postId) {
    const { doc, deleteDoc } = this.mods.fsMod;
    await deleteDoc(doc(this.db, "communityPosts", postId));
  }

  // --------------------------------------------------------------------------
  // PHASE 4: WOMEN SUCCESS STORIES — IMAGE UPLOAD, SAVE & ADMIN MODERATION
  // Reuses /communityPosts (board: "WOMEN_FARMER", category: "SUCCESS_STORIES")
  // --------------------------------------------------------------------------
  async uploadWomenStoryImage(uid, file) {
    if (!this.ready || !this.storage || !this.mods?.storageMod) {
      throw new Error("Cloud image storage is currently unavailable. You can still submit your story without a photo.");
    }
    const effectiveUid = this.auth?.currentUser?.uid || uid;
    if (!effectiveUid) throw new Error("Sign in required to upload a story photo.");
    if (!file) return { imageUrl: "", imagePath: "" };

    const mime = String(file.type || "").toLowerCase().trim();
    const allowedMimes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
    if (!allowedMimes.has(mime)) {
      throw new Error("Only JPG, PNG, or WEBP photos are supported.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Story photo must be 5 MB or smaller.");
    }

    const extMap = {
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    };
    const ext = extMap[mime] || "jpg";
    const baseName = String(file.name || "story_photo")
      .replace(/\.[^.]+$/, "")
      .replace(/[^A-Za-z0-9._-]+/g, "_")
      .slice(0, 48) || "story_photo";
    const fileName = `${Date.now()}_${baseName}.${ext}`;
    const imagePath = `women_story_images/${effectiveUid}/${fileName}`;

    try {
      const { ref, uploadBytes, getDownloadURL } = this.mods.storageMod;
      const storageRef = ref(this.storage, imagePath);
      await uploadBytes(storageRef, file, {
        contentType: mime,
        cacheControl: "public,max-age=86400"
      });
      const imageUrl = await getDownloadURL(storageRef);
      return { imageUrl, imagePath };
    } catch (err) {
      console.warn("Women story image upload failed:", err);
      throw new Error(
        err?.code === "storage/unauthorized"
          ? "Photo upload permission denied. Please make sure you are signed in and the photo is a JPG/PNG/WEBP under 5 MB."
          : "Photo upload failed due to a network or storage error. Your story text is preserved — you can retry or submit without a photo."
      );
    }
  }

  async deleteWomenStoryImage(imagePath) {
    if (!imagePath || !this.ready || !this.storage || !this.mods?.storageMod?.deleteObject) return false;
    try {
      const { ref, deleteObject } = this.mods.storageMod;
      await deleteObject(ref(this.storage, imagePath));
      return true;
    } catch (err) {
      // Best-effort cleanup; ignore already-deleted files
      console.warn("Story image cleanup skipped:", err?.code || err?.message);
      return false;
    }
  }

  async saveWomenSuccessStory(uid, data, { isAdmin = false, editId = "", existingDoc = null } = {}) {
    if (!this.ready) throw new Error("Cloud connection unavailable. Please try again.");
    const effectiveUid = this.auth?.currentUser?.uid || uid;
    if (!effectiveUid) throw new Error("Sign in required to submit or edit a success story.");

    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validStoryCats = [
      "CROP_FARMING", "ORGANIC_FARMING", "DAIRY_LIVESTOCK", "HORTICULTURE_NURSERY",
      "POULTRY_FISHERIES", "SHG_ENTERPRISE", "AGRI_INNOVATION", "RURAL_LEADERSHIP", "GENERAL"
    ];

    const title = String(data.title || "").trim().slice(0, 140);
    const body = String(data.body || "").trim().slice(0, 3000);
    const authorName = String(data.authorName || "Women Farmer Member").trim().slice(0, 80);
    const location = String(data.location || data.district || "").trim().slice(0, 120);
    const district = location.slice(0, 80);
    const storyCategory = validStoryCats.includes(data.storyCategory) ? data.storyCategory : "CROP_FARMING";
    const imageUrl = String(data.imageUrl || "").trim().slice(0, 600);
    const imagePath = String(data.imagePath || "").trim().slice(0, 260);
    const moderationNote = String(data.moderationNote || "").trim().slice(0, 300);

    const hasUnsafe = (v) =>
      /<\s*(script|iframe|object|embed|svg|style)\b/i.test(v) ||
      /javascript\s*:/i.test(v) ||
      /\bon(error|load|click|mouseover|focus)\s*=/i.test(v);

    if (title.length < 3 || body.length < 5 || authorName.length < 1) {
      throw new Error("Please complete the story title, author name, and story content.");
    }
    if (hasUnsafe(title) || hasUnsafe(body) || hasUnsafe(authorName) || hasUnsafe(location) || hasUnsafe(moderationNote)) {
      throw new Error("Scripts or unsafe HTML tags are not allowed.");
    }

    if (editId) {
      // Enforce ownership check client-side (also strictly enforced in firestore.rules)
      if (!isAdmin && existingDoc && existingDoc.authorId && existingDoc.authorId !== effectiveUid) {
        throw new Error("You can only edit your own submitted success stories.");
      }

      if (isAdmin) {
        const requestedMod = ["APPROVED", "PENDING", "DRAFT", "REJECTED"].includes(data.moderationStatus)
          ? data.moderationStatus
          : "APPROVED";
        const requestedStatus = requestedMod === "APPROVED"
          ? (data.status === "HIDDEN" ? "HIDDEN" : "ACTIVE")
          : "HIDDEN";

        const adminPayload = {
          title,
          body,
          authorName,
          location,
          district,
          storyCategory,
          imageUrl,
          imagePath,
          moderationStatus: requestedMod,
          status: requestedStatus,
          moderationNote,
          moderatedBy: effectiveUid,
          moderatedAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        await updateDoc(doc(this.db, "communityPosts", editId), adminPayload);
        return { id: editId, action: "updated", moderationStatus: requestedMod, status: requestedStatus };
      }

      // Non-admin author editing their own story: never alter authorId, never self-approve
      const authorMod = data.saveAsDraft ? "DRAFT" : "PENDING";
      const authorPayload = {
        title,
        body,
        authorName,
        location,
        district,
        storyCategory,
        imageUrl,
        imagePath,
        moderationStatus: authorMod,
        status: "HIDDEN",
        updatedAt: serverTimestamp()
      };
      await updateDoc(doc(this.db, "communityPosts", editId), authorPayload);
      return { id: editId, action: "updated", moderationStatus: authorMod, status: "HIDDEN" };
    }

    // Create new Women Success Story (authorId ALWAYS derived from authenticated UID)
    const createPayload = {
      authorId: effectiveUid,
      authorName,
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory,
      location,
      district,
      title,
      body,
      imageUrl,
      imagePath,
      helpfulCount: 0,
      commentCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    if (isAdmin) {
      const mod = ["APPROVED", "PENDING", "DRAFT", "REJECTED"].includes(data.moderationStatus)
        ? data.moderationStatus
        : "APPROVED";
      createPayload.moderationStatus = mod;
      createPayload.status = mod === "APPROVED" && data.status !== "HIDDEN" ? "ACTIVE" : "HIDDEN";
      if (moderationNote) createPayload.moderationNote = moderationNote;
      createPayload.moderatedBy = effectiveUid;
      createPayload.moderatedAt = serverTimestamp();
    } else {
      createPayload.moderationStatus = data.saveAsDraft ? "DRAFT" : "PENDING";
      createPayload.status = "HIDDEN";
    }

    const docRef = await addDoc(collection(this.db, "communityPosts"), createPayload);
    return {
      id: docRef.id,
      action: "created",
      moderationStatus: createPayload.moderationStatus,
      status: createPayload.status
    };
  }

  async moderateWomenSuccessStory(adminUid, postId, { moderationStatus = "APPROVED", status = "ACTIVE", moderationNote = "" } = {}) {
    if (!this.ready || !postId) throw new Error("Unable to moderate story.");
    const effectiveUid = this.auth?.currentUser?.uid || adminUid;
    if (!effectiveUid) throw new Error("Admin authentication required.");

    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validMod = ["APPROVED", "PENDING", "DRAFT", "REJECTED"].includes(moderationStatus)
      ? moderationStatus
      : "APPROVED";
    const resolvedStatus = validMod === "APPROVED" && status === "ACTIVE" ? "ACTIVE" : "HIDDEN";

    await updateDoc(doc(this.db, "communityPosts", postId), {
      moderationStatus: validMod,
      status: resolvedStatus,
      moderationNote: String(moderationNote || "").trim().slice(0, 300),
      moderatedBy: effectiveUid,
      moderatedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { id: postId, moderationStatus: validMod, status: resolvedStatus };
  }

  async clearWomenSuccessStoryImage(adminUid, postId, imagePath = "") {
    if (!this.ready || !postId) throw new Error("Unable to remove image.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "communityPosts", postId), {
      imageUrl: "",
      imagePath: "",
      updatedAt: serverTimestamp()
    });
    if (imagePath) {
      await this.deleteWomenStoryImage(imagePath);
    }
    return true;
  }

  // Threaded Comments & Replies (/communityPosts/{postId}/comments)
  subscribePostComments(postId, isAdmin, onData) {
    if (!this.ready || !postId || !onData) return;
    const subKey = `postComments:${postId}`;
    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const colRef = collection(this.db, "communityPosts", postId, "comments");
    const q = isAdmin
      ? query(colRef, limit(200))
      : query(colRef, where("status", "==", "ACTIVE"), limit(200));
    this.setSub(subKey, onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt || d.data().updatedAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
      })).sort((a, b) => a.createdAtMs - b.createdAtMs);
      onData(list);
    }, () => {}));
  }

  unsubscribePostComments(postId) {
    const subKey = `postComments:${postId}`;
    const unsub = this.activeUnsubs.get(subKey);
    if (typeof unsub === "function") {
      try { unsub(); } catch (_) {}
      this.activeUnsubs.delete(subKey);
    }
  }

  async savePostComment(postId, uid, authorName, data, editCommentId = "") {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    if (!postId) throw new Error("Invalid discussion post.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const cleanBody = String(data.body || "").trim().slice(0, 1000);
    if (!cleanBody) throw new Error("Comment cannot be empty.");

    if (editCommentId) {
      await updateDoc(doc(this.db, "communityPosts", postId, "comments", editCommentId), {
        body: cleanBody,
        updatedAt: serverTimestamp()
      });
    } else {
      const payload = {
        postId: String(postId).trim().slice(0, 128),
        authorId: uid,
        authorName: String(authorName || "Member").trim().slice(0, 80),
        body: cleanBody,
        status: "ACTIVE",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      const parentId = String(data.parentCommentId || "").trim().slice(0, 128);
      if (parentId) {
        payload.parentCommentId = parentId;
      }
      await addDoc(collection(this.db, "communityPosts", postId, "comments"), payload);
    }
  }

  async deletePostComment(postId, commentId) {
    if (!this.ready || !postId || !commentId) throw new Error("Invalid comment.");
    const { doc, deleteDoc } = this.mods.fsMod;
    await deleteDoc(doc(this.db, "communityPosts", postId, "comments", commentId));
  }

  async moderatePostComment(postId, commentId, status) {
    if (!this.ready || !postId || !commentId) throw new Error("Invalid comment.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "communityPosts", postId, "comments", commentId), {
      status: status === "HIDDEN" ? "HIDDEN" : "ACTIVE",
      updatedAt: serverTimestamp()
    });
  }

  // Per-User Likes / Reactions (/communityPosts/{postId}/likes/{uid})
  subscribePostLikes(postId, onData) {
    if (!this.ready || !postId || !onData) return;
    const subKey = `postLikes:${postId}`;
    if (this.activeUnsubs.has(subKey)) return;
    const { collection, query, limit, onSnapshot } = this.mods.fsMod;
    const q = query(collection(this.db, "communityPosts", postId, "likes"), limit(500));
    this.setSub(subKey, onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(list);
    }, () => {}));
  }

  unsubscribePostLikes(postId) {
    const subKey = `postLikes:${postId}`;
    const unsub = this.activeUnsubs.get(subKey);
    if (typeof unsub === "function") {
      try { unsub(); } catch (_) {}
      this.activeUnsubs.delete(subKey);
    }
  }

  async togglePostLike(postId, uid, isCurrentlyLiked, reaction = "SUPPORT") {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    if (!postId) throw new Error("Invalid discussion post.");
    const { doc, setDoc, deleteDoc, serverTimestamp } = this.mods.fsMod;
    const likeRef = doc(this.db, "communityPosts", postId, "likes", uid);
    if (isCurrentlyLiked) {
      await deleteDoc(likeRef);
    } else {
      await setDoc(likeRef, {
        userId: uid,
        reaction: ["LIKE", "HELPFUL", "SUPPORT"].includes(reaction) ? reaction : "SUPPORT",
        createdAt: serverTimestamp()
      });
    }
  }

  async reportCommunityPost(uid, reporterName, post, reason) {
    const { collection, addDoc, serverTimestamp } = this.mods.fsMod;
    await addDoc(collection(this.db, "contentReports"), {
      reporterId: uid,
      reporterName: String(reporterName || "User").trim().slice(0, 80),
      targetType: "COMMUNITY_POST",
      targetId: post.id,
      targetTitle: String(post.title || "Post").slice(0, 140),
      reason: String(reason || "Inappropriate content").trim().slice(0, 300),
      status: "PENDING",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  async reportCommunityComment(uid, reporterName, postId, comment, reason) {
    const { collection, addDoc, serverTimestamp } = this.mods.fsMod;
    await addDoc(collection(this.db, "contentReports"), {
      reporterId: uid,
      reporterName: String(reporterName || "User").trim().slice(0, 80),
      targetType: "COMMUNITY_COMMENT",
      targetId: `${String(postId || "").slice(0, 60)}/${String(comment?.id || "").slice(0, 60)}`,
      targetTitle: String(comment?.body || "Comment").slice(0, 140),
      reason: String(reason || "Inappropriate comment").trim().slice(0, 300),
      status: "PENDING",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  // --------------------------------------------------------------------------
  // 7. MEETING ZONE (/meetings — Zone-Scoped Real-Time Queries & Host CRUD)
  // --------------------------------------------------------------------------
  subscribeZoneMeetings({ zoneId, isAuthorizedMeetingHost = false, onUpdate }) {
    const zId = normalizeCommonZoneId(zoneId);
    if (!this.ready || !zId || !onUpdate) {
      this.setSub("zoneMeetings", null);
      this.activeZoneMeetingsSubKey = null;
      if (onUpdate) onUpdate("zoneMeetings", []);
      return;
    }
    const subKey = `${zId}|${Boolean(isAuthorizedMeetingHost)}`;
    if (this.activeZoneMeetingsSubKey === subKey && this.activeUnsubs.has("zoneMeetings")) {
      return;
    }
    this.setSub("zoneMeetings", null);
    this.activeZoneMeetingsSubKey = subKey;
    onUpdate("zoneMeetings", []);

    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const q = isAuthorizedMeetingHost
      ? query(collection(this.db, "meetings"), where("zoneId", "==", zId), limit(120))
      : query(collection(this.db, "meetings"), where("published", "==", true), where("zoneId", "==", zId), limit(120));
    this.setSub("zoneMeetings", onSnapshot(q, (snap) => {
      if (this.activeZoneMeetingsSubKey !== subKey) return;
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.scheduledAtEpochMs || 0) - (b.scheduledAtEpochMs || 0));
      onUpdate("zoneMeetings", list, true);
    }, () => {}));
  }

  async saveMeeting(uid, hostName, data, editId = "") {
    if (!isValidGoogleMeetUrl(data.meetUrl)) {
      throw new Error("Enter a valid Google Meet URL starting with https://meet.google.com/...");
    }
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const epochMs = parseMeetingEpochMs(data.scheduledDate, data.scheduledTime);
    const rawZone = String(data.zoneId || "").trim().toLowerCase();
    const resolvedZoneId = rawZone === "all" ? "all" : (normalizeCommonZoneId(rawZone) || "student");
    const base = {
      title: String(data.title || "").trim().slice(0, 150),
      subject: String(data.subject || "").trim().slice(0, 80),
      description: String(data.description || "").trim().slice(0, 1000),
      meetUrl: String(data.meetUrl || "").trim().slice(0, 300),
      scheduledDate: String(data.scheduledDate || "").trim().slice(0, 20),
      scheduledTime: String(data.scheduledTime || "").trim().slice(0, 20),
      scheduledAtEpochMs: epochMs,
      hostName: String(data.hostName || hostName || "Faculty").trim().slice(0, 80),
      notifyStudents: Boolean(data.notifyStudents),
      published: data.published !== false,
      zoneId: resolvedZoneId,
      updatedAt: serverTimestamp()
    };
    if (editId) {
      await updateDoc(doc(this.db, "meetings", editId), base);
    } else {
      await addDoc(collection(this.db, "meetings"), { ...base, hostUid: uid, createdAt: serverTimestamp() });
      if (base.notifyStudents) {
        await addDoc(collection(this.db, "announcements"), {
          title: `Live Meeting: ${base.title}`.slice(0, 120),
          message: `${base.subject} session with ${base.hostName} on ${base.scheduledDate} at ${base.scheduledTime}. Open Meeting Zone to join via Google Meet.`.slice(0, 500),
          audience: resolvedZoneId === "farmer" || resolvedZoneId === "women_farmer" ? "FARMERS" : (resolvedZoneId === "student" ? "STUDENTS" : "ALL"),
          active: true,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }).catch(() => {});
      }
    }
  }

  async assignMeetingZone(meetingId, zoneId) {
    if (!this.ready || !meetingId) throw new Error("Invalid meeting.");
    const raw = String(zoneId || "").trim().toLowerCase();
    const valid = raw === "all" ? "all" : normalizeCommonZoneId(raw);
    if (!valid) throw new Error("Select a valid zone.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "meetings", meetingId), {
      zoneId: valid,
      updatedAt: serverTimestamp()
    });
  }

  async deleteMeeting(meetingId) {
    const { doc, deleteDoc } = this.mods.fsMod;
    await deleteDoc(doc(this.db, "meetings", meetingId));
  }

  // --------------------------------------------------------------------------
  // 8. DOUBT ZONE PRIVATE 1-ON-1 CHAT (/doubtChats/{professorId}__{studentId})
  // Strictly isolated to concerned Student & Assigned Professor ONLY
  // --------------------------------------------------------------------------
  subscribeDoubtThreads({ uid, facultyIdentity, onStudentThreads, onProfessorThreads }) {
    if (!this.ready || !uid) return;
    const doubtKey = `${uid}|${Boolean(facultyIdentity?.isAuthorizedProfessor)}|${facultyIdentity?.professorId || ""}|${facultyIdentity?.matchedByEmail || ""}`;
    if (this.doubtSubKey === doubtKey && this.activeUnsubs.has("studentDoubtThreads")) {
      return;
    }
    this.doubtSubKey = doubtKey;
    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;

    // Student's own threads
    this.setSub("studentDoubtThreads", onSnapshot(
      query(collection(this.db, "doubtChats"), where("studentId", "==", uid), limit(100)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), updatedAtMs: getTimestampMs(d.data().updatedAt) }))
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onStudentThreads(list);
      },
      () => onStudentThreads([])
    ));

    // Professor's assigned threads
    if (facultyIdentity?.isAuthorizedProfessor) {
      let profQ = null;
      if (facultyIdentity.matchedByAccountLink && facultyIdentity.professorId) {
        profQ = query(collection(this.db, "doubtChats"), where("professorId", "==", facultyIdentity.professorId), limit(200));
      } else if (facultyIdentity.matchedByEmail) {
        profQ = query(collection(this.db, "doubtChats"), where("professorEmail", "==", facultyIdentity.matchedByEmail), limit(200));
      }
      if (profQ) {
        this.setSub("professorDoubtThreads", onSnapshot(profQ, (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), updatedAtMs: getTimestampMs(d.data().updatedAt) }))
            .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
          onProfessorThreads(list);
        }, () => onProfessorThreads([])));
      }
    } else {
      this.setSub("professorDoubtThreads", null);
      onProfessorThreads([]);
    }
  }

  subscribeDoubtMessages({ chatId, asProfessor, facultyIdentity, studentId, uid, onMessages }) {
    if (!this.ready || !chatId || !uid) return;
    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const ref = collection(this.db, "doubtChats", chatId, "messages");
    let q;
    if (asProfessor) {
      if (facultyIdentity?.matchedByAccountLink && facultyIdentity.professorId) {
        q = query(ref, where("professorId", "==", facultyIdentity.professorId), limit(250));
      } else if (facultyIdentity?.matchedByEmail) {
        q = query(ref, where("professorEmail", "==", facultyIdentity.matchedByEmail), limit(250));
      } else {
        q = query(ref, where("professorUid", "==", uid), limit(250));
      }
    } else {
      q = query(ref, where("studentId", "==", studentId), limit(250));
    }

    this.setSub("activeDoubtMessages", onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAtMs: getTimestampMs(d.data().createdAt) || Date.now() }))
        .sort((a, b) => a.createdAtMs - b.createdAtMs);
      onMessages(list);
    }, () => onMessages([])));
  }

  async sendDoubtMessage({
    uid,
    professor,
    studentId,
    studentName,
    studentSemester,
    senderRole,
    senderName,
    text,
    imageBase64 = "",
    serviceType = "STUDENT_CAREER",
    questionTitle = "",
    questionCategory = "",
    contactInfo = "",
    chatIdOverride = ""
  }) {
    if (!this.ready || !uid) throw new Error("Sign in required.");
    const { doc, collection, getDoc, setDoc, updateDoc, addDoc, serverTimestamp } = this.mods.fsMod;
    const isFarmerService = serviceType === "FARMER_ADVISOR";
    const chatId = chatIdOverride || (isFarmerService
      ? `${buildDoubtChatId(professor.id, studentId)}__farmer`
      : buildDoubtChatId(professor.id, studentId));

    const cleanText = String(text || "").trim().slice(0, 2000);
    const cleanTitle = String(questionTitle || "").trim().slice(0, 140);
    const cleanCat = String(questionCategory || "").trim().slice(0, 60);
    const cleanContact = String(contactInfo || "").trim().slice(0, 80);
    const hasImg = Boolean(imageBase64);
    if (!cleanText && !hasImg) throw new Error("Type a question or attach an image.");

    const threadRef = doc(this.db, "doubtChats", chatId);
    let existing = null;
    try {
      const snap = await getDoc(threadRef);
      if (snap.exists()) existing = snap.data();
    } catch (_) {}

    const previewSource = cleanTitle ? `${cleanTitle}: ${cleanText}` : cleanText;
    const preview = previewSource ? previewSource.slice(0, 180) : "[Photo attachment]";
    const profEmailLower = String(existing?.professorEmail ?? professor.email ?? "").trim().toLowerCase().slice(0, 120);
    const effectiveProfUid =
      senderRole === "PROFESSOR"
        ? uid
        : (existing?.professorUid || professor.authorizedUid || "").trim().slice(0, 128);
    const initialEmailStatus = senderRole === "STUDENT"
      ? (profEmailLower ? "PENDING" : "NOT_CONFIGURED")
      : undefined;

    // Step 1: Create or update parent thread FIRST (prevents Firestore rules exists() race on first message!)
    if (!existing) {
      if (senderRole !== "STUDENT" || studentId !== uid) {
        throw new Error("Only the student or farmer can start a new consultation thread.");
      }
      const threadPayload = {
        studentId: uid,
        studentName: String(studentName || (isFarmerService ? "Farmer" : "Student")).trim().slice(0, 80) || "User",
        studentSemester: isFarmerService ? 0 : Math.min(8, Math.max(0, parseInt(studentSemester, 10) || 1)),
        professorId: professor.id,
        professorName: String(professor.name || "Professor").slice(0, 100),
        professorEmail: profEmailLower,
        professorUid: effectiveProfUid,
        serviceType: isFarmerService ? "FARMER_ADVISOR" : "STUDENT_CAREER",
        lastMessagePreview: preview,
        lastSenderRole: "STUDENT",
        unreadForStudent: 0,
        unreadForProfessor: 1,
        studentLastReadAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      if (cleanTitle) threadPayload.questionTitle = cleanTitle;
      if (cleanCat) threadPayload.questionCategory = cleanCat;
      if (cleanContact) threadPayload.contactInfo = cleanContact;
      if (initialEmailStatus) threadPayload.emailDeliveryStatus = initialEmailStatus;
      await setDoc(threadRef, threadPayload);
    } else {
      const nextUnreadStudent = senderRole === "PROFESSOR" ? (existing.unreadForStudent || 0) + 1 : 0;
      const nextUnreadProf = senderRole === "STUDENT" ? (existing.unreadForProfessor || 0) + 1 : 0;
      if (senderRole === "STUDENT") {
        const updatePayload = {
          studentName: String(studentName || existing.studentName || "User").trim().slice(0, 80),
          studentSemester: isFarmerService ? 0 : Math.min(8, Math.max(0, parseInt(studentSemester, 10) || existing.studentSemester || 1)),
          lastMessagePreview: preview,
          lastSenderRole: "STUDENT",
          unreadForStudent: nextUnreadStudent,
          unreadForProfessor: nextUnreadProf,
          studentLastReadAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        if (cleanTitle) updatePayload.questionTitle = cleanTitle;
        if (cleanCat) updatePayload.questionCategory = cleanCat;
        if (cleanContact) updatePayload.contactInfo = cleanContact;
        if (initialEmailStatus) updatePayload.emailDeliveryStatus = initialEmailStatus;
        await updateDoc(threadRef, updatePayload);
      } else {
        await updateDoc(threadRef, {
          professorName: String(professor.name || existing.professorName || "Professor").slice(0, 100),
          professorUid: effectiveProfUid,
          lastMessagePreview: preview,
          lastSenderRole: "PROFESSOR",
          unreadForStudent: nextUnreadStudent,
          unreadForProfessor: nextUnreadProf,
          professorLastReadAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    }

    // Step 2: Persist message inside /doubtChats/{chatId}/messages
    const msgPayload = {
      studentId: existing?.studentId || studentId,
      professorId: existing?.professorId || professor.id,
      professorEmail: profEmailLower,
      professorUid: effectiveProfUid,
      senderId: uid,
      senderName: String(senderName || (senderRole === "PROFESSOR" ? professor.name : "User")).trim().slice(0, 80),
      senderRole,
      text: cleanText,
      hasImage: hasImg,
      readByRecipient: false,
      createdAt: serverTimestamp()
    };
    if (hasImg) msgPayload.imageBase64 = imageBase64;
    if (cleanTitle) msgPayload.questionTitle = cleanTitle;
    if (cleanCat) msgPayload.questionCategory = cleanCat;
    if (initialEmailStatus) msgPayload.emailDeliveryStatus = initialEmailStatus;

    const createdRef = await addDoc(collection(this.db, "doubtChats", chatId, "messages"), msgPayload);
    return { chatId, messageId: createdRef.id, hasConfiguredProfessorEmail: Boolean(profEmailLower) };
  }

  async triggerProfessorEmailDelivery({
    chatId,
    messageId,
    professorId,
    serviceType,
    senderName,
    contactInfo = "",
    questionTitle = "",
    questionCategory = "",
    questionText = "",
    hasAttachment = false
  }) {
    if (!this.ready || !this.auth?.currentUser) {
      return { ok: false, status: "FAILED", error: "User not signed in." };
    }
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    let status = "FAILED";
    let errText = "";

    try {
      const idToken = await this.auth.currentUser.getIdToken();
      const res = await fetch("/.netlify/functions/send-professor-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        },
        body: JSON.stringify({
          chatId,
          messageId,
          professorId,
          serviceType,
          senderName,
          contactInfo,
          questionTitle,
          questionCategory,
          questionText,
          hasAttachment,
          siteUrl: typeof window !== "undefined" ? window.location.origin : ""
        })
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        status = "NOT_CONFIGURED";
        errText = "Server email function runs on Netlify deployment once RESEND_API_KEY or BREVO_API_KEY is added.";
      } else {
        const data = await res.json();
        status = ["SENT", "FAILED", "NOT_CONFIGURED", "PENDING"].includes(data?.status) ? data.status : (data?.ok ? "SENT" : "FAILED");
        errText = String(data?.error || "").slice(0, 240);
      }
    } catch (err) {
      status = "FAILED";
      errText = String(err?.message || "Network error delivering email.").slice(0, 240);
    }

    // Record honest delivery status on message & thread in Firestore
    await updateDoc(doc(this.db, "doubtChats", chatId, "messages", messageId), {
      emailDeliveryStatus: status,
      emailDeliveryError: errText
    }).catch(() => {});

    await updateDoc(doc(this.db, "doubtChats", chatId), {
      emailDeliveryStatus: status,
      emailDeliveryError: errText,
      emailDeliveryMessageId: messageId,
      updatedAt: serverTimestamp()
    }).catch(() => {});

    return { ok: status === "SENT", status, error: errText };
  }

  async markDoubtConversationRead(uid, thread, messages, asProfessor) {
    if (!this.ready || !uid || !thread?.id) return;
    const { doc, updateDoc, writeBatch, serverTimestamp } = this.mods.fsMod;
    try {
      const threadRef = doc(this.db, "doubtChats", thread.id);
      const needsClear = asProfessor ? (thread.unreadForProfessor || 0) > 0 : (thread.unreadForStudent || 0) > 0;
      if (needsClear) {
        await updateDoc(threadRef, asProfessor
          ? { unreadForProfessor: 0, professorLastReadAt: serverTimestamp(), updatedAt: serverTimestamp() }
          : { unreadForStudent: 0, studentLastReadAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      const unread = (messages || []).filter((m) => !m.readByRecipient && m.senderId !== uid && m.id);
      if (unread.length > 0) {
        const batch = writeBatch(this.db);
        unread.slice(0, 40).forEach((m) => {
          batch.update(doc(this.db, "doubtChats", thread.id, "messages", m.id), { readByRecipient: true });
        });
        await batch.commit();
      }
    } catch (_) {}
  }

  async deleteOwnDoubtMessage(chatId, messageId) {
    const { doc, deleteDoc } = this.mods.fsMod;
    await deleteDoc(doc(this.db, "doubtChats", chatId, "messages", messageId));
  }

  // --------------------------------------------------------------------------
  // 9. ADMIN CONTENT & CONFIGURATION CRUD
  // --------------------------------------------------------------------------
  async saveStudyMaterial(uid, data, editId = "") {
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validSubjects = [
      "AGRONOMY", "SOIL_SCIENCE", "GENETICS_BREEDING", "PLANT_PATHOLOGY", "ENTOMOLOGY",
      "HORTICULTURE", "AGRI_ECONOMICS", "AGRI_EXTENSION", "SEED_SCIENCE", "PLANT_PHYSIOLOGY",
      "AGRI_ENGINEERING", "ANIMAL_HUSBANDRY", "OTHER"
    ];
    const validOrigins = ["OFFICIAL_PUBLICATION", "VERIFIED_FACULTY", "CURATED_REFERENCE", "AI_PRACTICE"];
    const validLanguages = ["EN", "BN", "HI", "BILINGUAL"];
    const validExams = [
      "ALL", "BSC_SEMESTER", "ICAR_ENTRANCE", "ICAR_JRF", "CUET_PG", "IBPS_AFO", "NABARD", "STATE_AO", "OTHER_COMPETITIVE"
    ];
    const validPyqOrigins = ["OFFICIAL_PYQ", "PRACTICE_SET", "AI_PRACTICE"];
    const category = ["NOTES_PDF", "VIDEO_LECTURE", "PYQ", "PRACTICAL"].includes(data.category) ? data.category : "NOTES_PDF";
    const title = String(data.title || "").trim().slice(0, 150);
    const subject = String(data.subject || "").trim().slice(0, 80);
    const summary = String(data.summary || "").trim().slice(0, 1000);
    if (title.length < 2) throw new Error("Title must be at least 2 characters.");
    if (subject.length < 2) throw new Error("Subject must be at least 2 characters.");
    if (summary.length < 5) throw new Error("Description / Summary must be at least 5 characters.");

    let resourceUrl = String(data.resourceUrl || "").trim().slice(0, 400);
    let youtubeUrl = String(data.youtubeUrl || "").trim().slice(0, 400);
    let youtubeVideoId = String(data.youtubeVideoId || "").trim().slice(0, 20);
    let thumbnailUrl = String(data.thumbnailUrl || "").trim().slice(0, 400);

    if (category === "VIDEO_LECTURE") {
      const yt = normalizeYouTubeUrlForSave(youtubeUrl || resourceUrl || youtubeVideoId, { allowPlaylist: false, required: true });
      if (!yt.ok) throw new Error(yt.error || "Please provide a valid YouTube video URL.");
      youtubeUrl = yt.watchUrl;
      resourceUrl = yt.watchUrl;
      youtubeVideoId = yt.videoId;
      if (!thumbnailUrl) thumbnailUrl = yt.thumbnailUrl;
    }

    const base = {
      title,
      semester: Math.min(8, Math.max(1, parseInt(data.semester, 10) || 1)),
      subject,
      category,
      summary,
      contentText: String(data.contentText || "").trim().slice(0, 12000),
      verifiedForAi: data.verifiedForAi !== false,
      resourceUrl,
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (typeof data.titleBn === "string" && data.titleBn.trim()) base.titleBn = data.titleBn.trim().slice(0, 180);
    if (data.subjectKey && validSubjects.includes(data.subjectKey)) base.subjectKey = data.subjectKey;
    if (typeof data.topic === "string" && data.topic.trim()) base.topic = data.topic.trim().slice(0, 120);
    if (typeof data.summaryBn === "string" && data.summaryBn.trim()) base.summaryBn = data.summaryBn.trim().slice(0, 1000);
    if (typeof data.contentTextBn === "string" && data.contentTextBn.trim()) base.contentTextBn = data.contentTextBn.trim().slice(0, 12000);
    if (typeof data.sourceName === "string" && data.sourceName.trim()) base.sourceName = data.sourceName.trim().slice(0, 140);
    if (typeof data.sourceUrl === "string" && data.sourceUrl.trim()) base.sourceUrl = data.sourceUrl.trim().slice(0, 400);
    if (typeof data.referenceCitation === "string" && data.referenceCitation.trim()) base.referenceCitation = data.referenceCitation.trim().slice(0, 300);
    if (typeof data.lastUpdatedDate === "string" && data.lastUpdatedDate.trim()) base.lastUpdatedDate = data.lastUpdatedDate.trim().slice(0, 30);
    if (typeof data.downloadPermitted === "boolean") base.downloadPermitted = data.downloadPermitted;
    if (data.contentOrigin && validOrigins.includes(data.contentOrigin)) base.contentOrigin = data.contentOrigin;
    if (Array.isArray(data.examTags) && data.examTags.length) base.examTags = data.examTags.slice(0, 10);
    if (data.language && validLanguages.includes(data.language)) base.language = data.language;
    if (youtubeUrl) base.youtubeUrl = youtubeUrl.slice(0, 400);
    if (youtubeVideoId) base.youtubeVideoId = youtubeVideoId.slice(0, 20);
    if (thumbnailUrl) base.thumbnailUrl = thumbnailUrl.slice(0, 400);
    if (data.examCategory && validExams.includes(data.examCategory)) base.examCategory = data.examCategory;
    if (typeof data.examYear === "string" && data.examYear.trim()) base.examYear = data.examYear.trim().slice(0, 20);
    if (typeof data.answerKeyUrl === "string" && data.answerKeyUrl.trim()) base.answerKeyUrl = data.answerKeyUrl.trim().slice(0, 400);
    if (data.pyqOrigin && validPyqOrigins.includes(data.pyqOrigin)) base.pyqOrigin = data.pyqOrigin;
    if (typeof data.fileName === "string" && data.fileName.trim()) base.fileName = data.fileName.trim().slice(0, 180);
    if (typeof data.fileType === "string" && data.fileType.trim()) base.fileType = data.fileType.trim().slice(0, 20);

    if (editId) {
      await updateDoc(doc(this.db, "studyMaterials", editId), base);
    } else {
      await addDoc(collection(this.db, "studyMaterials"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async toggleStudyMaterialPublished(id, published) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "studyMaterials", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteStudyMaterial(id) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "studyMaterials", id));
  }

  async saveQuizQuestion(uid, data, editId = "") {
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const options = (data.options || []).map((o) => String(o || "").trim().slice(0, 160));
    if (options.length !== 4 || options.some((o) => !o)) throw new Error("All 4 MCQ options are required.");
    const validSubjects = [
      "AGRONOMY", "SOIL_SCIENCE", "GENETICS_BREEDING", "PLANT_PATHOLOGY", "ENTOMOLOGY",
      "HORTICULTURE", "AGRI_ECONOMICS", "AGRI_EXTENSION", "SEED_SCIENCE", "PLANT_PHYSIOLOGY",
      "AGRI_ENGINEERING", "ANIMAL_HUSBANDRY", "OTHER"
    ];
    const validTypes = ["OFFICIAL_PYQ", "VERIFIED_PUBLISHED", "PRACTICE", "AI_GENERATED"];
    const validDiffs = ["EASY", "MEDIUM", "HARD"];
    const validExams = [
      "BSC_SEMESTER", "ICAR_ENTRANCE", "ICAR_JRF", "CUET_PG", "IBPS_AFO", "NABARD", "STATE_AO", "OTHER_COMPETITIVE"
    ];
    const base = {
      title: String(data.title || "").trim().slice(0, 120),
      semester: Math.min(8, Math.max(1, parseInt(data.semester, 10) || 1)),
      subject: String(data.subject || "").trim().slice(0, 80),
      questionText: String(data.questionText || "").trim().slice(0, 500),
      options,
      correctIndex: Math.min(3, Math.max(0, parseInt(data.correctIndex, 10) || 0)),
      explanation: String(data.explanation || "").trim().slice(0, 500),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (data.subjectKey && validSubjects.includes(data.subjectKey)) base.subjectKey = data.subjectKey;
    if (typeof data.topic === "string" && data.topic.trim()) base.topic = data.topic.trim().slice(0, 120);
    if (typeof data.questionTextBn === "string" && data.questionTextBn.trim()) base.questionTextBn = data.questionTextBn.trim().slice(0, 500);
    if (typeof data.explanationBn === "string" && data.explanationBn.trim()) base.explanationBn = data.explanationBn.trim().slice(0, 500);
    if (data.questionType && validTypes.includes(data.questionType)) base.questionType = data.questionType;
    if (data.difficulty && validDiffs.includes(data.difficulty)) base.difficulty = data.difficulty;
    if (data.examCategory && validExams.includes(data.examCategory)) base.examCategory = data.examCategory;
    if (typeof data.examYear === "string" && data.examYear.trim()) base.examYear = data.examYear.trim().slice(0, 20);
    if (typeof data.sourcePaper === "string" && data.sourcePaper.trim()) base.sourcePaper = data.sourcePaper.trim().slice(0, 160);
    if (typeof data.sourceUrl === "string" && data.sourceUrl.trim()) base.sourceUrl = data.sourceUrl.trim().slice(0, 400);

    if (editId) {
      await updateDoc(doc(this.db, "quizzes", editId), base);
    } else {
      await addDoc(collection(this.db, "quizzes"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async toggleQuizPublished(id, published) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "quizzes", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteQuizQuestion(id) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "quizzes", id));
  }

  async saveCareerOpportunity(uid, data, editId = "") {
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const base = {
      title: String(data.title || "").trim().slice(0, 150),
      organization: String(data.organization || "").trim().slice(0, 120),
      category: ["GOVT_JOB", "PRIVATE_JOB", "SCHOLARSHIP", "INTERNSHIP", "COMPETITIVE_EXAM"].includes(data.category) ? data.category : "GOVT_JOB",
      eligibility: String(data.eligibility || "").trim().slice(0, 200),
      deadline: String(data.deadline || "").trim().slice(0, 40),
      description: String(data.description || "").trim().slice(0, 1000),
      applyUrl: String(data.applyUrl || "").trim().slice(0, 400),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (editId) {
      await updateDoc(doc(this.db, "careerOpportunities", editId), base);
    } else {
      await addDoc(collection(this.db, "careerOpportunities"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async deleteCareerOpportunity(id) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "careerOpportunities", id));
  }

  async saveAnnouncement(uid, data, editId = "") {
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const base = {
      title: String(data.title || "").trim().slice(0, 120),
      message: String(data.message || "").trim().slice(0, 500),
      audience: ["ALL", "STUDENTS", "FARMERS"].includes(data.audience) ? data.audience : "ALL",
      active: data.active !== false,
      updatedAt: serverTimestamp()
    };
    if (editId) {
      await updateDoc(doc(this.db, "announcements", editId), base);
    } else {
      await addDoc(collection(this.db, "announcements"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async deleteAnnouncement(id) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "announcements", id));
  }

  async saveProfessorAsAdmin(adminUid, prof) {
    const { doc, setDoc, serverTimestamp } = this.mods.fsMod;
    const id = String(prof.id || "").trim() || ("prof_" + String(prof.name || "faculty").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40));
    const cleanEmail = String(prof.email || "").trim().toLowerCase().slice(0, 120);
    const cleanUid = String(prof.authorizedUid || "").trim().slice(0, 128);

    await setDoc(doc(this.db, "professors", id), {
      name: String(prof.name || "").trim().slice(0, 100),
      designation: String(prof.designation || "Assistant Professor").trim().slice(0, 100),
      qualification: String(prof.qualification || "").trim().slice(0, 100),
      subject: String(prof.subject || "").trim().slice(0, 80),
      department: String(prof.department || "Biological Science").trim().slice(0, 100),
      email: cleanEmail,
      specialization: String(prof.specialization || "").trim().slice(0, 200),
      avatarUrl: String(prof.avatarUrl || "").trim().slice(0, 500),
      authorizedUid: cleanUid,
      canHostMeetings: prof.canHostMeetings !== false,
      active: prof.active !== false,
      displayOrder: Math.min(100, Math.max(0, parseInt(prof.displayOrder, 10) || 10)),
      updatedAt: serverTimestamp()
    });

    if (cleanUid) {
      await setDoc(doc(this.db, "professorAccounts", cleanUid), {
        professorId: id,
        email: cleanEmail,
        canHostMeetings: prof.canHostMeetings !== false,
        active: prof.active !== false,
        addedBy: adminUid,
        createdAt: serverTimestamp()
      });
    }
  }

  async syncOfficialFacultyToFirestore() {
    const { doc, writeBatch, serverTimestamp } = this.mods.fsMod;
    const batch = writeBatch(this.db);
    OFFICIAL_FACULTY.forEach((p) => {
      batch.set(doc(this.db, "professors", p.id), {
        name: p.name,
        designation: p.designation,
        qualification: p.qualification,
        subject: p.subject,
        department: p.department,
        email: p.email.toLowerCase(),
        specialization: p.specialization,
        avatarUrl: p.avatarUrl,
        authorizedUid: p.authorizedUid,
        canHostMeetings: p.canHostMeetings,
        active: p.active,
        displayOrder: p.displayOrder,
        updatedAt: serverTimestamp()
      });
    });
    await batch.commit();
  }

  async saveAppSettings(settings) {
    const { doc, setDoc, serverTimestamp } = this.mods.fsMod;
    await setDoc(doc(this.db, "appSettings", "global"), {
      whatsappNumber: String(settings.whatsappNumber || "+919000000000").trim().slice(0, 25),
      whatsappGroupInviteUrl: String(settings.whatsappGroupInviteUrl || "").trim().slice(0, 300),
      supportEmail: String(settings.supportEmail || FOUNDER_EMAIL).trim().slice(0, 120),
      aboutText: String(settings.aboutText || DEFAULT_APP_SETTINGS.aboutText).trim().slice(0, 1000),
      heroHeadline: String(settings.heroHeadline || DEFAULT_APP_SETTINGS.heroHeadline).trim().slice(0, 140),
      studentModuleEnabled: settings.studentModuleEnabled !== false,
      moneyManagerEnabled: settings.moneyManagerEnabled !== false,
      farmerModuleEnabled: settings.farmerModuleEnabled !== false,
      toolsModuleEnabled: settings.toolsModuleEnabled !== false,
      aiAssistantEnabled: settings.aiAssistantEnabled !== false,
      careerModuleEnabled: settings.careerModuleEnabled !== false,
      communityModuleEnabled: settings.communityModuleEnabled !== false,
      meetingZoneEnabled: settings.meetingZoneEnabled !== false,
      doubtZoneEnabled: settings.doubtZoneEnabled !== false,
      aiModelName: settings.aiModelName === "gemini-3.5-flash-lite" ? "gemini-3.5-flash-lite" : "gemini-3.8-flash",
      aiFreeSearchEnabled: settings.aiFreeSearchEnabled !== false,
      aiDailyLimitPerUser: Math.min(200, Math.max(1, parseInt(settings.aiDailyLimitPerUser, 10) || 25)),
      aiPaidServicesApproved: Boolean(settings.aiPaidServicesApproved),
      maintenanceBanner: String(settings.maintenanceBanner || "").trim().slice(0, 300),
      iywfBannerEnabled: settings.iywfBannerEnabled !== false,
      iywfBannerHeadline: String(settings.iywfBannerHeadline || DEFAULT_APP_SETTINGS.iywfBannerHeadline).trim().slice(0, 160),
      iywfBannerSubtext: String(settings.iywfBannerSubtext || DEFAULT_APP_SETTINGS.iywfBannerSubtext).trim().slice(0, 240),
      iywfBannerCtaText: String(settings.iywfBannerCtaText || DEFAULT_APP_SETTINGS.iywfBannerCtaText).trim().slice(0, 60),
      iywfBannerCtaRoute: ["women-farmer", "farmer-zone", "skill-zone", "student-zone", "community"].includes(String(settings.iywfBannerCtaRoute || "").trim())
        ? String(settings.iywfBannerCtaRoute).trim()
        : "women-farmer",
      iywfScene1Image: String(settings.iywfScene1Image || "").trim().slice(0, 400),
      iywfScene2Image: String(settings.iywfScene2Image || "").trim().slice(0, 400),
      iywfScene3Image: String(settings.iywfScene3Image || "").trim().slice(0, 400),
      updatedAt: serverTimestamp()
    });
  }

  async saveHomePromoBanner(rawConfig) {
    if (!this.ready) throw new Error("Firebase is not connected. Check your internet connection.");
    const { doc, setDoc, serverTimestamp } = this.mods.fsMod;
    const normalized = normalizeHomePromoBanner(rawConfig);
    await setDoc(doc(this.db, "app_settings", "home_promo_banner"), {
      enabled: Boolean(normalized.enabled),
      ctaText: normalized.ctaText,
      slides: normalized.slides.map((s) => ({
        imageUrl: s.imageUrl,
        badge: s.badge,
        title: s.title,
        subtitle: s.subtitle
      })),
      updatedAt: serverTimestamp()
    });
  }

  async addAdminRole(founderUid, targetUid, email, roleTitle) {
    const { doc, setDoc, serverTimestamp } = this.mods.fsMod;
    await setDoc(doc(this.db, "admins", targetUid.trim()), {
      email: email.trim().toLowerCase().slice(0, 120),
      roleTitle: (roleTitle || "Admin").trim().slice(0, 60),
      addedBy: founderUid,
      createdAt: serverTimestamp()
    });
  }

  async removeAdminRole(targetUid) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "admins", targetUid));
  }

  // Verified Market Prices CRUD (Admin-only writes, publicly readable)
  async saveMarketPriceAsAdmin(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const minP = Math.max(0, Number(data.minPrice) || 0);
    const maxP = Math.max(minP, Number(data.maxPrice) || minP);
    const modalP = Math.max(0, Number(data.modalPrice) || Math.round((minP + maxP) / 2));
    const base = {
      cropName: String(data.cropName || "").trim().slice(0, 80),
      cropNameBn: String(data.cropNameBn || "").trim().slice(0, 80),
      state: String(data.state || "West Bengal").trim().slice(0, 60),
      district: String(data.district || "").trim().slice(0, 80),
      marketName: String(data.marketName || "").trim().slice(0, 100),
      unit: String(data.unit || "₹ / Quintal").trim().slice(0, 40),
      minPrice: minP,
      maxPrice: maxP,
      modalPrice: modalP,
      reportDate: String(data.reportDate || new Date().toISOString().slice(0, 10)).trim().slice(0, 30),
      sourceName: String(data.sourceName || "").trim().slice(0, 120),
      sourceUrl: String(data.sourceUrl || "").trim().slice(0, 400),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (editId) {
      await updateDoc(doc(this.db, "marketPrices", editId), base);
    } else {
      await addDoc(collection(this.db, "marketPrices"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async deleteMarketPriceAsAdmin(id) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "marketPrices", id));
  }

  // --------------------------------------------------------------------------
  // PHASE 5: AGRICULTURE GOVERNMENT SCHEMES ADMIN MANAGEMENT + UPDATE HISTORY
  // --------------------------------------------------------------------------
  _validateSchemeHttpUrl(rawUrl, required = false, label = "URL") {
    const cleaned = String(rawUrl || "").trim().slice(0, 400);
    if (!cleaned) {
      if (required) throw new Error(`${label} is required and must start with https:// or http://.`);
      return "";
    }
    if (!/^https?:\/\//i.test(cleaned)) {
      throw new Error(`${label} must start with https:// or http://.`);
    }
    return cleaned;
  }

  _buildAgricultureSchemePayload(data) {
    const cleanList = (arr, maxItems = 20, maxLen = 220) =>
      (Array.isArray(arr) ? arr : [])
        .map((x) => String(x || "").trim().slice(0, maxLen))
        .filter(Boolean)
        .slice(0, maxItems);

    const cleanDocs = (docs) =>
      (Array.isArray(docs) ? docs : [])
        .map((d) => {
          if (typeof d === "string") {
            const s = d.trim().slice(0, 200);
            return s ? { en: s, bn: s, mandatory: true } : null;
          }
          const en = String(d?.en || "").trim().slice(0, 200);
          const bn = String(d?.bn || en).trim().slice(0, 220);
          if (!en && !bn) return null;
          return { en: en || bn, bn: bn || en, mandatory: d?.mandatory !== false };
        })
        .filter(Boolean)
        .slice(0, 20);

    const name = String(data.name || "").trim().slice(0, 200);
    if (name.length < 2) throw new Error("Scheme Name (English) must be at least 2 characters.");

    const rawSlug = String(data.schemeSlug || data.id || name)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
    const schemeSlug = rawSlug.length >= 2 ? rawSlug : `scheme-${Date.now()}`;

    const officialSourceUrl = this._validateSchemeHttpUrl(
      data.officialSourceUrl || data.officialPortalUrl,
      true,
      "Official Source URL"
    );
    const officialPortalUrl = this._validateSchemeHttpUrl(data.officialPortalUrl, false, "Official Application Portal URL");

    const purpose = String(data.purpose || "").trim().slice(0, 1200);
    const benefits = String(data.benefits || "").trim().slice(0, 1500);
    const department = String(data.department || "").trim().slice(0, 200);
    if (purpose.length < 2) throw new Error("Scheme Purpose is required.");
    if (benefits.length < 2) throw new Error("Scheme Benefits are required.");
    if (department.length < 2) throw new Error("Relevant Government Department is required.");

    const validLevels = ["CENTRAL", "STATE", "DISTRICT"];
    const validStatuses = ["ACTIVE", "SEASONAL", "UNVERIFIED", "OUTDATED", "CLOSED"];
    const elig = data.eligibility || {};

    return {
      schemeSlug,
      name,
      nameBn: String(data.nameBn || "").trim().slice(0, 220),
      category: String(data.category || "OTHER_AGRI").trim(),
      secondaryCategories: cleanList(data.secondaryCategories, 5, 40),
      womenFarmerEligible: data.womenFarmerEligible !== false,
      govtLevel: validLevels.includes(data.govtLevel) ? data.govtLevel : "CENTRAL",
      applicableState: String(data.applicableState || "All India").trim().slice(0, 80) || "All India",
      applicableRegion: String(data.applicableRegion || data.applicableState || "All India").trim().slice(0, 220),
      applicableRegionBn: String(data.applicableRegionBn || "").trim().slice(0, 240),
      applicableDistricts: cleanList(data.applicableDistricts, 60, 80),
      purpose,
      purposeBn: String(data.purposeBn || "").trim().slice(0, 1400),
      benefits,
      benefitsBn: String(data.benefitsBn || "").trim().slice(0, 1700),
      eligibleCategories: String(data.eligibleCategories ?? elig.eligibleCategories ?? "").trim().slice(0, 600),
      eligibleCategoriesBn: String(data.eligibleCategoriesBn ?? elig.eligibleCategoriesBn ?? "").trim().slice(0, 700),
      landholding: String(data.landholding ?? elig.landholding ?? "").trim().slice(0, 500),
      landholdingBn: String(data.landholdingBn ?? elig.landholdingBn ?? "").trim().slice(0, 600),
      tenantFarmers: String(data.tenantFarmers ?? elig.tenantFarmers ?? "").trim().slice(0, 500),
      tenantFarmersBn: String(data.tenantFarmersBn ?? elig.tenantFarmersBn ?? "").trim().slice(0, 600),
      womenFarmers: String(data.womenFarmers ?? elig.womenFarmers ?? "").trim().slice(0, 500),
      womenFarmersBn: String(data.womenFarmersBn ?? elig.womenFarmersBn ?? "").trim().slice(0, 600),
      ageLimit: String(data.ageLimit ?? elig.ageLimit ?? "").trim().slice(0, 240),
      ageLimitBn: String(data.ageLimitBn ?? elig.ageLimitBn ?? "").trim().slice(0, 260),
      incomeLimit: String(data.incomeLimit ?? elig.incomeLimit ?? "").trim().slice(0, 400),
      incomeLimitBn: String(data.incomeLimitBn ?? elig.incomeLimitBn ?? "").trim().slice(0, 450),
      residency: String(data.residency ?? elig.residency ?? "").trim().slice(0, 400),
      residencyBn: String(data.residencyBn ?? elig.residencyBn ?? "").trim().slice(0, 450),
      whoCanApply: cleanList(data.whoCanApply, 20, 240),
      whoCanApplyBn: cleanList(data.whoCanApplyBn, 20, 260),
      whoCannotApply: cleanList(data.whoCannotApply, 20, 240),
      whoCannotApplyBn: cleanList(data.whoCannotApplyBn, 20, 260),
      requiredDocuments: cleanDocs(data.requiredDocuments),
      applicationProcess: String(data.applicationProcess || "").trim().slice(0, 1500),
      applicationProcessBn: String(data.applicationProcessBn || "").trim().slice(0, 1700),
      officialPortalUrl,
      offlineProcess: String(data.offlineProcess || "").trim().slice(0, 1200),
      offlineProcessBn: String(data.offlineProcessBn || "").trim().slice(0, 1400),
      department,
      departmentBn: String(data.departmentBn || "").trim().slice(0, 220),
      helpline: String(data.helpline || "").trim().slice(0, 180),
      helplineBn: String(data.helplineBn || "").trim().slice(0, 200),
      helplineTel: String(data.helplineTel || "").replace(/[^0-9+]/g, "").slice(0, 30),
      deadline: String(data.deadline || "").trim().slice(0, 240),
      deadlineBn: String(data.deadlineBn || "").trim().slice(0, 260),
      status: validStatuses.includes(data.status) ? data.status : "UNVERIFIED",
      lastVerifiedDate: String(data.lastVerifiedDate || "").trim().slice(0, 30),
      officialSourceUrl,
      officialSourceName: String(data.officialSourceName || department).trim().slice(0, 180) || "Official Government Source",
      lastUpdateNote: String(data.lastUpdateNote || "").trim().slice(0, 400),
      published: data.published !== false
    };
  }

  async _logAgricultureSchemeHistory(uid, actorEmail, {
    schemeId,
    schemeName,
    action,
    statusAfter,
    lastVerifiedDate = "",
    officialSourceUrl = "",
    summary = ""
  }) {
    const { collection, addDoc, serverTimestamp } = this.mods.fsMod;
    try {
      await addDoc(collection(this.db, "agricultureSchemeHistory"), {
        schemeId: String(schemeId || "unknown").slice(0, 128),
        schemeName: String(schemeName || "Scheme").slice(0, 200),
        action,
        statusAfter,
        lastVerifiedDate: String(lastVerifiedDate || "").slice(0, 30),
        officialSourceUrl: /^https?:\/\//i.test(String(officialSourceUrl || "")) ? String(officialSourceUrl).slice(0, 400) : "",
        summary: String(summary || `${action} on ${schemeName}`).slice(0, 400),
        actorUid: uid,
        actorEmail: String(actorEmail || "").trim().toLowerCase().slice(0, 120),
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn("Scheme history log failed:", err);
    }
  }

  async saveAgricultureSchemeAsAdmin(uid, actorEmail, data, editCloudId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const base = this._buildAgricultureSchemePayload(data);
    let targetId = editCloudId;
    if (editCloudId) {
      await updateDoc(doc(this.db, "agricultureSchemes", editCloudId), {
        ...base,
        updatedAt: serverTimestamp()
      });
    } else {
      const ref = await addDoc(collection(this.db, "agricultureSchemes"), {
        ...base,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      targetId = ref.id;
    }

    await this._logAgricultureSchemeHistory(uid, actorEmail, {
      schemeId: targetId,
      schemeName: base.name,
      action: editCloudId ? "UPDATE" : "CREATE",
      statusAfter: base.status,
      lastVerifiedDate: base.lastVerifiedDate,
      officialSourceUrl: base.officialSourceUrl,
      summary: base.lastUpdateNote || (editCloudId ? `Updated scheme details (${base.status})` : `Created scheme (${base.status})`)
    });
    return targetId;
  }

  async toggleAgricultureSchemePublishAsAdmin(uid, actorEmail, scheme, nextPublished) {
    if (!this.ready || !uid || !scheme) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    if (scheme.cloudId) {
      await updateDoc(doc(this.db, "agricultureSchemes", scheme.cloudId), {
        published: Boolean(nextPublished),
        updatedAt: serverTimestamp()
      });
      await this._logAgricultureSchemeHistory(uid, actorEmail, {
        schemeId: scheme.cloudId,
        schemeName: scheme.name,
        action: nextPublished ? "PUBLISH" : "UNPUBLISH",
        statusAfter: scheme.status || "ACTIVE",
        lastVerifiedDate: scheme.lastVerifiedDate || "",
        officialSourceUrl: scheme.officialSourceUrl || "",
        summary: nextPublished ? "Published scheme to farmers" : "Unpublished scheme from public view"
      });
      return scheme.cloudId;
    }
    // Baseline scheme not yet in Firestore: create a cloud override document with the requested publish state
    return this.saveAgricultureSchemeAsAdmin(uid, actorEmail, {
      ...scheme,
      schemeSlug: scheme.id,
      published: Boolean(nextPublished),
      lastUpdateNote: nextPublished ? "Published via Admin Control Studio" : "Unpublished via Admin Control Studio"
    }, "");
  }

  async markAgricultureSchemeStatusAsAdmin(uid, actorEmail, scheme, nextStatus, note = "") {
    if (!this.ready || !uid || !scheme) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const action = nextStatus === "OUTDATED" ? "MARK_OUTDATED" : "STATUS_CHANGE";
    const summary = note || `Changed scheme status to ${nextStatus}`;
    if (scheme.cloudId) {
      await updateDoc(doc(this.db, "agricultureSchemes", scheme.cloudId), {
        status: nextStatus,
        lastUpdateNote: summary.slice(0, 400),
        updatedAt: serverTimestamp()
      });
      await this._logAgricultureSchemeHistory(uid, actorEmail, {
        schemeId: scheme.cloudId,
        schemeName: scheme.name,
        action,
        statusAfter: nextStatus,
        lastVerifiedDate: scheme.lastVerifiedDate || "",
        officialSourceUrl: scheme.officialSourceUrl || "",
        summary
      });
      return scheme.cloudId;
    }
    return this.saveAgricultureSchemeAsAdmin(uid, actorEmail, {
      ...scheme,
      schemeSlug: scheme.id,
      status: nextStatus,
      lastUpdateNote: summary
    }, "");
  }

  async deleteAgricultureSchemeAsAdmin(uid, actorEmail, cloudId, schemeName = "Scheme") {
    if (!this.ready || !uid || !cloudId) throw new Error("Admin sign-in and Cloud Scheme ID required.");
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "agricultureSchemes", cloudId));
    await this._logAgricultureSchemeHistory(uid, actorEmail, {
      schemeId: cloudId,
      schemeName,
      action: "DELETE",
      statusAfter: "DELETED",
      lastVerifiedDate: "",
      officialSourceUrl: "",
      summary: `Removed cloud scheme entry (${schemeName})`
    });
  }

  async deleteProfessorAsAdmin(id) {
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "professors", id));
  }

  // Super Admin Approval for Pending Professor Role Requests
  async approveProfessorRequest(adminUid, applicantUser) {
    if (!this.ready || !adminUid || !applicantUser?.id) throw new Error("Super Admin sign-in required.");
    const { doc, setDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const targetUid = applicantUser.id;
    const profId = `prof_${targetUid.slice(0, 24).replace(/[^a-zA-Z0-9_]/g, "_")}`;
    const cleanEmail = (applicantUser.email || "").endsWith(".gurujivision.app")
      ? ""
      : String(applicantUser.email || "").trim().toLowerCase().slice(0, 120);

    await updateDoc(doc(this.db, "users", targetUid), {
      role: "PROFESSOR",
      professorApprovalStatus: "APPROVED",
      updatedAt: serverTimestamp()
    });

    await setDoc(doc(this.db, "professorAccounts", targetUid), {
      professorId: profId,
      email: cleanEmail,
      canHostMeetings: true,
      active: true,
      addedBy: adminUid,
      createdAt: serverTimestamp()
    });

    await setDoc(doc(this.db, "professors", profId), {
      name: String(applicantUser.displayName || "Professor").trim().slice(0, 100),
      designation: "Faculty Advisor",
      qualification: "",
      subject: String(applicantUser.subjectSpecialization || "Agriculture").trim().slice(0, 80),
      department: String(applicantUser.department || applicantUser.institutionOrVillage || "Agricultural Sciences").trim().slice(0, 100),
      email: cleanEmail,
      specialization: String(applicantUser.subjectSpecialization || "Agricultural Guidance & Research").trim().slice(0, 200),
      avatarUrl: String(applicantUser.photoUrl || "").slice(0, 500),
      authorizedUid: targetUid,
      canHostMeetings: true,
      active: true,
      displayOrder: 20,
      updatedAt: serverTimestamp()
    });
  }

  async rejectProfessorRequest(targetUid) {
    if (!this.ready || !targetUid) throw new Error("Super Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "users", targetUid), {
      professorApprovalStatus: "REJECTED",
      updatedAt: serverTimestamp()
    });
  }

  // Firebase Storage Upload (for Admin & Authorized Content Manager PDF/DOC/PPT/TXT uploads)
  async uploadPdfToStorage(file, { uploaderUid = "", useOwnerScopedPath = false } = {}) {
    if (!this.ready || !this.storage) throw new Error("Firebase Storage unavailable.");
    const allowedMimes = new Set([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain"
    ]);
    const extToMime = {
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".ppt": "application/vnd.ms-powerpoint",
      ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      ".txt": "text/plain"
    };
    const lowerName = String(file?.name || "").toLowerCase();
    const matchedExt = Object.keys(extToMime).find((ext) => lowerName.endsWith(ext));
    const resolvedType = allowedMimes.has(file?.type) ? file.type : (matchedExt ? extToMime[matchedExt] : "");
    if (!resolvedType) {
      throw new Error("Unsupported document format. Allowed: PDF, DOC, DOCX, PPT, PPTX, TXT.");
    }
    if (file.size > 25 * 1024 * 1024) {
      throw new Error("File exceeds the 25 MB limit.");
    }
    const { ref, uploadBytes, getDownloadURL } = this.mods.storageMod;
    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`.slice(0, 175);
    const storagePath = (useOwnerScopedPath && uploaderUid)
      ? `study_materials/${uploaderUid}/${safeName}`
      : `study_materials/${safeName}`;
    const storageRef = ref(this.storage, storagePath);
    await uploadBytes(storageRef, file, { contentType: resolvedType });
    return getDownloadURL(storageRef);
  }

  // --------------------------------------------------------------------------
  // 10. OWNER CONTROL CENTER TELEMETRY (Founder-Only, NEVER private finances)
  // --------------------------------------------------------------------------
  subscribeOwnerTelemetry(isSuperAdmin, onUpdate) {
    if (!this.ready || !isSuperAdmin) return;
    if (this.ownerTelemetrySubscribed && this.activeUnsubs.has("ownerUsers")) return;
    this.ownerTelemetrySubscribed = true;
    const { collection, query, limit, onSnapshot } = this.mods.fsMod;

    const specs = [
      ["ownerUsers", "users", 250],
      ["ownerAdmins", "admins", 100],
      ["ownerActivities", "activityEvents", 200],
      ["ownerExamStats", "examStats", 200],
      ["ownerAiLogs", "aiUsageLogs", 200],
      ["ownerErrorLogs", "errorLogs", 100],
      ["ownerContentReports", "contentReports", 100],
      ["ownerAuditLogs", "adminAuditLogs", 100]
    ];

    specs.forEach(([stateKey, colName, lim]) => {
      this.setSub(stateKey, onSnapshot(query(collection(this.db, colName), limit(lim)), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAtMs: getTimestampMs(d.data().createdAt) }))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        onUpdate(stateKey, list);
      }, () => {}));
    });
  }

  async resolveErrorLog(id) {
    await this.mods.fsMod.updateDoc(this.mods.fsMod.doc(this.db, "errorLogs", id), { resolved: true });
  }

  async updateContentReportStatus(id, status) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "contentReports", id), { status, updatedAt: serverTimestamp() });
  }

  // --------------------------------------------------------------------------
  // 11. PHASE 7: STUDY BOOKMARKS, UNIVERSITY SYLLABI & DISCOVERED RESOURCES
  // --------------------------------------------------------------------------
  async saveStudyBookmark(uid, item) {
    if (!this.ready || !uid) throw new Error("Sign in required to save bookmarks.");
    const { doc, setDoc, serverTimestamp } = this.mods.fsMod;
    const itemType = ["NOTE", "MCQ", "SYLLABUS", "PROGRESS", "VIDEO", "RESOURCE"].includes(item.itemType) ? item.itemType : "NOTE";
    const itemId = String(item.itemId || "").trim().slice(0, 140);
    if (!itemId) throw new Error("Missing bookmark item ID.");
    const docId = String(item.id || `${itemType}__${itemId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)}`).slice(0, 120);
    await setDoc(doc(this.db, "users", uid, "studyBookmarks", docId), {
      itemType,
      itemId,
      title: String(item.title || "Saved Item").trim().slice(0, 180),
      subject: String(item.subject || "Agriculture").trim().slice(0, 100),
      semester: Math.min(8, Math.max(0, parseInt(item.semester, 10) || 0)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  async deleteStudyBookmark(uid, bookmarkDocId) {
    if (!this.ready || !uid || !bookmarkDocId) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "users", uid, "studyBookmarks", bookmarkDocId));
  }

  async saveUniversitySyllabus(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validSubjects = [
      "AGRONOMY", "SOIL_SCIENCE", "GENETICS_BREEDING", "PLANT_PATHOLOGY", "ENTOMOLOGY",
      "HORTICULTURE", "AGRI_ECONOMICS", "AGRI_EXTENSION", "SEED_SCIENCE", "PLANT_PHYSIOLOGY",
      "AGRI_ENGINEERING", "ANIMAL_HUSBANDRY", "OTHER"
    ];
    const topics = Array.isArray(data.topics)
      ? data.topics.map((t) => String(t || "").trim()).filter(Boolean).slice(0, 40)
      : [];
    const base = {
      university: String(data.university || "").trim().slice(0, 160),
      universityShort: String(data.universityShort || "").trim().slice(0, 60),
      course: String(data.course || "B.Sc. (Hons.) Agriculture").trim().slice(0, 120),
      semester: Math.min(8, Math.max(1, parseInt(data.semester, 10) || 1)),
      subject: String(data.subject || "").trim().slice(0, 140),
      subjectKey: validSubjects.includes(data.subjectKey) ? data.subjectKey : "OTHER",
      topics,
      publicationYear: String(data.publicationYear || new Date().getFullYear()).trim().slice(0, 60),
      sourceUrl: String(data.sourceUrl || "").trim().slice(0, 400),
      pdfUrl: String(data.pdfUrl || "").trim().slice(0, 400),
      downloadPermitted: Boolean(data.downloadPermitted),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (typeof data.academicSession === "string" && data.academicSession.trim()) {
      base.academicSession = data.academicSession.trim().slice(0, 40);
    }
    if (editId) {
      await updateDoc(doc(this.db, "syllabi", editId), base);
    } else {
      await addDoc(collection(this.db, "syllabi"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async toggleUniversitySyllabusPublished(id, published) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "syllabi", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteUniversitySyllabus(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "syllabi", id));
  }

  async saveDiscoveredStudyResource(uid, data, editId = "", { asContentManager = false } = {}) {
    if (!this.ready || !uid) throw new Error("Authorized sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validSubjects = [
      "AGRONOMY", "SOIL_SCIENCE", "GENETICS_BREEDING", "PLANT_PATHOLOGY", "ENTOMOLOGY",
      "HORTICULTURE", "AGRI_ECONOMICS", "AGRI_EXTENSION", "SEED_SCIENCE", "PLANT_PHYSIOLOGY",
      "AGRI_ENGINEERING", "ANIMAL_HUSBANDRY", "OTHER"
    ];
    const validCats = [
      "NOTES_PDF", "PYQ", "PRACTICAL", "SYLLABUS", "EXAM_NOTIFICATION",
      "ICAR_RESOURCE", "UNIVERSITY_MATERIAL", "RESEARCH_PAPER",
      "GOVT_PUBLICATION", "YOUTUBE_PLAYLIST", "BOOK_REFERENCE", "OFFICIAL_NOTIFICATION"
    ];
    const validMethods = ["RSS_FEED", "PUBLIC_API", "ADMIN_SUBMITTED"];
    const validStatuses = ["PENDING_REVIEW", "APPROVED_PUBLISHED", "REJECTED"];
    const validLanguages = ["EN", "BN", "HI", "BILINGUAL"];
    const validOrigins = ["OFFICIAL_ICAR", "UNIVERSITY", "GOVT", "RESEARCH", "CURATED"];
    const validZoneTags = ["STUDENT", "FARMER", "WOMEN_FARMER", "SKILL", "AGRI_ENTREPRENEURSHIP", "SHARED"];

    const sourceUrl = String(data.sourceUrl || "").trim().slice(0, 400);
    const title = String(data.title || "").trim().slice(0, 150);
    const dedupeKey = String(data.dedupeKey || `${sourceUrl.toLowerCase()}|${title.toLowerCase()}`).trim().slice(0, 240);

    const editableFields = {
      title,
      sourceWebsite: String(data.sourceWebsite || "Official Source").trim().slice(0, 140),
      publicationDate: String(data.publicationDate || new Date().toISOString().slice(0, 10)).trim().slice(0, 30),
      subjectKey: validSubjects.includes(data.subjectKey) ? data.subjectKey : "OTHER",
      topic: String(data.topic || "General Agriculture").trim().slice(0, 120),
      category: validCats.includes(data.category) ? data.category : "ICAR_RESOURCE",
      sourceUrl,
      reviewStatus: asContentManager
        ? "PENDING_REVIEW"
        : (validStatuses.includes(data.reviewStatus) ? data.reviewStatus : "PENDING_REVIEW"),
      summary: String(data.summary || "").trim().slice(0, 500),
      updatedAt: serverTimestamp()
    };
    if (!asContentManager) {
      editableFields.reviewedBy = uid;
    }
    if (data.zoneTag && validZoneTags.includes(data.zoneTag)) editableFields.zoneTag = data.zoneTag;
    if (data.language && validLanguages.includes(data.language)) editableFields.language = data.language;
    if (typeof data.thumbnailUrl === "string" && data.thumbnailUrl.trim()) editableFields.thumbnailUrl = data.thumbnailUrl.trim().slice(0, 400);
    if (data.resourceOrigin && validOrigins.includes(data.resourceOrigin)) editableFields.resourceOrigin = data.resourceOrigin;

    if (editId) {
      await updateDoc(doc(this.db, "discoveredStudyResources", editId), editableFields);
      return editId;
    } else {
      const ref = await addDoc(collection(this.db, "discoveredStudyResources"), {
        ...editableFields,
        createdBy: uid,
        dedupeKey,
        discoveryMethod: validMethods.includes(data.discoveryMethod) ? data.discoveryMethod : "ADMIN_SUBMITTED",
        createdAt: serverTimestamp()
      });
      return ref.id;
    }
  }

  async updateDiscoveredStudyResourceStatus(uid, id, reviewStatus) {
    if (!this.ready || !uid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const status = ["PENDING_REVIEW", "APPROVED_PUBLISHED", "REJECTED"].includes(reviewStatus) ? reviewStatus : "PENDING_REVIEW";
    await updateDoc(doc(this.db, "discoveredStudyResources", id), {
      reviewStatus: status,
      reviewedBy: uid,
      updatedAt: serverTimestamp()
    });
  }

  async deleteDiscoveredStudyResource(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "discoveredStudyResources", id));
  }

  // --------------------------------------------------------------------------
  // 12. PHASE 3: ADMIN-MANAGED PRACTICE TESTS & MOCK TESTS (/mockTests)
  // --------------------------------------------------------------------------
  async saveMockTest(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validSubjects = [
      "ALL", "AGRONOMY", "SOIL_SCIENCE", "GENETICS_BREEDING", "PLANT_PATHOLOGY", "ENTOMOLOGY",
      "HORTICULTURE", "AGRI_ECONOMICS", "AGRI_EXTENSION", "SEED_SCIENCE", "PLANT_PHYSIOLOGY",
      "AGRI_ENGINEERING", "ANIMAL_HUSBANDRY", "OTHER"
    ];
    const validExams = [
      "ALL", "BSC_SEMESTER", "ICAR_ENTRANCE", "ICAR_JRF", "CUET_PG", "IBPS_AFO", "NABARD", "STATE_AO", "OTHER_COMPETITIVE"
    ];
    const validDiffs = ["ALL", "EASY", "MEDIUM", "HARD"];
    const base = {
      title: String(data.title || "").trim().slice(0, 150),
      testType: data.testType === "MOCK_TEST" ? "MOCK_TEST" : "PRACTICE_TEST",
      examCategory: validExams.includes(data.examCategory) ? data.examCategory : "ALL",
      subjectKey: validSubjects.includes(data.subjectKey) ? data.subjectKey : "ALL",
      semester: Math.min(8, Math.max(0, parseInt(data.semester, 10) || 0)),
      difficulty: validDiffs.includes(data.difficulty) ? data.difficulty : "ALL",
      durationMinutes: Math.min(240, Math.max(5, parseInt(data.durationMinutes, 10) || 30)),
      description: String(data.description || "").trim().slice(0, 600),
      onlyOfficialPyq: Boolean(data.onlyOfficialPyq),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (Array.isArray(data.questionIds)) {
      base.questionIds = data.questionIds.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 200);
    }
    if (editId) {
      await updateDoc(doc(this.db, "mockTests", editId), base);
    } else {
      await addDoc(collection(this.db, "mockTests"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async toggleMockTestPublished(id, published) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "mockTests", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteMockTest(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "mockTests", id));
  }

  // --------------------------------------------------------------------------
  // 13. PHASE 4: WOMEN FARMER YOUTUBE LIBRARY, LEARNING CENTRE & DISCOVERY QUEUE
  // --------------------------------------------------------------------------
  async saveWomenVideo(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validCats = [
      "WOMEN_FARMER_TRAINING", "GOVERNMENT_SCHEMES", "MODERN_FARMING", "ORGANIC_FARMING",
      "HORTICULTURE", "DAIRY_LIVESTOCK", "POULTRY_FISHERIES", "ENTREPRENEURSHIP",
      "SHG_FPO", "FINANCIAL_LITERACY"
    ];
    const validLangs = ["EN", "BN", "HI", "BILINGUAL"];
    const validAudiences = ["WOMEN_FARMER", "FARMER", "BOTH"];
    const title = String(data.title || "").trim().slice(0, 160);
    if (title.length < 2) throw new Error("Video title must be at least 2 characters.");
    const yt = normalizeYouTubeUrlForSave(data.youtubeUrl || data.videoId || "", { allowPlaylist: false, required: true });
    if (!yt.ok) throw new Error(yt.error || "Please enter a valid YouTube video URL.");
    const base = {
      title,
      titleBn: String(data.titleBn || "").trim().slice(0, 200),
      description: String(data.description || "").trim().slice(0, 1000),
      descriptionBn: String(data.descriptionBn || "").trim().slice(0, 1200),
      category: validCats.includes(data.category) ? data.category : "WOMEN_FARMER_TRAINING",
      language: validLangs.includes(data.language) ? data.language : "BILINGUAL",
      youtubeUrl: yt.watchUrl.slice(0, 300),
      videoId: yt.videoId.slice(0, 11),
      thumbnailUrl: String(data.thumbnailUrl || yt.thumbnailUrl || "").trim().slice(0, 400),
      sourceName: String(data.sourceName || "Verified Agricultural Video").trim().slice(0, 160),
      audience: validAudiences.includes(data.audience) ? data.audience : "BOTH",
      lastVerifiedDate: String(data.lastVerifiedDate || new Date().toISOString().slice(0, 10)).trim().slice(0, 20),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (typeof data.skillCategory === "string" && data.skillCategory.trim()) {
      base.skillCategory = data.skillCategory.trim().slice(0, 60);
    }
    if (editId) {
      await updateDoc(doc(this.db, "womenVideos", editId), base);
    } else {
      await addDoc(collection(this.db, "womenVideos"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async toggleWomenVideoPublished(id, published) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "womenVideos", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteWomenVideo(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "womenVideos", id));
  }

  async saveWomenLearningResource(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validPillars = [
      "GOVT_SCHEME_GUIDANCE", "AGRI_TECHNIQUES", "CROP_PRODUCTION", "TRAINING_RESOURCES",
      "ENTREPRENEURSHIP_GUIDANCE", "FINANCIAL_LITERACY", "GOVT_EDU_VIDEOS"
    ];
    const base = {
      pillar: validPillars.includes(data.pillar) ? data.pillar : "GOVT_SCHEME_GUIDANCE",
      title: String(data.title || "").trim().slice(0, 180),
      titleBn: String(data.titleBn || "").trim().slice(0, 220),
      summary: String(data.summary || "").trim().slice(0, 1200),
      summaryBn: String(data.summaryBn || "").trim().slice(0, 1500),
      keyPointsEn: (Array.isArray(data.keyPointsEn) ? data.keyPointsEn : []).map((x) => String(x || "").trim().slice(0, 300)).filter(Boolean).slice(0, 12),
      keyPointsBn: (Array.isArray(data.keyPointsBn) ? data.keyPointsBn : []).map((x) => String(x || "").trim().slice(0, 350)).filter(Boolean).slice(0, 12),
      officialSourceName: String(data.officialSourceName || "Official Government / ICAR Source").trim().slice(0, 180),
      officialSourceUrl: String(data.officialSourceUrl || "").trim().slice(0, 400),
      lastVerifiedDate: String(data.lastVerifiedDate || new Date().toISOString().slice(0, 10)).trim().slice(0, 20),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (editId) {
      await updateDoc(doc(this.db, "womenLearningResources", editId), base);
    } else {
      await addDoc(collection(this.db, "womenLearningResources"), { ...base, createdBy: uid, createdAt: serverTimestamp() });
    }
  }

  async toggleWomenLearningResourcePublished(id, published) {
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "womenLearningResources", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteWomenLearningResource(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "womenLearningResources", id));
  }

  async saveDiscoveredWomenScheme(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validMethods = ["RSS_FEED", "PUBLIC_API", "ADMIN_SUBMITTED"];
    const validStatuses = ["PENDING_REVIEW", "APPROVED_PUBLISHED", "REJECTED"];
    const validLevels = ["CENTRAL", "STATE", "DISTRICT"];
    const officialSourceUrl = String(data.officialSourceUrl || "").trim().slice(0, 400);
    const title = String(data.title || "").trim().slice(0, 180);
    const dedupeKey = String(data.dedupeKey || `${officialSourceUrl.toLowerCase()}|${title.toLowerCase()}`).trim().slice(0, 240);
    const editable = {
      title,
      sourceName: String(data.sourceName || "Official Government Source").trim().slice(0, 160),
      officialSourceUrl,
      publicationDate: String(data.publicationDate || new Date().toISOString().slice(0, 10)).trim().slice(0, 30),
      suggestedCategory: String(data.suggestedCategory || "WOMEN_FARMER").trim().slice(0, 50),
      suggestedGovtLevel: validLevels.includes(data.suggestedGovtLevel) ? data.suggestedGovtLevel : "CENTRAL",
      suggestedState: String(data.suggestedState || "All India").trim().slice(0, 80),
      womenRelevanceTag: data.womenRelevanceTag === "WOMEN_FOCUSED" ? "WOMEN_FOCUSED" : "WOMEN_ELIGIBLE_GENERAL",
      reviewStatus: validStatuses.includes(data.reviewStatus) ? data.reviewStatus : "PENDING_REVIEW",
      summary: String(data.summary || "").trim().slice(0, 600),
      reviewedBy: uid,
      updatedAt: serverTimestamp()
    };
    if (editId) {
      await updateDoc(doc(this.db, "womenSchemeDiscoveryQueue", editId), editable);
    } else {
      await addDoc(collection(this.db, "womenSchemeDiscoveryQueue"), {
        ...editable,
        dedupeKey,
        discoveryMethod: validMethods.includes(data.discoveryMethod) ? data.discoveryMethod : "ADMIN_SUBMITTED",
        createdAt: serverTimestamp()
      });
    }
  }

  async updateDiscoveredWomenSchemeStatus(uid, id, reviewStatus) {
    if (!this.ready || !uid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const status = ["PENDING_REVIEW", "APPROVED_PUBLISHED", "REJECTED"].includes(reviewStatus) ? reviewStatus : "PENDING_REVIEW";
    await updateDoc(doc(this.db, "womenSchemeDiscoveryQueue", id), {
      reviewStatus: status,
      reviewedBy: uid,
      updatedAt: serverTimestamp()
    });
  }

  async deleteDiscoveredWomenScheme(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "womenSchemeDiscoveryQueue", id));
  }

  // --------------------------------------------------------------------------
  // 14. PHASE 5: WOMEN FARMER NEARBY SERVICES, SHG DIRECTORY & AUDIT TRAIL
  // --------------------------------------------------------------------------
  async recordDirectoryAuditLog(actorUid, actorName, { entityType, entityId, entityName, action, pinCode = "", summary = "" }) {
    if (!this.ready || !actorUid || !entityId) return;
    try {
      const { collection, addDoc, serverTimestamp } = this.mods.fsMod;
      await addDoc(collection(this.db, "directoryAuditLogs"), {
        entityType: entityType === "SHG" ? "SHG" : "NEARBY_SHOP",
        entityId: String(entityId).slice(0, 128),
        entityName: String(entityName || "Directory Entry").trim().slice(0, 160),
        action,
        actorUid: String(actorUid).slice(0, 128),
        actorName: String(actorName || "User").trim().slice(0, 80),
        pinCode: String(pinCode || "").trim().slice(0, 10),
        summary: String(summary || "").trim().slice(0, 300),
        createdAt: serverTimestamp()
      });
    } catch (_) {
      // Non-blocking secondary audit write if offline
    }
  }

  async saveNearbyServiceListing(uid, submitterName, data, { isAdmin = false, editId = "", existingDoc = null } = {}) {
    if (!this.ready) throw new Error("Firestore is still connecting. Please wait a moment and try again.");
    if (this.auth && !this.authInitialized) {
      throw new Error("Authentication is still initializing. Please wait a moment and try again.");
    }
    const effectiveUid = this.auth ? (this.auth.currentUser?.uid || "") : String(uid || "").trim();
    if (!effectiveUid) throw new Error("Sign-in required to submit or update a shop.");
    uid = effectiveUid;
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validCats = [
      "MEDICAL_PHARMACY", "FERTILIZER_SHOP", "SEED_SHOP",
      "PESTICIDE_SHOP", "GROCERY_GENERAL", "AGRI_EQUIPMENT_SHOP"
    ];

    const rawCats = Array.isArray(data.categories) && data.categories.length
      ? data.categories
      : [data.category];
    const cleanCategories = Array.from(new Set(rawCats.filter((c) => validCats.includes(c))));
    if (!cleanCategories.length) {
      throw new Error("Please select at least one of the 6 valid Nearby Services shop categories.");
    }
    const primaryCategory = cleanCategories[0];

    const cleanPin = String(data.pinCode || "").replace(/\s+/g, "").trim();
    const hasOsmId = Boolean(existingDoc?.osmElementId || data.osmElementId);
    if (!/^[1-9][0-9]{5}$/.test(cleanPin) && !(cleanPin === "" && isAdmin && hasOsmId)) {
      throw new Error("Please enter a valid 6-digit PIN Code.");
    }

    const latNum = data.lat !== "" && data.lat !== null && data.lat !== undefined ? Number(data.lat) : null;
    const lngNum = data.lng !== "" && data.lng !== null && data.lng !== undefined ? Number(data.lng) : null;
    const validLat = latNum !== null && Number.isFinite(latNum) && latNum >= 6 && latNum <= 38 ? latNum : null;
    const validLng = lngNum !== null && Number.isFinite(lngNum) && lngNum >= 67 && lngNum <= 98 ? lngNum : null;

    const cleanName = String(data.name || "").trim().slice(0, 140);
    if (cleanName.length < 2) throw new Error("Please enter a valid shop name (at least 2 characters).");
    const cleanNameBn = String(data.nameBn || "").trim().slice(0, 180);
    const cleanOwnerName = String(data.ownerName || "").trim().slice(0, 100);
    const cleanAddress = String(data.address || "").trim().slice(0, 280);
    if (cleanAddress.length < 3) throw new Error("Please enter the shop's full address.");
    const cleanArea = String(data.locality || data.area || "").trim().slice(0, 120);
    const cleanDistrict = String(data.district || "").trim().slice(0, 80);
    if (cleanDistrict.length < 2) throw new Error("Please enter the district name.");
    const cleanState = String(data.state || "West Bengal").trim().slice(0, 60);
    const cleanPhone = String(data.phone || "").trim().slice(0, 32);
    const cleanWebsite = String(data.website || "").trim().slice(0, 260);
    const cleanOpeningHours = String(data.openingHours || "").trim().slice(0, 140);
    const cleanNotes = String(data.notes || "").trim().slice(0, 500);
    const cleanActorName = String(submitterName || "Contributor").trim().slice(0, 80);

    // Direct authenticated user update (non-admin) — updates shop details & location only, preserving Admin/system fields
    if (editId && !isAdmin) {
      const userUpdatePayload = {
        name: cleanName,
        nameBn: cleanNameBn,
        ownerName: cleanOwnerName,
        category: primaryCategory,
        categories: cleanCategories,
        address: cleanAddress,
        area: cleanArea,
        locality: cleanArea,
        district: cleanDistrict,
        state: cleanState,
        pinCode: cleanPin,
        phone: cleanPhone,
        notes: cleanNotes,
        lat: validLat,
        lng: validLng,
        updatedBy: uid,
        updatedByName: cleanActorName,
        updatedAt: serverTimestamp()
      };
      await updateDoc(doc(this.db, "nearbyServiceListings", editId), userUpdatePayload);
      await this.recordDirectoryAuditLog(uid, cleanActorName, {
        entityType: "NEARBY_SHOP",
        entityId: editId,
        entityName: cleanName,
        action: "SHOP_UPDATED",
        pinCode: cleanPin,
        summary: `Authenticated user updated shop details/location (${cleanDistrict}, PIN ${cleanPin}).`
      });
      return {
        id: editId,
        action: "UPDATED",
        savedRecord: {
          ...(existingDoc || {}),
          ...userUpdatePayload,
          id: editId,
          updatedAtMs: Date.now()
        }
      };
    }

    const status = isAdmin
      ? (["ADMIN_VERIFIED", "COMMUNITY_PUBLISHED", "AUTO_DISCOVERED", "PENDING_REVIEW", "REJECTED"].includes(data.verificationStatus)
          ? data.verificationStatus
          : "ADMIN_VERIFIED")
      : "COMMUNITY_PUBLISHED";
    const approvalStatus = (status === "ADMIN_VERIFIED" || status === "COMMUNITY_PUBLISHED")
      ? "APPROVED"
      : (status === "REJECTED" ? "REJECTED" : "PENDING");
    const isArchived = isAdmin ? Boolean(data.isArchived) : false;
    const published = isAdmin
      ? (!isArchived && (status === "ADMIN_VERIFIED" || status === "COMMUNITY_PUBLISHED" || status === "AUTO_DISCOVERED") && data.published !== false)
      : true;
    const publicationStatus = isArchived ? "ARCHIVED" : (published ? "PUBLISHED" : "UNPUBLISHED");

    const base = {
      name: cleanName,
      nameBn: cleanNameBn,
      ownerName: cleanOwnerName,
      category: primaryCategory,
      categories: cleanCategories,
      address: cleanAddress,
      area: cleanArea,
      locality: cleanArea,
      district: cleanDistrict,
      state: cleanState,
      pinCode: cleanPin,
      phone: cleanPhone,
      website: cleanWebsite,
      openingHours: cleanOpeningHours,
      notes: cleanNotes,
      lat: validLat,
      lng: validLng,
      verificationStatus: status,
      approvalStatus,
      publicationStatus,
      published,
      isArchived,
      verifiedBy: isAdmin && status === "ADMIN_VERIFIED" ? uid : "",
      lastVerifiedDate: isAdmin && status === "ADMIN_VERIFIED"
        ? String(data.lastVerifiedDate || new Date().toISOString().slice(0, 10)).slice(0, 20)
        : "",
      updatedBy: uid,
      updatedByName: cleanActorName,
      updatedAt: serverTimestamp()
    };

    if (editId) {
      // ADMIN EDIT PROTECTION: store Admin-edited fields in `adminOverrides` so future OSM syncs NEVER overwrite them!
      base.adminOverrides = {
        ...(existingDoc?.adminOverrides || {}),
        name: cleanName,
        nameBn: cleanNameBn,
        ownerName: cleanOwnerName,
        category: primaryCategory,
        categories: cleanCategories,
        address: cleanAddress,
        area: cleanArea,
        locality: cleanArea,
        district: cleanDistrict,
        state: cleanState,
        pinCode: cleanPin,
        phone: cleanPhone,
        website: cleanWebsite,
        openingHours: cleanOpeningHours,
        notes: cleanNotes,
        ...(validLat !== null ? { lat: validLat } : {}),
        ...(validLng !== null ? { lng: validLng } : {})
      };
      base.sourceChanged = false;
      await updateDoc(doc(this.db, "nearbyServiceListings", editId), base);
      await this.recordDirectoryAuditLog(uid, cleanActorName, {
        entityType: "NEARBY_SHOP",
        entityId: editId,
        entityName: base.name,
        action: "ADMIN_UPDATED",
        pinCode: cleanPin,
        summary: `Admin updated shop with protected overrides (${status}, ${publicationStatus}).`
      });
      return {
        id: editId,
        action: "UPDATED",
        savedRecord: {
          ...(existingDoc || {}),
          ...base,
          id: editId,
          updatedAtMs: Date.now()
        }
      };
    }

    const createPayload = {
      ...base,
      dataSource: isAdmin ? "Guru Ji Vision Admin Directory" : "Community Directory",
      submittedBy: uid,
      submittedByName: cleanActorName,
      createdAt: serverTimestamp()
    };
    if (isAdmin) {
      createPayload.adminOverrides = {
        name: cleanName,
        ownerName: cleanOwnerName,
        categories: cleanCategories,
        address: cleanAddress,
        area: cleanArea,
        locality: cleanArea,
        district: cleanDistrict,
        pinCode: cleanPin,
        phone: cleanPhone,
        website: cleanWebsite,
        openingHours: cleanOpeningHours
      };
    }
    const ref = await addDoc(collection(this.db, "nearbyServiceListings"), createPayload);
    await this.recordDirectoryAuditLog(uid, cleanActorName, {
      entityType: "NEARBY_SHOP",
      entityId: ref.id,
      entityName: base.name,
      action: isAdmin ? "ADMIN_CREATED" : "SHOP_SUBMITTED",
      pinCode: cleanPin,
      summary: isAdmin
        ? `Admin added shop (${status}, ${base.district}).`
        : `Authenticated user directly published shop (${base.district}, PIN ${cleanPin}).`
    });
    return {
      id: ref.id,
      action: "CREATED",
      savedRecord: {
        ...createPayload,
        id: ref.id,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now()
      }
    };
  }

  /**
   * Direct Firestore exact PIN Code query against `/nearbyServiceListings`.
   * Uses equality-only filters (`published == true` and `pinCode == cleanPin`)
   * so it complies with existing security rules without needing extra indexes
   * and returns exact PIN records even if the full directory exceeds 500 docs.
   */
  async fetchNearbyShopsByPinCode(pinCode) {
    const cleanPin = String(pinCode || "").replace(/\s+/g, "").trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) return [];
    if (!this.ready || !this.db || !this.mods?.fsMod) return [];
    const { collection, query, where, limit, getDocs } = this.mods.fsMod;
    const pinQ = query(
      collection(this.db, "nearbyServiceListings"),
      where("published", "==", true),
      where("pinCode", "==", cleanPin),
      limit(200)
    );
    const snap = await getDocs(pinQ);
    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAtMs: getTimestampMs(d.data().createdAt),
      updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
    }));
  }

  async verifyNearbyServiceListing(adminUid, id, { verificationStatus = "ADMIN_VERIFIED", published = true, actorName = "Admin", entityName = "", pinCode = "" } = {}) {
    if (!this.ready || !adminUid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const status = ["ADMIN_VERIFIED", "COMMUNITY_PUBLISHED", "AUTO_DISCOVERED", "PENDING_REVIEW", "REJECTED"].includes(verificationStatus)
      ? verificationStatus
      : "PENDING_REVIEW";
    const approvalStatus = (status === "ADMIN_VERIFIED" || status === "COMMUNITY_PUBLISHED")
      ? "APPROVED"
      : (status === "REJECTED" ? "REJECTED" : "PENDING");
    const pub = (status === "ADMIN_VERIFIED" || status === "COMMUNITY_PUBLISHED" || status === "AUTO_DISCOVERED") && Boolean(published);
    const publicationStatus = pub ? "PUBLISHED" : "UNPUBLISHED";
    await updateDoc(doc(this.db, "nearbyServiceListings", id), {
      verificationStatus: status,
      approvalStatus,
      publicationStatus,
      published: pub,
      isArchived: false,
      verifiedBy: status === "ADMIN_VERIFIED" ? adminUid : "",
      lastVerifiedDate: status === "ADMIN_VERIFIED" ? new Date().toISOString().slice(0, 10) : "",
      updatedAt: serverTimestamp()
    });
    const action =
      status === "REJECTED"
        ? "ADMIN_REJECTED"
        : status === "PENDING_REVIEW" || status === "AUTO_DISCOVERED"
          ? (pub ? "ADMIN_PUBLISHED" : "ADMIN_UNVERIFIED")
          : pub
            ? "ADMIN_PUBLISHED"
            : "ADMIN_UNPUBLISHED";
    await this.recordDirectoryAuditLog(adminUid, actorName, {
      entityType: "NEARBY_SHOP",
      entityId: id,
      entityName: entityName || id,
      action,
      pinCode,
      summary: `Status=${status}, Publication=${publicationStatus}.`
    });
  }

  async archiveNearbyServiceListing(adminUid, id, { archived = true, actorName = "Admin", entityName = "", pinCode = "" } = {}) {
    if (!this.ready || !adminUid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "nearbyServiceListings", id), {
      isArchived: Boolean(archived),
      publicationStatus: archived ? "ARCHIVED" : "UNPUBLISHED",
      published: false,
      updatedAt: serverTimestamp()
    });
    await this.recordDirectoryAuditLog(adminUid, actorName, {
      entityType: "NEARBY_SHOP",
      entityId: id,
      entityName: entityName || id,
      action: archived ? "ADMIN_ARCHIVED" : "ADMIN_RESTORED",
      pinCode,
      summary: archived ? "Listing archived by Admin (hidden from public)." : "Listing restored from archive as Unpublished."
    });
  }

  async mergeNearbyDuplicateListings(adminUid, primaryDoc, duplicateDoc, { actorName = "Admin" } = {}) {
    if (!this.ready || !adminUid || !primaryDoc?.id || !duplicateDoc?.id) {
      throw new Error("Admin sign-in and two distinct listings required.");
    }
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const { primaryPatch, duplicatePatch } = buildMergedShopPayload(primaryDoc, duplicateDoc);

    await updateDoc(doc(this.db, "nearbyServiceListings", primaryDoc.id), {
      ...primaryPatch,
      updatedAt: serverTimestamp()
    });
    await updateDoc(doc(this.db, "nearbyServiceListings", duplicateDoc.id), {
      ...duplicatePatch,
      updatedAt: serverTimestamp()
    });

    await this.recordDirectoryAuditLog(adminUid, actorName, {
      entityType: "NEARBY_SHOP",
      entityId: primaryDoc.id,
      entityName: primaryDoc.name || primaryDoc.id,
      action: "ADMIN_MERGED",
      pinCode: primaryDoc.pinCode || "",
      summary: `Merged duplicate "${duplicateDoc.name || duplicateDoc.id}" into primary record and archived duplicate.`
    });
  }

  /**
   * Executes Admin Manual OpenStreetMap Synchronization with strict Admin Edit Protection:
   * - Updates `sourceData` & `lastSyncedAt` only
   * - NEVER overwrites `adminOverrides`
   * - NEVER auto-deletes existing shops
   * - NEVER auto-marks OSM shops as `ADMIN_VERIFIED`
   * - Flags missing OSM items (`sourceMissing: true`) for Admin review
   * - Records `/nearbySyncRuns` history and `/nearbySyncMeta/latest`
   */
  async syncOsmDiscoveredListings(adminUid, actorName, existingDocs = [], incomingOsmItems = [], {
    areaLabel = "West Bengal",
    radiusKm = 5,
    scopeCenter = null,
    previousMeta = null
  } = {}) {
    if (!this.ready || !adminUid) throw new Error("Admin sign-in required for synchronization.");
    const { collection, doc, addDoc, setDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const syncedAtIso = new Date().toISOString();
    const safeRadius = [5, 10, 20].includes(Number(radiusKm)) ? Number(radiusKm) : 5;

    const plan = computeSyncUpsertPlan(existingDocs, incomingOsmItems, {
      syncedAtIso,
      scopeCenter,
      scopeRadiusKm: safeRadius
    });

    let writeCount = 0;

    for (const item of plan.toCreate) {
      const safeDocId = item.osmElementId
        ? `osm_${item.osmElementId.replace(/[^a-zA-Z0-9_-]+/g, "_")}`
        : "";
      const payload = {
        ...item,
        submittedBy: adminUid,
        submittedByName: String(actorName || "Admin Sync").trim().slice(0, 80),
        verifiedBy: "",
        lastVerifiedDate: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      if (safeDocId) {
        await setDoc(doc(this.db, "nearbyServiceListings", safeDocId), payload);
      } else {
        await addDoc(collection(this.db, "nearbyServiceListings"), payload);
      }
      writeCount += 1;
    }

    for (const upd of plan.toUpdate) {
      await updateDoc(doc(this.db, "nearbyServiceListings", upd.id), {
        ...upd.patch,
        updatedAt: serverTimestamp()
      });
      writeCount += 1;
    }

    for (const miss of plan.toFlagMissing) {
      await updateDoc(doc(this.db, "nearbyServiceListings", miss.id), {
        ...miss.patch,
        updatedAt: serverTimestamp()
      });
      writeCount += 1;
    }

    const summary = plan.summary;
    const runDoc = {
      triggerType: "ADMIN_MANUAL",
      triggeredByUid: adminUid,
      triggeredByName: String(actorName || "Admin").trim().slice(0, 80),
      areaLabel: String(areaLabel || "West Bengal").trim().slice(0, 240),
      radiusKm: safeRadius,
      status: "SUCCESS",
      discoveredCount: summary.discoveredCount,
      newCount: summary.newCount,
      updatedCount: summary.updatedCount,
      unchangedCount: summary.unchangedCount,
      duplicateCount: summary.duplicateCount,
      flaggedMissingCount: summary.flaggedMissingCount,
      writeCount,
      errorMessage: "",
      startedAt: serverTimestamp(),
      completedAt: serverTimestamp(),
      createdAt: serverTimestamp()
    };

    const runRef = await addDoc(collection(this.db, "nearbySyncRuns"), runDoc);

    // Update Firestore lastSuccessfulSyncAt ONLY after genuine Firestore listing writes succeed
    const prevSuccessAt =
      String(previousMeta?.lastSuccessfulSyncAt || "").trim() ||
      (previousMeta?.lastStatus !== "FAILED" && previousMeta?.lastSyncedAt && previousMeta.lastSyncedAt !== "NOT_SYNCED_YET"
        ? String(previousMeta.lastSyncedAt)
        : "");
    const effectiveSyncAt = writeCount > 0 ? syncedAtIso : prevSuccessAt;

    await setDoc(doc(this.db, "nearbySyncMeta", "latest"), {
      lastSyncedAt: effectiveSyncAt || "NOT_SYNCED_YET",
      lastSuccessfulSyncAt: effectiveSyncAt,
      lastStatus: "SUCCESS",
      lastTriggerType: "ADMIN_MANUAL",
      lastAreaLabel: runDoc.areaLabel,
      lastDiscoveredCount: summary.discoveredCount,
      lastNewCount: summary.newCount,
      lastWriteCount: writeCount,
      lastError: "",
      updatedAt: serverTimestamp()
    });

    await this.recordDirectoryAuditLog(adminUid, actorName, {
      entityType: "NEARBY_SHOP",
      entityId: runRef.id,
      entityName: `OSM Sync: ${runDoc.areaLabel}`.slice(0, 160),
      action: "ADMIN_SYNC_RUN",
      pinCode: "",
      summary: `Discovered ${summary.discoveredCount} (${summary.newCount} new, ${summary.updatedCount} updated, ${writeCount} Firestore writes, ${summary.duplicateCount} dup skipped, ${summary.flaggedMissingCount} flagged missing).`
    });

    return { ...summary, writeCount, syncedAtIso: effectiveSyncAt, runId: runRef.id };
  }

  /**
   * Logs a FAILED Admin synchronization attempt to `/nearbySyncRuns` and updates
   * `/nearbySyncMeta/latest` status/error WITHOUT ever overwriting `lastSuccessfulSyncAt`
   * or deleting/modifying existing shop records.
   */
  async recordFailedNearbySyncRun(adminUid, actorName, {
    areaLabel = "West Bengal",
    radiusKm = 5,
    errorMessage = "Synchronization failed",
    previousMeta = null
  } = {}) {
    if (!this.ready || !adminUid) return null;
    const { collection, doc, addDoc, setDoc, serverTimestamp } = this.mods.fsMod;
    const safeRadius = [5, 10, 20].includes(Number(radiusKm)) ? Number(radiusKm) : 5;
    const cleanErr = String(errorMessage || "Synchronization failed").trim().slice(0, 400);
    const cleanArea = String(areaLabel || "West Bengal").trim().slice(0, 240);

    const runRef = await addDoc(collection(this.db, "nearbySyncRuns"), {
      triggerType: "ADMIN_MANUAL",
      triggeredByUid: adminUid,
      triggeredByName: String(actorName || "Admin").trim().slice(0, 80),
      areaLabel: cleanArea,
      radiusKm: safeRadius,
      status: "FAILED",
      discoveredCount: 0,
      newCount: 0,
      updatedCount: 0,
      unchangedCount: 0,
      duplicateCount: 0,
      flaggedMissingCount: 0,
      errorMessage: cleanErr,
      startedAt: serverTimestamp(),
      completedAt: serverTimestamp(),
      createdAt: serverTimestamp()
    });

    const prevSuccessAt =
      String(previousMeta?.lastSuccessfulSyncAt || "").trim() ||
      (previousMeta?.lastStatus !== "FAILED" && previousMeta?.lastSyncedAt && previousMeta.lastSyncedAt !== "NOT_SYNCED_YET"
        ? String(previousMeta.lastSyncedAt)
        : "");

    await setDoc(doc(this.db, "nearbySyncMeta", "latest"), {
      lastSyncedAt: prevSuccessAt || "NOT_SYNCED_YET",
      lastSuccessfulSyncAt: prevSuccessAt,
      lastStatus: "FAILED",
      lastTriggerType: "ADMIN_MANUAL",
      lastAreaLabel: cleanArea,
      lastDiscoveredCount: Number(previousMeta?.lastDiscoveredCount || 0),
      lastNewCount: Number(previousMeta?.lastNewCount || 0),
      lastError: cleanErr,
      updatedAt: serverTimestamp()
    });

    return runRef.id;
  }

  async deleteNearbyServiceListing(id, { adminUid = "", actorName = "Admin", entityName = "", pinCode = "" } = {}) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "nearbyServiceListings", id));
    if (adminUid) {
      await this.recordDirectoryAuditLog(adminUid, actorName, {
        entityType: "NEARBY_SHOP",
        entityId: id,
        entityName: entityName || id,
        action: "ADMIN_DELETED",
        pinCode,
        summary: "Listing deleted by Admin."
      });
    }
  }

  async saveShgDirectoryListing(uid, submitterName, data, { isAdmin = false, editId = "" } = {}) {
    if (!this.ready || !uid) throw new Error("Sign-in required to submit an SHG listing.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const cleanPin = String(data.pinCode || "").replace(/\s+/g, "").trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) throw new Error("Please enter a valid 6-digit PIN Code.");

    const toList = (raw) =>
      (Array.isArray(raw) ? raw : String(raw || "").split(/[\n,]+/))
        .map((x) => String(x || "").trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 12);
    const activities = toList(data.activities);
    if (!activities.length) throw new Error("Please specify at least one SHG activity.");

    const latNum = data.lat !== "" && data.lat !== null && data.lat !== undefined ? Number(data.lat) : null;
    const lngNum = data.lng !== "" && data.lng !== null && data.lng !== undefined ? Number(data.lng) : null;
    const validLat = latNum !== null && Number.isFinite(latNum) && latNum >= 6 && latNum <= 38 ? latNum : null;
    const validLng = lngNum !== null && Number.isFinite(lngNum) && lngNum >= 67 && lngNum <= 98 ? lngNum : null;

    const status = isAdmin
      ? (["ADMIN_VERIFIED", "PENDING_REVIEW", "REJECTED"].includes(data.verificationStatus) ? data.verificationStatus : "ADMIN_VERIFIED")
      : "PENDING_REVIEW";
    const approvalStatus = status === "ADMIN_VERIFIED" ? "APPROVED" : (status === "REJECTED" ? "REJECTED" : "PENDING");
    const published = isAdmin ? (status === "ADMIN_VERIFIED" && data.published !== false) : false;

    const villageVal = String(data.village || data.area || "").trim().slice(0, 120);
    const blockVal = String(data.block || "").trim().slice(0, 100);
    const gpVal = String(data.gramPanchayat || "").trim().slice(0, 120);
    const stateVal = String(data.state || "West Bengal").trim().slice(0, 60) || "West Bengal";
    const districtVal = String(data.district || "").trim().slice(0, 80);
    if (districtVal.length < 2) throw new Error("Please enter a valid District name.");
    const areaVal = String(data.area || villageVal || blockVal || districtVal).trim().slice(0, 120);
    const nowMs = Date.now();

    const base = {
      shgName: String(data.shgName || "").trim().slice(0, 150),
      shgNameBn: String(data.shgNameBn || "").trim().slice(0, 190),
      area: areaVal,
      village: villageVal,
      gramPanchayat: gpVal,
      block: blockVal,
      district: districtVal,
      state: stateVal,
      address: String(data.address || "").trim().slice(0, 280),
      pinCode: cleanPin,
      lat: validLat,
      lng: validLng,
      contactName: String(data.contactName || "").trim().slice(0, 80),
      contactPhone: String(data.contactPhone || "").trim().slice(0, 32),
      activities,
      services: toList(data.services),
      products: toList(data.products),
      entrepreneurshipInfo: String(data.entrepreneurshipInfo || "").trim().slice(0, 600),
      govtSupport: String(data.govtSupport || "").trim().slice(0, 300),
      verificationStatus: status,
      approvalStatus,
      published,
      verifiedBy: isAdmin && status === "ADMIN_VERIFIED" ? uid : "",
      lastVerifiedDate: isAdmin && status === "ADMIN_VERIFIED"
        ? String(data.lastVerifiedDate || new Date().toISOString().slice(0, 10)).slice(0, 20)
        : "",
      updatedAt: serverTimestamp()
    };

    if (editId) {
      if (!isAdmin) throw new Error("Only Admins can edit existing SHG listings.");
      await updateDoc(doc(this.db, "shgDirectoryListings", editId), base);
      await this.recordDirectoryAuditLog(uid, submitterName, {
        entityType: "SHG",
        entityId: editId,
        entityName: base.shgName,
        action: "ADMIN_UPDATED",
        pinCode: cleanPin,
        summary: `Admin updated SHG (${status}, published=${published}).`
      });
      return {
        id: editId,
        action: "UPDATED",
        savedRecord: {
          ...base,
          id: editId,
          updatedAtMs: nowMs
        }
      };
    } else {
      const submittedByName = String(submitterName || "Contributor").trim().slice(0, 80);
      const ref = await addDoc(collection(this.db, "shgDirectoryListings"), {
        ...base,
        submittedBy: uid,
        submittedByName,
        createdAt: serverTimestamp()
      });
      await this.recordDirectoryAuditLog(uid, submitterName, {
        entityType: "SHG",
        entityId: ref.id,
        entityName: base.shgName,
        action: isAdmin ? "ADMIN_CREATED" : "SHG_SUBMITTED",
        pinCode: cleanPin,
        summary: isAdmin ? `Admin added verified SHG (${base.district}).` : `Community SHG submission queued as PENDING_REVIEW (${base.district}).`
      });
      return {
        id: ref.id,
        action: "CREATED",
        savedRecord: {
          ...base,
          id: ref.id,
          submittedBy: uid,
          submittedByName,
          createdAtMs: nowMs,
          updatedAtMs: nowMs
        }
      };
    }
  }

  async verifyShgDirectoryListing(adminUid, id, { verificationStatus = "ADMIN_VERIFIED", published = true, actorName = "Admin", entityName = "", pinCode = "" } = {}) {
    if (!this.ready || !adminUid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const status = ["ADMIN_VERIFIED", "PENDING_REVIEW", "REJECTED"].includes(verificationStatus)
      ? verificationStatus
      : "PENDING_REVIEW";
    const approvalStatus = status === "ADMIN_VERIFIED" ? "APPROVED" : (status === "REJECTED" ? "REJECTED" : "PENDING");
    const pub = status === "ADMIN_VERIFIED" && Boolean(published);
    await updateDoc(doc(this.db, "shgDirectoryListings", id), {
      verificationStatus: status,
      approvalStatus,
      published: pub,
      verifiedBy: status === "ADMIN_VERIFIED" ? adminUid : "",
      lastVerifiedDate: status === "ADMIN_VERIFIED" ? new Date().toISOString().slice(0, 10) : "",
      updatedAt: serverTimestamp()
    });
    const action = status === "REJECTED" ? "ADMIN_REJECTED" : (pub ? "ADMIN_PUBLISHED" : "ADMIN_UNPUBLISHED");
    await this.recordDirectoryAuditLog(adminUid, actorName, {
      entityType: "SHG",
      entityId: id,
      entityName: entityName || id,
      action,
      pinCode,
      summary: `Status=${status}, Approval=${approvalStatus}, Published=${pub}.`
    });
  }

  async deleteShgDirectoryListing(id, { adminUid = "", actorName = "Admin", entityName = "", pinCode = "" } = {}) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "shgDirectoryListings", id));
    if (adminUid) {
      await this.recordDirectoryAuditLog(adminUid, actorName, {
        entityType: "SHG",
        entityId: id,
        entityName: entityName || id,
        action: "ADMIN_DELETED",
        pinCode,
        summary: "SHG listing deleted by Admin."
      });
    }
  }

  // --------------------------------------------------------------------------
  // 15. PHASE 6: SKILL ZONE TRAINING PROGRAMS, CAREER PREP & USER PROGRESS
  // --------------------------------------------------------------------------
  async saveSkillProgram(adminUid, data, { editId = "" } = {}) {
    if (!this.ready || !adminUid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validCats = new Set([
      "AGRI_SKILL_DEV", "COMPUTER_DIGITAL", "DIGITAL_AGRI_TECH",
      "ENTREPRENEURSHIP_BUSINESS", "NURSERY_HORTICULTURE", "ORGANIC_NATURAL_FARMING",
      "DAIRY_LIVESTOCK", "POULTRY_FISHERIES", "FOOD_PROCESSING_VALUE",
      "COMMUNICATION_SOFT_SKILLS", "FINANCIAL_LITERACY", "GOVT_TRAINING_PROGRAMS",
      "INTERNSHIP_APPRENTICESHIP", "JOB_PREPARATION", "COMPETITIVE_EXAM_PREP"
    ]);
    const validRoles = new Set(["ALL", "STUDENT", "FARMER", "WOMEN_FARMER"]);
    const targetRoles = Array.from(new Set(
      (Array.isArray(data.targetRoles) ? data.targetRoles : ["ALL"]).filter((r) => validRoles.has(r))
    ));
    const lessons = (Array.isArray(data.lessons) ? data.lessons : [])
      .map((l, idx) => {
        const entry = {
          id: String(l?.id || `l${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || `l${idx + 1}`,
          title: String(l?.title || "").trim().slice(0, 180)
        };
        if (typeof l?.titleBn === "string" && l.titleBn.trim()) {
          entry.titleBn = l.titleBn.trim().slice(0, 200);
        }
        return entry;
      })
      .filter((l) => l.title)
      .slice(0, 30);
    if (!lessons.length) throw new Error("At least 1 defined lesson is required.");

    const title = String(data.title || "").trim().slice(0, 160);
    const provider = String(data.provider || "").trim().slice(0, 140);
    const description = String(data.description || "").trim().slice(0, 1200);
    if (title.length < 2) throw new Error("Program title must be at least 2 characters.");
    if (provider.length < 2) throw new Error("Training provider must be at least 2 characters.");
    if (description.length < 5) throw new Error("Program description must be at least 5 characters.");

    let normalizedYt = "";
    if (String(data.youtubeUrl || "").trim()) {
      const ytCheck = normalizeYouTubeUrlForSave(data.youtubeUrl, { allowPlaylist: true, required: false });
      if (!ytCheck.ok) throw new Error(ytCheck.error || "Please enter a valid YouTube URL.");
      normalizedYt = ytCheck.canonicalUrl || "";
    }

    const base = {
      title,
      titleBn: String(data.titleBn || "").trim().slice(0, 200),
      category: validCats.has(data.category) ? data.category : "AGRI_SKILL_DEV",
      targetRoles: targetRoles.length ? targetRoles : ["ALL"],
      provider,
      description,
      eligibility: String(data.eligibility || "").trim().slice(0, 300),
      duration: String(data.duration || "").trim().slice(0, 100),
      verifiedFees: String(data.verifiedFees || "").trim().slice(0, 160),
      certificateDetails: String(data.certificateDetails || "").trim().slice(0, 260),
      youtubeUrl: normalizedYt.slice(0, 400),
      courseUrl: String(data.courseUrl || "").trim().slice(0, 400),
      pdfUrl: String(data.pdfUrl || "").trim().slice(0, 400),
      applicationUrl: String(data.applicationUrl || "").trim().slice(0, 400),
      officialSourceUrl: String(data.officialSourceUrl || "").trim().slice(0, 400),
      certificateUrl: String(data.certificateUrl || "").trim().slice(0, 400),
      lessons,
      published: Boolean(data.published),
      updatedAt: serverTimestamp()
    };

    const optBilingualFields = [
      ["providerBn", 180], ["descriptionBn", 1500], ["eligibilityBn", 400],
      ["durationBn", 140], ["verifiedFeesBn", 200], ["certificateDetailsBn", 320],
      ["objectivesEn", 1000], ["objectivesBn", 1200],
      ["materialsEn", 800], ["materialsBn", 1000],
      ["trainingMethodEn", 800], ["trainingMethodBn", 1000],
      ["practicalActivitiesEn", 1000], ["practicalActivitiesBn", 1200],
      ["instructionsEn", 1200], ["instructionsBn", 1500],
      ["completionInfoEn", 600], ["completionInfoBn", 800]
    ];
    optBilingualFields.forEach(([key, maxLen]) => {
      if (typeof data[key] === "string" && data[key].trim()) {
        base[key] = data[key].trim().slice(0, maxLen);
      }
    });

    if (editId) {
      await updateDoc(doc(this.db, "skillPrograms", editId), base);
    } else {
      await addDoc(collection(this.db, "skillPrograms"), {
        ...base,
        createdBy: adminUid,
        createdAt: serverTimestamp()
      });
    }
  }

  async setSkillProgramPublished(adminUid, id, published) {
    if (!this.ready || !adminUid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "skillPrograms", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteSkillProgram(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "skillPrograms", id));
  }

  async saveSkillCareerResource(adminUid, data, { editId = "" } = {}) {
    if (!this.ready || !adminUid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validPrepCats = new Set([
      "AGRI_JOB_PREP", "GOVT_JOB_PREP", "PRIVATE_SECTOR",
      "INTERNSHIP", "APPRENTICESHIP", "INTERVIEW_PREP",
      "RESUME_CAREER", "COMPETITIVE_EXAM"
    ]);
    const validRoles = new Set(["ALL", "STUDENT", "FARMER", "WOMEN_FARMER"]);
    const targetRoles = Array.from(new Set(
      (Array.isArray(data.targetRoles) ? data.targetRoles : ["ALL"]).filter((r) => validRoles.has(r))
    ));

    let normalizedCareerYt = "";
    if (String(data.youtubeUrl || "").trim()) {
      const ytCheck = normalizeYouTubeUrlForSave(data.youtubeUrl, { allowPlaylist: true, required: false });
      if (!ytCheck.ok) throw new Error(ytCheck.error || "Please enter a valid YouTube URL.");
      normalizedCareerYt = ytCheck.canonicalUrl || "";
    }

    const base = {
      title: String(data.title || "").trim().slice(0, 160),
      titleBn: String(data.titleBn || "").trim().slice(0, 200),
      recordKind: data.recordKind === "VERIFIED_NOTIFICATION" ? "VERIFIED_NOTIFICATION" : "CAREER_GUIDANCE",
      prepCategory: validPrepCats.has(data.prepCategory) ? data.prepCategory : "AGRI_JOB_PREP",
      targetRoles: targetRoles.length ? targetRoles : ["ALL"],
      organization: String(data.organization || "").trim().slice(0, 140),
      summary: String(data.summary || "").trim().slice(0, 1000),
      eligibility: String(data.eligibility || "").trim().slice(0, 300),
      deadline: String(data.deadline || "").trim().slice(0, 60),
      officialSourceUrl: String(data.officialSourceUrl || "").trim().slice(0, 400),
      applicationUrl: String(data.applicationUrl || "").trim().slice(0, 400),
      youtubeUrl: normalizedCareerYt.slice(0, 400),
      pdfUrl: String(data.pdfUrl || "").trim().slice(0, 400),
      verifiedNote: String(data.verifiedNote || "").trim().slice(0, 260),
      published: Boolean(data.published),
      updatedAt: serverTimestamp()
    };

    if (editId) {
      await updateDoc(doc(this.db, "skillCareerResources", editId), base);
    } else {
      await addDoc(collection(this.db, "skillCareerResources"), {
        ...base,
        createdBy: adminUid,
        createdAt: serverTimestamp()
      });
    }
  }

  async setSkillCareerResourcePublished(adminUid, id, published) {
    if (!this.ready || !adminUid || !id) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "skillCareerResources", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteSkillCareerResource(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "skillCareerResources", id));
  }

  async saveUserSkillProgress(uid, program, { enrolled = true, completedLessonIds = [] } = {}) {
    if (!this.ready || !uid || !program?.id) throw new Error("Sign-in required to save learning progress.");
    const { doc, getDoc, setDoc, serverTimestamp } = this.mods.fsMod;
    const lessons = Array.isArray(program.lessons) ? program.lessons : [];
    const totalLessons = lessons.length;
    if (totalLessons < 1) throw new Error("This program has no defined lessons to track.");

    const validIds = new Set(lessons.map((l) => String(l.id || "").trim()));
    const cleanCompleted = Array.from(
      new Set((Array.isArray(completedLessonIds) ? completedLessonIds : []).map((x) => String(x || "").trim()).filter((x) => validIds.has(x)))
    );

    // STRICT COMPLETION CONDITION: Only completed when ALL defined lessons are done
    const isCompleted = Boolean(enrolled) && cleanCompleted.length === totalLessons;
    const progressPercent = isCompleted ? 100 : Math.min(99, Math.round((cleanCompleted.length / totalLessons) * 100));

    const ref = doc(this.db, "users", uid, "skillProgress", program.id);
    const prevSnap = await getDoc(ref).catch(() => null);
    const prevData = prevSnap && prevSnap.exists() ? prevSnap.data() : null;

    const payload = {
      programId: String(program.id).slice(0, 128),
      programTitle: String(program.title || "Skill Program").trim().slice(0, 160),
      category: String(program.category || "AGRI_SKILL_DEV").slice(0, 60),
      provider: String(program.provider || "").trim().slice(0, 140),
      enrolled: Boolean(enrolled),
      totalLessons,
      completedLessonIds: cleanCompleted,
      progressPercent,
      completed: isCompleted,
      certificateUnlocked: isCompleted,
      enrolledAt: prevData?.enrolledAt || serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    if (isCompleted) {
      payload.completedAt = prevData?.completedAt || serverTimestamp();
    }
    await setDoc(ref, payload);
  }

  // --------------------------------------------------------------------------
  // 13. CENTRALIZED CONTENT MANAGER PERMISSIONS, DYNAMIC CROP GUIDES & AUDIT LOGS
  // --------------------------------------------------------------------------
  subscribeContentManagerSelfPermission(user, onUpdate) {
    if (!this.ready || !user?.uid || !user?.emailVerified || !onUpdate) return;
    const emailLower = normalizeGmailAddress(user.email);
    if (!emailLower) return;
    const { doc, onSnapshot } = this.mods.fsMod;
    this.setSub("contentManagerSelf", onSnapshot(doc(this.db, "contentManagerInvites", emailLower), (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const inv = snap.data();
      const profile = {
        email: emailLower,
        displayName: inv.displayName || user.displayName || "",
        status: inv.status || CONTENT_MANAGER_STATUSES.REVOKED,
        categories: normalizeCategoryPermissionMap(inv.categories),
        actions: normalizeActionPermissionMap(inv.actions),
        grantedAtMs: getTimestampMs(inv.grantedAt),
        updatedAtMs: getTimestampMs(inv.updatedAt),
        revokedAtMs: inv.revokedAt ? getTimestampMs(inv.revokedAt) : 0,
        uid: user.uid
      };
      if (profile.status === CONTENT_MANAGER_STATUSES.ACTIVE) {
        this.ensureContentManagerUidBinding(user, inv).catch(() => {});
      }
      onUpdate(profile);
    }, () => {}));
  }

  subscribeContentManagerAdminData(isSuperAdmin, onUpdate) {
    if (!this.ready || !isSuperAdmin || !onUpdate) return;
    const { collection, query, limit, onSnapshot } = this.mods.fsMod;

    this.setSub("contentManagerInvites", onSnapshot(query(collection(this.db, "contentManagerInvites"), limit(200)), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        categories: normalizeCategoryPermissionMap(d.data().categories),
        actions: normalizeActionPermissionMap(d.data().actions),
        grantedAtMs: getTimestampMs(d.data().grantedAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().grantedAt),
        revokedAtMs: d.data().revokedAt ? getTimestampMs(d.data().revokedAt) : 0
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("contentManagerInvites", list);
    }, () => {}));

    this.setSub("contentManagers", onSnapshot(query(collection(this.db, "contentManagers"), limit(200)), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        linkedAtMs: getTimestampMs(d.data().linkedAt),
        updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().linkedAt)
      })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate("contentManagers", list);
    }, () => {}));

    this.setSub("contentUploadAuditLogs", onSnapshot(query(collection(this.db, "contentUploadAuditLogs"), limit(300)), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: getTimestampMs(d.data().createdAt)
      })).sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate("contentUploadAuditLogs", list);
    }, () => {}));
  }

  subscribeMyUploadedContent(uid, onUpdate) {
    if (!this.ready || !uid || !onUpdate) return;
    const { collection, query, where, limit, onSnapshot } = this.mods.fsMod;
    const specs = [
      ["myStudyMaterials", "studyMaterials", 120],
      ["myQuizzes", "quizzes", 120],
      ["myMockTests", "mockTests", 60],
      ["mySyllabi", "syllabi", 60],
      ["myDiscoveredResources", "discoveredStudyResources", 100],
      ["myAnnouncements", "announcements", 80],
      ["myFarmerCropGuides", "farmerCropGuides", 80],
      ["myWomenVideos", "womenVideos", 80],
      ["myWomenLearningResources", "womenLearningResources", 80],
      ["mySkillPrograms", "skillPrograms", 80],
      ["mySkillCareerResources", "skillCareerResources", 80]
    ];
    specs.forEach(([stateKey, colName, lim]) => {
      const q = query(collection(this.db, colName), where("createdBy", "==", uid), limit(lim));
      this.setSub(`cm_${stateKey}`, onSnapshot(q, (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAtMs: getTimestampMs(d.data().createdAt),
          updatedAtMs: getTimestampMs(d.data().updatedAt || d.data().createdAt)
        })).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onUpdate(stateKey, list);
      }, () => {}));
    });
  }

  async saveContentManagerInvite(superAdminUser, data, { isEdit = false } = {}) {
    if (!this.ready || !superAdminUser?.uid) throw new Error("Super Admin sign-in required.");
    const emailLower = normalizeGmailAddress(data.email);
    if (!isValidGmailOrEmail(emailLower, { gmailOnly: true })) {
      throw new Error("Please enter a valid Gmail address (e.g., contributor@gmail.com).");
    }
    if (emailLower === FOUNDER_EMAIL) {
      throw new Error("The Super Admin account already has full permissions and cannot be downgraded to Content Manager.");
    }
    const status = VALID_CM_STATUS_LIST.includes(data.status) ? data.status : CONTENT_MANAGER_STATUSES.ACTIVE;
    const categories = normalizeCategoryPermissionMap(data.categories);
    const actions = normalizeActionPermissionMap(data.actions);
    const enabledCount = Object.values(categories).filter(Boolean).length;
    if (status === CONTENT_MANAGER_STATUSES.ACTIVE && enabledCount === 0) {
      throw new Error("Select at least one content category before granting active access.");
    }

    const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const ref = doc(this.db, "contentManagerInvites", emailLower);
    const prevSnap = await getDoc(ref).catch(() => null);
    const prev = prevSnap && prevSnap.exists() ? prevSnap.data() : null;

    const cleanDisplayName = String(data.displayName || "").trim().slice(0, 100);
    const cleanNotes = String(data.notes || "").trim().slice(0, 300);
    const revokedAtValue = status === CONTENT_MANAGER_STATUSES.ACTIVE ? null : serverTimestamp();

    if (prev || isEdit) {
      await updateDoc(ref, {
        displayName: cleanDisplayName,
        notes: cleanNotes,
        status,
        categories,
        actions,
        revokedAt: revokedAtValue,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        email: emailLower,
        displayName: cleanDisplayName,
        notes: cleanNotes,
        status,
        categories,
        actions,
        grantedByUid: superAdminUser.uid,
        grantedByEmail: normalizeGmailAddress(superAdminUser.email || FOUNDER_EMAIL),
        grantedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        revokedAt: revokedAtValue
      });
    }

    // If a UID-bound doc is known, mirror status immediately
    if (data.linkedUid) {
      await setDoc(doc(this.db, "contentManagers", String(data.linkedUid).trim()), {
        uid: String(data.linkedUid).trim(),
        email: emailLower,
        displayName: cleanDisplayName,
        role: "CONTENT_MANAGER",
        status,
        linkedAt: prev?.grantedAt || serverTimestamp(),
        updatedAt: serverTimestamp()
      }).catch(() => {});
    }

    const auditAction = prev
      ? (status === CONTENT_MANAGER_STATUSES.REVOKED
        ? "PERMISSION_REVOKED"
        : (status === CONTENT_MANAGER_STATUSES.DISABLED ? "PERMISSION_DISABLED" : "PERMISSION_UPDATED"))
      : "PERMISSION_GRANTED";

    await this.logContentUploadAudit(superAdminUser, {
      contentTitle: `${emailLower} (${enabledCount} categories)`,
      categoryKey: "admin_permissions",
      categoryLabel: "Content Manager Permissions",
      zoneName: "Admin Governance",
      collectionName: "contentManagerInvites",
      recordId: emailLower,
      action: auditAction,
      details: `Status: ${status} • Create:${actions.canCreate ? "Y" : "N"} EditOwn:${actions.canEditOwn ? "Y" : "N"} DelOwn:${actions.canDeleteOwn ? "Y" : "N"} Files:${actions.canUploadFiles ? "Y" : "N"}`
    }).catch(() => {});
  }

  async setContentManagerStatus(superAdminUser, email, nextStatus, linkedUid = "") {
    if (!this.ready || !superAdminUser?.uid) throw new Error("Super Admin sign-in required.");
    const emailLower = normalizeGmailAddress(email);
    const status = VALID_CM_STATUS_LIST.includes(nextStatus) ? nextStatus : CONTENT_MANAGER_STATUSES.DISABLED;
    const { doc, updateDoc, setDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "contentManagerInvites", emailLower), {
      status,
      revokedAt: status === CONTENT_MANAGER_STATUSES.ACTIVE ? null : serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    if (linkedUid) {
      await setDoc(doc(this.db, "contentManagers", String(linkedUid).trim()), {
        uid: String(linkedUid).trim(),
        email: emailLower,
        role: "CONTENT_MANAGER",
        status,
        linkedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true }).catch(() => {});
    }
    const auditAction = status === CONTENT_MANAGER_STATUSES.REVOKED
      ? "PERMISSION_REVOKED"
      : (status === CONTENT_MANAGER_STATUSES.DISABLED ? "PERMISSION_DISABLED" : "PERMISSION_UPDATED");
    await this.logContentUploadAudit(superAdminUser, {
      contentTitle: `${emailLower} → ${status}`,
      categoryKey: "admin_permissions",
      categoryLabel: "Content Manager Permissions",
      zoneName: "Admin Governance",
      collectionName: "contentManagerInvites",
      recordId: emailLower,
      action: auditAction,
      details: `Access status updated to ${status}`
    }).catch(() => {});
  }

  async deleteContentManagerInvite(superAdminUser, email, linkedUid = "") {
    if (!this.ready || !superAdminUser?.uid) throw new Error("Super Admin sign-in required.");
    const emailLower = normalizeGmailAddress(email);
    const { doc, deleteDoc } = this.mods.fsMod;
    await deleteDoc(doc(this.db, "contentManagerInvites", emailLower));
    if (linkedUid) {
      await deleteDoc(doc(this.db, "contentManagers", String(linkedUid).trim())).catch(() => {});
    }
    await this.logContentUploadAudit(superAdminUser, {
      contentTitle: `${emailLower} removed`,
      categoryKey: "admin_permissions",
      categoryLabel: "Content Manager Permissions",
      zoneName: "Admin Governance",
      collectionName: "contentManagerInvites",
      recordId: emailLower,
      action: "PERMISSION_REVOKED",
      details: "Authorized Gmail permission entry permanently deleted by Super Admin"
    }).catch(() => {});
  }

  async logContentUploadAudit(user, entry) {
    if (!this.ready || !user?.uid || !user?.emailVerified) return;
    const { collection, addDoc, serverTimestamp } = this.mods.fsMod;
    const validActions = [
      "CREATED", "UPDATED", "DELETED",
      "PERMISSION_GRANTED", "PERMISSION_UPDATED", "PERMISSION_DISABLED", "PERMISSION_REVOKED"
    ];
    const action = validActions.includes(entry.action) ? entry.action : "CREATED";
    await addDoc(collection(this.db, "contentUploadAuditLogs"), {
      contentTitle: String(entry.contentTitle || "Untitled Item").trim().slice(0, 180),
      categoryKey: String(entry.categoryKey || "general").trim().slice(0, 60),
      categoryLabel: String(entry.categoryLabel || "Content").trim().slice(0, 120),
      zoneName: String(entry.zoneName || "Guru Ji Vision").trim().slice(0, 60),
      collectionName: String(entry.collectionName || "content").trim().slice(0, 60),
      recordId: String(entry.recordId || "").trim().slice(0, 160),
      action,
      actorUid: user.uid,
      actorEmail: normalizeGmailAddress(user.email),
      actorName: String(entry.actorName || user.displayName || user.email || "User").trim().slice(0, 100),
      details: String(entry.details || "").trim().slice(0, 300),
      createdAt: serverTimestamp()
    });
  }

  async saveFarmerCropGuide(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Authorized sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validSeasons = ["KHARIF", "RABI", "ZAID", "ALL_SEASON"];
    const validTopics = [
      "CROP_PRODUCTION", "CROP_MANAGEMENT", "IRRIGATION",
      "PEST_MANAGEMENT", "DISEASE_MANAGEMENT", "RESISTANT_VARIETIES"
    ];
    const base = {
      cropName: String(data.cropName || "").trim().slice(0, 120),
      season: validSeasons.includes(data.season) ? data.season : "KHARIF",
      topicCategory: validTopics.includes(data.topicCategory) ? data.topicCategory : "CROP_PRODUCTION",
      title: String(data.title || "").trim().slice(0, 160),
      summary: String(data.summary || "").trim().slice(0, 600),
      content: String(data.content || "").trim().slice(0, 6000),
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };
    if (typeof data.cropNameBn === "string" && data.cropNameBn.trim()) base.cropNameBn = data.cropNameBn.trim().slice(0, 140);
    if (typeof data.titleBn === "string" && data.titleBn.trim()) base.titleBn = data.titleBn.trim().slice(0, 180);
    if (typeof data.contentBn === "string" && data.contentBn.trim()) base.contentBn = data.contentBn.trim().slice(0, 6000);
    if (typeof data.resistantVarieties === "string" && data.resistantVarieties.trim()) base.resistantVarieties = data.resistantVarieties.trim().slice(0, 1200);
    if (typeof data.safetyNote === "string" && data.safetyNote.trim()) base.safetyNote = data.safetyNote.trim().slice(0, 600);
    if (typeof data.sourceName === "string" && data.sourceName.trim()) base.sourceName = data.sourceName.trim().slice(0, 140);
    if (typeof data.sourceUrl === "string" && data.sourceUrl.trim()) base.sourceUrl = data.sourceUrl.trim().slice(0, 400);

    if (editId) {
      await updateDoc(doc(this.db, "farmerCropGuides", editId), base);
      return editId;
    }
    const ref = await addDoc(collection(this.db, "farmerCropGuides"), {
      ...base,
      createdBy: uid,
      createdAt: serverTimestamp()
    });
    return ref.id;
  }

  async deleteFarmerCropGuide(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "farmerCropGuides", id));
  }

  // --------------------------------------------------------------------------
  // 18. SKILL ZONE SEMINARS & WORKSHOPS (/skillSeminars)
  // --------------------------------------------------------------------------
  async saveSkillSeminar(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Authorized Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validAudiences = new Set(["EVERYONE", "WOMEN_FARMER", "AGRICULTURE_STUDENTS", "FARMERS"]);
    const validCategories = new Set(["SEMINAR", "WORKSHOP", "WEBINAR", "FIELD_DEMO", "TRAINING_CAMP", "CONFERENCE"]);
    const validModes = new Set(["ONLINE", "OFFLINE", "HYBRID"]);
    const validStatuses = new Set(["UPCOMING", "ONGOING", "COMPLETED"]);

    const title = String(data.title || "").trim().slice(0, 180);
    const description = String(data.description || "").trim().slice(0, 2000);
    if (title.length < 2) throw new Error("Seminar/Workshop title must be at least 2 characters.");
    if (description.length < 5) throw new Error("Description must be at least 5 characters.");

    let youtubeUrl = "";
    if (String(data.youtubeUrl || "").trim()) {
      const yt = normalizeYouTubeUrlForSave(data.youtubeUrl, { allowPlaylist: true, required: false });
      if (!yt.ok) throw new Error(yt.error || "Please enter a valid YouTube recording/video URL.");
      youtubeUrl = yt.canonicalUrl || "";
    }

    const rawAudiences = Array.isArray(data.targetAudiences) ? data.targetAudiences : ["EVERYONE"];
    const targetAudiences = Array.from(new Set(rawAudiences.filter((a) => validAudiences.has(a))));

    const base = {
      title,
      titleBn: String(data.titleBn || "").trim().slice(0, 220),
      description,
      descriptionBn: String(data.descriptionBn || "").trim().slice(0, 2500),
      posterUrl: String(data.posterUrl || "").trim().slice(0, 600),
      targetAudiences: targetAudiences.length ? targetAudiences : ["EVERYONE"],
      category: validCategories.has(data.category) ? data.category : "SEMINAR",
      eventDate: String(data.eventDate || "").trim().slice(0, 30),
      eventTime: String(data.eventTime || "").trim().slice(0, 40),
      venueOrPlatform: String(data.venueOrPlatform || "").trim().slice(0, 200),
      mode: validModes.has(data.mode) ? data.mode : "ONLINE",
      organizer: String(data.organizer || "").trim().slice(0, 160),
      speaker: String(data.speaker || "").trim().slice(0, 160),
      registrationUrl: String(data.registrationUrl || "").trim().slice(0, 400),
      youtubeUrl: youtubeUrl.slice(0, 400),
      meetingUrl: String(data.meetingUrl || "").trim().slice(0, 400),
      contactDetails: String(data.contactDetails || "").trim().slice(0, 240),
      additionalInfo: String(data.additionalInfo || "").trim().slice(0, 1200),
      status: validStatuses.has(data.status) ? data.status : "UPCOMING",
      published: Boolean(data.published),
      updatedAt: serverTimestamp()
    };

    if (editId) {
      await updateDoc(doc(this.db, "skillSeminars", editId), base);
      return editId;
    }
    const ref = await addDoc(collection(this.db, "skillSeminars"), {
      ...base,
      createdBy: uid,
      createdAt: serverTimestamp()
    });
    return ref.id;
  }

  async setSkillSeminarPublished(id, published) {
    if (!this.ready || !id) return;
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "skillSeminars", id), {
      published: Boolean(published),
      updatedAt: serverTimestamp()
    });
  }

  async deleteSkillSeminar(id) {
    if (!this.ready || !id) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "skillSeminars", id));
  }

  // --------------------------------------------------------------------------
  // 19. STUDENT COMPETITIVE EXAMINATIONS (EXAMS, QUESTIONS, KEYS, REG & ATTEMPTS)
  // --------------------------------------------------------------------------
  async saveCompetitiveExam(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, addDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const validCats = new Set([
      "IBPS_AFO", "NABARD_GRADE_A", "WBPSC_ADO", "AGRICULTURE_OFFICER", "ICAR_ENTRANCE", "OTHER"
    ]);
    const validRelease = new Set(["IMMEDIATE_AFTER_SUBMIT", "ADMIN_RELEASE"]);
    const validStatuses = new Set(["UPCOMING", "LIVE", "CLOSED"]);

    const title = String(data.title || "").trim().slice(0, 180);
    const description = String(data.description || "").trim().slice(0, 1500);
    if (title.length < 3) throw new Error("Exam title must be at least 3 characters.");
    if (description.length < 5) throw new Error("Exam description must be at least 5 characters.");

    const durationMinutes = Math.min(360, Math.max(5, parseInt(data.durationMinutes, 10) || 60));
    const negativeMarkingEnabled = Boolean(data.negativeMarkingEnabled);
    const negativeMarkPerWrong = negativeMarkingEnabled
      ? Math.min(5, Math.max(0, Number(data.negativeMarkPerWrong) || 0.25))
      : 0;
    const resultReleaseMode = validRelease.has(data.resultReleaseMode) ? data.resultReleaseMode : "ADMIN_RELEASE";
    const resultsReleased = resultReleaseMode === "IMMEDIATE_AFTER_SUBMIT" ? true : Boolean(data.resultsReleased);

    const base = {
      title,
      titleBn: String(data.titleBn || "").trim().slice(0, 220),
      examCategory: validCats.has(data.examCategory) ? data.examCategory : "IBPS_AFO",
      description,
      descriptionBn: String(data.descriptionBn || "").trim().slice(0, 1800),
      instructions: String(data.instructions || "").trim().slice(0, 2000),
      durationMinutes,
      negativeMarkingEnabled,
      negativeMarkPerWrong,
      resultReleaseMode,
      resultsReleased,
      descriptiveDeadline: String(data.descriptiveDeadline || "").trim().slice(0, 40),
      status: validStatuses.has(data.status) ? data.status : "LIVE",
      published: Boolean(data.published),
      updatedAt: serverTimestamp()
    };

    if (editId) {
      await updateDoc(doc(this.db, "competitiveExams", editId), base);
      return editId;
    }
    const ref = await addDoc(collection(this.db, "competitiveExams"), {
      ...base,
      createdBy: uid,
      createdAt: serverTimestamp()
    });
    return ref.id;
  }

  async setCompetitiveExamFlags(examId, patch = {}) {
    if (!this.ready || !examId) return;
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const payload = { updatedAt: serverTimestamp() };
    if (typeof patch.published === "boolean") payload.published = patch.published;
    if (typeof patch.resultsReleased === "boolean") payload.resultsReleased = patch.resultsReleased;
    if (typeof patch.status === "string" && ["UPCOMING", "LIVE", "CLOSED"].includes(patch.status)) {
      payload.status = patch.status;
    }
    await updateDoc(doc(this.db, "competitiveExams", examId), payload);
  }

  async deleteCompetitiveExam(examId) {
    if (!this.ready || !examId) return;
    await this.mods.fsMod.deleteDoc(this.mods.fsMod.doc(this.db, "competitiveExams", examId));
  }

  async saveCompetitiveExamQuestion(uid, data, editId = "") {
    if (!this.ready || !uid) throw new Error("Admin sign-in required.");
    const { collection, doc, setDoc, updateDoc, serverTimestamp } = this.mods.fsMod;
    const examId = String(data.examId || "").trim();
    if (!examId) throw new Error("Exam ID is required.");
    const questionType = data.questionType === "DESCRIPTIVE" ? "DESCRIPTIVE" : "MCQ";
    const questionText = String(data.questionText || "").trim().slice(0, 1200);
    if (questionText.length < 5) throw new Error("Question text must be at least 5 characters.");
    const marks = Math.min(100, Math.max(0.5, Number(data.marks) || (questionType === "MCQ" ? 1 : 10)));
    const orderIndex = Math.min(500, Math.max(1, parseInt(data.orderIndex, 10) || 1));

    const options = questionType === "MCQ"
      ? (Array.isArray(data.options) ? data.options : []).map((o) => String(o || "").trim().slice(0, 240))
      : [];
    if (questionType === "MCQ" && (options.length !== 4 || options.some((o) => !o))) {
      throw new Error("All 4 options are required for MCQ questions.");
    }

    const qRef = editId
      ? doc(this.db, "competitiveExamQuestions", editId)
      : doc(collection(this.db, "competitiveExamQuestions"));
    const qId = qRef.id;

    const qPayload = {
      examId,
      questionType,
      orderIndex,
      subject: String(data.subject || "Agriculture").trim().slice(0, 100),
      questionText,
      questionTextBn: String(data.questionTextBn || "").trim().slice(0, 1400),
      options,
      marks,
      wordLimit: questionType === "DESCRIPTIVE" ? Math.min(3000, Math.max(50, parseInt(data.wordLimit, 10) || 300)) : 0,
      published: data.published !== false,
      updatedAt: serverTimestamp()
    };

    const keyPayload = {
      examId,
      questionId: qId,
      questionType,
      correctIndex: questionType === "MCQ" ? Math.min(3, Math.max(0, parseInt(data.correctIndex, 10) || 0)) : -1,
      explanation: String(data.explanation || "").trim().slice(0, 1200),
      modelAnswer: String(data.modelAnswer || "").trim().slice(0, 2000),
      updatedAt: serverTimestamp()
    };

    if (editId) {
      await updateDoc(qRef, qPayload);
      await setDoc(doc(this.db, "competitiveExamAnswerKeys", qId), {
        ...keyPayload,
        createdBy: uid,
        createdAt: serverTimestamp()
      }, { merge: true });
    } else {
      await setDoc(qRef, { ...qPayload, createdBy: uid, createdAt: serverTimestamp() });
      await setDoc(doc(this.db, "competitiveExamAnswerKeys", qId), {
        ...keyPayload,
        createdBy: uid,
        createdAt: serverTimestamp()
      });
    }
    return qId;
  }

  async deleteCompetitiveExamQuestion(qId) {
    if (!this.ready || !qId) return;
    const { doc, deleteDoc } = this.mods.fsMod;
    await deleteDoc(doc(this.db, "competitiveExamQuestions", qId));
    await deleteDoc(doc(this.db, "competitiveExamAnswerKeys", qId)).catch(() => {});
  }

  async fetchReleasedAnswerKeysForExam(examId) {
    if (!this.ready || !examId) return [];
    const { collection, query, where, getDocs } = this.mods.fsMod;
    const snap = await getDocs(query(collection(this.db, "competitiveExamAnswerKeys"), where("examId", "==", examId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  async saveCompetitiveExamRegistration(uid, data) {
    if (!this.ready || !uid) throw new Error("Sign in to register for this examination.");
    const { doc, getDoc, setDoc, serverTimestamp } = this.mods.fsMod;
    const examId = String(data.examId || "").trim();
    if (!examId) throw new Error("Exam ID is required.");
    const regId = `${examId}_${uid}`.slice(0, 128);
    const ref = doc(this.db, "competitiveExamRegistrations", regId);
    const existing = await getDoc(ref);

    const payload = {
      examId,
      userId: uid,
      studentName: String(data.studentName || "").trim().slice(0, 100),
      whatsappNumber: String(data.whatsappNumber || "").replace(/[^\d+]/g, "").slice(0, 20),
      email: String(data.email || "").trim().slice(0, 120),
      institution: String(data.institution || "").trim().slice(0, 140),
      examCategory: String(data.examCategory || "IBPS_AFO").trim().slice(0, 40),
      consentAccepted: true,
      updatedAt: serverTimestamp()
    };
    if (!existing.exists()) {
      payload.createdAt = serverTimestamp();
    } else {
      payload.createdAt = existing.data().createdAt;
    }
    await setDoc(ref, payload);
    return regId;
  }

  async saveCompetitiveExamAttempt(uid, data) {
    if (!this.ready || !uid) throw new Error("Sign in to save your exam attempt.");
    const { doc, getDoc, setDoc, serverTimestamp } = this.mods.fsMod;
    const examId = String(data.examId || "").trim();
    if (!examId) throw new Error("Exam ID is required.");
    const attemptId = `${examId}_${uid}`.slice(0, 128);
    const ref = doc(this.db, "competitiveExamAttempts", attemptId);
    const existing = await getDoc(ref);

    if (existing.exists() && existing.data().status === "SUBMITTED") {
      throw new Error("This examination has already been submitted and cannot be modified.");
    }

    const status = data.status === "SUBMITTED" ? "SUBMITTED" : "IN_PROGRESS";
    const payload = {
      examId,
      userId: uid,
      studentName: String(data.studentName || "").trim().slice(0, 100),
      examCategory: String(data.examCategory || "IBPS_AFO").trim().slice(0, 40),
      status,
      mcqAnswers: data.mcqAnswers && typeof data.mcqAnswers === "object" ? data.mcqAnswers : {},
      descriptiveAnswers: data.descriptiveAnswers && typeof data.descriptiveAnswers === "object" ? data.descriptiveAnswers : {},
      timeTakenSec: Math.min(86400, Math.max(0, parseInt(data.timeTakenSec, 10) || 0)),
      mcqTotalMarks: Number(data.mcqTotalMarks) || 0,
      mcqObtainedMarks: Number(data.mcqObtainedMarks) || 0,
      mcqCorrect: parseInt(data.mcqCorrect, 10) || 0,
      mcqIncorrect: parseInt(data.mcqIncorrect, 10) || 0,
      mcqUnanswered: parseInt(data.mcqUnanswered, 10) || 0,
      descriptiveTotalMarks: Number(data.descriptiveTotalMarks) || 0,
      descriptiveObtainedMarks: 0,
      descriptiveScores: {},
      totalMarks: Number(data.totalMarks) || 0,
      totalObtainedMarks: Number(data.totalObtainedMarks) || 0,
      percentage: Number(data.percentage) || 0,
      evaluationStatus: data.evaluationStatus === "AUTO_GRADED" ? "AUTO_GRADED" : "PENDING",
      examinerFeedback: "",
      resultPublished: Boolean(data.resultPublished),
      updatedAt: serverTimestamp()
    };
    if (status === "SUBMITTED") {
      payload.submittedAt = serverTimestamp();
    }
    if (!existing.exists()) {
      payload.createdAt = serverTimestamp();
    } else {
      payload.createdAt = existing.data().createdAt;
    }
    await setDoc(ref, payload);
    return attemptId;
  }

  async evaluateCompetitiveExamAttemptByAdmin(adminUid, attemptId, evaluation) {
    if (!this.ready || !adminUid || !attemptId) throw new Error("Admin sign-in required.");
    const { doc, updateDoc, serverTimestamp } = this.mods.fsMod;
    await updateDoc(doc(this.db, "competitiveExamAttempts", attemptId), {
      mcqTotalMarks: Number(evaluation.mcqTotalMarks) || 0,
      mcqObtainedMarks: Number(evaluation.mcqObtainedMarks) || 0,
      mcqCorrect: parseInt(evaluation.mcqCorrect, 10) || 0,
      mcqIncorrect: parseInt(evaluation.mcqIncorrect, 10) || 0,
      mcqUnanswered: parseInt(evaluation.mcqUnanswered, 10) || 0,
      descriptiveTotalMarks: Number(evaluation.descriptiveTotalMarks) || 0,
      descriptiveObtainedMarks: Number(evaluation.descriptiveObtainedMarks) || 0,
      descriptiveScores: evaluation.descriptiveScores && typeof evaluation.descriptiveScores === "object" ? evaluation.descriptiveScores : {},
      totalMarks: Number(evaluation.totalMarks) || 0,
      totalObtainedMarks: Number(evaluation.totalObtainedMarks) || 0,
      percentage: Number(evaluation.percentage) || 0,
      evaluationStatus: ["PENDING", "AUTO_GRADED", "EVALUATED", "PUBLISHED"].includes(evaluation.evaluationStatus)
        ? evaluation.evaluationStatus
        : "EVALUATED",
      examinerFeedback: String(evaluation.examinerFeedback || "").trim().slice(0, 1500),
      resultPublished: Boolean(evaluation.resultPublished),
      evaluatedBy: adminUid,
      updatedAt: serverTimestamp()
    });
  }
}

export const firebaseService = new FirebaseService();
