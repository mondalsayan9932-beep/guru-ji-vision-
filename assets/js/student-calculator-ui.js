// ============================================================================
// GURU JI VISION — STUDENT AGRI-LEARNING CALCULATOR UI & CONTROLLER
// ============================================================================
// Dedicated Student Zone Calculator page (route: "student-calculator").
// Completely isolated from Farmer Zone calculators (route: "tools").
//
// Category A: Agronomic Calculator
//   1. Plant Population & Seed Rate
//   2. Fertilizer Requirement
//   3. Irrigation & Soil Moisture
//   4. Nutrient Use Efficiency & Yield
//
// Category B: Genetic Calculator
//   1. ANOVA (Analysis of Variance — CRD & RBD with full interpretation)
// ============================================================================

import { CROP_PRESETS } from "./config.js";
import { escapeHtml } from "./calculators.js";
import {
  STUDENT_AREA_UNITS,
  computeStudentAnova,
  computeStudentFertilizer,
  computeStudentIrrigation,
  computeStudentNueYield,
  computeStudentPlantSeed
} from "./student-calculator-engine.js";

export function createInitialStudentCalculatorState() {
  return {
    activeCategory: "AGRONOMIC", // "AGRONOMIC" | "GENETIC"
    activeAgroTool: "PLANT_SEED", // "PLANT_SEED" | "FERTILIZER" | "IRRIGATION" | "NUE_YIELD"
    plantSeed: {
      areaValue: "",
      unitKey: "HECTARE",
      rowSpacingCm: "",
      plantSpacingCm: "",
      testWeightG: "",
      germinationPct: "",
      purityPct: "",
      seedsPerHill: "1",
      submitted: false
    },
    fertilizer: {
      areaValue: "",
      unitKey: "HECTARE",
      nPerHa: "",
      pPerHa: "",
      kPerHa: "",
      pSource: "DAP",
      submitted: false
    },
    irrigation: {
      fieldCapacityPct: "",
      wiltingPointPct: "",
      currentMoisturePct: "",
      bulkDensity: "",
      rootDepthCm: "",
      areaHa: "",
      efficiencyPct: "",
      dischargeLps: "",
      submitted: false
    },
    nueYield: {
      treatedYieldKgHa: "",
      controlYieldKgHa: "",
      nutrientAppliedKgHa: "",
      biologicalYieldKgHa: "",
      uptakeTreatedKgHa: "",
      uptakeControlKgHa: "",
      submitted: false
    },
    anova: {
      design: "CRD",
      alpha: "0.05",
      treatments: [
        { name: "Variety V1 (T1)", rawValues: "" },
        { name: "Variety V2 (T2)", rawValues: "" },
        { name: "Variety V3 (T3)", rawValues: "" },
        { name: "Variety V4 (T4)", rawValues: "" }
      ],
      submitted: false
    }
  };
}

function renderValidationAlert(errors, bn) {
  if (!errors || !errors.length) return "";
  return `
    <div role="alert" class="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 space-y-1">
      <div class="font-extrabold">${bn ? "অনুগ্রহ করে নিচের ইনপুটগুলো ঠিক করুন:" : "Please check the following inputs:"}</div>
      <ul class="list-disc pl-4 space-y-0.5">
        ${errors.map((err) => `<li>${escapeHtml(err)}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderEmptyResultPrompt(text) {
  return `
    <div class="rounded-2xl border border-dashed border-[#BBF7D0] bg-[#F7FBF8] p-4 text-xs text-[#475569] text-center">
      ${escapeHtml(text)}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// TOOL A1: PLANT POPULATION & SEED RATE
// ----------------------------------------------------------------------------
function renderPlantSeedToolCard(sc, bn) {
  const inp = sc.plantSeed;
  const evalRes = inp.submitted ? computeStudentPlantSeed(inp) : null;

  return `
    <section data-sc-tool-panel="PLANT_SEED" class="gv-card p-5 space-y-4 border border-[#D9EAE0]">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 text-[10px] font-extrabold uppercase tracking-wide">Agronomic Tool 1</span>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] mt-1">
            ${bn ? "উদ্ভিদের সংখ্যা ও বীজের হার ক্যালকুলেটর" : "Plant Population & Seed Rate Calculator"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${bn
              ? "সারি ও গাছের দূরত্ব, ১০০০-বীজের ওজন, অঙ্কুরোদগম (%) এবং বিশুদ্ধতা (%) থেকে সঠিক গাছের সংখ্যা ও বীজের পরিমাণ নির্ণয় করুন।"
              : "Calculate exact plant population, Real Value of Seed (%), and required seed rate from spacing, test weight, germination, and purity."}
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-sc-preset-ps="paddy" class="px-2.5 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-bold">Paddy Example</button>
          <button type="button" data-sc-preset-ps="maize" class="px-2.5 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-bold">Maize Example</button>
          <button type="button" data-sc-reset="plantSeed" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Clear</button>
        </div>
      </div>

      <div class="rounded-2xl bg-[#F7FBF8] border border-[#E2EFE6] p-3 text-[11px] text-[#334155] space-y-1">
        <div><strong class="text-[#14532D]">Formulas:</strong> Plant Population = Area (m²) ÷ (Row m × Plant m) &nbsp;|&nbsp; Real Value (%) = (Purity % × Germination %) ÷ 100</div>
        <div>Seed Rate (kg) = [Area (m²) × 1000-Seed Wt (g) × Seeds/Hill × 100 × 100] ÷ [Row (m) × Plant (m) × 10⁶ × Germ % × Purity %]</div>
      </div>

      <form id="scPlantSeedForm" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Field Area *</span>
            <input name="areaValue" type="number" step="any" min="0" value="${escapeHtml(inp.areaValue)}" placeholder="e.g. 1" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Area Unit</span>
            <select name="unitKey" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white">
              ${Object.values(STUDENT_AREA_UNITS).map((u) => `<option value="${escapeHtml(u.id)}" ${inp.unitKey === u.id ? "selected" : ""}>${escapeHtml(u.labelEn)}</option>`).join("")}
            </select>
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Row Spacing (cm) *</span>
            <input name="rowSpacingCm" type="number" step="any" min="0" value="${escapeHtml(inp.rowSpacingCm)}" placeholder="e.g. 20" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Plant Spacing (cm) *</span>
            <input name="plantSpacingCm" type="number" step="any" min="0" value="${escapeHtml(inp.plantSpacingCm)}" placeholder="e.g. 15" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">1000-Seed Test Weight (g) *</span>
            <input name="testWeightG" type="number" step="any" min="0" value="${escapeHtml(inp.testWeightG)}" placeholder="e.g. 25" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Germination (%) *</span>
            <input name="germinationPct" type="number" step="any" min="1" max="100" value="${escapeHtml(inp.germinationPct)}" placeholder="e.g. 85" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Physical Purity (%) *</span>
            <input name="purityPct" type="number" step="any" min="1" max="100" value="${escapeHtml(inp.purityPct)}" placeholder="e.g. 98" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Seeds per Hill</span>
            <input name="seedsPerHill" type="number" step="1" min="1" max="10" value="${escapeHtml(inp.seedsPerHill)}" placeholder="1" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold transition-colors">
          ${bn ? "উদ্ভিদ সংখ্যা ও বীজের হার হিসাব করুন" : "Calculate Plant Population & Seed Rate"}
        </button>
      </form>

      ${!evalRes ? renderEmptyResultPrompt("Enter field area, crop spacing, test weight, germination %, and purity % above — or tap an example preset — then click Calculate.") : (!evalRes.ok ? renderValidationAlert(evalRes.errors, bn) : `
        <div data-sc-result="PLANT_SEED" class="space-y-3 pt-2 border-t border-[#E2EFE6]">
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-[#15803D]">Total Plant Population</div>
              <div class="text-lg font-extrabold text-[#14532D] mt-0.5">${evalRes.results.plantPopulation.toLocaleString("en-IN")}</div>
              <div class="text-[11px] text-[#475569]">${evalRes.results.plantsPerHa.toLocaleString("en-IN")} plants/ha</div>
            </div>
            <div class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-amber-800">Required Seed Rate</div>
              <div class="text-lg font-extrabold text-amber-950 mt-0.5">${evalRes.results.seedRateKg.toFixed(2)} kg</div>
              <div class="text-[11px] text-amber-900">${evalRes.results.seedRateKgPerHa.toFixed(2)} kg/ha</div>
            </div>
            <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-sky-800">Real Value of Seed</div>
              <div class="text-lg font-extrabold text-sky-950 mt-0.5">${evalRes.results.realValuePct.toFixed(1)}%</div>
              <div class="text-[11px] text-sky-900">Purity × Germ ÷ 100</div>
            </div>
            <div class="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-slate-600">Net Field Area</div>
              <div class="text-lg font-extrabold text-[#0F172A] mt-0.5">${Math.round(evalRes.results.areaSqM).toLocaleString("en-IN")} m²</div>
              <div class="text-[11px] text-[#475569]">${evalRes.results.areaHa.toFixed(4)} ha</div>
            </div>
          </div>
          <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] px-4 py-3 text-xs text-[#14532D] leading-relaxed">
            <strong>Agronomic Note:</strong> ${escapeHtml(evalRes.interpretation)}
          </div>
        </div>
      `)}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// TOOL A2: FERTILIZER REQUIREMENT
// ----------------------------------------------------------------------------
function renderFertilizerToolCard(sc, bn) {
  const inp = sc.fertilizer;
  const evalRes = inp.submitted ? computeStudentFertilizer(inp) : null;

  return `
    <section data-sc-tool-panel="FERTILIZER" class="gv-card p-5 space-y-4 border border-[#D9EAE0]">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-950 text-[10px] font-extrabold uppercase tracking-wide">Agronomic Tool 2</span>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] mt-1">
            ${bn ? "সারের পরিমাণ নির্ণয় ক্যালকুলেটর (ICAR NPK)" : "Fertilizer Requirement Calculator (ICAR NPK)"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${bn
              ? "সুপারিশকৃত N:P₂O₅:K₂O (কেজি/হেক্টর) থেকে DAP (১৮-৪৬-০) বা SSP (১৬% P₂O₅), ইউরিয়া (৪৬% N) এবং MOP (৬০% K₂O) হিসাব করুন।"
              : "Convert recommended N:P₂O₅:K₂O doses into commercial DAP (18-46-0) or SSP (16% P₂O₅), Urea (46% N), and MOP (60% K₂O) quantities & bags."}
          </p>
        </div>
        <button type="button" data-sc-reset="fertilizer" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Clear</button>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-[11px] font-bold text-[#475569]">Load ICAR Crop Dose:</span>
        ${CROP_PRESETS.map((c) => `
          <button type="button" data-sc-preset-fert="${escapeHtml(c.id)}" class="px-2.5 py-1 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-bold">
            ${escapeHtml(c.nameEn.split(" (")[0])} (${c.npkPerHa.n}:${c.npkPerHa.p}:${c.npkPerHa.k})
          </button>
        `).join("")}
      </div>

      <div class="rounded-2xl bg-[#F7FBF8] border border-[#E2EFE6] p-3 text-[11px] text-[#334155]">
        <strong class="text-[#14532D]">Formulas:</strong>
        DAP (kg) = Target P₂O₅ ÷ 0.46 (credits 18% N) &nbsp;|&nbsp;
        SSP (kg) = Target P₂O₅ ÷ 0.16 &nbsp;|&nbsp;
        Urea (kg) = Remaining N ÷ 0.46 (45 kg/bag) &nbsp;|&nbsp;
        MOP (kg) = Target K₂O ÷ 0.60 (50 kg/bag)
      </div>

      <form id="scFertilizerForm" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Field Area *</span>
            <input name="areaValue" type="number" step="any" min="0" value="${escapeHtml(inp.areaValue)}" placeholder="e.g. 1" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Area Unit</span>
            <select name="unitKey" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white">
              ${Object.values(STUDENT_AREA_UNITS).map((u) => `<option value="${escapeHtml(u.id)}" ${inp.unitKey === u.id ? "selected" : ""}>${escapeHtml(u.labelEn)}</option>`).join("")}
            </select>
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Phosphorus Source</span>
            <select name="pSource" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white">
              <option value="DAP" ${inp.pSource === "DAP" ? "selected" : ""}>DAP (18% N, 46% P₂O₅)</option>
              <option value="SSP" ${inp.pSource === "SSP" ? "selected" : ""}>SSP (16% P₂O₅ + 11% S)</option>
            </select>
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Recommended N (kg/ha) *</span>
            <input name="nPerHa" type="number" step="any" min="0" value="${escapeHtml(inp.nPerHa)}" placeholder="e.g. 120" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Recommended P₂O₅ (kg/ha) *</span>
            <input name="pPerHa" type="number" step="any" min="0" value="${escapeHtml(inp.pPerHa)}" placeholder="e.g. 60" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Recommended K₂O (kg/ha) *</span>
            <input name="kPerHa" type="number" step="any" min="0" value="${escapeHtml(inp.kPerHa)}" placeholder="e.g. 60" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold transition-colors">
          ${bn ? "সারের পরিমাণ হিসাব করুন" : "Calculate Fertilizer Requirement"}
        </button>
      </form>

      ${!evalRes ? renderEmptyResultPrompt("Enter field area and N:P₂O₅:K₂O dose (kg/ha) — or select an ICAR crop dose above — then click Calculate.") : (!evalRes.ok ? renderValidationAlert(evalRes.errors, bn) : `
        <div data-sc-result="FERTILIZER" class="space-y-3 pt-2 border-t border-[#E2EFE6]">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-amber-900">${escapeHtml(evalRes.results.primaryPName)}</div>
              <div class="text-lg font-extrabold text-amber-950 mt-0.5">${evalRes.results.primaryPKg.toFixed(2)} kg</div>
              <div class="text-[11px] text-amber-900">${evalRes.results.primaryPBags.toFixed(2)} bags (50 kg)</div>
            </div>
            <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-[#15803D]">Urea (46% N)</div>
              <div class="text-lg font-extrabold text-[#14532D] mt-0.5">${evalRes.results.ureaKg.toFixed(2)} kg</div>
              <div class="text-[11px] text-[#475569]">${evalRes.results.ureaBags45Kg.toFixed(2)} bags (45 kg)</div>
            </div>
            <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-sky-800">MOP (60% K₂O)</div>
              <div class="text-lg font-extrabold text-sky-950 mt-0.5">${evalRes.results.mopKg.toFixed(2)} kg</div>
              <div class="text-[11px] text-sky-900">${evalRes.results.mopBags50Kg.toFixed(2)} bags (50 kg)</div>
            </div>
          </div>
          <div class="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-2.5 text-xs text-[#334155]">
            <strong>Field Nutrient Target (${evalRes.results.areaHa.toFixed(4)} ha):</strong>
            N = ${evalRes.results.targetN.toFixed(2)} kg &nbsp;|&nbsp; P₂O₅ = ${evalRes.results.targetP.toFixed(2)} kg &nbsp;|&nbsp; K₂O = ${evalRes.results.targetK.toFixed(2)} kg
          </div>
          <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] px-4 py-3 text-xs text-[#14532D] leading-relaxed">
            <strong>Agronomic Explanation:</strong> ${escapeHtml(evalRes.interpretation)}
          </div>
        </div>
      `)}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// TOOL A3: IRRIGATION & SOIL MOISTURE
// ----------------------------------------------------------------------------
function renderIrrigationToolCard(sc, bn) {
  const inp = sc.irrigation;
  const evalRes = inp.submitted ? computeStudentIrrigation(inp) : null;

  return `
    <section data-sc-tool-panel="IRRIGATION" class="gv-card p-5 space-y-4 border border-[#D9EAE0]">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-950 text-[10px] font-extrabold uppercase tracking-wide">Agronomic Tool 3</span>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] mt-1">
            ${bn ? "সেচ ও মৃত্তিকার আর্দ্রতা ক্যালকুলেটর" : "Irrigation & Soil Moisture Calculator"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${bn
              ? "ফিল্ড ক্যাপাসিটি (FC), উইল্টিং পয়েন্ট (PWP), বাল্ক ডেনসিটি ও শিকড়ের গভীরতা থেকে নিট ও গ্রস সেচ এবং পানির পরিমাণ নির্ণয় করুন।"
              : "Calculate Total Available Water (TAW), moisture depletion %, Net & Gross Irrigation Requirement (NIR/GIR), total volume, and pumping hours."}
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-sc-preset-irr="loam" class="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-[11px] font-bold">Loam Soil Example</button>
          <button type="button" data-sc-reset="irrigation" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Clear</button>
        </div>
      </div>

      <div class="rounded-2xl bg-[#F7FBF8] border border-[#E2EFE6] p-3 text-[11px] text-[#334155] space-y-1">
        <div><strong class="text-[#14532D]">Formulas:</strong> TAW (mm) = [(FC − PWP) ÷ 100] × ρ_b × D (cm) × 10 &nbsp;|&nbsp; NIR (mm) = [(FC − θ_c) ÷ 100] × ρ_b × D × 10</div>
        <div>GIR (mm) = NIR ÷ (Efficiency % ÷ 100) &nbsp;|&nbsp; Water Volume (m³) = GIR (mm) × Area (ha) × 10</div>
      </div>

      <form id="scIrrigationForm" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Field Capacity, FC (% wt) *</span>
            <input name="fieldCapacityPct" type="number" step="any" min="0" value="${escapeHtml(inp.fieldCapacityPct)}" placeholder="e.g. 24" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Wilting Point, PWP (% wt) *</span>
            <input name="wiltingPointPct" type="number" step="any" min="0" value="${escapeHtml(inp.wiltingPointPct)}" placeholder="e.g. 10" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Current Soil Moisture, θ_c (%) *</span>
            <input name="currentMoisturePct" type="number" step="any" min="0" value="${escapeHtml(inp.currentMoisturePct)}" placeholder="e.g. 16" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Bulk Density, ρ_b (g/cm³) *</span>
            <input name="bulkDensity" type="number" step="any" min="0.5" max="2.2" value="${escapeHtml(inp.bulkDensity)}" placeholder="e.g. 1.45" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Root Zone Depth, D (cm) *</span>
            <input name="rootDepthCm" type="number" step="any" min="1" value="${escapeHtml(inp.rootDepthCm)}" placeholder="e.g. 60" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Irrigated Area (ha) *</span>
            <input name="areaHa" type="number" step="any" min="0" value="${escapeHtml(inp.areaHa)}" placeholder="e.g. 1" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Application Efficiency (%) *</span>
            <input name="efficiencyPct" type="number" step="any" min="1" max="100" value="${escapeHtml(inp.efficiencyPct)}" placeholder="Surface 60 / Drip 90" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Pump Discharge (L/s, optional)</span>
            <input name="dischargeLps" type="number" step="any" min="0" value="${escapeHtml(inp.dischargeLps)}" placeholder="e.g. 10" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold transition-colors">
          ${bn ? "সেচ ও আর্দ্রতা হিসাব করুন" : "Calculate Irrigation & Soil Moisture"}
        </button>
      </form>

      ${!evalRes ? renderEmptyResultPrompt("Enter soil moisture constants (FC, PWP, θ_c, bulk density, root depth, area & efficiency) then click Calculate.") : (!evalRes.ok ? renderValidationAlert(evalRes.errors, bn) : `
        <div data-sc-result="IRRIGATION" class="space-y-3 pt-2 border-t border-[#E2EFE6]">
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-sky-800">Net Irrigation (NIR)</div>
              <div class="text-lg font-extrabold text-sky-950 mt-0.5">${evalRes.results.nirMm.toFixed(1)} mm</div>
              <div class="text-[11px] text-sky-900">Depletion: ${evalRes.results.depletionPct.toFixed(1)}% of TAW</div>
            </div>
            <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-[#15803D]">Gross Irrigation (GIR)</div>
              <div class="text-lg font-extrabold text-[#14532D] mt-0.5">${evalRes.results.girMm.toFixed(1)} mm</div>
              <div class="text-[11px] text-[#475569]">TAW: ${evalRes.results.tawMm.toFixed(1)} mm</div>
            </div>
            <div class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-amber-800">Water Volume Required</div>
              <div class="text-lg font-extrabold text-amber-950 mt-0.5">${evalRes.results.waterVolumeM3.toFixed(1)} m³</div>
              <div class="text-[11px] text-amber-900">${Math.round(evalRes.results.waterVolumeLitres).toLocaleString("en-IN")} litres</div>
            </div>
            <div class="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-slate-600">Irrigation Time</div>
              <div class="text-lg font-extrabold text-[#0F172A] mt-0.5">
                ${evalRes.results.irrigationHours !== null ? `${evalRes.results.irrigationHours.toFixed(2)} hrs` : "—"}
              </div>
              <div class="text-[11px] text-[#475569]">${evalRes.results.irrigationHours !== null ? "At entered pump flow" : "Enter L/s for time"}</div>
            </div>
          </div>
          <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] px-4 py-3 text-xs text-[#14532D] leading-relaxed">
            <strong>Irrigation Scheduling Advice:</strong> ${escapeHtml(evalRes.interpretation)}
          </div>
        </div>
      `)}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// TOOL A4: NUTRIENT USE EFFICIENCY (NUE) & YIELD
// ----------------------------------------------------------------------------
function renderNueYieldToolCard(sc, bn) {
  const inp = sc.nueYield;
  const evalRes = inp.submitted ? computeStudentNueYield(inp) : null;

  return `
    <section data-sc-tool-panel="NUE_YIELD" class="gv-card p-5 space-y-4 border border-[#D9EAE0]">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-950 text-[10px] font-extrabold uppercase tracking-wide">Agronomic Tool 4</span>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] mt-1">
            ${bn ? "পুষ্টি ব্যবহার দক্ষতা (NUE) ও ফলন ক্যালকুলেটর" : "Nutrient Use Efficiency (NUE) & Yield Calculator"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${bn
              ? "PFP, অ্যাগ্রোনমিক এফিশিয়েন্সি (AE), অ্যাপারেন্ট রিকভারি (RE%), ফিজিওলজিক্যাল এফিশিয়েন্সি (PE) এবং হার্ভেস্ট ইনডেক্স (HI%) নির্ণয় করুন।"
              : "Evaluate Partial Factor Productivity (PFP), Agronomic Efficiency (AE), Apparent Recovery (RE%), Physiological Efficiency (PE), and Harvest Index (HI%)."}
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-sc-preset-nue="rice" class="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-[11px] font-bold">Rice N-Trial Example</button>
          <button type="button" data-sc-reset="nueYield" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Clear</button>
        </div>
      </div>

      <div class="rounded-2xl bg-[#F7FBF8] border border-[#E2EFE6] p-3 text-[11px] text-[#334155] space-y-1">
        <div><strong class="text-[#14532D]">Formulas:</strong> PFP = Y_f ÷ F &nbsp;|&nbsp; AE = (Y_f − Y₀) ÷ F &nbsp;|&nbsp; RE (%) = [(U_f − U₀) ÷ F] × 100</div>
        <div>PE = (Y_f − Y₀) ÷ (U_f − U₀) &nbsp;|&nbsp; IUE = Y_f ÷ U_f &nbsp;|&nbsp; Harvest Index, HI (%) = (Economic Yield ÷ Biological Yield) × 100</div>
      </div>

      <form id="scNueForm" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Treated Plot Yield, Y_f (kg/ha) *</span>
            <input name="treatedYieldKgHa" type="number" step="any" min="0" value="${escapeHtml(inp.treatedYieldKgHa)}" placeholder="e.g. 5400" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Control Plot Yield, Y₀ (kg/ha) *</span>
            <input name="controlYieldKgHa" type="number" step="any" min="0" value="${escapeHtml(inp.controlYieldKgHa)}" placeholder="e.g. 3200" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Nutrient Applied, F (kg/ha) *</span>
            <input name="nutrientAppliedKgHa" type="number" step="any" min="0" value="${escapeHtml(inp.nutrientAppliedKgHa)}" placeholder="e.g. 120" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Biological Yield, Y_b (kg/ha, optional)</span>
            <input name="biologicalYieldKgHa" type="number" step="any" min="0" value="${escapeHtml(inp.biologicalYieldKgHa)}" placeholder="Grain + Straw, e.g. 12000" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Treated Uptake, U_f (kg/ha, optional)</span>
            <input name="uptakeTreatedKgHa" type="number" step="any" min="0" value="${escapeHtml(inp.uptakeTreatedKgHa)}" placeholder="e.g. 112" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Control Uptake, U₀ (kg/ha, optional)</span>
            <input name="uptakeControlKgHa" type="number" step="any" min="0" value="${escapeHtml(inp.uptakeControlKgHa)}" placeholder="e.g. 58" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white" />
          </label>
        </div>

        <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-xs sm:text-sm font-extrabold transition-colors">
          ${bn ? "NUE ও ফলন দক্ষতা হিসাব করুন" : "Calculate NUE & Yield Indices"}
        </button>
      </form>

      ${!evalRes ? renderEmptyResultPrompt("Enter treated yield, control yield, and nutrient applied (plus optional biological yield & uptake values) then click Calculate.") : (!evalRes.ok ? renderValidationAlert(evalRes.errors, bn) : `
        <div data-sc-result="NUE_YIELD" class="space-y-3 pt-2 border-t border-[#E2EFE6]">
          <div class="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-[#15803D]">Agronomic Efficiency (AE)</div>
              <div class="text-lg font-extrabold text-[#14532D] mt-0.5">${evalRes.results.ae.toFixed(2)} kg/kg</div>
              <div class="text-[11px] text-[#475569]">Yield gain: ${evalRes.results.yieldGainKgHa.toFixed(1)} kg/ha</div>
            </div>
            <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-sky-800">Partial Factor Productivity (PFP)</div>
              <div class="text-lg font-extrabold text-sky-950 mt-0.5">${evalRes.results.pfp.toFixed(2)} kg/kg</div>
              <div class="text-[11px] text-sky-900">${evalRes.results.yieldResponsePct !== null ? `+${evalRes.results.yieldResponsePct.toFixed(1)}% vs control` : "Y_f ÷ F"}</div>
            </div>
            <div class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-amber-800">Apparent Recovery (RE)</div>
              <div class="text-lg font-extrabold text-amber-950 mt-0.5">${evalRes.results.rePct !== null ? `${evalRes.results.rePct.toFixed(1)}%` : "—"}</div>
              <div class="text-[11px] text-amber-900">${evalRes.results.pe !== null ? `PE: ${evalRes.results.pe.toFixed(2)} kg/kg` : "Enter U_f & U₀"}</div>
            </div>
            <div class="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-slate-600">Physiological Efficiency (PE)</div>
              <div class="text-lg font-extrabold text-[#0F172A] mt-0.5">${evalRes.results.pe !== null ? `${evalRes.results.pe.toFixed(2)} kg/kg` : "—"}</div>
              <div class="text-[11px] text-[#475569]">(Y_f − Y₀) ÷ (U_f − U₀)</div>
            </div>
            <div class="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-slate-600">Internal Efficiency (IUE)</div>
              <div class="text-lg font-extrabold text-[#0F172A] mt-0.5">${evalRes.results.iue !== null ? `${evalRes.results.iue.toFixed(2)} kg/kg` : "—"}</div>
              <div class="text-[11px] text-[#475569]">Y_f ÷ U_f</div>
            </div>
            <div class="rounded-2xl bg-teal-50 border border-teal-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase text-teal-800">Harvest Index (HI)</div>
              <div class="text-lg font-extrabold text-teal-950 mt-0.5">${evalRes.results.harvestIndexPct !== null ? `${evalRes.results.harvestIndexPct.toFixed(1)}%` : "—"}</div>
              <div class="text-[11px] text-teal-900">Enter Y_b for HI%</div>
            </div>
          </div>
          <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] px-4 py-3 text-xs text-[#14532D] leading-relaxed">
            <strong>Agronomic Interpretation:</strong> ${escapeHtml(evalRes.interpretation)}
          </div>
        </div>
      `)}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// TOOL B1: GENETIC CALCULATOR — ANOVA (ANALYSIS OF VARIANCE: CRD & RBD)
// ----------------------------------------------------------------------------
function renderAnovaToolCard(sc, bn) {
  const inp = sc.anova;
  const evalRes = inp.submitted
    ? computeStudentAnova({
        design: inp.design,
        alpha: Number(inp.alpha),
        treatments: inp.treatments
      })
    : null;

  return `
    <section data-sc-tool-panel="ANOVA" class="gv-card p-5 space-y-4 border border-indigo-200">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-950 text-[10px] font-extrabold uppercase tracking-wide">Genetic &amp; Biometrics Calculator</span>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] mt-1">
            ${bn ? "ANOVA (বিভেদ বিশ্লেষণ — CRD ও RBD ডিজাইন)" : "ANOVA (Analysis of Variance) — CRD & RBD"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${bn
              ? "বংশগতি ও উদ্ভিদ প্রজনন এবং ক্ষেত্র-পরীক্ষার জন্য সঠিক ANOVA টেবিল (df, SS, MS, F-মান, F-ক্রিটিক্যাল, p-মান, CV%, SE(m), SE(d) এবং CD/LSD) ও পরিসংখ্যানগত ব্যাখ্যা।"
              : "Scientifically exact One-Way (CRD) and Two-Way Randomized Block Design (RBD) ANOVA table with F-ratio, exact p-value, critical F, CV%, SE(m), SE(d), CD (LSD), and genetic/statistical interpretation."}
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-sc-preset-anova="crd" class="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-[11px] font-bold">Load CRD Classroom Sample</button>
          <button type="button" data-sc-preset-anova="rbd" class="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-[11px] font-bold">Load RBD Field Trial Sample</button>
          <button type="button" data-sc-reset="anova" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Clear</button>
        </div>
      </div>

      <div class="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-[11px] text-[#334155] space-y-1">
        <div><strong class="text-[#14532D]">Key Formulas:</strong> CF = G² ÷ N &nbsp;|&nbsp; SS_Total = Σy² − CF &nbsp;|&nbsp; SS_Tr = Σ(T_i² ÷ n_i) − CF &nbsp;|&nbsp; F_calc = MS_Tr ÷ MS_Error</div>
        <div>SE(m) = √(MS_Error ÷ r) &nbsp;|&nbsp; SE(d) = √(2·MS_Error ÷ r) &nbsp;|&nbsp; CD (LSD) = SE(d) × t_(α/2, df_err) &nbsp;|&nbsp; CV (%) = (√MS_Error ÷ Grand Mean) × 100</div>
      </div>

      <form id="scAnovaForm" class="space-y-4" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Experimental Design</span>
            <select id="scAnovaDesign" name="design" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white font-semibold">
              <option value="CRD" ${inp.design === "CRD" ? "selected" : ""}>CRD — Completely Randomized Design (One-Way ANOVA)</option>
              <option value="RBD" ${inp.design === "RBD" ? "selected" : ""}>RBD / RCBD — Randomized Block Design (Two-Way ANOVA)</option>
            </select>
          </label>
          <label class="block">
            <span class="text-xs font-bold text-[#14532D]">Significance Level (α)</span>
            <select id="scAnovaAlpha" name="alpha" class="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CDE0D3] text-sm bg-white font-semibold">
              <option value="0.05" ${String(inp.alpha) === "0.05" ? "selected" : ""}>α = 0.05 (5% Significance Level — Standard)</option>
              <option value="0.01" ${String(inp.alpha) === "0.01" ? "selected" : ""}>α = 0.01 (1% Highly Significant Level)</option>
            </select>
          </label>
        </div>

        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-extrabold text-[#14532D]">
              Treatments / Genotypes &amp; Replicate Observations (comma or space separated)
            </span>
            <button type="button" data-sc-anova-add-row="1" class="px-3 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
              + Add Treatment / Genotype
            </button>
          </div>
          ${inp.design === "RBD" ? `
            <p class="text-[11px] text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2">
              <strong>RBD Note:</strong> Enter observations in block order (R1, R2, R3...) with the exact same number of replications in every row.
            </p>
          ` : ""}
          <div class="space-y-2">
            ${inp.treatments.map((t, idx) => `
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-2xl bg-[#F8FBF9] border border-[#DCEAE0] p-2.5">
                <div class="sm:col-span-4">
                  <label class="sr-only" for="scAnovaName_${idx}">Treatment ${idx + 1} Name</label>
                  <input
                    id="scAnovaName_${idx}"
                    data-sc-anova-name="${idx}"
                    type="text"
                    value="${escapeHtml(t.name)}"
                    placeholder="Treatment / Genotype ${idx + 1}"
                    class="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CDE0D3] text-xs sm:text-sm font-semibold bg-white"
                  />
                </div>
                <div class="${inp.treatments.length > 2 ? "sm:col-span-7" : "sm:col-span-8"}">
                  <label class="sr-only" for="scAnovaVals_${idx}">Replicate observations for ${escapeHtml(t.name)}</label>
                  <input
                    id="scAnovaVals_${idx}"
                    data-sc-anova-vals="${idx}"
                    type="text"
                    value="${escapeHtml(t.rawValues)}"
                    placeholder="Replicate values, e.g. 4.2, 4.5, 4.1, 4.4"
                    class="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CDE0D3] text-xs sm:text-sm font-mono bg-white"
                  />
                </div>
                ${inp.treatments.length > 2 ? `
                  <div class="sm:col-span-1 flex justify-end">
                    <button type="button" data-sc-anova-del-row="${idx}" aria-label="Remove row ${idx + 1}" class="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold">✕</button>
                  </div>
                ` : ""}
              </div>
            `).join("")}
          </div>
        </div>

        <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-extrabold transition-colors">
          ${bn ? "ANOVA টেবিল ও ব্যাখ্যা নির্ণয় করুন" : "Run ANOVA Calculation & Interpretation"}
        </button>
      </form>

      ${!evalRes ? renderEmptyResultPrompt("Enter numeric replicate observations for at least 2 treatments/genotypes above — or click a Classroom Sample button — then click Run ANOVA.") : (!evalRes.ok ? renderValidationAlert(evalRes.errors, bn) : `
        <div data-sc-result="ANOVA" class="space-y-4 pt-3 border-t border-indigo-100">
          <!-- Decision Banner -->
          <div class="rounded-2xl border p-4 space-y-1.5 ${evalRes.results.isSignificant ? "bg-emerald-50 border-emerald-300 text-emerald-950" : "bg-amber-50 border-amber-300 text-amber-950"}">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${evalRes.results.isSignificant ? "bg-emerald-700 text-white" : "bg-amber-700 text-white"}">
                ${evalRes.results.isSignificant ? "Statistically Significant (Reject H₀)" : "Non-Significant (Fail to Reject H₀)"}
              </span>
              <span class="text-xs font-extrabold">
                ${escapeHtml(evalRes.results.design)} • α = ${evalRes.results.alpha} • F = ${Number.isFinite(evalRes.results.fTreatment) ? evalRes.results.fTreatment.toFixed(3) : "∞"} • p = ${evalRes.results.pTreatment < 0.0001 ? "< 0.0001" : evalRes.results.pTreatment.toFixed(4)}
              </span>
            </div>
            <p class="text-xs sm:text-sm leading-relaxed">${escapeHtml(evalRes.interpretation)}</p>
          </div>

          <!-- ANOVA Table -->
          <div class="overflow-x-auto rounded-2xl border border-[#CDE0D3]">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-[#14532D] text-white">
                <tr>
                  <th class="px-3 py-2.5 font-extrabold">Source of Variation</th>
                  <th class="px-3 py-2.5 font-extrabold text-right">df</th>
                  <th class="px-3 py-2.5 font-extrabold text-right">SS</th>
                  <th class="px-3 py-2.5 font-extrabold text-right">MS</th>
                  <th class="px-3 py-2.5 font-extrabold text-right">F_calc</th>
                  <th class="px-3 py-2.5 font-extrabold text-right">F_crit (${evalRes.results.alpha})</th>
                  <th class="px-3 py-2.5 font-extrabold text-right">p-value</th>
                  <th class="px-3 py-2.5 font-extrabold">Result</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E2EFE6] bg-white">
                ${evalRes.results.rows.map((row) => `
                  <tr class="${row.source.startsWith("Treatments") ? "bg-[#F4FAF6] font-bold" : ""}">
                    <td class="px-3 py-2.5 font-bold text-[#0F172A]">${escapeHtml(row.source)}</td>
                    <td class="px-3 py-2.5 text-right font-mono">${row.df}</td>
                    <td class="px-3 py-2.5 text-right font-mono">${row.ss.toFixed(4)}</td>
                    <td class="px-3 py-2.5 text-right font-mono">${row.ms !== null ? row.ms.toFixed(4) : "—"}</td>
                    <td class="px-3 py-2.5 text-right font-mono">${row.fCalc !== null ? (Number.isFinite(row.fCalc) ? row.fCalc.toFixed(4) : "∞") : "—"}</td>
                    <td class="px-3 py-2.5 text-right font-mono">${row.fCrit !== null ? row.fCrit.toFixed(4) : "—"}</td>
                    <td class="px-3 py-2.5 text-right font-mono">${row.pValue !== null ? (row.pValue < 0.0001 ? "< 0.0001" : row.pValue.toFixed(4)) : "—"}</td>
                    <td class="px-3 py-2.5 text-[11px] font-extrabold ${row.sigLabel.includes("Significant") ? "text-emerald-800" : "text-slate-600"}">${escapeHtml(row.sigLabel)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <!-- Biometrical Summary Metrics -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <div class="text-[10px] font-bold text-slate-600">Grand Mean (X̄)</div>
              <div class="text-sm font-extrabold text-[#0F172A] mt-0.5">${evalRes.results.grandMean.toFixed(3)}</div>
            </div>
            <div class="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <div class="text-[10px] font-bold text-slate-600">Correction Factor</div>
              <div class="text-sm font-extrabold text-[#0F172A] mt-0.5">${evalRes.results.correctionFactor.toFixed(2)}</div>
            </div>
            <div class="rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] p-3">
              <div class="text-[10px] font-bold text-[#15803D]">CV (%)</div>
              <div class="text-sm font-extrabold text-[#14532D] mt-0.5">${evalRes.results.cvPct !== null ? `${evalRes.results.cvPct.toFixed(2)}%` : "—"}</div>
            </div>
            <div class="rounded-xl bg-indigo-50 border border-indigo-200 p-3">
              <div class="text-[10px] font-bold text-indigo-800">SE(m)</div>
              <div class="text-sm font-extrabold text-indigo-950 mt-0.5">${evalRes.results.seMean !== null ? evalRes.results.seMean.toFixed(4) : "Unequal n"}</div>
            </div>
            <div class="rounded-xl bg-indigo-50 border border-indigo-200 p-3">
              <div class="text-[10px] font-bold text-indigo-800">SE(d)</div>
              <div class="text-sm font-extrabold text-indigo-950 mt-0.5">${evalRes.results.seDiff !== null ? evalRes.results.seDiff.toFixed(4) : "Unequal n"}</div>
            </div>
            <div class="rounded-xl bg-amber-50 border border-amber-200 p-3">
              <div class="text-[10px] font-bold text-amber-800">CD / LSD (${Math.round(evalRes.results.alpha * 100)}%)</div>
              <div class="text-sm font-extrabold text-amber-950 mt-0.5">${evalRes.results.cd !== null ? evalRes.results.cd.toFixed(4) : "Unequal n"}</div>
            </div>
          </div>

          <!-- Treatment Means Summary -->
          <div class="rounded-2xl border border-[#DCEAE0] bg-[#F8FBF9] p-3.5 space-y-2">
            <div class="text-xs font-extrabold text-[#14532D]">Treatment / Genotype Means Summary (N = ${evalRes.results.N})</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              ${evalRes.results.groupStats.map((g) => `
                <div class="rounded-xl bg-white border border-[#DCEAE0] p-2.5 text-xs">
                  <div class="font-extrabold text-[#0F172A] truncate">${escapeHtml(g.name)}</div>
                  <div class="text-[#15803D] font-bold mt-0.5">Mean: ${g.mean.toFixed(3)}</div>
                  <div class="text-[11px] text-[#64748B]">n = ${g.n} • SD = ${g.sd.toFixed(3)} • Σ = ${g.sum.toFixed(2)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `)}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// MAIN EXPORT: ISOLATED STUDENT AGRI-LEARNING CALCULATOR PAGE
// ----------------------------------------------------------------------------
export function renderStudentCalculatorView(state) {
  const sc = state.studentCalculator || createInitialStudentCalculatorState();
  const bn = state.lang === "bn";
  const activeCat = sc.activeCategory === "GENETIC" ? "GENETIC" : "AGRONOMIC";
  const activeAgro = sc.activeAgroTool || "PLANT_SEED";

  const agroTools = [
    {
      key: "PLANT_SEED",
      title: bn ? "উদ্ভিদ সংখ্যা ও বীজের হার" : "Plant Population & Seed Rate",
      subtitle: "Spacing, test wt, germination & purity",
      accent: "emerald"
    },
    {
      key: "FERTILIZER",
      title: bn ? "সারের পরিমাণ (NPK)" : "Fertilizer Requirement",
      subtitle: "ICAR N:P₂O₅:K₂O to DAP/SSP, Urea & MOP",
      accent: "lime"
    },
    {
      key: "IRRIGATION",
      title: bn ? "সেচ ও মৃত্তিকার আর্দ্রতা" : "Irrigation & Soil Moisture",
      subtitle: "TAW, depletion %, NIR, GIR & water volume",
      accent: "sky"
    },
    {
      key: "NUE_YIELD",
      title: bn ? "পুষ্টি দক্ষতা (NUE) ও ফলন" : "Nutrient Use Efficiency & Yield",
      subtitle: "PFP, AE, RE%, PE, IUE & Harvest Index",
      accent: "teal"
    }
  ];

  return `
    <div data-module="student-calculator" class="space-y-4 animate-fade-up">
      <!-- Isolated Student Calculator Header -->
      <section class="gv-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#D9EAE0]">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold uppercase tracking-wider">
            Student Zone • Practical &amp; Exam Lab
          </span>
          <h2 class="font-display text-xl sm:text-2xl font-bold text-[#14532D] mt-1">
            ${bn ? "শিক্ষার্থী কৃষি-শিক্ষণ ক্যালকুলেটর" : "Student Agri-Learning Calculator"}
          </h2>
          <p class="text-xs sm:text-sm text-[#475569]">
            ${bn
              ? "B.Sc. Agriculture প্র্যাক্টিক্যাল ও পরীক্ষার জন্য দুটি প্রধান বিভাগ: অ্যাগ্রোনমিক ক্যালকুলেটর এবং জেনেটিক (ANOVA) ক্যালকুলেটর।"
              : "Organized into Agronomic Calculator (4 tools) and Genetic Calculator (ANOVA) for B.Sc. Agriculture practicals & exams."}
          </p>
        </div>
      </section>

      <!-- Two Main Calculator Category Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="Student Calculator Categories">
        <button
          type="button"
          role="tab"
          aria-selected="${activeCat === "AGRONOMIC" ? "true" : "false"}"
          data-sc-category="AGRONOMIC"
          class="text-left rounded-2xl p-4 border-2 transition-all ${
            activeCat === "AGRONOMIC"
              ? "bg-gradient-to-br from-[#ECFDF5] to-white border-[#15803D] shadow-sm"
              : "bg-white border-[#D9EAE0] hover:border-[#86EFAC]"
          }"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold">Category A</span>
            <span class="text-[11px] font-extrabold text-[#15803D]">4 Tools</span>
          </div>
          <div class="text-base font-extrabold text-[#14532D] mt-2">
            ${bn ? "অ্যাগ্রোনমিক ক্যালকুলেটর (Agronomic Calculator)" : "Agronomic Calculator"}
          </div>
          <p class="text-xs text-[#475569] mt-0.5">
            Plant Population &amp; Seed Rate • Fertilizer Requirement • Irrigation &amp; Soil Moisture • NUE &amp; Yield
          </p>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected="${activeCat === "GENETIC" ? "true" : "false"}"
          data-sc-category="GENETIC"
          class="text-left rounded-2xl p-4 border-2 transition-all ${
            activeCat === "GENETIC"
              ? "bg-gradient-to-br from-indigo-50 to-white border-indigo-600 shadow-sm"
              : "bg-white border-[#D9EAE0] hover:border-indigo-300"
          }"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-700 text-white text-[10px] font-extrabold">Category B</span>
            <span class="text-[11px] font-extrabold text-indigo-700">CRD &amp; RBD</span>
          </div>
          <div class="text-base font-extrabold text-[#14532D] mt-2">
            ${bn ? "জেনেটিক ক্যালকুলেটর (Genetic Calculator)" : "Genetic Calculator"}
          </div>
          <p class="text-xs text-[#475569] mt-0.5">
            ANOVA (Analysis of Variance) with F-test, exact p-value, F_crit, CD (LSD), SE(m), SE(d), CV% &amp; interpretation
          </p>
        </button>
      </div>

      ${activeCat === "AGRONOMIC" ? `
        <!-- 4 Clearly Identifiable Agronomic Tool Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5" data-sc-agro-cards="1">
          ${agroTools.map((tool, idx) => {
            const isActive = activeAgro === tool.key;
            return `
              <button
                type="button"
                data-sc-agro-tool="${tool.key}"
                class="text-left rounded-2xl p-3.5 border-2 transition-all ${
                  isActive
                    ? "bg-[#14532D] border-[#14532D] text-white shadow-sm"
                    : "bg-white border-[#D9EAE0] hover:border-[#15803D] text-[#0F172A]"
                }"
              >
                <div class="text-[10px] font-extrabold uppercase tracking-wider ${isActive ? "text-[#DCFCE7]" : "text-[#15803D]"}">
                  Tool ${idx + 1}
                </div>
                <div class="text-xs sm:text-sm font-extrabold mt-0.5 leading-snug">${escapeHtml(tool.title)}</div>
                <div class="text-[11px] mt-1 leading-snug ${isActive ? "text-emerald-100" : "text-[#475569]"}">${escapeHtml(tool.subtitle)}</div>
              </button>
            `;
          }).join("")}
        </div>

        ${activeAgro === "PLANT_SEED" ? renderPlantSeedToolCard(sc, bn) : ""}
        ${activeAgro === "FERTILIZER" ? renderFertilizerToolCard(sc, bn) : ""}
        ${activeAgro === "IRRIGATION" ? renderIrrigationToolCard(sc, bn) : ""}
        ${activeAgro === "NUE_YIELD" ? renderNueYieldToolCard(sc, bn) : ""}
      ` : `
        <!-- Genetic Calculator: ANOVA Tool Card -->
        ${renderAnovaToolCard(sc, bn)}
      `}
    </div>
  `;
}

// ----------------------------------------------------------------------------
// EVENT BINDINGS (STUDENT CALCULATOR ONLY)
// ----------------------------------------------------------------------------
export function bindStudentCalculatorEvents({ state, renderActiveView }) {
  const ensureSc = () => {
    if (!state.studentCalculator) state.studentCalculator = createInitialStudentCalculatorState();
    return state.studentCalculator;
  };

  document.addEventListener("click", (e) => {
    const target = e.target.closest([
      "[data-sc-category]",
      "[data-sc-agro-tool]",
      "[data-sc-preset-ps]",
      "[data-sc-preset-fert]",
      "[data-sc-preset-irr]",
      "[data-sc-preset-nue]",
      "[data-sc-preset-anova]",
      "[data-sc-reset]",
      "[data-sc-anova-add-row]",
      "[data-sc-anova-del-row]"
    ].join(", "));
    if (!target) return;

    const sc = ensureSc();

    if (target.dataset.scCategory) {
      sc.activeCategory = target.dataset.scCategory === "GENETIC" ? "GENETIC" : "AGRONOMIC";
      renderActiveView();
      return;
    }

    if (target.dataset.scAgroTool) {
      sc.activeAgroTool = target.dataset.scAgroTool;
      renderActiveView();
      return;
    }

    if (target.dataset.scPresetPs) {
      if (target.dataset.scPresetPs === "maize") {
        sc.plantSeed = {
          areaValue: "1",
          unitKey: "HECTARE",
          rowSpacingCm: "60",
          plantSpacingCm: "25",
          testWeightG: "250",
          germinationPct: "90",
          purityPct: "98",
          seedsPerHill: "1",
          submitted: true
        };
      } else {
        sc.plantSeed = {
          areaValue: "1",
          unitKey: "HECTARE",
          rowSpacingCm: "20",
          plantSpacingCm: "15",
          testWeightG: "24",
          germinationPct: "85",
          purityPct: "98",
          seedsPerHill: "2",
          submitted: true
        };
      }
      renderActiveView();
      return;
    }

    if (target.dataset.scPresetFert) {
      const crop = CROP_PRESETS.find((c) => c.id === target.dataset.scPresetFert);
      if (crop) {
        sc.fertilizer = {
          ...sc.fertilizer,
          areaValue: sc.fertilizer.areaValue || "1",
          nPerHa: String(crop.npkPerHa.n),
          pPerHa: String(crop.npkPerHa.p),
          kPerHa: String(crop.npkPerHa.k),
          submitted: true
        };
        renderActiveView();
      }
      return;
    }

    if (target.dataset.scPresetIrr) {
      sc.irrigation = {
        fieldCapacityPct: "24",
        wiltingPointPct: "10",
        currentMoisturePct: "16",
        bulkDensity: "1.45",
        rootDepthCm: "60",
        areaHa: "1",
        efficiencyPct: "70",
        dischargeLps: "10",
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (target.dataset.scPresetNue) {
      sc.nueYield = {
        treatedYieldKgHa: "5400",
        controlYieldKgHa: "3200",
        nutrientAppliedKgHa: "120",
        biologicalYieldKgHa: "12000",
        uptakeTreatedKgHa: "112",
        uptakeControlKgHa: "58",
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (target.dataset.scPresetAnova) {
      const mode = target.dataset.scPresetAnova === "rbd" ? "RBD" : "CRD";
      sc.anova = {
        design: mode,
        alpha: "0.05",
        treatments: mode === "RBD"
          ? [
              { name: "Genotype G1 (Check)", rawValues: "4.1, 4.3, 4.0, 4.2" },
              { name: "Genotype G2", rawValues: "4.9, 5.1, 4.8, 5.0" },
              { name: "Genotype G3", rawValues: "5.4, 5.7, 5.5, 5.6" },
              { name: "Genotype G4", rawValues: "4.5, 4.7, 4.4, 4.6" }
            ]
          : [
              { name: "Variety V1", rawValues: "38.5, 40.2, 39.1, 37.8" },
              { name: "Variety V2", rawValues: "44.0, 45.3, 43.7, 44.8" },
              { name: "Variety V3", rawValues: "49.2, 50.6, 48.9, 51.1" },
              { name: "Variety V4", rawValues: "41.5, 42.1, 40.9, 41.8" }
            ],
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (target.dataset.scReset) {
      const key = target.dataset.scReset;
      const fresh = createInitialStudentCalculatorState();
      if (fresh[key]) {
        sc[key] = fresh[key];
        renderActiveView();
      }
      return;
    }

    if (target.dataset.scAnovaAddRow) {
      if (sc.anova.treatments.length < 15) {
        const n = sc.anova.treatments.length + 1;
        sc.anova.treatments.push({ name: `Variety V${n} (T${n})`, rawValues: "" });
        sc.anova.submitted = false;
        renderActiveView();
      }
      return;
    }

    if (target.dataset.scAnovaDelRow !== undefined) {
      const idx = parseInt(target.dataset.scAnovaDelRow, 10);
      if (Number.isInteger(idx) && sc.anova.treatments.length > 2) {
        sc.anova.treatments.splice(idx, 1);
        sc.anova.submitted = false;
        renderActiveView();
      }
    }
  });

  // Keep ANOVA row edits & selects synced in state without full re-render on every keystroke
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el) return;
    const sc = ensureSc();
    if (el.dataset.scAnovaName !== undefined) {
      const idx = parseInt(el.dataset.scAnovaName, 10);
      if (sc.anova.treatments[idx]) sc.anova.treatments[idx].name = el.value;
    } else if (el.dataset.scAnovaVals !== undefined) {
      const idx = parseInt(el.dataset.scAnovaVals, 10);
      if (sc.anova.treatments[idx]) sc.anova.treatments[idx].rawValues = el.value;
    }
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!el) return;
    const sc = ensureSc();
    if (el.id === "scAnovaDesign") {
      sc.anova.design = el.value === "RBD" ? "RBD" : "CRD";
      renderActiveView();
    } else if (el.id === "scAnovaAlpha") {
      sc.anova.alpha = el.value === "0.01" ? "0.01" : "0.05";
      if (sc.anova.submitted) renderActiveView();
    }
  });

  // Form submissions (read exact user values, validate & calculate)
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || !form.id) return;
    const sc = ensureSc();

    if (form.id === "scPlantSeedForm") {
      e.preventDefault();
      const fd = new FormData(form);
      sc.plantSeed = {
        areaValue: String(fd.get("areaValue") ?? "").trim(),
        unitKey: String(fd.get("unitKey") ?? "HECTARE"),
        rowSpacingCm: String(fd.get("rowSpacingCm") ?? "").trim(),
        plantSpacingCm: String(fd.get("plantSpacingCm") ?? "").trim(),
        testWeightG: String(fd.get("testWeightG") ?? "").trim(),
        germinationPct: String(fd.get("germinationPct") ?? "").trim(),
        purityPct: String(fd.get("purityPct") ?? "").trim(),
        seedsPerHill: String(fd.get("seedsPerHill") ?? "1").trim() || "1",
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (form.id === "scFertilizerForm") {
      e.preventDefault();
      const fd = new FormData(form);
      sc.fertilizer = {
        areaValue: String(fd.get("areaValue") ?? "").trim(),
        unitKey: String(fd.get("unitKey") ?? "HECTARE"),
        pSource: String(fd.get("pSource") ?? "DAP"),
        nPerHa: String(fd.get("nPerHa") ?? "").trim(),
        pPerHa: String(fd.get("pPerHa") ?? "").trim(),
        kPerHa: String(fd.get("kPerHa") ?? "").trim(),
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (form.id === "scIrrigationForm") {
      e.preventDefault();
      const fd = new FormData(form);
      sc.irrigation = {
        fieldCapacityPct: String(fd.get("fieldCapacityPct") ?? "").trim(),
        wiltingPointPct: String(fd.get("wiltingPointPct") ?? "").trim(),
        currentMoisturePct: String(fd.get("currentMoisturePct") ?? "").trim(),
        bulkDensity: String(fd.get("bulkDensity") ?? "").trim(),
        rootDepthCm: String(fd.get("rootDepthCm") ?? "").trim(),
        areaHa: String(fd.get("areaHa") ?? "").trim(),
        efficiencyPct: String(fd.get("efficiencyPct") ?? "").trim(),
        dischargeLps: String(fd.get("dischargeLps") ?? "").trim(),
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (form.id === "scNueForm") {
      e.preventDefault();
      const fd = new FormData(form);
      sc.nueYield = {
        treatedYieldKgHa: String(fd.get("treatedYieldKgHa") ?? "").trim(),
        controlYieldKgHa: String(fd.get("controlYieldKgHa") ?? "").trim(),
        nutrientAppliedKgHa: String(fd.get("nutrientAppliedKgHa") ?? "").trim(),
        biologicalYieldKgHa: String(fd.get("biologicalYieldKgHa") ?? "").trim(),
        uptakeTreatedKgHa: String(fd.get("uptakeTreatedKgHa") ?? "").trim(),
        uptakeControlKgHa: String(fd.get("uptakeControlKgHa") ?? "").trim(),
        submitted: true
      };
      renderActiveView();
      return;
    }

    if (form.id === "scAnovaForm") {
      e.preventDefault();
      const fd = new FormData(form);
      sc.anova.design = String(fd.get("design") ?? "CRD") === "RBD" ? "RBD" : "CRD";
      sc.anova.alpha = String(fd.get("alpha") ?? "0.05") === "0.01" ? "0.01" : "0.05";
      sc.anova.treatments = sc.anova.treatments.map((t, idx) => ({
        name: (document.getElementById(`scAnovaName_${idx}`)?.value ?? t.name).trim() || `T${idx + 1}`,
        rawValues: (document.getElementById(`scAnovaVals_${idx}`)?.value ?? t.rawValues).trim()
      }));
      sc.anova.submitted = true;
      renderActiveView();
    }
  });
}
