// ============================================================================
// GURU JI VISION — STUDENT AGRI-LEARNING CALCULATOR ENGINE (STUDENT ZONE ONLY)
// ============================================================================
// Strictly separated from Farmer Zone calculators (assets/js/calculators.js).
// Category A — Agronomic Calculator:
//   1. Plant Population & Seed Rate
//   2. Fertilizer Requirement (DAP / SSP + Urea + MOP)
//   3. Irrigation & Soil Moisture (TAW, Depletion, NIR, GIR, Volume & Time)
//   4. Nutrient Use Efficiency & Yield (PFP, AE, RE, PE, IUE, Harvest Index)
// Category B — Genetic Calculator:
//   1. ANOVA (Analysis of Variance — CRD One-Way & RBD Two-Way with exact
//      F-distribution p-value, F_crit, SE(m), SE(d), CD/LSD & CV%)
// ============================================================================

import { AREA_UNITS } from "./config.js";

export const STUDENT_AREA_UNITS = {
  ...AREA_UNITS,
  SQ_METER: { id: "SQ_METER", labelEn: "Square Meter (m²)", hectaresPerUnit: 0.0001 }
};

function parseNum(raw) {
  if (raw === "" || raw === null || raw === undefined) return NaN;
  const n = Number(String(raw).trim());
  return Number.isFinite(n) ? n : NaN;
}

// ============================================================================
// A1. PLANT POPULATION & SEED RATE CALCULATOR
// ============================================================================
export function computeStudentPlantSeed({
  areaValue,
  unitKey = "HECTARE",
  rowSpacingCm,
  plantSpacingCm,
  testWeightG,
  germinationPct,
  purityPct,
  seedsPerHill = 1
} = {}) {
  const errors = [];
  const area = parseNum(areaValue);
  const rowCm = parseNum(rowSpacingCm);
  const plantCm = parseNum(plantSpacingCm);
  const testWt = parseNum(testWeightG);
  const germ = parseNum(germinationPct);
  const purity = parseNum(purityPct);
  const perHill = parseNum(seedsPerHill);

  if (!(area > 0)) errors.push("Field area must be greater than 0.");
  if (!(rowCm > 0)) errors.push("Row-to-row spacing (cm) must be greater than 0.");
  if (!(plantCm > 0)) errors.push("Plant-to-plant spacing (cm) must be greater than 0.");
  if (!(testWt > 0)) errors.push("1000-seed test weight (g) must be greater than 0.");
  if (!(germ > 0 && germ <= 100)) errors.push("Germination (%) must be between 1 and 100.");
  if (!(purity > 0 && purity <= 100)) errors.push("Physical purity (%) must be between 1 and 100.");
  if (!(perHill >= 1 && perHill <= 10)) errors.push("Seeds per hill must be between 1 and 10.");

  if (errors.length) return { ok: false, errors };

  const unit = STUDENT_AREA_UNITS[unitKey] || STUDENT_AREA_UNITS.HECTARE;
  const areaHa = area * unit.hectaresPerUnit;
  const areaSqM = areaHa * 10000;
  const rowM = rowCm / 100;
  const plantM = plantCm / 100;
  const areaPerPlantSqM = rowM * plantM;

  const plantPopulation = areaSqM / areaPerPlantSqM;
  const plantsPerHa = 10000 / areaPerPlantSqM;
  const realValuePct = (purity * germ) / 100;

  const grossSeedsNeeded = (plantPopulation * perHill) / ((germ / 100) * (purity / 100));
  const seedRateKg = (grossSeedsNeeded / 1000) * (testWt / 1000);
  const seedRateKgPerHa = areaHa > 0 ? seedRateKg / areaHa : 0;

  const qualityNote = realValuePct >= 75
    ? `Real Value of Seed is ${realValuePct.toFixed(1)}% (meets typical Indian Minimum Seed Certification benchmark of ≥ 75%).`
    : `Real Value of Seed is ${realValuePct.toFixed(1)}% (< 75% IMSCS threshold); seed rate has been adjusted upward to compensate for lower viability/purity.`;

  return {
    ok: true,
    errors: [],
    results: {
      areaHa,
      areaSqM,
      areaPerPlantSqM,
      plantPopulation: Math.round(plantPopulation),
      plantsPerHa: Math.round(plantsPerHa),
      realValuePct,
      seedRateKg,
      seedRateKgPerHa
    },
    interpretation: qualityNote
  };
}

// ============================================================================
// A2. FERTILIZER REQUIREMENT CALCULATOR (ICAR NPK — DAP / SSP ROUTES)
// ============================================================================
export function computeStudentFertilizer({
  areaValue,
  unitKey = "HECTARE",
  nPerHa,
  pPerHa,
  kPerHa,
  pSource = "DAP" // "DAP" | "SSP"
} = {}) {
  const errors = [];
  const area = parseNum(areaValue);
  const n = parseNum(nPerHa);
  const p = parseNum(pPerHa);
  const k = parseNum(kPerHa);

  if (!(area > 0)) errors.push("Field area must be greater than 0.");
  if (Number.isNaN(n) || n < 0) errors.push("Nitrogen (N) dose must be 0 or greater.");
  if (Number.isNaN(p) || p < 0) errors.push("Phosphorus (P₂O₅) dose must be 0 or greater.");
  if (Number.isNaN(k) || k < 0) errors.push("Potassium (K₂O) dose must be 0 or greater.");
  if (errors.length === 0 && n === 0 && p === 0 && k === 0) {
    errors.push("Enter at least one nutrient dose (N, P₂O₅, or K₂O) greater than 0.");
  }

  if (errors.length) return { ok: false, errors };

  const unit = STUDENT_AREA_UNITS[unitKey] || STUDENT_AREA_UNITS.HECTARE;
  const areaHa = area * unit.hectaresPerUnit;
  const targetN = n * areaHa;
  const targetP = p * areaHa;
  const targetK = k * areaHa;

  // DAP (18% N, 46% P2O5) + Urea (46% N, 45 kg/bag) + MOP (60% K2O, 50 kg/bag)
  const dapKg = targetP > 0 ? targetP / 0.46 : 0;
  const nFromDapKg = dapKg * 0.18;
  const remainingNForUrea = Math.max(0, targetN - nFromDapKg);
  const nExcessFromDap = Math.max(0, nFromDapKg - targetN);
  const ureaWithDapKg = remainingNForUrea / 0.46;

  // SSP (16% P2O5, ~11% S, 50 kg/bag) + Urea (46% N) + MOP (60% K2O)
  const sspKg = targetP > 0 ? targetP / 0.16 : 0;
  const sulphurFromSspKg = sspKg * 0.11;
  const ureaWithSspKg = targetN / 0.46;

  const mopKg = targetK > 0 ? targetK / 0.60 : 0;
  const useSsp = pSource === "SSP";

  let interpretation = "";
  if (useSsp) {
    interpretation = `SSP supplies 16% P₂O₅ plus ~${sulphurFromSspKg.toFixed(1)} kg Sulphur (beneficial for oilseeds, pulses & calcareous soils). Apply full SSP & MOP as basal dose and split Urea according to crop stage.`;
  } else if (nExcessFromDap > 0.05) {
    interpretation = `Note: Required DAP (${dapKg.toFixed(1)} kg) already supplies ${nFromDapKg.toFixed(1)} kg N, exceeding the target N (${targetN.toFixed(1)} kg) by ${nExcessFromDap.toFixed(1)} kg. No additional Urea is required; consider SSP if lower N is desired.`;
  } else {
    interpretation = `DAP (${dapKg.toFixed(1)} kg) contributes ${nFromDapKg.toFixed(1)} kg N; the remaining ${remainingNForUrea.toFixed(1)} kg N is supplied by ${ureaWithDapKg.toFixed(1)} kg Urea (${(ureaWithDapKg / 45).toFixed(2)} standard 45-kg bags).`;
  }

  return {
    ok: true,
    errors: [],
    results: {
      areaHa,
      targetN,
      targetP,
      targetK,
      pSource: useSsp ? "SSP" : "DAP",
      primaryPName: useSsp ? "SSP (16% P₂O₅)" : "DAP (18-46-0)",
      primaryPKg: useSsp ? sspKg : dapKg,
      primaryPBags: (useSsp ? sspKg : dapKg) / 50,
      ureaKg: useSsp ? ureaWithSspKg : ureaWithDapKg,
      ureaBags45Kg: (useSsp ? ureaWithSspKg : ureaWithDapKg) / 45,
      mopKg,
      mopBags50Kg: mopKg / 50,
      nFromDapKg,
      remainingNForUrea,
      nExcessFromDap,
      sulphurFromSspKg,
      altDapKg: dapKg,
      altSspKg: sspKg
    },
    interpretation
  };
}

// ============================================================================
// A3. IRRIGATION & SOIL MOISTURE CALCULATOR
// ============================================================================
export function computeStudentIrrigation({
  fieldCapacityPct,
  wiltingPointPct,
  currentMoisturePct,
  bulkDensity,
  rootDepthCm,
  areaHa,
  efficiencyPct,
  dischargeLps = ""
} = {}) {
  const errors = [];
  const fc = parseNum(fieldCapacityPct);
  const pwp = parseNum(wiltingPointPct);
  const curr = parseNum(currentMoisturePct);
  const bd = parseNum(bulkDensity);
  const depth = parseNum(rootDepthCm);
  const area = parseNum(areaHa);
  const ea = parseNum(efficiencyPct);
  const qRaw = String(dischargeLps ?? "").trim();
  const q = qRaw === "" ? null : parseNum(qRaw);

  if (!(fc > 0 && fc <= 80)) errors.push("Field Capacity (FC %) must be between 1 and 80.");
  if (Number.isNaN(pwp) || pwp < 0 || pwp >= 80) errors.push("Permanent Wilting Point (PWP %) must be between 0 and 80.");
  if (!Number.isNaN(fc) && !Number.isNaN(pwp) && fc <= pwp) errors.push("Field Capacity (FC %) must be strictly greater than Permanent Wilting Point (PWP %).");
  if (Number.isNaN(curr) || curr < 0 || curr > 100) errors.push("Current Soil Moisture (%) must be between 0 and 100.");
  if (!(bd >= 0.5 && bd <= 2.2)) errors.push("Soil Bulk Density (g/cm³) should be between 0.5 and 2.2.");
  if (!(depth > 0 && depth <= 300)) errors.push("Effective Root Zone Depth (cm) must be between 1 and 300.");
  if (!(area > 0)) errors.push("Irrigated Area (ha) must be greater than 0.");
  if (!(ea > 0 && ea <= 100)) errors.push("Irrigation Application Efficiency (%) must be between 1 and 100.");
  if (q !== null && !(q > 0)) errors.push("Optional Pump/Channel Discharge (L/s) must be greater than 0.");

  if (errors.length) return { ok: false, errors };

  // Soil Physics: Depth of water (mm) = ((theta_1 - theta_2)/100) * Bd * D(cm) * 10
  const tawMm = ((fc - pwp) / 100) * bd * depth * 10;
  const availableNowMm = Math.max(0, ((curr - pwp) / 100) * bd * depth * 10);
  const rawDepletionPct = ((fc - curr) / (fc - pwp)) * 100;
  const depletionPct = Math.max(0, rawDepletionPct);
  const nirMm = Math.max(0, ((fc - curr) / 100) * bd * depth * 10);
  const girMm = nirMm / (ea / 100);
  const waterVolumeM3 = girMm * area * 10; // 1 mm over 1 ha = 10 m^3
  const waterVolumeLitres = waterVolumeM3 * 1000;
  const irrigationHours = q ? waterVolumeLitres / (q * 3600) : null;

  let status = "OPTIMAL";
  let interpretation = "";
  if (curr >= fc) {
    status = "SATURATED";
    interpretation = `Current soil moisture (${curr}%) is at or above Field Capacity (${fc}%). No irrigation is needed right now; ensure drainage to avoid root aeration stress.`;
  } else if (curr <= pwp) {
    status = "CRITICAL";
    interpretation = `Severe moisture stress: current moisture (${curr}%) is at or below Permanent Wilting Point (${pwp}%). Immediate irrigation of ${nirMm.toFixed(1)} mm net (${girMm.toFixed(1)} mm gross at ${ea}% efficiency) is required.`;
  } else if (depletionPct >= 50) {
    status = "IRRIGATE";
    interpretation = `Available soil moisture is ${depletionPct.toFixed(1)}% depleted (≥ 50% typical Management Allowed Depletion). Schedule irrigation now: Net ${nirMm.toFixed(1)} mm, Gross ${girMm.toFixed(1)} mm (${waterVolumeM3.toFixed(1)} m³).`;
  } else {
    status = "ADEQUATE";
    interpretation = `Available soil moisture is ${depletionPct.toFixed(1)}% depleted (< 50% MAD threshold). Soil still retains ${availableNowMm.toFixed(1)} mm of available water out of ${tawMm.toFixed(1)} mm TAW.`;
  }

  return {
    ok: true,
    errors: [],
    results: {
      tawMm,
      availableNowMm,
      depletionPct,
      nirMm,
      girMm,
      waterVolumeM3,
      waterVolumeLitres,
      irrigationHours,
      status
    },
    interpretation
  };
}

// ============================================================================
// A4. NUTRIENT USE EFFICIENCY (NUE) & YIELD CALCULATOR
// ============================================================================
export function computeStudentNueYield({
  treatedYieldKgHa,
  controlYieldKgHa,
  nutrientAppliedKgHa,
  biologicalYieldKgHa = "",
  uptakeTreatedKgHa = "",
  uptakeControlKgHa = ""
} = {}) {
  const errors = [];
  const yf = parseNum(treatedYieldKgHa);
  const y0 = parseNum(controlYieldKgHa);
  const f = parseNum(nutrientAppliedKgHa);
  const ybRaw = String(biologicalYieldKgHa ?? "").trim();
  const ufRaw = String(uptakeTreatedKgHa ?? "").trim();
  const u0Raw = String(uptakeControlKgHa ?? "").trim();

  const yb = ybRaw === "" ? null : parseNum(ybRaw);
  const uf = ufRaw === "" ? null : parseNum(ufRaw);
  const u0 = u0Raw === "" ? null : parseNum(u0Raw);

  if (Number.isNaN(yf) || yf < 0) errors.push("Fertilized / Treated Plot Yield (kg/ha) must be 0 or greater.");
  if (Number.isNaN(y0) || y0 < 0) errors.push("Unfertilized / Control Plot Yield (kg/ha) must be 0 or greater.");
  if (!(f > 0)) errors.push("Applied Nutrient Dose (kg/ha) must be greater than 0.");
  if (yb !== null && (Number.isNaN(yb) || yb <= 0)) errors.push("Total Biological Yield (kg/ha) must be greater than 0 if entered.");
  if (yb !== null && !Number.isNaN(yf) && yb < yf) errors.push("Total Biological Yield (kg/ha) cannot be less than Grain/Economic Yield.");
  if ((uf !== null && u0 === null) || (uf === null && u0 !== null)) {
    errors.push("Enter BOTH Treated Uptake (Uf) and Control Uptake (U0) to compute Recovery & Physiological Efficiency.");
  }
  if (uf !== null && (Number.isNaN(uf) || uf < 0)) errors.push("Treated Nutrient Uptake (kg/ha) must be 0 or greater.");
  if (u0 !== null && (Number.isNaN(u0) || u0 < 0)) errors.push("Control Nutrient Uptake (kg/ha) must be 0 or greater.");

  if (errors.length) return { ok: false, errors };

  const yieldGainKgHa = yf - y0;
  const yieldResponsePct = y0 > 0 ? ((yf - y0) / y0) * 100 : null;
  const pfp = yf / f; // kg yield / kg nutrient applied
  const ae = yieldGainKgHa / f; // kg yield increase / kg nutrient applied

  const rePct = (uf !== null && u0 !== null) ? ((uf - u0) / f) * 100 : null;
  const uptakeDiff = (uf !== null && u0 !== null) ? (uf - u0) : null;
  const pe = (uptakeDiff !== null && uptakeDiff > 0) ? (yieldGainKgHa / uptakeDiff) : null;
  const iue = (uf !== null && uf > 0) ? (yf / uf) : null;
  const harvestIndexPct = (yb !== null && yb > 0) ? (yf / yb) * 100 : null;

  const notes = [];
  if (yieldGainKgHa > 0) {
    notes.push(`Applied nutrient increased economic yield by ${yieldGainKgHa.toFixed(1)} kg/ha${yieldResponsePct !== null ? ` (+${yieldResponsePct.toFixed(1)}% over control)` : ""}, giving an Agronomic Efficiency (AE) of ${ae.toFixed(2)} kg grain/kg nutrient.`);
  } else if (yieldGainKgHa === 0) {
    notes.push("Treated yield equals control yield (AE = 0), indicating zero marginal yield response to the applied nutrient dose.");
  } else {
    notes.push(`Treated yield is lower than control by ${Math.abs(yieldGainKgHa).toFixed(1)} kg/ha (negative AE), suggesting possible toxicity, lodging, or non-limiting baseline soil fertility.`);
  }
  if (rePct !== null) {
    notes.push(`Apparent Recovery Efficiency (RE) is ${rePct.toFixed(1)}%${pe !== null ? ` with Physiological Efficiency (PE) = ${pe.toFixed(2)} kg/kg` : ""}.`);
  }
  if (harvestIndexPct !== null) {
    notes.push(`Harvest Index (HI) is ${harvestIndexPct.toFixed(1)}% (economic-to-biological yield partitioning).`);
  }

  return {
    ok: true,
    errors: [],
    results: {
      yieldGainKgHa,
      yieldResponsePct,
      pfp,
      ae,
      rePct,
      pe,
      iue,
      harvestIndexPct
    },
    interpretation: notes.join(" ")
  };
}

// ============================================================================
// B1. GENETIC / AGRICULTURAL STATISTICS CALCULATOR — EXACT ANOVA (CRD & RBD)
// ============================================================================

// Lanczos log-gamma approximation (accurate to ~1e-13 for x > 0)
function logGamma(z) {
  const coeffs = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const g = 7;
  const x = z - 1;
  let a = 0.99999999999980993;
  for (let i = 0; i < coeffs.length; i++) {
    a += coeffs[i] / (x + i + 1);
  }
  const t = x + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

// Continued fraction for regularized incomplete beta I_x(a, b) (Numerical Recipes betacf)
function betaContinuedFraction(x, a, b) {
  const MAX_IT = 200;
  const EPS = 3e-12;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAX_IT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

export function regularizedIncompleteBeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betaContinuedFraction(x, a, b)) / a;
  }
  return 1 - (bt * betaContinuedFraction(1 - x, b, a)) / b;
}

// Right-tail p-value P(F_{df1, df2} >= fValue)
export function fDistributionRightTailP(fValue, df1, df2) {
  if (!(df1 > 0 && df2 > 0)) return NaN;
  if (fValue <= 0) return 1;
  if (!Number.isFinite(fValue)) return 0;
  const x = df2 / (df2 + df1 * fValue);
  return Math.min(1, Math.max(0, regularizedIncompleteBeta(x, df2 / 2, df1 / 2)));
}

// Exact upper-tail critical F value via bisection
export function fDistributionCritical(alpha, df1, df2) {
  if (!(alpha > 0 && alpha < 1 && df1 > 0 && df2 > 0)) return NaN;
  let lo = 0;
  let hi = 1;
  while (fDistributionRightTailP(hi, df1, df2) > alpha && hi < 1e8) {
    hi *= 2;
  }
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (fDistributionRightTailP(mid, df1, df2) > alpha) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// Two-tailed critical Student-t value: t_{alpha/2, df} = sqrt(F_{alpha, 1, df})
export function studentTCriticalTwoTail(alpha, df) {
  if (!(alpha > 0 && alpha < 1 && df > 0)) return NaN;
  return Math.sqrt(fDistributionCritical(alpha, 1, df));
}

export function parseAnovaSeries(rawText = "") {
  const cleaned = String(rawText || "").trim();
  if (!cleaned) return { ok: true, values: [] };
  const tokens = cleaned.split(/[\s,;]+/).filter(Boolean);
  const values = [];
  for (const tok of tokens) {
    const n = Number(tok);
    if (!Number.isFinite(n)) {
      return { ok: false, invalidToken: tok, values: [] };
    }
    values.push(n);
  }
  return { ok: true, values };
}

/**
 * Computes scientifically exact ANOVA for:
 * - CRD (Completely Randomized Design — One-Way ANOVA, equal or unequal replicates)
 * - RBD (Randomized Block Design — Two-Way ANOVA, equal replicates/blocks across treatments)
 */
export function computeStudentAnova({
  design = "CRD", // "CRD" | "RBD"
  alpha = 0.05,
  treatments = [] // Array<{ name: string, rawValues?: string, values?: number[] }>
} = {}) {
  const errors = [];
  const cleanDesign = design === "RBD" ? "RBD" : "CRD";
  const sigLevel = Number(alpha) === 0.01 ? 0.01 : 0.05;

  if (!Array.isArray(treatments) || treatments.length < 2) {
    return { ok: false, errors: ["Enter at least 2 treatments / genotypes to run ANOVA."] };
  }

  const parsedGroups = [];
  for (let i = 0; i < treatments.length; i++) {
    const t = treatments[i] || {};
    const label = String(t.name || `T${i + 1}`).trim() || `T${i + 1}`;
    let vals = [];
    if (Array.isArray(t.values)) {
      vals = t.values.map(Number);
      if (vals.some((v) => !Number.isFinite(v))) {
        errors.push(`${label}: contains a non-numeric observation.`);
        continue;
      }
    } else {
      const p = parseAnovaSeries(t.rawValues || "");
      if (!p.ok) {
        errors.push(`${label}: "${p.invalidToken}" is not a valid number. Separate numbers with commas or spaces.`);
        continue;
      }
      vals = p.values;
    }

    if (vals.length === 0) {
      errors.push(`${label}: enter numeric replicate observations (e.g., 4.2, 4.5, 4.1).`);
      continue;
    }
    if (vals.length < 2) {
      errors.push(`${label}: enter at least 2 replicate observations per treatment.`);
      continue;
    }
    parsedGroups.push({ name: label, values: vals });
  }

  if (errors.length) return { ok: false, errors };

  const k = parsedGroups.length;
  const counts = parsedGroups.map((g) => g.values.length);
  const isBalanced = counts.every((c) => c === counts[0]);
  const r = counts[0];

  if (cleanDesign === "RBD" && !isBalanced) {
    return {
      ok: false,
      errors: [
        `Randomized Block Design (RBD) requires the exact same number of replications (blocks) in every treatment. Current replicate counts: ${parsedGroups.map((g) => `${g.name}=${g.values.length}`).join(", ")}.`
      ]
    };
  }

  const N = counts.reduce((acc, c) => acc + c, 0);
  if (cleanDesign === "CRD" && N <= k) {
    return { ok: false, errors: ["Total observations (N) must exceed the number of treatments (k) so Error df > 0."] };
  }
  if (cleanDesign === "RBD" && (k - 1) * (r - 1) <= 0) {
    return { ok: false, errors: ["RBD requires at least 2 treatments and 2 replications (blocks) so Error df > 0."] };
  }

  let grandTotal = 0;
  let sumOfSquaresRaw = 0;
  const groupStats = parsedGroups.map((g) => {
    const sum = g.values.reduce((acc, v) => acc + v, 0);
    const mean = sum / g.values.length;
    const ssWithin = g.values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
    const sd = g.values.length > 1 ? Math.sqrt(ssWithin / (g.values.length - 1)) : 0;
    grandTotal += sum;
    for (const v of g.values) sumOfSquaresRaw += v * v;
    return { name: g.name, n: g.values.length, sum, mean, sd };
  });

  const grandMean = grandTotal / N;
  const cf = (grandTotal * grandTotal) / N;
  const ssTotal = Math.max(0, sumOfSquaresRaw - cf);
  const ssTreatment = Math.max(0, groupStats.reduce((acc, g) => acc + (g.sum * g.sum) / g.n, 0) - cf);

  const dfTreatment = k - 1;
  const dfTotal = N - 1;
  const msTreatment = ssTreatment / dfTreatment;

  let ssReplication = 0;
  let dfReplication = 0;
  let msReplication = 0;
  let fReplication = null;
  let fCritReplication = null;
  let pReplication = null;

  let ssError = 0;
  let dfError = 0;

  if (cleanDesign === "RBD") {
    dfReplication = r - 1;
    let sumBlockTerm = 0;
    for (let j = 0; j < r; j++) {
      let blockSum = 0;
      for (let i = 0; i < k; i++) blockSum += parsedGroups[i].values[j];
      sumBlockTerm += (blockSum * blockSum) / k;
    }
    ssReplication = Math.max(0, sumBlockTerm - cf);
    msReplication = ssReplication / dfReplication;
    ssError = Math.max(0, ssTotal - ssTreatment - ssReplication);
    dfError = (k - 1) * (r - 1);
  } else {
    ssError = Math.max(0, ssTotal - ssTreatment);
    dfError = N - k;
  }

  const msError = ssError / dfError;

  let fTreatment;
  let pTreatment;
  if (msError === 0) {
    fTreatment = msTreatment > 0 ? Infinity : 0;
    pTreatment = msTreatment > 0 ? 0 : 1;
  } else {
    fTreatment = msTreatment / msError;
    pTreatment = fDistributionRightTailP(fTreatment, dfTreatment, dfError);
  }
  const fCritTreatment = fDistributionCritical(sigLevel, dfTreatment, dfError);
  const fCritTreatment01 = fDistributionCritical(0.01, dfTreatment, dfError);
  const fCritTreatment05 = fDistributionCritical(0.05, dfTreatment, dfError);
  const isSignificant = Number.isFinite(pTreatment) ? pTreatment < sigLevel : fTreatment > fCritTreatment;

  if (cleanDesign === "RBD") {
    if (msError === 0) {
      fReplication = msReplication > 0 ? Infinity : 0;
      pReplication = msReplication > 0 ? 0 : 1;
    } else {
      fReplication = msReplication / msError;
      pReplication = fDistributionRightTailP(fReplication, dfReplication, dfError);
    }
    fCritReplication = fDistributionCritical(sigLevel, dfReplication, dfError);
  }

  // Standard Indian Agricultural Statistics Practical Parameters: CV%, SE(m), SE(d), CD (LSD)
  const cvPct = grandMean !== 0 ? (Math.sqrt(msError) / Math.abs(grandMean)) * 100 : null;
  const tCrit = studentTCriticalTwoTail(sigLevel, dfError);
  const seMean = isBalanced ? Math.sqrt(msError / r) : null;
  const seDiff = isBalanced ? Math.sqrt((2 * msError) / r) : null;
  const cd = (isBalanced && seDiff !== null && Number.isFinite(tCrit)) ? seDiff * tCrit : null;

  const sortedByMean = [...groupStats].sort((a, b) => b.mean - a.mean);
  const bestGroup = sortedByMean[0];
  const lowestGroup = sortedByMean[sortedByMean.length - 1];

  const rows = [];
  if (cleanDesign === "RBD") {
    rows.push({
      source: "Replications (Blocks)",
      df: dfReplication,
      ss: ssReplication,
      ms: msReplication,
      fCalc: fReplication,
      fCrit: fCritReplication,
      pValue: pReplication,
      sigLabel: pReplication < sigLevel ? (pReplication < 0.01 ? "** Significant" : "* Significant") : "NS"
    });
  }
  rows.push({
    source: "Treatments / Genotypes",
    df: dfTreatment,
    ss: ssTreatment,
    ms: msTreatment,
    fCalc: fTreatment,
    fCrit: fCritTreatment,
    pValue: pTreatment,
    sigLabel: isSignificant ? (pTreatment < 0.01 ? "** Highly Significant" : "* Significant") : "NS (Non-Significant)"
  });
  rows.push({
    source: "Error (Residual)",
    df: dfError,
    ss: ssError,
    ms: msError,
    fCalc: null,
    fCrit: null,
    pValue: null,
    sigLabel: "—"
  });
  rows.push({
    source: "Total",
    df: dfTotal,
    ss: ssTotal,
    ms: null,
    fCalc: null,
    fCrit: null,
    pValue: null,
    sigLabel: "—"
  });

  const sigPctLabel = `${Math.round(sigLevel * 100)}%`;
  const fCalcText = Number.isFinite(fTreatment) ? fTreatment.toFixed(3) : "∞";
  const pText = pTreatment < 0.0001 ? "< 0.0001" : pTreatment.toFixed(4);

  let interpretation = "";
  if (isSignificant) {
    interpretation = `Reject the Null Hypothesis (H₀) at α = ${sigLevel} (${sigPctLabel} level of significance): F_calc (${fCalcText}) > F_crit (${fCritTreatment.toFixed(3)}), p = ${pText}. There is a statistically significant difference among the tested treatments/genotypes. ${bestGroup.name} recorded the highest mean (${bestGroup.mean.toFixed(3)}) vs ${lowestGroup.name} (${lowestGroup.mean.toFixed(3)}).`;
    if (cd !== null) {
      interpretation += ` Any two treatment means differing by more than CD (${sigPctLabel}) = ${cd.toFixed(3)} are statistically different.`;
    }
  } else {
    interpretation = `Fail to reject the Null Hypothesis (H₀) at α = ${sigLevel} (${sigPctLabel} level of significance): F_calc (${fCalcText}) ≤ F_crit (${fCritTreatment.toFixed(3)}), p = ${pText}. Observed differences among treatment/genotype means (${lowestGroup.mean.toFixed(3)} to ${bestGroup.mean.toFixed(3)}) are statistically non-significant (NS) and could be due to random experimental error.`;
  }
  if (cvPct !== null) {
    const cvNote = cvPct <= 10
      ? "excellent field-trial precision (CV ≤ 10%)"
      : (cvPct <= 20 ? "acceptable field-experiment precision (CV 10–20%)" : "high experimental variability (CV > 20% — consider more replications or blocking)");
    interpretation += ` Experiment CV = ${cvPct.toFixed(2)}%, indicating ${cvNote}.`;
  }

  return {
    ok: true,
    errors: [],
    results: {
      design: cleanDesign,
      alpha: sigLevel,
      k,
      N,
      r: isBalanced ? r : null,
      isBalanced,
      grandTotal,
      grandMean,
      correctionFactor: cf,
      ssTotal,
      ssTreatment,
      ssReplication,
      ssError,
      dfTotal,
      dfTreatment,
      dfReplication,
      dfError,
      msTreatment,
      msReplication,
      msError,
      fTreatment,
      fCritTreatment,
      fCritTreatment05,
      fCritTreatment01,
      pTreatment,
      isSignificant,
      cvPct,
      seMean,
      seDiff,
      cd,
      tCrit,
      rows,
      groupStats
    },
    interpretation
  };
}
