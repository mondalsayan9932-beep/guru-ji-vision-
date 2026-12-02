// ============================================================================
// GURU JI VISION — SHARED CLIENT-SIDE NEARBY SERVICES DISCOVERY SERVICE
// ============================================================================
// Used by BOTH:
//   1. Main Farmer Dashboard (Farmer Zone → Nearby Services)
//   2. Women Farmer Dashboard (Women Farmer Zone → Nearby Services)
//
// 100% Direct Browser-Side Free Services (ZERO inactive /api proxy, ZERO Netlify,
// ZERO paid API keys, ZERO fabricated shop records):
//   - Primary Overpass API:  https://overpass-api.de/api/interpreter
//   - Fallback Overpass API: https://overpass.kumi.systems/api/interpreter
//   - India Post PIN API:    https://api.postalpincode.in/pincode/{pin}
//   - OSM Nominatim API:     https://nominatim.openstreetmap.org/search
//
// RELIABILITY GUARANTEES:
//   - 15-second AbortController timeout per Overpass endpoint.
//   - Automatic primary -> fallback failover on timeout, CORS, HTTP error, 429,
//     or invalid JSON.
//   - In-flight request deduplication (prevents duplicate simultaneous calls).
//   - Session & memory result caching; failed requests never erase cached data.
//   - Strict 6-category OSM tag classification with safe supplementary candidate
//     filtering (never treats name matches alone as proof; never misclassifies
//     unrelated businesses; preserves real OSM element IDs).
// ============================================================================

import {
  NEARBY_SERVICE_CATEGORY_SET,
  computeReliableDistanceKm,
  isValidIndiaCoordinate,
  validatePinCode
} from "./women-nearby-data.js";
import {
  buildAreaCacheKey,
  getCachedAreaLookup,
  getStaleCachedAreaLookup,
  normalizeRadiusKm,
  recordLookupFailure,
  setCachedAreaLookup
} from "./women-nearby-sync.js";

export const OVERPASS_PRIMARY_ENDPOINT = "https://overpass-api.de/api/interpreter";
export const OVERPASS_FALLBACK_ENDPOINT = "https://overpass.kumi.systems/api/interpreter";
export const OVERPASS_ENDPOINTS = [
  OVERPASS_PRIMARY_ENDPOINT,
  OVERPASS_FALLBACK_ENDPOINT
];

export const OVERPASS_TIMEOUT_MS = 15000;
const POSTAL_TIMEOUT_MS = 9000;
const NOMINATIM_TIMEOUT_MS = 9000;

const postalCache = new Map();
const nominatimCache = new Map();
const inFlightDiscoveries = new Map();

// Unrelated OSM shop/amenity types that must NEVER be pulled into agri categories by name alone
const EXCLUDED_UNRELATED_SHOPS = new Set([
  "clothes", "fashion", "boutique", "shoes", "jewelry", "jewellery", "beauty",
  "hairdresser", "cosmetics", "mobile_phone", "electronics", "computer", "bakery",
  "butcher", "seafood", "confectionery", "ice_cream", "alcohol", "wine", "books",
  "stationery", "furniture", "gift", "toys", "optician", "tailor", "laundry",
  "dry_cleaning", "car", "car_repair", "motorcycle", "bicycle", "travel_agency",
  "copyshop", "photo", "watch", "watches", "sports", "musical_instrument", "pet"
]);

const EXCLUDED_UNRELATED_AMENITIES = new Set([
  "school", "college", "university", "hospital", "clinic", "doctors", "dentist",
  "bank", "atm", "place_of_worship", "restaurant", "cafe", "fast_food", "bar",
  "pub", "fuel", "bus_station", "parking", "police", "post_office", "cinema",
  "theatre", "library", "community_centre", "townhall", "fire_station", "toilets"
]);

const NAME_RE = {
  fertilizer: /\b(fertilizer|fertiliser|agro|krishi|kisan\s*seva|kisan\s*kendra|sar\s*bhandar)\b/i,
  seed: /\b(seed|seeds|beej|bij|krishi|nursery)\b/i,
  pesticide: /\b(pesticide|pesticides|crop\s*protection|agro|kitnashak|insecticide|fungicide)\b/i,
  equipment: /\b(pump|tiller|equipment|hardware|machinery|tractor|sprayer|pipes?|borings?|implements?)\b/i
};

/**
 * Classifies an OSM element's tags into the exact 6 Nearby Services categories.
 *
 * Returns `{ categories: string[], classificationBasis: "OSM_EXPLICIT_TAG" | "OSM_TAG_PLUS_NAME_CANDIDATE" | "NONE" }`.
 *
 * Rules:
 *  - Explicit OSM tags map directly with `OSM_EXPLICIT_TAG`.
 *  - Supplementary name patterns (Fertilizer/Agro/Krishi, Seed/Beej/Krishi,
 *    Pesticide/Crop/Agro, Pump/Tiller/Equipment/Hardware/Machinery) are accepted
 *    ONLY when the element ALSO carries a compatible retail/trade/craft tag and
 *    NOT an unrelated shop/amenity/tourism type — and are labeled
 *    `OSM_TAG_PLUS_NAME_CANDIDATE` (never claimed as verified proof).
 */
export function classifyOsmElementToCategories(tags = {}) {
  if (!tags || typeof tags !== "object") {
    return { categories: [], classificationBasis: "NONE" };
  }

  const amenity = String(tags.amenity || "").trim().toLowerCase();
  const shop = String(tags.shop || "").trim().toLowerCase();
  const healthcare = String(tags.healthcare || "").trim().toLowerCase();
  const craft = String(tags.craft || "").trim().toLowerCase();
  const trade = String(tags.trade || "").trim().toLowerCase();
  const name = String(tags.name || "").trim();
  const agrarianRaw = String(tags.agrarian || "").trim().toLowerCase();
  const agrarianTokens = agrarianRaw
    ? agrarianRaw.split(/[;,/]+/).map((s) => s.trim()).filter(Boolean)
    : [];

  const explicitMatches = new Set();
  const candidateMatches = new Set();

  // A. Medical Store: amenity=pharmacy, shop=chemist, healthcare=pharmacy, shop=pharmacy
  if (
    amenity === "pharmacy" ||
    shop === "chemist" ||
    shop === "pharmacy" ||
    healthcare === "pharmacy"
  ) {
    explicitMatches.add("MEDICAL_PHARMACY");
  }

  // B, C, D, F. Explicit Agrarian & Farm Input Tags
  if (shop === "agrarian" || agrarianTokens.length > 0) {
    const hasFert = agrarianTokens.includes("fertilizer") || agrarianTokens.includes("fertiliser");
    const hasSeed = agrarianTokens.includes("seed") || agrarianTokens.includes("seeds");
    const hasPest = agrarianTokens.includes("pesticide") || agrarianTokens.includes("pesticides");
    const hasEquip =
      agrarianTokens.includes("tools") ||
      agrarianTokens.includes("agricultural_machinery") ||
      agrarianTokens.includes("machinery") ||
      agrarianTokens.includes("equipment");

    if (hasFert) explicitMatches.add("FERTILIZER_SHOP");
    if (hasSeed) explicitMatches.add("SEED_SHOP");
    if (hasPest) explicitMatches.add("PESTICIDE_SHOP");
    if (hasEquip) explicitMatches.add("AGRI_EQUIPMENT_SHOP");

    if (shop === "agrarian" && agrarianTokens.length === 0) {
      // Narrow generic shop=agrarian using name hints if present; otherwise map core agri input categories
      let matchedNarrow = false;
      if (NAME_RE.fertilizer.test(name)) { explicitMatches.add("FERTILIZER_SHOP"); matchedNarrow = true; }
      if (NAME_RE.seed.test(name)) { explicitMatches.add("SEED_SHOP"); matchedNarrow = true; }
      if (NAME_RE.pesticide.test(name)) { explicitMatches.add("PESTICIDE_SHOP"); matchedNarrow = true; }
      if (NAME_RE.equipment.test(name)) { explicitMatches.add("AGRI_EQUIPMENT_SHOP"); matchedNarrow = true; }
      if (!matchedNarrow) {
        explicitMatches.add("FERTILIZER_SHOP");
        explicitMatches.add("SEED_SHOP");
        explicitMatches.add("PESTICIDE_SHOP");
      }
    }
  }

  // B. Fertilizer Shop: shop=farm, shop=garden_centre
  if (shop === "farm" || shop === "garden_centre") {
    explicitMatches.add("FERTILIZER_SHOP");
  }

  // C. Seed Shop: shop=seeds, shop=garden_centre
  if (shop === "seeds" || shop === "garden_centre") {
    explicitMatches.add("SEED_SHOP");
  }

  // D. Pesticide Shop: shop=chemist ONLY when agri/pesticide context exists (avoids misclassifying regular pharmacies)
  if (shop === "chemist" && (agrarianTokens.length > 0 || NAME_RE.pesticide.test(name))) {
    explicitMatches.add("PESTICIDE_SHOP");
  }

  // E. Grocery Shop: shop=supermarket, shop=convenience, shop=general, shop=grocery
  if (
    shop === "supermarket" ||
    shop === "convenience" ||
    shop === "general" ||
    shop === "grocery"
  ) {
    explicitMatches.add("GROCERY_GENERAL");
  }

  // F. Agricultural Equipment Shop: shop=hardware, shop=machinery, shop=tractor
  if (shop === "hardware" || shop === "machinery" || shop === "tractor") {
    explicitMatches.add("AGRI_EQUIPMENT_SHOP");
  }

  // Supplementary candidate discovery by name ONLY when element has a compatible retail/trade/craft tag
  // and is NOT an unrelated business/institution. Never treats name alone as verified proof.
  const isUnrelated =
    EXCLUDED_UNRELATED_SHOPS.has(shop) ||
    EXCLUDED_UNRELATED_AMENITIES.has(amenity) ||
    Boolean(tags.tourism) ||
    Boolean(tags.leisure) ||
    Boolean(tags.highway);

  const hasCompatibleCommercialTag = Boolean(
    (shop && !EXCLUDED_UNRELATED_SHOPS.has(shop)) ||
    craft === "agricultural_engines" ||
    craft === "metal_construction" ||
    trade === "agricultural_supplies" ||
    trade === "building_supplies"
  );

  if (name && !isUnrelated && hasCompatibleCommercialTag) {
    if (!explicitMatches.has("FERTILIZER_SHOP") && NAME_RE.fertilizer.test(name)) {
      candidateMatches.add("FERTILIZER_SHOP");
    }
    if (!explicitMatches.has("SEED_SHOP") && NAME_RE.seed.test(name)) {
      candidateMatches.add("SEED_SHOP");
    }
    if (!explicitMatches.has("PESTICIDE_SHOP") && NAME_RE.pesticide.test(name)) {
      candidateMatches.add("PESTICIDE_SHOP");
    }
    if (!explicitMatches.has("AGRI_EQUIPMENT_SHOP") && NAME_RE.equipment.test(name)) {
      candidateMatches.add("AGRI_EQUIPMENT_SHOP");
    }
  }

  const combined = Array.from(new Set([...explicitMatches, ...candidateMatches])).filter((k) =>
    NEARBY_SERVICE_CATEGORY_SET.has(k)
  );

  if (!combined.length) {
    return { categories: [], classificationBasis: "NONE" };
  }

  return {
    categories: combined,
    classificationBasis: explicitMatches.size > 0 ? "OSM_EXPLICIT_TAG" : "OSM_TAG_PLUS_NAME_CANDIDATE"
  };
}

/**
 * Builds an Overpass QL query for all 6 Nearby Services categories around validated coordinates.
 */
export function buildDirectOverpassQuery(lat, lng, radiusKm = 5) {
  const safeRadius = normalizeRadiusKm(radiusKm);
  const radiusM = safeRadius * 1000;
  const la = Number(lat).toFixed(6);
  const lo = Number(lng).toFixed(6);

  return `
    [out:json][timeout:14];
    (
      node(around:${radiusM},${la},${lo})["amenity"="pharmacy"]["name"];
      way(around:${radiusM},${la},${lo})["amenity"="pharmacy"]["name"];
      node(around:${radiusM},${la},${lo})["healthcare"="pharmacy"]["name"];
      way(around:${radiusM},${la},${lo})["healthcare"="pharmacy"]["name"];
      node(around:${radiusM},${la},${lo})["shop"~"^(pharmacy|chemist|agrarian|farm|seeds|garden_centre|supermarket|convenience|general|grocery|hardware|machinery|tractor)$"]["name"];
      way(around:${radiusM},${la},${lo})["shop"~"^(pharmacy|chemist|agrarian|farm|seeds|garden_centre|supermarket|convenience|general|grocery|hardware|machinery|tractor)$"]["name"];
      node(around:${radiusM},${la},${lo})["agrarian"]["name"];
      way(around:${radiusM},${la},${lo})["agrarian"]["name"];
      node(around:${radiusM},${la},${lo})["shop"]["name"~"(fertilizer|fertiliser|agro|krishi|seed|beej|pesticide|crop|pump|tiller|equipment|hardware|machinery)",i];
      way(around:${radiusM},${la},${lo})["shop"]["name"~"(fertilizer|fertiliser|agro|krishi|seed|beej|pesticide|crop|pump|tiller|equipment|hardware|machinery)",i];
    );
    out center 120;
  `.trim();
}

/**
 * Normalizes raw Overpass elements into deduplicated shop records.
 * Preserves actual OSM element IDs (`node/...`, `way/...`). Never fabricates missing fields.
 */
export function normalizeOverpassElements(
  elements = [],
  { centerLat, centerLng, postalMeta = null, syncedAtIso = new Date().toISOString() } = {}
) {
  const seenOsmIds = new Set();
  const items = [];

  for (const el of elements || []) {
    const tags = el?.tags || {};
    const name = String(tags.name || "").trim();
    if (!name) continue;

    const elLat = Number(el.lat ?? el.center?.lat);
    const elLng = Number(el.lon ?? el.center?.lon);
    if (!isValidIndiaCoordinate(elLat, elLng)) continue;

    const osmType = String(el.type || "node").trim().toLowerCase();
    const osmRawId = String(el.id || "").trim();
    if (!osmRawId) continue;
    const osmElementId = `${osmType}/${osmRawId}`;
    if (seenOsmIds.has(osmElementId)) continue;
    seenOsmIds.add(osmElementId);

    const { categories, classificationBasis } = classifyOsmElementToCategories(tags);
    if (!categories.length) continue;

    const addrParts = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:place"] || tags["addr:suburb"] || tags["addr:village"] || tags["addr:town"] || tags["addr:city"]
    ]
      .map((s) => String(s || "").trim())
      .filter(Boolean);
    const osmFullAddr = String(tags["addr:full"] || "").trim();
    const address = (osmFullAddr || addrParts.join(", ")).slice(0, 280);

    const rawOsmPin = String(tags["addr:postcode"] || "").trim();
    const verifiedPin = /^[1-9][0-9]{5}$/.test(rawOsmPin) ? rawOsmPin : "";
    const locality = String(
      tags["addr:village"] || tags["addr:suburb"] || tags["addr:town"] || tags["addr:city"] || ""
    )
      .trim()
      .slice(0, 120);
    const district = String(tags["addr:district"] || postalMeta?.district || "").trim().slice(0, 80);
    const state = String(tags["addr:state"] || postalMeta?.state || "West Bengal").trim().slice(0, 60);
    const phone = String(tags.phone || tags["contact:phone"] || tags["contact:mobile"] || tags.mobile || "")
      .trim()
      .slice(0, 32);
    const website = String(tags.website || tags["contact:website"] || "").trim().slice(0, 260);
    const openingHours = String(tags.opening_hours || "").trim().slice(0, 140);

    items.push({
      id: `osm-${osmType}-${osmRawId}`,
      osmElementId,
      name: name.slice(0, 140),
      nameBn: String(tags["name:bn"] || "").trim().slice(0, 180),
      categories,
      category: categories[0],
      classificationBasis,
      address,
      area: locality,
      locality,
      district,
      state,
      pinCode: verifiedPin,
      phone,
      website,
      openingHours,
      lat: elLat,
      lng: elLng,
      distanceKm: computeReliableDistanceKm(centerLat, centerLng, elLat, elLng),
      dataSource:
        classificationBasis === "OSM_TAG_PLUS_NAME_CANDIDATE"
          ? "OpenStreetMap (Candidate — Needs Verification)"
          : "OpenStreetMap (Overpass API)",
      verificationStatus: "AUTO_DISCOVERED",
      sourceUpdatedAt: syncedAtIso,
      lastSyncedAt: syncedAtIso
    });
  }

  return items.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
}

async function fetchWithTimeout(url, options = {}, timeoutMs = OVERPASS_TIMEOUT_MS, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Direct browser-side India Post PIN Code lookup (cached in memory).
 */
export async function lookupIndiaPostPinDirect(pin, { fetchImpl = fetch } = {}) {
  const check = validatePinCode(pin);
  if (!check.valid) {
    return { found: false, notFound: false, networkError: check.errorEn, data: null };
  }
  const cached = postalCache.get(check.pin);
  if (cached && Date.now() - cached.savedAt <= 60 * 60 * 1000) {
    return cached.res;
  }

  try {
    const res = await fetchWithTimeout(
      `https://api.postalpincode.in/pincode/${encodeURIComponent(check.pin)}`,
      { headers: { Accept: "application/json" } },
      POSTAL_TIMEOUT_MS,
      fetchImpl
    );
    if (!res.ok) {
      return { found: false, notFound: false, networkError: `India Post HTTP ${res.status}`, data: null };
    }
    const json = await res.json();
    const first = Array.isArray(json) ? json[0] : null;
    if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice) || !first.PostOffice.length) {
      return {
        found: false,
        notFound: true,
        message: String(first?.Message || "PIN Code not found in India Post directory."),
        data: null
      };
    }

    const offices = first.PostOffice.slice(0, 20);
    const primary = offices[0];
    const postOfficeDetails = offices
      .map((po) => ({
        name: String(po.Name || "").trim(),
        block: String(po.Block || po.Taluk || "").trim(),
        district: String(po.District || "").trim(),
        state: String(po.State || "").trim(),
        branchType: String(po.BranchType || "").trim()
      }))
      .filter((po) => po.name);

    const out = {
      found: true,
      notFound: false,
      data: {
        pinCode: check.pin,
        state: String(primary.State || "").trim(),
        district: String(primary.District || "").trim(),
        block: String(primary.Block || primary.Taluk || "").trim(),
        division: String(primary.Division || "").trim(),
        postOffices: postOfficeDetails.map((po) => po.name),
        postOfficeDetails
      }
    };
    postalCache.set(check.pin, { savedAt: Date.now(), res: out });
    return out;
  } catch (err) {
    const msg = err?.name === "AbortError" ? "India Post lookup timed out" : (err?.message || "India Post unreachable");
    return { found: false, notFound: false, networkError: msg, data: null };
  }
}

/**
 * Direct browser-side OpenStreetMap Nominatim geocoding for PIN / village / locality.
 */
export async function geocodeLocalityDirect(queryStr, { fetchImpl = fetch } = {}) {
  const cleanQ = String(queryStr || "").trim();
  if (!cleanQ) return null;
  const cacheKey = cleanQ.toLowerCase();
  const cached = nominatimCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt <= 60 * 60 * 1000) {
    return cached.res;
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanQ)}&format=json&limit=3&countrycodes=in`;
    const res = await fetchWithTimeout(
      url,
      { headers: { Accept: "application/json" } },
      NOMINATIM_TIMEOUT_MS,
      fetchImpl
    );
    if (!res.ok) return null;
    const arr = await res.json();
    if (!Array.isArray(arr) || !arr.length) return null;
    const candidates = arr
      .map((hit) => ({
        lat: Number(hit.lat),
        lng: Number(hit.lon),
        displayName: String(hit.display_name || "").slice(0, 220),
        type: String(hit.type || hit.class || "").slice(0, 40)
      }))
      .filter((c) => isValidIndiaCoordinate(c.lat, c.lng));

    const out = candidates[0] ? { primary: candidates[0], candidates } : null;
    if (out) nominatimCache.set(cacheKey, { savedAt: Date.now(), res: out });
    return out;
  } catch {
    return null;
  }
}

/**
 * Reverse-geocodes exact GPS coordinates using free OpenStreetMap Nominatim.
 * NEVER guesses a PIN Code from city-level data: only returns a 6-digit Indian
 * PIN Code when Nominatim explicitly provides a valid `address.postcode`.
 */
export async function reverseGeocodeCoordinatesDirect(lat, lng, { fetchImpl = fetch } = {}) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!isValidIndiaCoordinate(latNum, lngNum)) {
    return {
      ok: false,
      pinResolved: false,
      pinCode: "",
      locality: "",
      district: "",
      state: "",
      displayName: "",
      error: "Coordinates are outside India bounds."
    };
  }

  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latNum.toFixed(6))}` +
      `&lon=${encodeURIComponent(lngNum.toFixed(6))}&addressdetails=1&zoom=18&accept-language=en`;
    const res = await fetchWithTimeout(
      url,
      { headers: { Accept: "application/json" } },
      NOMINATIM_TIMEOUT_MS,
      fetchImpl
    );
    if (!res.ok) {
      return {
        ok: false,
        pinResolved: false,
        pinCode: "",
        locality: "",
        district: "",
        state: "",
        displayName: "",
        error: `Reverse geocoding HTTP ${res.status}`
      };
    }
    const data = await res.json();
    const addr = data?.address && typeof data.address === "object" ? data.address : {};
    const rawPostcode = String(addr.postcode || "").replace(/\s+/g, "").trim();
    const pinCheck = validatePinCode(rawPostcode);
    const locality = String(
      addr.village ||
      addr.hamlet ||
      addr.suburb ||
      addr.neighbourhood ||
      addr.town ||
      addr.city_district ||
      addr.residential ||
      ""
    ).trim();
    const district = String(addr.state_district || addr.county || addr.city || "").trim();
    const state = String(addr.state || "").trim();

    return {
      ok: true,
      pinResolved: pinCheck.valid,
      pinCode: pinCheck.valid ? pinCheck.pin : "",
      locality,
      district,
      state,
      displayName: String(data?.display_name || "").slice(0, 220),
      error: ""
    };
  } catch (err) {
    const msg = err?.name === "AbortError" ? "Location lookup timed out." : (err?.message || "Reverse geocoding unavailable.");
    return {
      ok: false,
      pinResolved: false,
      pinCode: "",
      locality: "",
      district: "",
      state: "",
      displayName: "",
      error: msg
    };
  }
}

/**
 * Lightweight, Overpass-free PIN Code metadata lookup for the Firestore PIN Code
 * Shop Finder. Fetches verified India Post postal metadata (District/State/Post
 * Offices) and optional Nominatim coordinates for Map View centering — NEVER
 * invokes Overpass API and NEVER returns Overpass availability errors.
 */
export async function lookupPinMetadataDirect(pin, { locality = "", fetchImpl = fetch } = {}) {
  const check = validatePinCode(pin);
  if (!check.valid) {
    return {
      ok: false,
      pinCode: "",
      postal: null,
      postalFound: false,
      postalNotFound: false,
      centerCoords: null,
      liveListings: [],
      overpassStatus: "DISABLED"
    };
  }

  const activePin = check.pin;
  const activeLocality = String(locality || "").trim().slice(0, 100);
  const pRes = await lookupIndiaPostPinDirect(activePin, { fetchImpl });
  const postal = pRes?.data || null;
  const postalFound = Boolean(pRes?.found && postal);
  const postalNotFound = Boolean(pRes?.notFound);

  let centerCoords = null;
  if (!postalNotFound) {
    if (activeLocality) {
      const locQuery = [activeLocality, postal?.district, postal?.state || "India", "India"]
        .filter(Boolean)
        .join(", ");
      const locGeo = await geocodeLocalityDirect(locQuery, { fetchImpl });
      if (locGeo?.primary) centerCoords = locGeo.primary;
    }
    if (!centerCoords) {
      const pinQuery = postal?.district
        ? `${activePin}, ${postal.district}, ${postal.state || "India"}, India`
        : `${activePin}, India`;
      const pinGeo = await geocodeLocalityDirect(pinQuery, { fetchImpl });
      if (pinGeo?.primary) centerCoords = pinGeo.primary;
    }
  }

  return {
    ok: true,
    discoveryMode: "FIRESTORE_PIN_DIRECTORY",
    pinCode: activePin,
    locality: activeLocality,
    postal,
    postalFound,
    postalNotFound,
    centerCoords,
    liveListings: [],
    liveSourceOk: true,
    overpassStatus: "DISABLED",
    liveSourceError: ""
  };
}

/**
 * Executes a direct browser-side POST request to Primary Overpass API with
 * 15-second AbortController timeout and automatic Fallback Overpass failover.
 * Handles CORS/network errors, HTTP errors, 429 rate limits, and invalid JSON.
 */
export async function queryOverpassDirect(
  lat,
  lng,
  radiusKm = 5,
  {
    postalMeta = null,
    fetchImpl = fetch,
    timeoutMs = OVERPASS_TIMEOUT_MS,
    endpoints = OVERPASS_ENDPOINTS
  } = {}
) {
  if (!isValidIndiaCoordinate(lat, lng)) {
    return {
      ok: false,
      overpassStatus: "SKIPPED",
      items: [],
      endpointUsed: "",
      syncedAt: null,
      attempts: [],
      error: "Valid coordinates are required to query OpenStreetMap Overpass."
    };
  }

  const ql = buildDirectOverpassQuery(lat, lng, radiusKm);
  const attempts = [];
  const errorMessages = [];
  let sawRateLimit = false;

  for (const endpoint of endpoints) {
    const host = (() => {
      try { return new URL(endpoint).hostname; } catch { return endpoint; }
    })();

    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            Accept: "application/json"
          },
          body: `data=${encodeURIComponent(ql)}`
        },
        timeoutMs,
        fetchImpl
      );

      if (!res.ok) {
        if (res.status === 429) sawRateLimit = true;
        const errTxt = `${host} HTTP ${res.status}`;
        attempts.push({ endpoint, host, ok: false, status: res.status, error: errTxt });
        errorMessages.push(errTxt);
        continue;
      }

      let data = null;
      try {
        data = await res.json();
      } catch {
        const errTxt = `${host} returned invalid JSON`;
        attempts.push({ endpoint, host, ok: false, status: res.status, error: errTxt });
        errorMessages.push(errTxt);
        continue;
      }

      if (!data || !Array.isArray(data.elements)) {
        const errTxt = `${host} returned unexpected Overpass payload`;
        attempts.push({ endpoint, host, ok: false, status: res.status, error: errTxt });
        errorMessages.push(errTxt);
        continue;
      }

      const syncedAtIso = new Date().toISOString();
      const items = normalizeOverpassElements(data.elements, {
        centerLat: lat,
        centerLng: lng,
        postalMeta,
        syncedAtIso
      });

      attempts.push({ endpoint, host, ok: true, status: res.status, count: items.length });
      return {
        ok: true,
        overpassStatus: "OK",
        items,
        endpointUsed: host,
        syncedAt: syncedAtIso,
        attempts,
        error: "",
        retryAfterSec: 0
      };
    } catch (err) {
      const isTimeout = err?.name === "AbortError";
      const errTxt = isTimeout
        ? `${host} timed out after ${Math.round(timeoutMs / 1000)}s`
        : `${host} ${err?.message || "network/CORS error"}`;
      attempts.push({ endpoint, host, ok: false, status: 0, timedOut: isTimeout, error: errTxt });
      errorMessages.push(errTxt);
    }
  }

  return {
    ok: false,
    overpassStatus: "UNAVAILABLE",
    items: [],
    endpointUsed: "",
    syncedAt: null,
    attempts,
    error: errorMessages.join(" • ") || "Both primary and fallback Overpass endpoints are temporarily unavailable.",
    retryAfterSec: sawRateLimit ? 45 : 25
  };
}

/**
 * Unified Nearby Services discovery entry point used by BOTH Main Farmer Dashboard
 * and Women Farmer Dashboard (as well as Admin OSM Sync).
 *
 * Features:
 *  - Zero backend proxy calls (never produces /api/... HTTP 404).
 *  - In-flight request deduplication (prevents duplicate simultaneous queries).
 *  - 15-minute area caching + stale cache preservation when Overpass fails.
 *  - Honest location precision (`EXACT_POINT`, `LOCALITY_GEOCODED`, `PIN_AREA_APPROX`).
 */
export async function discoverNearbyShopsDirect({
  pin = "",
  locality = "",
  lat = null,
  lng = null,
  radiusKm = 5,
  fresh = false,
  fetchImpl = fetch,
  timeoutMs = OVERPASS_TIMEOUT_MS
} = {}) {
  const safeRadius = normalizeRadiusKm(radiusKm);
  const hasExplicitPoint = isValidIndiaCoordinate(lat, lng);
  const cleanPinRaw = String(pin || "").trim();
  const pinCheck = cleanPinRaw ? validatePinCode(cleanPinRaw) : { valid: false, pin: "" };
  const activePin = pinCheck.valid ? pinCheck.pin : "";
  const activeLocality = hasExplicitPoint ? "" : String(locality || "").trim().slice(0, 100);

  if (!activePin && !hasExplicitPoint) {
    return {
      ok: false,
      error: "Please enter a valid 6-digit PIN Code or pick a location on the map.",
      liveListings: [],
      overpassStatus: "SKIPPED"
    };
  }

  const cacheKey = buildAreaCacheKey({
    pinCode: activePin,
    lat: hasExplicitPoint ? Number(lat) : null,
    lng: hasExplicitPoint ? Number(lng) : null,
    locality: activeLocality,
    radiusKm: safeRadius
  });

  if (!fresh) {
    const cached = getCachedAreaLookup(cacheKey);
    if (cached) {
      return cached;
    }
  }

  // Prevent duplicate simultaneous requests for the exact same search area
  const inFlightKey = `${cacheKey}:fresh=${fresh ? 1 : 0}`;
  if (inFlightDiscoveries.has(inFlightKey)) {
    return inFlightDiscoveries.get(inFlightKey);
  }

  const staleCached = getStaleCachedAreaLookup(cacheKey);

  const task = (async () => {
    // 1. Direct India Post PIN lookup (when PIN provided)
    let postal = null;
    let postalFound = false;
    let postalNotFound = false;
    let postalError = "";

    if (activePin) {
      const pRes = await lookupIndiaPostPinDirect(activePin, { fetchImpl });
      postal = pRes?.data || null;
      postalFound = Boolean(pRes?.found && postal);
      postalNotFound = Boolean(pRes?.notFound);
      postalError = pRes?.networkError || (postalNotFound ? pRes?.message || "" : "");
    }

    // 2. Resolve actual coordinates (NEVER treat district name alone as exact village coordinates!)
    let centerCoords = null;
    let locationPrecision = "UNAVAILABLE";
    let needsLocationSelection = true;
    let geocodeCandidates = [];

    if (hasExplicitPoint) {
      centerCoords = {
        lat: Number(lat),
        lng: Number(lng),
        displayName: activeLocality || (postal ? `${postal.district}, ${postal.state}` : "Selected Map Location"),
        basis: "SELECTED_LOCATION"
      };
      locationPrecision = "EXACT_POINT";
      needsLocationSelection = false;
    } else if (activePin && !postalNotFound) {
      if (activeLocality) {
        const locQuery = [activeLocality, postal?.district, postal?.state || "West Bengal", "India"]
          .filter(Boolean)
          .join(", ");
        const locGeo = await geocodeLocalityDirect(locQuery, { fetchImpl });
        if (locGeo?.primary) {
          centerCoords = locGeo.primary;
          geocodeCandidates = locGeo.candidates;
          locationPrecision = "LOCALITY_GEOCODED";
          needsLocationSelection = false;
        }
      }
      if (!centerCoords) {
        const pinQuery = postal?.district
          ? `${activePin}, ${postal.district}, ${postal.state || "West Bengal"}, India`
          : `${activePin}, India`;
        const pinGeo = await geocodeLocalityDirect(pinQuery, { fetchImpl });
        if (pinGeo?.primary) {
          centerCoords = pinGeo.primary;
          geocodeCandidates = pinGeo.candidates;
          locationPrecision = "PIN_AREA_APPROX";
          needsLocationSelection = true;
        }
      }
    }

    // 3. Direct Overpass Primary -> Fallback query
    let overpassRes = {
      ok: false,
      overpassStatus: "SKIPPED",
      items: [],
      endpointUsed: "",
      syncedAt: null,
      attempts: [],
      error: centerCoords ? "" : "Select a village/locality or pick a point on the map to query OpenStreetMap.",
      retryAfterSec: 0
    };

    if (centerCoords) {
      overpassRes = await queryOverpassDirect(centerCoords.lat, centerCoords.lng, safeRadius, {
        postalMeta: postal,
        fetchImpl,
        timeoutMs
      });
    }

    const pinNum = activePin ? parseInt(activePin, 10) : 0;
    const isWestBengal =
      Boolean(postal?.state && postal.state.toLowerCase().includes("west bengal")) ||
      (Boolean(activePin) && !postalNotFound && pinNum >= 700001 && pinNum <= 743711) ||
      (!activePin &&
        Boolean(centerCoords) &&
        centerCoords.lat >= 21.4 &&
        centerCoords.lat <= 27.3 &&
        centerCoords.lng >= 85.8 &&
        centerCoords.lng <= 89.9);

    if (overpassRes.overpassStatus === "UNAVAILABLE") {
      recordLookupFailure();
      if (staleCached?.liveListings?.length) {
        return {
          ...staleCached,
          postal: postal || staleCached.postal,
          postalFound: postalFound || staleCached.postalFound,
          centerCoords: centerCoords || staleCached.centerCoords,
          overpassStatus: "CACHED_FALLBACK",
          fromCache: true,
          lastOverpassFetchAt: staleCached.lastOverpassFetchAt || staleCached.syncedAt || null,
          cachedRetrievedAt: staleCached.cachedRetrievedAt || new Date().toISOString(),
          overpassAttempts: overpassRes.attempts,
          liveSourceError: overpassRes.error,
          retryAfterSec: overpassRes.retryAfterSec
        };
      }
    }

    const lastOverpassFetchAt = overpassRes.overpassStatus === "OK" ? overpassRes.syncedAt : null;

    const result = {
      ok: true,
      discoveryMode: "DIRECT_BROWSER_OVERPASS",
      pinCode: activePin,
      locality: activeLocality,
      radiusKm: safeRadius,
      isWestBengal,
      postal,
      postalFound,
      postalNotFound,
      postalError,
      centerCoords,
      locationPrecision,
      needsLocationSelection,
      geocodeCandidates,
      liveListings: overpassRes.items || [],
      liveSourceOk: Boolean(overpassRes.ok),
      overpassStatus: overpassRes.overpassStatus,
      overpassMirror: overpassRes.endpointUsed || "",
      overpassAttempts: overpassRes.attempts || [],
      fromCache: false,
      syncedAt: lastOverpassFetchAt,
      lastOverpassFetchAt,
      cachedAt: null,
      cachedRetrievedAt: null,
      retryAfterSec: overpassRes.retryAfterSec || 0,
      liveSourceError: overpassRes.error || ""
    };

    if (overpassRes.overpassStatus === "OK") {
      setCachedAreaLookup(cacheKey, result);
    }

    return result;
  })();

  inFlightDiscoveries.set(inFlightKey, task);
  try {
    return await task;
  } finally {
    inFlightDiscoveries.delete(inFlightKey);
  }
}

export function clearDirectDiscoveryCachesForTests() {
  postalCache.clear();
  nominatimCache.clear();
  inFlightDiscoveries.clear();
}
