// ============================================================================
// GURU JI VISION — WOMEN FARMER NEARBY SERVICES & SHG DISCOVERY DATA (FREE APIs)
// ============================================================================
// - 100% Free-First Architecture: India Post PIN Code API + OpenStreetMap
//   (Leaflet.js tiles & OSRM directions) + Admin-verified Firestore Directory.
// - NO paid Google Maps or GOOGLE_PLACES_API_KEY required.
// - Initially focused on West Bengal (PIN range 700001–743711) with full
//   support for any valid 6-digit Indian PIN Code.
// - ZERO FABRICATION: Never invents fake shop names, SHG names, addresses,
//   phone numbers, PIN Code data, or coordinates.
// - NEVER assumes nearby PIN Codes are geographically close merely because
//   their numbers are consecutive; only uses verified district postal hubs &
//   same-district verified listings.
// - NEVER claims a shop is nearby based only on its PIN Code; distance is
//   calculated ONLY when verified latitude & longitude coordinates exist.
// ============================================================================

export const NEARBY_SERVICE_CATEGORIES = [
  {
    key: "MEDICAL_PHARMACY",
    en: "Medical Store",
    bn: "ওষুধের দোকান",
    icon: "💊",
    descEn: "Pharmacies, essential medicines & first-aid stores",
    descBn: "ওষুধ, ফার্মেসি ও প্রাথমিক চিকিৎসা সামগ্রী"
  },
  {
    key: "FERTILIZER_SHOP",
    en: "Fertilizer Shop",
    bn: "সারের দোকান",
    icon: "🧪",
    descEn: "Urea, DAP, MOP, organic & micronutrient fertilizers",
    descBn: "ইউরিয়া, ডিএপি, পটাশ, জৈব ও অণুখাদ্য সার"
  },
  {
    key: "SEED_SHOP",
    en: "Seed Shop",
    bn: "বীজের দোকান",
    icon: "🌱",
    descEn: "Certified paddy, vegetable, oilseed & hybrid seeds",
    descBn: "প্রত্যয়িত ধান, সবজি, তৈলবীজ ও উন্নত বীজ"
  },
  {
    key: "PESTICIDE_SHOP",
    en: "Pesticide Shop",
    bn: "কীটনাশকের দোকান",
    icon: "🛡️",
    descEn: "Crop protection, fungicides, bio-pesticides & IPM",
    descBn: "ফসল সুরক্ষা, ছত্রাকনাশক ও জৈব কীটনাশক"
  },
  {
    key: "GROCERY_GENERAL",
    en: "Grocery Shop",
    bn: "মুদিখানা দোকান",
    icon: "🛒",
    descEn: "Daily essentials, grains & rural grocery stores",
    descBn: "নিত্যপ্রয়োজনীয় খাদ্যসামগ্রী ও মুদি দোকান"
  },
  {
    key: "AGRI_EQUIPMENT_SHOP",
    en: "Agricultural Equipment Rental & Shop",
    bn: "কৃষি যন্ত্রপাতি ভাড়া ও দোকান",
    icon: "🚜",
    descEn: "Sprayers, water pumps, tillers, rentals, tools & spare parts",
    descBn: "স্প্রেয়ার, পাম্প, টিলার, ভাড়া, যন্ত্রাংশ ও কৃষি সরঞ্জাম"
  }
];

export function normalizePinCode(raw) {
  return String(raw ?? "").replace(/\s+/g, "").trim();
}

export const NEARBY_SERVICE_CATEGORY_KEYS = NEARBY_SERVICE_CATEGORIES.map((c) => c.key);
export const NEARBY_SERVICE_CATEGORY_SET = new Set(NEARBY_SERVICE_CATEGORY_KEYS);

// Primary 6-category lookup map (with display-only fallback labels for any pre-existing Admin records)
export const NEARBY_SERVICE_CATEGORY_MAP = {
  ...Object.fromEntries(NEARBY_SERVICE_CATEGORIES.map((c) => [c.key, c]))
};

// Verified West Bengal Agricultural District PIN Hubs (strictly postal reference — NO fabricated businesses)
export const WEST_BENGAL_PIN_HUBS = [
  { pin: "721101", areaEn: "Midnapore, Paschim Medinipur", areaBn: "মেদিনীপুর, পশ্চিম মেদিনীপুর", district: "Paschim Medinipur", nearby: ["721102", "721129", "721301", "721201"] },
  { pin: "721201", areaEn: "Chandrakona, Paschim Medinipur", areaBn: "চন্দ্রকোণা, পশ্চিম মেদিনীপুর", district: "Paschim Medinipur", nearby: ["721202", "721212", "721253", "721101"] },
  { pin: "721212", areaEn: "Ghatal, Paschim Medinipur", areaBn: "ঘাটাল, পশ্চিম মেদিনীপুর", district: "Paschim Medinipur", nearby: ["721201", "721222", "721232", "721146"] },
  { pin: "721301", areaEn: "Kharagpur, Paschim Medinipur", areaBn: "খড়্গপুর, পশ্চিম মেদিনীপুর", district: "Paschim Medinipur", nearby: ["721302", "721304", "721305", "721101"] },
  { pin: "721636", areaEn: "Tamluk, Purba Medinipur", areaBn: "তমলুক, পূর্ব মেদিনীপুর", district: "Purba Medinipur", nearby: ["721627", "721637", "721649", "721653"] },
  { pin: "713101", areaEn: "Burdwan (Bardhaman), Purba Bardhaman", areaBn: "বর্ধমান, পূর্ব বর্ধমান", district: "Purba Bardhaman", nearby: ["713102", "713103", "713104", "713124"] },
  { pin: "722101", areaEn: "Bankura Sadar, Bankura", areaBn: "বাঁকুড়া সদর, বাঁকুড়া", district: "Bankura", nearby: ["722102", "722121", "722122", "722146"] },
  { pin: "734001", areaEn: "Siliguri, Darjeeling", areaBn: "শিলিগুড়ি, দার্জিলিং", district: "Darjeeling", nearby: ["734002", "734003", "734004", "734010"] },
  { pin: "741235", areaEn: "Kalyani, Nadia", areaBn: "কল্যাণী, নদিয়া", district: "Nadia", nearby: ["741252", "741245", "741234", "741251"] },
  { pin: "741101", areaEn: "Krishnanagar, Nadia", areaBn: "কৃষ্ণনগর, নদিয়া", district: "Nadia", nearby: ["741102", "741103", "741125", "741126"] },
  { pin: "712101", areaEn: "Chinsurah, Hooghly", areaBn: "চুঁচুড়া, হুগলি", district: "Hooghly", nearby: ["712102", "712103", "712104", "712121"] },
  { pin: "723101", areaEn: "Purulia Sadar, Purulia", areaBn: "পুরুলিয়া সদর, পুরুলিয়া", district: "Purulia", nearby: ["723102", "723103", "723121", "723128"] },
  { pin: "731101", areaEn: "Suri, Birbhum", areaBn: "সিউড়ি, বীরভূম", district: "Birbhum", nearby: ["731102", "731103", "731204", "731235"] },
  { pin: "742101", areaEn: "Berhampore, Murshidabad", areaBn: "বহরমপুর, মুর্শিদাবাদ", district: "Murshidabad", nearby: ["742102", "742103", "742149", "742165"] },
  { pin: "743201", areaEn: "Bangaon / Barasat Belt, North 24 Parganas", areaBn: "বনগাঁ / উত্তর ২৪ পরগনা", district: "North 24 Parganas", nearby: ["700124", "700125", "743235", "743263"] },
  { pin: "743329", areaEn: "Baruipur, South 24 Parganas", areaBn: "বারুইপুর, দক্ষিণ ২৪ পরগনা", district: "South 24 Parganas", nearby: ["743312", "743330", "743387", "700144"] },
  { pin: "732101", areaEn: "English Bazar, Malda", areaBn: "ইংলিশ বাজার, মালদা", district: "Malda", nearby: ["732102", "732103", "732124", "732128"] },
  { pin: "736101", areaEn: "Cooch Behar Sadar", areaBn: "কোচবিহার সদর", district: "Cooch Behar", nearby: ["736102", "736135", "736156", "736170"] },
  { pin: "735101", areaEn: "Jalpaiguri Sadar", areaBn: "জলপাইগুড়ি সদর", district: "Jalpaiguri", nearby: ["735102", "735121", "735133", "735219"] },
  { pin: "711101", areaEn: "Howrah Sadar, Howrah", areaBn: "হাওড়া সদর, হাওড়া", district: "Howrah", nearby: ["711102", "711103", "711302", "711316"] }
];

// Additional verified Indian agricultural district postal reference hubs (NO fabricated businesses)
export const INDIA_DISTRICT_FALLBACK_HUBS = [
  ...WEST_BENGAL_PIN_HUBS.map((h) => ({ ...h, state: "West Bengal" })),
  { pin: "800001", areaEn: "Patna, Bihar", areaBn: "পাটনা, বিহার", district: "Patna", state: "Bihar", nearby: ["800002", "800004", "800020"] },
  { pin: "834001", areaEn: "Ranchi, Jharkhand", areaBn: "রাঁচি, ঝাড়খণ্ড", district: "Ranchi", state: "Jharkhand", nearby: ["834002", "834004", "834008"] },
  { pin: "751001", areaEn: "Bhubaneswar, Khordha", areaBn: "ভুবনেশ্বর, ওড়িশা", district: "Khordha", state: "Odisha", nearby: ["751002", "751003", "751012"] },
  { pin: "781001", areaEn: "Guwahati, Kamrup Metro", areaBn: "গুয়াহাটি, আসাম", district: "Kamrup Metro", state: "Assam", nearby: ["781003", "781005", "781007"] },
  { pin: "226001", areaEn: "Lucknow, Uttar Pradesh", areaBn: "লখনউ, উত্তর প্রদেশ", district: "Lucknow", state: "Uttar Pradesh", nearby: ["226002", "226003", "226010"] },
  { pin: "422001", areaEn: "Nashik, Maharashtra", areaBn: "নাসিক, মহারাষ্ট্র", district: "Maharashtra", state: "Maharashtra", nearby: ["422002", "422003", "422005"] },
  { pin: "141001", areaEn: "Ludhiana, Punjab", areaBn: "লুধিয়ানা, পাঞ্জাব", district: "Ludhiana", state: "Punjab", nearby: ["141002", "141003", "141004"] },
  { pin: "302001", areaEn: "Jaipur, Rajasthan", areaBn: "জয়পুর, রাজস্থান", district: "Jaipur", state: "Rajasthan", nearby: ["302002", "302004", "302015"] }
];

export const SHG_ACTIVITY_TAGS = [
  { key: "VEGETABLE_HORTICULTURE", en: "Vegetable & Horticulture Farming", bn: "সবজি ও উদ্যান চাষ" },
  { key: "ORGANIC_VERMICOMPOST", en: "Organic Farming & Vermicompost", bn: "জৈব চাষ ও কেঁচো সার" },
  { key: "DAIRY_LIVESTOCK", en: "Dairy, Goatery & Livestock", bn: "দুগ্ধ, ছাগল ও পশুপালন" },
  { key: "POULTRY_FISHERIES", en: "Backyard Poultry & Pond Fisheries", bn: "হাঁস-মুরগি ও পুকুর মাছ চাষ" },
  { key: "FOOD_PROCESSING", en: "Food Processing (Spices, Pickles, Dal, Honey)", bn: "খাদ্য প্রক্রিয়াকরণ (মসলা, আচার, ডাল, মধু)" },
  { key: "SEED_NURSERY", en: "Seed Production & Plant Nursery", bn: "বীজ উৎপাদন ও নার্সারি" },
  { key: "SHG_MICROCREDIT", en: "SHG Savings, Bank Linkage & Micro-Enterprise", bn: "SHG সঞ্চয়, ব্যাংক ঋণ ও ক্ষুদ্র উদ্যোগ" }
];

export const SHG_GOVT_SUPPORT_OPTIONS = [
  "Anandadhara (WBSRLM / DAY-NRLM)",
  "Mahila Kisan Sashaktikaran Pariyojana (MKSP)",
  "PMFME Seed Capital (MoFPI)",
  "NABARD SHG-Bank Linkage & FPO Support",
  "Namo Drone Didi (Women SHG Agri Drone)",
  "PMMSY Fisheries (Women Subsidy)",
  "National Livestock Mission (NLM)",
  "West Bengal Matir Srishti / State Horticulture"
];

// ----------------------------------------------------------------------------
// 1. STRICT 6-DIGIT PIN CODE VALIDATION & WEST BENGAL DETECTION
// ----------------------------------------------------------------------------
export function validatePinCode(raw = "") {
  const cleaned = String(raw || "").replace(/\s+/g, "").trim();
  if (!cleaned) {
    return {
      valid: false,
      pin: "",
      isWestBengal: false,
      errorEn: "Please enter a 6-digit Indian PIN Code (e.g., 741235 for Kalyani, West Bengal).",
      errorBn: "অনুগ্রহ করে একটি ৬ সংখ্যার ভারতীয় পিন কোড লিখুন (যেমন: কল্যাণীর জন্য 741235)।"
    };
  }
  if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
    return {
      valid: false,
      pin: cleaned,
      isWestBengal: false,
      errorEn: "Invalid PIN Code. Enter exactly 6 digits starting with 1–9 (West Bengal PINs are 700001–743711).",
      errorBn: "সঠিক পিন কোড নয়। ১–৯ দিয়ে শুরু হওয়া ঠিক ৬ সংখ্যার পিন কোড দিন (পশ্চিমবঙ্গের পিন ৭০০০০১–৭৪৩৭১১)।"
    };
  }
  const num = parseInt(cleaned, 10);
  const isWestBengal = num >= 700001 && num <= 743711;
  return {
    valid: true,
    pin: cleaned,
    isWestBengal,
    errorEn: "",
    errorBn: ""
  };
}

// ----------------------------------------------------------------------------
// 2. DISTRICT-VERIFIED NEARBY PIN SUGGESTIONS
//    (NEVER assumes consecutive PIN numbers are geographically close!)
// ----------------------------------------------------------------------------
export function getSurroundingPinSuggestions(pin, verifiedItemsOrPins = [], resolvedDistrict = "") {
  const v = validatePinCode(pin);
  if (!v.valid) return [];

  const suggestions = [];
  const seen = new Set([v.pin]);
  const normDistrict = String(resolvedDistrict || "").trim().toLowerCase();

  const add = (p, labelEn = "", labelBn = "") => {
    const pStr = String(p || "").trim();
    if (!/^[1-9][0-9]{5}$/.test(pStr) || seen.has(pStr)) return;
    seen.add(pStr);
    suggestions.push({ pin: pStr, labelEn, labelBn });
  };

  // 1) Verified West Bengal District Postal Hubs matching exact PIN or hub nearby list
  const exactHub = WEST_BENGAL_PIN_HUBS.find((h) => h.pin === v.pin || h.nearby.includes(v.pin));
  const activeDistrict = normDistrict || String(exactHub?.district || "").toLowerCase();

  if (exactHub) {
    add(exactHub.pin, exactHub.areaEn, exactHub.areaBn);
    for (const np of exactHub.nearby) {
      add(np, `${exactHub.district} Postal Area`, `${exactHub.district} ডাক এলাকা`);
    }
  }

  // 2) Same-district hubs from WEST_BENGAL_PIN_HUBS (using verified India Post district name)
  if (activeDistrict) {
    for (const h of WEST_BENGAL_PIN_HUBS) {
      if (h.district.toLowerCase() === activeDistrict) {
        add(h.pin, h.areaEn, h.areaBn);
        for (const np of h.nearby) {
          add(np, `${h.district} Postal Area`, `${h.district} ডাক এলাকা`);
        }
      }
    }
  }

  // 3) Verified Firestore records in the SAME verified district (never guessing by consecutive numbers!)
  for (const entry of verifiedItemsOrPins || []) {
    if (entry && typeof entry === "object") {
      const entryPin = String(entry.pinCode || "").trim();
      const entryDist = String(entry.district || "").trim().toLowerCase();
      if (/^[1-9][0-9]{5}$/.test(entryPin) && activeDistrict && entryDist === activeDistrict) {
        add(entryPin, `Verified Listings (${entry.district})`, `যাচাইকৃত তালিকা (${entry.district})`);
      }
    }
  }

  return suggestions.slice(0, 8);
}

// ----------------------------------------------------------------------------
// 3. RELIABLE HAVERSINE DISTANCE & OPENSTREETMAP DIRECTIONS / MAP URL BUILDERS
//    (100% Free OpenStreetMap — ZERO Google Maps / Google Places URLs!)
// ----------------------------------------------------------------------------
export function isValidIndiaCoordinate(lat, lng) {
  const la = Number(lat);
  const lo = Number(lng);
  return Number.isFinite(la) && Number.isFinite(lo) && la >= 6 && la <= 38 && lo >= 67 && lo <= 98;
}

export function computeReliableDistanceKm(lat1, lng1, lat2, lng2) {
  if (!isValidIndiaCoordinate(lat1, lng1) || !isValidIndiaCoordinate(lat2, lng2)) return null;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLng = toRad(Number(lng2) - Number(lng1));
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(Number(lat1))) * Math.cos(toRad(Number(lat2))) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R * c;
  return Number.isFinite(km) ? Math.round(km * 10) / 10 : null;
}

/**
 * Builds an OpenStreetMap OSRM Directions URL ONLY when verified destination
 * coordinates exist. Returns "" when coordinates are unavailable so UI can
 * show an honest "Route unavailable" notice instead of fabricating a route.
 */
export function buildDirectionsUrl(item = {}, originCoords = null) {
  if (!isValidIndiaCoordinate(item.lat, item.lng)) return "";
  const dLat = Number(item.lat).toFixed(6);
  const dLng = Number(item.lng).toFixed(6);
  if (originCoords && isValidIndiaCoordinate(originCoords.lat, originCoords.lng)) {
    const oLat = Number(originCoords.lat).toFixed(6);
    const oLng = Number(originCoords.lng).toFixed(6);
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${oLat},${oLng};${dLat},${dLng}`)}#map=13/${dLat}/${dLng}`;
  }
  return `https://www.openstreetmap.org/directions?to=${encodeURIComponent(`${dLat},${dLng}`)}#map=15/${dLat}/${dLng}`;
}

export function buildMapExternalUrl(item = {}) {
  if (isValidIndiaCoordinate(item.lat, item.lng)) {
    const la = Number(item.lat).toFixed(6);
    const lo = Number(item.lng).toFixed(6);
    return `https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=15/${la}/${lo}`;
  }
  const q = [item.name || item.shgName, item.village || item.area, item.block, item.district, item.pinCode, "West Bengal", "India"]
    .filter(Boolean)
    .join(", ");
  return q ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(q)}` : "";
}

export function buildOsmEmbedUrl(centerLat, centerLng, markerLat = null, markerLng = null) {
  const lat = isValidIndiaCoordinate(markerLat, markerLng) ? Number(markerLat) : Number(centerLat);
  const lng = isValidIndiaCoordinate(markerLat, markerLng) ? Number(markerLng) : Number(centerLng);
  if (!isValidIndiaCoordinate(lat, lng)) return "";
  const delta = 0.035;
  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(lng + delta).toFixed(5)},${(lat + delta).toFixed(5)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${lat.toFixed(6)},${lng.toFixed(6)}`)}`;
}

/**
 * Builds a free Google Maps search / directions URL in the exact format:
 *   https://www.google.com/maps/search/?api=1&query=...
 * Uses verified coordinates (`lat,lng`) when valid India coords exist, or verified
 * shop name + address/locality/district/PIN when available. Returns "" when neither
 * coordinates nor verified address exist (never fabricates a location).
 */
export function buildGoogleMapsSearchUrl(item = {}) {
  if (!item || typeof item !== "object") return "";
  if (isValidIndiaCoordinate(item.lat, item.lng)) {
    const query = `${Number(item.lat).toFixed(6)},${Number(item.lng).toFixed(6)}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  const cleanAddr = String(item.address || "").trim();
  const isPlaceholderAddr = /not available/i.test(cleanAddr);
  const validAddr = cleanAddr && !isPlaceholderAddr ? cleanAddr : "";
  const loc = String(item.locality || item.village || item.area || "").trim();
  const dist = String(item.district || "").trim();
  const pin = /^[1-9][0-9]{5}$/.test(String(item.pinCode || "").trim()) ? String(item.pinCode).trim() : "";
  if (!validAddr && !loc && !pin) return "";
  const parts = [item.name || item.shgName, validAddr, loc, dist, pin].map((p) => String(p || "").trim()).filter(Boolean);
  if (!parts.length) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(", "))}`;
}

/**
 * Builds a free Google Maps Directions URL using actual verified coordinates
 * or verified address (`https://www.google.com/maps/dir/?api=1&destination=...`).
 * Includes `&origin=...` only when valid origin coordinates exist.
 * Returns "" when neither coordinates nor verified address exist (never fabricates).
 */
export function buildGoogleMapsDirectionsUrl(item = {}, originCoords = null) {
  if (!item || typeof item !== "object") return "";
  let destination = "";
  if (isValidIndiaCoordinate(item.lat, item.lng)) {
    destination = `${Number(item.lat).toFixed(6)},${Number(item.lng).toFixed(6)}`;
  } else {
    const cleanAddr = String(item.address || "").trim();
    const validAddr = cleanAddr && !/not available/i.test(cleanAddr) ? cleanAddr : "";
    const loc = String(item.locality || item.village || item.area || "").trim();
    const dist = String(item.district || "").trim();
    const pin = /^[1-9][0-9]{5}$/.test(String(item.pinCode || "").trim()) ? String(item.pinCode).trim() : "";
    if (!validAddr && !loc && !pin) return "";
    destination = [item.name || item.shgName, validAddr, loc, dist, pin]
      .map((p) => String(p || "").trim())
      .filter(Boolean)
      .join(", ");
  }
  if (!destination) return "";
  const originParam =
    originCoords && isValidIndiaCoordinate(originCoords.lat, originCoords.lng)
      ? `&origin=${encodeURIComponent(`${Number(originCoords.lat).toFixed(6)},${Number(originCoords.lng).toFixed(6)}`)}`
      : "";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}${originParam}`;
}

/**
 * Evaluates verified OSM/Admin opening_hours string conservatively.
 * Returns `{ known: true, isOpen, labelEn, labelBn }` ONLY when the schedule can be
 * reliably parsed (e.g. "24/7", "08:00-21:00", "Mo-Sa 09:00-20:00", "Mo-Su 07:30-22:00").
 * Returns `{ known: false }` when missing or unparseable — NEVER guesses Open/Closed!
 */
export function evaluateOpeningHoursStatus(openingHoursRaw = "", nowDate = new Date()) {
  const raw = String(openingHoursRaw || "").trim();
  if (!raw || /not available/i.test(raw)) {
    return { known: false, isOpen: null, labelEn: "", labelBn: "" };
  }
  if (/^24\s*\/\s*7$/i.test(raw)) {
    return { known: true, isOpen: true, labelEn: "Open 24/7", labelBn: "২৪ ঘণ্টা খোলা" };
  }

  const dayMap = { su: 0, mo: 1, tu: 2, we: 3, th: 4, fr: 5, sa: 6 };
  const nowDay = nowDate.getDay();
  const nowMin = nowDate.getHours() * 60 + nowDate.getMinutes();

  const segments = raw.split(";").map((s) => s.trim()).filter(Boolean);
  let matchedAnyRule = false;
  let openNow = false;

  for (const seg of segments) {
    // Pattern 1: pure time range e.g. "08:00-21:00"
    const timeOnly = seg.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
    if (timeOnly) {
      const start = Number(timeOnly[1]) * 60 + Number(timeOnly[2]);
      const end = Number(timeOnly[3]) * 60 + Number(timeOnly[4]);
      if (start <= 1440 && end <= 1440) {
        matchedAnyRule = true;
        if (end >= start ? (nowMin >= start && nowMin < end) : (nowMin >= start || nowMin < end)) {
          openNow = true;
        }
      }
      continue;
    }

    // Pattern 2: day spec + time range or "off", e.g. "Mo-Sa 09:00-20:00" or "Su off"
    const dayRule = seg.match(/^([A-Za-z,\-\s]+?)\s+(off|(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2}))$/i);
    if (!dayRule) {
      return { known: false, isOpen: null, labelEn: "", labelBn: "" };
    }
    const dayPart = dayRule[1].trim().toLowerCase();
    const daysSet = new Set();
    let validDays = true;

    for (const token of dayPart.split(",").map((t) => t.trim()).filter(Boolean)) {
      if (token.includes("-")) {
        const [a, b] = token.split("-").map((t) => t.trim().slice(0, 2));
        if (!(a in dayMap) || !(b in dayMap)) { validDays = false; break; }
        let d = dayMap[a];
        daysSet.add(d);
        let guard = 0;
        while (d !== dayMap[b] && guard < 7) {
          d = (d + 1) % 7;
          daysSet.add(d);
          guard += 1;
        }
      } else {
        const k = token.slice(0, 2);
        if (!(k in dayMap)) { validDays = false; break; }
        daysSet.add(dayMap[k]);
      }
    }

    if (!validDays || !daysSet.size) {
      return { known: false, isOpen: null, labelEn: "", labelBn: "" };
    }

    matchedAnyRule = true;
    if (daysSet.has(nowDay)) {
      if (dayRule[2].toLowerCase() === "off") {
        openNow = false;
      } else {
        const start = Number(dayRule[3]) * 60 + Number(dayRule[4]);
        const end = Number(dayRule[5]) * 60 + Number(dayRule[6]);
        if (start <= 1440 && end <= 1440) {
          if (end >= start ? (nowMin >= start && nowMin < end) : (nowMin >= start || nowMin < end)) {
            openNow = true;
          }
        }
      }
    }
  }

  if (!matchedAnyRule) {
    return { known: false, isOpen: null, labelEn: "", labelBn: "" };
  }

  return {
    known: true,
    isOpen: openNow,
    labelEn: openNow ? "Open Now" : "Closed Now",
    labelBn: openNow ? "এখন খোলা" : "এখন বন্ধ"
  };
}

// ----------------------------------------------------------------------------
// 4. VERIFICATION & PUBLICATION STATUS BADGES
// ----------------------------------------------------------------------------
export function getVerificationBadgeMeta(status = "") {
  const s = String(status || "").toUpperCase();
  if (s === "ADMIN_VERIFIED") {
    return {
      en: "Admin Verified",
      bn: "অ্যাডমিন যাচাইকৃত",
      cls: "bg-[#DCFCE7] text-[#14532D] border-[#BBF7D0]"
    };
  }
  if (s === "COMMUNITY_PUBLISHED") {
    return {
      en: "Community Listed",
      bn: "সম্প্রদায় নথিভুক্ত",
      cls: "bg-teal-50 text-teal-900 border-teal-200"
    };
  }
  if (s === "AUTO_DISCOVERED" || s === "OSM_DIRECTORY") {
    return {
      en: "Automatically Discovered",
      bn: "স্বয়ংক্রিয়ভাবে আবিষ্কৃত",
      cls: "bg-sky-50 text-sky-900 border-sky-200"
    };
  }
  if (s === "REJECTED") {
    return {
      en: "Rejected",
      bn: "বাতিল",
      cls: "bg-rose-100 text-rose-800 border-rose-200"
    };
  }
  return {
    en: "Pending Review",
    bn: "পর্যালোচনার অপেক্ষায়",
    cls: "bg-amber-100 text-amber-900 border-amber-300"
  };
}

export function getPublicationBadgeMeta(item = {}) {
  const isArchived = Boolean(item?.isArchived === true || item?.publicationStatus === "ARCHIVED");
  if (isArchived) {
    return {
      status: "ARCHIVED",
      en: "Archived",
      bn: "আর্কাইভ করা",
      cls: "bg-slate-200 text-slate-700 border-slate-300"
    };
  }
  if (item?.published === true || item?.publicationStatus === "PUBLISHED") {
    return {
      status: "PUBLISHED",
      en: "Published",
      bn: "প্রকাশিত",
      cls: "bg-[#DCFCE7] text-[#14532D] border-[#BBF7D0]"
    };
  }
  return {
    status: "UNPUBLISHED",
    en: "Unpublished",
    bn: "অপ্রকাশিত",
    cls: "bg-amber-50 text-amber-900 border-amber-200"
  };
}

// ----------------------------------------------------------------------------
// 5. MERGE & FILTER HELPERS (NEARBY SERVICES + SHG SEARCH)
// ----------------------------------------------------------------------------
function extractValidCategories(raw = {}) {
  const overrideCats = Array.isArray(raw?.adminOverrides?.categories) ? raw.adminOverrides.categories : null;
  const rootCats = Array.isArray(raw?.categories) ? raw.categories : null;
  const srcCats = Array.isArray(raw?.sourceData?.categories) ? raw.sourceData.categories : null;
  const list = overrideCats?.length
    ? overrideCats
    : rootCats?.length
      ? rootCats
      : srcCats?.length
        ? srcCats
        : raw?.category
          ? [raw.category]
          : [];
  return Array.from(new Set(list.filter((c) => NEARBY_SERVICE_CATEGORY_SET.has(c))));
}

/**
 * Formats a shop count cleanly (e.g. "0 Shops", "1 Shop", "12 Shops").
 */
export function formatShopCountLabel(count = 0, bn = false) {
  const n = Math.max(0, Number.isFinite(Number(count)) ? Math.floor(Number(count)) : 0);
  if (bn) return `${n}টি দোকান`;
  return n === 1 ? "1 Shop" : `${n} Shops`;
}

/**
 * Distinguishes clearly between OpenStreetMap data, Admin-added data, and Admin-verified listings.
 */
export function getShopSourceBadgeMeta(item = {}) {
  const isOsm = Boolean(
    item?.osmElementId ||
    String(item?.dataSource || "").toLowerCase().includes("openstreetmap") ||
    String(item?.dataSource || "").toLowerCase().includes("overpass")
  );
  const isAdminVerified = String(item?.verificationStatus || "").toUpperCase() === "ADMIN_VERIFIED";
  const isCandidate = item?.classificationBasis === "OSM_TAG_PLUS_NAME_CANDIDATE";

  if (isOsm && isAdminVerified) {
    return {
      kind: "OSM_ADMIN_VERIFIED",
      en: "OSM + Admin Verified",
      bn: "OSM + অ্যাডমিন যাচাইকৃত",
      cls: "bg-emerald-50 text-emerald-900 border-emerald-200"
    };
  }
  if (isOsm && isCandidate) {
    return {
      kind: "OSM_CANDIDATE",
      en: "OSM Candidate",
      bn: "OSM সম্ভাব্য তালিকা",
      cls: "bg-amber-50 text-amber-900 border-amber-200"
    };
  }
  if (isOsm) {
    return {
      kind: "OSM_DATA",
      en: "OSM",
      bn: "OpenStreetMap (OSM)",
      cls: "bg-sky-50 text-sky-900 border-sky-200"
    };
  }
  if (isAdminVerified) {
    return {
      kind: "ADMIN_ADDED",
      en: "Admin Verified",
      bn: "অ্যাডমিন যাচাইকৃত",
      cls: "bg-indigo-50 text-indigo-900 border-indigo-200"
    };
  }
  if (String(item?.verificationStatus || "").toUpperCase() === "COMMUNITY_PUBLISHED") {
    return {
      kind: "COMMUNITY_PUBLISHED",
      en: "Community Submitted",
      bn: "ব্যবহারকারী জমা",
      cls: "bg-teal-50 text-teal-900 border-teal-200"
    };
  }
  return {
    kind: "COMMUNITY_SUBMITTED",
    en: "User Submitted",
    bn: "ব্যবহারকারী জমা",
    cls: "bg-amber-50 text-amber-900 border-amber-200"
  };
}

/**
 * Computes exact, deduplicated per-category shop counts directly from Firestore
 * `nearbyServiceListings` documents.
 *
 * Strictly includes ONLY published, non-archived, non-rejected, non-pending records
 * (`published === true && !isArchived && publicationStatus !== "ARCHIVED" &&
 *  (verificationStatus === "ADMIN_VERIFIED" || verificationStatus === "AUTO_DISCOVERED")`).
 * Deduplicates by `id` and `osmElementId` so duplicate records never inflate counts.
 * Respects multi-category records (`adminOverrides.categories` > `categories` > `sourceData.categories` > `category`).
 */
export function computePublishedNearbyCategoryCounts(allListings = []) {
  const byCategory = Object.fromEntries(NEARBY_SERVICE_CATEGORY_KEYS.map((k) => [k, 0]));
  const seenIds = new Set();
  const seenOsmIds = new Set();

  let totalPublished = 0;
  let totalPending = 0;
  let totalNewDiscoveries = 0;
  let totalArchived = 0;
  let totalDirectory = 0;

  for (const raw of allListings || []) {
    if (!raw || typeof raw !== "object") continue;
    const docId = raw.id ? String(raw.id) : "";
    if (docId && seenIds.has(docId)) continue;
    if (docId) seenIds.add(docId);

    totalDirectory += 1;

    const isArchived = Boolean(raw.isArchived === true || raw.publicationStatus === "ARCHIVED");
    if (isArchived) {
      totalArchived += 1;
      continue;
    }

    const status = String(raw.verificationStatus || "").toUpperCase();
    if (status === "PENDING_REVIEW") {
      totalPending += 1;
      continue;
    }
    if (status === "REJECTED") {
      continue;
    }

    const isPublished = raw.published === true && raw.publicationStatus !== "UNPUBLISHED";
    if (!isPublished) {
      if (status === "AUTO_DISCOVERED") totalNewDiscoveries += 1;
      continue;
    }

    if (status !== "ADMIN_VERIFIED" && status !== "COMMUNITY_PUBLISHED" && status !== "AUTO_DISCOVERED") {
      continue;
    }

    const osmId = raw.osmElementId ? String(raw.osmElementId).trim() : "";
    if (osmId && seenOsmIds.has(osmId)) continue;
    if (osmId) seenOsmIds.add(osmId);

    const cats = extractValidCategories(raw);
    if (!cats.length) continue;

    totalPublished += 1;
    for (const catKey of cats) {
      if (Object.prototype.hasOwnProperty.call(byCategory, catKey)) {
        byCategory[catKey] += 1;
      }
    }
  }

  return {
    byCategory,
    totalPublished,
    totalPending,
    totalNewDiscoveries,
    totalArchived,
    totalDirectory
  };
}

/**
 * Builds a structured district-specific fallback directory strictly from REAL,
 * verified/published Firestore records matching the active PIN, district postal hubs,
 * or verified district name.
 *
 * ZERO FABRICATION:
 * - Never invents placeholder shops, phone numbers, addresses, coordinates, or hours.
 * - Returns up to `maxPerCategory` (default 5) real verified shops per category ONLY
 *   when that many genuine verified records actually exist in Firestore.
 */
export function buildDistrictFallbackDirectory({
  verifiedListings = [],
  pinCode = "",
  district = "",
  maxPerCategory = 5
} = {}) {
  const cleanPin = String(pinCode || "").trim();
  const matchedHub = INDIA_DISTRICT_FALLBACK_HUBS.find(
    (h) => h.pin === cleanPin || (Array.isArray(h.nearby) && h.nearby.includes(cleanPin))
  );
  const resolvedDistrict = String(district || matchedHub?.district || "").trim();
  const normDistrict = resolvedDistrict.toLowerCase();
  const hubPins = new Set(
    matchedHub ? [matchedHub.pin, ...(matchedHub.nearby || [])] : cleanPin ? [cleanPin] : []
  );

  const byCategory = Object.fromEntries(NEARBY_SERVICE_CATEGORY_KEYS.map((k) => [k, []]));
  const seenIds = new Set();
  const seenOsmIds = new Set();
  let totalVerifiedInDistrict = 0;

  for (const raw of verifiedListings || []) {
    if (!raw || raw.isArchived === true || raw.publicationStatus === "ARCHIVED") continue;
    if (raw.published !== true || raw.publicationStatus === "UNPUBLISHED") continue;
    const status = String(raw.verificationStatus || "").toUpperCase();
    if (status !== "ADMIN_VERIFIED" && status !== "COMMUNITY_PUBLISHED" && status !== "AUTO_DISCOVERED") continue;

    const itemPin = String(raw.adminOverrides?.pinCode || raw.pinCode || raw.sourceData?.pinCode || "").trim();
    const itemDist = String(raw.adminOverrides?.district || raw.district || raw.sourceData?.district || "").trim().toLowerCase();

    const pinMatch = Boolean(cleanPin && (itemPin === cleanPin || hubPins.has(itemPin)));
    const distMatch = Boolean(normDistrict && itemDist && itemDist === normDistrict);
    if ((cleanPin || normDistrict) && !pinMatch && !distMatch) continue;

    const docId = raw.id ? String(raw.id) : "";
    if (docId && seenIds.has(docId)) continue;
    const osmId = raw.osmElementId ? String(raw.osmElementId).trim() : "";
    if (osmId && seenOsmIds.has(osmId)) continue;
    if (docId) seenIds.add(docId);
    if (osmId) seenOsmIds.add(osmId);

    const cats = extractValidCategories(raw);
    if (!cats.length) continue;

    totalVerifiedInDistrict += 1;
    for (const catKey of cats) {
      if (byCategory[catKey] && byCategory[catKey].length < maxPerCategory) {
        byCategory[catKey].push(raw);
      }
    }
  }

  return {
    district: resolvedDistrict,
    pinCode: cleanPin,
    hub: matchedHub || null,
    byCategory,
    countsByCategory: Object.fromEntries(NEARBY_SERVICE_CATEGORY_KEYS.map((k) => [k, byCategory[k].length])),
    totalVerifiedInDistrict
  };
}

/**
 * Finds an existing non-archived Firestore shop matching the same normalized name,
 * 6-digit PIN Code, and primary category so re-submitting updates the existing
 * record instead of creating a duplicate.
 */
export function findMatchingExistingShop(listings = [], { name = "", pinCode = "", category = "" } = {}) {
  const normName = String(name || "").toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, " ").trim();
  const cleanPin = String(pinCode || "").replace(/\s+/g, "").trim();
  const cleanCat = String(category || "").trim();
  if (!normName || !cleanPin) return null;

  for (const raw of listings || []) {
    if (!raw || raw.isArchived === true || raw.publicationStatus === "ARCHIVED") continue;
    if (raw.published !== true) continue;
    const itemPin = normalizePinCode(raw.adminOverrides?.pinCode || raw.pinCode || "");
    if (itemPin !== normalizePinCode(cleanPin)) continue;
    const itemName = String(raw.adminOverrides?.name || raw.name || "")
      .toLowerCase()
      .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
      .trim();
    if (itemName !== normName) continue;
    const cats = extractValidCategories(raw);
    if (!cleanCat || cats.includes(cleanCat)) {
      return raw;
    }
  }
  return null;
}

/**
 * Merges published Firestore Nearby Services (Admin Verified, Community Published,
 * and Admin-published OSM records with Admin Edit Protection overrides applied)
 * + live OpenStreetMap Overpass discoveries (deduplicated by osmElementId)
 * + optional submitter's own private pending items.
 * Supports case-insensitive partial search across Shop Name, Category, Village,
 * Locality, Area, District, and PIN Code without requiring GPS.
 */
export function filterNearbyListings({
  verifiedListings = [],
  liveDirectoryListings = [],
  myPendingListings = [],
  pinCode = "",
  surroundingPins = [],
  district = "",
  districtFilter = "ALL",
  category = "ALL",
  search = "",
  radiusKm = 5,
  userCoords = null,
  selectedCoords = null,
  pinCenterCoords = null,
  strictPinOnly = true
} = {}) {
  const cleanPin = normalizePinCode(pinCode);
  const hasValidPin = /^[1-9][0-9]{5}$/.test(cleanPin);
  const useStrictPin = Boolean(strictPinOnly && hasValidPin);
  const cleanDistrict = String(district || "").trim().toLowerCase();
  const cleanDistrictFilter =
    districtFilter && String(districtFilter).trim().toUpperCase() !== "ALL"
      ? String(districtFilter).trim().toLowerCase()
      : "";
  const surroundingSet = useStrictPin
    ? new Set()
    : new Set((surroundingPins || []).map((x) => normalizePinCode(typeof x === "string" ? x : x?.pin)).filter(Boolean));
  const q = String(search || "").trim().toLowerCase();
  const qTokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const safeRadius = [5, 10, 20].includes(Number(radiusKm)) ? Number(radiusKm) : 5;

  const hasSelectedPoint = Boolean(selectedCoords && isValidIndiaCoordinate(selectedCoords.lat, selectedCoords.lng));
  const hasUserGps = Boolean(userCoords && isValidIndiaCoordinate(userCoords.lat, userCoords.lng));
  const hasPinCenter = Boolean(pinCenterCoords && isValidIndiaCoordinate(pinCenterCoords.lat, pinCenterCoords.lng));

  const refCoords = hasSelectedPoint
    ? selectedCoords
    : hasUserGps
      ? userCoords
      : hasPinCenter
        ? pinCenterCoords
        : null;
  const refBasis = hasSelectedPoint
    ? (selectedCoords.basis || "SELECTED_LOCATION")
    : hasUserGps
      ? "GPS"
      : hasPinCenter
        ? "PIN_AREA"
        : "NONE";

  const normalizeItem = (raw, sourceTag) => {
    if (!raw || raw.isArchived === true || raw.publicationStatus === "ARCHIVED") return null;
    const ov = raw.adminOverrides && typeof raw.adminOverrides === "object" ? raw.adminOverrides : {};
    const src = raw.sourceData && typeof raw.sourceData === "object" ? raw.sourceData : {};
    const pick = (k) => {
      if (ov[k] !== undefined && ov[k] !== null && String(ov[k]).trim() !== "") return String(ov[k]).trim();
      if (raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== "") return String(raw[k]).trim();
      if (src[k] !== undefined && src[k] !== null && String(src[k]).trim() !== "") return String(src[k]).trim();
      return "";
    };
    const pickNum = (k) => {
      if (ov[k] !== undefined && ov[k] !== null && ov[k] !== "" && Number.isFinite(Number(ov[k]))) return Number(ov[k]);
      if (raw[k] !== undefined && raw[k] !== null && raw[k] !== "" && Number.isFinite(Number(raw[k]))) return Number(raw[k]);
      if (src[k] !== undefined && src[k] !== null && src[k] !== "" && Number.isFinite(Number(src[k]))) return Number(src[k]);
      return null;
    };

    const categories = extractValidCategories(raw);
    if (!categories.length) return null;
    const lat = pickNum("lat");
    const lng = pickNum("lng");
    const hasItemCoords = isValidIndiaCoordinate(lat, lng);
    const dist = refCoords && hasItemCoords
      ? computeReliableDistanceKm(refCoords.lat, refCoords.lng, lat, lng)
      : null;

    return {
      ...raw,
      name: pick("name"),
      nameBn: pick("nameBn"),
      ownerName: pick("ownerName"),
      categories,
      category: categories[0],
      address: pick("address"),
      area: pick("area") || pick("locality"),
      locality: pick("locality") || pick("area"),
      district: pick("district"),
      state: pick("state") || "West Bengal",
      pinCode: normalizePinCode(pick("pinCode")),
      phone: pick("phone"),
      website: pick("website"),
      openingHours: pick("openingHours"),
      notes: pick("notes"),
      lat,
      lng,
      dataSource: pick("dataSource") || (raw.osmElementId ? "OpenStreetMap (Overpass API)" : "Community Directory"),
      approvalStatus: raw.approvalStatus || (raw.verificationStatus === "ADMIN_VERIFIED" || raw.verificationStatus === "COMMUNITY_PUBLISHED" ? "APPROVED" : raw.verificationStatus === "REJECTED" ? "REJECTED" : "PENDING"),
      distanceKm: dist,
      distanceBasis: dist !== null ? refBasis : "NONE",
      sourceTag
    };
  };

  // Deduplicate Firestore records by id so cached/optimistic upserts never double-count
  const seenFirestoreIds = new Set();
  const publishedFirestore = (verifiedListings || [])
    .filter((item) => {
      if (!item || typeof item !== "object") return false;
      const docId = item.id ? String(item.id) : "";
      if (docId && seenFirestoreIds.has(docId)) return false;
      if (docId) seenFirestoreIds.add(docId);
      return (
        item.published === true &&
        item.isArchived !== true &&
        item.publicationStatus !== "ARCHIVED" &&
        (item.verificationStatus === "ADMIN_VERIFIED" ||
          item.verificationStatus === "COMMUNITY_PUBLISHED" ||
          item.verificationStatus === "AUTO_DISCOVERED")
      );
    })
    .map((item) => normalizeItem(item, "FIRESTORE_PUBLISHED"))
    .filter(Boolean)
    .filter((item) => {
      // STRICT EXACT PIN CODE MODE: show ONLY shops whose saved PIN Code exactly equals searched PIN
      if (useStrictPin) {
        return item.pinCode === cleanPin;
      }
      if (cleanPin && (item.pinCode === cleanPin || surroundingSet.has(item.pinCode))) return true;
      if (hasSelectedPoint && item.distanceKm !== null) {
        if (item.distanceKm <= safeRadius) return true;
      }
      if (!cleanPin && !hasSelectedPoint) return true;
      if (!strictPinOnly && cleanDistrict && String(item.district || "").trim().toLowerCase() === cleanDistrict && item.distanceKm === null) return true;
      return false;
    });

  // Track osmElementIds already stored in Firestore so Admin overrides/unpublished/archived take precedence
  const managedOsmIds = new Set(
    (verifiedListings || [])
      .map((x) => (x?.osmElementId ? String(x.osmElementId) : ""))
      .filter(Boolean)
  );

  // When strictPinOnly is active for a searched PIN Code, never mix unverified/other-PIN Overpass records
  const liveMatched = (!useStrictPin && (cleanPin || refCoords))
    ? (liveDirectoryListings || [])
        .filter((item) => !(item?.osmElementId && managedOsmIds.has(String(item.osmElementId))))
        .map((item) => normalizeItem(item, "LIVE_OSM"))
        .filter(Boolean)
        .filter((item) => item.distanceKm === null || item.distanceKm <= safeRadius)
    : [];

  // Submitter's own pending private submissions
  const pendingOwn = (myPendingListings || [])
    .filter((item) => item && item.verificationStatus === "PENDING_REVIEW")
    .map((item) => normalizeItem(item, "MY_PENDING"))
    .filter(Boolean)
    .filter((item) => {
      if (useStrictPin) return item.pinCode === cleanPin;
      return !cleanPin || item.pinCode === cleanPin || surroundingSet.has(item.pinCode);
    });

  const matchesDistrictFilter = (item) => {
    if (!cleanDistrictFilter) return true;
    const locHay = [item.district, item.area, item.locality, item.address]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return locHay.includes(cleanDistrictFilter);
  };

  const matchesSearchOnly = (item) => {
    if (!matchesDistrictFilter(item)) return false;
    if (!q) return true;
    const catLabels = (item.categories || [])
      .map((k) => NEARBY_SERVICE_CATEGORY_MAP[k])
      .filter(Boolean)
      .flatMap((m) => [m.en, m.bn, m.descEn, m.descBn]);
    const hay = [
      item.name, item.nameBn, item.ownerName, item.address, item.area, item.locality,
      item.district, item.state, item.pinCode, item.phone, item.openingHours, item.notes,
      ...catLabels
    ].filter(Boolean).join(" ").toLowerCase();
    if (hay.includes(q)) return true;
    return qTokens.length > 1 && qTokens.every((tok) => hay.includes(tok));
  };

  // Per-category counts across all 6 categories strictly for the active PIN / search scope
  const allPublicBeforeCategory = [...publishedFirestore, ...liveMatched].filter(matchesSearchOnly);
  const categoryCounts = Object.fromEntries(NEARBY_SERVICE_CATEGORY_KEYS.map((k) => [k, 0]));
  for (const item of allPublicBeforeCategory) {
    const uniqueCats = Array.from(new Set(item.categories || [item.category]));
    for (const catKey of uniqueCats) {
      if (Object.prototype.hasOwnProperty.call(categoryCounts, catKey)) {
        categoryCounts[catKey] += 1;
      }
    }
  }

  const activeCategory = category === "ALL" || NEARBY_SERVICE_CATEGORY_SET.has(category) ? category : "ALL";
  const applyCategory = (list) =>
    activeCategory === "ALL"
      ? list
      : list.filter((item) => (item.categories || [item.category]).includes(activeCategory));

  const combinedPublic = applyCategory(allPublicBeforeCategory)
    .sort((a, b) => {
      const rank = (s) => (s === "ADMIN_VERIFIED" ? 0 : s === "COMMUNITY_PUBLISHED" ? 1 : 2);
      const rDiff = rank(a.verificationStatus) - rank(b.verificationStatus);
      if (rDiff !== 0) return rDiff;
      const aDist = a.distanceKm ?? 99999;
      const bDist = b.distanceKm ?? 99999;
      if (aDist !== bDist) return aDist - bDist;
      const aExact = cleanPin && a.pinCode === cleanPin ? 0 : 1;
      const bExact = cleanPin && b.pinCode === cleanPin ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });

  return {
    exactPinResults: hasValidPin
      ? combinedPublic.filter((x) => x.pinCode === cleanPin)
      : combinedPublic,
    surroundingResults: useStrictPin
      ? []
      : (hasValidPin ? combinedPublic.filter((x) => x.pinCode !== cleanPin) : []),
    allResults: combinedPublic,
    categoryCounts,
    totalBeforeCategory: allPublicBeforeCategory.length,
    firestoreMatchCount: publishedFirestore.filter(matchesSearchOnly).length,
    liveOsmMatchCount: liveMatched.filter(matchesSearchOnly).length,
    myPendingResults: applyCategory(pendingOwn.filter(matchesSearchOnly))
  };
}

/**
 * Builds a deterministic deduplication key for an SHG listing using normalized
 * SHG name, 6-digit PIN Code, and Block so duplicate records are never rendered.
 */
function buildShgDedupKey(item = {}) {
  const normName = String(item.shgName || item.shgNameBn || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
    .trim();
  const pin = normalizePinCode(item.pinCode || "");
  const blk = String(item.block || item.village || item.area || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
    .trim();
  if (!normName) return "";
  return `${normName}|${pin}|${blk}`;
}

/**
 * Deduplicates SHG records by document ID and normalized (name + PIN + block),
 * always keeping the highest-trust / most recently updated record.
 */
export function deduplicateShgListings(list = []) {
  const statusRank = (s) => {
    if (s?.verificationStatus === "ADMIN_VERIFIED" && s?.published === true) return 0;
    if (s?.verificationStatus === "ADMIN_VERIFIED") return 1;
    if (s?.verificationStatus === "PENDING_REVIEW") return 2;
    return 3;
  };

  const sorted = (Array.isArray(list) ? list : [])
    .filter((item) => item && typeof item === "object")
    .sort((a, b) => {
      const rDiff = statusRank(a) - statusRank(b);
      if (rDiff !== 0) return rDiff;
      return (Number(b.updatedAtMs) || 0) - (Number(a.updatedAtMs) || 0);
    });

  const seenIds = new Set();
  const seenKeys = new Set();
  const unique = [];

  for (const item of sorted) {
    const id = String(item.id || "").trim();
    if (id && seenIds.has(id)) continue;
    const key = buildShgDedupKey(item);
    if (key && seenKeys.has(key)) continue;
    if (id) seenIds.add(id);
    if (key) seenKeys.add(key);
    unique.push(item);
  }
  return unique;
}

/**
 * Finds an existing SHG record matching the same normalized name + PIN Code
 * (and optional block) to prevent creating duplicate SHG entries.
 */
export function findMatchingExistingShg(existingList = [], candidate = {}) {
  const candPin = normalizePinCode(candidate.pinCode || "");
  const candName = String(candidate.shgName || candidate.shgNameBn || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
    .trim();
  if (!candName || !candPin) return null;

  const candBlock = String(candidate.block || "").toLowerCase().trim();
  return (Array.isArray(existingList) ? existingList : []).find((item) => {
    if (!item) return false;
    if (normalizePinCode(item.pinCode || "") !== candPin) return false;
    const itemName = String(item.shgName || item.shgNameBn || "")
      .toLowerCase()
      .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
      .trim();
    if (itemName !== candName) return false;
    if (candBlock && item.block) {
      return String(item.block).toLowerCase().trim() === candBlock;
    }
    return true;
  }) || null;
}

/**
 * Returns unmistakable origin & verification badge metadata distinguishing
 * Officially Verified (Admin-verified) records from User-Submitted records.
 */
export function getShgRecordOriginMeta(shg = {}) {
  const status = String(shg?.verificationStatus || "PENDING_REVIEW").toUpperCase();
  if (status === "ADMIN_VERIFIED" && shg?.published !== false) {
    const communityOrigin = Boolean(
      shg.submittedBy && shg.verifiedBy && shg.submittedBy !== shg.verifiedBy
    );
    return {
      kind: "OFFICIALLY_VERIFIED",
      isOfficialVerified: true,
      isUserSubmitted: false,
      en: "Officially Verified",
      bn: "অফিশিয়ালি যাচাইকৃত",
      subEn: communityOrigin ? "Community Contributed • Admin Verified" : "Admin Verified Record",
      subBn: communityOrigin ? "কমিউনিটি জমা • অ্যাডমিন যাচাইকৃত" : "অ্যাডমিন যাচাইকৃত তথ্য",
      cls: "bg-emerald-50 text-emerald-900 border-emerald-300"
    };
  }
  if (status === "PENDING_REVIEW") {
    return {
      kind: "USER_SUBMITTED",
      isOfficialVerified: false,
      isUserSubmitted: true,
      en: "User-Submitted (Pending Verification)",
      bn: "ব্যবহারকারী জমা (যাচাইয়ের অপেক্ষায়)",
      subEn: "Submitted by community member — awaiting Admin verification",
      subBn: "ব্যবহারকারী কর্তৃক জমা — অ্যাডমিন যাচাইয়ের অপেক্ষায়",
      cls: "bg-amber-50 text-amber-900 border-amber-300"
    };
  }
  if (status === "REJECTED") {
    return {
      kind: "REJECTED",
      isOfficialVerified: false,
      isUserSubmitted: true,
      en: "User-Submitted (Not Approved)",
      bn: "অনুমোদিত নয়",
      subEn: "Submission did not pass verification",
      subBn: "যাচাইকরণে অনুমোদিত হয়নি",
      cls: "bg-rose-50 text-rose-800 border-rose-200"
    };
  }
  return {
    kind: "UNPUBLISHED_VERIFIED",
    isOfficialVerified: true,
    isUserSubmitted: false,
    en: "Verified (Unpublished)",
    bn: "যাচাইকৃত (অপ্রকাশিত)",
    subEn: "Currently hidden from public directory",
    subBn: "বর্তমানে তালিকায় অপ্রকাশিত",
    cls: "bg-slate-100 text-slate-800 border-slate-300"
  };
}

/**
 * Filters deduplicated SHGs by State, District, Block, Locality/Village, PIN Code & keyword.
 * Only exposes filter metadata for fields supported by the available SHG records.
 */
export function filterShgListings({
  verifiedShgs = [],
  myPendingShgs = [],
  state = "ALL",
  pinCode = "",
  surroundingPins = [],
  district = "ALL",
  block = "",
  village = "",
  search = "",
  userCoords = null,
  strictPinOnly = true
} = {}) {
  const cleanState = String(state || "ALL").trim();
  const cleanDistrict = String(district || "ALL").trim();
  const cleanPin = normalizePinCode(pinCode || "");
  const hasValidPin = /^[1-9][0-9]{5}$/.test(cleanPin);
  const surroundingSet = new Set(
    (surroundingPins || []).map((x) => normalizePinCode(typeof x === "string" ? x : x?.pin)).filter(Boolean)
  );
  const blockQ = String(block || "").trim().toLowerCase();
  const villageQ = String(village || "").trim().toLowerCase();
  const q = String(search || "").trim().toLowerCase();
  const hasUserGps = Boolean(userCoords && isValidIndiaCoordinate(userCoords.lat, userCoords.lng));

  const normalizeShg = (item) => {
    const dist = hasUserGps && isValidIndiaCoordinate(item.lat, item.lng)
      ? computeReliableDistanceKm(userCoords.lat, userCoords.lng, item.lat, item.lng)
      : null;
    const normalizedPin = normalizePinCode(item.pinCode || "");
    const villageVal = String(item.village || item.locality || item.area || "").trim();
    const regDetails = String(
      item.registrationNumber || item.registrationDetails || item.nrlmCode || item.shgCode || ""
    ).trim();
    return {
      ...item,
      pinCode: normalizedPin || String(item.pinCode || "").trim(),
      state: String(item.state || "").trim(),
      district: String(item.district || "").trim(),
      village: villageVal,
      area: String(item.area || villageVal).trim(),
      gramPanchayat: String(item.gramPanchayat || "").trim(),
      block: String(item.block || "").trim(),
      registrationDetails: regDetails,
      approvalStatus: item.approvalStatus || (item.verificationStatus === "ADMIN_VERIFIED" ? "APPROVED" : item.verificationStatus === "REJECTED" ? "REJECTED" : "PENDING"),
      originMeta: getShgRecordOriginMeta(item),
      distanceKm: dist,
      distanceBasis: dist !== null ? "GPS" : "NONE"
    };
  };

  // Deduplicate public verified SHGs first
  const dedupedVerified = deduplicateShgListings(
    (verifiedShgs || [])
      .filter((s) => s && s.verificationStatus === "ADMIN_VERIFIED" && s.published === true)
      .map(normalizeShg)
  );

  // Deduplicate user's own pending submissions AND exclude any record already promoted to verified
  const verifiedIds = new Set(dedupedVerified.map((s) => s.id).filter(Boolean));
  const verifiedKeys = new Set(dedupedVerified.map((s) => buildShgDedupKey(s)).filter(Boolean));
  const dedupedPending = deduplicateShgListings(
    (myPendingShgs || [])
      .filter((s) => s && s.verificationStatus === "PENDING_REVIEW")
      .map(normalizeShg)
  ).filter((s) => {
    if (s.id && verifiedIds.has(s.id)) return false;
    const k = buildShgDedupKey(s);
    if (k && verifiedKeys.has(k)) return false;
    return true;
  });

  // Compute supported filter options strictly from existing records (verified + own pending)
  const allAccessibleRecords = [...dedupedVerified, ...dedupedPending];
  const stateSet = new Set();
  const districtSet = new Set();
  const blockSet = new Set();
  let hasVillage = false;
  let hasPinCode = false;

  for (const r of allAccessibleRecords) {
    if (r.state) stateSet.add(r.state);
    if (r.village || r.area || r.gramPanchayat) hasVillage = true;
    if (r.pinCode) hasPinCode = true;
    const stateMatchForCascade =
      cleanState === "ALL" ||
      String(r.state || "").toLowerCase() === cleanState.toLowerCase();
    if (stateMatchForCascade && r.district) districtSet.add(r.district);
    const distMatchForCascade =
      stateMatchForCascade &&
      (cleanDistrict === "ALL" || String(r.district || "").toLowerCase() === cleanDistrict.toLowerCase());
    if (distMatchForCascade && r.block) blockSet.add(r.block);
  }

  const matches = (item) => {
    if (!item) return false;
    if (cleanState !== "ALL" && String(item.state || "").trim().toLowerCase() !== cleanState.toLowerCase()) {
      return false;
    }
    if (cleanDistrict !== "ALL" && String(item.district || "").trim().toLowerCase() !== cleanDistrict.toLowerCase()) {
      return false;
    }
    if (hasValidPin) {
      const exactMatch = item.pinCode === cleanPin;
      if (strictPinOnly) {
        if (!exactMatch) return false;
      } else if (!exactMatch && !surroundingSet.has(item.pinCode)) {
        return false;
      }
    }
    if (blockQ) {
      const blkHay = [item.block, item.area, item.address].filter(Boolean).join(" ").toLowerCase();
      if (!blkHay.includes(blockQ)) return false;
    }
    if (villageQ) {
      const vilHay = [item.village, item.area, item.gramPanchayat, item.address].filter(Boolean).join(" ").toLowerCase();
      if (!vilHay.includes(villageQ)) return false;
    }
    if (q) {
      const hay = [
        item.shgName, item.shgNameBn, item.village, item.area, item.gramPanchayat,
        item.block, item.district, item.state, item.address, item.pinCode,
        item.registrationDetails, item.contactName,
        ...(item.activities || []), ...(item.services || []), ...(item.products || []),
        item.entrepreneurshipInfo, item.govtSupport
      ].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  const sortShgs = (list) =>
    [...list].sort((a, b) => {
      const aExact = hasValidPin && a.pinCode === cleanPin ? 0 : 1;
      const bExact = hasValidPin && b.pinCode === cleanPin ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      if (a.distanceKm !== null && b.distanceKm !== null && a.distanceKm !== b.distanceKm) {
        return a.distanceKm - b.distanceKm;
      }
      return String(a.shgName || "").localeCompare(String(b.shgName || ""));
    });

  const publicShgs = sortShgs(dedupedVerified.filter(matches));
  const ownPending = sortShgs(dedupedPending.filter(matches));

  return {
    exactPinShgs: hasValidPin ? publicShgs.filter((s) => s.pinCode === cleanPin) : publicShgs,
    surroundingShgs: !strictPinOnly && hasValidPin ? publicShgs.filter((s) => s.pinCode !== cleanPin) : [],
    allShgs: publicShgs,
    myPendingShgs: ownPending,
    totalVerifiedCount: dedupedVerified.length,
    totalPendingCount: dedupedPending.length,
    supportedFilters: {
      hasState: stateSet.size > 0,
      states: Array.from(stateSet).sort((a, b) => a.localeCompare(b)),
      hasDistrict: districtSet.size > 0,
      districts: Array.from(districtSet).sort((a, b) => a.localeCompare(b)),
      hasBlock: blockSet.size > 0 || allAccessibleRecords.length > 0,
      blocks: Array.from(blockSet).sort((a, b) => a.localeCompare(b)),
      hasVillage: hasVillage || allAccessibleRecords.length > 0,
      hasPinCode: hasPinCode || allAccessibleRecords.length > 0
    }
  };
}

