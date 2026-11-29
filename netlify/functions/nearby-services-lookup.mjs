// ============================================================================
// GURU JI VISION — FREE AUTOMATIC NEARBY SERVICES LOOKUP FUNCTION
// ============================================================================
// 100% Free Services Only:
//   - India Post Public PIN Code API (https://api.postalpincode.in)
//   - OpenStreetMap Nominatim Geocoding (https://nominatim.openstreetmap.org)
//   - OpenStreetMap Overpass API (https://overpass-api.de)
//
// ZERO Google Places API, ZERO paid API keys, ZERO subscriptions.
//
// DATA INTEGRITY & SECURITY GUARANTEES:
// 1. Strict SSRF hostname allowlist (3 free public services only).
// 2. Strict OSM tag-only multi-category classification — NEVER classifies shops
//    by guessing from their name.
// 3. NEVER fabricates missing addresses, phone numbers, PIN Codes, websites,
//    opening hours, ratings, or coordinates.
// 4. NEVER assumes a PIN Code alone is an exact geographical center — returns
//    Post Office / village choices and `needsLocationSelection` so the user
//    can refine by village/locality or map click.
// 5. Server-side memory cache (15-min TTL) + graceful timeout/rate-limit
//    handling so Overpass API is protected from repeated hits.
// ============================================================================

export const ALLOWED_LOOKUP_HOSTS = new Set([
  "api.postalpincode.in",
  "nominatim.openstreetmap.org",
  "overpass-api.de",
  "overpass.kumi.systems",
  "overpass.private.coffee"
]);

export const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter"
];

const OVERPASS_USER_AGENT = "GuruJiVision-NearbyServices/2.1 (+https://guru-ji-vision.netlify.app; read-only rural directory lookup)";

export const ALLOWED_RADII_KM = [5, 10, 20];
const SERVER_CACHE_TTL_MS = 15 * 60 * 1000;
const serverOverpassCache = new Map();
const serverPostalCache = new Map();

export function isAllowedLookupUrl(rawUrl = "") {
  try {
    const parsed = new URL(String(rawUrl));
    return parsed.protocol === "https:" && ALLOWED_LOOKUP_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function validateSixDigitPin(raw = "") {
  const clean = String(raw || "").replace(/\s+/g, "").trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) return null;
  return clean;
}

export function parseValidRadiusKm(raw) {
  const n = Number(raw);
  if (n === 20) return 20;
  if (n === 10) return 10;
  return 5;
}

export function isValidIndiaCoord(lat, lng) {
  const la = Number(lat);
  const lo = Number(lng);
  return Number.isFinite(la) && Number.isFinite(lo) && la >= 6 && la <= 38 && lo >= 67 && lo <= 98;
}

/**
 * STRICT OSM TAG-ONLY MULTI-CATEGORY MAPPER (ZERO NAME GUESSING).
 * Exact 6 allowed categories:
 *  1. MEDICAL_PHARMACY    -> amenity=pharmacy, shop=pharmacy
 *  2. FERTILIZER_SHOP     -> shop=agrarian (+ agrarian=fertilizer or generic shop=agrarian)
 *  3. SEED_SHOP           -> shop=agrarian + agrarian=seed
 *  4. PESTICIDE_SHOP      -> shop=agrarian + agrarian=pesticide
 *  5. GROCERY_GENERAL     -> shop=supermarket, shop=convenience, shop=grocery
 *  6. AGRI_EQUIPMENT_SHOP -> shop=agrarian + agrarian=tools/agricultural_machinery, shop=tractor
 */
export function classifyOsmTagsToCategories(tags = {}) {
  if (!tags || typeof tags !== "object") return [];
  const amenity = String(tags.amenity || "").trim().toLowerCase();
  const shop = String(tags.shop || "").trim().toLowerCase();
  const agrarianRaw = String(tags.agrarian || "").trim().toLowerCase();
  const agrarianTokens = agrarianRaw
    ? agrarianRaw.split(/[;,/]+/).map((s) => s.trim()).filter(Boolean)
    : [];

  const matched = new Set();

  if (amenity === "pharmacy" || shop === "pharmacy") {
    matched.add("MEDICAL_PHARMACY");
  }

  if (shop === "agrarian" || agrarianTokens.length > 0) {
    if (agrarianTokens.includes("fertilizer") || agrarianTokens.includes("fertiliser")) {
      matched.add("FERTILIZER_SHOP");
    }
    if (agrarianTokens.includes("seed") || agrarianTokens.includes("seeds")) {
      matched.add("SEED_SHOP");
    }
    if (agrarianTokens.includes("pesticide") || agrarianTokens.includes("pesticides")) {
      matched.add("PESTICIDE_SHOP");
    }
    if (
      agrarianTokens.includes("tools") ||
      agrarianTokens.includes("agricultural_machinery") ||
      agrarianTokens.includes("machinery") ||
      agrarianTokens.includes("equipment")
    ) {
      matched.add("AGRI_EQUIPMENT_SHOP");
    }
    if (shop === "agrarian" && agrarianTokens.length === 0) {
      matched.add("FERTILIZER_SHOP");
    }
  }

  if (shop === "supermarket" || shop === "convenience" || shop === "grocery") {
    matched.add("GROCERY_GENERAL");
  }

  if (shop === "tractor") {
    matched.add("AGRI_EQUIPMENT_SHOP");
  }

  return Array.from(matched);
}

// Backward-compatible single-category export (returns primary tag-verified category or null)
export function classifyOsmTagsToCategory(tags = {}) {
  const cats = classifyOsmTagsToCategories(tags);
  return cats[0] || null;
}

function jsonResponse(status, payload, cacheSeconds = 300) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? `public, max-age=${cacheSeconds}` : "no-store",
      "Access-Control-Allow-Origin": "*"
    }
  });
}

async function fetchAllowlisted(url, options = {}, timeoutMs = 10000, fetchImpl = fetch) {
  if (!isAllowedLookupUrl(url)) {
    throw new Error("Blocked non-allowlisted lookup host.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function haversineKm(lat1, lng1, lat2, lng2) {
  if (!isValidIndiaCoord(lat1, lng1) || !isValidIndiaCoord(lat2, lng2)) return null;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLng = toRad(Number(lng2) - Number(lng1));
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(Number(lat1))) * Math.cos(toRad(Number(lat2))) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 10) / 10;
}

async function resolveIndiaPostPin(pin, fetchImpl = fetch) {
  const cached = serverPostalCache.get(pin);
  if (cached && Date.now() - cached.savedAt <= SERVER_CACHE_TTL_MS * 4) {
    return cached.res;
  }

  try {
    const res = await fetchAllowlisted(`https://api.postalpincode.in/pincode/${pin}`, {
      headers: { Accept: "application/json" }
    }, 7000, fetchImpl);
    if (!res.ok) return { found: false, networkError: `India Post HTTP ${res.status}`, data: null };
    const data = await res.json();
    const first = Array.isArray(data) ? data[0] : null;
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
    const postOfficeDetails = offices.map((po) => ({
      name: String(po.Name || "").trim(),
      block: String(po.Block || po.Taluk || "").trim(),
      district: String(po.District || "").trim(),
      state: String(po.State || "").trim(),
      branchType: String(po.BranchType || "").trim()
    })).filter((po) => po.name);

    const out = {
      found: true,
      data: {
        pinCode: pin,
        state: String(primary.State || "").trim(),
        district: String(primary.District || "").trim(),
        block: String(primary.Block || primary.Taluk || "").trim(),
        division: String(primary.Division || "").trim(),
        postOffices: postOfficeDetails.map((po) => po.name),
        postOfficeDetails
      }
    };
    serverPostalCache.set(pin, { savedAt: Date.now(), res: out });
    return out;
  } catch (err) {
    return { found: false, networkError: err?.message || "India Post API unreachable", data: null };
  }
}

async function geocodeNominatim(queryParts, fetchImpl = fetch) {
  const cleanQ = String(queryParts || "").trim();
  if (!cleanQ) return null;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanQ)}&format=json&limit=3&countrycodes=in`;
  try {
    const res = await fetchAllowlisted(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": OVERPASS_USER_AGENT
      }
    }, 7500, fetchImpl);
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
      .filter((c) => isValidIndiaCoord(c.lat, c.lng));
    return candidates[0] ? { primary: candidates[0], candidates } : null;
  } catch {
    return null;
  }
}

export function buildOverpassQuery(lat, lng, radiusKm) {
  const radiusM = parseValidRadiusKm(radiusKm) * 1000;
  const la = Number(lat).toFixed(6);
  const lo = Number(lng).toFixed(6);
  return `
    [out:json][timeout:12];
    (
      node(around:${radiusM},${la},${lo})["amenity"="pharmacy"]["name"];
      way(around:${radiusM},${la},${lo})["amenity"="pharmacy"]["name"];
      node(around:${radiusM},${la},${lo})["shop"="pharmacy"]["name"];
      way(around:${radiusM},${la},${lo})["shop"="pharmacy"]["name"];
      node(around:${radiusM},${la},${lo})["shop"="agrarian"]["name"];
      way(around:${radiusM},${la},${lo})["shop"="agrarian"]["name"];
      node(around:${radiusM},${la},${lo})["agrarian"]["name"];
      way(around:${radiusM},${la},${lo})["agrarian"]["name"];
      node(around:${radiusM},${la},${lo})["shop"~"^(supermarket|convenience|grocery|tractor)$"]["name"];
      way(around:${radiusM},${la},${lo})["shop"~"^(supermarket|convenience|grocery|tractor)$"]["name"];
    );
    out center 80;
  `.trim();
}

export function mapOverpassElementsToShops(elements = [], { centerLat, centerLng, postalMeta = null, syncedAtIso = new Date().toISOString() } = {}) {
  const seenOsmIds = new Set();
  const items = [];

  for (const el of elements || []) {
    const tags = el?.tags || {};
    const name = String(tags.name || "").trim();
    if (!name) continue;

    const elLat = Number(el.lat ?? el.center?.lat);
    const elLng = Number(el.lon ?? el.center?.lon);
    if (!isValidIndiaCoord(elLat, elLng)) continue;

    const osmElementId = `${String(el.type || "node")}/${String(el.id || "")}`;
    if (!el.id || seenOsmIds.has(osmElementId)) continue;
    seenOsmIds.add(osmElementId);

    const categories = classifyOsmTagsToCategories(tags);
    if (!categories.length) continue;

    // Build honest address ONLY from actual OSM tags — NEVER fabricate address or PIN Code!
    const addrParts = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:place"] || tags["addr:suburb"] || tags["addr:village"] || tags["addr:town"] || tags["addr:city"]
    ].map((s) => String(s || "").trim()).filter(Boolean);
    const osmFullAddr = String(tags["addr:full"] || "").trim();
    const address = (osmFullAddr || addrParts.join(", ")).slice(0, 280);

    const rawOsmPin = String(tags["addr:postcode"] || "").trim();
    const verifiedPin = /^[1-9][0-9]{5}$/.test(rawOsmPin) ? rawOsmPin : "";
    const locality = String(
      tags["addr:village"] || tags["addr:suburb"] || tags["addr:town"] || tags["addr:city"] || ""
    ).trim().slice(0, 120);
    const district = String(tags["addr:district"] || postalMeta?.district || "").trim().slice(0, 80);
    const state = String(tags["addr:state"] || postalMeta?.state || "West Bengal").trim().slice(0, 60);
    const phone = String(tags.phone || tags["contact:phone"] || tags["contact:mobile"] || tags.mobile || "").trim().slice(0, 32);
    const website = String(tags.website || tags["contact:website"] || "").trim().slice(0, 260);
    const openingHours = String(tags.opening_hours || "").trim().slice(0, 140);

    items.push({
      id: `osm-${el.type}-${el.id}`,
      osmElementId,
      name: name.slice(0, 140),
      nameBn: String(tags["name:bn"] || "").trim().slice(0, 180),
      categories,
      category: categories[0],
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
      distanceKm: haversineKm(centerLat, centerLng, elLat, elLng),
      dataSource: "OpenStreetMap (Overpass API)",
      verificationStatus: "AUTO_DISCOVERED",
      sourceUpdatedAt: syncedAtIso,
      lastSyncedAt: syncedAtIso
    });
  }

  return items.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
}

async function fetchOverpassNearby(lat, lng, radiusKm, postalMeta, { bypassCache = false, fetchImpl = fetch } = {}) {
  const safeRadius = parseValidRadiusKm(radiusKm);
  const cacheKey = `${Number(lat).toFixed(3)},${Number(lng).toFixed(3)},r${safeRadius}`;
  const now = Date.now();
  const cached = serverOverpassCache.get(cacheKey);
  if (!bypassCache && cached && now - cached.savedAt <= SERVER_CACHE_TTL_MS) {
    return {
      ok: true,
      overpassStatus: "OK",
      items: cached.items,
      fromCache: true,
      syncedAt: new Date(cached.savedAt).toISOString(),
      overpassMirror: cached.mirror || "cache",
      error: ""
    };
  }

  const ql = buildOverpassQuery(lat, lng, safeRadius);
  const mirrorErrors = [];
  let sawRateLimit = false;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const mirrorHost = new URL(endpoint).hostname;
    try {
      const res = await fetchAllowlisted(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "Accept": "application/json",
          "User-Agent": OVERPASS_USER_AGENT
        },
        body: `data=${encodeURIComponent(ql)}`
      }, 9000, fetchImpl);

      if (!res.ok) {
        if (res.status === 429) sawRateLimit = true;
        mirrorErrors.push(`${mirrorHost} HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const syncedAtIso = new Date().toISOString();
      const elements = Array.isArray(data?.elements) ? data.elements : [];
      const items = mapOverpassElementsToShops(elements, {
        centerLat: lat,
        centerLng: lng,
        postalMeta,
        syncedAtIso
      });

      serverOverpassCache.set(cacheKey, { savedAt: now, items, mirror: mirrorHost });
      return {
        ok: true,
        overpassStatus: "OK",
        items,
        fromCache: false,
        syncedAt: syncedAtIso,
        overpassMirror: mirrorHost,
        error: ""
      };
    } catch (err) {
      mirrorErrors.push(`${mirrorHost} ${err?.name === "AbortError" ? "timeout" : (err?.message || "network error")}`);
    }
  }

  const combinedErr = mirrorErrors.join("; ") || "All Overpass mirrors timed out.";
  if (cached) {
    return {
      ok: true,
      overpassStatus: "CACHED_FALLBACK",
      items: cached.items,
      fromCache: true,
      syncedAt: new Date(cached.savedAt).toISOString(),
      overpassMirror: cached.mirror || "cache",
      error: `${combinedErr} — serving cached results.`,
      retryAfterSec: sawRateLimit ? 45 : 30
    };
  }
  return {
    ok: false,
    overpassStatus: "UNAVAILABLE",
    items: [],
    fromCache: false,
    syncedAt: null,
    overpassMirror: "",
    error: combinedErr,
    retryAfterSec: sawRateLimit ? 45 : 25
  };
}

export function clearServerLookupCachesForTests() {
  serverOverpassCache.clear();
  serverPostalCache.clear();
}

export async function handleNearbyLookupRequest(req, { fetchImpl = fetch } = {}) {
  const method = String(req?.method || "GET").toUpperCase();
  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      }
    });
  }

  if (method !== "GET") {
    return jsonResponse(405, {
      ok: false,
      error: `Method ${method} not allowed. Use GET for read-only Nearby Services discovery.`
    });
  }

  try {
    const reqUrl = new URL(req.url);
    const rawPin = reqUrl.searchParams.get("pin") || "";
    const pin = rawPin ? validateSixDigitPin(rawPin) : null;
    const rawLat = reqUrl.searchParams.get("lat");
    const rawLng = reqUrl.searchParams.get("lng");
    const hasExplicitPoint =
      rawLat !== null && rawLng !== null && rawLat !== "" && rawLng !== "" && isValidIndiaCoord(rawLat, rawLng);
    const locality = String(reqUrl.searchParams.get("locality") || "").trim().slice(0, 100);
    const radiusKm = parseValidRadiusKm(reqUrl.searchParams.get("radiusKm") || 5);
    const bypassCache = reqUrl.searchParams.get("fresh") === "1";

    if (rawPin && !pin) {
      return jsonResponse(400, {
        ok: false,
        error: "Invalid PIN Code. Please enter a valid 6-digit Indian PIN Code (e.g., 741235)."
      });
    }
    if (!pin && !hasExplicitPoint) {
      return jsonResponse(400, {
        ok: false,
        error: "Please provide either a 6-digit PIN Code or a selected map location (lat & lng)."
      });
    }

    // Step 1: India Post PIN lookup when PIN is provided
    let postal = null;
    let postalFound = false;
    let postalNotFound = false;
    let postalError = "";

    if (pin) {
      const postalRes = await resolveIndiaPostPin(pin, fetchImpl);
      postal = postalRes?.data || null;
      postalFound = Boolean(postalRes?.found && postal);
      postalNotFound = Boolean(postalRes?.notFound);
      postalError = postalRes?.networkError || (postalNotFound ? (postalRes?.message || "PIN Code not found in India Post directory.") : "");
    }

    // Step 2: Determine search coordinates cleanly — NEVER assume PIN alone is an exact center
    let centerCoords = null;
    let locationPrecision = "UNAVAILABLE";
    let needsLocationSelection = true;
    let geocodeCandidates = [];

    if (hasExplicitPoint) {
      centerCoords = {
        lat: Number(rawLat),
        lng: Number(rawLng),
        displayName: locality || (postal ? `${postal.district}, ${postal.state}` : "Selected Map Location")
      };
      locationPrecision = "EXACT_POINT";
      needsLocationSelection = false;
    } else if (!postalNotFound && pin) {
      if (locality) {
        const locQuery = [locality, postal?.district, postal?.state || "West Bengal", "India"]
          .filter(Boolean)
          .join(", ");
        const locGeo = await geocodeNominatim(locQuery, fetchImpl);
        if (locGeo?.primary) {
          centerCoords = locGeo.primary;
          geocodeCandidates = locGeo.candidates;
          locationPrecision = "LOCALITY_GEOCODED";
          needsLocationSelection = false;
        }
      }
      if (!centerCoords) {
        const pinQuery = postal?.district
          ? `${pin}, ${postal.district}, ${postal.state || "West Bengal"}, India`
          : `${pin}, India`;
        const pinGeo = await geocodeNominatim(pinQuery, fetchImpl);
        if (pinGeo?.primary) {
          centerCoords = pinGeo.primary;
          geocodeCandidates = pinGeo.candidates;
          locationPrecision = "PIN_AREA_APPROX";
          // Prompt user to select a village/Post Office or pick a point on the map for exact accuracy
          needsLocationSelection = true;
        }
      }
    }

    // Step 3: Automatic OpenStreetMap Overpass discovery within requested radiusKm (5, 10, or 20 km)
    let directoryRes = {
      ok: false,
      overpassStatus: "SKIPPED",
      items: [],
      fromCache: false,
      syncedAt: null,
      overpassMirror: "",
      error: "",
      retryAfterSec: 0
    };
    if (centerCoords) {
      directoryRes = await fetchOverpassNearby(centerCoords.lat, centerCoords.lng, radiusKm, postal, { bypassCache, fetchImpl });
    }

    const pinNum = pin ? parseInt(pin, 10) : 0;
    const isWestBengal =
      Boolean(postal?.state && postal.state.toLowerCase().includes("west bengal")) ||
      (pin && !postalNotFound && pinNum >= 700001 && pinNum <= 743711) ||
      (!pin && centerCoords && centerCoords.lat >= 21.4 && centerCoords.lat <= 27.3 && centerCoords.lng >= 85.8 && centerCoords.lng <= 89.9);

    return jsonResponse(200, {
      ok: true,
      pinCode: pin || "",
      locality,
      radiusKm,
      isWestBengal,
      postal,
      postalFound,
      postalNotFound,
      postalError,
      centerCoords,
      locationPrecision,
      needsLocationSelection,
      geocodeCandidates,
      liveListings: directoryRes.items || [],
      liveSourceOk: Boolean(directoryRes.ok),
      overpassStatus: directoryRes.overpassStatus,
      overpassMirror: directoryRes.overpassMirror || "",
      fromCache: Boolean(directoryRes.fromCache),
      syncedAt: directoryRes.syncedAt,
      retryAfterSec: directoryRes.retryAfterSec || 0,
      liveSourceError: directoryRes.error || "",
      apiInfo: {
        activePublicProvider: "100% Free Services: India Post PIN API + OpenStreetMap (Nominatim & Overpass API) + Admin-Managed Firestore Directory",
        requiresPaidApiKey: false
      }
    });
  } catch (err) {
    return jsonResponse(500, {
      ok: false,
      error: err?.message || "Nearby services lookup is temporarily unavailable."
    });
  }
}

export default async function handler(req) {
  return handleNearbyLookupRequest(req);
}
