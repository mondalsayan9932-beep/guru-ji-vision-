// ============================================================================
// GURU JI VISION — WOMEN FARMER AUTOMATIC NEARBY SERVICES & SHG CONTROLLER
// ============================================================================
// Manages:
// 1. 100% Free PIN Code + Village/Locality + Map-Point + Optional GPS Discovery
//    (India Post API + OpenStreetMap Nominatim + Overpass API — zero Google Places).
// 2. Configurable search radius (5 km default, 10 km, 20 km).
// 3. Client area caching & graceful Overpass failure fallback with retry cooldown.
// 4. List View / Leaflet.js OpenStreetMap Map View + Click-to-Pick coordinates.
// 5. SHG Search (separate subsection inside Women Farmer Zone).
// 6. Community submission (strictly private PENDING_REVIEW until Admin approves).
// 7. Admin Manual OSM Sync, Multi-Category Protected Edit (adminOverrides),
//    Verify/Unverify, Publish/Unpublish, Archive/Restore, Duplicate Merge & Delete.
// ============================================================================

import { NEARBY_DISCOVERY_PROXY_URL } from "./config.js";
import { firebaseService } from "./firebase-service.js";
import { isValidIndiaCoordinate, validatePinCode } from "./women-nearby-data.js";
import {
  buildAreaCacheKey,
  getCachedAreaLookup,
  getRetryCooldownRemainingMs,
  getStaleCachedAreaLookup,
  normalizeRadiusKm,
  recordLookupFailure,
  resolveEffectiveShop,
  setCachedAreaLookup
} from "./women-nearby-sync.js";

export const CLOUDFLARE_NEARBY_DISCOVER_ROUTE = "/api/nearby-services/discover";

/**
 * Returns the Discovery Proxy endpoint(s) to call:
 *  1. Optional custom HTTPS proxy URL (only if explicitly configured in appSettings or config.js)
 *  2. Built-in Cloudflare Pages Function route (/api/nearby-services/discover)
 */
export function getDiscoveryProxyEndpoints(state = {}) {
  const urls = [];
  const customRaw = String(
    state?.appSettings?.nearbyDiscoveryProxyUrl || NEARBY_DISCOVERY_PROXY_URL || ""
  ).trim();
  if (customRaw && /^https:\/\//i.test(customRaw)) {
    urls.push(customRaw.replace(/\/+$/, ""));
  }
  urls.push(CLOUDFLARE_NEARBY_DISCOVER_ROUTE);
  return Array.from(new Set(urls));
}

/**
 * Calls the Cloudflare Pages Function Discovery Proxy (/api/nearby-services/discover),
 * parsing structured JSON responses cleanly for both 200 and upstream error codes (400/429/503/504)
 * while safely rejecting HTML SPA fallbacks or 404s.
 */
export async function fetchFromDiscoveryProxy(params, state = {}, fetchImpl = fetch) {
  const endpoints = getDiscoveryProxyEndpoints(state);
  const queryString = params.toString();
  let lastStatus = 0;
  let lastError = "";
  let lastData = null;
  let all404 = true;

  for (const base of endpoints) {
    const sep = base.includes("?") ? "&" : "?";
    const fullUrl = `${base}${sep}${queryString}`;
    try {
      const res = await fetchImpl(fullUrl, { headers: { Accept: "application/json" } });
      const contentType = String(res.headers.get("content-type") || "").toLowerCase();
      lastStatus = res.status;

      if (contentType.includes("application/json")) {
        const data = await res.json();
        lastData = data;
        if (res.ok && data?.ok) {
          return { ok: true, data, endpoint: base, status: res.status };
        }
        all404 = false;
        lastError = data?.error || data?.liveSourceError || `Discovery proxy HTTP ${res.status}`;
        continue;
      }

      // If SPA fallback returned HTML 200 or host returned 404, report clearly
      if (res.status === 404 || (res.ok && contentType.includes("text/html"))) {
        lastError = `Cloudflare Pages Function route ${base} not deployed on this host (HTTP ${res.status})`;
        continue;
      }

      all404 = false;
      lastError = `Discovery proxy HTTP ${res.status}`;
    } catch (err) {
      all404 = false;
      lastError = err?.message || "Network error contacting discovery proxy";
    }
  }

  return {
    ok: false,
    status: lastStatus || (all404 ? 404 : 0),
    all404,
    data: lastData,
    error: all404
      ? `Discovery proxy endpoint ${CLOUDFLARE_NEARBY_DISCOVER_ROUTE} is not active on this host (HTTP 404) — showing synced Firestore directory`
      : (lastError || "Discovery proxy temporarily unavailable")
  };
}

export function createInitialWomenNearbyState() {
  return {
    pinInput: "",
    activePin: "",
    selectedLocality: "",
    radiusKm: 5,
    selectedCoords: null, // { lat, lng, label, basis }
    pinError: "",
    category: "ALL",
    search: "",
    viewMode: "LIST", // "LIST" | "MAP"
    selectedMapId: "",
    loading: false,
    apiResult: null,
    gpsCoords: null,
    gpsStatus: "",
    showSubmitForm: false,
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
    // SHG Search state (PIN, District, Block, Village & Keyword + List/Map View)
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

/**
 * Direct client-side India Post fallback when Cloudflare Pages Function
 * /api/nearby-services/discover is unreachable (e.g., offline or static preview).
 * Never fabricates shops or coordinates.
 */
async function lookupIndiaPostDirectFallback(pin, { radiusKm = 5, overpassError = "" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    if (!res.ok) {
      return {
        ok: true,
        pinCode: pin,
        radiusKm: normalizeRadiusKm(radiusKm),
        postalFound: false,
        postalNotFound: false,
        postalError: `India Post HTTP ${res.status}`,
        postal: null,
        centerCoords: null,
        liveListings: [],
        overpassStatus: "UNAVAILABLE",
        liveSourceError: overpassError || "Overpass discovery endpoint unavailable in static preview."
      };
    }
    const data = await res.json();
    const first = Array.isArray(data) ? data[0] : null;
    if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice) || !first.PostOffice.length) {
      return {
        ok: true,
        pinCode: pin,
        radiusKm: normalizeRadiusKm(radiusKm),
        postalFound: false,
        postalNotFound: true,
        postalError: String(first?.Message || "PIN Code not found in India Post directory."),
        postal: null,
        centerCoords: null,
        liveListings: [],
        overpassStatus: "UNAVAILABLE",
        liveSourceError: overpassError || ""
      };
    }
    const offices = first.PostOffice.slice(0, 12);
    const primary = offices[0];
    const stateName = String(primary.State || "").trim();
    return {
      ok: true,
      pinCode: pin,
      radiusKm: normalizeRadiusKm(radiusKm),
      isWestBengal: stateName.toLowerCase().includes("west bengal"),
      postalFound: true,
      postalNotFound: false,
      postalError: "",
      postal: {
        pinCode: pin,
        state: stateName,
        district: String(primary.District || "").trim(),
        block: String(primary.Block || primary.Taluk || "").trim(),
        division: String(primary.Division || "").trim(),
        postOffices: offices.map((po) => String(po.Name || "").trim()).filter(Boolean)
      },
      centerCoords: null,
      liveListings: [],
      overpassStatus: "UNAVAILABLE",
      liveSourceError:
        overpassError ||
        "Cloudflare Pages discovery endpoint (/api/nearby-services/discover) unavailable; showing cached & Firestore directory records.",
      apiInfo: {
        googlePlacesConfigured: false,
        activePublicProvider: "India Post PIN API + OpenStreetMap + Admin-Managed Firestore Directory"
      }
    };
  } catch (err) {
    return {
      ok: true,
      pinCode: pin,
      radiusKm: normalizeRadiusKm(radiusKm),
      postalFound: false,
      postalNotFound: false,
      postalError: err?.message || "India Post API unreachable",
      postal: null,
      centerCoords: null,
      liveListings: [],
      overpassStatus: "UNAVAILABLE",
      liveSourceError: overpassError || err?.message || "Discovery service unreachable."
    };
  } finally {
    clearTimeout(timer);
  }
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

  /**
   * Executes cached/live Nearby Services discovery by PIN, locality, or explicit
   * map coordinates with configurable radius (5 / 10 / 20 km) and safe fallback.
   */
  const runNearbyDiscovery = async ({
    pin = "",
    locality = "",
    lat = null,
    lng = null,
    radiusKm = null,
    fresh = false
  } = {}) => {
    const nb = ensureNb();
    const bn = (state.womenFarmer?.lang || (state.lang === "bn" ? "BN" : "EN")) === "BN";
    const safeRadius = normalizeRadiusKm(radiusKm ?? nb.radiusKm ?? 5);
    nb.radiusKm = safeRadius;

    const hasGeo = isValidIndiaCoordinate(lat, lng);
    const cleanPin = String(pin || "").trim();

    if (!hasGeo) {
      const check = validatePinCode(cleanPin);
      nb.pinInput = cleanPin;
      if (!check.valid) {
        nb.pinError = bn ? check.errorBn : check.errorEn;
        nb.activePin = "";
        nb.selectedLocality = "";
        nb.apiResult = null;
        renderActiveView();
        return;
      }
      nb.pinError = "";
      nb.activePin = check.pin;
    } else {
      nb.pinError = "";
      if (cleanPin && /^[1-9][0-9]{5}$/.test(cleanPin)) {
        nb.activePin = cleanPin;
      }
    }

    const activePin = nb.activePin || "";
    const activeLocality = hasGeo ? "" : String(locality ?? nb.selectedLocality ?? "").trim();
    const cacheKey = buildAreaCacheKey({
      pinCode: activePin,
      lat: hasGeo ? Number(lat) : null,
      lng: hasGeo ? Number(lng) : null,
      locality: activeLocality,
      radiusKm: safeRadius
    });

    // Serve from client session cache if available and fresh refresh not requested
    if (!fresh) {
      const cached = getCachedAreaLookup(cacheKey);
      if (cached) {
        nb.apiResult = cached;
        nb.loading = false;
        renderActiveView();
        return;
      }
    }

    nb.loading = true;
    nb.selectedMapId = "";
    renderActiveView();

    const params = new URLSearchParams();
    if (activePin) params.set("pin", activePin);
    if (activeLocality) params.set("locality", activeLocality);
    if (hasGeo) {
      params.set("lat", String(Number(lat).toFixed(6)));
      params.set("lng", String(Number(lng).toFixed(6)));
    }
    params.set("radiusKm", String(safeRadius));
    if (fresh) params.set("fresh", "1");

    const staleCached = getStaleCachedAreaLookup(cacheKey);

    try {
      const proxyRes = await fetchFromDiscoveryProxy(params, state);
      if (proxyRes.ok && proxyRes.data) {
        if (proxyRes.data.overpassStatus === "UNAVAILABLE") {
          recordLookupFailure();
          // Preserve previously cached listings for this exact area if Overpass is temporarily down
          if (staleCached?.liveListings?.length) {
            nb.apiResult = {
              ...proxyRes.data,
              liveListings: staleCached.liveListings,
              overpassStatus: "CACHED_FALLBACK",
              fromCache: true,
              syncedAt: staleCached.syncedAt || proxyRes.data.syncedAt,
              liveSourceError: proxyRes.data.liveSourceError || "Overpass temporarily unavailable — showing cached area results."
            };
          } else {
            nb.apiResult = proxyRes.data;
          }
        } else {
          nb.apiResult = proxyRes.data;
          setCachedAreaLookup(cacheKey, proxyRes.data);
        }
        return;
      }

      recordLookupFailure();
      if (staleCached?.liveListings?.length) {
        nb.apiResult = {
          ...staleCached,
          overpassStatus: "CACHED_FALLBACK",
          fromCache: true,
          liveSourceError: proxyRes.error
        };
      } else if (proxyRes.data && typeof proxyRes.data === "object" && (proxyRes.data.postal || proxyRes.data.centerCoords)) {
        nb.apiResult = {
          ...proxyRes.data,
          ok: true,
          liveListings: Array.isArray(proxyRes.data.liveListings) ? proxyRes.data.liveListings : [],
          overpassStatus: "UNAVAILABLE",
          liveSourceError: proxyRes.error
        };
      } else if (activePin) {
        nb.apiResult = await lookupIndiaPostDirectFallback(activePin, {
          radiusKm: safeRadius,
          overpassError: proxyRes.error
        });
      } else {
        nb.apiResult = {
          ok: true,
          pinCode: "",
          radiusKm: safeRadius,
          centerCoords: hasGeo ? { lat: Number(lat), lng: Number(lng), label: "Selected Map Point", basis: "SELECTED_LOCATION" } : null,
          liveListings: [],
          overpassStatus: "UNAVAILABLE",
          liveSourceError: proxyRes.error
        };
      }
    } catch (err) {
      recordLookupFailure();
      if (staleCached?.liveListings?.length) {
        nb.apiResult = {
          ...staleCached,
          overpassStatus: "CACHED_FALLBACK",
          fromCache: true,
          liveSourceError: err?.message || "Network error contacting Overpass proxy."
        };
      } else if (activePin) {
        nb.apiResult = await lookupIndiaPostDirectFallback(activePin, {
          radiusKm: safeRadius,
          overpassError: err?.message || "Network error contacting Overpass proxy."
        });
      } else {
        nb.apiResult = {
          ok: true,
          pinCode: "",
          radiusKm: safeRadius,
          centerCoords: hasGeo ? { lat: Number(lat), lng: Number(lng), label: "Selected Map Point", basis: "SELECTED_LOCATION" } : null,
          liveListings: [],
          overpassStatus: "UNAVAILABLE",
          liveSourceError: err?.message || "Overpass proxy unreachable."
        };
      }
    } finally {
      nb.loading = false;
      renderActiveView();
    }
  };

  // CLICK-ON-MAP LOCATION PICKER CUSTOM EVENT (dispatched by women-nearby-map.js)
  document.addEventListener("gjv-nearby-map-pick", async (ev) => {
    const detail = ev?.detail || {};
    if (!isValidIndiaCoordinate(detail.lat, detail.lng)) return;
    const nb = ensureNb();
    nb.selectedCoords = {
      lat: Number(detail.lat),
      lng: Number(detail.lng),
      label: `Map Point (${Number(detail.lat).toFixed(4)}, ${Number(detail.lng).toFixed(4)})`,
      basis: "SELECTED_LOCATION"
    };
    showToast(`Map location selected (${Number(detail.lat).toFixed(4)}, ${Number(detail.lng).toFixed(4)}). Searching within ${nb.radiusKm || 5} km...`);
    await runNearbyDiscovery({
      pin: nb.activePin,
      lat: nb.selectedCoords.lat,
      lng: nb.selectedCoords.lng,
      radiusKm: nb.radiusKm
    });
  });

  // CLICK EVENTS
  document.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-wf-quick-pin], [data-wf-nearby-clear-pin], [data-wf-nearby-view], " +
      "[data-wf-nearby-cat], [data-wf-nearby-radius], [data-wf-select-locality], " +
      "[data-wf-pick-map-location], [data-wf-clear-selected-point], [data-wf-nearby-retry], " +
      "[data-wf-focus-map], [data-wf-toggle-nearby-submit], " +
      "#wfNearbyUseGpsBtn, [data-wf-shg-quick-pin], [data-wf-toggle-shg-submit], " +
      "[data-wf-shg-view], [data-wf-focus-shg-map], " +
      "[data-open-wcms-section], #adminRunOsmSyncBtn, [data-wcms-verify-nearby], " +
      "[data-wcms-archive-nearby], [data-wcms-merge-primary], [data-wcms-edit-nearby], " +
      "[data-wcms-del-nearby], #awnCancelEdit, [data-wcms-verify-shg], " +
      "[data-wcms-edit-shg], [data-wcms-del-shg], #awsCancelEdit"
    );
    if (!target) return;
    const nb = ensureNb();

    // Support direct Admin CMS section jump (e.g., nearby-admin / shg-admin)
    if (target.dataset.openWcmsSection) {
      if (state.womenCms) state.womenCms.section = target.dataset.openWcmsSection;
    }

    // 1. Quick PIN / Same-District PIN click
    if (target.dataset.wfQuickPin) {
      nb.selectedLocality = "";
      nb.selectedCoords = null;
      await runNearbyDiscovery({ pin: target.dataset.wfQuickPin, radiusKm: nb.radiusKm });
      return;
    }

    if (target.dataset.wfNearbyClearPin) {
      nb.pinInput = "";
      nb.activePin = "";
      nb.selectedLocality = "";
      nb.selectedCoords = null;
      nb.pinError = "";
      nb.apiResult = null;
      nb.selectedMapId = "";
      renderActiveView();
      return;
    }

    // 1b. Radius selector (5 km / 10 km / 20 km)
    if (target.dataset.wfNearbyRadius) {
      const nextR = normalizeRadiusKm(target.dataset.wfNearbyRadius);
      nb.radiusKm = nextR;
      if (nb.selectedCoords && isValidIndiaCoordinate(nb.selectedCoords.lat, nb.selectedCoords.lng)) {
        await runNearbyDiscovery({
          pin: nb.activePin,
          lat: nb.selectedCoords.lat,
          lng: nb.selectedCoords.lng,
          radiusKm: nextR
        });
      } else if (nb.activePin) {
        await runNearbyDiscovery({
          pin: nb.activePin,
          locality: nb.selectedLocality,
          radiusKm: nextR
        });
      } else {
        renderActiveView();
      }
      return;
    }

    // 1c. Village / Post Office locality chip selector (solves inaccurate PIN centroids!)
    if (target.dataset.wfSelectLocality) {
      const chosen = String(target.dataset.wfSelectLocality || "").trim();
      nb.selectedLocality = nb.selectedLocality === chosen ? "" : chosen;
      nb.selectedCoords = null;
      if (nb.activePin) {
        await runNearbyDiscovery({
          pin: nb.activePin,
          locality: nb.selectedLocality,
          radiusKm: nb.radiusKm
        });
      } else {
        renderActiveView();
      }
      return;
    }

    // 1d. Pick location on interactive Leaflet map
    if (target.dataset.wfPickMapLocation) {
      nb.viewMode = "MAP";
      renderActiveView();
      document.querySelector('[data-wf-nearby-map="1"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("Click anywhere on the OpenStreetMap map to search shops around that exact location.");
      return;
    }

    if (target.dataset.wfClearSelectedPoint) {
      nb.selectedCoords = null;
      if (nb.activePin) {
        await runNearbyDiscovery({ pin: nb.activePin, locality: nb.selectedLocality, radiusKm: nb.radiusKm });
      } else {
        nb.apiResult = null;
        renderActiveView();
      }
      return;
    }

    // 1e. Overpass failure Retry with cooldown guard
    if (target.dataset.wfNearbyRetry) {
      const waitMs = getRetryCooldownRemainingMs();
      if (waitMs > 0) {
        showToast(`Please wait ${Math.ceil(waitMs / 1000)}s before retrying Overpass lookup.`, true);
        return;
      }
      if (nb.selectedCoords && isValidIndiaCoordinate(nb.selectedCoords.lat, nb.selectedCoords.lng)) {
        await runNearbyDiscovery({
          pin: nb.activePin,
          lat: nb.selectedCoords.lat,
          lng: nb.selectedCoords.lng,
          radiusKm: nb.radiusKm,
          fresh: true
        });
      } else if (nb.activePin) {
        await runNearbyDiscovery({
          pin: nb.activePin,
          locality: nb.selectedLocality,
          radiusKm: nb.radiusKm,
          fresh: true
        });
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

    // 4. Optional GPS button (strictly optional — never blocks PIN Code search!)
    if (target.id === "wfNearbyUseGpsBtn") {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        nb.gpsStatus = "GPS is unavailable on this browser/device. PIN Code & map search work fully without GPS.";
        renderActiveView();
        return;
      }
      nb.gpsStatus = "Checking optional GPS location...";
      renderActiveView();
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          nb.gpsCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          nb.gpsStatus = `Optional GPS active (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) — reliable distances shown where verified coordinates exist.`;
          if (!nb.activePin && !nb.selectedCoords && isValidIndiaCoordinate(pos.coords.latitude, pos.coords.longitude)) {
            await runNearbyDiscovery({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              radiusKm: nb.radiusKm
            });
          } else {
            renderActiveView();
          }
        },
        () => {
          nb.gpsCoords = null;
          nb.gpsStatus = "GPS disabled or permission denied — no problem! Enter your 6-digit PIN Code or pick a point on the map.";
          renderActiveView();
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
      );
      return;
    }

    // 5. Toggle contributor forms
    if (target.dataset.wfToggleNearbySubmit) {
      nb.showSubmitForm = !nb.showSubmitForm;
      renderActiveView();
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
        const syncParams = new URLSearchParams({
          pin: pinCheck.pin,
          radiusKm: String(radiusVal),
          fresh: "1"
        });
        const proxyRes = await fetchFromDiscoveryProxy(syncParams, state);
        if (!proxyRes.ok || !proxyRes.data) {
          throw new Error(
            proxyRes.error ||
              "Cloudflare Pages Discovery Function (/api/nearby-services/discover) unavailable. Ensure functions/api/nearby-services/discover.js is pushed to GitHub and deployed on Cloudflare Pages."
          );
        }
        const data = proxyRes.data;
        if (!data?.ok) throw new Error(data?.error || "Discovery lookup returned an error.");
        if (data.overpassStatus === "UNAVAILABLE") {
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
            scopeCenter: data.centerCoords || null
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
      nb.selectedLocality = "";
      nb.selectedCoords = null;
      await runNearbyDiscovery({ pin: raw, radiusKm: nb.radiusKm });
      return;
    }

    // Community Nearby Business Submission (Strictly Private PENDING_REVIEW until Admin approves)
    if (form.id === "wfNearbySubmitForm") {
      e.preventDefault();
      if (!state.user) { openAuthModal(); return; }
      await withBusySubmit(form, async () => {
        try {
          const catVal = document.getElementById("wfNbCategory")?.value;
          await firebaseService.saveNearbyServiceListing(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Contributor",
            {
              name: document.getElementById("wfNbName")?.value,
              nameBn: document.getElementById("wfNbNameBn")?.value,
              category: catVal,
              categories: catVal ? [catVal] : [],
              pinCode: document.getElementById("wfNbPin")?.value,
              address: document.getElementById("wfNbAddress")?.value,
              area: document.getElementById("wfNbArea")?.value,
              district: document.getElementById("wfNbDistrict")?.value,
              state: "West Bengal",
              phone: document.getElementById("wfNbPhone")?.value,
              notes: document.getElementById("wfNbNotes")?.value
            },
            { isAdmin: false }
          );
          form.reset();
          nb.showSubmitForm = false;
          showToast("Submitted! Your shop stays private until reviewed & published by an Admin.");
          renderActiveView();
        } catch (err) {
          showToast(err.message || "Unable to submit listing.", true);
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
          const villageVal = document.getElementById("wfShgVillage")?.value || "";
          const blockVal = document.getElementById("wfShgBlock")?.value || "";
          await firebaseService.saveShgDirectoryListing(
            state.user.uid,
            state.userProfile?.displayName || state.user.displayName || "Contributor",
            {
              shgName: document.getElementById("wfShgName")?.value,
              shgNameBn: document.getElementById("wfShgNameBn")?.value,
              area: villageVal || blockVal,
              village: villageVal,
              gramPanchayat: document.getElementById("wfShgGramPanchayat")?.value,
              block: blockVal,
              district: document.getElementById("wfShgFormDistrict")?.value,
              state: "West Bengal",
              address: document.getElementById("wfShgAddress")?.value,
              pinCode: document.getElementById("wfShgPin")?.value,
              contactName: document.getElementById("wfShgContactName")?.value,
              contactPhone: document.getElementById("wfShgContactPhone")?.value,
              activities: document.getElementById("wfShgActivities")?.value,
              services: document.getElementById("wfShgServices")?.value,
              entrepreneurshipInfo: document.getElementById("wfShgEnterprise")?.value,
              govtSupport: document.getElementById("wfShgGovtSupport")?.value
            },
            { isAdmin: false }
          );
          form.reset();
          nb.showShgSubmitForm = false;
          showToast("SHG submitted! It stays private until verified & published by an Admin.");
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
          const editId = document.getElementById("awsEditId")?.value?.trim() || "";
          const villageVal = document.getElementById("awsVillage")?.value || "";
          const blockVal = document.getElementById("awsBlock")?.value || "";
          await firebaseService.saveShgDirectoryListing(
            state.user.uid,
            state.userProfile?.displayName || "Admin",
            {
              shgName: document.getElementById("awsName")?.value,
              shgNameBn: document.getElementById("awsNameBn")?.value,
              area: villageVal || blockVal,
              village: villageVal,
              gramPanchayat: document.getElementById("awsGramPanchayat")?.value,
              block: blockVal,
              district: document.getElementById("awsDistrict")?.value,
              state: "West Bengal",
              address: document.getElementById("awsAddress")?.value,
              pinCode: document.getElementById("awsPin")?.value,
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
          form.reset();
          const el = document.getElementById("awsEditId");
          if (el) el.value = "";
          document.getElementById("awsCancelEdit")?.classList.add("hidden");
          showToast(editId ? "SHG updated!" : "Verified SHG saved!");
        } catch (err) {
          showToast(err.message || "Unable to save SHG.", true);
        }
      });
    }
  });
}
