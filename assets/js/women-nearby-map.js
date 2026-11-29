// ============================================================================
// GURU JI VISION — INTERACTIVE LEAFLET.JS + OPENSTREETMAP MAP CONTROLLER
// ============================================================================
// - Renders interactive OpenStreetMap maps using Leaflet.js (100% free, zero
//   paid Google Maps / Google Places API keys required).
// - Supports:
//   * Nearby Services 6-category markers (Admin Verified green, Auto-Discovered blue)
//   * Search radius circle (5 km / 10 km / 20 km) around selected village/map/GPS point
//   * Click-to-Pick exact Map Location when user wants to refine coordinates
//   * Dedicated SHG Search map markers (magenta)
// - Respects OpenStreetMap Tile Usage Policy: proper © OpenStreetMap
//   attribution, maxZoom capped at 18, single reusable instance teardown.
// - Strict XSS escaping on every marker popup field.
// ============================================================================

import { escapeHtml, safeUrl } from "./calculators.js";
import {
  NEARBY_SERVICE_CATEGORY_MAP,
  buildDirectionsUrl,
  buildGoogleMapsDirectionsUrl,
  filterNearbyListings,
  filterShgListings,
  getSurroundingPinSuggestions,
  getVerificationBadgeMeta,
  isValidIndiaCoordinate,
  validatePinCode
} from "./women-nearby-data.js";
import { formatDisplayField, normalizeRadiusKm } from "./women-nearby-sync.js";

let activeLeafletMap = null;
let activeMapContainerId = "";

export function destroyWomenNearbyLeafletMap() {
  if (activeLeafletMap) {
    try { activeLeafletMap.remove(); } catch (_) {}
    activeLeafletMap = null;
    activeMapContainerId = "";
  }
}

function buildMarkerPopupHtml(item, { isShg = false, bn = false, originCoords = null } = {}) {
  const title = isShg
    ? (bn && item.shgNameBn ? item.shgNameBn : item.shgName)
    : (bn && item.nameBn ? item.nameBn : item.name);
  const badge = getVerificationBadgeMeta(item.verificationStatus);
  const catText = isShg
    ? (bn ? "স্বনির্ভর গোষ্ঠী (SHG)" : "Self Help Group (SHG)")
    : (item.categories || [item.category])
        .map((k) => {
          const meta = NEARBY_SERVICE_CATEGORY_MAP[k];
          return meta ? (bn ? meta.bn : meta.en) : k;
        })
        .join(", ");

  const dirUrl = safeUrl(buildDirectionsUrl(item, originCoords));
  const gmapsUrl = safeUrl(buildGoogleMapsDirectionsUrl(item, originCoords));
  const locLine = isShg
    ? [item.village || item.area, item.gramPanchayat ? `GP: ${item.gramPanchayat}` : "", item.block ? `Block: ${item.block}` : "", item.district, item.pinCode].filter(Boolean).join(", ")
    : [item.address, item.district, item.pinCode].filter(Boolean).join(", ");
  const phoneDisplay = isShg ? formatDisplayField(item.contactPhone, bn) : formatDisplayField(item.phone, bn);
  const hoursDisplay = !isShg ? formatDisplayField(item.openingHours, bn) : "";

  const distLine = item.distanceKm !== null && item.distanceKm !== undefined
    ? `<div style="margin-top:4px;font-size:11px;font-weight:700;color:#14532D;">📏 ~${escapeHtml(String(item.distanceKm))} km</div>`
    : "";

  const actionLinks = [
    gmapsUrl
      ? `<a href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:5px 9px;border-radius:8px;background:#14532D;color:#fff;font-size:11px;font-weight:700;text-decoration:none;">🧭 ${bn ? "Google Maps দিকনির্দেশ ↗" : "Google Maps Directions ↗"}</a>`
      : "",
    dirUrl
      ? `<a href="${escapeHtml(dirUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:5px 9px;border-radius:8px;background:#ECFDF5;border:1px solid #BBF7D0;color:#14532D;font-size:11px;font-weight:700;text-decoration:none;">🗺️ ${bn ? "OSM রুট ↗" : "OSM Route ↗"}</a>`
      : ""
  ].filter(Boolean);

  const dirHtml = actionLinks.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">${actionLinks.join("")}</div>`
    : `<div style="margin-top:5px;font-size:10px;color:#64748B;">${bn ? "রুট অনুপলব্ধ (স্থানাঙ্ক নেই)" : "Directions: Not Available"}</div>`;

  return `
    <div style="min-width:200px;max-width:265px;font-family:inherit;line-height:1.38;">
      <div style="font-size:10px;font-weight:800;color:${isShg ? "#86198F" : "#14532D"};margin-bottom:2px;">
        ${escapeHtml(catText)} • ${escapeHtml(bn ? badge.bn : badge.en)}
      </div>
      <div style="font-size:13px;font-weight:800;color:#132219;">${escapeHtml(title || "Not Available")}</div>
      <div style="font-size:11px;color:#334155;margin-top:3px;">📍 ${escapeHtml(locLine || "Not Available")}</div>
      <div style="font-size:11px;font-weight:700;color:#14532D;margin-top:3px;">📞 ${escapeHtml(phoneDisplay)}</div>
      ${!isShg ? `<div style="font-size:10px;color:#475569;margin-top:2px;">🕒 ${escapeHtml(hoursDisplay)}</div>` : ""}
      ${distLine}
      ${dirHtml}
    </div>
  `;
}

/**
 * Mounts or updates the interactive Leaflet.js OpenStreetMap view whenever
 * Nearby Services or SHG Search is rendered in MAP mode.
 */
export function syncWomenNearbyLeafletMap(state) {
  if (typeof document === "undefined") return;
  const container = document.querySelector("[data-wf-leaflet-map]");
  if (!container) {
    destroyWomenNearbyLeafletMap();
    return;
  }

  const L = typeof window !== "undefined" ? window.L : null;
  if (!L || typeof L.map !== "function") {
    return;
  }

  const mode = container.dataset.wfLeafletMap; // "nearby" | "shg"
  const bn = (state.womenFarmer?.lang || (state.lang === "bn" ? "BN" : "EN")) === "BN";
  const nb = state.womenNearby || {};
  const apiRes = nb.apiResult || null;
  const gpsCoords = nb.gpsCoords || null;
  const selectedCoords = nb.selectedCoords || null;
  const radiusKm = normalizeRadiusKm(nb.radiusKm || 5);
  const pinCenterCoords = apiRes?.centerCoords || null;

  const originCoords =
    selectedCoords && isValidIndiaCoordinate(selectedCoords.lat, selectedCoords.lng)
      ? selectedCoords
      : gpsCoords && isValidIndiaCoordinate(gpsCoords.lat, gpsCoords.lng)
        ? gpsCoords
        : pinCenterCoords && isValidIndiaCoordinate(pinCenterCoords.lat, pinCenterCoords.lng)
          ? pinCenterCoords
          : null;

  let shopMarkers = [];
  let shgMarkers = [];
  let focusId = "";

  if (mode === "nearby") {
    const activePin = nb.activePin || "";
    const resolvedDistrict = apiRes?.postal?.district || "";
    const verifiedShops = (state.nearbyServiceListings || []).filter(
      (x) => x.published === true && !x.isArchived
    );
    const surroundingPins = activePin ? getSurroundingPinSuggestions(activePin, verifiedShops, resolvedDistrict) : [];
    const filtered = filterNearbyListings({
      verifiedListings: state.nearbyServiceListings || [],
      liveDirectoryListings: apiRes?.liveListings || [],
      myPendingListings: [],
      pinCode: activePin,
      surroundingPins,
      district: resolvedDistrict,
      districtFilter: nb.districtFilter || "ALL",
      category: nb.category || "ALL",
      search: nb.search || "",
      radiusKm,
      userCoords: gpsCoords,
      selectedCoords,
      pinCenterCoords
    });
    shopMarkers = filtered.allResults.filter((x) => isValidIndiaCoordinate(x.lat, x.lng));
    focusId = nb.selectedMapId || "";
  } else {
    const validPin = validatePinCode(nb.shgPin || "");
    const verifiedShgs = (state.shgDirectoryListings || []).filter(
      (x) => x.verificationStatus === "ADMIN_VERIFIED" && x.published
    );
    const surroundingPins = validPin.valid
      ? getSurroundingPinSuggestions(validPin.pin, verifiedShgs, nb.shgDistrict !== "ALL" ? nb.shgDistrict : "")
      : [];
    const shgFiltered = filterShgListings({
      verifiedShgs: state.shgDirectoryListings || [],
      pinCode: validPin.valid ? validPin.pin : "",
      surroundingPins,
      district: nb.shgDistrict || "ALL",
      block: nb.shgBlock || "",
      village: nb.shgVillage || "",
      search: nb.shgSearch || "",
      userCoords: gpsCoords
    });
    shgMarkers = shgFiltered.allShgs.filter((x) => isValidIndiaCoordinate(x.lat, x.lng));
    focusId = nb.selectedShgMapId || "";
  }

  destroyWomenNearbyLeafletMap();
  container.innerHTML = "";

  const focusedItem = [...shopMarkers, ...shgMarkers].find((x) => x.id === focusId) || null;
  let centerLat = 22.9868;
  let centerLng = 87.8550;
  let zoom = 7;

  if (focusedItem) {
    centerLat = Number(focusedItem.lat);
    centerLng = Number(focusedItem.lng);
    zoom = 15;
  } else if (originCoords) {
    centerLat = Number(originCoords.lat);
    centerLng = Number(originCoords.lng);
    zoom = radiusKm === 20 ? 11 : radiusKm === 10 ? 12 : 13;
  } else if (shopMarkers.length || shgMarkers.length) {
    const first = shopMarkers[0] || shgMarkers[0];
    centerLat = Number(first.lat);
    centerLng = Number(first.lng);
    zoom = 13;
  }

  try {
    const map = L.map(container, {
      center: [centerLat, centerLng],
      zoom,
      maxZoom: 18,
      scrollWheelZoom: false
    });
    activeLeafletMap = map;
    activeMapContainerId = container.id || mode;

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
    }).addTo(map);

    const boundsPoints = [];

    // Draw active search point & radius circle in Nearby Services mode
    if (mode === "nearby" && originCoords) {
      L.circle([Number(originCoords.lat), Number(originCoords.lng)], {
        radius: radiusKm * 1000,
        color: "#15803D",
        fillColor: "#22C55E",
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: "6, 4"
      }).addTo(map);

      L.circleMarker([Number(originCoords.lat), Number(originCoords.lng)], {
        radius: 8,
        color: "#1D4ED8",
        fillColor: "#3B82F6",
        fillOpacity: 0.95,
        weight: 2
      })
        .addTo(map)
        .bindPopup(
          `<strong>${escapeHtml(originCoords.label || (bn ? "নির্বাচিত অনুসন্ধান অবস্থান" : "Selected Search Centre"))}</strong><br/><span style="font-size:11px;">${radiusKm} km radius</span>`
        );
      boundsPoints.push([Number(originCoords.lat), Number(originCoords.lng)]);
    }

    // Allow users to click on the map in Nearby Services mode to pick an exact search location
    if (mode === "nearby") {
      map.on("click", (ev) => {
        const lat = Number(ev?.latlng?.lat);
        const lng = Number(ev?.latlng?.lng);
        if (!isValidIndiaCoordinate(lat, lng)) return;
        document.dispatchEvent(
          new CustomEvent("gjv-nearby-map-pick", {
            detail: { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) }
          })
        );
      });
    }

    for (const shop of shopMarkers) {
      const lat = Number(shop.lat);
      const lng = Number(shop.lng);
      const isVerified = shop.verificationStatus === "ADMIN_VERIFIED";
      const m = L.circleMarker([lat, lng], {
        radius: isVerified ? 9 : 7,
        color: isVerified ? "#14532D" : "#0369A1",
        fillColor: isVerified ? "#22C55E" : "#38BDF8",
        fillOpacity: 0.9,
        weight: 2
      })
        .addTo(map)
        .bindPopup(buildMarkerPopupHtml(shop, { isShg: false, bn, originCoords }));
      if (shop.id === focusId) m.openPopup();
      boundsPoints.push([lat, lng]);
    }

    for (const shg of shgMarkers) {
      const lat = Number(shg.lat);
      const lng = Number(shg.lng);
      const m = L.circleMarker([lat, lng], {
        radius: 9,
        color: "#701A75",
        fillColor: "#D946EF",
        fillOpacity: 0.9,
        weight: 2
      })
        .addTo(map)
        .bindPopup(buildMarkerPopupHtml(shg, { isShg: true, bn, originCoords }));
      if (shg.id === focusId) m.openPopup();
      boundsPoints.push([lat, lng]);
    }

    if (!focusedItem && boundsPoints.length >= 2) {
      map.fitBounds(boundsPoints, { padding: [32, 32], maxZoom: 14 });
    }
    setTimeout(() => {
      try { map.invalidateSize(); } catch (_) {}
    }, 120);
  } catch (_) {
    destroyWomenNearbyLeafletMap();
  }
}
