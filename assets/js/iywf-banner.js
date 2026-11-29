// ============================================================================
// Guru Ji Vision — International Year of the Woman Farmer 2026 Home Promo Banner
// Firestore Path: app_settings/home_promo_banner (zero paid APIs / Storage)
// Includes: 3 built-in default slides, 4s auto-fade + manual dot controls,
// HTML5 Canvas local image compressor (< 200KB base64), and Admin Editor UI.
// ============================================================================

import { escapeHtml, safeUrl } from "./calculators.js";

export const MAX_BANNER_IMAGE_DATA_URL_BYTES = 195000;
export const MAX_BANNER_IMAGE_RULE_CHARS = 275000;

export const DEFAULT_HOME_PROMO_BANNER = {
  enabled: true,
  ctaText: "Explore Women Farmer Zone →",
  slides: [
    {
      imageUrl: "./assets/images/iywf-scene-1.jpg",
      badge: "INTERNATIONAL YEAR OF THE WOMAN FARMER 2026",
      title: "She Feeds the World.",
      subtitle: "HER HANDS GROW FOOD. HER KNOWLEDGE GROWS THE FUTURE."
    },
    {
      imageUrl: "./assets/images/iywf-scene-2.jpg",
      badge: "LEARN • EMPOWER • INNOVATE • GROW",
      title: "Learn • Grow • Lead.",
      subtitle: "Recognizing the strength, contribution and leadership of women in agriculture."
    },
    {
      imageUrl: "./assets/images/iywf-scene-3.jpg",
      badge: "#IYWF2026 • #YearOfTheWomanFarmer",
      title: "Empowered Women, Stronger Agriculture.",
      subtitle: "Celebrating International Year of the Woman Farmer 2026 on Guru Ji Vision."
    }
  ]
};

const DATA_IMAGE_REGEX = /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;
const LOCAL_ASSET_REGEX = /^\.\/assets\/images\/[a-zA-Z0-9._-]+$/;

const FALLBACK_FIELD_SVG = `
  <svg class="absolute inset-0 w-full h-full pointer-events-none select-none" viewBox="0 0 960 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="iywfBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#052E16"/>
        <stop offset="52%" stop-color="#14532D"/>
        <stop offset="100%" stop-color="#166534"/>
      </linearGradient>
      <radialGradient id="iywfGoldSun" cx="84%" cy="22%" r="36%">
        <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.48"/>
        <stop offset="55%" stop-color="#F59E0B" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#14532D" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="960" height="220" fill="url(#iywfBgGrad)"/>
    <rect width="960" height="220" fill="url(#iywfGoldSun)"/>
    <path d="M0 164 C 210 124, 420 184, 680 140 C 805 118, 895 130, 960 116 L 960 220 L 0 220 Z" fill="#22C55E" fill-opacity="0.18"/>
    <path d="M0 190 C 260 162, 520 206, 960 162 L 960 220 L 0 220 Z" fill="#15803D" fill-opacity="0.34"/>
  </svg>
`;

export function resolvePromoImageUrl(rawUrl, fallbackUrl = DEFAULT_HOME_PROMO_BANNER.slides[0].imageUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return fallbackUrl;
  if (LOCAL_ASSET_REGEX.test(trimmed)) return trimmed;
  if (DATA_IMAGE_REGEX.test(trimmed) && trimmed.length <= MAX_BANNER_IMAGE_RULE_CHARS) {
    return trimmed;
  }
  const external = safeUrl(trimmed);
  return external || fallbackUrl;
}

export function normalizeHomePromoBanner(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const rawSlides = Array.isArray(source.slides) ? source.slides : [];
  const slides = DEFAULT_HOME_PROMO_BANNER.slides.map((def, idx) => {
    const incoming = rawSlides[idx] && typeof rawSlides[idx] === "object" ? rawSlides[idx] : {};
    return {
      imageUrl: resolvePromoImageUrl(incoming.imageUrl, def.imageUrl),
      badge: String(incoming.badge || "").trim().slice(0, 120) || def.badge,
      title: String(incoming.title || "").trim().slice(0, 120) || def.title,
      subtitle: String(incoming.subtitle || "").trim().slice(0, 220) || def.subtitle
    };
  });

  return {
    enabled: source.enabled !== false,
    ctaText: String(source.ctaText || "").trim().slice(0, 80) || DEFAULT_HOME_PROMO_BANNER.ctaText,
    slides
  };
}

export function buildHomePromoBannerSignature(rawConfig) {
  const cfg = normalizeHomePromoBanner(rawConfig);
  return JSON.stringify([
    cfg.enabled ? 1 : 0,
    cfg.ctaText,
    ...cfg.slides.map((s) => `${s.badge}|${s.title}|${s.subtitle}|${s.imageUrl.length}:${s.imageUrl.slice(0, 48)}:${s.imageUrl.slice(-16)}`)
  ]);
}

// ----------------------------------------------------------------------------
// 1. COMPACT ANIMATED HOME DASHBOARD BANNER RENDERER
// ----------------------------------------------------------------------------
export function renderHomePromoBanner(rawConfig) {
  const cfg = normalizeHomePromoBanner(rawConfig);
  if (!cfg.enabled) return "";

  return `
    <section
      aria-label="International Year of the Woman Farmer 2026 — Guru Ji Vision Campaign"
      aria-roledescription="carousel"
      data-iywf-promo-banner="true"
      data-iywf-active-slide="0"
      class="iywf-promo-banner rounded-2xl"
    >
      ${FALLBACK_FIELD_SVG}

      <!-- Full-bleed Slide Background Photos (4s smooth crossfade) -->
      ${cfg.slides.map((slide, idx) => {
        const fallbackImg = DEFAULT_HOME_PROMO_BANNER.slides[idx]?.imageUrl || DEFAULT_HOME_PROMO_BANNER.slides[0].imageUrl;
        const isActive = idx === 0;
        return `
          <div
            data-iywf-slide-bg="${idx}"
            class="iywf-promo-slide ${isActive ? "is-active" : ""}"
            aria-hidden="true"
          >
            <img
              src="${escapeHtml(slide.imageUrl)}"
              alt="${escapeHtml(slide.title)}"
              loading="${idx === 0 ? "eager" : "lazy"}"
              decoding="async"
              data-fallback-src="${escapeHtml(fallbackImg)}"
              onerror="if(this.dataset.fbDone){this.style.display='none';return;}this.dataset.fbDone='1';this.src=this.dataset.fallbackSrc;"
            />
          </div>
        `;
      }).join("")}

      <!-- Forest-Green Dark Gradient Overlay for Crisp White & Gold Readability -->
      <div class="iywf-promo-scrim" aria-hidden="true"></div>

      <!-- Foreground Content Layer -->
      <div class="iywf-promo-inner">
        <div class="iywf-promo-copy-stack">
          ${cfg.slides.map((slide, idx) => {
            const isActive = idx === 0;
            return `
              <div
                data-iywf-slide-copy="${idx}"
                class="iywf-promo-copy ${isActive ? "is-active" : ""}"
                aria-hidden="${isActive ? "false" : "true"}"
              >
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[9px] sm:text-[10.5px] font-extrabold tracking-wider uppercase text-amber-200 max-w-full truncate">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0"></span>
                    <span class="truncate">${escapeHtml(slide.badge)}</span>
                  </span>
                </div>
                <h2 class="font-display text-base sm:text-xl md:text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm truncate">
                  ${escapeHtml(slide.title)}
                </h2>
                <p class="text-[11px] sm:text-xs md:text-[13px] font-semibold text-emerald-50/95 leading-snug line-clamp-2 max-w-2xl drop-shadow-sm">
                  ${escapeHtml(slide.subtitle)}
                </p>
              </div>
            `;
          }).join("")}
        </div>

        <!-- Bottom Controls: Manual Dot Indicators + Women Farmer Zone CTA -->
        <div class="iywf-promo-footer">
          <div class="iywf-dot-list" role="tablist" aria-label="Promotional banner slides">
            ${cfg.slides.map((slide, idx) => `
              <button
                type="button"
                role="tab"
                data-iywf-dot="${idx}"
                aria-label="Show slide ${idx + 1}: ${escapeHtml(slide.title)}"
                aria-selected="${idx === 0 ? "true" : "false"}"
                class="iywf-dot-btn ${idx === 0 ? "is-active" : ""}"
              >
                <span class="iywf-dot-pill"></span>
              </button>
            `).join("")}
          </div>

          <button
            type="button"
            data-nav="women-farmer"
            data-iywf-cta="true"
            class="iywf-promo-cta shrink-0"
          >
            <span>${escapeHtml(cfg.ctaText)}</span>
          </button>
        </div>
      </div>
    </section>
  `;
}

// ----------------------------------------------------------------------------
// 2. SMOOTH 4-SECOND AUTO-FADE + MANUAL DOT CONTROLLER
// ----------------------------------------------------------------------------
let activeBannerTimer = null;
let mountedBannerEl = null;

export function unmountHomePromoBannerController() {
  if (activeBannerTimer !== null) {
    clearInterval(activeBannerTimer);
    activeBannerTimer = null;
  }
  mountedBannerEl = null;
}

export function mountHomePromoBannerController(root) {
  const banner = root?.querySelector?.("[data-iywf-promo-banner='true']");
  if (!banner) {
    unmountHomePromoBannerController();
    return;
  }
  // Avoid resetting an already-running banner on unrelated in-place DOM patches
  if (mountedBannerEl === banner && banner.dataset.iywfBound === "true") {
    return;
  }

  unmountHomePromoBannerController();
  mountedBannerEl = banner;
  banner.dataset.iywfBound = "true";

  const bgSlides = Array.from(banner.querySelectorAll("[data-iywf-slide-bg]"));
  const copySlides = Array.from(banner.querySelectorAll("[data-iywf-slide-copy]"));
  const dots = Array.from(banner.querySelectorAll("[data-iywf-dot]"));
  const total = Math.max(bgSlides.length, copySlides.length);
  if (total <= 1) return;

  let currentIndex = Number(banner.dataset.iywfActiveSlide) || 0;
  if (currentIndex < 0 || currentIndex >= total) currentIndex = 0;

  const setActiveSlide = (nextIdx) => {
    currentIndex = ((nextIdx % total) + total) % total;
    banner.dataset.iywfActiveSlide = String(currentIndex);
    bgSlides.forEach((el, i) => el.classList.toggle("is-active", i === currentIndex));
    copySlides.forEach((el, i) => {
      const active = i === currentIndex;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", active ? "false" : "true");
    });
    dots.forEach((btn, i) => {
      const active = i === currentIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  };

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const startAutoCycle = () => {
    if (activeBannerTimer !== null) clearInterval(activeBannerTimer);
    if (prefersReducedMotion) return;
    activeBannerTimer = setInterval(() => {
      if (!banner.isConnected) {
        unmountHomePromoBannerController();
        return;
      }
      setActiveSlide(currentIndex + 1);
    }, 4000);
  };

  dots.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const idx = Number(btn.getAttribute("data-iywf-dot"));
      if (Number.isInteger(idx)) {
        setActiveSlide(idx);
        startAutoCycle();
      }
    });
  });

  setActiveSlide(currentIndex);
  startAutoCycle();
}

// ----------------------------------------------------------------------------
// 3. HTML5 CANVAS LOCAL IMAGE COMPRESSOR (< 200KB BASE64 FOR FIRESTORE)
// ----------------------------------------------------------------------------
export async function compressPromoImageFileToDataUrl(
  file,
  { maxBytes = MAX_BANNER_IMAGE_DATA_URL_BYTES, maxWidth = 960, maxHeight = 480 } = {}
) {
  if (!file) throw new Error("No image file selected.");
  const mime = String(file.type || "").toLowerCase();
  if (!mime.startsWith("image/") || mime === "image/svg+xml") {
    throw new Error("Please select a valid JPG, PNG, or WebP photo.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Image file is too large (max 15 MB before compression).");
  }

  const rawDataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read selected image file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Selected file could not be decoded as an image."));
    el.src = rawDataUrl;
  });

  let width = img.naturalWidth || img.width || maxWidth;
  let height = img.naturalHeight || img.height || maxHeight;
  const initialScale = Math.min(1, maxWidth / width, maxHeight / height);
  width = Math.max(120, Math.round(width * initialScale));
  height = Math.max(60, Math.round(height * initialScale));

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas image compression is unavailable in this browser.");

  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34];
  let bestDataUrl = "";

  for (let pass = 0; pass < 4; pass++) {
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = "#0D3B22";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const q of qualities) {
      const candidate = canvas.toDataURL("image/jpeg", q);
      bestDataUrl = candidate;
      if (candidate.length <= maxBytes) {
        return {
          dataUrl: candidate,
          byteSize: candidate.length,
          width,
          height
        };
      }
    }
    width = Math.max(240, Math.round(width * 0.78));
    height = Math.max(120, Math.round(height * 0.78));
  }

  if (!bestDataUrl || bestDataUrl.length > MAX_BANNER_IMAGE_RULE_CHARS) {
    throw new Error("Could not compress this photo under 200 KB. Please choose a smaller image.");
  }

  return {
    dataUrl: bestDataUrl,
    byteSize: bestDataUrl.length,
    width,
    height
  };
}

// ----------------------------------------------------------------------------
// 4. ADMIN PANEL MANAGEMENT CARD — "Home Promo Banner (IYWF 2026)"
// ----------------------------------------------------------------------------
export function renderAdminHomePromoBannerCard(rawConfig) {
  const cfg = normalizeHomePromoBanner(rawConfig);

  return `
    <div class="space-y-4">
      <form id="adminHomePromoBannerForm" class="gv-card p-5 sm:p-6 space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D9EAE0]">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">Home Promo Banner (IYWF 2026)</h3>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold text-amber-900 uppercase tracking-wide">
                app_settings / home_promo_banner
              </span>
            </div>
            <p class="text-xs text-[#496052] mt-1">
              Controls the compact animated 3-slide promotional banner displayed ONLY at the top of the Main Home Dashboard right above the Zone Selection Cards.
              Local photos are automatically compressed under 200 KB via HTML5 Canvas so they save directly to Firestore with zero paid Storage.
            </p>
          </div>
          <label class="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-xs font-extrabold text-[#14532D] cursor-pointer shrink-0">
            <input id="hpBannerEnabled" type="checkbox" ${cfg.enabled ? "checked" : ""} class="w-4 h-4 accent-[#15803D]" />
            <span>Banner Active (ON / OFF)</span>
          </label>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">CTA Button Text *</span>
            <input
              id="hpCtaText"
              type="text"
              required
              maxlength="80"
              value="${escapeHtml(cfg.ctaText)}"
              placeholder="Explore Women Farmer Zone →"
              class="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-sm"
            />
          </label>
          <div class="rounded-xl bg-[#F8FAF8] border border-[#D9EAE0] px-3.5 py-2.5 flex flex-col justify-center">
            <span class="text-[11px] font-extrabold text-[#14532D]">CTA Destination</span>
            <span class="text-xs text-[#496052]">Navigates directly to <strong>Women Farmer Zone</strong> (auto-fade every 4 seconds + manual dots)</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          ${cfg.slides.map((slide, idx) => {
            const isDataUrl = DATA_IMAGE_REGEX.test(slide.imageUrl);
            const urlDisplayVal = isDataUrl ? "" : slide.imageUrl;
            const statusText = isDataUrl
              ? `Saved compressed local photo (${Math.round(slide.imageUrl.length / 1024)} KB)`
              : (LOCAL_ASSET_REGEX.test(slide.imageUrl) ? "Using built-in default agricultural photo" : "Using custom HTTPS image URL");
            const fallbackImg = DEFAULT_HOME_PROMO_BANNER.slides[idx].imageUrl;
            return `
              <div class="rounded-2xl border border-[#CDE0D3] bg-[#FBFCFB] p-4 space-y-3 flex flex-col justify-between">
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[11px] font-extrabold">Slide ${idx + 1}</span>
                    <button
                      type="button"
                      data-hp-reset="${idx}"
                      class="text-[11px] font-bold text-[#15803D] hover:underline"
                    >
                      Reset Default Photo
                    </button>
                  </div>

                  <!-- Live Slide Preview -->
                  <div class="relative h-28 rounded-xl overflow-hidden bg-[#14532D] border border-amber-300/40">
                    <img
                      id="hpSlide${idx}Preview"
                      src="${escapeHtml(slide.imageUrl)}"
                      alt="Slide ${idx + 1} preview"
                      class="w-full h-full object-cover"
                      data-fallback-src="${escapeHtml(fallbackImg)}"
                      onerror="if(this.dataset.fbDone){return;}this.dataset.fbDone='1';this.src=this.dataset.fallbackSrc;"
                    />
                    <div class="absolute inset-0 bg-gradient-to-r from-[#052E16]/80 via-[#14532D]/45 to-transparent pointer-events-none"></div>
                    <span id="hpSlide${idx}Status" class="absolute bottom-1.5 left-2 right-2 text-[10px] font-bold text-amber-100 truncate drop-shadow">
                      ${escapeHtml(statusText)}
                    </span>
                  </div>

                  <label class="block">
                    <span class="text-[11px] font-bold text-[#14532D]">Badge / Eyebrow *</span>
                    <input
                      id="hpSlide${idx}Badge"
                      type="text"
                      required
                      maxlength="120"
                      value="${escapeHtml(slide.badge)}"
                      class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs"
                    />
                  </label>

                  <label class="block">
                    <span class="text-[11px] font-bold text-[#14532D]">Slide Title *</span>
                    <input
                      id="hpSlide${idx}Title"
                      type="text"
                      required
                      maxlength="120"
                      value="${escapeHtml(slide.title)}"
                      class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold"
                    />
                  </label>

                  <label class="block">
                    <span class="text-[11px] font-bold text-[#14532D]">Slide Subtitle *</span>
                    <textarea
                      id="hpSlide${idx}Subtitle"
                      rows="2"
                      required
                      maxlength="220"
                      class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs"
                    >${escapeHtml(slide.subtitle)}</textarea>
                  </label>

                  <label class="block">
                    <span class="text-[11px] font-bold text-[#14532D]">Paste Image URL (HTTPS / Unsplash / Pexels)</span>
                    <input
                      id="hpSlide${idx}Url"
                      data-hp-url="${idx}"
                      type="text"
                      maxlength="500"
                      placeholder="https://images.unsplash.com/... or leave blank if uploading file"
                      value="${escapeHtml(urlDisplayVal)}"
                      class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs"
                    />
                  </label>

                  <input id="hpSlide${idx}DataUrl" type="hidden" value="${isDataUrl ? escapeHtml(slide.imageUrl) : ""}" />

                  <label class="block">
                    <span class="text-[11px] font-bold text-[#14532D]">Or Upload Local Photo (Auto-compressed &lt; 200 KB)</span>
                    <input
                      id="hpSlide${idx}File"
                      data-hp-file="${idx}"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      class="mt-1 block w-full text-xs text-[#496052] file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-[#DCFCE7] file:text-[#14532D] hover:file:bg-[#BBF7D0] cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D9EAE0]">
          <p class="text-[11px] text-[#496052]">
            Changes sync immediately to Firestore <code class="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#14532D] font-bold">app_settings/home_promo_banner</code> and update all visitors live.
          </p>
          <button
            type="submit"
            id="hpSaveBannerBtn"
            class="px-6 py-3 rounded-xl bg-gradient-to-r from-[#14532D] to-[#15803D] hover:opacity-95 text-white text-sm font-extrabold shadow-sm transition-opacity"
          >
            Save Banner Settings
          </button>
        </div>
      </form>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 5. ADMIN EVENT CONTROLLER (Local File Compression, Live Preview & Firestore Save)
// ----------------------------------------------------------------------------
let adminBannerEventsBound = false;

export function bindHomePromoBannerAdminEvents({
  state,
  firebaseService,
  renderActiveView,
  showToast,
  withBusySubmit
}) {
  if (adminBannerEventsBound || typeof document === "undefined") return;
  adminBannerEventsBound = true;

  // Live preview when pasting an Image URL
  document.addEventListener("input", (e) => {
    const urlInput = e.target.closest?.("[data-hp-url]");
    if (!urlInput) return;
    const idx = Number(urlInput.getAttribute("data-hp-url"));
    if (!Number.isInteger(idx) || idx < 0 || idx > 2) return;

    const val = String(urlInput.value || "").trim();
    const dataInput = document.getElementById(`hpSlide${idx}DataUrl`);
    const preview = document.getElementById(`hpSlide${idx}Preview`);
    const status = document.getElementById(`hpSlide${idx}Status`);
    const fallbackImg = DEFAULT_HOME_PROMO_BANNER.slides[idx].imageUrl;

    if (dataInput) dataInput.value = "";
    const resolved = resolvePromoImageUrl(val, fallbackImg);
    if (preview) {
      delete preview.dataset.fbDone;
      preview.src = resolved;
    }
    if (status) {
      status.textContent = val
        ? (resolved === fallbackImg && val !== fallbackImg
          ? "Invalid URL — will fall back to default photo"
          : "Custom image URL preview ready — click Save Banner Settings")
        : "Using built-in default agricultural photo";
    }
  });

  // Local image file picker -> HTML5 Canvas compression (< 200KB base64)
  document.addEventListener("change", async (e) => {
    const fileInput = e.target.closest?.("[data-hp-file]");
    if (!fileInput) return;
    const idx = Number(fileInput.getAttribute("data-hp-file"));
    if (!Number.isInteger(idx) || idx < 0 || idx > 2) return;
    const file = fileInput.files?.[0];
    if (!file) return;

    const status = document.getElementById(`hpSlide${idx}Status`);
    const preview = document.getElementById(`hpSlide${idx}Preview`);
    const dataInput = document.getElementById(`hpSlide${idx}DataUrl`);
    const urlInput = document.getElementById(`hpSlide${idx}Url`);

    if (status) status.textContent = "Compressing photo under 200 KB...";
    try {
      const { dataUrl, byteSize, width, height } = await compressPromoImageFileToDataUrl(file);
      if (dataInput) dataInput.value = dataUrl;
      if (urlInput) urlInput.value = "";
      if (preview) {
        delete preview.dataset.fbDone;
        preview.src = dataUrl;
      }
      const kb = Math.max(1, Math.round(byteSize / 1024));
      if (status) {
        status.textContent = `Compressed local photo (${kb} KB, ${width}×${height}) — click Save Banner Settings`;
      }
      showToast(`Slide ${idx + 1} photo compressed to ${kb} KB — click Save Banner Settings to publish.`);
    } catch (err) {
      if (status) status.textContent = err?.message || "Image compression failed.";
      showToast(err?.message || "Could not compress selected image.", true);
      fileInput.value = "";
    }
  });

  // Reset slide photo back to built-in default
  document.addEventListener("click", (e) => {
    const resetBtn = e.target.closest?.("[data-hp-reset]");
    if (!resetBtn) return;
    const idx = Number(resetBtn.getAttribute("data-hp-reset"));
    if (!Number.isInteger(idx) || idx < 0 || idx > 2) return;

    const defImg = DEFAULT_HOME_PROMO_BANNER.slides[idx].imageUrl;
    const dataInput = document.getElementById(`hpSlide${idx}DataUrl`);
    const urlInput = document.getElementById(`hpSlide${idx}Url`);
    const fileInput = document.getElementById(`hpSlide${idx}File`);
    const preview = document.getElementById(`hpSlide${idx}Preview`);
    const status = document.getElementById(`hpSlide${idx}Status`);

    if (dataInput) dataInput.value = "";
    if (urlInput) urlInput.value = defImg;
    if (fileInput) fileInput.value = "";
    if (preview) {
      delete preview.dataset.fbDone;
      preview.src = defImg;
    }
    if (status) status.textContent = "Reset to built-in default photo — click Save Banner Settings";
  });

  // Save Banner Settings directly to Firestore app_settings/home_promo_banner
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form || form.id !== "adminHomePromoBannerForm") return;
    e.preventDefault();

    if (!state.user || !state.isAdmin) {
      showToast("Authorized Admin sign-in is required to update the Home Promo Banner.", true);
      return;
    }

    try {
      await withBusySubmit(form, async () => {
        const enabled = document.getElementById("hpBannerEnabled")?.checked !== false;
        const ctaText = String(document.getElementById("hpCtaText")?.value || "").trim()
          || DEFAULT_HOME_PROMO_BANNER.ctaText;

        const slides = [0, 1, 2].map((idx) => {
          const def = DEFAULT_HOME_PROMO_BANNER.slides[idx];
          const dataVal = String(document.getElementById(`hpSlide${idx}DataUrl`)?.value || "").trim();
          const urlVal = String(document.getElementById(`hpSlide${idx}Url`)?.value || "").trim();
          const rawImg = dataVal || urlVal || def.imageUrl;
          return {
            imageUrl: resolvePromoImageUrl(rawImg, def.imageUrl),
            badge: String(document.getElementById(`hpSlide${idx}Badge`)?.value || "").trim() || def.badge,
            title: String(document.getElementById(`hpSlide${idx}Title`)?.value || "").trim() || def.title,
            subtitle: String(document.getElementById(`hpSlide${idx}Subtitle`)?.value || "").trim() || def.subtitle
          };
        });

        const normalized = normalizeHomePromoBanner({ enabled, ctaText, slides });
        await firebaseService.saveHomePromoBanner(normalized);
        state.homePromoBanner = normalized;
        renderActiveView();
        showToast("Home Promo Banner saved live to app_settings/home_promo_banner!");
      });
    } catch (err) {
      console.error("Failed to save Home Promo Banner:", err);
      showToast(err?.message || "Failed to save Home Promo Banner settings.", true);
    }
  });
}

