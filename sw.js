const CACHE_NAME = "guruji-vision-static-v47";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.json",
  "./icon.svg",
  "./assets/icons/logo.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/images/hero-iywf-paddy-planting.jpg",
  "./assets/images/hero-iywf-harvest.jpg",
  "./assets/images/hero-iywf-agritech.jpg",
  "./assets/images/iywf-scene-1.jpg",
  "./assets/images/iywf-scene-2.jpg",
  "./assets/images/iywf-scene-3.jpg",
  "./assets/css/styles.css",
  "./assets/js/config.js",
  "./assets/js/iywf-banner.js",
  "./assets/js/calculators.js",
  "./assets/js/money-profile-utils.js",
  "./assets/js/common-zone-utils.js",
  "./assets/js/india-mandi-directory.js",
  "./assets/js/weather-market.js",
  "./assets/js/firebase-service.js",
  "./assets/js/govt-schemes-data.js",
  "./assets/js/govt-schemes-ui.js",
  "./assets/js/women-farmer-data.js",
  "./assets/js/women-learning-data.js",
  "./assets/js/women-learning-ui.js",
  "./assets/js/women-nearby-sync.js",
  "./assets/js/women-nearby-data.js",
  "./assets/js/nearby-discovery-service.js",
  "./assets/js/women-nearby-map.js",
  "./assets/js/women-nearby-ui.js",
  "./assets/js/women-nearby-controller.js",
  "./assets/js/women-farmer-ui.js",
  "./assets/js/women-farmer-controller.js",
  "./assets/js/women-cms-admin-ui.js",
  "./assets/js/women-cms-controller.js",
  "./assets/js/agri-education-data.js",
  "./assets/js/edu-cms-utils.js",
  "./assets/js/edu-cms-admin-ui.js",
  "./assets/js/edu-cms-controller.js",
  "./assets/js/agri-education-ui.js",
  "./assets/js/agri-education-controller.js",
  "./assets/js/student-calculator-engine.js",
  "./assets/js/student-calculator-ui.js",
  "./assets/js/farmer-finance-data.js",
  "./assets/js/farmer-interest-data.js",
  "./assets/js/farmer-finance-service.js",
  "./assets/js/farmer-finance-ui-core.js",
  "./assets/js/farmer-finance-ui-interest.js",
  "./assets/js/farmer-finance-ui-tools.js",
  "./assets/js/farmer-finance-controller.js",
  "./assets/js/skill-zone-data.js",
  "./assets/js/skill-seminars-ui.js",
  "./assets/js/competitive-exam-data.js",
  "./assets/js/competitive-exam-ui.js",
  "./assets/js/competitive-exam-admin-ui.js",
  "./assets/js/competitive-exam-controller.js",
  "./assets/js/skill-zone-ui.js",
  "./assets/js/skill-cms-admin-ui.js",
  "./assets/js/skill-zone-controller.js",
  "./assets/js/agri-entrepreneurship-data.js",
  "./assets/js/agri-entrepreneurship-ui.js",
  "./assets/js/zone-nav-card.js",
  "./assets/js/navigation-utils.js",
  "./assets/js/crop-guide-data.js",
  "./assets/js/crop-guide-ui.js",
  "./assets/js/content-permissions.js",
  "./assets/js/content-manager-admin-ui.js",
  "./assets/js/content-manager-studio-ui.js",
  "./assets/js/content-manager-controller.js",
  "./assets/js/ui-public.js",
  "./assets/js/ui-private.js",
  "./assets/js/ui-admin.js",
  "./assets/js/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // STRICT PRIVACY & LIVE DATA RULE:
  // Never cache Firebase Auth/Firestore, Cloudflare Pages Functions (/api/*), Weather APIs, or Market APIs.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/__/")) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/.netlify/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === "navigate") {
          const shell = await caches.match("./index.html");
          return shell || caches.match("./offline.html");
        }
        return caches.match("./offline.html");
      })
  );
});
