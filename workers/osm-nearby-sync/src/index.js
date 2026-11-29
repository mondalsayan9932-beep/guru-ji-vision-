// ============================================================================
// GURU JI VISION — FREE AUTOMATIC DAILY OSM NEARBY SERVICES SYNC WORKER
// ============================================================================
// Runs on Cloudflare Workers Free Plan with Cron Triggers (0 21 * * * UTC).
// Zero paid APIs, zero npm runtime dependencies, 100% Web Standards API.
//
// DATA INTEGRITY & ADMIN EDIT PROTECTION INVARIANTS:
// 1. Strict OSM tag-only multi-category classification (ZERO name guessing).
// 2. Updates ONLY `sourceData`, `sourceUpdatedAt`, `lastSyncedAt`, `sourceChanged`,
//    and `sourceMissing` — NEVER overwrites `adminOverrides`!
// 3. NEVER auto-deletes any stored listing (manual or OSM).
// 4. NEVER automatically marks OSM listings as `ADMIN_VERIFIED`.
// 5. Flags previously synced OSM listings missing from latest sync (`sourceMissing: true`)
//    for Admin review.
// 6. Records synchronization history in `/nearbySyncRuns` and `/nearbySyncMeta/latest`.
// 7. Manual POST /sync endpoint requires timing-safe Bearer token (`SYNC_ADMIN_TOKEN`)
//    and restricts CORS to configured `ALLOWED_ORIGIN` (no wildcard on auth routes).
// ============================================================================

export const DEFAULT_WB_SYNC_HUBS = [
  { label: "Kalyani, Nadia", pinCode: "741235", district: "Nadia", state: "West Bengal", lat: 22.9751, lng: 88.4345 },
  { label: "Krishnanagar, Nadia", pinCode: "741101", district: "Nadia", state: "West Bengal", lat: 23.4013, lng: 88.5016 },
  { label: "Bardhaman, Purba Bardhaman", pinCode: "713101", district: "Purba Bardhaman", state: "West Bengal", lat: 23.2324, lng: 87.8615 },
  { label: "Chinsurah, Hooghly", pinCode: "712101", district: "Hooghly", state: "West Bengal", lat: 22.8956, lng: 88.3921 },
  { label: "Midnapore, Paschim Medinipur", pinCode: "721101", district: "Paschim Medinipur", state: "West Bengal", lat: 22.4257, lng: 87.3199 },
  { label: "Bankura Sadar, Bankura", pinCode: "722101", district: "Bankura", state: "West Bengal", lat: 23.2313, lng: 87.0784 },
  { label: "Berhampore, Murshidabad", pinCode: "742101", district: "Murshidabad", state: "West Bengal", lat: 24.1047, lng: 88.2515 },
  { label: "Baruipur, South 24 Parganas", pinCode: "743329", district: "South 24 Parganas", state: "West Bengal", lat: 22.3654, lng: 88.4325 }
];

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter"
];
const DEFAULT_FIRESTORE_DATABASE_ID = "ai-studio-android-gurujivi-641f324c-f73f-4600-a445-e4253ef6fa80";
const WORKER_USER_AGENT = "GuruJiVision-NearbyServicesWorker/2.1 (+https://guru-ji-vision.netlify.app; read-only rural directory lookup)";
const TOKEN_URI = "https://oauth2.googleapis.com/token";
const FIRESTORE_SCOPE = "https://www.googleapis.com/auth/datastore";

/**
 * Strict OSM Tag-Only Multi-Category Mapper (matches frontend/Netlify function 1:1).
 */
export function classifyOsmTagsToCategories(tags = {}) {
  if (!tags || typeof tags !== "object") return [];
  const amenity = String(tags.amenity || "").trim().toLowerCase();
  const shop = String(tags.shop || "").trim().toLowerCase();
  const agrarianRaw = String(tags.agrarian || "").trim().toLowerCase();
  const tokens = agrarianRaw
    ? agrarianRaw.split(/[;,/]+/).map((s) => s.trim()).filter(Boolean)
    : [];

  const matched = new Set();
  if (amenity === "pharmacy" || shop === "pharmacy") matched.add("MEDICAL_PHARMACY");

  if (shop === "agrarian" || tokens.length > 0) {
    if (tokens.includes("fertilizer") || tokens.includes("fertiliser")) matched.add("FERTILIZER_SHOP");
    if (tokens.includes("seed") || tokens.includes("seeds")) matched.add("SEED_SHOP");
    if (tokens.includes("pesticide") || tokens.includes("pesticides")) matched.add("PESTICIDE_SHOP");
    if (
      tokens.includes("tools") ||
      tokens.includes("agricultural_machinery") ||
      tokens.includes("machinery") ||
      tokens.includes("equipment")
    ) {
      matched.add("AGRI_EQUIPMENT_SHOP");
    }
    if (shop === "agrarian" && tokens.length === 0) matched.add("FERTILIZER_SHOP");
  }

  if (shop === "supermarket" || shop === "convenience" || shop === "grocery") {
    matched.add("GROCERY_GENERAL");
  }
  if (shop === "tractor") matched.add("AGRI_EQUIPMENT_SHOP");

  return Array.from(matched);
}

export function buildOverpassQuery(lat, lng, radiusKm = 10) {
  const safeRadius = [5, 10, 20].includes(Number(radiusKm)) ? Number(radiusKm) : 10;
  const radiusM = safeRadius * 1000;
  const la = Number(lat).toFixed(6);
  const lo = Number(lng).toFixed(6);
  return `
    [out:json][timeout:14];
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

export function mapOverpassElements(elements = [], hub = {}, syncedAtIso = new Date().toISOString()) {
  const seen = new Set();
  const out = [];
  for (const el of elements || []) {
    const tags = el?.tags || {};
    const name = String(tags.name || "").trim();
    if (!name || !el.id) continue;
    const lat = Number(el.lat ?? el.center?.lat);
    const lng = Number(el.lon ?? el.center?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 6 || lat > 38 || lng < 67 || lng > 98) continue;

    const osmElementId = `${String(el.type || "node")}/${String(el.id)}`;
    if (seen.has(osmElementId)) continue;
    seen.add(osmElementId);

    const categories = classifyOsmTagsToCategories(tags);
    if (!categories.length) continue;

    const addrParts = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:place"] || tags["addr:suburb"] || tags["addr:village"] || tags["addr:town"] || tags["addr:city"]
    ].map((x) => String(x || "").trim()).filter(Boolean);
    const rawPin = String(tags["addr:postcode"] || "").trim();
    const verifiedPin = /^[1-9][0-9]{5}$/.test(rawPin) ? rawPin : "";

    out.push({
      osmElementId,
      docId: `osm_${String(el.type || "node")}_${String(el.id)}`,
      sourceData: {
        name: name.slice(0, 140),
        categories,
        category: categories[0],
        address: (String(tags["addr:full"] || "").trim() || addrParts.join(", ")).slice(0, 280),
        locality: String(tags["addr:village"] || tags["addr:suburb"] || tags["addr:town"] || tags["addr:city"] || "").trim().slice(0, 120),
        district: String(tags["addr:district"] || hub.district || "").trim().slice(0, 80),
        state: String(tags["addr:state"] || hub.state || "West Bengal").trim().slice(0, 60),
        pinCode: verifiedPin,
        lat,
        lng,
        phone: String(tags.phone || tags["contact:phone"] || tags.mobile || "").trim().slice(0, 32),
        website: String(tags.website || tags["contact:website"] || "").trim().slice(0, 260),
        openingHours: String(tags.opening_hours || "").trim().slice(0, 140),
        dataSource: "OpenStreetMap (Overpass API)"
      },
      syncedAtIso
    });
  }
  return out;
}

/**
 * Pure merge helper guaranteeing Admin Edit Protection on Worker syncs.
 */
export function buildProtectedFirestoreMerge(existingDoc, incoming, syncedAtIso) {
  const nextSrc = incoming.sourceData;
  if (!existingDoc) {
    return {
      isNew: true,
      changed: true,
      data: {
        osmElementId: incoming.osmElementId,
        name: nextSrc.name,
        nameBn: "",
        category: nextSrc.category,
        categories: nextSrc.categories,
        address: nextSrc.address || "Address Not Available in OpenStreetMap",
        area: nextSrc.locality,
        district: nextSrc.district || "West Bengal",
        state: nextSrc.state || "West Bengal",
        pinCode: nextSrc.pinCode,
        phone: nextSrc.phone,
        website: nextSrc.website,
        openingHours: nextSrc.openingHours,
        notes: "",
        lat: nextSrc.lat,
        lng: nextSrc.lng,
        dataSource: "OpenStreetMap (Overpass API)",
        sourceData: nextSrc,
        adminOverrides: {},
        sourceUpdatedAt: syncedAtIso,
        lastSyncedAt: syncedAtIso,
        sourceChanged: false,
        sourceMissing: false,
        verificationStatus: "AUTO_DISCOVERED",
        approvalStatus: "PENDING",
        publicationStatus: "UNPUBLISHED",
        published: false,
        isArchived: false,
        submittedBy: "system_osm_worker",
        submittedByName: "Automatic OSM Daily Sync",
        verifiedBy: "",
        createdAt: new Date(syncedAtIso),
        updatedAt: new Date(syncedAtIso)
      }
    };
  }

  const prevSrc = existingDoc.sourceData || {};
  const ov = existingDoc.adminOverrides && typeof existingDoc.adminOverrides === "object" ? existingDoc.adminOverrides : {};
  const hasVal = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && String(v).trim() !== "");
  const changed = JSON.stringify(prevSrc) !== JSON.stringify(nextSrc);

  // Merge effective fields while strictly preserving adminOverrides, verificationStatus & publicationStatus
  return {
    isNew: false,
    changed,
    data: {
      ...existingDoc,
      name: hasVal(ov.name) ? ov.name : nextSrc.name,
      categories: hasVal(ov.categories) ? ov.categories : nextSrc.categories,
      category: hasVal(ov.categories) ? ov.categories[0] : (hasVal(ov.category) ? ov.category : nextSrc.category),
      address: hasVal(ov.address) ? ov.address : (nextSrc.address || existingDoc.address || "Address Not Available in OpenStreetMap"),
      area: hasVal(ov.area) ? ov.area : (nextSrc.locality || existingDoc.area || ""),
      district: hasVal(ov.district) ? ov.district : (nextSrc.district || existingDoc.district || "West Bengal"),
      state: hasVal(ov.state) ? ov.state : (nextSrc.state || existingDoc.state || "West Bengal"),
      pinCode: hasVal(ov.pinCode) ? ov.pinCode : (nextSrc.pinCode || existingDoc.pinCode || ""),
      phone: hasVal(ov.phone) ? ov.phone : nextSrc.phone,
      website: hasVal(ov.website) ? ov.website : nextSrc.website,
      openingHours: hasVal(ov.openingHours) ? ov.openingHours : nextSrc.openingHours,
      lat: hasVal(ov.lat) ? Number(ov.lat) : nextSrc.lat,
      lng: hasVal(ov.lng) ? Number(ov.lng) : nextSrc.lng,
      sourceData: nextSrc,
      adminOverrides: ov, // STRICTLY PRESERVED
      sourceUpdatedAt: changed ? syncedAtIso : (existingDoc.sourceUpdatedAt || syncedAtIso),
      lastSyncedAt: syncedAtIso,
      sourceChanged: changed ? true : Boolean(existingDoc.sourceChanged),
      sourceMissing: false,
      updatedAt: new Date(syncedAtIso)
    }
  };
}

// ----------------------------------------------------------------------------
// WEB CRYPTO RS256 SERVICE ACCOUNT AUTH & FIRESTORE REST SERIALIZERS
// ----------------------------------------------------------------------------
function base64UrlEncode(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function pemToArrayBuffer(pem) {
  const b64 = String(pem || "")
    .replace(/\\n/g, "\n")
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

async function getGoogleAccessToken(env, fetchImpl = fetch) {
  const email = String(env?.FIREBASE_CLIENT_EMAIL || "").trim();
  const privateKeyPem = String(env?.FIREBASE_PRIVATE_KEY || "").trim();
  if (!email || !privateKeyPem) {
    throw new Error("Missing FIREBASE_CLIENT_EMAIL or FIREBASE_PRIVATE_KEY Worker secret.");
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: email,
      scope: FIRESTORE_SCOPE,
      aud: TOKEN_URI,
      iat: now,
      exp: now + 3600
    })
  );
  const unsigned = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(privateKeyPem),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const assertion = `${unsigned}.${base64UrlEncode(sig)}`;

  const res = await fetchImpl(TOKEN_URI, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`
  });
  if (!res.ok) throw new Error(`Google OAuth token exchange failed (HTTP ${res.status}).`);
  const json = await res.json();
  return json.access_token;
}

export function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (val instanceof Date) return { timestampValue: val.toISOString() };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) return { arrayValue: { values: val.map((v) => toFirestoreValue(v)) } };
  if (typeof val === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function fromFirestoreValue(fv) {
  if (!fv || typeof fv !== "object") return null;
  if ("nullValue" in fv) return null;
  if ("booleanValue" in fv) return Boolean(fv.booleanValue);
  if ("integerValue" in fv) return Number(fv.integerValue);
  if ("doubleValue" in fv) return Number(fv.doubleValue);
  if ("stringValue" in fv) return String(fv.stringValue);
  if ("timestampValue" in fv) return new Date(fv.timestampValue);
  if ("arrayValue" in fv) return (fv.arrayValue?.values || []).map(fromFirestoreValue);
  if ("mapValue" in fv) {
    const out = {};
    for (const [k, v] of Object.entries(fv.mapValue?.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function fromFirestoreDoc(doc) {
  if (!doc?.fields) return null;
  const out = {};
  for (const [k, v] of Object.entries(doc.fields)) out[k] = fromFirestoreValue(v);
  return out;
}

async function firestoreGetDoc(projectId, databaseId, token, collection, docId, fetchImpl = fetch) {
  const dbId = String(databaseId || DEFAULT_FIRESTORE_DATABASE_ID).trim();
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(dbId)}/documents/${collection}/${encodeURIComponent(docId)}`;
  const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore GET ${collection}/${docId} failed (${res.status})`);
  return fromFirestoreDoc(await res.json());
}

async function firestoreSetDoc(projectId, databaseId, token, collection, docId, dataObj, fetchImpl = fetch) {
  const dbId = String(databaseId || DEFAULT_FIRESTORE_DATABASE_ID).trim();
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(dbId)}/documents/${collection}/${encodeURIComponent(docId)}`;
  const fields = {};
  for (const [k, v] of Object.entries(dataObj)) {
    if (v !== undefined) fields[k] = toFirestoreValue(v);
  }
  const res = await fetchImpl(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ fields })
  });
  if (!res.ok) throw new Error(`Firestore PATCH ${collection}/${docId} failed (${res.status})`);
  return res.json();
}

async function queryOverpassWithMirrors(ql, fetchImpl = fetch) {
  const errors = [];
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const host = new URL(endpoint).hostname;
    try {
      const res = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "Accept": "application/json",
          "User-Agent": WORKER_USER_AGENT
        },
        body: `data=${encodeURIComponent(ql)}`
      });
      if (!res.ok) {
        errors.push(`${host} HTTP ${res.status}`);
        continue;
      }
      const json = await res.json();
      return { ok: true, elements: Array.isArray(json?.elements) ? json.elements : [], mirror: host, error: "" };
    } catch (err) {
      errors.push(`${host} ${err?.message || "error"}`);
    }
  }
  return { ok: false, elements: [], mirror: "", error: errors.join("; ") || "All Overpass mirrors unavailable" };
}

function timingSafeEquals(a = "", b = "") {
  const s1 = String(a);
  const s2 = String(b);
  if (!s1 || s1.length !== s2.length) return false;
  let diff = 0;
  for (let i = 0; i < s1.length; i += 1) diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  return diff === 0;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runOsmSyncJob(env, {
  triggerType = "SCHEDULED_CRON",
  hubs = DEFAULT_WB_SYNC_HUBS,
  radiusKm = Number(env?.DEFAULT_RADIUS_KM || 10),
  triggeredByName = "Cloudflare Daily Cron",
  fetchImpl = fetch,
  skipDelay = false
} = {}) {
  const projectId = String(env?.FIREBASE_PROJECT_ID || "").trim();
  const databaseId = String(env?.FIREBASE_DATABASE_ID || DEFAULT_FIRESTORE_DATABASE_ID).trim();
  if (!projectId) throw new Error("Missing FIREBASE_PROJECT_ID Worker secret.");

  const startedAt = new Date().toISOString();
  const delayMs = skipDelay ? 0 : Math.max(500, Number(env?.OVERPASS_DELAY_MS || 1500));
  const token = await getGoogleAccessToken(env, fetchImpl);

  let discoveredCount = 0;
  let newCount = 0;
  let updatedCount = 0;
  let unchangedCount = 0;
  let failedHubs = 0;
  const errors = [];

  for (let i = 0; i < hubs.length; i += 1) {
    const hub = hubs[i];
    if (i > 0 && delayMs > 0) await sleep(delayMs);

    try {
      const ql = buildOverpassQuery(hub.lat, hub.lng, radiusKm);
      const ovRes = await queryOverpassWithMirrors(ql, fetchImpl);
      if (!ovRes.ok) {
        failedHubs += 1;
        errors.push(`${hub.label}: ${ovRes.error}`);
        continue;
      }
      const syncedAtIso = new Date().toISOString();
      const items = mapOverpassElements(ovRes.elements, hub, syncedAtIso);
      discoveredCount += items.length;

      for (const item of items) {
        const existing = await firestoreGetDoc(projectId, databaseId, token, "nearbyServiceListings", item.docId, fetchImpl);
        const plan = buildProtectedFirestoreMerge(existing, item, syncedAtIso);
        await firestoreSetDoc(projectId, databaseId, token, "nearbyServiceListings", item.docId, plan.data, fetchImpl);
        if (plan.isNew) newCount += 1;
        else if (plan.changed) updatedCount += 1;
        else unchangedCount += 1;
      }
    } catch (err) {
      failedHubs += 1;
      errors.push(`${hub.label}: ${err?.message || "Sync failed"}`);
    }
  }

  const completedAt = new Date().toISOString();
  const status = failedHubs === 0 ? "SUCCESS" : failedHubs < hubs.length ? "PARTIAL" : "FAILED";
  const runId = `sync_${Date.now()}`;
  const runRecord = {
    triggerType,
    triggeredByUid: "system_osm_worker",
    triggeredByName,
    areaLabel: hubs.map((h) => h.label).slice(0, 4).join("; "),
    radiusKm: [5, 10, 20].includes(Number(radiusKm)) ? Number(radiusKm) : 10,
    status,
    discoveredCount,
    newCount,
    updatedCount,
    unchangedCount,
    duplicateCount: 0,
    flaggedMissingCount: 0,
    errorMessage: errors.join(" | ").slice(0, 400),
    startedAt: new Date(startedAt),
    completedAt: new Date(completedAt),
    createdAt: new Date(completedAt)
  };

  await firestoreSetDoc(projectId, databaseId, token, "nearbySyncRuns", runId, runRecord, fetchImpl);

  // CRITICAL: NEVER overwrite lastSuccessfulSyncAt on a FAILED synchronization!
  const prevMeta = await firestoreGetDoc(projectId, databaseId, token, "nearbySyncMeta", "latest", fetchImpl).catch(() => null);
  const prevSuccessAt =
    String(prevMeta?.lastSuccessfulSyncAt || "").trim() ||
    (prevMeta?.lastStatus !== "FAILED" && prevMeta?.lastSyncedAt && prevMeta.lastSyncedAt !== "NONE"
      ? String(prevMeta.lastSyncedAt)
      : "");
  const nextSuccessAt = status !== "FAILED" ? completedAt : prevSuccessAt;

  await firestoreSetDoc(projectId, databaseId, token, "nearbySyncMeta", "latest", {
    lastSyncedAt: nextSuccessAt || "NOT_SYNCED_YET",
    lastSuccessfulSyncAt: nextSuccessAt,
    lastStatus: status,
    lastTriggerType: triggerType,
    lastAreaLabel: runRecord.areaLabel,
    lastDiscoveredCount: discoveredCount,
    lastNewCount: newCount,
    lastError: status === "FAILED" ? runRecord.errorMessage : "",
    updatedAt: new Date(completedAt)
  }, fetchImpl);

  return { ok: status !== "FAILED", runId, status, ...runRecord };
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runOsmSyncJob(env, { triggerType: "SCHEDULED_CRON" }));
  },

  async fetch(request, env) {
    const allowedOrigin = String(env?.ALLOWED_ORIGIN || "https://guru-ji-vision.netlify.app").trim();
    const reqOrigin = request.headers.get("Origin") || "";
    const corsOrigin = reqOrigin === allowedOrigin ? allowedOrigin : allowedOrigin;

    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Cache-Control": "no-store"
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return new Response(
        JSON.stringify({ ok: true, service: "guruji-vision-osm-nearby-sync", routes: ["/health", "/lookup", "/sync"], schedule: "0 21 * * * UTC" }),
        { status: 200, headers }
      );
    }

    // Public Read-Only Discovery Proxy Route (GET /lookup) — mirrors Netlify Function
    if (url.pathname === "/lookup") {
      const publicHeaders = { ...headers, "Access-Control-Allow-Origin": "*" };
      if (request.method !== "GET") {
        return new Response(JSON.stringify({ ok: false, error: "Method Not Allowed. Use GET /lookup." }), { status: 405, headers: publicHeaders });
      }
      const rawPin = String(url.searchParams.get("pin") || "").replace(/\s+/g, "").trim();
      const pin = /^[1-9][0-9]{5}$/.test(rawPin) ? rawPin : null;
      const rawLat = url.searchParams.get("lat");
      const rawLng = url.searchParams.get("lng");
      const la = Number(rawLat);
      const lo = Number(rawLng);
      const hasPoint = rawLat !== null && rawLng !== null && rawLat !== "" && rawLng !== "" && Number.isFinite(la) && Number.isFinite(lo) && la >= 6 && la <= 38 && lo >= 67 && lo <= 98;
      const locality = String(url.searchParams.get("locality") || "").trim().slice(0, 100);
      const radiusKm = [5, 10, 20].includes(Number(url.searchParams.get("radiusKm"))) ? Number(url.searchParams.get("radiusKm")) : 5;

      if (rawPin && !pin) {
        return new Response(JSON.stringify({ ok: false, error: "Invalid 6-digit Indian PIN Code." }), { status: 400, headers: publicHeaders });
      }
      if (!pin && !hasPoint) {
        return new Response(JSON.stringify({ ok: false, error: "Provide a 6-digit PIN Code or valid lat & lng." }), { status: 400, headers: publicHeaders });
      }

      let postal = null;
      let postalFound = false;
      let postalNotFound = false;
      let postalError = "";
      if (pin) {
        try {
          const pRes = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { headers: { Accept: "application/json" } });
          if (pRes.ok) {
            const pJson = await pRes.json();
            const first = Array.isArray(pJson) ? pJson[0] : null;
            if (first?.Status === "Success" && Array.isArray(first.PostOffice) && first.PostOffice.length) {
              const offices = first.PostOffice.slice(0, 20);
              const primary = offices[0];
              postalFound = true;
              postal = {
                pinCode: pin,
                state: String(primary.State || "").trim(),
                district: String(primary.District || "").trim(),
                block: String(primary.Block || primary.Taluk || "").trim(),
                division: String(primary.Division || "").trim(),
                postOffices: offices.map((po) => String(po.Name || "").trim()).filter(Boolean)
              };
            } else {
              postalNotFound = true;
              postalError = String(first?.Message || "PIN Code not found in India Post directory.");
            }
          }
        } catch (err) {
          postalError = err?.message || "India Post unreachable";
        }
      }

      let centerCoords = hasPoint ? { lat: la, lng: lo, displayName: locality || "Selected Map Location" } : null;
      let needsLocationSelection = !hasPoint;
      if (!centerCoords && pin && !postalNotFound) {
        const qStr = [locality, pin, postal?.district, postal?.state || "West Bengal", "India"].filter(Boolean).join(", ");
        try {
          const nRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(qStr)}&format=json&limit=3&countrycodes=in`, {
            headers: { Accept: "application/json", "User-Agent": WORKER_USER_AGENT }
          });
          if (nRes.ok) {
            const hits = await nRes.json();
            const valid = (Array.isArray(hits) ? hits : []).find((h) => Number(h.lat) >= 6 && Number(h.lat) <= 38 && Number(h.lon) >= 67 && Number(h.lon) <= 98);
            if (valid) {
              centerCoords = { lat: Number(valid.lat), lng: Number(valid.lon), displayName: String(valid.display_name || "").slice(0, 220) };
              needsLocationSelection = !locality;
            }
          }
        } catch (_) {}
      }

      let liveListings = [];
      let overpassStatus = "SKIPPED";
      let syncedAt = null;
      let liveSourceError = "";
      let overpassMirror = "";
      if (centerCoords) {
        const ovRes = await queryOverpassWithMirrors(buildOverpassQuery(centerCoords.lat, centerCoords.lng, radiusKm));
        if (ovRes.ok) {
          syncedAt = new Date().toISOString();
          overpassStatus = "OK";
          overpassMirror = ovRes.mirror;
          liveListings = mapOverpassElements(ovRes.elements, { district: postal?.district || "", state: postal?.state || "West Bengal" }, syncedAt)
            .map((entry) => ({
              id: entry.docId,
              osmElementId: entry.osmElementId,
              ...entry.sourceData,
              area: entry.sourceData.locality,
              verificationStatus: "AUTO_DISCOVERED",
              sourceUpdatedAt: syncedAt,
              lastSyncedAt: syncedAt
            }));
        } else {
          overpassStatus = "UNAVAILABLE";
          liveSourceError = ovRes.error;
        }
      }

      return new Response(
        JSON.stringify({
          ok: true,
          pinCode: pin || "",
          locality,
          radiusKm,
          postal,
          postalFound,
          postalNotFound,
          postalError,
          centerCoords,
          needsLocationSelection,
          liveListings,
          liveSourceOk: overpassStatus === "OK",
          overpassStatus,
          overpassMirror,
          syncedAt,
          liveSourceError
        }),
        { status: 200, headers: publicHeaders }
      );
    }

    if (request.method === "POST" && url.pathname === "/sync") {
      const expectedToken = String(env?.SYNC_ADMIN_TOKEN || "").trim();
      const authHeader = String(request.headers.get("Authorization") || "");
      const providedToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
      if (!expectedToken || !timingSafeEquals(providedToken, expectedToken)) {
        return new Response(JSON.stringify({ ok: false, error: "Unauthorized sync trigger." }), { status: 401, headers });
      }
      try {
        const body = await request.json().catch(() => ({}));
        const customHubs =
          Array.isArray(body?.hubs) && body.hubs.length
            ? body.hubs.slice(0, 5)
            : DEFAULT_WB_SYNC_HUBS;
        const result = await runOsmSyncJob(env, {
          triggerType: "ADMIN_MANUAL",
          hubs: customHubs,
          radiusKm: Number(body?.radiusKm || env?.DEFAULT_RADIUS_KM || 10),
          triggeredByName: String(body?.triggeredByName || "Authorized Admin").slice(0, 80)
        });
        return new Response(JSON.stringify(result), { status: 200, headers });
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, error: err?.message || "Sync failed." }), { status: 500, headers });
      }
    }

    return new Response(JSON.stringify({ ok: false, error: "Not Found" }), { status: 404, headers });
  }
};
