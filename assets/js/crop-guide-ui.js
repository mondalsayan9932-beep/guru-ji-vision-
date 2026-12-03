// ============================================================================
// GURU JI VISION — BILINGUAL (EN / BN) CROP PRODUCTION, DISEASE & PEST GUIDE UI
// ============================================================================
// Renders inside Farmer Zone -> Crop Information, Disease & Pest Management:
// 1. Clean Bilingual Crop Directory (List View) with season filters & EN/BN switch
// 2. Clean Mobile-Friendly Tabbed Crop Detail View with 8 organized subsections:
//    - Crop Overview
//    - Production Practices (Land Prep, Seed, Sowing, Spacing, Weeds, Intercultural, Stages)
//    - Irrigation Management
//    - Nutrient Management
//    - Pest Management (IPM + Pesticide Safety Precautions)
//    - Disease Management (Fungal / Bacterial / Viral + Safety Precautions)
//    - Resistant Varieties (Disease Resistant vs Pest Resistant vs Tolerant)
//    - Harvest & Post-Harvest (Maturity, Storage, Yield & Precautions)
// ============================================================================

import { escapeHtml, safeUrl } from "./calculators.js";
import {
  CROP_GUIDE_TABS,
  PESTICIDE_SAFETY_PRECAUTIONS,
  getAllCropGuides,
  getCropGuideById
} from "./crop-guide-data.js";

function pickText(field, isBn) {
  if (!field) return "";
  if (typeof field === "string") return field;
  return isBn ? (field.bn || field.en || "") : (field.en || field.bn || "");
}

function renderLangTogglePill(isBn) {
  return `
    <div class="inline-flex items-center gap-1 bg-[#EDF4EE] p-1 rounded-xl border border-[#CDE0D3] shrink-0" role="group" aria-label="Crop Guide Language">
      <button
        type="button"
        data-set-crop-lang="en"
        aria-pressed="${!isBn ? "true" : "false"}"
        class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
          !isBn ? "bg-[#14532D] text-white shadow-xs" : "text-[#14532D] hover:bg-white/70"
        }"
      >English</button>
      <button
        type="button"
        data-set-crop-lang="bn"
        aria-pressed="${isBn ? "true" : "false"}"
        class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
          isBn ? "bg-[#14532D] text-white shadow-xs" : "text-[#14532D] hover:bg-white/70"
        }"
      >বাংলা</button>
    </div>
  `;
}

function renderSafetyPrecautionsBox(isBn) {
  return `
    <aside data-crop-safety-box="1" class="rounded-2xl border border-amber-300 bg-amber-50/90 p-4 space-y-2">
      <div class="flex items-center gap-2 text-amber-950 font-extrabold text-xs sm:text-sm">
        <span aria-hidden="true">⚠️</span>
        <h4>${escapeHtml(pickText(PESTICIDE_SAFETY_PRECAUTIONS.title, isBn))}</h4>
      </div>
      <ul class="space-y-1.5 text-xs text-amber-950/95 leading-relaxed list-disc pl-4">
        ${PESTICIDE_SAFETY_PRECAUTIONS.points.map((pt) => `
          <li>${escapeHtml(pickText(pt, isBn))}</li>
        `).join("")}
      </ul>
    </aside>
  `;
}

function renderInfoCard(title, body, badgeText = "", badgeTone = "emerald") {
  const toneClass = badgeTone === "amber"
    ? "bg-amber-100 text-amber-950 border-amber-200"
    : badgeTone === "sky"
      ? "bg-sky-100 text-sky-950 border-sky-200"
      : "bg-[#ECFDF5] text-[#14532D] border-[#BBF7D0]";
  return `
    <article class="rounded-2xl border border-[#D9EAE0] bg-white p-4 space-y-2 shadow-2xs">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h4 class="text-sm font-extrabold text-[#14532D]">${escapeHtml(title)}</h4>
        ${badgeText ? `<span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${toneClass}">${escapeHtml(badgeText)}</span>` : ""}
      </div>
      <p class="text-xs sm:text-sm text-[#1E293B] leading-relaxed">${escapeHtml(body)}</p>
    </article>
  `;
}

function renderOverviewTab(crop, detail, isBn) {
  const ov = detail.overview;
  return `
    <div data-crop-panel="overview" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${renderInfoCard(
          isBn ? "১. ফসলের পরিচিতি ও গুরুত্ব" : "1. Introduction & Importance",
          pickText(ov.introduction, isBn),
          isBn ? "ICAR / KVK নির্দেশিকা" : "Verified Reference"
        )}
        ${renderInfoCard(
          isBn ? "২. উপযুক্ত জলবায়ু ও মাটি" : "2. Suitable Climate & Soil Requirements",
          pickText(ov.climateAndSoil, isBn),
          pickText(detail.soilPhLabel, isBn).split("(")[0].trim(),
          "sky"
        )}
      </div>

      ${renderInfoCard(
        isBn ? "৩. অনুমোদিত জাত ও হাইব্রিড" : "3. Recommended Varieties & Hybrids",
        pickText(ov.recommendedVarieties, isBn),
        `${(detail.varieties || []).length} ${isBn ? "প্রতিরোধী/সহনশীল জাত দেখুন" : "Resistant/Tolerant Entries"}`
      )}

      <div class="rounded-2xl border border-[#CDE0D3] bg-[#F4FBF6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#15803D]">
            ${isBn ? "প্রতিরোধী ও সহনশীল জাতের তালিকা" : "Disease & Pest Resistant Varieties"}
          </div>
          <p class="text-xs text-[#334155]">
            ${isBn
              ? "রোগ প্রতিরোধী, পোকা প্রতিরোধী এবং বন্যা/খরা/তাপ সহনশীল যাচাইকৃত জাত আলাদাভাবে দেখুন।"
              : "Explore verified varieties with clear separation between Disease Resistance, Pest Resistance, and Abiotic/General Tolerance."}
          </p>
        </div>
        <button
          type="button"
          data-crop-guide-tab="varieties"
          class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold shrink-0"
        >
          ${isBn ? "প্রতিরোধী জাত দেখুন →" : "View Resistant Varieties →"}
        </button>
      </div>

      <div class="rounded-2xl border border-emerald-200 bg-white p-3.5 space-y-1.5 text-xs text-[#475569]">
        <div>
          <strong class="text-[#14532D]">${isBn ? "তথ্যের উৎস:" : "Reference Authority:"}</strong>
          ${escapeHtml(pickText(detail.sourceAuthority, isBn))}
        </div>
        <div class="text-amber-900 font-semibold">
          ${escapeHtml(pickText(ov.verificationNote, isBn))}
        </div>
      </div>
    </div>
  `;
}

function renderProductionTab(crop, detail, isBn) {
  const pr = detail.production;
  return `
    <div data-crop-panel="production" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${renderInfoCard(
          isBn ? "৫. জমি তৈরি (Land Preparation)" : "5. Land Preparation",
          pickText(pr.landPreparation, isBn)
        )}
        ${renderInfoCard(
          isBn ? "৬. বীজের হার ও বীজ শোধন" : "6. Seed Rate & Seed Treatment",
          pickText(pr.seedRateAndTreatment, isBn)
        )}
        ${renderInfoCard(
          isBn ? "৭. বপন বা রোপণের উপযুক্ত সময়" : "7. Sowing or Transplanting Time",
          pickText(pr.sowingTime, isBn),
          pickText(detail.seasonLabel, isBn).split("(")[0].trim(),
          "sky"
        )}
        ${renderInfoCard(
          isBn ? "৮. দূরত্ব ও রোপণ পদ্ধতি" : "8. Spacing & Planting Method",
          pickText(pr.spacingAndPlanting, isBn),
          `${crop.spacingCm.row} × ${crop.spacingCm.plant} cm`
        )}
        ${renderInfoCard(
          isBn ? "১১. আগাছা ব্যবস্থাপনা" : "11. Weed Management",
          pickText(pr.weedManagement, isBn)
        )}
        ${renderInfoCard(
          isBn ? "১২. অন্তর্বর্তীকালীন পরিচর্যা" : "12. Intercultural Operations",
          pickText(pr.interculturalOperations, isBn)
        )}
      </div>

      <!-- 13. Growth Stages & Stage-wise Management -->
      <section class="rounded-2xl border border-[#D9EAE0] bg-white p-4 sm:p-5 space-y-3">
        <div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${isBn ? "১৩. ফসলের বৃদ্ধি পর্যায় ও পর্যায়ভিত্তিক পরিচর্যা" : "13. Growth Stages & Stage-Wise Crop Management"}
          </h4>
          <p class="text-xs text-[#475569]">
            ${isBn ? "চারা থেকে পরিপক্বতা পর্যন্ত প্রতিটি ধাপের মূল করণীয়।" : "Key agronomic actions from establishment through maturity."}
          </p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${(pr.growthStages || []).map((item, idx) => `
            <div class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-full bg-[#14532D] text-white text-[11px] font-extrabold inline-flex items-center justify-center shrink-0">${idx + 1}</span>
                <h5 class="text-xs sm:text-sm font-extrabold text-[#14532D]">${escapeHtml(pickText(item.stage, isBn))}</h5>
              </div>
              <p class="text-xs text-[#334155] leading-relaxed pl-8">${escapeHtml(pickText(item.care, isBn))}</p>
            </div>
          `).join("")}
        </div>
      </section>
    </div>
  `;
}

function renderIrrigationTab(crop, detail, isBn) {
  const ir = detail.irrigation;
  return `
    <div data-crop-panel="irrigation" class="space-y-4">
      ${renderInfoCard(
        isBn ? "১০. সেচ ও জল ব্যবস্থাপনা (সারসংক্ষেপ)" : "10. Irrigation & Water Management Overview",
        pickText(ir.summary, isBn),
        isBn ? "জল সাশ্রয়ী পদ্ধতি" : "Water Management",
        "sky"
      )}

      <section class="rounded-2xl border border-[#D9EAE0] bg-white p-4 sm:p-5 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
          ${isBn ? "সেচের সংবেদনশীল পর্যায়সমূহ (Critical Irrigation Stages)" : "Critical Growth Stages for Irrigation"}
        </h4>
        <div class="space-y-2.5">
          ${(ir.criticalStages || []).map((st) => `
            <div class="rounded-xl border border-sky-200/80 bg-sky-50/50 p-3.5 space-y-1">
              <div class="text-xs sm:text-sm font-extrabold text-[#0C4A6E]">${escapeHtml(pickText(st.stage, isBn))}</div>
              <p class="text-xs sm:text-sm text-[#1E293B] leading-relaxed">${escapeHtml(pickText(st.requirement, isBn))}</p>
            </div>
          `).join("")}
        </div>
      </section>

      ${renderInfoCard(
        isBn ? "জল নিকাশি ও বিশেষ সতর্কতা" : "Drainage & Field Water Precautions",
        pickText(ir.drainageAndTips, isBn),
        isBn ? "নিকাশি পরামর্শ" : "Drainage Advice",
        "amber"
      )}
    </div>
  `;
}

function renderNutrientTab(crop, detail, isBn) {
  const nu = detail.nutrients;
  return `
    <div data-crop-panel="nutrients" class="space-y-4">
      <div class="rounded-2xl border border-[#BBF7D0] bg-[#ECFDF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#15803D]">
            ${isBn ? "সাধারণ রেফারেন্স NPK অনুপাত (হেক্টর প্রতি)" : "Reference NPK Dose (Per Hectare)"}
          </div>
          <div class="text-lg sm:text-xl font-extrabold text-[#14532D]">
            N ${crop.npkPerHa.n} : P₂O₅ ${crop.npkPerHa.p} : K₂O ${crop.npkPerHa.k} kg/ha
          </div>
          <p class="text-xs text-[#334155]">${escapeHtml(pickText(nu.generalRecommendation, isBn))}</p>
        </div>
        <button
          type="button"
          data-load-crop-tool="${escapeHtml(crop.id)}"
          class="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold shrink-0"
        >
          ${isBn ? "বিঘা/একর অনুযায়ী সার হিসাব করুন →" : "Calculate for Acre / Bigha →"}
        </button>
      </div>

      ${renderInfoCard(
        isBn ? "জৈব সার ও মাটির স্বাস্থ্য" : "Organic Manure & Soil Health",
        pickText(nu.organicManure, isBn)
      )}

      <section class="rounded-2xl border border-[#D9EAE0] bg-white p-4 sm:p-5 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
          ${isBn ? "৯. সার প্রয়োগের ধাপভিত্তিক সময়সূচি (Split Schedule)" : "9. Nutrient Split Application Schedule"}
        </h4>
        <div class="space-y-2.5">
          ${(nu.splitSchedule || []).map((row, idx) => `
            <div class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-full bg-emerald-700 text-white text-[11px] font-extrabold inline-flex items-center justify-center shrink-0">${idx + 1}</span>
                <span class="text-xs sm:text-sm font-extrabold text-[#14532D]">${escapeHtml(pickText(row.timing, isBn))}</span>
              </div>
              <div class="text-xs sm:text-sm font-semibold text-[#1E293B] sm:text-right pl-8 sm:pl-0">
                ${escapeHtml(pickText(row.dose, isBn))}
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      ${renderInfoCard(
        isBn ? "গৌণ ও অণুখাদ্য (Micronutrients)" : "Secondary & Micronutrient Management",
        pickText(nu.micronutrients, isBn),
        isBn ? "মাটি পরীক্ষা ভিত্তিক" : "Soil-Test Guided",
        "amber"
      )}
    </div>
  `;
}

function renderPestsTab(crop, detail, isBn) {
  const pests = detail.pests || [];
  return `
    <div data-crop-panel="pests" class="space-y-4">
      <div class="rounded-2xl border border-[#CDE0D3] bg-[#F4FBF6] p-3.5 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
        <strong class="text-[#14532D]">${isBn ? "সমন্বিত পোকামাকড় দমন (IPM) নীতি:" : "Integrated Pest Management (IPM) Approach:"}</strong>
        ${isBn
          ? "প্রথমে চাষাবাদগত ও যান্ত্রিক দমন, এরপর জৈবিক ও বন্ধু পোকা সংরক্ষণ এবং শুধুমাত্র অর্থনৈতিক ক্ষতির সীমা (ETL) অতিক্রম করলে প্রয়োজনভিত্তিক নিরাপদ রাসায়নিক ব্যবস্থা নিন।"
          : "Prioritize cultural & mechanical practices first, conserve biological predators second, monitor regularly against ETL, and use need-based CIBRC-approved chemicals only as a last resort."}
      </div>

      <div class="space-y-3">
        ${pests.map((pest, idx) => `
          <details ${idx === 0 ? "open" : ""} class="group rounded-2xl border border-[#D9EAE0] bg-white shadow-2xs overflow-hidden">
            <summary class="cursor-pointer list-none px-4 sm:px-5 py-3.5 bg-[#F8FBF9] hover:bg-[#ECFDF5] flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 text-[10px] font-extrabold uppercase">
                    ${isBn ? `পোকা #${idx + 1}` : `Major Pest #${idx + 1}`}
                  </span>
                  <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
                    ${escapeHtml(pickText(pest.name, isBn))}
                  </h4>
                </div>
                <p class="text-[11px] italic text-[#475569] mt-0.5">${escapeHtml(pest.scientificName)}</p>
              </div>
              <span class="text-xs font-extrabold text-[#14532D] shrink-0 group-open:rotate-180 transition-transform" aria-hidden="true">▼</span>
            </summary>

            <div class="p-4 sm:p-5 space-y-3 border-t border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] leading-relaxed">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1">
                  <div class="text-[11px] font-extrabold uppercase tracking-wide text-[#14532D]">
                    ${isBn ? "শনাক্তকরণ ও ক্ষতির লক্ষণ" : "Identification & Damage Symptoms"}
                  </div>
                  <p>${escapeHtml(pickText(pest.symptoms, isBn))}</p>
                </div>
                <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1">
                  <div class="text-[11px] font-extrabold uppercase tracking-wide text-[#14532D]">
                    ${isBn ? "জীবনচক্র ও প্রাদুর্ভাবের সময়" : "Life Cycle & Peak Incidence"}
                  </div>
                  <p>${escapeHtml(pickText(pest.lifeCycle, isBn))}</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div class="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3 space-y-1">
                  <div class="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900">
                    ${isBn ? "চাষাবাদগত ও যান্ত্রিক দমন" : "Cultural & Mechanical Control"}
                  </div>
                  <p>${escapeHtml(pickText(pest.culturalMechanical, isBn))}</p>
                </div>
                <div class="rounded-xl bg-teal-50/60 border border-teal-200 p-3 space-y-1">
                  <div class="text-[11px] font-extrabold uppercase tracking-wide text-teal-900">
                    ${isBn ? "জৈবিক দমন ও বন্ধু পোকা" : "Biological Control"}
                  </div>
                  <p>${escapeHtml(pickText(pest.biological, isBn))}</p>
                </div>
              </div>

              <div class="rounded-xl bg-sky-50/70 border border-sky-200 p-3 space-y-1">
                <div class="text-[11px] font-extrabold uppercase tracking-wide text-sky-900">
                  ${isBn ? "প্রতিরোধমূলক নজরদারি ও ETL সীমা" : "Preventive Monitoring & ETL"}
                </div>
                <p>${escapeHtml(pickText(pest.monitoring, isBn))}</p>
              </div>

              <div class="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-1">
                <div class="text-[11px] font-extrabold uppercase tracking-wide text-amber-950">
                  ${isBn ? "প্রয়োজনভিত্তিক রাসায়নিক দমন (সতর্কতাসহ)" : "Need-Based Chemical Control (With Precautions)"}
                </div>
                <p>${escapeHtml(pickText(pest.chemical, isBn))}</p>
              </div>
            </div>
          </details>
        `).join("")}
      </div>

      ${renderSafetyPrecautionsBox(isBn)}
    </div>
  `;
}

function renderDiseasesTab(crop, detail, isBn) {
  const diseases = detail.diseases || [];
  const typeMeta = {
    FUNGAL: {
      en: "Fungal Disease",
      bn: "ছত্রাকজনিত রোগ",
      cls: "bg-amber-100 text-amber-950 border-amber-200"
    },
    BACTERIAL: {
      en: "Bacterial Disease",
      bn: "ব্যাকটেরিয়াজনিত রোগ",
      cls: "bg-sky-100 text-sky-950 border-sky-200"
    },
    VIRAL: {
      en: "Viral Disease",
      bn: "ভাইরাসজনিত রোগ",
      cls: "bg-purple-100 text-purple-950 border-purple-200"
    }
  };

  return `
    <div data-crop-panel="diseases" class="space-y-4">
      <div class="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
        <span class="px-2.5 py-1 rounded-full border ${typeMeta.FUNGAL.cls}">
          ${isBn ? typeMeta.FUNGAL.bn : typeMeta.FUNGAL.en} (${diseases.filter((d) => d.type === "FUNGAL").length})
        </span>
        <span class="px-2.5 py-1 rounded-full border ${typeMeta.BACTERIAL.cls}">
          ${isBn ? typeMeta.BACTERIAL.bn : typeMeta.BACTERIAL.en} (${diseases.filter((d) => d.type === "BACTERIAL").length})
        </span>
        <span class="px-2.5 py-1 rounded-full border ${typeMeta.VIRAL.cls}">
          ${isBn ? typeMeta.VIRAL.bn : typeMeta.VIRAL.en} (${diseases.filter((d) => d.type === "VIRAL").length})
        </span>
      </div>

      <div class="space-y-3">
        ${diseases.map((dis, idx) => {
          const meta = typeMeta[dis.type] || typeMeta.FUNGAL;
          return `
            <details ${idx === 0 ? "open" : ""} class="group rounded-2xl border border-[#D9EAE0] bg-white shadow-2xs overflow-hidden">
              <summary class="cursor-pointer list-none px-4 sm:px-5 py-3.5 bg-[#F8FBF9] hover:bg-[#ECFDF5] flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${meta.cls}">
                      ${escapeHtml(isBn ? meta.bn : meta.en)}
                    </span>
                    <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
                      ${escapeHtml(pickText(dis.name, isBn))}
                    </h4>
                  </div>
                  <p class="text-[11px] italic text-[#475569] mt-0.5">${escapeHtml(dis.pathogen)}</p>
                </div>
                <span class="text-xs font-extrabold text-[#14532D] shrink-0 group-open:rotate-180 transition-transform" aria-hidden="true">▼</span>
              </summary>

              <div class="p-4 sm:p-5 space-y-3 border-t border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1">
                    <div class="text-[11px] font-extrabold uppercase tracking-wide text-[#14532D]">
                      ${isBn ? "রোগের লক্ষণ ও শনাক্তকরণ" : "Disease Symptoms & Identification"}
                    </div>
                    <p>${escapeHtml(pickText(dis.symptoms, isBn))}</p>
                  </div>
                  <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1">
                    <div class="text-[11px] font-extrabold uppercase tracking-wide text-[#14532D]">
                      ${isBn ? "রোগ বিস্তারের অনুকূল পরিবেশ" : "Favourable Conditions"}
                    </div>
                    <p>${escapeHtml(pickText(dis.favourableConditions, isBn))}</p>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div class="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3 space-y-1">
                    <div class="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900">
                      ${isBn ? "চাষাবাদগত ও জৈবিক ব্যবস্থাপনা" : "Cultural & Biological Management"}
                    </div>
                    <p>${escapeHtml(pickText(dis.culturalBiological, isBn))}</p>
                  </div>
                  <div class="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3 space-y-1">
                    <div class="text-[11px] font-extrabold uppercase tracking-wide text-indigo-900">
                      ${isBn ? "যাচাইকৃত প্রতিরোধী / সহনশীল জাত" : "Verified Resistant / Tolerant Varieties"}
                    </div>
                    <p>${escapeHtml(pickText(dis.resistantVarieties, isBn))}</p>
                  </div>
                </div>

                <div class="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-1">
                  <div class="text-[11px] font-extrabold uppercase tracking-wide text-amber-950">
                    ${isBn ? "প্রয়োজনভিত্তিক রাসায়নিক ব্যবস্থাপনা ও সতর্কতা" : "Need-Based Chemical Management & Precautions"}
                  </div>
                  <p>${escapeHtml(pickText(dis.chemical, isBn))}</p>
                </div>
              </div>
            </details>
          `;
        }).join("")}
      </div>

      ${renderSafetyPrecautionsBox(isBn)}
    </div>
  `;
}

function renderVarietiesTab(crop, detail, isBn) {
  const varieties = detail.varieties || [];
  const badgeMap = {
    DISEASE_RESISTANT: {
      en: "Disease Resistant",
      bn: "রোগ প্রতিরোধী",
      cls: "bg-emerald-100 text-emerald-950 border-emerald-300"
    },
    PEST_RESISTANT: {
      en: "Pest Resistant / Tolerant",
      bn: "পোকা প্রতিরোধী / সহনশীল",
      cls: "bg-rose-100 text-rose-950 border-rose-300"
    },
    TOLERANT: {
      en: "Stress / General Tolerant",
      bn: "সহনশীল (খরা / বন্যা / তাপ / সাধারণ)",
      cls: "bg-sky-100 text-sky-950 border-sky-300"
    }
  };

  return `
    <div data-crop-panel="varieties" class="space-y-4">
      <div class="rounded-2xl border border-[#CDE0D3] bg-[#F4FBF6] p-3.5 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
        <strong class="text-[#14532D]">${isBn ? "গুরুত্বপূর্ণ পার্থক্য:" : "Clear Classification:"}</strong>
        ${isBn
          ? "নিচে যাচাইকৃত ICAR / SAU জাতগুলির মধ্যে রোগ প্রতিরোধী (Disease Resistant), পোকা প্রতিরোধী (Pest Resistant) এবং প্রাকৃতিক চাপ সহনশীল (Tolerant) বৈশিষ্ট্য আলাদাভাবে চিহ্নিত করা হয়েছে।"
          : "Verified ICAR / SAU cultivars below clearly distinguish Disease Resistance from Pest Resistance and general abiotic/stress tolerance."}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${varieties.map((v) => {
          const meta = badgeMap[v.resistanceType] || badgeMap.TOLERANT;
          return `
            <article class="rounded-2xl border border-[#D9EAE0] bg-white p-4 space-y-2.5 shadow-2xs flex flex-col justify-between">
              <div class="space-y-2">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 class="text-base font-extrabold text-[#14532D]">${escapeHtml(v.name)}</h4>
                    <div class="text-[11px] font-bold text-[#475569]">
                      ${isBn ? "ফসল:" : "Crop:"} ${escapeHtml(pickText(v.crop, isBn))}
                    </div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold shrink-0 ${meta.cls}">
                    ${escapeHtml(isBn ? meta.bn : meta.en)}
                  </span>
                </div>

                <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-xs">
                  <div class="font-extrabold text-[#14532D]">
                    ${isBn ? "প্রতিরোধী / সহনশীল বৈশিষ্ট্য:" : "Resistant / Tolerant Target:"}
                  </div>
                  <p class="text-[#1E293B] mt-0.5 leading-relaxed">${escapeHtml(pickText(v.target, isBn))}</p>
                </div>

                <p class="text-xs text-[#334155] leading-relaxed">
                  <strong class="text-[#14532D]">${isBn ? "মূল বৈশিষ্ট্য:" : "Characteristics:"}</strong>
                  ${escapeHtml(pickText(v.characteristics, isBn))}
                </p>
              </div>

              <div class="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#475569]">
                <strong class="text-[#14532D]">${isBn ? "উপযুক্ত অঞ্চল / পরিবেশ:" : "Suitable Region / Conditions:"}</strong>
                ${escapeHtml(pickText(v.region, isBn))}
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderHarvestTab(crop, detail, isBn) {
  const hv = detail.harvest;
  return `
    <div data-crop-panel="harvest" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${renderInfoCard(
          isBn ? "১৪. ফসল কাটার সঠিক লক্ষণ (Maturity Signs)" : "14. Maturity Indicators & Harvesting",
          pickText(hv.maturitySigns, isBn)
        )}
        ${renderInfoCard(
          isBn ? "সংগ্রহোত্তর পরিচর্যা ও সংরক্ষণ (Post-Harvest)" : "Post-Harvest Handling & Storage",
          pickText(hv.postHarvest, isBn),
          isBn ? "গুণমান সংরক্ষণ" : "Quality Preservation",
          "sky"
        )}
      </div>

      ${renderInfoCard(
        isBn ? "১৫. সম্ভাব্য ফলন (Expected Yield)" : "15. Expected Yield Range",
        pickText(hv.expectedYield, isBn),
        isBn ? "সুষম চাষাবাদে" : "Under Good Management"
      )}

      ${renderInfoCard(
        isBn ? "গুরুত্বপূর্ণ সতর্কতা ও করণীয়" : "Important Precautions",
        pickText(hv.precautions, isBn),
        isBn ? "সতর্কতা" : "Precautions",
        "amber"
      )}
    </div>
  `;
}

function renderCropDetailView(crop, activeTab, isBn) {
  const detail = crop.detail;
  const validTabKeys = new Set(CROP_GUIDE_TABS.map((t) => t.key));
  const currentTab = validTabKeys.has(activeTab) ? activeTab : "overview";
  const currentIndex = CROP_GUIDE_TABS.findIndex((t) => t.key === currentTab);
  const prevTab = currentIndex > 0 ? CROP_GUIDE_TABS[currentIndex - 1] : null;
  const nextTab = currentIndex < CROP_GUIDE_TABS.length - 1 ? CROP_GUIDE_TABS[currentIndex + 1] : null;

  let activeContent = "";
  if (currentTab === "overview") activeContent = renderOverviewTab(crop, detail, isBn);
  else if (currentTab === "production") activeContent = renderProductionTab(crop, detail, isBn);
  else if (currentTab === "irrigation") activeContent = renderIrrigationTab(crop, detail, isBn);
  else if (currentTab === "nutrients") activeContent = renderNutrientTab(crop, detail, isBn);
  else if (currentTab === "pests") activeContent = renderPestsTab(crop, detail, isBn);
  else if (currentTab === "diseases") activeContent = renderDiseasesTab(crop, detail, isBn);
  else if (currentTab === "varieties") activeContent = renderVarietiesTab(crop, detail, isBn);
  else if (currentTab === "harvest") activeContent = renderHarvestTab(crop, detail, isBn);

  return `
    <section data-crop-detail-view="${escapeHtml(crop.id)}" data-crop-active-tab="${escapeHtml(currentTab)}" data-crop-lang="${isBn ? "bn" : "en"}" class="space-y-4 animate-fade-up">
      <!-- Top Control Bar: Back to All Crops + Language Toggle -->
      <div class="rounded-3xl border border-[#CDE0D3] bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            data-close-crop-guide="1"
            class="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs sm:text-sm font-extrabold transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>${isBn ? "সব ফসলের তালিকায় ফিরুন" : "Back to All Crops"}</span>
          </button>
          ${renderLangTogglePill(isBn)}
        </div>

        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-[#E2E8F0]">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-[10px] font-extrabold uppercase tracking-wider">
                ${isBn ? "যাচাইকৃত কৃষি নির্দেশিকা" : "ICAR / KVK Crop Guide"}
              </span>
              <span class="text-xs italic font-semibold text-[#475569]">${escapeHtml(detail.scientificName)}</span>
            </div>
            <h3 class="font-display text-xl sm:text-2xl font-bold text-[#14532D]">
              ${escapeHtml(isBn ? `${crop.nameBn} (${crop.nameEn})` : `${crop.nameEn} • ${crop.nameBn}`)}
            </h3>
            <p class="text-xs sm:text-sm text-[#496052]">
              <strong>${isBn ? "মৌসুম:" : "Season:"}</strong> ${escapeHtml(pickText(detail.seasonLabel, isBn))}
              • <strong>${isBn ? "মাটির pH:" : "Soil pH:"}</strong> ${escapeHtml(pickText(detail.soilPhLabel, isBn))}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <span class="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-extrabold">
              NPK ${crop.npkPerHa.n}:${crop.npkPerHa.p}:${crop.npkPerHa.k}
            </span>
            <button
              type="button"
              data-load-crop-tool="${escapeHtml(crop.id)}"
              class="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold transition-colors"
            >
              ${isBn ? "সার ও বীজ ক্যালকুলেটর →" : "Fertilizer & Seed Calculator →"}
            </button>
          </div>
        </div>

        <!-- 8-Tab Organized Crop Detail Navigation -->
        <nav
          data-crop-detail-tabs="1"
          class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-1"
          role="tablist"
          aria-label="${isBn ? "ফসল নির্দেশিকা বিভাগসমূহ" : "Crop Guide Sections"}"
        >
          ${CROP_GUIDE_TABS.map((tab) => {
            const isActive = tab.key === currentTab;
            return `
              <button
                type="button"
                role="tab"
                aria-selected="${isActive ? "true" : "false"}"
                data-crop-guide-tab="${escapeHtml(tab.key)}"
                class="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-colors shrink-0 ${
                  isActive
                    ? "bg-[#14532D] text-white border-[#14532D] shadow-xs"
                    : "bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#14532D] border-[#CDE0D3]"
                }"
              >
                ${escapeHtml(isBn ? tab.bn : tab.en)}
              </button>
            `;
          }).join("")}
        </nav>
      </div>

      <!-- Active Tab Content -->
      ${activeContent}

      <!-- Smooth Prev / Next Section Navigation -->
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        ${prevTab ? `
          <button
            type="button"
            data-crop-guide-tab="${escapeHtml(prevTab.key)}"
            class="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#ECFDF5] border border-[#CDE0D3] text-[#14532D] text-xs font-extrabold"
          >
            ← ${escapeHtml(isBn ? prevTab.bn : prevTab.en)}
          </button>
        ` : `<span></span>`}
        ${nextTab ? `
          <button
            type="button"
            data-crop-guide-tab="${escapeHtml(nextTab.key)}"
            class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold"
          >
            ${escapeHtml(isBn ? nextTab.bn : nextTab.en)} →
          </button>
        ` : `<span></span>`}
      </div>
    </section>
  `;
}

export function renderCropGuideSection(state) {
  const isBn = state.lang === "bn";
  const cg = state.farmerCropGuide || { selectedCropId: "", activeTab: "overview", seasonFilter: "ALL" };

  // If a specific crop is opened, render the clean tabbed Crop Detail interface
  if (cg.selectedCropId) {
    const selectedCrop = getCropGuideById(cg.selectedCropId);
    if (selectedCrop && selectedCrop.detail) {
      return renderCropDetailView(selectedCrop, cg.activeTab || "overview", isBn);
    }
  }

  // Otherwise render the bilingual Crop Production, Disease & Pest Management Directory
  const allCrops = getAllCropGuides();
  const activeFilter = cg.seasonFilter || "ALL";
  const filteredCrops = activeFilter === "ALL"
    ? allCrops
    : allCrops.filter((c) => {
        const tag = c.detail?.seasonTag || "ALL";
        return tag === activeFilter || tag === "ALL";
      });

  const seasonFilters = [
    { key: "ALL", en: "All Crops (6)", bn: "সব ফসল (৬)" },
    { key: "KHARIF", en: "Kharif / Aman", bn: "খরিফ / আমন" },
    { key: "RABI", en: "Rabi / Winter", bn: "রবি / শীতকালীন" },
    { key: "PRE_KHARIF", en: "Pre-Kharif", bn: "প্রাক-খরিফ" }
  ];

  return `
    <section data-crop-guide-directory="1" data-crop-lang="${isBn ? "bn" : "en"}" class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div class="space-y-0.5">
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
            ${isBn
              ? "ফসল উৎপাদন, রোগ ও পোকামাকড় ব্যবস্থাপনা নির্দেশিকা"
              : "Crop Production, Disease & Pest Management Guide"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${isBn
              ? "প্রতিটি ফসলের সম্পূর্ণ চাষাবাদ, সেচ, সার, পোকামাকড় (IPM), রোগবালাই, প্রতিরোধী জাত ও ফসল সংগ্রহের নির্দেশিকা (ইংরেজি ও বাংলায়)।"
              : "Complete ICAR/KVK-aligned crop production, irrigation, nutrients, IPM pest control, fungal/bacterial/viral diseases, resistant varieties & harvest guides in English and Bengali."}
          </p>
        </div>
        ${renderLangTogglePill(isBn)}
      </div>

      <!-- Season Filter Chips -->
      <div class="flex flex-wrap items-center gap-1.5 px-1" role="group" aria-label="${isBn ? "মৌসুম অনুযায়ী ফিল্টার" : "Filter crops by season"}">
        ${seasonFilters.map((f) => {
          const active = activeFilter === f.key;
          return `
            <button
              type="button"
              data-crop-season-filter="${f.key}"
              aria-pressed="${active ? "true" : "false"}"
              class="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                active
                  ? "bg-[#14532D] text-white border-[#14532D]"
                  : "bg-white hover:bg-[#ECFDF5] text-[#14532D] border-[#CDE0D3]"
              }"
            >${escapeHtml(isBn ? f.bn : f.en)}</button>
          `;
        }).join("")}
      </div>

      <!-- Enhanced Bilingual Crop Cards (Preserving All 6 Crops & Calculator Link) -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${filteredCrops.map((crop) => {
          const d = crop.detail;
          const pestNames = (d?.pests || []).map((p) => pickText(p.name, isBn)).join(", ") || crop.majorPests.join(", ");
          const diseaseNames = (d?.diseases || []).slice(0, 3).map((dis) => pickText(dis.name, isBn)).join(", ") || crop.majorDiseases.join(", ");
          const varCount = (d?.varieties || []).length;
          return `
            <article data-crop-card="${escapeHtml(crop.id)}" class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3.5">
              <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h4 class="text-base font-extrabold text-[#14532D]">
                      ${escapeHtml(isBn ? crop.nameBn : crop.nameEn)}
                    </h4>
                    <p class="text-xs font-semibold text-[#1E7E45]">
                      ${escapeHtml(isBn ? crop.nameEn : crop.nameBn)}
                    </p>
                    ${d?.scientificName ? `<p class="text-[11px] italic text-[#64748B]">${escapeHtml(d.scientificName)}</p>` : ""}
                  </div>
                  <span class="px-2 py-1 rounded-lg bg-amber-100 text-amber-900 text-[10px] font-bold shrink-0">
                    NPK ${crop.npkPerHa.n}:${crop.npkPerHa.p}:${crop.npkPerHa.k}
                  </span>
                </div>

                <div class="text-xs text-[#496052] space-y-1">
                  <p><strong>${isBn ? "মৌসুম:" : "Season:"}</strong> ${escapeHtml(d ? pickText(d.seasonLabel, isBn) : crop.season)}</p>
                  <p><strong>${isBn ? "মাটির pH:" : "Soil pH:"}</strong> ${escapeHtml(d ? pickText(d.soilPhLabel, isBn) : crop.soilPh)}</p>
                  <p><strong>${isBn ? "প্রধান রোগ:" : "Key Diseases:"}</strong> ${escapeHtml(diseaseNames)}</p>
                  <p><strong>${isBn ? "প্রধান পোকা:" : "Key Pests:"}</strong> ${escapeHtml(pestNames)}</p>
                </div>

                <div class="flex flex-wrap gap-1.5 pt-0.5">
                  <span class="px-2 py-0.5 rounded-md bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold">
                    ${isBn ? "৮টি সম্পূর্ণ বিভাগ" : "8 Full Sections"}
                  </span>
                  <span class="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-900 text-[10px] font-extrabold">
                    ${isBn ? "সেচ ও IPM" : "Irrigation & IPM"}
                  </span>
                  <span class="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900 text-[10px] font-extrabold">
                    ${varCount} ${isBn ? "প্রতিরোধী জাত" : "Resistant Varieties"}
                  </span>
                </div>
              </div>

              <div class="space-y-2 pt-1">
                <button
                  type="button"
                  data-open-crop-guide="${escapeHtml(crop.id)}"
                  class="w-full min-h-[42px] py-2.5 px-3 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs font-extrabold transition-colors"
                >
                  ${isBn ? "সম্পূর্ণ চাষাবাদ ও রোগ-পোকা নির্দেশিকা দেখুন →" : "Open Full Production, Pest & Disease Guide →"}
                </button>
                <button
                  type="button"
                  data-load-crop-tool="${escapeHtml(crop.id)}"
                  class="w-full min-h-[38px] py-2 px-3 rounded-xl bg-[#EDF4EE] hover:bg-[#D8F3DC] text-[#14532D] text-xs font-extrabold transition-colors"
                >
                  ${isBn ? "সার ও বীজ ক্যালকুলেটরে খুলুন →" : "Open in Fertilizer & Seed Calculator →"}
                </button>
              </div>
            </article>
          `;
        }).join("")}
      </div>

      ${(() => {
        const cloudGuides = (state.farmerCropGuides || []).filter((g) => g.published !== false);
        if (cloudGuides.length === 0) return "";
        return `
          <div class="space-y-3 pt-2" data-farmer-cloud-crop-guides="1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h4 class="text-base font-extrabold text-[#14532D]">
                ${isBn ? "অতিরিক্ত যাচাইকৃত ফসল ও রোগ-পোকা নির্দেশিকা" : "Latest Verified Crop, Irrigation, Pest & Disease Advisories"} (${cloudGuides.length})
              </h4>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#14532D] text-[10px] font-extrabold">
                Live Firestore Updates
              </span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              ${cloudGuides.map((g) => `
                <article class="gv-card p-4 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold">
                      ${escapeHtml(isBn && g.cropNameBn ? g.cropNameBn : g.cropName)} • ${escapeHtml(g.season || "ALL_SEASON")}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-950 text-[10px] font-bold">
                      ${escapeHtml(String(g.topicCategory || "CROP_PRODUCTION").replace(/_/g, " "))}
                    </span>
                  </div>
                  <h5 class="text-sm font-extrabold text-[#14532D]">${escapeHtml(isBn && g.titleBn ? g.titleBn : g.title)}</h5>
                  <p class="text-xs font-semibold text-[#334155]">${escapeHtml(g.summary || "")}</p>
                  <p class="text-xs text-[#1E293B] whitespace-pre-line leading-relaxed">${escapeHtml(isBn && g.contentBn ? g.contentBn : (g.content || ""))}</p>
                  ${g.resistantVarieties ? `
                    <div class="rounded-xl bg-indigo-50/70 border border-indigo-200 p-2.5 text-xs text-indigo-950">
                      <strong>${isBn ? "প্রতিরোধী ও সহনশীল জাত:" : "Resistant / Tolerant Varieties:"}</strong> ${escapeHtml(g.resistantVarieties)}
                    </div>
                  ` : ""}
                  ${g.safetyNote ? `
                    <div class="rounded-xl bg-amber-50 border border-amber-200 p-2 text-[11px] text-amber-950">
                      ⚠️ ${escapeHtml(g.safetyNote)}
                    </div>
                  ` : ""}
                  ${g.sourceName || g.sourceUrl ? `
                    <div class="text-[11px] text-[#496052] pt-1">
                      <strong>${isBn ? "উৎস:" : "Source:"}</strong> ${escapeHtml(g.sourceName || "Official Advisory")}
                      ${g.sourceUrl ? ` • <a href="${escapeHtml(safeUrl(g.sourceUrl))}" target="_blank" rel="noopener noreferrer" class="text-[#15803D] font-bold underline">Reference Link ↗</a>` : ""}
                    </div>
                  ` : ""}
                </article>
              `).join("")}
            </div>
          </div>
        `;
      })()}
    </section>
  `;
}
