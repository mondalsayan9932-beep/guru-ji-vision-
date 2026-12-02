// ============================================================================
// GURU JI VISION — WOMEN FARMER NEARBY SERVICES, SHG SEARCH & ENTERPRISE UI
// ============================================================================
// 100% Free Automatic Nearby Services Architecture:
//   - India Post Public PIN Code API + Village/Post Office Locality Selector
//   - OpenStreetMap (Nominatim, Overpass API, Leaflet.js tiles & OSRM routing)
//   - Admin-Managed Firestore Directory with Admin Edit Protection
//   - ZERO Google Places API, ZERO paid keys, ZERO fabricated data!
// Strictly rendered as sub-sections INSIDE Women Farmer Zone (NO new Main Zone):
// 1. Nearby Services (Exact 6 shop categories, 5/10/20km radius, List & Map)
// 2. SHG Search (Separate subsection inside Women Farmer Zone)
// 3. Entrepreneurship & Financial Support (PMFME, Anandadhara, Women FPOs, KCC)
// ============================================================================

import { escapeHtml, safeUrl } from "./calculators.js";
import {
  WOMEN_ENTREPRENEURSHIP_TOPICS
} from "./women-farmer-data.js";
import {
  NEARBY_SERVICE_CATEGORIES,
  NEARBY_SERVICE_CATEGORY_MAP,
  SHG_GOVT_SUPPORT_OPTIONS,
  WEST_BENGAL_PIN_HUBS,
  buildDirectionsUrl,
  buildDistrictFallbackDirectory,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  buildOsmEmbedUrl,
  computePublishedNearbyCategoryCounts,
  evaluateOpeningHoursStatus,
  filterNearbyListings,
  filterShgListings,
  formatShopCountLabel,
  getShopSourceBadgeMeta,
  getSurroundingPinSuggestions,
  getVerificationBadgeMeta,
  isValidIndiaCoordinate,
  validatePinCode
} from "./women-nearby-data.js";
import {
  ALLOWED_SEARCH_RADII_KM,
  EMPTY_AREA_MESSAGE_BN,
  EMPTY_AREA_MESSAGE_EN,
  formatDisplayField,
  formatLastSyncLabel,
  formatSyncTimestamp,
  getRetryCooldownRemainingMs,
  normalizeRadiusKm,
  resolveNearbySyncTimestamps
} from "./women-nearby-sync.js";

// ----------------------------------------------------------------------------
// 1. SHARED NEARBY SERVICES VIEW (MAIN FARMER & WOMEN FARMER DASHBOARDS)
// ----------------------------------------------------------------------------
export function renderWomenNearbyServicesSubView(state, lang) {
  return renderNearbyServicesView(state, lang, { dashboardContext: "WOMEN_FARMER" });
}

export function renderNearbyServicesView(state, lang = "EN", { dashboardContext = "WOMEN_FARMER" } = {}) {
  const bn = lang === "BN";
  const isFarmerDash = dashboardContext === "FARMER";
  const isWomenDash = !isFarmerDash;
  const nb = state.womenNearby || {};
  const pinInput = nb.pinInput || "";
  const activePin = nb.activePin || "";
  const selectedLocality = nb.selectedLocality || "";
  const districtFilter = nb.districtFilter || "ALL";
  const radiusKm = normalizeRadiusKm(nb.radiusKm || 5);
  const category = nb.category || "ALL";
  const search = nb.search || "";
  const viewMode = nb.viewMode === "MAP" ? "MAP" : "LIST";
  const apiRes = nb.apiResult || null;
  const gpsCoords = nb.gpsCoords || null;
  const selectedCoords = nb.selectedCoords || null;
  const showSubmitForm = Boolean(nb.showSubmitForm);

  const publishedShops = (state.nearbyServiceListings || []).filter(
    (x) => x.published === true && !x.isArchived
  );
  const resolvedDistrict = apiRes?.postal?.district || "";
  const surroundingPins = activePin
    ? getSurroundingPinSuggestions(activePin, publishedShops, resolvedDistrict)
    : [];

  const availableDistricts = Array.from(
    new Set([
      ...publishedShops.map((s) => String(s.adminOverrides?.district || s.district || "").trim()).filter(Boolean),
      ...WEST_BENGAL_PIN_HUBS.map((h) => h.district).filter(Boolean)
    ])
  ).sort((a, b) => a.localeCompare(b));

  const pinCenterCoords = apiRes?.centerCoords || null;
  const originCoords =
    selectedCoords && isValidIndiaCoordinate(selectedCoords.lat, selectedCoords.lng)
      ? selectedCoords
      : gpsCoords && isValidIndiaCoordinate(gpsCoords.lat, gpsCoords.lng)
        ? gpsCoords
        : pinCenterCoords && isValidIndiaCoordinate(pinCenterCoords.lat, pinCenterCoords.lng)
          ? pinCenterCoords
          : null;

  const filtered = filterNearbyListings({
    verifiedListings: state.nearbyServiceListings || [],
    liveDirectoryListings: apiRes?.liveListings || [],
    myPendingListings: isWomenDash ? [] : (state.myPendingNearbyListings || []),
    pinCode: activePin,
    surroundingPins,
    district: resolvedDistrict,
    districtFilter: isWomenDash ? districtFilter : "ALL",
    category,
    search,
    radiusKm,
    userCoords: gpsCoords,
    selectedCoords,
    pinCenterCoords
  });

  const pinCheck = activePin ? validatePinCode(activePin) : null;
  const selectedMapItem =
    filtered.allResults.find((x) => x.id === nb.selectedMapId) ||
    filtered.allResults.find((x) => isValidIndiaCoordinate(x.lat, x.lng)) ||
    null;

  const osmEmbed = buildOsmEmbedUrl(
    originCoords?.lat,
    originCoords?.lng,
    selectedMapItem?.lat,
    selectedMapItem?.lng
  );
  const mappedShopsCount = filtered.allResults.filter((x) => isValidIndiaCoordinate(x.lat, x.lng)).length;
  const selectedDirUrl = selectedMapItem ? safeUrl(buildDirectionsUrl(selectedMapItem, originCoords)) : "";
  const activeCategoryMeta = category !== "ALL" ? (NEARBY_SERVICE_CATEGORY_MAP[category] || null) : null;

  const directoryCounts = computePublishedNearbyCategoryCounts(state.nearbyServiceListings || []);
  const districtFallback = buildDistrictFallbackDirectory({
    verifiedListings: state.nearbyServiceListings || [],
    pinCode: activePin,
    district: resolvedDistrict,
    maxPerCategory: 5
  });
  const hasAreaFilter = Boolean(
    activePin ||
    selectedCoords ||
    String(search || "").trim() ||
    (isWomenDash && districtFilter && districtFilter !== "ALL")
  );

  const postOffices = Array.isArray(apiRes?.postal?.postOffices) ? apiRes.postal.postOffices : [];
  const syncTimestamps = resolveNearbySyncTimestamps(
    state.nearbySyncMeta || null,
    state.nearbyServiceListings || [],
    apiRes
  );
  const lastSyncedLabel = formatLastSyncLabel(syncTimestamps.lastFirestoreSyncAt, bn);
  const lastOverpassLabel = syncTimestamps.lastOverpassFetchAt
    ? formatSyncTimestamp(syncTimestamps.lastOverpassFetchAt, bn)
    : (bn ? "এখনো আনা হয়নি" : "Not fetched yet");
  const lastCachedLabel = syncTimestamps.lastCachedRetrievalAt
    ? formatSyncTimestamp(syncTimestamps.lastCachedRetrievalAt, bn)
    : "";
  const overpassUnavailable = apiRes?.overpassStatus === "UNAVAILABLE" || apiRes?.overpassStatus === "CACHED_FALLBACK";
  const overpassOk = apiRes?.overpassStatus === "OK";
  const retryWaitSec = Math.ceil(getRetryCooldownRemainingMs() / 1000);
  const nextRadius = radiusKm === 5 ? 10 : radiusKm === 10 ? 20 : null;
  const totalDisplayedAcross6 = hasAreaFilter
    ? (filtered.totalBeforeCategory ?? filtered.allResults.length)
    : directoryCounts.totalPublished;

  return `
    <div data-wf-section="nearby-services" data-nearby-dashboard="${escapeHtml(dashboardContext)}" class="space-y-5">
      <!-- Header Banner -->
      <div class="rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#ECFDF5] via-white to-[#F0FDF4] p-4 sm:p-5 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="space-y-1">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold uppercase tracking-wider">
              ${bn ? "১০০% ফ্রি ডাইরেক্ট OSM আবিষ্কার • OpenStreetMap Overpass + India Post + Firestore" : "100% Free Direct Discovery • OpenStreetMap Overpass + India Post + Firestore"}
            </span>
            <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
              ${bn ? "নিকটবর্তী পরিষেবা (Nearby Services — ৬টি দোকান বিভাগ)" : "Nearby Services — Direct 6-Category Local Shop Discovery"}
            </h3>
            <p class="text-xs text-[#334155] leading-relaxed max-w-2xl">
              ${bn
                ? "৬ সংখ্যার পিন কোড দিন, গ্রাম/পোস্ট অফিস বা ম্যাপের অবস্থান নির্বাচন করুন এবং ৫ কিমি, ১০ কিমি বা ২০ কিমি ব্যাসার্ধে সরাসরি OpenStreetMap ও Firestore-এর দোকান খুঁজুন। কোনো পেইড API বা প্রক্সি প্রয়োজন নেই।"
                : "Enter a 6-digit PIN Code, pick a West Bengal hub or village locality, or click on the map to directly discover Medical, Fertilizer, Seed, Pesticide, Grocery, and Agricultural Equipment shops within 5 km, 10 km, or 20 km."}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${isFarmerDash ? `
              <button type="button" data-farmer-zone-tab="overview" class="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                ← ${bn ? "কৃষক জোন পরিষেবা" : "Farmer Zone Services"}
              </button>
            ` : `
              <button type="button" data-wf-tab="shg" class="min-h-[40px] px-3.5 py-2 rounded-xl bg-fuchsia-50 hover:bg-fuchsia-100 border border-fuchsia-200 text-fuchsia-950 text-xs font-extrabold">
                🤝 ${bn ? "SHG অনুসন্ধান →" : "SHG Search →"}
              </button>
            `}
            ${state.isAdmin ? `
              <button type="button" data-nav="admin" data-open-admin-sub="women-cms" data-open-wcms-section="nearby-admin" class="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
                Admin Manage &amp; Sync ↗
              </button>
            ` : ""}
          </div>
        </div>
      </div>

      <!-- Location & Radius Control Panel -->
      <div class="gv-card p-4 sm:p-5 space-y-3.5">
        <form id="wfNearbyPinForm" class="flex flex-col sm:flex-row gap-2.5">
          <div class="flex-1">
            <label for="wfNearbyPinInput" class="block text-[11px] font-extrabold text-[#14532D] mb-1">
              ${bn ? "৬ সংখ্যার ভারতীয় পিন কোড লিখুন (যেমন: 721101, 721201, 721212, 721301, 713101)" : "Enter 6-Digit Indian PIN Code (e.g., 721101 Midnapore, 721201 Chandrakona, 713101 Burdwan)"}
            </label>
            <input
              id="wfNearbyPinInput"
              type="text"
              inputmode="numeric"
              maxlength="6"
              value="${escapeHtml(pinInput)}"
              placeholder="${bn ? "৬ সংখ্যার পিন কোড (যেমন 721101)..." : "Enter 6-digit PIN Code (e.g. 721101)..."}"
              class="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl border border-[#CDE0D3] text-sm font-bold tracking-wider bg-white"
            />
          </div>
          <div class="flex flex-wrap items-end gap-2">
            <button type="submit" ${nb.loading ? "disabled" : ""} class="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold">
              ${nb.loading ? (bn ? "খোঁজা হচ্ছে..." : "Discovering...") : (bn ? "পিন কোড খুঁজুন" : "Search PIN")}
            </button>
            <button type="button" data-wf-pick-map-location="1" class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-extrabold">
              📌 ${bn ? "ম্যাপে অবস্থান বাছুন" : "Pick on Map"}
            </button>
            <button type="button" id="wfNearbyUseGpsBtn" class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              📍 ${bn ? "GPS (ঐচ্ছিক)" : "Optional GPS"}
            </button>
            ${activePin || selectedCoords ? `
              <button type="button" data-wf-nearby-refresh="1" ${nb.loading ? "disabled" : ""} class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#14532D] text-xs font-extrabold">
                🔄 ${bn ? "রিফ্রেশ" : "Refresh"}
              </button>
              <button type="button" data-wf-nearby-clear-pin="1" class="min-h-[46px] px-3 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold">
                ${bn ? "রিসেট" : "Clear"}
              </button>
            ` : ""}
          </div>
        </form>

        <!-- Configurable Search Radius Selector (5 km / 10 km / 20 km) -->
        <div data-wf-radius-bar="1" class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#EDF4EE]">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-extrabold text-[#14532D]">
              ${bn ? "অনুসন্ধানের ব্যাসার্ধ (Radius):" : "Search Radius:"}
            </span>
            <div class="inline-flex items-center gap-1 bg-[#F4F9F5] border border-[#CDE0D3] p-1 rounded-xl">
              ${ALLOWED_SEARCH_RADII_KM.map((r) => `
                <button
                  type="button"
                  data-wf-nearby-radius="${r}"
                  aria-pressed="${radiusKm === r ? "true" : "false"}"
                  class="px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-extrabold transition-colors ${
                    radiusKm === r ? "bg-[#14532D] text-white shadow-sm" : "text-[#14532D] hover:bg-[#DCFCE7]"
                  }"
                >${r} km</button>
              `).join("")}
            </div>
          </div>
          <div class="inline-flex items-center gap-1 bg-white border border-[#CDE0D3] p-1 rounded-xl shrink-0">
            <button type="button" data-wf-nearby-view="LIST" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold ${viewMode === "LIST" ? "bg-[#14532D] text-white" : "text-[#14532D]"}">
              ☰ ${bn ? "তালিকা" : "List View"}
            </button>
            <button type="button" data-wf-nearby-view="MAP" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold ${viewMode === "MAP" ? "bg-[#14532D] text-white" : "text-[#14532D]"}">
              🗺️ ${bn ? "ম্যাপ" : "Map View"}
            </button>
          </div>
        </div>

        ${isWomenDash && (state.authInitializing || state.nearbyDirectoryLoading) ? `
          <div data-wf-directory-loading="1" class="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-[#14532D]">
            ⏳ ${bn
              ? "সাইন-ইন অবস্থা যাচাই এবং Firestore থেকে স্থানীয় দোকানের ডিরেক্টরি লোড হচ্ছে..."
              : "Checking sign-in status and loading the shared Nearby Services directory from Firestore..."}
          </div>
        ` : ""}

        ${isWomenDash && !state.authInitializing && state.nearbyDirectoryError ? `
          <div role="alert" data-wf-directory-error="1" class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-900">
            <div class="font-bold">
              ⚠️ ${escapeHtml(state.nearbyDirectoryError)}
            </div>
            <button type="button" data-wf-retry-directory="1" class="min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-extrabold">
              🔄 ${bn ? "পুনরায় লোড করুন" : "Retry Directory Load"}
            </button>
          </div>
        ` : ""}

        ${nb.loading ? `
          <div data-wf-pin-loading="1" class="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-[#14532D]">
            ⏳ ${bn
              ? `India Post এবং OpenStreetMap Overpass (${radiusKm} কিমি ব্যাসার্ধ) থেকে দোকান খোঁজা হচ্ছে...`
              : `Querying India Post & OpenStreetMap Overpass API within ${radiusKm} km radius...`}
          </div>
        ` : ""}

        ${nb.pinError ? `
          <div role="alert" data-wf-pin-error="1" class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-800">
            ${escapeHtml(nb.pinError)}
          </div>
        ` : ""}

        ${apiRes?.pinCode === activePin && apiRes?.postalNotFound ? `
          <div role="alert" data-wf-pin-not-found="1" class="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs font-bold text-amber-950">
            ⚠️ ${bn
              ? `India Post ডিরেক্টরিতে পিন কোড ${escapeHtml(activePin)} পাওয়া যায়নি। অনুগ্রহ করে সঠিক ৬ সংখ্যার পিন কোড যাচাই করুন অথবা ম্যাপে অবস্থান বাছুন।`
              : `PIN Code ${escapeHtml(activePin)} was not found in the India Post directory. Please verify the 6-digit PIN Code or pick a location directly on the map.`}
          </div>
        ` : ""}

        <!-- Direct Overpass Live Status / Fallback Notice -->
        ${overpassOk && apiRes?.overpassMirror ? `
          <div data-wf-overpass-live="1" class="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-[11px] font-semibold text-[#14532D] flex flex-wrap items-center justify-between gap-2">
            <span>
              ✅ ${bn
                ? `সরাসরি OpenStreetMap Overpass (${escapeHtml(apiRes.overpassMirror)}) থেকে ${apiRes.liveListings?.length || 0}টি ম্যাপ করা দোকান পাওয়া গেছে`
                : `Direct OpenStreetMap Overpass (${escapeHtml(apiRes.overpassMirror)}) returned ${apiRes.liveListings?.length || 0} mapped shop(s) within ${radiusKm} km`}
            </span>
            <span class="text-[10px] font-bold text-[#15803D]">
              ${apiRes.fromCache
                ? (bn ? `ক্যাশ থেকে (${escapeHtml(lastCachedLabel)})` : `Cached (${escapeHtml(lastCachedLabel)})`)
                : (bn ? `লাইভ (${escapeHtml(lastOverpassLabel)})` : `Live (${escapeHtml(lastOverpassLabel)})`)}
            </span>
          </div>
        ` : ""}

        ${isFarmerDash && overpassUnavailable ? `
          <div data-wf-overpass-fallback="1" class="rounded-xl bg-amber-50 border border-amber-300 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <div class="space-y-1 text-amber-950">
              <div class="font-extrabold">
                ⚠️ ${bn
                  ? "OpenStreetMap Overpass (Primary ও Fallback) সাময়িকভাবে অনুপলব্ধ — ক্যাশ করা ও প্রকাশিত Firestore ডিরেক্টরির দোকান দেখানো হচ্ছে।"
                  : "OpenStreetMap Overpass primary & fallback endpoints are temporarily unavailable — displaying cached & published Firestore directory records."}
              </div>
              <div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-amber-900">
                <span data-wf-ts-firestore="1">${bn ? "সর্বশেষ Firestore সিঙ্ক:" : "Last Firestore sync:"} <strong>${escapeHtml(lastSyncedLabel)}</strong></span>
                <span data-wf-ts-overpass="1">${bn ? "সর্বশেষ Overpass ফেচ:" : "Last Overpass fetch:"} <strong>${escapeHtml(lastOverpassLabel)}</strong></span>
                ${lastCachedLabel ? `<span data-wf-ts-cache="1">${bn ? "ক্যাশ থেকে প্রাপ্ত:" : "Cached data retrieved:"} <strong>${escapeHtml(lastCachedLabel)}</strong></span>` : ""}
              </div>
              ${districtFallback.totalVerifiedInDistrict > 0 ? `
                <div class="text-[11px] font-bold text-[#14532D]">
                  ✓ ${bn
                    ? `${escapeHtml(districtFallback.district || "জেলা")} ফলব্যাক ডিরেক্টরিতে ${districtFallback.totalVerifiedInDistrict}টি যাচাইকৃত দোকান উপলব্ধ।`
                    : `${districtFallback.totalVerifiedInDistrict} verified Firestore record(s) available in ${escapeHtml(districtFallback.district || "this area")} fallback directory.`}
                </div>
              ` : ""}
              ${apiRes?.liveSourceError ? `<div class="text-[10px] text-amber-800">${escapeHtml(apiRes.liveSourceError)}</div>` : ""}
            </div>
            <button
              type="button"
              data-wf-nearby-retry="1"
              ${retryWaitSec > 0 ? "disabled" : ""}
              class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-900 hover:bg-amber-950 disabled:opacity-50 text-white text-xs font-extrabold shrink-0"
            >
              ${retryWaitSec > 0
                ? (bn ? `অপেক্ষা করুন (${retryWaitSec}s)` : `Retry in ${retryWaitSec}s`)
                : (bn ? "আবার চেষ্টা করুন" : "Retry Discovery")}
            </button>
          </div>
        ` : ""}

        ${nb.gpsStatus ? `
          <div data-wf-gps-status="1" class="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs font-semibold text-sky-900">
            ${escapeHtml(nb.gpsStatus)}
          </div>
        ` : ""}

        <!-- Village / Locality & Map Location Refinement (NEVER assumes PIN alone is an exact center!) -->
        ${(activePin && pinCheck?.valid && !apiRes?.postalNotFound) || selectedCoords ? `
          <div data-wf-location-refine="1" class="rounded-xl bg-[#F8FBF8] border border-[#D9EAE0] p-3.5 space-y-2.5 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-extrabold text-[#14532D]">
                📮 ${activePin ? `PIN ${escapeHtml(activePin)}` : (bn ? "ম্যাপ থেকে নির্বাচিত অবস্থান" : "Map-Selected Location")}
                ${apiRes?.postal ? ` • ${escapeHtml(apiRes.postal.district || "")}, ${escapeHtml(apiRes.postal.state || "")}` : ""}
                ${selectedLocality ? ` • ${bn ? "এলাকা:" : "Locality:"} ${escapeHtml(selectedLocality)}` : ""}
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#496052]">
                ${syncTimestamps.lastOverpassFetchAt ? `<span data-wf-ts-overpass="1">${bn ? "Overpass ফেচ:" : "Overpass fetch:"} <strong>${escapeHtml(lastOverpassLabel)}</strong></span>` : ""}
                ${syncTimestamps.lastFirestoreSyncAt ? `<span data-wf-ts-firestore="1">${bn ? "Firestore সিঙ্ক:" : "Firestore sync:"} <strong>${escapeHtml(lastSyncedLabel)}</strong></span>` : ""}
                ${lastCachedLabel ? `<span data-wf-ts-cache="1" class="px-1.5 py-0.5 rounded bg-emerald-100 text-[#14532D] font-bold">${bn ? "ক্যাশ:" : "Cached:"} ${escapeHtml(lastCachedLabel)}</span>` : ""}
              </div>
            </div>

            ${selectedCoords ? `
              <div class="text-[11px] font-bold text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <span>📌 ${bn ? "সঠিক নির্বাচিত স্থানাঙ্ক:" : "Active Search Coordinates:"} ${Number(selectedCoords.lat).toFixed(5)}, ${Number(selectedCoords.lng).toFixed(5)} (${escapeHtml(selectedCoords.label || "Map Point")})</span>
                <button type="button" data-wf-clear-selected-point="1" class="text-[10px] font-extrabold underline text-sky-950">
                  ${bn ? "স্থানাঙ্ক মুছুন" : "Clear Point"}
                </button>
              </div>
            ` : (apiRes?.needsLocationSelection ? `
              <div class="text-[11px] text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                ℹ️ ${bn
                  ? "একটি পিন কোড পুরো ডাক এলাকা নির্দেশ করে — সঠিক দূরত্ব ও দোকানের জন্য নিচ থেকে আপনার গ্রাম/পোস্ট অফিস বেছে নিন অথবা 'ম্যাপে অবস্থান বাছুন' বোতামে ক্লিক করুন।"
                  : "A PIN Code represents a postal area rather than an exact village centre. Select your village/Post Office below or click 'Pick on Map' to refine your exact search coordinates."}
              </div>
            ` : "")}

            ${postOffices.length ? `
              <div class="space-y-1.5">
                <div class="text-[11px] font-bold text-[#496052]">
                  ${bn ? "আপনার গ্রাম / পোস্ট অফিস নির্বাচন করুন (India Post):" : "Select Village / Post Office Locality (India Post):"}
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${postOffices.slice(0, 10).map((po) => `
                    <button
                      type="button"
                      data-wf-select-locality="${escapeHtml(po)}"
                      class="px-2.5 py-1.5 min-h-[34px] rounded-lg text-[11px] font-bold transition-colors ${
                        selectedLocality === po
                          ? "bg-[#14532D] text-white"
                          : "bg-white border border-[#CDE0D3] text-[#14532D] hover:bg-[#DCFCE7]"
                      }"
                    >📍 ${escapeHtml(po)}</button>
                  `).join("")}
                </div>
              </div>
            ` : ""}
          </div>
        ` : ""}

        <!-- Quick West Bengal District & Locality PIN Chips -->
        <div class="space-y-1.5">
          <div class="text-[11px] font-bold text-[#496052]">
            ${bn ? "পশ্চিমবঙ্গের প্রধান এলাকা ও কৃষি জেলার যাচাইকৃত পিন কোড:" : "Quick West Bengal Locations (Midnapore, Chandrakona, Ghatal, Kharagpur, Tamluk, Burdwan, Bankura, Siliguri & more):"}
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${WEST_BENGAL_PIN_HUBS.slice(0, 12).map((h) => `
              <button
                type="button"
                data-wf-quick-pin="${escapeHtml(h.pin)}"
                class="px-2.5 py-1.5 min-h-[34px] rounded-lg text-[11px] font-bold transition-colors ${
                  activePin === h.pin ? "bg-[#14532D] text-white" : "bg-[#F4F9F5] border border-[#CDE0D3] text-[#14532D] hover:bg-[#DCFCE7]"
                }"
              >${escapeHtml(h.pin)} • ${escapeHtml(bn ? h.areaBn : h.areaEn)}</button>
            `).join("")}
          </div>
        </div>

        <!-- Dedicated Selectable Cards for Exactly the 6 Nearby Services Shop Categories -->
        <div data-wf-nearby-cat-grid="1" class="space-y-2.5 pt-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-xs font-extrabold text-[#14532D]">
                ${bn ? "দোকানের বিভাগ নির্বাচন করুন (৬টি বিভাগ):" : "Select a Nearby Services Category (6 Shop Categories):"}
              </div>
              <div class="text-[11px] text-[#496052]">
                ${hasAreaFilter
                  ? (bn
                      ? `সক্রিয় অনুসন্ধানে মোট ${formatShopCountLabel(totalDisplayedAcross6, true)} (Firestore ডিরেক্টরি: ${filtered.firestoreMatchCount ?? 0}${filtered.liveOsmMatchCount ? ` • লাইভ OSM: ${filtered.liveOsmMatchCount}` : ""})`
                      : `Found ${formatShopCountLabel(totalDisplayedAcross6, false)} in active search (Shared Firestore Directory: ${filtered.firestoreMatchCount ?? 0}${filtered.liveOsmMatchCount ? ` • Live OSM: ${filtered.liveOsmMatchCount}` : ""})`)
                  : (bn
                      ? `প্রকাশিত Firestore ডিরেক্টরিতে মোট ${formatShopCountLabel(directoryCounts.totalPublished, true)} • পিন কোড, জেলা, গ্রাম বা দোকানের নাম দিয়ে খুঁজুন`
                      : `Shared Firestore Directory: ${formatShopCountLabel(directoryCounts.totalPublished, false)} • Search by Shop Name, Category, Village/Locality, District, or PIN Code`)}
              </div>
            </div>
            <button type="button" data-wf-nearby-cat="ALL" class="px-3 py-1.5 min-h-[34px] rounded-xl text-[11px] font-extrabold transition-colors ${
              category === "ALL" ? "bg-[#14532D] text-white shadow-sm" : "bg-[#F4F9F5] border border-[#CDE0D3] text-[#14532D] hover:bg-[#DCFCE7]"
            }">
              ${bn
                ? `সব ৬টি বিভাগ — ${formatShopCountLabel(totalDisplayedAcross6, true)}`
                : `All 6 Categories — ${formatShopCountLabel(totalDisplayedAcross6, false)}`}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${NEARBY_SERVICE_CATEGORIES.map((c) => {
              const isSelected = category === c.key;
              const publishedDirCount = directoryCounts.byCategory?.[c.key] ?? 0;
              const areaMatchCount = filtered.categoryCounts?.[c.key] ?? 0;
              const displayCount = hasAreaFilter ? areaMatchCount : publishedDirCount;
              const countLabel = formatShopCountLabel(displayCount, bn);
              return `
                <button
                  type="button"
                  data-wf-nearby-cat="${escapeHtml(c.key)}"
                  data-wf-nearby-cat-card="${escapeHtml(c.key)}"
                  data-wf-cat-published-count="${publishedDirCount}"
                  data-wf-cat-display-count="${displayCount}"
                  aria-pressed="${isSelected ? "true" : "false"}"
                  class="text-left p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-2 min-h-[108px] ${
                    isSelected
                      ? "bg-[#14532D] border-[#14532D] text-white shadow-md"
                      : "bg-white border-[#D9EAE0] hover:border-[#15803D] hover:bg-[#F8FBF8] text-[#132219]"
                  }"
                >
                  <div class="flex items-start justify-between gap-2">
                    <span class="text-xl leading-none" aria-hidden="true">${c.icon}</span>
                    <div class="flex flex-wrap items-center justify-end gap-1">
                      <span data-wf-cat-count-badge="${escapeHtml(c.key)}" class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                        isSelected ? "bg-white/20 text-white" : (displayCount > 0 ? "bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]" : "bg-slate-100 text-slate-600 border border-slate-200")
                      }">${escapeHtml(countLabel)}</span>
                      ${hasAreaFilter && publishedDirCount > 0 && publishedDirCount !== displayCount ? `
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isSelected ? "bg-amber-300/25 text-amber-100" : "bg-indigo-50 text-indigo-900 border border-indigo-200"
                        }">${publishedDirCount} ${bn ? "ডিরেক্টরি" : "dir"}</span>
                      ` : ""}
                    </div>
                  </div>
                  <div class="space-y-0.5">
                    <div class="text-xs sm:text-sm font-extrabold leading-snug">
                      ${escapeHtml(bn ? c.bn : c.en)} <span class="font-bold ${isSelected ? "text-[#DCFCE7]" : "text-[#15803D]"}">— ${escapeHtml(countLabel)}</span>
                    </div>
                    <div class="text-[10px] leading-snug ${isSelected ? "text-[#DCFCE7]" : "text-[#496052]"}">${escapeHtml(bn ? c.descBn : c.descEn)}</div>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>

        ${activeCategoryMeta ? `
          <div data-wf-active-cat-banner="${escapeHtml(activeCategoryMeta.key)}" class="rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="font-extrabold text-[#14532D]">
              ${activeCategoryMeta.icon} ${bn ? `নির্বাচিত বিভাগ: ${escapeHtml(activeCategoryMeta.bn)}` : `Viewing Category: ${escapeHtml(activeCategoryMeta.en)}`}
              <span class="font-bold text-[#15803D]">— ${escapeHtml(formatShopCountLabel(filtered.allResults.length, bn))}${hasAreaFilter ? (bn ? ` (${radiusKm} কিমি এলাকায়)` : ` in current search`) : (bn ? " (প্রকাশিত ডিরেক্টরি)" : " in published directory")}</span>
            </div>
            <button type="button" data-wf-nearby-cat="ALL" class="px-2.5 py-1 rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] text-[11px] font-extrabold">
              ${bn ? "সব ৬টি বিভাগ দেখুন" : "Show All 6 Categories"}
            </button>
          </div>
        ` : ""}

        <div class="flex flex-col sm:flex-row gap-2.5">
          <input
            id="wfNearbySearch"
            type="search"
            value="${escapeHtml(search)}"
            placeholder="${activeCategoryMeta
              ? (bn ? `${activeCategoryMeta.bn} খুঁজুন (নাম, গ্রাম/এলাকা, জেলা বা পিন কোড)...` : `Search ${activeCategoryMeta.en} by name, village/locality, district, or PIN Code...`)
              : (bn ? "দোকানের নাম, বিভাগ (যেমন Fertilizer Shop), গ্রাম/এলাকা, জেলা (যেমন Chandrakona) বা পিন কোড (721102) দিয়ে খুঁজুন..." : "Search by shop name, category (e.g. Fertilizer Shop), village/locality, district (e.g. Chandrakona), or PIN Code (e.g. 721102)...")}"
            class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white"
          />
          ${isWomenDash ? `
            <select
              id="wfNearbyDistrictFilter"
              aria-label="${bn ? "জেলা ফিল্টার" : "Filter by District"}"
              class="sm:w-56 px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-xs font-bold text-[#14532D] bg-white"
            >
              <option value="ALL">${bn ? "সকল জেলা (All Districts)" : "All Districts"}</option>
              ${availableDistricts.map((d) => `<option value="${escapeHtml(d)}" ${districtFilter === d ? "selected" : ""}>${escapeHtml(d)}</option>`).join("")}
            </select>
          ` : ""}
        </div>
      </div>

      <!-- INTERACTIVE LEAFLET.JS + OPENSTREETMAP MAP VIEW -->
      ${viewMode === "MAP" ? `
        <section data-wf-nearby-map="1" class="gv-card p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-extrabold text-[#14532D]">
                🗺️ ${bn ? `ইন্টারঅ্যাক্টিভ ম্যাপ ভিউ (${radiusKm} কিমি ব্যাসার্ধ • Leaflet.js + OpenStreetMap)` : `Interactive Map View (${radiusKm} km radius • Leaflet.js + OpenStreetMap)`}
              </h4>
              <p class="text-[11px] text-[#496052]">
                ${bn
                  ? `ম্যাপে যেকোনো স্থানে ক্লিক করে আপনার সঠিক অবস্থান নির্বাচন করুন। ম্যাপে ${mappedShopsCount}টি দোকান দেখানো হচ্ছে।`
                  : `Click anywhere on the map to set your exact search location. Showing ${mappedShopsCount} mapped shop(s).`}
              </p>
            </div>
            ${selectedDirUrl ? `
              <a href="${escapeHtml(selectedDirUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
                🧭 ${bn ? "OpenStreetMap দিকনির্দেশ ↗" : "OSM Directions ↗"}
              </a>
            ` : ""}
          </div>

          ${isWomenDash && nb.pickingLocationForForm ? `
            <div data-wf-form-map-pick-banner="1" class="rounded-xl bg-sky-50 border border-sky-300 px-3.5 py-2.5 text-xs font-extrabold text-sky-950">
              📌 ${bn
                ? "দোকানের অবস্থান নির্ধারণ মোড সক্রিয়: ম্যাপে দোকানের সঠিক স্থানে ক্লিক করুন — স্থানাঙ্ক স্বয়ংক্রিয়ভাবে ফর্মে বসে যাবে।"
                : "Shop Location Picker Active: Click the shop's exact spot on the map below to automatically fill Latitude & Longitude in the form."}
            </div>
          ` : ""}

          <div class="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#475569]">
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-[#22C55E] border border-[#14532D]"></span>${bn ? "অ্যাডমিন যাচাইকৃত" : "Admin Verified"}</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-[#38BDF8] border border-[#0369A1]"></span>${bn ? "স্বয়ংক্রিয় আবিষ্কৃত (OSM)" : "Automatically Discovered (OSM)"}</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-[#3B82F6] border border-[#1D4ED8]"></span>${bn ? "নির্বাচিত অবস্থান" : "Search Centre"}</span>
          </div>

          <div
            id="wfNearbyLeafletMap"
            data-wf-leaflet-map="nearby"
            class="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-[#CDE0D3] bg-[#EDF4EE] relative z-0 cursor-crosshair"
          >
            ${osmEmbed ? `
              <iframe
                src="${escapeHtml(osmEmbed)}"
                title="${bn ? "নিকটবর্তী পরিষেবা ম্যাপ" : "Nearby Services OpenStreetMap"}"
                class="w-full h-full"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
              ></iframe>
            ` : `
              <div class="w-full h-full flex items-center justify-center p-6 text-center text-xs font-bold text-[#14532D]">
                ${bn
                  ? "ম্যাপে অবস্থান দেখতে উপরে পিন কোড খুঁজুন অথবা ম্যাপ লোড হওয়ার পর যেকোনো স্থানে ক্লিক করুন।"
                  : "Enter a 6-digit PIN Code above or click anywhere on the interactive map to discover nearby shops."}
              </div>
            `}
          </div>

          <p class="text-[10px] text-[#64748B]">
            ${bn
              ? "ম্যাপ টাইল ও রাউটিং: © OpenStreetMap contributors (OSRM)। সম্পূর্ণ ফ্রি ওপেন ডেটা।"
              : "Map tiles & routing: © OpenStreetMap contributors (FOSSGIS OSRM). 100% free open data."}
          </p>
        </section>
      ` : ""}

      <!-- RESULTS LIST (OR AUTH/DIRECTORY LOADING OR EXACT HONEST EMPTY STATE) -->
      ${isWomenDash && (state.authInitializing || state.nearbyDirectoryLoading) && filtered.allResults.length === 0 ? `
        <div data-wf-nearby-loading-card="1" class="gv-card p-6 sm:p-8 text-center space-y-2">
          <div class="text-2xl" aria-hidden="true">⏳</div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${bn ? "নিকটবর্তী দোকানের ডিরেক্টরি লোড হচ্ছে..." : "Loading Nearby Services directory..."}
          </h4>
          <p class="text-xs text-[#475569] max-w-xl mx-auto">
            ${bn
              ? "অনুগ্রহ করে এক মুহূর্ত অপেক্ষা করুন — আপনার সাইন-ইন ও Firestore ডিরেক্টরি সংযুক্ত হচ্ছে।"
              : "Please wait a moment while authentication initializes and saved Firestore shops load."}
          </p>
        </div>
      ` : filtered.allResults.length === 0 ? `
        <div data-wf-nearby-empty="1" class="gv-card p-6 sm:p-8 text-center space-y-3">
          <div class="text-2xl" aria-hidden="true">📍</div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${escapeHtml(bn ? EMPTY_AREA_MESSAGE_BN : EMPTY_AREA_MESSAGE_EN)}
          </h4>
          <p class="text-xs text-[#475569] max-w-xl mx-auto leading-relaxed">
            ${bn
              ? "আমরা কখনোই ভুয়া দোকানের নাম, ঠিকানা, ফোন নম্বর বা স্থানাঙ্ক তৈরি করি না। ব্যাসার্ধ বাড়িয়ে দেখুন বা প্রকৃত স্থানীয় দোকান জমা দিন।"
              : "Guru Ji Vision strictly uses real OpenStreetMap tags and Admin-verified records — never fabricated shops, phone numbers, or ratings."}
          </p>
          <div class="flex flex-wrap justify-center gap-2 pt-1">
            ${isFarmerDash && (activePin || selectedCoords) ? `
              <button type="button" data-wf-nearby-retry="1" ${retryWaitSec > 0 ? "disabled" : ""} class="min-h-[42px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-extrabold">
                🔄 ${retryWaitSec > 0 ? (bn ? `অপেক্ষা করুন (${retryWaitSec}s)` : `Retry in ${retryWaitSec}s`) : (bn ? "পুনরায় খুঁজুন" : "Retry Discovery")}
              </button>
            ` : ""}
            ${nextRadius ? `
              <button type="button" data-wf-nearby-radius="${nextRadius}" class="min-h-[42px] px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-extrabold">
                🔎 ${bn ? `ব্যাসার্ধ ${nextRadius} কিমি করুন` : `Expand Search to ${nextRadius} km`}
              </button>
            ` : ""}
            <button type="button" data-wf-toggle-nearby-submit="1" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
              + ${bn ? "স্থানীয় দোকান যোগ করুন" : "Submit a Local Shop"}
            </button>
          </div>
        </div>
      ` : `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-extrabold text-[#14532D]">
              ${bn
                ? `মোট ${filtered.allResults.length}টি দোকান দেখানো হচ্ছে`
                : `Showing ${filtered.allResults.length} shop(s)`}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              ${nextRadius ? `
                <button type="button" data-wf-nearby-radius="${nextRadius}" class="px-3 py-1.5 min-h-[36px] rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-extrabold">
                  + ${bn ? `${nextRadius} কিমি দেখুন` : `Expand to ${nextRadius} km`}
                </button>
              ` : ""}
              <button type="button" data-wf-toggle-nearby-submit="1" class="px-3.5 py-2 min-h-[38px] rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                + ${bn ? "স্থানীয় দোকান যোগ করুন" : "Submit a Local Shop"}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${filtered.allResults.map((item) => renderNearbyBusinessCard(item, bn, viewMode, originCoords, { isWomenDash, isSignedIn: Boolean(state.user), isAdmin: Boolean(state.isAdmin) })).join("")}
          </div>
        </div>
      `}

      <!-- Submitter's Own Pending Unverified Submissions (Legacy / Non-Women Farmer view only) -->
      ${!isWomenDash && filtered.myPendingResults.length ? `
        <section class="gv-card p-4 sm:p-5 border-amber-300 bg-amber-50/50 space-y-3">
          <div class="text-xs sm:text-sm font-extrabold text-amber-950">
            ⏳ ${bn ? `আপনার জমা দেওয়া তালিকা (${filtered.myPendingResults.length}) — অ্যাডমিন পর্যালোচনার অপেক্ষায়` : `Your Private Pending Submissions (${filtered.myPendingResults.length}) — Pending Admin Review`}
          </div>
          <p class="text-[11px] text-amber-900">
            ${bn ? "অ্যাডমিন অনুমোদন ও প্রকাশ না করা পর্যন্ত এগুলো ব্যক্তিগত থাকবে।" : "Protected by Firestore security rules: only you and authorized Admins can view pending entries until approved & published."}
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${filtered.myPendingResults.map((item) => renderNearbyBusinessCard(item, bn, "LIST", null, { isWomenDash: false, isSignedIn: Boolean(state.user) })).join("")}
          </div>
        </section>
      ` : ""}

      <!-- Contributor Submission & Location Update Form -->
      ${showSubmitForm ? renderNearbyContributorForm(state, lang, activePin, isWomenDash) : ""}

      <!-- Transparent Free Data Sources Info -->
      <details class="gv-card p-4 text-xs text-[#496052]">
        <summary class="font-extrabold text-[#14532D] cursor-pointer">
          ℹ️ ${bn ? "১০০% ফ্রি তথ্যের উৎস ও যাচাইকরণ নীতি (India Post + OpenStreetMap Overpass)" : "100% Free Data Sources & Verification Policy (India Post + OpenStreetMap Overpass)"}
        </summary>
        <div class="mt-2.5 space-y-1.5 leading-relaxed">
          <p>${bn
            ? "এই সিস্টেমটি সম্পূর্ণ ফ্রি India Post পিন কোড API, OpenStreetMap Nominatim, OpenStreetMap Overpass API, Leaflet.js ম্যাপ এবং অ্যাডমিন-পরিচালিত Firestore ডিরেক্টরি ব্যবহার করে। কোনো পেইড API কী প্রয়োজন নেই।"
            : "Runs 100% on free services: India Post PIN Code API, OpenStreetMap Nominatim, OpenStreetMap Overpass API, Leaflet.js + OSM OSRM routing, and our Admin-managed Firestore directory. No paid API keys or subscriptions required."}</p>
          <p>${bn
            ? "দোকানের বিভাগ শুধুমাত্র প্রকৃত OpenStreetMap ট্যাগ (amenity=pharmacy, shop=agrarian, agrarian=fertilizer/seed/pesticide/tools, shop=supermarket/convenience/grocery/tractor) অথবা অ্যাডমিন যাচাইকরণের ভিত্তিতে দেখানো হয়।"
            : "Categories are mapped strictly from verified OpenStreetMap tags or explicit Admin edits — never guessed from shop names. Missing fields are always clearly shown as 'Not Available'."}</p>
        </div>
      </details>
    </div>
  `;
}

function renderNearbyBusinessCard(item, bn, viewMode, originCoords, { isWomenDash = true, isSignedIn = false, isAdmin = false } = {}) {
  const badge = getVerificationBadgeMeta(item.verificationStatus);
  const sourceBadge = getShopSourceBadgeMeta(item);
  const categories = Array.isArray(item.categories) && item.categories.length
    ? item.categories
    : [item.category].filter(Boolean);
  const hasCoords = isValidIndiaCoordinate(item.lat, item.lng);
  const gmapsDirUrl = safeUrl(buildGoogleMapsDirectionsUrl(item, originCoords));
  const gmapsUrl = safeUrl(buildGoogleMapsSearchUrl(item));
  const dirUrl = hasCoords ? safeUrl(buildDirectionsUrl(item, originCoords)) : "";
  const websiteUrl = item.website ? safeUrl(item.website) : "";
  const cleanTel = String(item.phone || "").replace(/[^+\d]/g, "");
  const openStatus = evaluateOpeningHoursStatus(item.openingHours);

  const addressText = formatDisplayField(item.address || item.locality, bn);
  const localityText = formatDisplayField(item.locality || item.area, bn);
  const districtText = formatDisplayField(item.district, bn);
  const pinText = formatDisplayField(item.pinCode, bn);
  const coordsText = hasCoords
    ? `${Number(item.lat).toFixed(5)}, ${Number(item.lng).toFixed(5)}`
    : formatDisplayField("", bn);
  const distanceText =
    item.distanceKm !== null && item.distanceKm !== undefined
      ? `~${item.distanceKm} km`
      : formatDisplayField("", bn);
  const phoneText = formatDisplayField(item.phone, bn);
  const hoursText = formatDisplayField(item.openingHours, bn);
  const dataSourceText = formatDisplayField(item.dataSource, bn);
  const lastUpdatedText = formatSyncTimestamp(
    item.lastVerifiedDate || item.sourceUpdatedAt || item.lastSyncedAt || item.updatedAt,
    bn
  );

  return `
    <article data-wf-nearby-card="${escapeHtml(item.id || "")}" data-wf-source-kind="${escapeHtml(sourceBadge.kind)}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(badge.cls)}">
            ${escapeHtml(bn ? badge.bn : badge.en)}
          </span>
          <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(sourceBadge.cls)}">
            ${escapeHtml(bn ? sourceBadge.bn : sourceBadge.en)}
          </span>
          ${openStatus.known ? `
            <span data-wf-open-status="${openStatus.isOpen ? "OPEN" : "CLOSED"}" class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${
              openStatus.isOpen
                ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }">
              ${openStatus.isOpen ? "●" : "○"} ${escapeHtml(bn ? openStatus.labelBn : openStatus.labelEn)}
            </span>
          ` : ""}
          ${categories.map((catKey) => {
            const cat = NEARBY_SERVICE_CATEGORY_MAP[catKey] || { en: catKey, bn: catKey, icon: "📍" };
            return `
              <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-bold">
                ${cat.icon} ${escapeHtml(bn ? cat.bn : cat.en)}
              </span>
            `;
          }).join("")}
        </div>

        <div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#132219] leading-snug">
            ${escapeHtml(bn && item.nameBn ? item.nameBn : (item.name || "Not Available"))}
          </h4>
          ${item.nameBn && item.nameBn !== item.name ? `<div class="text-xs text-[#496052]">${escapeHtml(bn ? item.name : item.nameBn)}</div>` : ""}
        </div>

        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] bg-[#F8FBF8] border border-[#E2ECE5] rounded-xl p-3">
          ${item.ownerName ? `
            <div class="sm:col-span-2">
              <dt class="inline font-extrabold text-[#14532D]">👤 ${bn ? "মালিকের নাম:" : "Owner:"}</dt>
              <dd class="inline text-[#334155]"> ${escapeHtml(item.ownerName)}</dd>
            </div>
          ` : ""}
          <div class="sm:col-span-2">
            <dt class="inline font-extrabold text-[#14532D]">📍 ${bn ? "ঠিকানা:" : "Address:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(addressText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">${bn ? "এলাকা / গ্রাম:" : "Locality:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(localityText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">${bn ? "জেলা:" : "District:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(districtText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">${bn ? "পিন কোড:" : "PIN Code:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(pinText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">${bn ? "স্থানাঙ্ক:" : "Lat / Lng:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(coordsText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">📏 ${bn ? "দূরত্ব:" : "Distance:"}</dt>
            <dd class="inline font-bold text-[#14532D]"> ${escapeHtml(distanceText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">📞 ${bn ? "ফোন:" : "Contact:"}</dt>
            <dd class="inline text-[#334155]">
              ${item.phone && cleanTel
                ? `<a href="tel:${escapeHtml(cleanTel)}" class="underline font-bold text-[#14532D]">${escapeHtml(item.phone)}</a>`
                : escapeHtml(phoneText)}
            </dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">🌐 ${bn ? "ওয়েবসাইট:" : "Website:"}</dt>
            <dd class="inline text-[#334155]">
              ${websiteUrl
                ? `<a href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer" class="underline font-bold text-sky-800">Open Link ↗</a>`
                : escapeHtml(formatDisplayField("", bn))}
            </dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="inline font-extrabold text-[#14532D]">🕒 ${bn ? "খোলার সময়:" : "Opening Hours:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(hoursText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#496052]">${bn ? "তথ্যের উৎস:" : "Data Source:"}</dt>
            <dd class="inline text-[#475569]"> ${escapeHtml(dataSourceText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#496052]">${bn ? "সর্বশেষ আপডেট:" : "Last Updated:"}</dt>
            <dd class="inline text-[#475569]"> ${escapeHtml(lastUpdatedText)}</dd>
          </div>
        </dl>

        ${item.notes ? `<p class="text-[11px] text-[#496052]">${escapeHtml(item.notes)}</p>` : ""}
      </div>

      <div class="flex flex-wrap gap-2 pt-2 border-t border-[#EDF4EE]">
        ${gmapsDirUrl ? `
          <a href="${escapeHtml(gmapsDirUrl)}" data-wf-google-maps-dir="1" target="_blank" rel="noopener noreferrer" class="flex-1 min-h-[40px] inline-flex items-center justify-center px-3 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
            🧭 ${bn ? "Google Maps দিকনির্দেশ ↗" : "Google Maps Directions ↗"}
          </a>
        ` : ""}
        ${gmapsUrl ? `
          <a href="${escapeHtml(gmapsUrl)}" data-wf-google-maps-link="1" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center justify-center px-3 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
            📍 ${bn ? "Maps দেখুন ↗" : "View Map ↗"}
          </a>
        ` : ""}
        ${hasCoords && dirUrl ? `
          <button type="button" data-wf-focus-map="${escapeHtml(item.id || "")}" class="min-h-[40px] px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-extrabold">
            🗺️ ${viewMode === "MAP" ? (bn ? "ম্যাপে দেখুন" : "Focus Map") : (bn ? "ম্যাপ" : "Map")}
          </button>
        ` : ""}
        ${isWomenDash && isSignedIn && item.sourceTag === "FIRESTORE_PUBLISHED" && item.id && (isAdmin || !item.hasAdminOverrides) ? `
          <button type="button" data-wf-edit-shop="${escapeHtml(item.id)}" class="min-h-[40px] px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-xs font-extrabold">
            ✏️ ${bn ? "তথ্য / অবস্থান আপডেট" : "Update Details / Location"}
          </button>
        ` : ""}
        ${!gmapsDirUrl && !gmapsUrl && !dirUrl ? `
          <span class="flex-1 min-h-[40px] inline-flex items-center justify-center px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-[11px] font-bold">
            🗺️ ${bn ? "ম্যাপ / দিকনির্দেশ: সঠিক স্থানাঙ্ক বা ঠিকানা উপলব্ধ নয়" : "Map &amp; Directions: Not available"}
          </span>
        ` : ""}
      </div>
    </article>
  `;
}

function renderNearbyContributorForm(state, lang, activePin, isWomenDash = true) {
  const bn = lang === "BN";
  const nb = state.womenNearby || {};
  const editId = isWomenDash ? (nb.editingShopId || "") : "";
  const draft = isWomenDash && nb.editingShopDraft && typeof nb.editingShopDraft === "object"
    ? nb.editingShopDraft
    : {};
  const defaultPin = draft.pinCode || activePin || "";
  const defaultDistrict = draft.district || nb.apiResult?.postal?.district || "";
  const defaultCategory = draft.category || (nb.category && nb.category !== "ALL" ? nb.category : NEARBY_SERVICE_CATEGORIES[0].key);
  const latVal = draft.lat !== undefined && draft.lat !== null ? String(draft.lat) : "";
  const lngVal = draft.lng !== undefined && draft.lng !== null ? String(draft.lng) : "";

  return `
    <section data-wf-shop-submit-section="1" class="gv-card p-5 border-2 border-[#14532D]/30 space-y-3 animate-fade-up">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${editId
              ? (bn ? "স্থানীয় দোকানের তথ্য ও অবস্থান আপডেট করুন" : "Update Local Shop Details & Location")
              : (bn ? "স্থানীয় দোকান যোগ করুন (Submit a Local Shop)" : "Submit a Local Shop")}
          </h4>
          <p class="text-[11px] text-[#496052]">
            ${bn
              ? "সাইন-ইন করা যেকোনো ব্যবহারকারী সরাসরি স্থানীয় দোকান যোগ করতে বা তথ্য ও অবস্থান আপডেট করতে পারবেন। Firestore-এ সংরক্ষণের সাথে সাথেই দোকানটি শেয়ার্ড ডিরেক্টরিতে দেখা যাবে।"
              : "Any signed-in user can add a local shop or update shop details and location directly. Saved shops appear immediately in the shared Nearby Services directory."}
          </p>
        </div>
        <button type="button" data-wf-toggle-nearby-submit="1" class="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold">✕</button>
      </div>

      ${state.authInitializing ? `
        <div data-wf-form-auth-loading="1" class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-[#14532D]">
          ⏳ ${bn ? "আপনার সাইন-ইন অবস্থা যাচাই করা হচ্ছে..." : "Checking your sign-in session..."}
        </div>
      ` : !state.user ? `
        <div class="rounded-xl bg-amber-50 border border-amber-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="font-bold text-amber-950">${bn ? "দোকান যোগ বা আপডেট করতে অনুগ্রহ করে সাইন ইন করুন।" : "Please sign in with your account to submit or update a local shop."}</span>
          <button type="button" data-action="open-auth" class="px-3.5 py-2 rounded-xl bg-[#14532D] text-white font-extrabold">${bn ? "সাইন ইন করুন" : "Sign In"}</button>
        </div>
      ` : `
        <form id="wfNearbySubmitForm" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input id="wfNbEditId" type="hidden" value="${escapeHtml(editId)}" />
          <input id="wfNbName" type="text" required minlength="2" maxlength="140" value="${escapeHtml(draft.name || "")}" placeholder="${bn ? "দোকান বা পরিষেবার নাম *" : "Shop / Service Name *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="wfNbNameBn" type="text" maxlength="180" value="${escapeHtml(draft.nameBn || "")}" placeholder="${bn ? "বাংলা নাম (ঐচ্ছিক)" : "Bengali Name (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <select id="wfNbCategory" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${NEARBY_SERVICE_CATEGORIES.map((c) => `<option value="${escapeHtml(c.key)}" ${defaultCategory === c.key ? "selected" : ""}>${escapeHtml(bn ? c.bn : c.en)}</option>`).join("")}
          </select>
          <input id="wfNbOwnerName" type="text" maxlength="100" value="${escapeHtml(draft.ownerName || "")}" placeholder="${bn ? "মালিকের নাম (ঐচ্ছিক)" : "Owner Name (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="wfNbPhone" type="tel" maxlength="32" value="${escapeHtml(draft.phone || "")}" placeholder="${bn ? "মোবাইল নম্বর (ঐচ্ছিক)" : "Mobile Number (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfNbPin" type="text" inputmode="numeric" required maxlength="6" pattern="[1-9][0-9]{5}" value="${escapeHtml(defaultPin)}" placeholder="${bn ? "৬ সংখ্যার পিন কোড * (যেমন: 721102)" : "6-Digit PIN Code * (e.g., 721102)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm font-bold" />
          <input id="wfNbAddress" type="text" required minlength="3" maxlength="280" value="${escapeHtml(draft.address || "")}" placeholder="${bn ? "সম্পূর্ণ ঠিকানা (গ্রাম/রাস্তা/বাজার) *" : "Full Address (Village / Market / Road) *"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="wfNbArea" type="text" maxlength="120" value="${escapeHtml(draft.area || draft.locality || "")}" placeholder="${bn ? "গ্রাম / এলাকা (Village / Locality)" : "Village / Locality (e.g., Chandrakona)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfNbDistrict" type="text" required minlength="2" maxlength="80" value="${escapeHtml(defaultDistrict)}" placeholder="${bn ? "জেলা * (যেমন: Paschim Medinipur)" : "District * (e.g., Paschim Medinipur)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <div class="sm:col-span-2 rounded-xl bg-[#F8FBF8] border border-[#D9EAE0] p-3 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold text-[#14532D]">
                📍 ${bn ? "দোকানের প্রকৃত স্থানাঙ্ক (ঐচ্ছিক — ম্যাপ ও দিকনির্দেশের জন্য)" : "Actual Shop Location Coordinates (Optional — for Map Marker & Directions)"}
              </span>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" id="wfNbUseGpsForShopBtn" class="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-extrabold">
                  📍 ${bn ? "বর্তমান অবস্থান ব্যবহার করুন" : "Use My Current Location"}
                </button>
                <button type="button" id="wfNbPickMapForShopBtn" class="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-[11px] font-extrabold">
                  📌 ${bn ? "ম্যাপে অবস্থান বাছুন" : "Pick Shop Location on Map"}
                </button>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input id="wfNbLat" type="number" step="any" min="6" max="38" value="${escapeHtml(latVal)}" placeholder="${bn ? "অক্ষাংশ / Latitude (ঐচ্ছিক, যেমন 22.425)" : "Latitude (optional, e.g., 22.425)"}" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
              <input id="wfNbLng" type="number" step="any" min="67" max="98" value="${escapeHtml(lngVal)}" placeholder="${bn ? "দ্রাঘিমাংশ / Longitude (ঐচ্ছিক, যেমন 87.319)" : "Longitude (optional, e.g., 87.319)"}" class="px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs bg-white" />
            </div>
          </div>
          <input id="wfNbNotes" type="text" maxlength="500" value="${escapeHtml(draft.notes || "")}" placeholder="${bn ? "অতিরিক্ত তথ্য / সময়সূচি (ঐচ্ছিক)" : "Services / Timings / Notes (optional)"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <div class="sm:col-span-2 flex flex-wrap gap-2">
            <button type="submit" class="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold">
              ${editId
                ? (bn ? "দোকানের তথ্য ও অবস্থান আপডেট করুন" : "Update Shop Details & Location")
                : (bn ? "দোকান সংরক্ষণ ও প্রকাশ করুন" : "Save & Publish Shop")}
            </button>
            ${editId ? `
              <button type="button" data-wf-cancel-shop-edit="1" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold">
                ${bn ? "বাতিল" : "Cancel"}
              </button>
            ` : ""}
          </div>
        </form>
      `}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// 2. DEDICATED SHG SEARCH SUB-VIEW (PIN, VILLAGE, BLOCK, DISTRICT + MAP/LIST)
// ----------------------------------------------------------------------------
export function renderWomenShgDiscoverySubView(state, lang) {
  const bn = lang === "BN";
  const nb = state.womenNearby || {};
  const shgPin = nb.shgPin || "";
  const shgDistrict = nb.shgDistrict || "ALL";
  const shgBlock = nb.shgBlock || "";
  const shgVillage = nb.shgVillage || "";
  const shgSearch = nb.shgSearch || "";
  const shgViewMode = nb.shgViewMode === "MAP" ? "MAP" : "LIST";
  const showShgSubmit = Boolean(nb.showShgSubmitForm);
  const gpsCoords = nb.gpsCoords || null;

  const verifiedShgs = (state.shgDirectoryListings || []).filter(
    (x) => x.verificationStatus === "ADMIN_VERIFIED" && x.published
  );
  const validPin = validatePinCode(shgPin);
  const surroundingPins = validPin.valid
    ? getSurroundingPinSuggestions(validPin.pin, verifiedShgs, shgDistrict !== "ALL" ? shgDistrict : "")
    : [];

  const filtered = filterShgListings({
    verifiedShgs: state.shgDirectoryListings || [],
    myPendingShgs: state.myPendingShgListings || [],
    pinCode: validPin.valid ? validPin.pin : "",
    surroundingPins,
    district: shgDistrict,
    block: shgBlock,
    village: shgVillage,
    search: shgSearch,
    userCoords: gpsCoords
  });

  const wbDistricts = Array.from(
    new Set([
      ...WEST_BENGAL_PIN_HUBS.map((h) => h.district),
      ...verifiedShgs.map((s) => s.district).filter(Boolean)
    ])
  ).sort();

  const mappedShgs = filtered.allShgs.filter((s) => isValidIndiaCoordinate(s.lat, s.lng));
  const selectedShg = mappedShgs.find((s) => s.id === nb.selectedShgMapId) || mappedShgs[0] || null;
  const osmEmbed = selectedShg ? buildOsmEmbedUrl(selectedShg.lat, selectedShg.lng, selectedShg.lat, selectedShg.lng) : "";

  return `
    <div data-wf-section="shg-search" class="space-y-5">
      <div class="rounded-2xl border border-fuchsia-200 bg-gradient-to-r from-[#FDF4FF] via-white to-[#ECFDF5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-fuchsia-800 text-white text-[10px] font-extrabold uppercase tracking-wider">
            ${bn ? "স্বনির্ভর গোষ্ঠী (SHG) অনুসন্ধান • পশ্চিমবঙ্গ" : "Verified SHG Discovery • West Bengal"}
          </span>
          <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
            ${bn ? "নারী স্বনির্ভর গোষ্ঠী (SHG) ও উৎপাদক দল খুঁজুন" : "Self Help Group (SHG) Search — PIN, Village, Block & District"}
          </h3>
          <p class="text-xs text-[#334155] leading-relaxed max-w-2xl">
            ${bn
              ? "পিন কোড, গ্রাম/এলাকা, গ্রাম পঞ্চায়েত, ব্লক ও জেলা অনুযায়ী অ্যাডমিন-যাচাইকৃত নারী স্বনির্ভর গোষ্ঠী (SHG), প্রধান কার্যক্রম, পণ্য/পরিষেবা এবং যাচাইকৃত যোগাযোগ খুঁজুন।"
              : "Search Admin-verified Women Self Help Groups by PIN Code, Village, Block, or District — including Gram Panchayat, verified contact details, main activities, products/services & OpenStreetMap location."}
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button type="button" data-wf-toggle-shg-submit="1" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
            + ${bn ? "SHG নথিভুক্তির আবেদন" : "Submit an SHG"}
          </button>
          ${state.isAdmin ? `
            <button type="button" data-nav="admin" data-open-admin-sub="women-cms" data-open-wcms-section="shg-admin" class="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
              Admin Manage SHGs ↗
            </button>
          ` : ""}
        </div>
      </div>

      <!-- SHG Search Controls: PIN Code, District, Block, Village & Keyword + List/Map Toggle -->
      <div class="gv-card p-4 space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "৬ সংখ্যার পিন কোড" : "PIN Code"}</span>
            <input id="wfShgPinInput" type="text" inputmode="numeric" maxlength="6" value="${escapeHtml(shgPin)}" placeholder="${bn ? "যেমন: 741249" : "e.g., 741249"}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm font-bold bg-white" />
          </label>
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "জেলা (District)" : "District"}</span>
            <select id="wfShgDistrict" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
              <option value="ALL">${bn ? "সকল জেলা" : "All Districts"}</option>
              ${wbDistricts.map((d) => `<option value="${escapeHtml(d)}" ${shgDistrict === d ? "selected" : ""}>${escapeHtml(d)}</option>`).join("")}
            </select>
          </label>
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "ব্লক (Block)" : "Block"}</span>
            <input id="wfShgBlockInput" type="search" value="${escapeHtml(shgBlock)}" placeholder="${bn ? "যেমন: Haringhata, Memari..." : "e.g., Haringhata, Memari..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-[11px] font-bold text-[#496052]">${bn ? "গ্রাম / এলাকা (Village / Locality)" : "Village / Locality"}</span>
            <input id="wfShgVillageInput" type="search" value="${escapeHtml(shgVillage)}" placeholder="${bn ? "গ্রাম বা গ্রাম পঞ্চায়েত..." : "Village or Gram Panchayat..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <input id="wfShgSearchInput" type="search" value="${escapeHtml(shgSearch)}" placeholder="${bn ? "SHG-র নাম, কার্যক্রম, পণ্য বা সরকারি সহায়তা দিয়ে খুঁজুন..." : "Search by SHG name, main activities, products or services..."}" class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          <div class="inline-flex items-center gap-1 bg-[#F8FBF8] border border-[#CDE0D3] p-1 rounded-xl shrink-0">
            <button type="button" data-wf-shg-view="LIST" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold ${shgViewMode === "LIST" ? "bg-fuchsia-800 text-white" : "text-[#14532D]"}">
              ☰ ${bn ? "তালিকা" : "List View"}
            </button>
            <button type="button" data-wf-shg-view="MAP" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold ${shgViewMode === "MAP" ? "bg-fuchsia-800 text-white" : "text-[#14532D]"}">
              🗺️ ${bn ? "ম্যাপ" : "Map View"}
            </button>
          </div>
        </div>
      </div>

      ${shgPin && !validPin.valid ? `
        <div role="alert" class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-800">
          ${escapeHtml(bn ? validPin.errorBn : validPin.errorEn)}
        </div>
      ` : ""}

      ${surroundingPins.length ? `
        <div class="flex flex-wrap items-center gap-1.5 text-xs">
          <span class="font-bold text-[#496052]">${bn ? "একই জেলার অন্যান্য পিন:" : "Same-District PINs:"}</span>
          ${surroundingPins.slice(0, 6).map((sp) => `
            <button type="button" data-wf-shg-quick-pin="${escapeHtml(sp.pin)}" class="px-2.5 py-1 rounded-lg bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] font-extrabold">${escapeHtml(sp.pin)}</button>
          `).join("")}
        </div>
      ` : ""}

      <!-- SHG INTERACTIVE LEAFLET.JS OPENSTREETMAP VIEW -->
      ${shgViewMode === "MAP" ? `
        <section data-wf-shg-map="1" class="gv-card p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-extrabold text-[#14532D]">🗺️ ${bn ? "যাচাইকৃত SHG ম্যাপ (OpenStreetMap)" : "Verified SHG Locations (Leaflet.js + OpenStreetMap)"}</h4>
              <p class="text-[11px] text-[#496052]">
                ${mappedShgs.length
                  ? `${bn ? `ম্যাপে ${mappedShgs.length}টি যাচাইকৃত SHG দেখানো হচ্ছে।` : `Showing ${mappedShgs.length} verified SHG location(s) with coordinates.`}`
                  : (bn ? "বর্তমান ফিল্টারে স্থানাঙ্কযুক্ত কোনো যাচাইকৃত SHG নেই।" : "No verified SHGs with map coordinates match this filter yet.")}
              </p>
            </div>
          </div>
          <div
            id="wfShgLeafletMap"
            data-wf-leaflet-map="shg"
            class="w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-[#CDE0D3] bg-[#EDF4EE] relative z-0"
          >
            ${osmEmbed ? `
              <iframe src="${escapeHtml(osmEmbed)}" title="SHG OpenStreetMap" class="w-full h-full" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
            ` : `
              <div class="w-full h-full flex items-center justify-center p-6 text-center text-xs font-bold text-[#496052]">
                ${bn ? "স্থানাঙ্কযুক্ত যাচাইকৃত SHG যোগ হলে এখানে OpenStreetMap মার্কার দেখা যাবে।" : "Verified SHG locations with coordinates will appear as interactive markers on OpenStreetMap."}
              </div>
            `}
          </div>
        </section>
      ` : ""}

      <!-- Verified SHG Cards OR Honest Empty State -->
      ${filtered.allShgs.length === 0 ? `
        <div data-wf-shg-empty="1" class="gv-card p-6 sm:p-8 text-center space-y-3">
          <div class="text-2xl" aria-hidden="true">🤝</div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${validPin.valid
              ? (bn ? `পিন ${escapeHtml(validPin.pin)}-এ এখনো কোনো অ্যাডমিন-যাচাইকৃত SHG তালিকা নেই` : `No Admin-verified SHG listings are currently available for PIN ${escapeHtml(validPin.pin)}`)
              : (bn ? "আপনার খোঁজার সাথে মিলে এমন কোনো যাচাইকৃত SHG এখনো নেই" : "No verified SHG listings match your filter yet")}
          </h4>
          <p class="text-xs text-[#475569] max-w-xl mx-auto leading-relaxed">
            ${bn
              ? "আমরা কখনোই ভুয়া SHG-র নাম, ঠিকানা বা ফোন নম্বর তৈরি করি না। আপনার গ্রামের স্বীকৃত আনন্দধারা / DAY-NRLM স্বনির্ভর গোষ্ঠীর তথ্য জমা দিন — অ্যাডমিন যাচাই ও অনুমোদনের পর এখানে প্রকাশিত হবে।"
              : "We never fabricate SHG names, addresses, or phone numbers. Submit your recognized Anandadhara / DAY-NRLM Women SHG for Admin approval, or verify village Sanghas via official WBSRLM / DAY-NRLM portals."}
          </p>
          <div class="flex flex-wrap justify-center gap-2">
            <button type="button" data-wf-toggle-shg-submit="1" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
              + ${bn ? "প্রকৃত SHG জমা দিন" : "Submit Verified SHG"}
            </button>
            <a href="https://aajeevika.gov.in/" target="_blank" rel="noopener noreferrer" class="min-h-[42px] inline-flex items-center px-4 py-2 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              DAY-NRLM / Anandadhara Portal ↗
            </a>
          </div>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${filtered.allShgs.map((shg) => renderShgCard(shg, bn, gpsCoords)).join("")}
        </div>
      `}

      ${filtered.myPendingShgs.length ? `
        <section class="gv-card p-4 border-amber-300 bg-amber-50/50 space-y-3">
          <div class="text-xs font-extrabold text-amber-950">
            ⏳ ${bn ? `আপনার জমা দেওয়া SHG (${filtered.myPendingShgs.length}) — অ্যাডমিন অনুমোদনের অপেক্ষায়` : `Your Private Pending SHG Submissions (${filtered.myPendingShgs.length}) — Awaiting Admin Approval`}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${filtered.myPendingShgs.map((shg) => renderShgCard(shg, bn, null)).join("")}
          </div>
        </section>
      ` : ""}

      ${showShgSubmit ? renderShgContributorForm(state, lang, validPin.valid ? validPin.pin : "") : ""}
    </div>
  `;
}

function renderShgCard(shg, bn, originCoords) {
  const badge = getVerificationBadgeMeta(shg.verificationStatus);
  const isVerified = shg.verificationStatus === "ADMIN_VERIFIED";
  const cleanTel = String(shg.contactPhone || "").replace(/[^+\d]/g, "");
  const hasCoords = isValidIndiaCoordinate(shg.lat, shg.lng);
  const dirUrl = hasCoords ? safeUrl(buildDirectionsUrl(shg, originCoords)) : "";
  const productsOrServices = [...(shg.products || []), ...(shg.services || [])].filter(Boolean);

  return `
    <article data-wf-shg-card="${escapeHtml(shg.id || "")}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(badge.cls)}">
            ${escapeHtml(bn ? badge.bn : badge.en)}
          </span>
          <span class="px-2 py-0.5 rounded-full bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-900 text-[10px] font-bold">
            PIN ${escapeHtml(shg.pinCode || "—")} • ${escapeHtml(shg.district || "West Bengal")}
          </span>
          ${shg.distanceKm !== null && shg.distanceKm !== undefined ? `
            <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-extrabold">
              📏 ~${escapeHtml(String(shg.distanceKm))} km
            </span>
          ` : ""}
        </div>

        <div>
          <h4 class="text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(bn && shg.shgNameBn ? shg.shgNameBn : shg.shgName)}</h4>
          ${shg.shgNameBn && shg.shgNameBn !== shg.shgName ? `<div class="text-xs text-[#496052]">${escapeHtml(bn ? shg.shgName : shg.shgNameBn)}</div>` : ""}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#334155] bg-[#F8FBF8] border border-[#E2ECE5] rounded-xl p-2.5">
          <div><strong class="text-[#14532D]">${bn ? "গ্রাম/এলাকা:" : "Village / Locality:"}</strong> ${escapeHtml(shg.village || shg.area || "—")}</div>
          <div><strong class="text-[#14532D]">${bn ? "গ্রাম পঞ্চায়েত:" : "Gram Panchayat:"}</strong> ${escapeHtml(shg.gramPanchayat || "—")}</div>
          <div><strong class="text-[#14532D]">${bn ? "ব্লক:" : "Block:"}</strong> ${escapeHtml(shg.block || "—")}</div>
          <div><strong class="text-[#14532D]">${bn ? "জেলা ও পিন:" : "District & PIN:"}</strong> ${escapeHtml(shg.district || "—")} (${escapeHtml(shg.pinCode || "—")})</div>
        </div>

        ${shg.address ? `<p class="text-xs text-[#475569]">📍 ${escapeHtml(shg.address)}</p>` : ""}

        ${(shg.contactName || shg.contactPhone) ? `
          <div class="rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] p-2.5 text-xs">
            <span class="font-extrabold text-[#14532D]">📞 ${isVerified ? (bn ? "যাচাইকৃত যোগাযোগ:" : "Verified Contact:") : (bn ? "জমা দেওয়া যোগাযোগ (ব্যক্তিগত):" : "Submitted Contact (Private):")}</span>
            ${escapeHtml(shg.contactName || "")}
            ${shg.contactPhone ? (cleanTel ? `<a href="tel:${escapeHtml(cleanTel)}" class="underline font-bold text-[#14532D] ml-1">${escapeHtml(shg.contactPhone)}</a>` : ` ${escapeHtml(shg.contactPhone)}`) : ""}
          </div>
        ` : ""}

        ${shg.activities?.length ? `
          <div class="space-y-1">
            <div class="text-[11px] font-extrabold text-[#14532D]">${bn ? "প্রধান কার্যক্রম (Main Activities):" : "Main Activities:"}</div>
            <div class="flex flex-wrap gap-1">
              ${shg.activities.map((a) => `<span class="px-2 py-0.5 rounded-lg bg-[#EDF4EE] text-[#14532D] text-[11px] font-bold">${escapeHtml(a)}</span>`).join("")}
            </div>
          </div>
        ` : ""}

        ${productsOrServices.length ? `
          <div class="text-xs text-[#334155]">
            <strong class="text-[#14532D]">${bn ? "পণ্য ও পরিষেবা:" : "Products / Services:"}</strong> ${escapeHtml(productsOrServices.join(" • "))}
          </div>
        ` : ""}

        ${shg.entrepreneurshipInfo ? `
          <div class="text-xs text-[#334155]">
            <strong class="text-[#14532D]">${bn ? "নারী উদ্যোক্তা তথ্য:" : "Women Entrepreneurship:"}</strong> ${escapeHtml(shg.entrepreneurshipInfo)}
          </div>
        ` : ""}

        ${shg.govtSupport ? `
          <div class="rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] p-2.5 text-xs text-[#14532D]">
            <strong>${bn ? "সংশ্লিষ্ট সরকারি সহায়তা:" : "Relevant Government Support:"}</strong> ${escapeHtml(shg.govtSupport)}
          </div>
        ` : ""}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF4EE]">
        <div class="text-[10px] text-[#64748B]">
          ${shg.lastVerifiedDate ? `${bn ? "সর্বশেষ যাচাই:" : "Last Verified:"} ${escapeHtml(shg.lastVerifiedDate)}` : `${bn ? "অবস্থা:" : "Status:"} ${escapeHtml(shg.approvalStatus || "PENDING")}`}
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${dirUrl ? `
            <a href="${escapeHtml(dirUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-[11px] font-extrabold">
              🧭 ${bn ? "OSM দিকনির্দেশ ↗" : "OSM Directions ↗"}
            </a>
          ` : ""}
          ${hasCoords ? `
            <button type="button" data-wf-focus-shg-map="${escapeHtml(shg.id || "")}" class="px-3 py-1.5 rounded-lg bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-900 text-[11px] font-extrabold">
              🗺️ ${bn ? "ম্যাপে দেখুন" : "View on Map"}
            </button>
          ` : ""}
        </div>
      </div>
    </article>
  `;
}

function renderShgContributorForm(state, lang, activePin) {
  const bn = lang === "BN";
  return `
    <section class="gv-card p-5 border-2 border-fuchsia-300 space-y-3 animate-fade-up">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${bn ? "নারী স্বনির্ভর গোষ্ঠী (SHG) জমা দিন (অ্যাডমিন অনুমোদন সাপেক্ষে)" : "Submit a Women Self Help Group (Admin Approval Required)"}
          </h4>
          <p class="text-[11px] text-[#496052]">
            ${bn ? "জমা দেওয়া SHG তথ্য ব্যক্তিগত থাকবে এবং অ্যাডমিন যাচাই না করা পর্যন্ত জনসাধারণের তালিকায় প্রকাশিত হবে না।" : "Submitted SHGs stay private & pending until verified and approved by an authorized Admin."}
          </p>
        </div>
        <button type="button" data-wf-toggle-shg-submit="1" class="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold">✕</button>
      </div>

      ${!state.user ? `
        <div class="rounded-xl bg-amber-50 border border-amber-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="font-bold text-amber-950">${bn ? "SHG জমা দিতে অনুগ্রহ করে সাইন ইন করুন।" : "Please sign in to submit a Women SHG listing for verification."}</span>
          <button type="button" data-action="open-auth" class="px-3.5 py-2 rounded-xl bg-[#14532D] text-white font-extrabold">${bn ? "সাইন ইন করুন" : "Sign In"}</button>
        </div>
      ` : `
        <form id="wfShgSubmitForm" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input id="wfShgName" type="text" required minlength="2" maxlength="150" placeholder="${bn ? "SHG-র নাম (English) *" : "SHG Name *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="wfShgNameBn" type="text" maxlength="190" placeholder="${bn ? "SHG-র বাংলা নাম (ঐচ্ছিক)" : "SHG Bengali Name (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="wfShgVillage" type="text" required minlength="2" maxlength="120" placeholder="${bn ? "গ্রাম / এলাকা (Village / Locality) *" : "Village / Locality *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgGramPanchayat" type="text" maxlength="120" placeholder="${bn ? "গ্রাম পঞ্চায়েত (Gram Panchayat)" : "Gram Panchayat (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgBlock" type="text" required minlength="2" maxlength="100" placeholder="${bn ? "ব্লক (Block) *" : "Block *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgFormDistrict" type="text" required minlength="2" maxlength="80" value="Nadia" placeholder="${bn ? "জেলা (District) *" : "District *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgAddress" type="text" required minlength="3" maxlength="280" placeholder="${bn ? "সম্পূর্ণ ঠিকানা *" : "Full Address *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgPin" type="text" inputmode="numeric" required maxlength="6" pattern="[1-9][0-9]{5}" value="${escapeHtml(activePin)}" placeholder="${bn ? "৬ সংখ্যার পিন কোড *" : "6-Digit PIN Code *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
          <input id="wfShgContactName" type="text" maxlength="80" placeholder="${bn ? "দলনেত্রী / যোগাযোগকারীর নাম" : "Contact Person Name (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgContactPhone" type="tel" maxlength="32" placeholder="${bn ? "ফোন নম্বর (যদি প্রকাশের অনুমতি থাকে)" : "Contact Phone (only with consent)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgActivities" type="text" required placeholder="${bn ? "প্রধান কার্যক্রম (কমা দিয়ে লিখুন, যেমন: সবজি চাষ, মশলা তৈরি) *" : "Main Activities (comma-separated, e.g., Vegetables, Pickles) *"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgServices" type="text" placeholder="${bn ? "পণ্য বা পরিষেবা (যেমন: জৈব সার, হলুদ গুঁড়ো, বীজ সরবরাহ)" : "Products or Services Offered (comma-separated)"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <textarea id="wfShgEnterprise" rows="2" maxlength="600" placeholder="${bn ? "নারী উদ্যোক্তা ও পণ্যের তথ্য" : "Women Entrepreneurship Details (optional)"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"></textarea>
          <select id="wfShgGovtSupport" class="sm:col-span-2 px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            ${SHG_GOVT_SUPPORT_OPTIONS.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join("")}
          </select>
          <div class="sm:col-span-2">
            <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-fuchsia-800 hover:bg-fuchsia-900 text-white text-sm font-extrabold">
              ${bn ? "অ্যাডমিন অনুমোদনের জন্য SHG জমা দিন" : "Submit SHG for Admin Approval"}
            </button>
          </div>
        </form>
      `}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// 3. WOMEN AGRI-ENTREPRENEURSHIP SUB-VIEW (ALL 10 REQUIRED AREAS)
// ----------------------------------------------------------------------------
export function renderWomenEnterpriseFinanceSubView(state, lang) {
  const bn = lang === "BN";
  const enterpriseTracks = [
    {
      badgeEn: "Food Processing • MoFPI",
      badgeBn: "খাদ্য প্রক্রিয়াকরণ • MoFPI",
      titleEn: "PMFME Seed Capital & Micro-Enterprise Subsidy",
      titleBn: "PMFME সিড ক্যাপিটাল ও ক্ষুদ্র খাদ্য প্রক্রিয়াকরণ ভর্তুকি",
      descEn: "SHG members receive working capital seed support (up to ₹40,000 per member via SRLM/Anandadhara) plus 35% credit-linked capital subsidy (up to ₹10 lakh) for spice, pickle, dal, honey, dairy & millet units.",
      descBn: "SHG সদস্যদের জন্য সদস্যপ্রতি ₹৪০,০০০ পর্যন্ত সিড ক্যাপিটাল (আনন্দধারা/SRLM মারফত) এবং মশলা, আচার, ডাল, মধু ও দুগ্ধ ইউনিটে ৩৫% পর্যন্ত মূলধনী ভর্তুকি।",
      url: "https://pmfme.mofpi.gov.in/"
    },
    {
      badgeEn: "West Bengal SRLM",
      badgeBn: "পশ্চিমবঙ্গ আনন্দধারা",
      titleEn: "Anandadhara SHG Revolving Fund & Low-Interest Bank Credit",
      titleBn: "আনন্দধারা SHG রিভলভিং ফান্ড ও কম সুদে ব্যাংক ঋণ",
      descEn: "Panchasutra-compliant women SHGs in West Bengal access Revolving Fund, Community Investment Fund (CIF), and interest-subvented bank credit linkage through Block Mission Management Units (BMMU).",
      descBn: "পঞ্চসূত্র মানা পশ্চিমবঙ্গের নারী SHG দলগুলো BMMU-এর মাধ্যমে রিভলভিং ফান্ড, CIF এবং কম সুদে ব্যাংক ঋণ সহায়তা পায়।",
      url: "https://aajeevika.gov.in/"
    },
    {
      badgeEn: "Collective Business • NABARD / SFAC",
      badgeBn: "সম্মিলিত ব্যবসা • NABARD / SFAC",
      titleEn: "Women-Led FPOs (10,000 FPO Scheme) & Collective Marketing",
      titleBn: "নারী-নেতৃত্বাধীন FPO ও সম্মিলিত বাজারজাতকরণ",
      descEn: "Register Women Farmer Producer Organizations for matching equity grants (up to ₹15 lakh), bulk seed/fertilizer procurement, grading, packaging & direct market linkage.",
      descBn: "নারী কৃষক উৎপাদক সংস্থা (FPO) গঠনের মাধ্যমে ম্যাচিং ইক্যুইটি গ্রান্ট, যৌথভাবে সার-বীজ ক্রয় এবং সরাসরি বাজারে ফসল বিক্রির সুযোগ।",
      url: "https://enam.gov.in/"
    },
    {
      badgeEn: "Institutional Credit • RBI / Banks",
      badgeBn: "প্রাতিষ্ঠানিক ঋণ • RBI / ব্যাংক",
      titleEn: "Kisan Credit Card (KCC) for Crops, Dairy & Fisheries",
      titleBn: "ফসল, দুগ্ধ ও মৎস্য চাষের জন্য কিষাণ ক্রেডিট কার্ড (KCC)",
      descEn: "Eligible women cultivators, tenant farmers, dairy & fishery farmers can apply for KCC short-term working capital with prompt-repayment interest subvention (effective 4% p.a. under current GoI norms).",
      descBn: "যোগ্য নারী কৃষক, ভাগচাষি, দুগ্ধ ও মৎস্য চাষিরা সময়মতো পরিশোধে কম সুদে (বার্ষিক কার্যকর ৪%) KCC কৃষি ঋণের আবেদন করতে পারেন।",
      url: "https://www.jansamarth.in/"
    }
  ];

  return `
    <div data-wf-section="enterprise-finance" class="space-y-6">
      <div class="rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#ECFDF5] via-white to-[#FDF4FF] p-4 sm:p-5 space-y-2.5">
        <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold uppercase tracking-wider">
          ${bn ? "নারী কৃষি-উদ্যোক্তা উন্নয়ন • ১০টি মূল ক্ষেত্র" : "Women Agri-Entrepreneurship • 10 Core Areas"}
        </span>
        <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
          ${bn ? "নারী কৃষি-উদ্যোক্তা, ক্ষুদ্র ব্যবসা ও আর্থিক সহায়তা" : "Women Agri-Entrepreneurship & Business Support"}
        </h3>
        <p class="text-xs sm:text-sm text-[#334155] leading-relaxed max-w-3xl">
          ${bn
            ? "নারী-নেতৃত্বাধীন কৃষি ব্যবসা, খাদ্য প্রক্রিয়াকরণ (PMFME), নার্সারি ও বীজ উৎপাদন, মাশরুম চাষ, SHG-ভিত্তিক উদ্যোগ, ব্যবসা পরিকল্পনা, প্রশিক্ষণ, সরকারি আর্থিক সহায়তা এবং বাজারের সুযোগ।"
            : "Structured guidance across women-led agribusiness ideas, small-scale units, food processing & value addition, nursery & seed production, mushroom cultivation, SHG entrepreneurship, business planning, training, financial support & market opportunities."}
        </p>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" data-wf-tab="schemes" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
            ${bn ? "সরকারি প্রকল্প ও ভর্তুকি →" : "Eligibility Schemes →"}
          </button>
          <button type="button" data-wf-tab="training" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-emerald-700 text-white text-xs font-extrabold">
            ${bn ? "কৃষি প্রশিক্ষণ →" : "Women Agriculture Training →"}
          </button>
          <button type="button" data-wf-tab="shg" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-fuchsia-800 text-white text-xs font-extrabold">
            ${bn ? "SHG অনুসন্ধান →" : "SHG Search →"}
          </button>
          <button type="button" data-nav="market" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-white border border-[#CDE0D3] text-[#14532D] text-xs font-extrabold hover:bg-[#ECFDF5]">
            ${bn ? "বাজারদর দেখুন →" : "Market Prices →"}
          </button>
        </div>
      </div>

      <!-- All 10 Required Women Agri-Entrepreneurship Focus Areas -->
      <section class="space-y-3" aria-label="Women Agri-Entrepreneurship Areas">
        <h4 class="text-sm sm:text-base font-extrabold text-[#14532D] px-1">
          ${bn ? "নারী কৃষি-উদ্যোক্তার ১০টি প্রধান ক্ষেত্র" : "10 Practical Pathways for Women Agri-Entrepreneurs"}
        </h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${WOMEN_ENTREPRENEURSHIP_TOPICS.map((topic) => {
            const portalHref = topic.portalUrl ? safeUrl(topic.portalUrl) : "";
            return `
              <article data-wf-ent-topic="${escapeHtml(topic.id)}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 rounded-lg bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[11px] font-extrabold inline-flex items-center justify-center shrink-0">${topic.num}</span>
                    <h5 class="text-sm sm:text-base font-extrabold text-[#132219] leading-snug">${escapeHtml(bn ? topic.bn : topic.en)}</h5>
                  </div>
                  <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(bn ? topic.descBn : topic.descEn)}</p>
                </div>
                <div class="pt-1">
                  ${topic.actionTab ? `
                    <button type="button" data-wf-tab="${escapeHtml(topic.actionTab)}" class="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-xs font-extrabold transition-colors">
                      ${escapeHtml(bn ? topic.actionLabelBn : topic.actionLabelEn)}
                    </button>
                  ` : topic.actionRoute ? `
                    <button type="button" data-nav="${escapeHtml(topic.actionRoute)}" class="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-xs font-extrabold transition-colors">
                      ${escapeHtml(bn ? topic.actionLabelBn : topic.actionLabelEn)}
                    </button>
                  ` : portalHref ? `
                    <a href="${escapeHtml(portalHref)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-xs font-extrabold transition-colors">
                      ${escapeHtml(bn ? topic.actionLabelBn : topic.actionLabelEn)}
                    </a>
                  ` : ""}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>

      <!-- Verified Government Financial & Enterprise Programmes -->
      <section class="space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-[#14532D] px-1">
          ${bn ? "যাচাইকৃত সরকারি উদ্যোক্তা ও ঋণ সহায়তা কর্মসূচি" : "Verified Government Enterprise & Credit Programmes"}
        </h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${enterpriseTracks.map((t) => {
            const href = safeUrl(t.url);
            return `
              <article class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold">
                    ${escapeHtml(bn ? t.badgeBn : t.badgeEn)}
                  </span>
                  <h5 class="text-sm sm:text-base font-extrabold text-[#132219]">${escapeHtml(bn ? t.titleBn : t.titleEn)}</h5>
                  <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(bn ? t.descBn : t.descEn)}</p>
                </div>
                ${href ? `
                  <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-[#EDF4EE] hover:bg-[#DCFCE7] text-[#14532D] text-xs font-extrabold">
                    ${bn ? "সরকারি পোর্টাল দেখুন ↗" : "Visit Official Portal ↗"}
                  </a>
                ` : ""}
              </article>
            `;
          }).join("")}
        </div>
      </section>
    </div>
  `;
}
