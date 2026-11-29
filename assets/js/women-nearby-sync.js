// ============================================================================
// GURU JI VISION — AUTOMATIC NEARBY SERVICES SYNC, TAG MAPPING & OVERRIDE ENGINE
// ============================================================================
// Pure shared module for:
// 1. Strict OSM Tag-Only Multi-Category Classification (ZERO name guessing).
// 2. Admin Edit Protection (sourceData vs adminOverrides).
// 3. Synchronization Upsert Planning (never overwrites adminOverrides, never
//    auto-deletes stored shops, never auto-marks OSM shops as ADMIN_VERIFIED,
//    detects sourceChanged & flags sourceMissing for Admin review).
// 4. Duplicate Detection & Safe Merge payload builder.
// 5. Area Lookup Cache & Retry Cooldown helper for resilient API fallback.
// ============================================================================

import {
  NEARBY_SERVICE_CATEGORY_SET,
  computeReliableDistanceKm,
  isValidIndiaCoordinate
} from "./women-nearby-data.js";

export const ALLOWED_SEARCH_RADII_KM = [5, 10, 20];
export const DEFAULT_SEARCH_RADIUS_KM = 5;
export const EMPTY_AREA_MESSAGE_EN = "No verified shops found in this area yet";
export const EMPTY_AREA_MESSAGE_BN = "এই এলাকায় এখনো কোনো যাচাইকৃত দোকান পাওয়া যায়নি";

/**
 * Normalizes a requested search radius strictly to one of [5, 10, 20] km.
 */
export function normalizeRadiusKm(raw) {
  const n = Number(raw);
  if (n === 20) return 20;
  if (n === 10) return 10;
  return 5;
}

/**
 * STRICT OSM TAG-ONLY MULTI-CATEGORY CLASSIFIER.
 * Uses ONLY actual OpenStreetMap tags (amenity, healthcare, shop, agrarian).
 * NEVER classifies a shop based on its name or unsupported assumptions.
 * Returns an array of matching category keys from the exact 6 allowed categories.
 */
export function classifyOsmTagsToCategories(tags = {}) {
  if (!tags || typeof tags !== "object") return [];
  const amenity = String(tags.amenity || "").trim().toLowerCase();
  const healthcare = String(tags.healthcare || "").trim().toLowerCase();
  const shop = String(tags.shop || "").trim().toLowerCase();
  const agrarianRaw = String(tags.agrarian || "").trim().toLowerCase();
  const agrarianTokens = agrarianRaw
    ? agrarianRaw.split(/[;,/]+/).map((t) => t.trim()).filter(Boolean)
    : [];

  const matched = new Set();

  // 1. Medical Store: amenity=pharmacy, shop=chemist, healthcare=pharmacy, shop=pharmacy
  if (
    amenity === "pharmacy" ||
    shop === "chemist" ||
    shop === "pharmacy" ||
    healthcare === "pharmacy"
  ) {
    matched.add("MEDICAL_PHARMACY");
  }

  // 2–4 & 6. Agrarian Shops & Equipment
  if (shop === "agrarian" || agrarianTokens.length > 0) {
    const hasFertilizer = agrarianTokens.includes("fertilizer") || agrarianTokens.includes("fertiliser");
    const hasSeed = agrarianTokens.includes("seed") || agrarianTokens.includes("seeds");
    const hasPesticide = agrarianTokens.includes("pesticide") || agrarianTokens.includes("pesticides");
    const hasEquipment =
      agrarianTokens.includes("tools") ||
      agrarianTokens.includes("agricultural_machinery") ||
      agrarianTokens.includes("machinery") ||
      agrarianTokens.includes("equipment");

    if (hasFertilizer) matched.add("FERTILIZER_SHOP");
    if (hasSeed) matched.add("SEED_SHOP");
    if (hasPesticide) matched.add("PESTICIDE_SHOP");
    if (hasEquipment) matched.add("AGRI_EQUIPMENT_SHOP");

    if (shop === "agrarian" && agrarianTokens.length === 0) {
      matched.add("FERTILIZER_SHOP");
    }
  }

  // 2. Fertilizer Shop: shop=farm, shop=garden_centre
  if (shop === "farm" || shop === "garden_centre") {
    matched.add("FERTILIZER_SHOP");
  }

  // 3. Seed Shop: shop=seeds, shop=garden_centre
  if (shop === "seeds" || shop === "garden_centre") {
    matched.add("SEED_SHOP");
  }

  // 5. Grocery Shop: shop=supermarket, shop=convenience, shop=general, shop=grocery
  if (shop === "supermarket" || shop === "convenience" || shop === "general" || shop === "grocery") {
    matched.add("GROCERY_GENERAL");
  }

  // 6. Agricultural Equipment Shop: shop=hardware, shop=machinery, shop=tractor
  if (shop === "hardware" || shop === "machinery" || shop === "tractor") {
    matched.add("AGRI_EQUIPMENT_SHOP");
  }

  return Array.from(matched).filter((k) => NEARBY_SERVICE_CATEGORY_SET.has(k));
}

/**
 * Returns the sanitized list of valid 6-category keys for any shop record.
 */
export function getShopCategories(doc = {}) {
  const overrideCats = Array.isArray(doc?.adminOverrides?.categories) ? doc.adminOverrides.categories : null;
  const sourceCats = Array.isArray(doc?.sourceData?.categories) ? doc.sourceData.categories : null;
  const rootCats = Array.isArray(doc?.categories) ? doc.categories : null;
  const rawList =
    overrideCats && overrideCats.length
      ? overrideCats
      : rootCats && rootCats.length
        ? rootCats
        : sourceCats && sourceCats.length
          ? sourceCats
          : doc?.category
            ? [doc.category]
            : [];
  const valid = Array.from(new Set(rawList.filter((c) => NEARBY_SERVICE_CATEGORY_SET.has(c))));
  if (!valid.length && NEARBY_SERVICE_CATEGORY_SET.has(doc?.category)) {
    return [doc.category];
  }
  return valid;
}

/**
 * Returns true when a value is non-empty (numbers allowed if finite).
 */
function hasOverrideValue(val) {
  if (val === undefined || val === null) return false;
  if (typeof val === "string") return val.trim().length > 0;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === "number") return Number.isFinite(val);
  return true;
}

/**
 * ADMIN EDIT PROTECTION RESOLVER:
 * Computes effective display fields with strict precedence:
 *   adminOverrides[field] > top-level doc[field] > sourceData[field]
 * Never mutates the original record.
 */
export function resolveEffectiveShop(doc = {}) {
  if (!doc || typeof doc !== "object") return null;
  const src = doc.sourceData && typeof doc.sourceData === "object" ? doc.sourceData : {};
  const ov = doc.adminOverrides && typeof doc.adminOverrides === "object" ? doc.adminOverrides : {};

  const pickStr = (key) => {
    if (hasOverrideValue(ov[key])) return String(ov[key]).trim();
    if (hasOverrideValue(doc[key])) return String(doc[key]).trim();
    if (hasOverrideValue(src[key])) return String(src[key]).trim();
    return "";
  };

  const pickCoord = (key) => {
    if (hasOverrideValue(ov[key])) return Number(ov[key]);
    if (doc[key] !== undefined && doc[key] !== null && doc[key] !== "" && Number.isFinite(Number(doc[key]))) {
      return Number(doc[key]);
    }
    if (src[key] !== undefined && src[key] !== null && src[key] !== "" && Number.isFinite(Number(src[key]))) {
      return Number(src[key]);
    }
    return null;
  };

  const categories = getShopCategories(doc);
  const primaryCategory = categories[0] || doc.category || "";
  const isArchived = Boolean(doc.isArchived === true || doc.publicationStatus === "ARCHIVED");
  const publicationStatus = isArchived
    ? "ARCHIVED"
    : doc.publicationStatus === "PUBLISHED" || doc.published === true
      ? "PUBLISHED"
      : "UNPUBLISHED";

  const overrideKeys = Object.keys(ov).filter((k) => hasOverrideValue(ov[k]));

  return {
    ...doc,
    name: pickStr("name"),
    nameBn: pickStr("nameBn"),
    ownerName: pickStr("ownerName"),
    categories,
    category: primaryCategory,
    address: pickStr("address"),
    area: pickStr("area") || pickStr("locality"),
    locality: pickStr("locality") || pickStr("area"),
    district: pickStr("district"),
    state: pickStr("state") || "West Bengal",
    pinCode: pickStr("pinCode"),
    phone: pickStr("phone"),
    website: pickStr("website"),
    openingHours: pickStr("openingHours"),
    notes: pickStr("notes"),
    lat: pickCoord("lat"),
    lng: pickCoord("lng"),
    dataSource:
      pickStr("dataSource") ||
      (doc.osmElementId ? "OpenStreetMap (Overpass API)" : "Guru Ji Vision Verified Directory"),
    isArchived,
    publicationStatus,
    published: !isArchived && publicationStatus === "PUBLISHED",
    hasAdminOverrides: overrideKeys.length > 0,
    adminOverrideFields: overrideKeys,
    sourceChanged: Boolean(doc.sourceChanged),
    sourceMissing: Boolean(doc.sourceMissing)
  };
}

/**
 * Formats an optional field honestly — returns "Not Available" (or Bengali equivalent)
 * whenever data is missing. Never fabricates placeholders.
 */
export function formatDisplayField(value, bn = false) {
  const s = value === undefined || value === null ? "" : String(value).trim();
  if (!s) return bn ? "উপলব্ধ নয় (Not Available)" : "Not Available";
  return s;
}

/**
 * Parses a Firestore Timestamp, Date, ISO string, or epoch ms into a finite Date or null.
 */
export function parseValidSyncDate(ts) {
  if (!ts) return null;
  try {
    if (ts instanceof Date) return Number.isNaN(ts.getTime()) ? null : ts;
    if (typeof ts === "string") {
      const clean = ts.trim();
      if (!clean || clean === "NONE" || clean === "NOT_SYNCED_YET") return null;
      const d = new Date(clean);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    if (typeof ts === "number") {
      if (!Number.isFinite(ts) || ts <= 0) return null;
      const d = new Date(ts);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    if (typeof ts?.toDate === "function") {
      const d = ts.toDate();
      return d && !Number.isNaN(d.getTime()) ? d : null;
    }
    if (typeof ts?.seconds === "number") {
      const d = new Date(ts.seconds * 1000);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Formats a Firestore timestamp or ISO string into a readable date/time string.
 */
export function formatSyncTimestamp(ts, bn = false) {
  const d = parseValidSyncDate(ts);
  if (!d) return bn ? "উপলব্ধ নয় (Not Available)" : "Not Available";
  try {
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return bn ? "উপলব্ধ নয় (Not Available)" : "Not Available";
  }
}

/**
 * Resolves the latest VALID successful FIRESTORE synchronization timestamp strictly from:
 *  1. `nearbySyncMeta.lastSuccessfulSyncAt` (strictly preserved across failed runs)
 *  2. `nearbySyncMeta.lastSyncedAt` ONLY when `lastStatus !== "FAILED"`
 *  3. Latest `lastSyncedAt` across real Firestore-stored `nearbyServiceListings`
 *
 * NEVER uses cached UI retrieval time or transient browser-only Overpass fetches
 * as a Firestore synchronization timestamp.
 */
export function resolveLastSuccessfulSyncTimestamp(nearbySyncMeta = null, nearbyServiceListings = []) {
  const candidates = [];
  const pushIfValid = (val) => {
    const d = parseValidSyncDate(val);
    if (d) candidates.push(d.getTime());
  };

  if (nearbySyncMeta) {
    pushIfValid(nearbySyncMeta.lastSuccessfulSyncAt);
    if (nearbySyncMeta.lastStatus !== "FAILED") {
      pushIfValid(nearbySyncMeta.lastSyncedAt);
    }
  }

  for (const item of nearbyServiceListings || []) {
    if (!item || typeof item !== "object") continue;
    // Only count records that came from Firestore (exclude transient client-only OSM rows)
    if (item.sourceTag === "LIVE_OSM" || String(item.id || "").startsWith("osm-")) continue;
    pushIfValid(item.lastSyncedAt);
  }

  if (!candidates.length) return null;
  return new Date(Math.max(...candidates)).toISOString();
}

/**
 * Distinctly resolves all three operational timestamps for transparent UI display:
 *  1. `lastFirestoreSyncAt`: Last genuine Firestore write sync (never updated by cache display).
 *  2. `lastOverpassFetchAt`: Last successful live Overpass API fetch (null if never succeeded).
 *  3. `lastCachedRetrievalAt`: Timestamp when cached data was retrieved (only when served from cache).
 */
export function resolveNearbySyncTimestamps(nearbySyncMeta = null, nearbyServiceListings = [], apiResult = null) {
  const lastFirestoreSyncAt = resolveLastSuccessfulSyncTimestamp(nearbySyncMeta, nearbyServiceListings);

  let lastOverpassFetchAt = null;
  if (apiResult) {
    const overpassCandidate =
      apiResult.lastOverpassFetchAt ||
      (apiResult.overpassStatus === "OK" || apiResult.overpassStatus === "CACHED_FALLBACK"
        ? apiResult.syncedAt
        : null);
    const parsedOverpass = parseValidSyncDate(overpassCandidate);
    if (parsedOverpass) {
      lastOverpassFetchAt = parsedOverpass.toISOString();
    }
  }

  let lastCachedRetrievalAt = null;
  if (apiResult?.fromCache === true) {
    const parsedCache = parseValidSyncDate(apiResult.cachedRetrievedAt || apiResult.cachedAt);
    if (parsedCache) {
      lastCachedRetrievalAt = parsedCache.toISOString();
    }
  }

  return {
    lastFirestoreSyncAt,
    lastOverpassFetchAt,
    lastCachedRetrievalAt
  };
}

/**
 * Formats the Last Synchronized label cleanly:
 *  - Shows actual formatted local date/time whenever a valid last-sync timestamp exists.
 *  - Shows "Not synchronized yet" (NEVER "Not Available") if no successful sync has ever occurred.
 */
export function formatLastSyncLabel(ts, bn = false) {
  const d = parseValidSyncDate(ts);
  if (!d) return bn ? "এখনো সিঙ্ক করা হয়নি (Not synchronized yet)" : "Not synchronized yet";
  return formatSyncTimestamp(d, bn);
}

/**
 * Extracts normalized OSM sourceData payload from an Overpass lookup item.
 * Strictly preserves missing values as "" (never invents phone/PIN/address).
 */
export function extractSourceDataFromOsm(item = {}) {
  const cats = Array.isArray(item.categories) && item.categories.length
    ? item.categories.filter((c) => NEARBY_SERVICE_CATEGORY_SET.has(c))
    : NEARBY_SERVICE_CATEGORY_SET.has(item.category)
      ? [item.category]
      : [];
  const rawPin = String(item.pinCode || "").trim();
  const validPin = /^[1-9][0-9]{5}$/.test(rawPin) ? rawPin : "";

  return {
    name: String(item.name || "").trim().slice(0, 140),
    categories: cats,
    category: cats[0] || "",
    address: String(item.address || "").trim().slice(0, 280),
    locality: String(item.locality || item.area || "").trim().slice(0, 120),
    district: String(item.district || "").trim().slice(0, 80),
    state: String(item.state || "West Bengal").trim().slice(0, 60),
    pinCode: validPin,
    lat: isValidIndiaCoordinate(item.lat, item.lng) ? Number(item.lat) : null,
    lng: isValidIndiaCoordinate(item.lat, item.lng) ? Number(item.lng) : null,
    phone: String(item.phone || "").trim().slice(0, 32),
    website: String(item.website || "").trim().slice(0, 260),
    openingHours: String(item.openingHours || "").trim().slice(0, 140),
    dataSource: "OpenStreetMap (Overpass API)"
  };
}

function normalizeNameForMatch(raw = "") {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
    .trim();
}

function normalizePhoneDigits(raw = "") {
  const d = String(raw || "").replace(/\D+/g, "");
  return d.length >= 10 ? d.slice(-10) : "";
}

function haveSourceFieldsChanged(prevSrc = {}, nextSrc = {}) {
  const keys = [
    "name",
    "address",
    "locality",
    "district",
    "pinCode",
    "phone",
    "website",
    "openingHours"
  ];
  for (const k of keys) {
    if (String(prevSrc?.[k] || "").trim() !== String(nextSrc?.[k] || "").trim()) return true;
  }
  const prevCats = Array.isArray(prevSrc?.categories) ? [...prevSrc.categories].sort().join(",") : "";
  const nextCats = Array.isArray(nextSrc?.categories) ? [...nextSrc.categories].sort().join(",") : "";
  if (prevCats !== nextCats) return true;
  const pLat = prevSrc?.lat ?? null;
  const nLat = nextSrc?.lat ?? null;
  const pLng = prevSrc?.lng ?? null;
  const nLng = nextSrc?.lng ?? null;
  if (pLat !== nLat || pLng !== nLng) return true;
  return false;
}

/**
 * SYNCHRONIZATION ENGINE (ADMIN EDIT PROTECTION GUARANTEED):
 * Computes Firestore create/update operations for a batch of incoming OSM shops.
 *
 * INVARIANTS:
 * 1. NEVER overwrites `adminOverrides` on any existing listing.
 * 2. NEVER auto-deletes any existing listing (manual or OSM).
 * 3. NEVER auto-marks an OSM listing as `ADMIN_VERIFIED`.
 * 4. Updates `sourceData`, `sourceUpdatedAt`, `lastSyncedAt` and flags `sourceChanged: true`
 *    when external OSM fields change.
 * 5. Flags previously synced OSM listings inside `scopeCenter` + `scopeRadiusKm` that are
 *    no longer returned by Overpass with `sourceMissing: true` for Admin review.
 * 6. Deduplicates incoming OSM records by `osmElementId` and detects near-duplicates against
 *    existing manually added or synced shops.
 */
export function computeSyncUpsertPlan(
  existingDocs = [],
  incomingOsmItems = [],
  { syncedAtIso = new Date().toISOString(), scopeCenter = null, scopeRadiusKm = 5 } = {}
) {
  const byOsmId = new Map();
  for (const doc of existingDocs || []) {
    if (doc?.osmElementId) byOsmId.set(String(doc.osmElementId), doc);
  }

  const seenIncomingOsmIds = new Set();
  const toCreate = [];
  const toUpdate = [];
  let unchangedCount = 0;
  let duplicateCount = 0;

  for (const rawItem of incomingOsmItems || []) {
    const osmId = String(rawItem?.osmElementId || "").trim();
    if (!osmId || seenIncomingOsmIds.has(osmId)) {
      if (osmId) duplicateCount += 1;
      continue;
    }
    seenIncomingOsmIds.add(osmId);

    const nextSource = extractSourceDataFromOsm(rawItem);
    if (!nextSource.name || !nextSource.categories.length) continue;

    const existing = byOsmId.get(osmId);
    if (existing) {
      const prevSource = existing.sourceData || extractSourceDataFromOsm(existing);
      const changed = haveSourceFieldsChanged(prevSource, nextSource);
      const ov = existing.adminOverrides && typeof existing.adminOverrides === "object"
        ? existing.adminOverrides
        : {};

      // Keep top-level display fields synchronized with (adminOverrides ?? nextSource)
      // WITHOUT ever modifying adminOverrides or verificationStatus!
      const mergedTop = {
        name: hasOverrideValue(ov.name) ? ov.name : nextSource.name,
        categories: hasOverrideValue(ov.categories) ? ov.categories : nextSource.categories,
        category: hasOverrideValue(ov.categories)
          ? ov.categories[0]
          : hasOverrideValue(ov.category)
            ? ov.category
            : nextSource.category,
        address: hasOverrideValue(ov.address)
          ? ov.address
          : (nextSource.address || existing.address || "Address Not Available in OSM"),
        area: hasOverrideValue(ov.area) ? ov.area : (nextSource.locality || existing.area || ""),
        district: hasOverrideValue(ov.district) ? ov.district : (nextSource.district || existing.district || "West Bengal"),
        state: hasOverrideValue(ov.state) ? ov.state : (nextSource.state || existing.state || "West Bengal"),
        pinCode: hasOverrideValue(ov.pinCode) ? ov.pinCode : (nextSource.pinCode || existing.pinCode || ""),
        phone: hasOverrideValue(ov.phone) ? ov.phone : nextSource.phone,
        website: hasOverrideValue(ov.website) ? ov.website : nextSource.website,
        openingHours: hasOverrideValue(ov.openingHours) ? ov.openingHours : nextSource.openingHours,
        lat: hasOverrideValue(ov.lat) ? Number(ov.lat) : nextSource.lat,
        lng: hasOverrideValue(ov.lng) ? Number(ov.lng) : nextSource.lng
      };

      if (changed || existing.sourceMissing) {
        toUpdate.push({
          id: existing.id,
          patch: {
            ...mergedTop,
            sourceData: nextSource,
            sourceUpdatedAt: syncedAtIso,
            lastSyncedAt: syncedAtIso,
            sourceChanged: changed,
            sourceMissing: false
            // adminOverrides & verificationStatus & publicationStatus intentionally UNTOUCHED
          }
        });
      } else {
        unchangedCount += 1;
        toUpdate.push({
          id: existing.id,
          touchOnly: true,
          patch: {
            lastSyncedAt: syncedAtIso,
            sourceMissing: false
          }
        });
      }
      continue;
    }

    // Check if an existing manual/non-OSM shop is an obvious physical duplicate (within 100m + same normalized name)
    const normName = normalizeNameForMatch(nextSource.name);
    const normPhone = normalizePhoneDigits(nextSource.phone);
    const nearDup = (existingDocs || []).find((ex) => {
      if (!ex || ex.isArchived) return false;
      const eff = resolveEffectiveShop(ex);
      if (normPhone && normalizePhoneDigits(eff.phone) === normPhone && normName && normalizeNameForMatch(eff.name) === normName) {
        return true;
      }
      if (
        normName &&
        normalizeNameForMatch(eff.name) === normName &&
        isValidIndiaCoordinate(eff.lat, eff.lng) &&
        isValidIndiaCoordinate(nextSource.lat, nextSource.lng)
      ) {
        const d = computeReliableDistanceKm(eff.lat, eff.lng, nextSource.lat, nextSource.lng);
        return d !== null && d <= 0.1;
      }
      return false;
    });

    if (nearDup) {
      duplicateCount += 1;
      continue;
    }

    // Brand new OSM discovery — strictly AUTO_DISCOVERED + UNPUBLISHED (never auto ADMIN_VERIFIED!)
    toCreate.push({
      osmElementId: osmId,
      name: nextSource.name,
      nameBn: "",
      category: nextSource.category,
      categories: nextSource.categories,
      address: nextSource.address || "Address Not Available in OpenStreetMap",
      area: nextSource.locality,
      district: nextSource.district || "West Bengal",
      state: nextSource.state || "West Bengal",
      pinCode: nextSource.pinCode,
      phone: nextSource.phone,
      website: nextSource.website,
      openingHours: nextSource.openingHours,
      notes: "",
      lat: nextSource.lat,
      lng: nextSource.lng,
      dataSource: "OpenStreetMap (Overpass API)",
      sourceData: nextSource,
      adminOverrides: {},
      sourceUpdatedAt: syncedAtIso,
      lastSyncedAt: syncedAtIso,
      sourceChanged: false,
      sourceMissing: false,
      verificationStatus: "AUTO_DISCOVERED",
      approvalStatus: "PENDING",
      publicationStatus: "UNPUBLISHED",
      published: false,
      isArchived: false
    });
  }

  // Flag previously synced OSM items within the synced search area that disappeared from OSM
  // (NEVER delete automatically!)
  const toFlagMissing = [];
  if (scopeCenter && isValidIndiaCoordinate(scopeCenter.lat, scopeCenter.lng)) {
    for (const existing of existingDocs || []) {
      if (!existing?.osmElementId || existing.isArchived) continue;
      if (seenIncomingOsmIds.has(String(existing.osmElementId))) continue;
      const srcLat = existing.sourceData?.lat ?? existing.lat;
      const srcLng = existing.sourceData?.lng ?? existing.lng;
      if (!isValidIndiaCoordinate(srcLat, srcLng)) continue;
      const dist = computeReliableDistanceKm(scopeCenter.lat, scopeCenter.lng, srcLat, srcLng);
      if (dist !== null && dist <= Number(scopeRadiusKm || 5)) {
        toFlagMissing.push({
          id: existing.id,
          patch: {
            sourceMissing: true,
            lastSyncedAt: syncedAtIso
          }
        });
      }
    }
  }

  return {
    toCreate,
    toUpdate,
    toFlagMissing,
    summary: {
      discoveredCount: seenIncomingOsmIds.size,
      newCount: toCreate.length,
      updatedCount: toUpdate.filter((u) => !u.touchOnly).length,
      unchangedCount,
      duplicateCount,
      flaggedMissingCount: toFlagMissing.length
    }
  };
}

/**
 * Detects duplicate shop pairs across active (non-archived) listings for Admin Merge UI.
 */
export function detectDuplicatePairs(allShops = []) {
  const active = (allShops || [])
    .map((s) => resolveEffectiveShop(s))
    .filter((s) => s && !s.isArchived);
  const pairs = [];
  const seenPairKey = new Set();

  for (let i = 0; i < active.length; i += 1) {
    for (let j = i + 1; j < active.length; j += 1) {
      const a = active[i];
      const b = active[j];
      let reason = "";

      if (a.osmElementId && b.osmElementId && a.osmElementId === b.osmElementId) {
        reason = "Identical OpenStreetMap ID";
      } else {
        const phoneA = normalizePhoneDigits(a.phone);
        const phoneB = normalizePhoneDigits(b.phone);
        const nameA = normalizeNameForMatch(a.name);
        const nameB = normalizeNameForMatch(b.name);

        if (phoneA && phoneB && phoneA === phoneB) {
          reason = "Matching Contact Number";
        } else if (
          nameA &&
          nameB &&
          (nameA === nameB || (nameA.length >= 6 && nameB.includes(nameA)) || (nameB.length >= 6 && nameA.includes(nameB)))
        ) {
          const dist =
            isValidIndiaCoordinate(a.lat, a.lng) && isValidIndiaCoordinate(b.lat, b.lng)
              ? computeReliableDistanceKm(a.lat, a.lng, b.lat, b.lng)
              : null;
          if (dist !== null && dist <= 0.25) {
            reason = `Similar Name within ${Math.round(dist * 1000)}m`;
          } else if (a.pinCode && b.pinCode && a.pinCode === b.pinCode) {
            reason = `Similar Name in PIN ${a.pinCode}`;
          }
        }
      }

      if (reason) {
        const key = [a.id, b.id].sort().join("::");
        if (!seenPairKey.has(key)) {
          seenPairKey.add(key);
          // Prefer ADMIN_VERIFIED / published as primary
          const aScore = (a.verificationStatus === "ADMIN_VERIFIED" ? 4 : 0) + (a.published ? 2 : 0) + (a.hasAdminOverrides ? 1 : 0);
          const bScore = (b.verificationStatus === "ADMIN_VERIFIED" ? 4 : 0) + (b.published ? 2 : 0) + (b.hasAdminOverrides ? 1 : 0);
          pairs.push({
            primary: aScore >= bScore ? a : b,
            duplicate: aScore >= bScore ? b : a,
            reason
          });
        }
      }
    }
  }
  return pairs.slice(0, 20);
}

/**
 * Builds safe Firestore merge patches: enriches primary listing's adminOverrides
 * with missing non-empty values from duplicate, unions categories, and archives duplicate.
 */
export function buildMergedShopPayload(primaryDoc, duplicateDoc) {
  const primary = resolveEffectiveShop(primaryDoc);
  const dup = resolveEffectiveShop(duplicateDoc);
  if (!primary || !dup || primary.id === dup.id) {
    throw new Error("Two distinct listings are required to merge duplicates.");
  }

  const mergedCategories = Array.from(
    new Set([...(primary.categories || []), ...(dup.categories || [])].filter((c) => NEARBY_SERVICE_CATEGORY_SET.has(c)))
  );
  const nextOverrides = {
    ...(primaryDoc.adminOverrides || {}),
    categories: mergedCategories
  };

  for (const field of ["nameBn", "address", "area", "district", "pinCode", "phone", "website", "openingHours", "notes"]) {
    if (!primary[field] && dup[field]) {
      nextOverrides[field] = dup[field];
    }
  }
  if (!isValidIndiaCoordinate(primary.lat, primary.lng) && isValidIndiaCoordinate(dup.lat, dup.lng)) {
    nextOverrides.lat = Number(dup.lat);
    nextOverrides.lng = Number(dup.lng);
  }

  const existingMergedFrom = Array.isArray(primaryDoc.mergedFromIds) ? primaryDoc.mergedFromIds : [];
  return {
    primaryPatch: {
      categories: mergedCategories,
      category: mergedCategories[0] || primary.category,
      nameBn: nextOverrides.nameBn ?? primary.nameBn ?? "",
      address: nextOverrides.address ?? primary.address,
      area: nextOverrides.area ?? primary.area ?? "",
      district: nextOverrides.district ?? primary.district,
      pinCode: nextOverrides.pinCode ?? primary.pinCode ?? "",
      phone: nextOverrides.phone ?? primary.phone ?? "",
      website: nextOverrides.website ?? primary.website ?? "",
      openingHours: nextOverrides.openingHours ?? primary.openingHours ?? "",
      notes: nextOverrides.notes ?? primary.notes ?? "",
      lat: nextOverrides.lat ?? primary.lat ?? null,
      lng: nextOverrides.lng ?? primary.lng ?? null,
      adminOverrides: nextOverrides,
      mergedFromIds: Array.from(new Set([...existingMergedFrom, dup.id])).slice(0, 20)
    },
    duplicatePatch: {
      isArchived: true,
      publicationStatus: "ARCHIVED",
      published: false,
      mergedIntoId: primary.id
    }
  };
}

// ----------------------------------------------------------------------------
// CLIENT-SIDE AREA CACHE & RETRY COOLDOWN (Avoids Repeated Overpass Calls)
// ----------------------------------------------------------------------------
const AREA_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const RETRY_COOLDOWN_MS = 25 * 1000; // 25 seconds after Overpass failure
const memoryAreaCache = new Map();
let lastOverpassFailureMs = 0;

export function buildAreaCacheKey({ pinCode = "", lat = null, lng = null, locality = "", radiusKm = 5 } = {}) {
  const r = normalizeRadiusKm(radiusKm);
  if (isValidIndiaCoordinate(lat, lng)) {
    return `geo:${Number(lat).toFixed(3)},${Number(lng).toFixed(3)}:r${r}`;
  }
  return `pin:${String(pinCode || "").trim()}:loc:${String(locality || "").trim().toLowerCase()}:r${r}`;
}

export function getCachedAreaLookup(key, nowMs = Date.now()) {
  if (!key) return null;
  const retrievedIso = new Date(nowMs).toISOString();
  const mem = memoryAreaCache.get(key);
  if (mem && nowMs - mem.savedAt <= AREA_CACHE_TTL_MS) {
    return {
      ...mem.data,
      fromCache: true,
      cachedAt: new Date(mem.savedAt).toISOString(),
      cachedRetrievedAt: retrievedIso
    };
  }
  try {
    if (typeof sessionStorage !== "undefined") {
      const raw = sessionStorage.getItem(`gv_nearby_cache_${key}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && nowMs - Number(parsed.savedAt || 0) <= AREA_CACHE_TTL_MS) {
          memoryAreaCache.set(key, parsed);
          return {
            ...parsed.data,
            fromCache: true,
            cachedAt: new Date(parsed.savedAt).toISOString(),
            cachedRetrievedAt: retrievedIso
          };
        }
      }
    }
  } catch (_) {}
  return null;
}

export function getStaleCachedAreaLookup(key, nowMs = Date.now()) {
  if (!key) return null;
  const retrievedIso = new Date(nowMs).toISOString();
  const mem = memoryAreaCache.get(key);
  if (mem && mem.data) {
    return {
      ...mem.data,
      fromCache: true,
      cachedAt: new Date(mem.savedAt).toISOString(),
      cachedRetrievedAt: retrievedIso
    };
  }
  try {
    if (typeof sessionStorage !== "undefined") {
      const raw = sessionStorage.getItem(`gv_nearby_cache_${key}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.data) {
          memoryAreaCache.set(key, parsed);
          return {
            ...parsed.data,
            fromCache: true,
            cachedAt: new Date(parsed.savedAt).toISOString(),
            cachedRetrievedAt: retrievedIso
          };
        }
      }
    }
  } catch (_) {}
  return null;
}

export function setCachedAreaLookup(key, data, nowMs = Date.now()) {
  if (!key || !data) return;
  const entry = { savedAt: nowMs, data };
  memoryAreaCache.set(key, entry);
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(`gv_nearby_cache_${key}`, JSON.stringify(entry));
    }
  } catch (_) {}
}

export function recordLookupFailure(nowMs = Date.now()) {
  lastOverpassFailureMs = nowMs;
}

export function getRetryCooldownRemainingMs(nowMs = Date.now()) {
  const elapsed = nowMs - lastOverpassFailureMs;
  if (elapsed < 0 || elapsed >= RETRY_COOLDOWN_MS) return 0;
  return RETRY_COOLDOWN_MS - elapsed;
}

export function clearNearbyLookupCacheForTests() {
  memoryAreaCache.clear();
  lastOverpassFailureMs = 0;
}
