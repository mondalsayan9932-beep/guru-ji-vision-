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
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  buildOsmEmbedUrl,
  evaluateOpeningHoursStatus,
  filterNearbyListings,
  filterShgListings,
  formatShopCountLabel,
  getShopSourceBadgeMeta,
  getShgRecordOriginMeta,
  getSurroundingPinSuggestions,
  getVerificationBadgeMeta,
  isValidIndiaCoordinate,
  validatePinCode
} from "./women-nearby-data.js";
import {
  formatDisplayField,
  formatLastSyncLabel,
  formatSyncTimestamp,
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
  const category = nb.category || "ALL";
  const search = nb.search || "";
  const viewMode = nb.viewMode === "MAP" ? "MAP" : "LIST";
  const apiRes = nb.apiResult && nb.apiResult.pinCode === activePin ? nb.apiResult : null;
  const gpsCoords = nb.gpsCoords || null;
  const gpsLoading = Boolean(nb.gpsLoading);
  const selectedCoords = nb.selectedCoords || null;
  const showSubmitForm = Boolean(nb.showSubmitForm);

  const publishedShops = (state.nearbyServiceListings || []).filter(
    (x) => x.published === true && !x.isArchived
  );

  const availableDistricts = Array.from(
    new Set(
      publishedShops
        .map((s) => String(s.adminOverrides?.district || s.district || "").trim())
        .filter(Boolean)
    )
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

  // STRICT EXACT PIN CODE FILTERING — never leaks surrounding PINs, district fallbacks, or Overpass records
  const filtered = filterNearbyListings({
    verifiedListings: state.nearbyServiceListings || [],
    liveDirectoryListings: [],
    myPendingListings: isWomenDash ? [] : (state.myPendingNearbyListings || []),
    pinCode: activePin,
    surroundingPins: [],
    district: "",
    districtFilter: isWomenDash && !activePin ? districtFilter : "ALL",
    category,
    search,
    userCoords: gpsCoords,
    selectedCoords,
    pinCenterCoords,
    strictPinOnly: true
  });

  const pinCheck = activePin ? validatePinCode(activePin) : null;
  const hasValidActivePin = Boolean(activePin && pinCheck?.valid);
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

  const postOffices = Array.isArray(apiRes?.postal?.postOffices) ? apiRes.postal.postOffices : [];
  const syncTimestamps = resolveNearbySyncTimestamps(
    state.nearbySyncMeta || null,
    state.nearbyServiceListings || [],
    null
  );
  const lastSyncedLabel = formatLastSyncLabel(syncTimestamps.lastFirestoreSyncAt, bn);
  const totalInScope = filtered.totalBeforeCategory ?? filtered.allResults.length;

  const emptyHeadline = hasValidActivePin
    ? activeCategoryMeta
      ? (bn
          ? `পিন কোড ${activePin}-এ কোনো "${activeCategoryMeta.bn}" পাওয়া যায়নি।`
          : `No ${activeCategoryMeta.en} found for PIN Code ${activePin}.`)
      : String(search || "").trim()
        ? (bn
            ? `পিন কোড ${activePin}-এ "${search.trim()}"-এর সাথে কোনো দোকান মেলেনি।`
            : `No shops matching "${search.trim()}" found for PIN Code ${activePin}.`)
        : (bn
            ? "এই পিন কোডের জন্য এখনো কোনো দোকান যোগ করা হয়নি।"
            : "No shops have been added for this PIN Code yet.")
    : activeCategoryMeta
      ? (bn
          ? `প্রকাশিত ডিরেক্টরিতে এখনো কোনো "${activeCategoryMeta.bn}" পাওয়া যায়নি।`
          : `No ${activeCategoryMeta.en} listings found in the directory yet.`)
      : (bn
          ? "কোনো দোকান পাওয়া যায়নি। আপনার ৬ সংখ্যার পিন কোড দিয়ে খুঁজুন বা স্থানীয় দোকান যোগ করুন।"
          : "No shops found. Enter your 6-digit PIN Code above or add a local shop.");

  const emptySubtext = hasValidActivePin
    ? activeCategoryMeta
      ? (bn
          ? `পিন কোড ${activePin} সক্রিয় রয়েছে। অন্য বিভাগ দেখতে "সব ৬টি বিভাগ দেখুন" ক্লিক করুন বা এই পিন কোডে নতুন দোকান যোগ করুন।`
          : `PIN Code ${activePin} remains active. Switch back to All 6 Categories or submit a local shop for PIN ${activePin}.`)
      : (bn
          ? `শুধুমাত্র পিন কোড ${activePin}-এ সংরক্ষিত প্রকৃত দোকান এখানে দেখানো হয়। আপনি প্রথম স্থানীয় দোকানটি যোগ করতে পারেন।`
          : `Only verified local shops saved specifically under PIN Code ${activePin} are shown here. Be the first to add a shop for this PIN Code.`)
    : (bn
        ? "আমরা শুধুমাত্র Firestore-এ সংরক্ষিত প্রকৃত স্থানীয় দোকান দেখাই — কোনো নমুনা বা ভুয়া দোকান দেখানো হয় না।"
        : "Only real local shops saved in the shared Firestore directory are shown — never sample or fabricated records.");

  return `
    <div data-wf-section="nearby-services" data-nearby-dashboard="${escapeHtml(dashboardContext)}" class="space-y-5">
      <!-- Header Banner -->
      <div class="rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#ECFDF5] via-white to-[#F0FDF4] p-4 sm:p-5 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="space-y-1">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold uppercase tracking-wider">
              ${bn ? "পিন কোড ভিত্তিক স্থানীয় দোকান খুঁজুন • Firestore + India Post + Leaflet Map" : "PIN Code-Wise Shop Finder • Firestore Directory + India Post + OpenStreetMap"}
            </span>
            <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
              ${bn ? "নিকটবর্তী পরিষেবা (Nearby Services — ৬টি দোকান বিভাগ)" : "Nearby Services — PIN Code-Wise Local Shop Finder"}
            </h3>
            <p class="text-xs text-[#334155] leading-relaxed max-w-2xl">
              ${bn
                ? "আপনার ৬ সংখ্যার পিন কোড লিখুন বা 'আমার অবস্থান' ব্যবহার করে সঠিক পিন কোড অনুযায়ী ওষুধ, সার, বীজ, কীটনাশক, মুদিখানা এবং কৃষি যন্ত্রপাতি ভাড়া ও দোকান খুঁজুন।"
                : "Enter your exact 6-digit Indian PIN Code or tap My Location to find Medical, Fertilizer, Seed, Pesticide, Grocery, and Agricultural Equipment Rental & Shop listings saved for your PIN Code."}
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
                Admin Manage ↗
              </button>
            ` : ""}
          </div>
        </div>
      </div>

      <!-- PIN Code Search & My Location Control Panel -->
      <div class="gv-card p-4 sm:p-5 space-y-4">
        <form id="wfNearbyPinForm" class="flex flex-col sm:flex-row gap-2.5">
          <div class="flex-1">
            <label for="wfNearbyPinInput" class="block text-[11px] font-extrabold text-[#14532D] mb-1">
              ${bn ? "সঠিক ৬ সংখ্যার পিন কোড লিখুন (Exact 6-Digit PIN Code)" : "Enter Exact 6-Digit Indian PIN Code"}
            </label>
            <input
              id="wfNearbyPinInput"
              type="text"
              inputmode="numeric"
              maxlength="6"
              value="${escapeHtml(pinInput)}"
              placeholder="${bn ? "৬ সংখ্যার পিন কোড লিখুন (যেমন 721101)..." : "Enter 6-digit PIN Code (e.g., 721101)..."}"
              class="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl border border-[#CDE0D3] text-sm font-bold tracking-wider bg-white"
            />
          </div>
          <div class="flex flex-wrap items-end gap-2">
            <button type="submit" ${nb.loading ? "disabled" : ""} class="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold">
              ${nb.loading ? (bn ? "খোঁজা হচ্ছে..." : "Searching...") : (bn ? "পিন কোড খুঁজুন" : "Search PIN")}
            </button>
            <button type="button" id="wfNearbyUseGpsBtn" ${gpsLoading ? "disabled" : ""} class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] disabled:opacity-60 border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              ${gpsLoading
                ? (bn ? "⏳ অবস্থান শনাক্ত হচ্ছে..." : "⏳ Detecting Location...")
                : (bn ? "📍 আমার অবস্থান" : "📍 My Location")}
            </button>
            ${hasValidActivePin || selectedCoords ? `
              <button type="button" data-wf-nearby-refresh="1" ${nb.loading ? "disabled" : ""} class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#14532D] text-xs font-extrabold">
                🔄 ${bn ? "রিফ্রেশ" : "Refresh"}
              </button>
              <button type="button" data-wf-nearby-clear-pin="1" class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold">
                ${bn ? "রিসেট" : "Clear"}
              </button>
            ` : ""}
          </div>
        </form>

        <!-- View Mode & Map Actions Bar -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#EDF4EE]">
          <div class="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#496052]">
            ${hasValidActivePin ? `
              <span data-wf-active-pin-badge="1" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0] font-extrabold">
                📮 ${bn ? `সক্রিয় পিন কোড: ${escapeHtml(activePin)}` : `Active PIN Code: ${escapeHtml(activePin)}`}
              </span>
            ` : `
              <span>${bn ? "সকল সংরক্ষিত দোকান দেখানো হচ্ছে • নির্দিষ্ট এলাকার জন্য ৬ সংখ্যার পিন কোড খুঁজুন" : "Showing saved directory • Enter a 6-digit PIN Code to filter exact local shops"}</span>
            `}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-wf-pick-map-location="1" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-extrabold">
              📌 ${bn ? "ম্যাপে অবস্থান বাছুন" : "Pick on Map"}
            </button>
            <div class="inline-flex items-center gap-1 bg-white border border-[#CDE0D3] p-1 rounded-xl shrink-0">
              <button type="button" data-wf-nearby-view="LIST" class="px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-extrabold ${viewMode === "LIST" ? "bg-[#14532D] text-white" : "text-[#14532D]"}">
                ☰ ${bn ? "তালিকা" : "List View"}
              </button>
              <button type="button" data-wf-nearby-view="MAP" class="px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-extrabold ${viewMode === "MAP" ? "bg-[#14532D] text-white" : "text-[#14532D]"}">
                🗺️ ${bn ? "ম্যাপ" : "Map View"}
              </button>
            </div>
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
              ? `পিন কোড ${escapeHtml(activePin)}-এর সংরক্ষিত দোকান ও ডাক তথ্য লোড হচ্ছে...`
              : `Loading saved shops and postal details for PIN Code ${escapeHtml(activePin)}...`}
          </div>
        ` : ""}

        ${nb.pinError ? `
          <div role="alert" data-wf-pin-error="1" class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-800">
            ${escapeHtml(nb.pinError)}
          </div>
        ` : ""}

        ${apiRes?.postalNotFound ? `
          <div role="alert" data-wf-pin-not-found="1" class="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs font-bold text-amber-950">
            ⚠️ ${bn
              ? `India Post ডিরেক্টরিতে পিন কোড ${escapeHtml(activePin)} পাওয়া যায়নি। নিচে শুধুমাত্র পিন কোড ${escapeHtml(activePin)}-এ সংরক্ষিত Firestore দোকান দেখানো হচ্ছে।`
              : `PIN Code ${escapeHtml(activePin)} was not found in the India Post directory. Showing any saved Firestore shops matching PIN Code ${escapeHtml(activePin)}.`}
          </div>
        ` : ""}

        ${nb.gpsStatus ? `
          <div data-wf-gps-status="1" class="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs font-semibold text-sky-900">
            ${escapeHtml(nb.gpsStatus)}
          </div>
        ` : ""}

        <!-- Active PIN Postal Info & Optional Map Reference Point -->
        ${(hasValidActivePin && (apiRes?.postal || postOffices.length || selectedCoords)) || selectedCoords ? `
          <div data-wf-location-refine="1" class="rounded-xl bg-[#F8FBF8] border border-[#D9EAE0] p-3.5 space-y-2 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-extrabold text-[#14532D]">
                📮 ${hasValidActivePin ? `PIN ${escapeHtml(activePin)}` : (bn ? "ম্যাপ থেকে নির্বাচিত অবস্থান" : "Map Reference Point")}
                ${apiRes?.postal ? ` • ${escapeHtml(apiRes.postal.district || "")}${apiRes.postal.state ? `, ${escapeHtml(apiRes.postal.state)}` : ""}` : ""}
                ${selectedLocality ? ` • ${bn ? "এলাকা:" : "Locality:"} ${escapeHtml(selectedLocality)}` : ""}
              </div>
              ${syncTimestamps.lastFirestoreSyncAt ? `
                <span data-wf-ts-firestore="1" class="text-[11px] text-[#496052]">
                  ${bn ? "Firestore আপডেট:" : "Directory updated:"} <strong>${escapeHtml(lastSyncedLabel)}</strong>
                </span>
              ` : ""}
            </div>

            ${selectedCoords ? `
              <div class="text-[11px] font-bold text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <span>📌 ${bn ? "দূরত্বের জন্য নির্বাচিত স্থানাঙ্ক:" : "Distance Reference Point:"} ${Number(selectedCoords.lat).toFixed(5)}, ${Number(selectedCoords.lng).toFixed(5)}</span>
                <button type="button" data-wf-clear-selected-point="1" class="text-[10px] font-extrabold underline text-sky-950">
                  ${bn ? "স্থানাঙ্ক মুছুন" : "Clear Point"}
                </button>
              </div>
            ` : ""}

            ${postOffices.length ? `
              <div class="space-y-1.5">
                <div class="text-[11px] font-bold text-[#496052]">
                  ${bn ? "এই পিন কোডের পোস্ট অফিস / এলাকা (India Post):" : "Post Offices / Localities under this PIN Code (India Post):"}
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${postOffices.slice(0, 10).map((po) => `
                    <button
                      type="button"
                      data-wf-select-locality="${escapeHtml(po)}"
                      class="px-2.5 py-1 min-h-[32px] rounded-lg text-[11px] font-bold transition-colors ${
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

        <!-- 6 Shop Categories: Horizontal Side-by-Side Row (Scrollable on Mobile, 6 Columns Side-by-Side on Desktop) -->
        <div data-wf-nearby-cat-grid="1" class="space-y-2.5 pt-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-xs font-extrabold text-[#14532D]">
                ${bn ? "৬টি দোকানের বিভাগ (Shop Categories):" : "Shop Categories (6 Categories):"}
              </div>
              <div class="text-[11px] text-[#496052]">
                ${hasValidActivePin
                  ? (bn
                      ? `পিন কোড ${escapeHtml(activePin)}-এ মোট ${formatShopCountLabel(totalInScope, true)} পাওয়া গেছে`
                      : `Showing ${formatShopCountLabel(totalInScope, false)} saved for exact PIN Code ${escapeHtml(activePin)}`)
                  : (bn
                      ? `Firestore ডিরেক্টরিতে মোট ${formatShopCountLabel(totalInScope, true)} • নির্দিষ্ট পিন কোডের দোকান দেখতে উপরে ৬ সংখ্যার পিন কোড খুঁজুন`
                      : `Shared Firestore Directory: ${formatShopCountLabel(totalInScope, false)} • Enter a 6-digit PIN Code above for PIN-specific counts`)}
              </div>
            </div>
            <button type="button" data-wf-nearby-cat="ALL" class="px-3 py-1.5 min-h-[36px] rounded-xl text-[11px] font-extrabold transition-colors ${
              category === "ALL" ? "bg-[#14532D] text-white shadow-sm" : "bg-[#F4F9F5] border border-[#CDE0D3] text-[#14532D] hover:bg-[#DCFCE7]"
            }">
              ${bn
                ? `সব ৬টি বিভাগ — ${formatShopCountLabel(totalInScope, true)}`
                : `All 6 Categories — ${formatShopCountLabel(totalInScope, false)}`}
            </button>
          </div>

          <div
            role="tablist"
            aria-label="${bn ? "দোকানের ৬টি বিভাগ" : "Six Shop Categories"}"
            class="flex items-stretch gap-2 overflow-x-auto pb-1.5 snap-x snap-mandatory lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0"
          >
            ${NEARBY_SERVICE_CATEGORIES.map((c) => {
              const isSelected = category === c.key;
              const displayCount = filtered.categoryCounts?.[c.key] ?? 0;
              const countLabel = formatShopCountLabel(displayCount, bn);
              return `
                <button
                  type="button"
                  role="tab"
                  data-wf-nearby-cat="${escapeHtml(c.key)}"
                  data-wf-nearby-cat-card="${escapeHtml(c.key)}"
                  data-wf-cat-display-count="${displayCount}"
                  aria-selected="${isSelected ? "true" : "false"}"
                  aria-pressed="${isSelected ? "true" : "false"}"
                  class="shrink-0 w-[162px] sm:w-[176px] lg:w-auto snap-start text-left p-3 rounded-2xl border-2 transition-all flex flex-col justify-between gap-2 min-h-[92px] ${
                    isSelected
                      ? "bg-[#14532D] border-[#14532D] text-white shadow-md"
                      : "bg-white border-[#D9EAE0] hover:border-[#15803D] hover:bg-[#F8FBF8] text-[#132219]"
                  }"
                >
                  <div class="flex items-center justify-between gap-1.5">
                    <span class="text-lg leading-none" aria-hidden="true">${c.icon}</span>
                    <span data-wf-cat-count-badge="${escapeHtml(c.key)}" class="px-2 py-0.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : (displayCount > 0 ? "bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]" : "bg-slate-100 text-slate-600 border border-slate-200")
                    }">${displayCount}</span>
                  </div>
                  <div class="space-y-0.5">
                    <div class="text-xs font-extrabold leading-snug">
                      ${escapeHtml(bn ? c.bn : c.en)}
                    </div>
                    <div class="text-[10px] font-bold ${isSelected ? "text-[#DCFCE7]" : "text-[#15803D]"}">
                      ${escapeHtml(countLabel)}
                    </div>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>

        ${activeCategoryMeta ? `
          <div data-wf-active-cat-banner="${escapeHtml(activeCategoryMeta.key)}" class="rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="font-extrabold text-[#14532D]">
              ${activeCategoryMeta.icon} ${bn ? `নির্বাচিত বিভাগ: ${escapeHtml(activeCategoryMeta.bn)}` : `Selected Category: ${escapeHtml(activeCategoryMeta.en)}`}
              <span class="font-bold text-[#15803D]">— ${escapeHtml(formatShopCountLabel(filtered.allResults.length, bn))}${hasValidActivePin ? (bn ? ` (পিন ${escapeHtml(activePin)})` : ` in PIN ${escapeHtml(activePin)}`) : ""}</span>
            </div>
            <button type="button" data-wf-nearby-cat="ALL" class="px-2.5 py-1 min-h-[34px] rounded-lg bg-white border border-[#CDE0D3] text-[#14532D] text-[11px] font-extrabold">
              ${bn ? "সব ৬টি বিভাগ দেখুন" : "Show All 6 Categories"}
            </button>
          </div>
        ` : ""}

        <div class="flex flex-col sm:flex-row gap-2.5">
          <input
            id="wfNearbySearch"
            type="search"
            value="${escapeHtml(search)}"
            placeholder="${hasValidActivePin
              ? (bn ? `পিন কোড ${escapeHtml(activePin)}-এর মধ্যে দোকানের নাম, গ্রাম বা ঠিকানা দিয়ে খুঁজুন...` : `Filter shops within PIN ${escapeHtml(activePin)} by shop name, village/locality, or address...`)
              : (bn ? "দোকানের নাম, বিভাগ, গ্রাম/এলাকা, জেলা বা পিন কোড দিয়ে খুঁজুন..." : "Filter by shop name, category, village/locality, district, or PIN Code...")}"
            class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white"
          />
          ${isWomenDash && !hasValidActivePin && availableDistricts.length ? `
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
                🗺️ ${bn
                  ? `ইন্টারঅ্যাক্টিভ ম্যাপ ভিউ${hasValidActivePin ? ` (পিন কোড ${escapeHtml(activePin)})` : ""} • Leaflet.js + OpenStreetMap`
                  : `Interactive Map View${hasValidActivePin ? ` (PIN Code ${escapeHtml(activePin)})` : ""} • Leaflet.js + OpenStreetMap`}
              </h4>
              <p class="text-[11px] text-[#496052]">
                ${bn
                  ? `ম্যাপে ${mappedShopsCount}টি স্থানাঙ্কযুক্ত দোকান দেখানো হচ্ছে। দূরত্ব মাপতে বা দোকানের অবস্থান বাছতে ম্যাপে ক্লিক করুন।`
                  : `Showing ${mappedShopsCount} mapped shop(s)${hasValidActivePin ? ` for PIN Code ${escapeHtml(activePin)}` : ""}. Click on the map to measure distances or pick shop coordinates.`}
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
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-[#38BDF8] border border-[#0369A1]"></span>${bn ? "কমিউনিটি সংরক্ষিত দোকান" : "Community Saved Shop"}</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-[#3B82F6] border border-[#1D4ED8]"></span>${bn ? "রেফারেন্স অবস্থান" : "Reference Point"}</span>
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
                  ? "ম্যাপে অবস্থান দেখতে উপরে ৬ সংখ্যার পিন কোড খুঁজুন বা স্থানাঙ্কসহ দোকান যোগ করুন।"
                  : "Enter a 6-digit PIN Code above or save shops with coordinates to view markers on the map."}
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
            ${escapeHtml(emptyHeadline)}
          </h4>
          <p class="text-xs text-[#475569] max-w-xl mx-auto leading-relaxed">
            ${escapeHtml(emptySubtext)}
          </p>
          <div class="flex flex-wrap justify-center gap-2 pt-1">
            ${activeCategoryMeta ? `
              <button type="button" data-wf-nearby-cat="ALL" class="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#14532D] text-xs font-extrabold">
                ${bn ? "সব ৬টি বিভাগ দেখুন" : "Show All 6 Categories"}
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
              ${hasValidActivePin
                ? (bn
                    ? `পিন কোড ${escapeHtml(activePin)}-এ মোট ${filtered.allResults.length}টি দোকান দেখানো হচ্ছে`
                    : `Showing ${filtered.allResults.length} shop(s) for PIN Code ${escapeHtml(activePin)}`)
                : (bn
                    ? `মোট ${filtered.allResults.length}টি দোকান দেখানো হচ্ছে`
                    : `Showing ${filtered.allResults.length} shop(s)`)}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-wf-toggle-nearby-submit="1" class="px-3.5 py-2 min-h-[38px] rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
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
          ℹ️ ${bn ? "১০০% ফ্রি তথ্যের উৎস ও পিন কোড যাচাইকরণ নীতি (Firestore + India Post + OpenStreetMap)" : "100% Free Data Sources & PIN Code Policy (Firestore Directory + India Post + OpenStreetMap)"}
        </summary>
        <div class="mt-2.5 space-y-1.5 leading-relaxed">
          <p>${bn
            ? "পিন কোড অনুসন্ধানে শুধুমাত্র সেই নির্দিষ্ট ৬ সংখ্যার পিন কোডের জন্য Firestore ডিরেক্টরিতে সংরক্ষিত প্রকৃত দোকান দেখানো হয়। India Post API ডাক তথ্য এবং OpenStreetMap Nominatim + Leaflet.js ফ্রি ম্যাপ ও দিকনির্দেশের জন্য ব্যবহৃত হয়।"
            : "PIN Code search strictly displays real local shops saved in our shared Firestore directory for that exact 6-digit PIN Code. Free India Post API provides postal details and OpenStreetMap Nominatim + Leaflet.js power My Location, Map View, and Directions with zero paid API keys."}</p>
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
  const stateText = formatDisplayField(item.state, bn);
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
            <dt class="inline font-extrabold text-[#14532D]">${bn ? "রাজ্য:" : "State:"}</dt>
            <dd class="inline text-[#334155]"> ${escapeHtml(stateText)}</dd>
          </div>
          <div>
            <dt class="inline font-extrabold text-[#14532D]">${bn ? "পিন কোড:" : "PIN Code:"}</dt>
            <dd class="inline font-bold text-[#14532D]"> ${escapeHtml(pinText)}</dd>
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
  // NEVER auto-assign activePin on a new shop submission without explicit user entry/confirmation
  const defaultPin = draft.pinCode || "";
  const defaultDistrict = draft.district || "";
  const defaultState = draft.state || (editId ? "West Bengal" : "");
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
              ? "সাইন-ইন করা যেকোনো ব্যবহারকারী সরাসরি স্থানীয় দোকান যোগ করতে বা তথ্য ও অবস্থান আপডেট করতে পারবেন। অনুগ্রহ করে দোকানের সঠিক ৬ সংখ্যার পিন কোড নিজে যাচাই করে লিখুন।"
              : "Any signed-in user can add a local shop or update existing shop details and location directly. Please enter and confirm the shop's exact 6-digit PIN Code before saving."}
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
          <input id="wfNbPhone" type="tel" maxlength="32" value="${escapeHtml(draft.phone || "")}" placeholder="${bn ? "মোবাইল নম্বর (ঐচ্ছিক)" : "Contact Phone (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfNbPin" type="text" inputmode="numeric" required maxlength="6" pattern="[1-9][0-9]{5}" value="${escapeHtml(defaultPin)}" placeholder="${bn ? "দোকানের প্রকৃত ৬ সংখ্যার পিন কোড * (নিজে নিশ্চিত করুন)" : "Shop's Exact 6-Digit PIN Code * (confirm manually)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm font-bold" />
          <input id="wfNbAddress" type="text" required minlength="3" maxlength="280" value="${escapeHtml(draft.address || "")}" placeholder="${bn ? "সম্পূর্ণ ঠিকানা (গ্রাম/রাস্তা/বাজার) *" : "Full Address (Village / Market / Road) *"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm" />
          <input id="wfNbArea" type="text" maxlength="120" value="${escapeHtml(draft.area || draft.locality || "")}" placeholder="${bn ? "গ্রাম / এলাকা (Village / Locality)" : "Village / Locality (e.g., Chandrakona)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfNbDistrict" type="text" required minlength="2" maxlength="80" value="${escapeHtml(defaultDistrict)}" placeholder="${bn ? "জেলা * (যেমন: Paschim Medinipur)" : "District * (e.g., Paschim Medinipur)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfNbState" type="text" required minlength="2" maxlength="60" value="${escapeHtml(defaultState)}" placeholder="${bn ? "রাজ্য * (যেমন: West Bengal)" : "State * (e.g., West Bengal)"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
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
// 2. DEDICATED SHG SEARCH SUB-VIEW (STATE, DISTRICT, BLOCK, LOCALITY, PIN + SYNC)
// ----------------------------------------------------------------------------
export function renderWomenShgDiscoverySubView(state, lang) {
  const bn = lang === "BN";
  const nb = state.womenNearby || {};
  const shgState = nb.shgState || "ALL";
  const shgDistrict = nb.shgDistrict || "ALL";
  const shgBlock = nb.shgBlock || "";
  const shgVillage = nb.shgVillage || "";
  const shgPin = nb.shgPin || "";
  const shgSearch = nb.shgSearch || "";
  const shgViewMode = nb.shgViewMode === "MAP" ? "MAP" : "LIST";
  const showShgSubmit = Boolean(nb.showShgSubmitForm);
  const gpsCoords = nb.gpsCoords || null;
  const shgLoading = Boolean(state.shgDirectoryLoading);
  const shgError = String(state.shgDirectoryError || "").trim();

  const validPin = validatePinCode(shgPin);
  const filtered = filterShgListings({
    verifiedShgs: state.shgDirectoryListings || [],
    myPendingShgs: state.myPendingShgListings || [],
    state: shgState,
    pinCode: validPin.valid ? validPin.pin : "",
    district: shgDistrict,
    block: shgBlock,
    village: shgVillage,
    search: shgSearch,
    userCoords: gpsCoords,
    strictPinOnly: true
  });

  const sf = filtered.supportedFilters || {};
  const verifiedShgsAll = (state.shgDirectoryListings || []).filter(
    (x) => x && x.verificationStatus === "ADMIN_VERIFIED" && x.published
  );
  const surroundingPins = validPin.valid && filtered.allShgs.length === 0
    ? getSurroundingPinSuggestions(validPin.pin, verifiedShgsAll, shgDistrict !== "ALL" ? shgDistrict : "")
    : [];

  const hasAnyActiveFilter = Boolean(
    shgState !== "ALL" ||
    shgDistrict !== "ALL" ||
    shgBlock.trim() ||
    shgVillage.trim() ||
    shgPin.trim() ||
    shgSearch.trim()
  );

  const mappedShgs = filtered.allShgs.filter((s) => isValidIndiaCoordinate(s.lat, s.lng));
  const selectedShg = mappedShgs.find((s) => s.id === nb.selectedShgMapId) || mappedShgs[0] || null;
  const osmEmbed = selectedShg ? buildOsmEmbedUrl(selectedShg.lat, selectedShg.lng, selectedShg.lat, selectedShg.lng) : "";

  return `
    <div data-wf-section="shg-search" class="space-y-5">
      <div class="rounded-2xl border border-fuchsia-200 bg-gradient-to-r from-[#FDF4FF] via-white to-[#ECFDF5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-fuchsia-800 text-white text-[10px] font-extrabold uppercase tracking-wider">
              ${bn ? "নারী স্বনির্ভর গোষ্ঠী (SHG) ডিরেক্টরি" : "Women Self Help Group (SHG) Directory"}
            </span>
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-extrabold">
              ● ${bn ? "রিয়েল-টাইম ফায়ারস্টোর সিঙ্ক" : "Live Firestore Auto-Sync"}
            </span>
          </div>
          <h3 class="font-display text-lg sm:text-xl font-bold text-[#14532D]">
            ${bn ? "নারী স্বনির্ভর গোষ্ঠী (SHG) খুঁজুন" : "Find Women Self Help Groups (SHGs)"}
          </h3>
          <p class="text-xs text-[#334155] leading-relaxed max-w-2xl">
            ${bn
              ? "রাজ্য, জেলা, ব্লক, গ্রাম/এলাকা এবং পিন কোড অনুযায়ী অফিশিয়ালি যাচাইকৃত নারী স্বনির্ভর গোষ্ঠী (SHG), প্রধান কার্যক্রম, পণ্য/পরিষেবা এবং যাচাইকৃত যোগাযোগ খুঁজুন।"
              : "Search officially verified Women Self Help Groups by State, District, Block, Village/Locality, or PIN Code — with clear distinction between Officially Verified and User-Submitted records."}
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button type="button" data-wf-shg-refresh="1" class="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#CDE0D3] hover:bg-[#ECFDF5] text-[#14532D] text-xs font-extrabold">
            ↻ ${bn ? "রিফ্রেশ" : "Refresh"}
          </button>
          <button type="button" data-wf-toggle-shg-submit="1" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold">
            + ${bn ? "SHG জমা দিন" : "Submit an SHG"}
          </button>
          ${state.isAdmin ? `
            <button type="button" data-nav="admin" data-open-admin-sub="women-cms" data-open-wcms-section="shg-admin" class="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold">
              Admin Manage SHGs ↗
            </button>
          ` : ""}
        </div>
      </div>

      <!-- SHG Search Controls: Only filters supported by existing records -->
      <div class="gv-card p-4 space-y-3" data-wf-shg-filters="1">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          ${sf.hasState ? `
            <label class="block">
              <span class="text-[11px] font-bold text-[#496052]">${bn ? "রাজ্য (State)" : "State"}</span>
              <select id="wfShgState" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
                <option value="ALL">${bn ? "সকল রাজ্য" : "All States"}</option>
                ${sf.states.map((st) => `<option value="${escapeHtml(st)}" ${shgState === st ? "selected" : ""}>${escapeHtml(st)}</option>`).join("")}
              </select>
            </label>
          ` : ""}
          ${sf.hasDistrict ? `
            <label class="block">
              <span class="text-[11px] font-bold text-[#496052]">${bn ? "জেলা (District)" : "District"}</span>
              <select id="wfShgDistrict" class="mt-1 w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white">
                <option value="ALL">${bn ? "সকল জেলা" : "All Districts"}</option>
                ${sf.districts.map((d) => `<option value="${escapeHtml(d)}" ${shgDistrict === d ? "selected" : ""}>${escapeHtml(d)}</option>`).join("")}
              </select>
            </label>
          ` : ""}
          ${sf.hasBlock ? `
            <label class="block">
              <span class="text-[11px] font-bold text-[#496052]">${bn ? "ব্লক (Block)" : "Block"}</span>
              <input id="wfShgBlockInput" list="wfShgBlockOptions" type="search" value="${escapeHtml(shgBlock)}" placeholder="${bn ? "ব্লকের নাম..." : "Filter by Block..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
              ${sf.blocks?.length ? `
                <datalist id="wfShgBlockOptions">
                  ${sf.blocks.map((b) => `<option value="${escapeHtml(b)}"></option>`).join("")}
                </datalist>
              ` : ""}
            </label>
          ` : ""}
          ${sf.hasVillage ? `
            <label class="block">
              <span class="text-[11px] font-bold text-[#496052]">${bn ? "গ্রাম / এলাকা (Locality / Village)" : "Locality / Village"}</span>
              <input id="wfShgVillageInput" type="search" value="${escapeHtml(shgVillage)}" placeholder="${bn ? "গ্রাম বা গ্রাম পঞ্চায়েত..." : "Village, area or GP..."}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
            </label>
          ` : ""}
          ${sf.hasPinCode ? `
            <label class="block">
              <span class="text-[11px] font-bold text-[#496052]">${bn ? "৬ সংখ্যার পিন কোড (PIN Code)" : "PIN Code"}</span>
              <input id="wfShgPinInput" type="text" inputmode="numeric" maxlength="6" value="${escapeHtml(shgPin)}" placeholder="${bn ? "যেমন: 741249" : "e.g., 741249"}" class="mt-1 w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm font-bold bg-white" />
            </label>
          ` : ""}
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <input id="wfShgSearchInput" type="search" value="${escapeHtml(shgSearch)}" placeholder="${bn ? "SHG-র নাম, কার্যক্রম, পণ্য বা সরকারি সহায়তা দিয়ে খুঁজুন..." : "Search by SHG name, activities, products, services, or registration..."}" class="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${hasAnyActiveFilter ? `
              <button type="button" data-wf-shg-clear-filters="1" class="px-3 py-2 min-h-[40px] rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-extrabold">
                ✕ ${bn ? "ফিল্টার মুছুন" : "Clear Filters"}
              </button>
            ` : ""}
            <div class="inline-flex items-center gap-1 bg-[#F8FBF8] border border-[#CDE0D3] p-1 rounded-xl">
              <button type="button" data-wf-shg-view="LIST" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold ${shgViewMode === "LIST" ? "bg-fuchsia-800 text-white" : "text-[#14532D]"}">
                ☰ ${bn ? "তালিকা" : "List View"}
              </button>
              <button type="button" data-wf-shg-view="MAP" class="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold ${shgViewMode === "MAP" ? "bg-fuchsia-800 text-white" : "text-[#14532D]"}">
                🗺️ ${bn ? "ম্যাপ" : "Map View"}
              </button>
            </div>
          </div>
        </div>

        <!-- Record Legend & Honest Directory Summary -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF4EE] text-[11px]">
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-900 font-extrabold">
              ✓ ${bn ? `অফিশিয়ালি যাচাইকৃত: ${filtered.allShgs.length}` : `Officially Verified: ${filtered.allShgs.length}`}
            </span>
            ${filtered.myPendingShgs.length ? `
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 font-extrabold">
                ⏳ ${bn ? `আপনার জমা (যাচাইয়ের অপেক্ষায়): ${filtered.myPendingShgs.length}` : `User-Submitted (Pending): ${filtered.myPendingShgs.length}`}
              </span>
            ` : ""}
          </div>
          <span class="text-[#64748B]">
            ${bn
              ? "নতুন যাচাইকৃত বা জমা দেওয়া SHG স্বয়ংক্রিয়ভাবে আপডেট হয়।"
              : "Directory updates automatically when new SHG records are added or verified."}
          </span>
        </div>
      </div>

      ${shgPin && !validPin.valid ? `
        <div role="alert" class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-800">
          ${escapeHtml(bn ? validPin.errorBn : validPin.errorEn)}
        </div>
      ` : ""}

      ${shgError ? `
        <div data-wf-shg-error="1" role="alert" class="gv-card p-5 border-2 border-rose-200 bg-rose-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="text-sm font-extrabold text-rose-900">
              ${bn ? "SHG ডিরেক্টরি লোড করতে সমস্যা হয়েছে" : "Unable to Load SHG Directory"}
            </div>
            <p class="text-xs text-rose-800">${escapeHtml(shgError)}</p>
          </div>
          <button type="button" data-wf-retry-shg-directory="1" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-extrabold shrink-0">
            ↻ ${bn ? "আবার চেষ্টা করুন" : "Retry"}
          </button>
        </div>
      ` : ""}

      ${shgLoading && filtered.totalVerifiedCount === 0 && !shgError ? `
        <div data-wf-shg-loading="1" class="gv-card p-6 text-center space-y-2">
          <div class="inline-block w-7 h-7 rounded-full border-3 border-fuchsia-200 border-t-fuchsia-800 animate-spin" aria-hidden="true"></div>
          <p class="text-xs font-bold text-[#496052]">
            ${bn ? "যাচাইকৃত নারী স্বনির্ভর গোষ্ঠীর তালিকা লোড হচ্ছে..." : "Loading verified Women Self Help Groups directory..."}
          </p>
        </div>
      ` : ""}

      ${surroundingPins.length ? `
        <div class="flex flex-wrap items-center gap-1.5 text-xs">
          <span class="font-bold text-[#496052]">${bn ? "একই জেলার অন্যান্য পিন কোড দেখুন:" : "Other PIN Codes with Verified SHGs:"}</span>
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
      ${!shgLoading || filtered.allShgs.length > 0 ? (filtered.allShgs.length === 0 ? `
        <div data-wf-shg-empty="1" class="gv-card p-6 sm:p-8 text-center space-y-3">
          <div class="text-2xl" aria-hidden="true">🤝</div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${validPin.valid
              ? (bn ? `পিন ${escapeHtml(validPin.pin)}-এ এখনো কোনো অফিশিয়ালি যাচাইকৃত SHG নেই` : `No Officially Verified SHG records found for PIN ${escapeHtml(validPin.pin)}`)
              : hasAnyActiveFilter
                ? (bn ? "আপনার নির্বাচিত ফিল্টারে কোনো যাচাইকৃত SHG পাওয়া যায়নি" : "No Officially Verified SHGs match your current filters")
                : (bn ? "এই ডিরেক্টরিতে এখনো কোনো অফিশিয়ালি যাচাইকৃত SHG যুক্ত হয়নি" : "No Officially Verified SHG records are listed yet")}
          </h4>
          <p class="text-xs text-[#475569] max-w-xl mx-auto leading-relaxed">
            ${bn
              ? "আমরা কখনোই ভুয়া SHG-র নাম, ঠিকানা, ফোন নম্বর বা নিবন্ধন তথ্য তৈরি করি না। আপনার এলাকার প্রকৃত স্বনির্ভর গোষ্ঠীর তথ্য জমা দিন (অ্যাডমিন যাচাইয়ের পর প্রকাশিত হবে), অথবা সরকারি DAY-NRLM / আনন্দধারা পোর্টাল দেখুন।"
              : "We never fabricate SHG names, addresses, phone numbers, or registration numbers. Submit a real Women SHG for Admin verification (public government NRLM/Anandadhara databases do not provide an open client API), or check official DAY-NRLM / Anandadhara portals directly."}
          </p>
          <div class="flex flex-wrap justify-center gap-2">
            ${hasAnyActiveFilter ? `
              <button type="button" data-wf-shg-clear-filters="1" class="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#CDE0D3] text-[#14532D] text-xs font-extrabold">
                ${bn ? "সব ফিল্টার রিসেট করুন" : "Reset Filters"}
              </button>
            ` : ""}
            <button type="button" data-wf-toggle-shg-submit="1" class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-extrabold">
              + ${bn ? "প্রকৃত SHG জমা দিন" : "Submit an SHG"}
            </button>
            <a href="https://aajeevika.gov.in/" target="_blank" rel="noopener noreferrer" class="min-h-[42px] inline-flex items-center px-4 py-2 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              DAY-NRLM / Anandadhara Portal ↗
            </a>
          </div>
        </div>
      ` : `
        <section class="space-y-3" aria-label="${bn ? "অফিশিয়ালি যাচাইকৃত SHG" : "Officially Verified SHGs"}">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900">
              ✓ ${bn ? `অফিশিয়ালি যাচাইকৃত স্বনির্ভর গোষ্ঠী (${filtered.allShgs.length})` : `Officially Verified SHGs (${filtered.allShgs.length})`}
            </h4>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${filtered.allShgs.map((shg) => renderShgCard(shg, bn, gpsCoords)).join("")}
          </div>
        </section>
      `) : ""}

      ${filtered.myPendingShgs.length ? `
        <section data-wf-shg-user-submitted="1" class="gv-card p-4 border-2 border-amber-300 bg-amber-50/50 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-extrabold text-amber-950">
              ⏳ ${bn ? `ব্যবহারকারী জমা দেওয়া SHG (${filtered.myPendingShgs.length}) — অ্যাডমিন যাচাইয়ের অপেক্ষায়` : `User-Submitted SHG Records (${filtered.myPendingShgs.length}) — Pending Official Verification`}
            </div>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold text-amber-900">
              ${bn ? "শুধুমাত্র আপনি দেখতে পাচ্ছেন" : "Visible only to you until verified"}
            </span>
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
  const origin = shg.originMeta || getShgRecordOriginMeta(shg);
  const isVerified = origin.isOfficialVerified;
  const cleanTel = String(shg.contactPhone || "").replace(/[^+\d]/g, "");
  const hasCoords = isValidIndiaCoordinate(shg.lat, shg.lng);
  const dirUrl = hasCoords ? safeUrl(buildDirectionsUrl(shg, originCoords)) : "";
  const productsOrServices = [...(shg.products || []), ...(shg.services || [])].filter(Boolean);
  const locDistrictState = [shg.district, shg.state].filter(Boolean).join(", ");

  return `
    <article data-wf-shg-card="${escapeHtml(shg.id || "")}" data-wf-shg-origin="${escapeHtml(origin.kind)}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3 ${isVerified ? "border-[#CDE0D3]" : "border-amber-300"}">
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(origin.cls)}">
            ${isVerified ? "✓ " : "⏳ "}${escapeHtml(bn ? origin.bn : origin.en)}
          </span>
          <span class="px-2 py-0.5 rounded-full bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-900 text-[10px] font-bold">
            PIN ${escapeHtml(shg.pinCode || "—")}${locDistrictState ? ` • ${escapeHtml(locDistrictState)}` : ""}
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
          <div class="text-[10px] font-semibold text-[#64748B] mt-0.5">${escapeHtml(bn ? origin.subBn : origin.subEn)}</div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#334155] bg-[#F8FBF8] border border-[#E2ECE5] rounded-xl p-2.5">
          <div><strong class="text-[#14532D]">${bn ? "গ্রাম/এলাকা:" : "Locality / Village:"}</strong> ${escapeHtml(shg.village || shg.area || "—")}</div>
          <div><strong class="text-[#14532D]">${bn ? "ব্লক:" : "Block:"}</strong> ${escapeHtml(shg.block || "—")}</div>
          <div><strong class="text-[#14532D]">${bn ? "জেলা:" : "District:"}</strong> ${escapeHtml(shg.district || "—")}</div>
          <div><strong class="text-[#14532D]">${bn ? "রাজ্য ও পিন:" : "State & PIN:"}</strong> ${escapeHtml(shg.state || "—")} (${escapeHtml(shg.pinCode || "—")})</div>
          ${shg.gramPanchayat ? `<div class="sm:col-span-2"><strong class="text-[#14532D]">${bn ? "গ্রাম পঞ্চায়েত:" : "Gram Panchayat:"}</strong> ${escapeHtml(shg.gramPanchayat)}</div>` : ""}
        </div>

        ${shg.address ? `<p class="text-xs text-[#475569]">📍 ${escapeHtml(shg.address)}</p>` : ""}

        ${shg.registrationDetails ? `
          <div class="rounded-xl bg-sky-50 border border-sky-200 px-2.5 py-1.5 text-xs text-sky-950">
            <strong>${bn ? "নিবন্ধন তথ্য:" : "Registration:"}</strong> ${escapeHtml(shg.registrationDetails)}
          </div>
        ` : ""}

        ${(shg.contactName || shg.contactPhone) ? `
          <div class="rounded-xl bg-[#F8FBF8] border border-[#E2ECE5] p-2.5 text-xs">
            <span class="font-extrabold text-[#14532D]">📞 ${isVerified ? (bn ? "যাচাইকৃত যোগাযোগ:" : "Verified Contact:") : (bn ? "জমা দেওয়া যোগাযোগ (ব্যক্তিগত):" : "Submitted Contact (Private):")}</span>
            ${escapeHtml(shg.contactName || "")}
            ${shg.contactPhone ? (cleanTel ? `<a href="tel:${escapeHtml(cleanTel)}" class="underline font-bold text-[#14532D] ml-1">${escapeHtml(shg.contactPhone)}</a>` : ` ${escapeHtml(shg.contactPhone)}`) : ""}
          </div>
        ` : ""}

        ${shg.activities?.length ? `
          <div class="space-y-1">
            <div class="text-[11px] font-extrabold text-[#14532D]">${bn ? "প্রধান কার্যক্রম (Group Activities):" : "Group Activities:"}</div>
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
            <strong>${bn ? "সংশ্লিষ্ট সরকারি সহায়তা:" : "Government Support / Scheme Linkage:"}</strong> ${escapeHtml(shg.govtSupport)}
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
            ${bn ? "জমা দেওয়া SHG তথ্য ব্যবহারকারী-জমা হিসেবে ব্যক্তিগত থাকবে এবং অ্যাডমিন যাচাই করার পর অফিশিয়ালি যাচাইকৃত তালিকায় প্রকাশিত হবে।" : "Submitted SHGs appear immediately in your private User-Submitted queue and become publicly visible once Officially Verified by an Admin."}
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
          <input id="wfShgVillage" type="text" required minlength="2" maxlength="120" placeholder="${bn ? "গ্রাম / এলাকা (Locality / Village) *" : "Locality / Village *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgGramPanchayat" type="text" maxlength="120" placeholder="${bn ? "গ্রাম পঞ্চায়েত (Gram Panchayat)" : "Gram Panchayat (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgBlock" type="text" required minlength="2" maxlength="100" placeholder="${bn ? "ব্লক (Block) *" : "Block *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgFormDistrict" type="text" required minlength="2" maxlength="80" placeholder="${bn ? "জেলা (District) * (যেমন: Nadia)" : "District * (e.g., Nadia)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgStateInput" type="text" required minlength="2" maxlength="60" value="West Bengal" placeholder="${bn ? "রাজ্য (State) *" : "State * (e.g., West Bengal)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgPin" type="text" inputmode="numeric" required maxlength="6" pattern="[1-9][0-9]{5}" value="${escapeHtml(activePin)}" placeholder="${bn ? "৬ সংখ্যার পিন কোড *" : "6-Digit PIN Code *"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs font-bold" />
          <input id="wfShgAddress" type="text" required minlength="3" maxlength="280" placeholder="${bn ? "সম্পূর্ণ ঠিকানা *" : "Full Address *"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgContactName" type="text" maxlength="80" placeholder="${bn ? "দলনেত্রী / যোগাযোগকারীর নাম" : "Contact Person Name (optional)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgContactPhone" type="tel" maxlength="32" placeholder="${bn ? "ফোন নম্বর (যদি প্রকাশের অনুমতি থাকে)" : "Contact Phone (only with consent)"}" class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
          <input id="wfShgActivities" type="text" required placeholder="${bn ? "প্রধান কার্যক্রম (কমা দিয়ে লিখুন, যেমন: সবজি চাষ, মশলা তৈরি) *" : "Group Activities (comma-separated, e.g., Vegetables, Pickles) *"}" class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs" />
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
