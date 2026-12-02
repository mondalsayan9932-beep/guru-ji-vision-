// ============================================================================
// GURU JI VISION — SHARED FARMER & WOMEN FARMER NEARBY SERVICES + SHG CONTROLLER
// ============================================================================
// Manages:
// 1. 100% Free Direct Browser-Side PIN Code + Village/Locality + Map-Point +
//    Optional GPS Discovery (India Post API + OpenStreetMap Nominatim +
//    Direct Overpass API Primary & Fallback — zero proxy, zero Google Places).
// 2. Configurable search radius (5 km default, 10 km, 20 km).
// 3. Client area caching, in-flight deduplication & graceful Overpass failure
//    fallback with manual retry/refresh and cooldown guard.
// 4. List View / Leaflet.js OpenStreetMap Map View + Click-to-Pick coordinates.
// 5. SHG Search (separate subsection inside Women Farmer Zone).
// 6. Community submission (strictly private PENDING_REVIEW until Admin approves).
// 7. Admin Manual OSM Sync, Multi-Category Protected Edit (adminOverrides),
//    Verify/Unverify, Publish/Unpublish, Archive/Restore, Duplicate Merge & Delete.
// ============================================================================

import { firebaseService } from "./firebase-service.js";
import {
  discoverNearbyShopsDirect,
  lookupPinMetadataDirect,
  reverseGeocodeCoordinatesDirect
} from "./nearby-discovery-service.js";
import {
  findMatchingExistingShg,
  findMatchingExistingShop,
  isValidIndiaCoordinate,
  normalizePinCode,
  validatePinCode
} from "./women-nearby-data.js";
import {
  normalizeRadiusKm,
  resolveEffectiveShop
} from "./women-nearby-sync.js";

export function createInitialWomenNearbyState() {
  return {
    pinInput: "",
    activePin: "",
    selectedLocality: "",
    radiusKm: 5,
    selectedCoords: null, // { lat, lng, label, basis }
    pinError: "",
    category: "ALL",
    districtFilter: "ALL",
    search: "",
    viewMode: "LIST", // "LIST" | "MAP"
    selectedMapId: "",
    loading: false,
    apiResult: null,
    gpsCoords: null,
    gpsLoading: false,
    gpsResolvedInfo: null,
    gpsStatus: "",
    showSubmitForm: false,
    editingShopId: "",
    editingShopDraft: null,
    pickingLocationForForm: false,
    // Admin Nearby Services management state
    adminFilters: {
      category: "ALL",
      district: "",
      pinCode: "",
      status: "ALL"
    },
    adminSyncPin: "741235",
    adminSyncRadiusKm: 10,
    adminSyncLoading: false,
    adminSyncMessage: "",
    // SHG Search state (State, District, Block, Locality/Village, PIN & Keyword + List/Map View)
    shgState: "ALL",
    shgPin: "",
    shgDistrict: "ALL",
    shgBlock: "",
    shgVillage: "",
    shgSearch: "",
    shgViewMode: "LIST", // "LIST" | "MAP"
    selectedShgMapId: "",
    showShgSubmitForm: false
  };
}



export function bindWomenNearbyEvents({
  state,
  renderActiveView,
  showToast,
  withBusySubmit,
  openAuthModal
}) {
  const ensureNb = () => {
    if (!state.womenNearby) state.womenNearby = createInitialWomenNearbyState();
    if (!state.womenNearby.adminFilters) {
      state.womenNearby.adminFilters = { category: "ALL", district: "", pinCode: "", status: "ALL" };
    }
    return state.womenNearby;
  };

  const renderSearchPreservingFocus = (inputId, start, end) => {
    renderActiveView();
    const el = document.getElementById(inputId);
    if (el) {
      el.focus();
      if (typeof start === "number" && typeof end === "number") {
        try { el.setSelectionRange(start, end); } catch (_) {}
      }
    }
  };

  // Monotonic sequence counters prevent stale async responses from overwriting newer searches
  let activePinLookupSeq = 0;
  let activeGpsLookupSeq = 0;

  const upsertListingsIntoState = (docs = []) => {
    if (!Array.isArray(docs) || !docs.length) return;
    const list = Array.isArray(state.nearbyServiceListings) ? [...state.nearbyServiceListings] : [];
    const indexById = new Map(list.map((item, idx) => [item?.id, idx]));
    for (const docItem of docs) {
      if (!docItem?.id) continue;
      const existingIdx = indexById.get(docItem.id);
      if (existingIdx !== undefined) {
        list[existingIdx] = { ...list[existingIdx], ...docItem };
      } else {
        indexById.set(docItem.id, list.length);
        list.push(docItem);
      }
    }
    state.nearbyServiceListings = list;
  };

  /**
   * Immediately reflects newly created/updated/verified SHG records into local state
   * so the SHG directory auto-refreshes instantaneously alongside Firestore onSnapshot.
   */
  const upsertShgIntoState = (docItem) => {
    if (!docItem?.id) return;
    const isPublicOrAdmin = Boolean(state.isAdmin) || (docItem.verificationStatus === "ADMIN_VERIFIED" && docItem.published === true);
    if (isPublicOrAdmin) {
      const list = Array.isArray(state.shgDirectoryListings) ? [...state.shgDirectoryListings] : [];
      const idx = list.findIndex((x) => x?.id === docItem.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...docItem };
      else list.unshift(docItem);
      state.shgDirectoryListings = list;
    }
    if (docItem.verificationStatus === "PENDING_REVIEW") {
      const pending = Array.isArray(state.myPendingShgListings) ? [...state.myPendingShgListings] : [];
      const pIdx = pending.findIndex((x) => x?.id === docItem.id);
      if (pIdx >= 0) pending[pIdx] = { ...pending[pIdx], ...docItem };
      else pending.unshift(docItem);
      state.myPendingShgListings = pending;
    } else {
      // Remove from pending queue once verified or rejected
      if (Array.isArray(state.myPendingShgListings)) {
        state.myPendingShgListings = state.myPendingShgListings.filter((x) => x?.id !== docItem.id);
      }
    }
  };

  /**
   * Race-safe, Overpass-free exact 6-digit PIN Code search against the Firestore
   * Nearby Services directory. Immediately clears previous search state, queries
   * exact PIN records from Firestore, and optionally enriches District/State/Post
   * Office header metadata via free India Post API.
   */
  const runPinCodeSearch = async ({ pin = "", locality = "" } = {}) => {
    const nb = ensureNb();
    const bn = (state.womenFarmer?.lang || (state.lang === "bn" ? "BN" : "EN")) === "BN";
    const cleanPin = normalizePinCode(pin);
    const check = validatePinCode(cleanPin);
    nb.pinInput = cleanPin;

    if (!check.valid) {
      activePinLookupSeq += 1;
      nb.pinError = bn ? check.errorBn : check.errorEn;
      nb.activePin = "";
      nb.selectedLocality = "";
      nb.selectedCoords = null;
      nb.apiResult = null;
      nb.selectedMapId = "";
      nb.loading = false;
      renderActiveView();
      return;
    }

    const seq = ++activePinLookupSeq;
    const targetPin = check.pin;
    const activeLocality = String(locality || "").trim();

    // Immediately replace previous PIN state so stale results never linger
    nb.pinError = "";
    nb.activePin = targetPin;
    nb.pinInput = targetPin;
    nb.selectedLocality = activeLocality;
    nb.selectedCoords = null;
    nb.districtFilter = "ALL";
    nb.selectedMapId = "";
    nb.apiResult = null;
    nb.loading = true;
    renderActiveView();

    try {
      // 1. Direct server-side exact PIN Code query against /nearbyServiceListings
      // 2. Free India Post metadata + optional map center (NO Overpass call!)
      const [pinDocs, metaRes] = await Promise.all([
        typeof firebaseService.fetchNearbyShopsByPinCode === "function"
          ? firebaseService.fetchNearbyShopsByPinCode(targetPin).catch(() => [])
          : Promise.resolve([]),
        lookupPinMetadataDirect(targetPin, { locality: activeLocality }).catch(() => null)
      ]);

      // Discard stale response if user already searched another PIN Code or cleared
      if (seq !== activePinLookupSeq || nb.activePin !== targetPin) return;

      upsertListingsIntoState(pinDocs);
      nb.apiResult = metaRes || {
        ok: true,
        discoveryMode: "FIRESTORE_PIN_DIRECTORY",
        pinCode: targetPin,
        locality: activeLocality,
        postal: null,
        postalFound: false,
        postalNotFound: false,
        centerCoords: null,
        liveListings: [],
        overpassStatus: "DISABLED"
      };
    } finally {
      if (seq === activePinLookupSeq) {
        nb.loading = false;
        renderActiveView();
      }
    }
  };

  const captureSubmitFormDraft = () => {
    const nb = ensureNb();
    const prev = nb.editingShopDraft && typeof nb.editingShopDraft === "object" ? nb.editingShopDraft : {};
    const readVal = (id, fallback = "") => {
      const el = document.getElementById(id);
      return el ? el.value : fallback;
    };
    nb.editingShopDraft = {
      name: readVal("wfNbName", prev.name || ""),
      nameBn: readVal("wfNbNameBn", prev.nameBn || ""),
      category: readVal("wfNbCategory", prev.category || ""),
      ownerName: readVal("wfNbOwnerName", prev.ownerName || ""),
      phone: readVal("wfNbPhone", prev.phone || ""),
      pinCode: readVal("wfNbPin", prev.pinCode || ""),
      address: readVal("wfNbAddress", prev.address || ""),
      area: readVal("wfNbArea", prev.area || ""),
      locality: readVal("wfNbArea", prev.locality || ""),
      district: readVal("wfNbDistrict", prev.district || ""),
      state: readVal("wfNbState", prev.state || ""),
      lat: readVal("wfNbLat", prev.lat ?? ""),
      lng: readVal("wfNbLng", prev.lng ?? ""),
      notes: readVal("wfNbNotes", prev.notes || "")
    };
  };

  // CLICK-ON-MAP LOCATION PICKER CUSTOM EVENT (dispatched by women-nearby-map.js)
  document.addEventListener("gjv-nearby-map-pick", async (ev) => {
    const detail = ev?.detail || {};
    if (!isValidIndiaCoordinate(detail.lat, detail.lng)) return;
    const nb = ensureNb();
    if (nb.pickingLocationForForm) {
      nb.editingShopDraft = {
        ...(nb.editingShopDraft || {}),
        lat: Number(detail.lat).toFixed(6),
        lng: Number(detail.lng).toFixed(6)
      };
      nb.pickingLocationForForm = false;
      nb.showSubmitForm = true;
      renderActiveView();
      document.querySelector('[data-wf-shop-submit-section="1"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast(`Shop location captured (${Number(detail.lat).toFixed(5)}, ${Number(detail.lng).toFixed(5)}). Click Save/Update to store in Firestore.`);
      return;
    }
    nb.selectedCoords = {
      lat: Number(detail.lat),
      lng: Number(detail.lng),
      label: `Map Point (${Number(detail.lat).toFixed(4)}, ${Number(detail.lng).toFixed(4)})`,
      basis: "SELECTED_LOCATION"
    };
    renderActiveView();
    showToast(`Map point selected (${Number(detail.lat).toFixed(4)}, ${Number(detail.lng).toFixed(4)}). Distances updated for shops with coordinates.`);
  });

  // CLICK EVENTS
  document.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-farmer-zone-tab], [data-wf-quick-pin], [data-wf-nearby-clear-pin], [data-wf-nearby-view], " +
      "[data-wf-nearby-cat], [data-wf-nearby-radius], [data-wf-select-locality], " +
      "[data-wf-pick-map-location], [data-wf-clear-selected-point], [data-wf-nearby-retry], [data-wf-nearby-refresh], " +
      "[data-wf-focus-map], [data-wf-toggle-nearby-submit], [data-wf-edit-shop], [data-wf-cancel-shop-edit], " +
      "[data-wf-retry-directory], #wfNbUseGpsForShopBtn, #wfNbPickMapForShopBtn, " +
      "#wfNearbyUseGpsBtn, [data-wf-shg-quick-pin], [data-wf-toggle-shg-submit], " +
      "[data-wf-shg-view], [data-wf-focus-shg-map], [data-wf-shg-clear-filters], " +
      "[data-wf-shg-refresh], [data-wf-retry-shg-directory], " +
      "[data-open-wcms-section], #adminRunOsmSyncBtn, [data-wcms-verify-nearby], " +
      "[data-wcms-archive-nearby], [data-wcms-merge-primary], [data-wcms-edit-nearby], " +
      "[data-wcms-del-nearby], #awnCancelEdit, [data-wcms-verify-shg], " +
      "[data-wcms-edit-shg], [data-wcms-del-shg], #awsCancelEdit"
    );
    if (!target) return;
    const nb = ensureNb();

    // Main Farmer Zone sub-tab toggle (Overview vs shared Nearby Services)
    if (target.dataset.farmerZoneTab) {
      state.farmerZoneTab = target.dataset.farmerZoneTab === "nearby" ? "nearby" : "overview";
      if (state.route !== "farmer-zone") {
        state.route = "farmer-zone";
        state.lastZone = "farmer-zone";
      }
      renderActiveView();
      if (state.farmerZoneTab === "nearby") {
        document.querySelector('[data-wf-section="nearby-services"]')?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    // Support direct Admin CMS section jump (e.g., nearby-admin / shg-admin)
    if (target.dataset.openWcmsSection) {
      if (state.womenCms) state.womenCms.section = target.dataset.openWcmsSection;
    }

    // 1. Clear / Reset PIN Code search
    if (target.dataset.wfNearbyClearPin) {
      activePinLookupSeq += 1;
      activeGpsLookupSeq += 1;
      nb.pinInput = "";
      nb.activePin = "";
      nb.selectedLocality = "";
      nb.selectedCoords = null;
      nb.districtFilter = "ALL";
      nb.pinError = "";
      nb.apiResult = null;
      nb.selectedMapId = "";
      nb.loading = false;
      nb.gpsLoading = false;
      renderActiveView();
      return;
    }

    // 1b. Village / Post Office locality chip selector (refines map center within active PIN)
    if (target.dataset.wfSelectLocality) {
      const chosen = String(target.dataset.wfSelectLocality || "").trim();
      nb.selectedLocality = nb.selectedLocality === chosen ? "" : chosen;
      nb.selectedCoords = null;
      if (nb.activePin) {
        await runPinCodeSearch({ pin: nb.activePin, locality: nb.selectedLocality });
      } else {
        renderActiveView();
      }
      return;
    }

    // 1c. Pick location on interactive Leaflet map
    if (target.dataset.wfPickMapLocation) {
      nb.viewMode = "MAP";
      renderActiveView();
      document.querySelector('[data-wf-nearby-map="1"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("Click anywhere on the OpenStreetMap map to measure distances from that point.");
      return;
    }

    if (target.dataset.wfClearSelectedPoint) {
      nb.selectedCoords = null;
      renderActiveView();
      return;
    }

    // 1d. Manual Refresh (re-syncs Firestore directory & exact PIN Code results)
    if (target.dataset.wfNearbyRefresh) {
      firebaseService.refreshNearbyServiceListings({ isAdmin: Boolean(state.isAdmin) });
      if (nb.activePin) {
        await runPinCodeSearch({ pin: nb.activePin, locality: nb.selectedLocality });
      } else {
        showToast("Refreshing Nearby Services directory from Firestore...");
        renderActiveView();
      }
      return;
    }

    // 2. List / Map View toggle & Focus marker on Map (Nearby Services & SHG Search)
    if (target.dataset.wfNearbyView) {
      nb.viewMode = target.dataset.wfNearbyView === "MAP" ? "MAP" : "LIST";
      renderActiveView();
      return;
    }
    if (target.dataset.wfFocusMap) {
      nb.selectedMapId = target.dataset.wfFocusMap;
      nb.viewMode = "MAP";
      renderActiveView();
      document.querySelector('[data-wf-nearby-map="1"]')?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (target.dataset.wfShgView) {
      nb.shgViewMode = target.dataset.wfShgView === "MAP" ? "MAP" : "LIST";
      renderActiveView();
      return;
    }
    if (target.dataset.wfFocusShgMap) {
      nb.selectedShgMapId = target.dataset.wfFocusShgMap;
      nb.shgViewMode = "MAP";
      renderActiveView();
      document.querySelector('[data-wf-shg-map="1"]')?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // 3. Category filter (Exact 6 shop categories)
    if (target.dataset.wfNearbyCat) {
      nb.category = target.dataset.wfNearbyCat;
      renderActiveView();
      return;
    }

    // 4. My Location button — requests GPS ONLY when clicked, reverse-geocodes via Nominatim,
    //    NEVER guesses a PIN Code from city-level data, and prompts manual entry if unavailable.
    if (target.id === "wfNearbyUseGpsBtn") {
      const bn = (state.womenFarmer?.lang || (state.lang === "bn" ? "BN" : "EN")) === "BN";
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        nb.gpsLoading = false;
        nb.gpsCoords = null;
        nb.gpsResolvedInfo = null;
        nb.gpsStatus = bn
          ? "এই ডিভাইস বা ব্রাউজারে GPS উপলব্ধ নয়। অনুগ্রহ করে আপনার ৬ সংখ্যার পিন কোড নিজে লিখুন।"
          : "GPS location is unavailable on this browser/device. Please enter your 6-digit PIN Code manually.";
        renderActiveView();
        return;
      }

      const gpsSeq = ++activeGpsLookupSeq;
      nb.gpsLoading = true;
      nb.pinError = "";
      nb.gpsResolvedInfo = null;
      nb.gpsStatus = bn
        ? "আপনার GPS অবস্থান এবং পিন কোড শনাক্ত করা হচ্ছে..."
        : "Detecting your GPS location and resolving exact PIN Code...";
      renderActiveView();

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (gpsSeq !== activeGpsLookupSeq) return;
          const lat = Number(pos.coords.latitude);
          const lng = Number(pos.coords.longitude);
          if (!isValidIndiaCoordinate(lat, lng)) {
            nb.gpsLoading = false;
            nb.gpsCoords = null;
            nb.gpsStatus = bn
              ? "GPS স্থানাঙ্ক ভারতের বাইরে শনাক্ত হয়েছে। অনুগ্রহ করে ৬ সংখ্যার পিন কোড নিজে লিখুন।"
              : "Detected GPS coordinates are outside India. Please enter your 6-digit PIN Code manually.";
            renderActiveView();
            return;
          }

          nb.gpsCoords = { lat, lng, accuracy: Number(pos.coords.accuracy) || null };
          const rev = await reverseGeocodeCoordinatesDirect(lat, lng);
          if (gpsSeq !== activeGpsLookupSeq) return;

          nb.gpsLoading = false;
          nb.gpsResolvedInfo = { ...rev, lat, lng };
          const placeParts = [rev.locality, rev.district, rev.state].filter(Boolean).join(", ");

          if (rev.ok && rev.pinResolved && rev.pinCode) {
            nb.gpsStatus = bn
              ? `📍 অবস্থান শনাক্ত: ${placeParts ? `${placeParts} • ` : ""}পিন কোড ${rev.pinCode} (${lat.toFixed(4)}, ${lng.toFixed(4)})`
              : `📍 Location detected: ${placeParts ? `${placeParts} • ` : ""}PIN Code ${rev.pinCode} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
            await runPinCodeSearch({ pin: rev.pinCode, locality: rev.locality || "" });
          } else {
            nb.gpsStatus = bn
              ? `📍 অবস্থান শনাক্ত হয়েছে${placeParts ? ` (${placeParts})` : ""} (${lat.toFixed(4)}, ${lng.toFixed(4)}), তবে সঠিক ৬ সংখ্যার পিন কোড স্বয়ংক্রিয়ভাবে নির্ধারণ করা যায়নি। অনুগ্রহ করে উপরের ঘরে আপনার ৬ সংখ্যার পিন কোড লিখুন।`
              : `📍 Location detected${placeParts ? ` (${placeParts})` : ""} (${lat.toFixed(4)}, ${lng.toFixed(4)}), but an exact 6-digit PIN Code could not be determined automatically. Please enter your 6-digit PIN Code manually above.`;
            renderActiveView();
          }
        },
        (err) => {
          if (gpsSeq !== activeGpsLookupSeq) return;
          nb.gpsLoading = false;
          nb.gpsCoords = null;
          nb.gpsResolvedInfo = null;
          const denied = err?.code === 1;
          nb.gpsStatus = denied
            ? (bn
                ? "অবস্থানের অনুমতি প্রত্যাখ্যান করা হয়েছে। কোনো সমস্যা নেই — আপনি সরাসরি আপনার ৬ সংখ্যার পিন কোড লিখে দোকান খুঁজতে পারবেন।"
                : "Location permission was denied. No problem — you can enter your 6-digit PIN Code manually to search shops.")
            : (bn
                ? "বর্তমান GPS অবস্থান শনাক্ত করা যায়নি। অনুগ্রহ করে আপনার ৬ সংখ্যার পিন কোড লিখে অনুসন্ধান করুন।"
                : "Could not detect current GPS location. Please enter your 6-digit PIN Code manually to search shops.");
          renderActiveView();
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
      return;
    }

    // 5. Toggle contributor forms & shop edit / location picker helpers
    if (target.dataset.wfToggleNearbySubmit) {
      nb.showSubmitForm = !nb.showSubmitForm;
      if (!nb.showSubmitForm) {
        nb.editingShopId = "";
        nb.editingShopDraft = null;
        nb.pickingLocationForForm = false;
      }
      renderActiveView();
      if (nb.showSubmitForm) {
        document.querySelector('[data-wf-shop-submit-section="1"]')?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    if (target.dataset.wfRetryDirectory) {
      firebaseService.refreshNearbyServiceListings({ isAdmin: Boolean(state.isAdmin) });
      showToast("Refreshing Nearby Services directory from Firestore...");
      return;
    }
    if (target.dataset.wfEditShop) {
      if (state.authInitializing) {
        showToast("Checking your sign-in session. Please wait a moment...", false);
        return;
      }
      if (!state.user) {
        openAuthModal();
        return;
      }
      const shopId = target.dataset.wfEditShop;
      const rawItem = (state.nearbyServiceListings || []).find((x) => x.id === shopId);
      if (!rawItem) {
        showToast("Unable to find this shop record in the directory.", true);
        return;
      }
      const item = resolveEffectiveShop(rawItem);
      nb.editingShopId = item.id;
      nb.editingShopDraft = {
        name: item.name || "",
        nameBn: item.nameBn || "",
        category: item.category || (Array.isArray(item.categories) && item.categories[0]) || "MEDICAL_PHARMACY",
        ownerName: item.ownerName || "",
        phone: item.phone || "",
        pinCode: item.pinCode || "",
        address: item.address || "",
        area: item.area || item.locality || "",
        locality: item.locality || item.area || "",
        district: item.district || "",
        state: item.state || "",
        lat: isValidIndiaCoordinate(item.lat, item.lng) ? Number(item.lat).toFixed(6) : "",
        lng: isValidIndiaCoordinate(item.lat, item.lng) ? Number(item.lng).toFixed(6) : "",
        notes: item.notes || ""
      };
      nb.pickingLocationForForm = false;
      nb.showSubmitForm = true;
      renderActiveView();
      document.querySelector('[data-wf-shop-submit-section="1"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (target.dataset.wfCancelShopEdit) {
      nb.editingShopId = "";
      nb.editingShopDraft = null;
      nb.pickingLocationForForm = false;
      nb.showSubmitForm = false;
      renderActiveView();
      return;
    }
    if (target.id === "wfNbUseGpsForShopBtn") {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        showToast("GPS is unavailable on this browser/device. Enter coordinates manually or pick on the map.", true);
        return;
      }
      captureSubmitFormDraft();
      showToast("Reading current GPS coordinates...");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude);
          const lng = Number(pos.coords.longitude);
          if (!isValidIndiaCoordinate(lat, lng)) {
            showToast("GPS coordinates are outside India bounds. Please pick on the map or enter manually.", true);
            return;
          }
          const latStr = lat.toFixed(6);
          const lngStr = lng.toFixed(6);
          nb.editingShopDraft = { ...(nb.editingShopDraft || {}), lat: latStr, lng: lngStr };
          const latEl = document.getElementById("wfNbLat");
          const lngEl = document.getElementById("wfNbLng");
          if (latEl) latEl.value = latStr;
          if (lngEl) lngEl.value = lngStr;
          showToast(`Current GPS location captured (${lat.toFixed(5)}, ${lng.toFixed(5)}).`);
        },
        () => {
          showToast("GPS permission denied or unavailable. You can still submit without GPS or pick on the map.", true);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
      );
      return;
    }
    if (target.id === "wfNbPickMapForShopBtn") {
      captureSubmitFormDraft();
      nb.pickingLocationForForm = true;
      nb.viewMode = "MAP";
      renderActiveView();
      document.querySelector('[data-wf-nearby-map="1"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("Click anywhere on the map to set the shop's exact coordinates.");
      return;
    }
    if (target.dataset.wfToggleShgSubmit) {
      nb.showShgSubmitForm = !nb.showShgSubmitForm;
      renderActiveView();
      return;
    }
    if (target.dataset.wfShgQuickPin) {
      nb.shgPin = target.dataset.wfShgQuickPin;
      renderActiveView();
      return;
    }
    if (target.dataset.wfShgClearFilters) {
      nb.shgState = "ALL";
      nb.shgDistrict = "ALL";
      nb.shgBlock = "";
      nb.shgVillage = "";
      nb.shgPin = "";
      nb.shgSearch = "";
      nb.selectedShgMapId = "";
      renderActiveView();
      return;
    }
    if (target.dataset.wfShgRefresh || target.dataset.wfRetryShgDirectory) {
      firebaseService.refreshShgDirectoryListings({ isAdmin: Boolean(state.isAdmin) });
      showToast("Refreshing SHG directory from Firestore...");
      renderActiveView();
      return;
    }

    // 6. Admin Manual OpenStreetMap Synchronization
    if (target.id === "adminRunOsmSyncBtn") {
      if (!state.user || !state.isAdmin) {
        showToast("Admin permissions required to run synchronization.", true);
        return;
      }
      const rawPin = document.getElementById("adminSyncPinInput")?.value || nb.adminSyncPin || "";
      const radiusVal = normalizeRadiusKm(document.getElementById("adminSyncRadiusSelect")?.value || nb.adminSyncRadiusKm || 10);
      const pinCheck = validatePinCode(rawPin);
      if (!pinCheck.valid) {
        showToast("Enter a valid 6-digit Indian PIN Code for synchronization.", true);
        return;
      }
      nb.adminSyncPin = pinCheck.pin;
      nb.adminSyncRadiusKm = radiusVal;
      nb.adminSyncLoading = true;
      nb.adminSyncMessage = `Querying OpenStreetMap Overpass for PIN ${pinCheck.pin} (${radiusVal} km radius)...`;
      renderActiveView();

      try {
        const data = await discoverNearbyShopsDirect({
          pin: pinCheck.pin,
          radiusKm: radiusVal,
          fresh: true
        });
        if (!data?.ok) {
          throw new Error(data?.error || "Direct OpenStreetMap discovery returned an error.");
        }
        if (data.overpassStatus === "UNAVAILABLE" || data.overpassStatus === "SKIPPED") {
          throw new Error(data.liveSourceError || "Overpass API temporarily unavailable. Please retry shortly.");
        }

        const areaLabel = data.postal?.district
          ? `PIN ${pinCheck.pin} — ${data.postal.district}, ${data.postal.state || "West Bengal"}`
          : `PIN ${pinCheck.pin}`;
        const summary = await firebaseService.syncOsmDiscoveredListings(
          state.user.uid,
          state.userProfile?.displayName || "Admin",
          state.nearbyServiceListings || [],
          data.liveListings || [],
          {
            areaLabel,
            radiusKm: radiusVal,
            scopeCenter: data.centerCoords || null,
            previousMeta: state.nearbySyncMeta || null
          }
        );

        nb.adminSyncMessage = `Sync complete for ${areaLabel} (${radiusVal} km): ${summary.discoveredCount} mapped shops found • +${summary.newCount} new (Unpublished) • ${summary.updatedCount} source updated (Admin edits protected) • ${summary.duplicateCount} duplicates skipped • ${summary.flaggedMissingCount} flagged missing.`;
        showToast(`OSM Sync complete: +${summary.newCount} new, ${summary.updatedCount} updated.`);
      } catch (err) {
        const errMsg = err?.message || "Unable to complete OSM sync.";
        nb.adminSyncMessage = `Sync failed: ${errMsg}`;
        showToast(errMsg, true);
        // Log failed sync run to Firestore WITHOUT overwriting lastSuccessfulSyncAt
        try {
          await firebaseService.recordFailedNearbySyncRun(
            state.user.uid,
            state.userProfile?.displayName || "Admin",
            {
              areaLabel: `PIN ${pinCheck.pin}`,
              radiusKm: radiusVal,
              errorMessage: errMsg,
              previousMeta: state.nearbySyncMeta || null
            }
          );
        } catch (_) {}
      } finally {
        nb.adminSyncLoading = false;
        renderActiveView();
      }
      return;
    }

    // 7. Admin Nearby Services Verification / Archive / Merge / Edit / Delete
    if (target.id === "awnCancelEdit") {
      document.getElementById("adminNearbyForm")?.reset();
      const el = document.getElementById("awnEditId");
      if (el) el.value = "";
      target.classList.add("hidden");
      return;
    }
    if (target.dataset.wcmsVerifyNearby) {
      if (!state.isAdmin) { showToast("Admin permissions required.", true); return; }
      const id = target.dataset.wcmsVerifyNearby;
      const item = (state.nearbyServiceListings || []).find((x) => x.id === id);
      const status = target.dataset.status || "ADMIN_VERIFIED";
      const pub = target.dataset.pub === "1";
      try {
        await firebaseService.verifyNearbyServiceListing(state.user.uid, id, {
          verificationStatus: status,
          published: pub,
          actorName: state.userProfile?.displayName || "Admin",
          entityName: item?.name || id,
          pinCode: item?.pinCode || ""
        });
        showToast(
          status === "ADMIN_VERIFIED"
            ? (pub ? "Listing marked Admin Verified & Published!" : "Listing unpublished.")
            : (pub ? `Listing published (${status}).` : `Listing updated (${status}, Unpublished).`)
        );
      } catch (err) {
        showToast(err.message || "Unable to update listing status.", true);
      }
      return;
    }
    if (target.dataset.wcmsArchiveNearby) {
      if (!state.isAdmin) { showToast("Admin permissions required.", true); return; }
      const id = target.dataset.wcmsArchiveNearby;
      const nextArchive = target.dataset.nextArchive === "1";
      const item = (state.nearbyServiceListings || []).find((x) => x.id === id);
      const promptMsg = nextArchive
        ? `Archive "${item?.name || id}"? It will be hidden from public search without deleting history.`
        : `Restore "${item?.name || id}" from archive as Unpublished?`;
      if (!window.confirm(promptMsg)) return;
      try {
        await firebaseService.archiveNearbyServiceListing(state.user.uid, id, {
          archived: nextArchive,
          actorName: state.userProfile?.displayName || "Admin",
          entityName: item?.name || id,
          pinCode: item?.pinCode || ""
        });
        showToast(nextArchive ? "Listing archived." : "Listing restored as Unpublished.");
      } catch (err) {
        showToast(err.message || "Unable to update archive status.", true);
      }
      return;
    }
    if (target.dataset.wcmsMergePrimary) {
      if (!state.isAdmin) { showToast("Admin permissions required.", true); return; }
      const primaryId = target.dataset.wcmsMergePrimary;
      const dupId = target.dataset.wcmsMergeDup;
      const primaryDoc = (state.nearbyServiceListings || []).find((x) => x.id === primaryId);
      const duplicateDoc = (state.nearbyServiceListings || []).find((x) => x.id === dupId);
      if (!primaryDoc || !duplicateDoc) {
        showToast("Unable to locate both listings to merge.", true);
        return;
      }
      if (!window.confirm(`Merge "${duplicateDoc.name}" into "${primaryDoc.name}"? Missing details & categories will be combined into the primary record and the duplicate will be archived.`)) {
        return;
      }
      try {
        await firebaseService.mergeNearbyDuplicateListings(state.user.uid, primaryDoc, duplicateDoc, {
          actorName: state.userProfile?.displayName || "Admin"
        });
        showToast("Duplicate merged cleanly & archived!");
      } catch (err) {
        showToast(err.message || "Unable to merge duplicates.", true);
      }
      return;
    }
    if (target.dataset.wcmsEditNearby) {
      const rawItem = (state.nearbyServiceListings || []).find((x) => x.id === target.dataset.wcmsEditNearby);
      if (!rawItem) return;
      const item = resolveEffectiveShop(rawItem);
      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
      setV("awnEditId", item.id);
      setV("awnName", item.name);
      setV("awnNameBn", item.nameBn);
      setV("awnPin", item.pinCode);
      setV("awnAddress", item.address);
      setV("awnArea", item.area);
      setV("awnDistrict", item.district);
      setV("awnPhone", item.phone);
      setV("awnWebsite", item.website);
      setV("awnOpeningHours", item.openingHours);
      setV("awnLat", item.lat ?? "");
      setV("awnLng", item.lng ?? "");
      setV("awnNotes", item.notes);
      setV("awnVerificationStatus", item.verificationStatus || "ADMIN_VERIFIED");

      const selectedCats = new Set(Array.isArray(item.categories) && item.categories.length ? item.categories : [item.category]);
      document.querySelectorAll('input[name="awnCategories"]').forEach((cb) => {
        cb.checked = selectedCats.has(cb.value);
      });

      const pubEl = document.getElementById("awnPublished");
      if (pubEl) pubEl.checked = item.published === true;
      document.getElementById("awnCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminNearbyForm")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    if (target.dataset.wcmsDelNearby) {
      if (!state.isAdmin) return;
      if (!window.confirm("Delete this Nearby Service listing permanently? Consider archiving instead if this is an OSM-synced record.")) return;
      const id = target.dataset.wcmsDelNearby;
      const item = (state.nearbyServiceListings || []).find((x) => x.id === id);
      try {
        await firebaseService.deleteNearbyServiceListing(id, {
          adminUid: state.user.uid,
          actorName: state.userProfile?.displayName || "Admin",
          entityName: item?.name || id,
          pinCode: item?.pinCode || ""
        });
        showToast("Listing deleted.");
      } catch (err) {
        showToast(err.message || "Unable to delete listing.", true);
      }
      return;
    }

    // 8. Admin SHG Directory Verification / Edit / Delete (with Audit Trail)
    if (target.id === "awsCancelEdit") {
      document.getElementById("adminShgForm")?.reset();
      const el = document.getElementById("awsEditId");
      if (el) el.value = "";
      target.classList.add("hidden");
      return;
    }
    if (target.dataset.wcmsVerifyShg) {
      if (!state.isAdmin) { showToast("Admin permissions required.", true); return; }
      const id = target.dataset.wcmsVerifyShg;
      const shg = (state.shgDirectoryListings || []).find((x) => x.id === id);
      const status = target.dataset.status || "ADMIN_VERIFIED";
      const pub = target.dataset.pub === "1";
      try {
        await firebaseService.verifyShgDirectoryListing(state.user.uid, id, {
          verificationStatus: status,
          published: pub,
          actorName: state.userProfile?.displayName || "Admin",
          entityName: shg?.shgName || id,
          pinCode: shg?.pinCode || ""
        });
        if (shg) {
          upsertShgIntoState({
            ...shg,
            verificationStatus: status,
            approvalStatus: status === "ADMIN_VERIFIED" ? "APPROVED" : (status === "REJECTED" ? "REJECTED" : "PENDING"),
            published: status === "ADMIN_VERIFIED" && pub,
            verifiedBy: status === "ADMIN_VERIFIED" ? state.user.uid : "",
            lastVerifiedDate: status === "ADMIN_VERIFIED" ? new Date().toISOString().slice(0, 10) : "",
            updatedAtMs: Date.now()
          });
          renderActiveView();
        }
        showToast(status === "ADMIN_VERIFIED" ? (pub ? "SHG approved & published!" : "SHG unpublished.") : `SHG marked ${status}.`);
      } catch (err) {
        showToast(err.message || "Unable to update SHG status.", true);
      }
      return;
    }
    if (target.dataset.wcmsEditShg) {
      const shg = (state.shgDirectoryListings || []).find((x) => x.id === target.dataset.wcmsEditShg);
      if (!shg) return;
      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
      setV("awsEditId", shg.id);
      setV("awsName", shg.shgName);
      setV("awsNameBn", shg.shgNameBn);
      setV("awsVillage", shg.village || shg.area);
      setV("awsGramPanchayat", shg.gramPanchayat || "");
      setV("awsBlock", shg.block || "");
      setV("awsDistrict", shg.district);
      setV("awsState", shg.state || "West Bengal");
      setV("awsAddress", shg.address);
      setV("awsPin", shg.pinCode);
      setV("awsLat", shg.lat ?? "");
      setV("awsLng", shg.lng ?? "");
      setV("awsContactName", shg.contactName);
      setV("awsContactPhone", shg.contactPhone);
      setV("awsActivities", (shg.activities || []).join(", "));
      setV("awsServices", [...(shg.products || []), ...(shg.services || [])].join(", "));
      setV("awsEnterprise", shg.entrepreneurshipInfo);
      setV("awsGovtSupport", shg.govtSupport);
      const pubEl = document.getElementById("awsPublished");
      if (pubEl) pubEl.checked = shg.published !== false;
      document.getElementById("awsCancelEdit")?.classList.remove("hidden");
      document.getElementById("adminShgForm")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    if (target.dataset.wcmsDelShg) {
      if (!state.isAdmin) return;
      if (!window.confirm("Delete this SHG listing permanently?")) return;
      const id = target.dataset.wcmsDelShg;
      const shg = (state.shgDirectoryListings || []).find((x) => x.id === id);
      try {
        await firebaseService.deleteShgDirectoryListing(id, {
          adminUid: state.user.uid,
          actorName: state.userProfile?.displayName || "Admin",
          entityName: shg?.shgName || id,
          pinCode: shg?.pinCode || ""
        });
        showToast("SHG listing deleted.");
      } catch (err) {
        showToast(err.message || "Unable to delete SHG listing.", true);
      }
    }
  });

  // INPUT & CHANGE EVENTS
  document.addEventListener("input", (e) => {
    const nb = ensureNb();
    if (e.target.id === "wfNearbyPinInput") {
      nb.pinInput = e.target.value;
      return;
    }
    if (e.target.id === "wfNearbySearch") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.search = e.target.value;
      renderSearchPreservingFocus("wfNearbySearch", s, en);
      return;
    }
    if (e.target.id === "adminSyncPinInput") {
      nb.adminSyncPin = e.target.value;
      return;
    }
    if (e.target.id === "adminNbFilterDistrict") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.adminFilters.district = e.target.value;
      renderSearchPreservingFocus("adminNbFilterDistrict", s, en);
      return;
    }
    if (e.target.id === "adminNbFilterPin") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.adminFilters.pinCode = e.target.value;
      renderSearchPreservingFocus("adminNbFilterPin", s, en);
      return;
    }
    if (e.target.id === "wfShgPinInput") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.shgPin = e.target.value;
      renderSearchPreservingFocus("wfShgPinInput", s, en);
      return;
    }
    if (e.target.id === "wfShgBlockInput") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.shgBlock = e.target.value;
      renderSearchPreservingFocus("wfShgBlockInput", s, en);
      return;
    }
    if (e.target.id === "wfShgVillageInput") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.shgVillage = e.target.value;
      renderSearchPreservingFocus("wfShgVillageInput", s, en);
      return;
    }
    if (e.target.id === "wfShgSearchInput") {
      const s = e.target.selectionStart, en = e.target.selectionEnd;
      nb.shgSearch = e.target.value;
      renderSearchPreservingFocus("wfShgSearchInput", s, en);
    }
  });

  document.addEventListener("change", (e) => {
    const nb = ensureNb();
    if (e.target.id === "wfNearbyDistrictFilter") {
      nb.districtFilter = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "wfShgState") {
      nb.shgState = e.target.value || "ALL";
      nb.shgDistrict = "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "wfShgDistrict") {
      nb.shgDistrict = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "adminSyncRadiusSelect") {
      nb.adminSyncRadiusKm = normalizeRadiusKm(e.target.value);
      return;
    }
    if (e.target.id === "adminNbFilterCat") {
      nb.adminFilters.category = e.target.value || "ALL";
      renderActiveView();
      return;
    }
    if (e.target.id === "adminNbFilterStatus") {
      nb.adminFilters.status = e.target.value || "ALL";
      renderActiveView();
    }
  });

  // FORM SUBMISSIONS
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form) return;
    const nb = ensureNb();

    if (form.id === "wfNearbyPinForm") {
      e.preventDefault();
      const raw = document.getElementById("wfNearbyPinInput")?.value || "";
      await runPinCodeSearch({ pin: raw, locality: "" });
      return;
    }

    // Authenticated Community Nearby Shop Create / Update (Direct Firestore Publish)
    if (form.id === "wfNearbySubmitForm") {
      e.preventDefault();
      if (state.authInitializing) {
        showToast("Checking your sign-in session. Please wait a moment and try again.", false);
        return;
      }
      if (!state.user) { openAuthModal(); return; }

      const rawPinInput = normalizePinCode(document.getElementById("wfNbPin")?.value || "");
      const pinValidation = validatePinCode(rawPinInput);
      if (!pinValidation.valid) {
        showToast(pinValidation.errorEn || "Please enter a valid 6-digit Indian PIN Code before saving.", true);
        document.getElementById("wfNbPin")?.focus();
        return;
      }

      const stateVal = String(document.getElementById("wfNbState")?.value || "").trim();
      if (stateVal.length < 2) {
        showToast("Please enter the State name (e.g., West Bengal) before saving.", true);
        document.getElementById("wfNbState")?.focus();
        return;
      }

      const rawLat = String(document.getElementById("wfNbLat")?.value ?? "").trim();
      const rawLng = String(document.getElementById("wfNbLng")?.value ?? "").trim();
      if ((rawLat && !rawLng) || (!rawLat && rawLng)) {
        showToast("Please enter both Latitude and Longitude, or leave both blank.", true);
        return;
      }
      if (rawLat && rawLng && !isValidIndiaCoordinate(rawLat, rawLng)) {
        showToast("Please enter valid India coordinates (Latitude 6–38, Longitude 67–98) or pick on the map.", true);
        return;
      }

      await withBusySubmit(form, async () => {
        try {
          const catVal = document.getElementById("wfNbCategory")?.value;
          const nameVal = document.getElementById("wfNbName")?.value || "";
          const pinVal = pinValidation.pin;
          const areaVal = document.getElementById("wfNbArea")?.value || "";
          const rawEditId = document.getElementById("wfNbEditId")?.value?.trim() || nb.editingShopId || "";

          let editId = rawEditId;
          let existingDoc = editId
            ? (state.nearbyServiceListings || []).find((x) => x.id === editId) || null
            : null;

          if (!editId) {
            const matched = findMatchingExistingShop(state.nearbyServiceListings || [], {
              name: nameVal,
              pinCode: pinVal,
              category: catVal
            });
            if (matched && matched.id && (state.isAdmin || !(matched.adminOverrides && Object.keys(matched.adminOverrides).length > 0))) {
              editId = matched.id;
              existingDoc = matched;
            }
          } else if (!state.isAdmin && existingDoc?.adminOverrides && Object.keys(existingDoc.adminOverrides).length > 0) {
            showToast("This shop is Admin-protected. Only an Admin can edit Admin-locked fields.", true);
            return;
          }

          const res = await firebaseService.saveNearbyServiceListing(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Contributor",
            {
              name: nameVal,
              nameBn: document.getElementById("wfNbNameBn")?.value,
              ownerName: document.getElementById("wfNbOwnerName")?.value,
              category: catVal,
              categories: catVal ? [catVal] : [],
              pinCode: pinVal,
              address: document.getElementById("wfNbAddress")?.value,
              area: areaVal,
              locality: areaVal,
              district: document.getElementById("wfNbDistrict")?.value,
              state: stateVal,
              phone: document.getElementById("wfNbPhone")?.value,
              lat: rawLat ? Number(rawLat) : null,
              lng: rawLng ? Number(rawLng) : null,
              notes: document.getElementById("wfNbNotes")?.value
            },
            { isAdmin: Boolean(state.isAdmin), editId, existingDoc }
          );

          // Immediately upsert confirmed Firestore record into local state so it appears right away under its exact PIN Code
          if (res?.savedRecord && res.savedRecord.id) {
            upsertListingsIntoState([res.savedRecord]);
          }

          form.reset();
          nb.editingShopId = "";
          nb.editingShopDraft = null;
          nb.pickingLocationForForm = false;
          nb.showSubmitForm = false;

          const viewingDifferentPin = Boolean(nb.activePin && nb.activePin !== pinVal);
          showToast(
            res?.action === "UPDATED"
              ? `Shop details & location updated for PIN ${pinVal}!`
              : viewingDifferentPin
                ? `Shop saved under PIN ${pinVal}! Search PIN ${pinVal} to view it.`
                : `Shop saved and published under PIN ${pinVal}!`
          );
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to save shop listing to Firestore.", true);
        }
      });
      return;
    }

    // Community SHG Submission (Strictly Private PENDING_REVIEW until Admin approves)
    if (form.id === "wfShgSubmitForm") {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      await withBusySubmit(form, async () => {
        try {
          const shgNameVal = document.getElementById("wfShgName")?.value || "";
          const pinVal = normalizePinCode(document.getElementById("wfShgPin")?.value || "");
          const blockVal = document.getElementById("wfShgBlock")?.value || "";
          const villageVal = document.getElementById("wfShgVillage")?.value || "";
          const stateVal = document.getElementById("wfShgStateInput")?.value?.trim() || "West Bengal";

          // Prevent duplicate SHG submissions matching an existing verified or pending record
          const existingAll = [
            ...(state.shgDirectoryListings || []),
            ...(state.myPendingShgListings || [])
          ];
          const duplicate = findMatchingExistingShg(existingAll, {
            shgName: shgNameVal,
            pinCode: pinVal,
            block: blockVal
          });
          if (duplicate) {
            showToast("An SHG with this name and PIN Code already exists in the directory.", true);
            return;
          }

          const res = await firebaseService.saveShgDirectoryListing(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Contributor",
            {
              shgName: shgNameVal,
              shgNameBn: document.getElementById("wfShgNameBn")?.value,
              area: villageVal || blockVal,
              village: villageVal,
              gramPanchayat: document.getElementById("wfShgGramPanchayat")?.value,
              block: blockVal,
              district: document.getElementById("wfShgFormDistrict")?.value,
              state: stateVal,
              address: document.getElementById("wfShgAddress")?.value,
              pinCode: pinVal,
              contactName: document.getElementById("wfShgContactName")?.value,
              contactPhone: document.getElementById("wfShgContactPhone")?.value,
              activities: document.getElementById("wfShgActivities")?.value,
              services: document.getElementById("wfShgServices")?.value,
              entrepreneurshipInfo: document.getElementById("wfShgEnterprise")?.value,
              govtSupport: document.getElementById("wfShgGovtSupport")?.value
            },
            { isAdmin: false }
          );
          if (res?.savedRecord) upsertShgIntoState(res.savedRecord);
          form.reset();
          nb.showShgSubmitForm = false;
          showToast("SHG submitted! Added to your User-Submitted queue until Officially Verified by an Admin.");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to submit SHG.", true);
        }
      });
      return;
    }

    // Admin Protected Nearby Service Form (Multi-Category + adminOverrides protection)
    if (form.id === "adminNearbyForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) { showToast("Admin access required.", true); return; }
      const checkedCats = Array.from(form.querySelectorAll('input[name="awnCategories"]:checked'))
        .map((el) => el.value)
        .filter(Boolean);
      if (!checkedCats.length) {
        showToast("Please select at least one of the 6 shop categories.", true);
        return;
      }

      await withBusySubmit(form, async () => {
        try {
          const editId = document.getElementById("awnEditId")?.value?.trim() || "";
          const existingDoc = editId
            ? (state.nearbyServiceListings || []).find((x) => x.id === editId) || null
            : null;
          const verifStatus = document.getElementById("awnVerificationStatus")?.value || "ADMIN_VERIFIED";
          await firebaseService.saveNearbyServiceListing(
            state.user.uid,
            state.userProfile?.displayName || "Admin",
            {
              name: document.getElementById("awnName")?.value,
              nameBn: document.getElementById("awnNameBn")?.value,
              category: checkedCats[0],
              categories: checkedCats,
              pinCode: document.getElementById("awnPin")?.value,
              address: document.getElementById("awnAddress")?.value,
              area: document.getElementById("awnArea")?.value,
              district: document.getElementById("awnDistrict")?.value,
              state: "West Bengal",
              phone: document.getElementById("awnPhone")?.value,
              website: document.getElementById("awnWebsite")?.value,
              openingHours: document.getElementById("awnOpeningHours")?.value,
              lat: document.getElementById("awnLat")?.value,
              lng: document.getElementById("awnLng")?.value,
              notes: document.getElementById("awnNotes")?.value,
              verificationStatus: verifStatus,
              published: Boolean(document.getElementById("awnPublished")?.checked)
            },
            { isAdmin: true, editId, existingDoc }
          );
          form.reset();
          const el = document.getElementById("awnEditId");
          if (el) el.value = "";
          document.getElementById("awnCancelEdit")?.classList.add("hidden");
          showToast(editId ? "Protected Admin shop record updated!" : "Protected Admin shop record saved!");
        } catch (err) {
          showToast(err.message || "Unable to save shop record.", true);
        }
      });
      return;
    }

    // Admin Verified SHG Form
    if (form.id === "adminShgForm") {
      e.preventDefault();
      if (!state.user || !state.isAdmin) { showToast("Admin access required.", true); return; }
      await withBusySubmit(form, async () => {
        try {
          let editId = document.getElementById("awsEditId")?.value?.trim() || "";
          const shgNameVal = document.getElementById("awsName")?.value || "";
          const pinVal = normalizePinCode(document.getElementById("awsPin")?.value || "");
          const villageVal = document.getElementById("awsVillage")?.value || "";
          const blockVal = document.getElementById("awsBlock")?.value || "";
          const stateVal = document.getElementById("awsState")?.value?.trim() || "West Bengal";

          // If adding a new SHG that already exists (same name + PIN + block), update existing record instead of duplicating
          if (!editId) {
            const matched = findMatchingExistingShg(state.shgDirectoryListings || [], {
              shgName: shgNameVal,
              pinCode: pinVal,
              block: blockVal
            });
            if (matched?.id) editId = matched.id;
          }

          const res = await firebaseService.saveShgDirectoryListing(
            state.user.uid,
            state.userProfile?.displayName || "Admin",
            {
              shgName: shgNameVal,
              shgNameBn: document.getElementById("awsNameBn")?.value,
              area: villageVal || blockVal,
              village: villageVal,
              gramPanchayat: document.getElementById("awsGramPanchayat")?.value,
              block: blockVal,
              district: document.getElementById("awsDistrict")?.value,
              state: stateVal,
              address: document.getElementById("awsAddress")?.value,
              pinCode: pinVal,
              lat: document.getElementById("awsLat")?.value,
              lng: document.getElementById("awsLng")?.value,
              contactName: document.getElementById("awsContactName")?.value,
              contactPhone: document.getElementById("awsContactPhone")?.value,
              activities: document.getElementById("awsActivities")?.value,
              services: document.getElementById("awsServices")?.value,
              entrepreneurshipInfo: document.getElementById("awsEnterprise")?.value,
              govtSupport: document.getElementById("awsGovtSupport")?.value,
              verificationStatus: "ADMIN_VERIFIED",
              published: Boolean(document.getElementById("awsPublished")?.checked)
            },
            { isAdmin: true, editId }
          );
          if (res?.savedRecord) upsertShgIntoState(res.savedRecord);
          form.reset();
          const el = document.getElementById("awsEditId");
          if (el) el.value = "";
          document.getElementById("awsCancelEdit")?.classList.add("hidden");
          showToast(editId ? "Verified SHG record updated & refreshed!" : "Verified SHG saved & published!");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to save SHG.", true);
        }
      });
    }
  });
}
