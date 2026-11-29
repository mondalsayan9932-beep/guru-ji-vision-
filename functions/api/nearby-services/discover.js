// ============================================================================
// GURU JI VISION — CLOUDFLARE PAGES FUNCTION: NEARBY SERVICES DISCOVERY PROXY
// ============================================================================
// Route: GET /api/nearby-services/discover
// Runtime: Cloudflare Pages Functions (Cloudflare Workers V8 Isolate, Web Standards)
//
// 100% Free Services Only (Zero Google Places API, Zero Paid Keys):
//   - India Post Public PIN Code API (https://api.postalpincode.in)
//   - OpenStreetMap Nominatim Geocoding (https://nominatim.openstreetmap.org)
//   - OpenStreetMap Overpass API with multi-mirror failover:
//       1. https://overpass-api.de/api/interpreter
//       2. https://overpass.kumi.systems/api/interpreter
//       3. https://overpass.private.coffee/api/interpreter
//
// SECURITY & DATA INTEGRITY GUARANTEES:
// 1. Strict method enforcement: GET & OPTIONS only; returns HTTP 405 otherwise.
// 2. Strict server-side query construction & parameter validation (6-digit Indian
//    PIN or India lat/lng bounds, radius strictly 5/10/20 km).
// 3. Strict outbound HTTPS hostname allowlist + manual redirect guard (blocks SSRF).
// 4. Zero private credentials read, forwarded, or exposed.
// 5. Strict OSM tag-only 6-category mapping — NEVER guesses from shop names,
//    NEVER fabricates addresses, phones, PINs, or fake success records.
// 6. Resilient timeout, rate-limit (429), and upstream error handling with
//    Cloudflare Edge Cache + isolate memory cache fallback.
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

export const ALLOWED_RADII_KM = [5, 10, 20];

const USER_AGENT =
  "GuruJiVision-CloudflarePages-NearbyDiscovery/2.2 (+https://github.com; read-only rural shop directory)";

const OVERPASS_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const POSTAL_CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes
const OVERPASS_MIRROR_TIMEOUT_MS = 8500;
const POSTAL_TIMEOUT_MS = 7000;
const NOMINATIM_TIMEOUT_MS = 7500;

const isolateOverpassCache = new Map();
const isolatePostalCache = new Map();

export function isAllowedLookupUrl(rawUrl = "") {
  try {
    const parsed = new URL(String(rawUrl));
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    return ALLOWED_LOOKUP_HOSTS.has(parsed.hostname.toLowerCase());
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

function sanitizeLocality(raw = "") {
  return String(raw || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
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

function buildCorsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...extra
  };
}

function jsonResponse(status, payload, { cacheSeconds = 0, extraHeaders = {} } = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: buildCorsHeaders({
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control":
        status === 200 && cacheSeconds > 0
          ? `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`
          : "no-store",
      ...extraHeaders
    })
  });
}

async function fetchAllowlisted(url, options = {}, timeoutMs = 8500, fetchImpl = fetch) {
  if (!isAllowedLookupUrl(url)) {
    throw new Error("Blocked non-allowlisted outbound host.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      ...options,
      redirect: "manual",
      signal: controller.signal
    });
    if (res.status >= 300 && res.status < 400) {
      throw new Error(`Blocked upstream redirect (HTTP ${res.status})`);
    }
    return res;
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
  const cached = isolatePostalCache.get(pin);
  if (cached && Date.now() - cached.savedAt <= POSTAL_CACHE_TTL_MS) {
    return cached.res;
  }

  try {
    const res = await fetchAllowlisted(
      `https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`,
      { headers: { Accept: "application/json", "User-Agent": USER_AGENT } },
      POSTAL_TIMEOUT_MS,
      fetchImpl
    );
    if (!res.ok) {
      return { found: false, networkError: `India Post HTTP ${res.status}`, data: null };
    }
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
    isolatePostalCache.set(pin, { savedAt: Date.now(), res: out });
    return out;
  } catch (err) {
    const msg = err?.name === "AbortError" ? "India Post API timed out" : (err?.message || "India Post API unreachable");
    return { found: false, networkError: msg, data: null };
  }
}

async function geocodeNominatim(queryParts, fetchImpl = fetch) {
  const cleanQ = String(queryParts || "").trim();
  if (!cleanQ) return null;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanQ)}&format=json&limit=3&countrycodes=in`;
  try {
    const res = await fetchAllowlisted(
      url,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT
        }
      },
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

export function mapOverpassElementsToShops(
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
    if (!isValidIndiaCoord(elLat, elLng)) continue;

    const osmElementId = `${String(el.type || "node")}/${String(el.id || "")}`;
    if (!el.id || seenOsmIds.has(osmElementId)) continue;
    seenOsmIds.add(osmElementId);

    const categories = classifyOsmTagsToCategories(tags);
    if (!categories.length) continue;

    // Build address strictly from real OSM tags — NEVER fabricate address or PIN Code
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
  const cached = isolateOverpassCache.get(cacheKey);
  if (!bypassCache && cached && now - cached.savedAt <= OVERPASS_CACHE_TTL_MS) {
    return {
      ok: true,
      overpassStatus: "OK",
      upstreamStatus: 200,
      items: cached.items,
      fromCache: true,
      syncedAt: new Date(cached.savedAt).toISOString(),
      overpassMirror: cached.mirror || "cache",
      error: "",
      retryAfterSec: 0
    };
  }

  const ql = buildOverpassQuery(lat, lng, safeRadius);
  const mirrorErrors = [];
  let sawRateLimit = false;
  let sawTimeout = false;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const mirrorHost = new URL(endpoint).hostname;
    try {
      const res = await fetchAllowlisted(
        endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            Accept: "application/json",
            "User-Agent": USER_AGENT
          },
          body: `data=${encodeURIComponent(ql)}`
        },
        OVERPASS_MIRROR_TIMEOUT_MS,
        fetchImpl
      );

      if (!res.ok) {
        if (res.status === 429) sawRateLimit = true;
        if (res.status === 504 || res.status === 408) sawTimeout = true;
        mirrorErrors.push(`${mirrorHost} HTTP ${res.status}`);
        continue;
      }

      const contentType = String(res.headers.get("content-type") || "").toLowerCase();
      if (contentType && !contentType.includes("json")) {
        mirrorErrors.push(`${mirrorHost} returned non-JSON (${contentType.split(";")[0]})`);
        continue;
      }

      const data = await res.json();
      if (!data || !Array.isArray(data.elements)) {
        mirrorErrors.push(`${mirrorHost} invalid JSON payload`);
        continue;
      }

      const syncedAtIso = new Date().toISOString();
      const items = mapOverpassElementsToShops(data.elements, {
        centerLat: lat,
        centerLng: lng,
        postalMeta,
        syncedAtIso
      });

      isolateOverpassCache.set(cacheKey, { savedAt: now, items, mirror: mirrorHost });
      return {
        ok: true,
        overpassStatus: "OK",
        upstreamStatus: 200,
        items,
        fromCache: false,
        syncedAt: syncedAtIso,
        overpassMirror: mirrorHost,
        error: "",
        retryAfterSec: 0
      };
    } catch (err) {
      if (err?.name === "AbortError") {
        sawTimeout = true;
        mirrorErrors.push(`${mirrorHost} timeout`);
      } else {
        mirrorErrors.push(`${mirrorHost} ${err?.message || "network error"}`);
      }
    }
  }

  const upstreamStatus = sawRateLimit ? 429 : sawTimeout ? 504 : 503;
  const combinedErr = mirrorErrors.join("; ") || "All OpenStreetMap Overpass mirrors are temporarily unavailable.";

  if (cached) {
    return {
      ok: true,
      overpassStatus: "CACHED_FALLBACK",
      upstreamStatus,
      items: cached.items,
      fromCache: true,
      syncedAt: new Date(cached.savedAt).toISOString(),
      overpassMirror: cached.mirror || "cache",
      error: `${combinedErr} — serving cached OpenStreetMap results.`,
      retryAfterSec: sawRateLimit ? 45 : 30
    };
  }

  return {
    ok: false,
    overpassStatus: "UNAVAILABLE",
    upstreamStatus,
    items: [],
    fromCache: false,
    syncedAt: null,
    overpassMirror: "",
    error: combinedErr,
    retryAfterSec: sawRateLimit ? 45 : 25
  };
}

export function clearPagesLookupCachesForTests() {
  isolateOverpassCache.clear();
  isolatePostalCache.clear();
}

export async function handleNearbyDiscoverRequest(request, { fetchImpl = fetch, waitUntil = null } = {}) {
  const method = String(request?.method || "GET").toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: buildCorsHeaders({ "Access-Control-Max-Age": "86400" })
    });
  }

  if (method !== "GET") {
    return jsonResponse(
      405,
      {
        ok: false,
        error: `Method ${method} not allowed. Use GET /api/nearby-services/discover.`
      },
      { extraHeaders: { Allow: "GET, OPTIONS" } }
    );
  }

  try {
    const reqUrl = new URL(request.url);
    const rawPin = reqUrl.searchParams.get("pin") || "";
    const pin = rawPin ? validateSixDigitPin(rawPin) : null;
    const rawLat = reqUrl.searchParams.get("lat");
    const rawLng = reqUrl.searchParams.get("lng");
    const hasLatOrLngParam = (rawLat !== null && rawLat !== "") || (rawLng !== null && rawLng !== "");
    const hasExplicitPoint =
      rawLat !== null && rawLng !== null && rawLat !== "" && rawLng !== "" && isValidIndiaCoord(rawLat, rawLng);
    const locality = sanitizeLocality(reqUrl.searchParams.get("locality") || "");
    const radiusKm = parseValidRadiusKm(reqUrl.searchParams.get("radiusKm") || 5);
    const bypassCache = reqUrl.searchParams.get("fresh") === "1";

    if (rawPin && !pin) {
      return jsonResponse(400, {
        ok: false,
        error: "Invalid PIN Code. Please enter a valid 6-digit Indian PIN Code (e.g., 741235)."
      });
    }
    if (hasLatOrLngParam && !hasExplicitPoint) {
      return jsonResponse(400, {
        ok: false,
        error: "Invalid coordinates. Please provide valid lat & lng within India (lat 6..38, lng 67..98)."
      });
    }
    if (!pin && !hasExplicitPoint) {
      return jsonResponse(400, {
        ok: false,
        error: "Please provide either a 6-digit PIN Code (?pin=741235) or coordinates (?lat=22.9751&lng=88.4345)."
      });
    }

    // Try Cloudflare Edge Cache when fresh refresh is not requested
    let edgeCache = null;
    let edgeCacheKey = null;
    if (!bypassCache && typeof caches !== "undefined" && caches?.default) {
      try {
        edgeCache = caches.default;
        const normalizedUrl = new URL(reqUrl.origin + reqUrl.pathname);
        if (pin) normalizedUrl.searchParams.set("pin", pin);
        if (locality) normalizedUrl.searchParams.set("locality", locality.toLowerCase());
        if (hasExplicitPoint) {
          normalizedUrl.searchParams.set("lat", Number(rawLat).toFixed(3));
          normalizedUrl.searchParams.set("lng", Number(rawLng).toFixed(3));
        }
        normalizedUrl.searchParams.set("radiusKm", String(radiusKm));
        edgeCacheKey = new Request(normalizedUrl.toString(), { method: "GET" });
        const hit = await edgeCache.match(edgeCacheKey);
        if (hit) {
          const cloned = new Response(hit.body, hit);
          cloned.headers.set("X-Discovery-Cache", "HIT");
          return cloned;
        }
      } catch {
        edgeCache = null;
      }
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
      postalError =
        postalRes?.networkError ||
        (postalNotFound ? postalRes?.message || "PIN Code not found in India Post directory." : "");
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
          needsLocationSelection = true;
        }
      }
    }

    // Step 3: OpenStreetMap Overpass discovery across failover mirrors
    let directoryRes = {
      ok: false,
      overpassStatus: "SKIPPED",
      upstreamStatus: 200,
      items: [],
      fromCache: false,
      syncedAt: null,
      overpassMirror: "",
      error: "",
      retryAfterSec: 0
    };

    if (centerCoords) {
      directoryRes = await fetchOverpassNearby(centerCoords.lat, centerCoords.lng, radiusKm, postal, {
        bypassCache,
        fetchImpl
      });
    }

    const pinNum = pin ? parseInt(pin, 10) : 0;
    const isWestBengal =
      Boolean(postal?.state && postal.state.toLowerCase().includes("west bengal")) ||
      (Boolean(pin) && !postalNotFound && pinNum >= 700001 && pinNum <= 743711) ||
      (!pin &&
        Boolean(centerCoords) &&
        centerCoords.lat >= 21.4 &&
        centerCoords.lat <= 27.3 &&
        centerCoords.lng >= 85.8 &&
        centerCoords.lng <= 89.9);

    const payload = {
      ok: true,
      proxyRuntime: "cloudflare-pages-functions",
      route: "/api/nearby-services/discover",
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
      upstreamStatus: directoryRes.upstreamStatus || 200,
      overpassMirror: directoryRes.overpassMirror || "",
      fromCache: Boolean(directoryRes.fromCache),
      syncedAt: directoryRes.syncedAt,
      retryAfterSec: directoryRes.retryAfterSec || 0,
      liveSourceError: directoryRes.error || "",
      apiInfo: {
        activePublicProvider:
          "100% Free Services: India Post PIN API + OpenStreetMap (Nominatim & Overpass API) + Admin-Managed Firestore Directory",
        requiresPaidApiKey: false
      }
    };

    // Coordinate-only query with complete upstream Overpass failure returns the real
    // upstream HTTP error status (429 / 504 / 503) with full JSON payload (never fake success).
    if (!pin && hasExplicitPoint && directoryRes.overpassStatus === "UNAVAILABLE") {
      const errStatus = [429, 503, 504].includes(directoryRes.upstreamStatus) ? directoryRes.upstreamStatus : 503;
      const extraHeaders = directoryRes.retryAfterSec > 0 ? { "Retry-After": String(directoryRes.retryAfterSec) } : {};
      return jsonResponse(
        errStatus,
        {
          ...payload,
          ok: false,
          error: directoryRes.error || "OpenStreetMap Overpass mirrors are temporarily unavailable."
        },
        { cacheSeconds: 0, extraHeaders }
      );
    }

    // Cache only verified successful Overpass responses at Cloudflare Edge
    const shouldEdgeCache = directoryRes.overpassStatus === "OK";
    const response = jsonResponse(200, payload, {
      cacheSeconds: shouldEdgeCache ? 300 : 0,
      extraHeaders: { "X-Discovery-Cache": "MISS" }
    });

    if (shouldEdgeCache && edgeCache && edgeCacheKey) {
      const putPromise = edgeCache.put(edgeCacheKey, response.clone()).catch(() => {});
      if (typeof waitUntil === "function") {
        waitUntil(putPromise);
      } else {
        await putPromise;
      }
    }

    return response;
  } catch (err) {
    return jsonResponse(500, {
      ok: false,
      error: err?.message || "Nearby services discovery service encountered an unexpected error."
    });
  }
}

export async function onRequestGet(context) {
  return handleNearbyDiscoverRequest(context.request, {
    waitUntil: typeof context?.waitUntil === "function" ? context.waitUntil.bind(context) : null
  });
}

export async function onRequestOptions(context) {
  return handleNearbyDiscoverRequest(context.request);
}

export async function onRequest(context) {
  return handleNearbyDiscoverRequest(context.request, {
    waitUntil: typeof context?.waitUntil === "function" ? context.waitUntil.bind(context) : null
  });
}
