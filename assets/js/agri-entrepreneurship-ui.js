// ============================================================================
// GURU JI VISION — AGRI-ENTREPRENEURSHIP ZONE UI & CONTROLLER
// ============================================================================
// Dedicated 5th Primary Zone (route: "agri-entrepreneurship")
// - Focused on agricultural entrepreneurship, agribusiness ideas, DPR planning,
//   verified startup/funding support, official schemes, skill training, market
//   linkages, authentic community success stories, and expert guidance.
// - Uses the shared modern Feature Navigation Card system (zone-nav-card.js).
// - Reuses live Firestore & verified platform modules without duplicating pages
//   or fabricating data.
// ============================================================================

import { escapeHtml, formatDateShort, safeUrl } from "./calculators.js";
import { renderSharedCommonModulesSection, renderZoneTopNavBar } from "./ui-public.js";
import { renderFeatureNavCard } from "./zone-nav-card.js";
import { SCHEME_CATEGORY_MAP } from "./govt-schemes-data.js";
import { SKILL_CATEGORY_MAP } from "./skill-zone-data.js";
import {
  AGRIBUSINESS_FUNDING_PROGRAMS,
  AGRIBUSINESS_IDEAS,
  AGRIBUSINESS_PLAN_STEPS,
  AGRIBUSINESS_REGISTRATIONS,
  AGRIBUSINESS_SECTORS,
  calculateAgribusinessEstimate,
  getAgriEntrepreneurshipSchemes,
  getAgriEntrepreneurshipSkillPrograms,
  getRealEntrepreneurSuccessStories
} from "./agri-entrepreneurship-data.js";

export function createInitialAgriEntrepreneurshipState() {
  return {
    subTab: "ideas", // ideas | planning | funding | schemes | training | market | stories | experts
    ideaSector: "ALL",
    schemeSearch: "",
    plannerFixedCost: 150000,
    plannerMonthlyCost: 25000,
    plannerMonthlyRevenue: 45000
  };
}

function formatInr(amount) {
  const n = Math.round(Number(amount) || 0);
  return `₹${n.toLocaleString("en-IN")}`;
}

function renderIdeasSubView(ae, isBn) {
  const sector = ae.ideaSector || "ALL";
  const filtered = sector === "ALL"
    ? AGRIBUSINESS_IDEAS
    : AGRIBUSINESS_IDEAS.filter((item) => item.sector === sector);

  return `
    <section data-ae-panel="ideas" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
              ${isBn ? "কৃষিভিত্তিক ব্যবসার ধারণা (Agribusiness Ideas)" : "Agribusiness Ideas & Sector Models"}
            </h3>
            <p class="text-xs text-[#475569]">
              ${isBn
                ? "শিক্ষার্থী, কৃষক ও নতুন উদ্যোক্তাদের জন্য বাস্তবসম্মত কৃষি-ব্যবসার মডেল, প্রয়োজনীয় শর্তাবলি এবং সংশ্লিষ্ট সরকারি প্রকল্প।"
                : "Practical agricultural business models with setup requirements, statutory registrations, and connected training & scheme pathways."}
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[11px] font-extrabold text-[#14532D]">
            ${filtered.length} ${isBn ? "টি মডেল" : "Models"}
          </span>
        </div>

        <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter agribusiness sectors">
          ${AGRIBUSINESS_SECTORS.map((sec) => {
            const active = sector === sec.key;
            return `
              <button
                type="button"
                data-ae-sector="${escapeHtml(sec.key)}"
                class="zn-chip-btn ${active ? "is-active" : ""}"
              >${escapeHtml(isBn ? sec.bn : sec.en)}</button>
            `;
          }).join("")}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${filtered.map((idea) => {
          const reqs = isBn ? idea.requirementsBn : idea.requirementsEn;
          return `
            <article class="gv-card p-5 flex flex-col justify-between gap-4 border border-[#D9EAE0]">
              <div class="space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-lime-50 border border-lime-300 text-lime-900 text-[10px] font-extrabold uppercase tracking-wide">
                    ${escapeHtml(isBn ? idea.scaleBn : idea.scale)}
                  </span>
                  <span class="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-bold">
                    ${escapeHtml(idea.relevantSchemeTag)}
                  </span>
                </div>
                <h4 class="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                  ${escapeHtml(isBn ? idea.titleBn : idea.titleEn)}
                </h4>
                <p class="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  ${escapeHtml(isBn ? idea.summaryBn : idea.summaryEn)}
                </p>
                <div class="rounded-2xl bg-[#F7FBF8] border border-[#E2EFE6] p-3 space-y-1.5">
                  <div class="text-[11px] font-extrabold text-[#14532D]">
                    ${isBn ? "প্রাথমিক প্রস্তুতি ও প্রয়োজনীয়তা:" : "Key Setup & Compliance Checklist:"}
                  </div>
                  <ul class="space-y-1 text-xs text-[#334155]">
                    ${reqs.map((r) => `<li class="flex items-start gap-1.5"><span class="text-[#15803D] font-bold">•</span><span>${escapeHtml(r)}</span></li>`).join("")}
                  </ul>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EDF3EE]">
                <button
                  type="button"
                  data-ae-sub="planning"
                  class="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#14532D] hover:bg-[#0F3D22] text-white text-xs font-extrabold transition-colors"
                >${isBn ? "ব্যবসার পরিকল্পনা করুন" : "Estimate Plan & Cost"}</button>
                <button
                  type="button"
                  data-nav="skill-zone"
                  data-from-zone="agri-entrepreneurship"
                  data-open-skill-cat="${escapeHtml(idea.skillCategoryKey)}"
                  class="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold transition-colors"
                >${isBn ? "সংশ্লিষ্ট প্রশিক্ষণ দেখুন →" : "Related Skill Training →"}</button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderPlanningSubView(ae, isBn) {
  const est = calculateAgribusinessEstimate({
    fixedCost: ae.plannerFixedCost,
    monthlyOperatingCost: ae.plannerMonthlyCost,
    monthlyRevenue: ae.plannerMonthlyRevenue
  });

  return `
    <section data-ae-panel="planning" class="space-y-5">
      <!-- 4-Step Agribusiness DPR Blueprint -->
      <div class="gv-card p-5 space-y-4">
        <div>
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
            ${isBn ? "ধাপে ধাপে কৃষি ব্যবসার পরিকল্পনা (DPR গাইড)" : "Step-by-Step Agribusiness Plan & DPR Guide"}
          </h3>
          <p class="text-xs text-[#475569] mt-0.5">
            ${isBn
              ? "ব্যাংক ঋণ, সরকারি ভর্তুকি বা নিজস্ব বিনিয়োগে কৃষি ব্যবসা শুরু করার আগে এই ৪টি ধাপ সম্পন্ন করুন।"
              : "Follow these 4 practical steps to structure a bankable Detailed Project Report (DPR) before investing or applying for bank credit."}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          ${AGRIBUSINESS_PLAN_STEPS.map((s) => `
            <div class="rounded-2xl bg-[#F7FBF8] border border-[#D9EAE0] p-4 space-y-1.5">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-[10px] font-extrabold">
                STEP ${escapeHtml(s.step)}
              </span>
              <h4 class="text-sm font-extrabold text-[#0F172A]">${escapeHtml(isBn ? s.titleBn : s.titleEn)}</h4>
              <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(isBn ? s.bodyBn : s.bodyEn)}</p>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- Interactive Agribusiness Budget & Break-Even Planner -->
      <div class="gv-card p-5 space-y-4 border border-emerald-200">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
              ${isBn ? "ইন্টারেক্টিভ ব্যবসা খরচ ও ব্রেক-ইভেন ক্যালকুলেটর (₹)" : "Interactive Agribusiness Cost & Break-Even Estimator (₹)"}
            </h4>
            <p class="text-xs text-[#475569]">
              ${isBn
                ? "আপনার নিজস্ব প্রকল্পের আনুমানিক খরচ ও আয় বসিয়ে মূলধন এবং ব্রেক-ইভেন সময় হিসাব করুন।"
                : "Enter your own local project figures to estimate total startup capital (including 3-month working reserve), monthly net margin, and payback time."}
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-lime-50 border border-lime-300 text-lime-900 text-[10px] font-extrabold">Planning Tool</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label class="block space-y-1">
            <span class="text-xs font-bold text-[#14532D]">${isBn ? "স্থায়ী মূলধন / সেটআপ খরচ (₹)" : "Fixed Setup Cost (₹)"}</span>
            <input
              id="aeFixedCostInput"
              data-ae-planner-input="plannerFixedCost"
              type="number"
              min="0"
              step="5000"
              value="${escapeHtml(String(est.fixed))}"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-sm font-bold text-[#0F172A]"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-bold text-[#14532D]">${isBn ? "মাসিক পরিচালনা খরচ (₹)" : "Monthly Operating Cost (₹)"}</span>
            <input
              id="aeMonthlyCostInput"
              data-ae-planner-input="plannerMonthlyCost"
              type="number"
              min="0"
              step="1000"
              value="${escapeHtml(String(est.op))}"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-sm font-bold text-[#0F172A]"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-bold text-[#14532D]">${isBn ? "আনুমানিক মাসিক বিক্রয় আয় (₹)" : "Expected Monthly Revenue (₹)"}</span>
            <input
              id="aeMonthlyRevInput"
              data-ae-planner-input="plannerMonthlyRevenue"
              type="number"
              min="0"
              step="1000"
              value="${escapeHtml(String(est.rev))}"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-sm font-bold text-[#0F172A]"
            />
          </label>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div class="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3.5">
            <div class="text-[11px] font-bold text-[#496052]">${isBn ? "মোট প্রয়োজনীয় মূলধন" : "Est. Total Capital"}</div>
            <div class="text-base sm:text-lg font-extrabold text-[#14532D] mt-0.5">${escapeHtml(formatInr(est.totalCapitalNeeded))}</div>
            <div class="text-[10px] text-[#15803D]">${isBn ? "৩ মাসের চলতি মূলধনসহ" : "Includes 3-mo working reserve"}</div>
          </div>
          <div class="rounded-2xl ${est.monthlyNet >= 0 ? "bg-[#ECFDF5] border-[#BBF7D0]" : "bg-rose-50 border-rose-200"} border p-3.5">
            <div class="text-[11px] font-bold text-[#496052]">${isBn ? "মাসিক নিট উদ্বৃত্ত" : "Monthly Net Margin"}</div>
            <div class="text-base sm:text-lg font-extrabold ${est.monthlyNet >= 0 ? "text-[#14532D]" : "text-rose-700"} mt-0.5">${escapeHtml(formatInr(est.monthlyNet))}</div>
            <div class="text-[10px] text-[#475569]">${isBn ? "বিক্রয় − মাসিক খরচ" : "Revenue − Operating Cost"}</div>
          </div>
          <div class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
            <div class="text-[11px] font-bold text-amber-900">${isBn ? "ব্রেক-ইভেন সময়কাল" : "Setup Payback"}</div>
            <div class="text-base sm:text-lg font-extrabold text-amber-950 mt-0.5">
              ${est.breakEvenMonths !== null ? `${est.breakEvenMonths} ${isBn ? "মাস" : "months"}` : "—"}
            </div>
            <div class="text-[10px] text-amber-800">${est.breakEvenMonths !== null ? (isBn ? "স্থায়ী খরচ ফেরতের সময়" : "To recover fixed setup") : (isBn ? "আয় খরচের চেয়ে বেশি হতে হবে" : "Revenue must exceed cost")}</div>
          </div>
          <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5">
            <div class="text-[11px] font-bold text-sky-900">${isBn ? "আনুমানিক বার্ষিক উদ্বৃত্ত" : "Est. Annual Net"}</div>
            <div class="text-base sm:text-lg font-extrabold text-sky-950 mt-0.5">${escapeHtml(formatInr(est.annualNet))}</div>
            <div class="text-[10px] text-sky-800">${est.annualRoiPct !== null ? `~${est.annualRoiPct}% est. annual return` : (isBn ? "হিসাবের ভিত্তিতে" : "Based on entered figures")}</div>
          </div>
        </div>
        <p class="text-[11px] text-[#475569]">
          ${isBn
            ? "দ্রষ্টব্য: এটি শুধুমাত্র আপনার দেওয়া সংখ্যার ভিত্তিতে একটি প্রাথমিক পরিকল্পনা হিসাব। বাস্তব বাজারদর, ঋণের সুদ ও কর অনুযায়ী ব্যাংক/বিশেষজ্ঞের সাথে DPR যাচাই করুন।"
            : "Note: Estimates are calculated purely from the figures you enter above. Verify final project viability, loan interest, and taxes with your bank or KVK/MANAGE advisor."}
        </p>
      </div>

      <!-- Official Registrations Checklist -->
      <div class="gv-card p-5 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
          ${isBn ? "প্রয়োজনীয় সরকারি নিবন্ধন ও পোর্টাল" : "Essential Official Registrations & Portals"}
        </h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${AGRIBUSINESS_REGISTRATIONS.map((reg) => {
            const href = safeUrl(reg.url);
            return `
              <div class="rounded-2xl bg-[#F8FBF9] border border-[#D9EAE0] p-4 flex flex-col justify-between gap-2.5">
                <div class="space-y-1">
                  <div class="text-sm font-extrabold text-[#0F172A]">${escapeHtml(reg.name)}</div>
                  <p class="text-xs text-[#475569] leading-relaxed">${escapeHtml(isBn ? reg.purposeBn : reg.purposeEn)}</p>
                </div>
                ${href ? `
                  <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D] hover:text-[#14532D] underline">
                    <span>${isBn ? "সরকারি পোর্টাল খুলুন ↗" : "Visit Official Portal ↗"}</span>
                  </a>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderFundingSubView(isBn) {
  return `
    <section data-ae-panel="funding" class="space-y-4">
      <div class="rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <h3 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${isBn ? "স্টার্টআপ ইনকিউবেশন, কৃষি ঋণ ও ফান্ডিং সহায়তা" : "Verified Startup Incubation, Loans & Funding Support"}
          </h3>
          <p class="text-xs text-[#334155]">
            ${isBn
              ? "ব্যাংক ঋণ নেওয়ার আগে সরকারি ব্যাংকের সুদের হার ও বেসরকারি ঋণের তুলনা দেখে নিন।"
              : "Compare institutional bank vs private lender rates before borrowing, and apply exclusively via official Government/NABARD portals."}
          </p>
        </div>
        <button
          type="button"
          data-nav="farmer-finance"
          data-from-zone="agri-entrepreneurship"
          data-open-ff-sub="interest-compare"
          class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0F3D22] text-white text-xs font-extrabold shrink-0 transition-colors"
        >${isBn ? "ব্যাংক সুদের হার তুলনা করুন →" : "Compare Bank Loan Rates →"}</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${AGRIBUSINESS_FUNDING_PROGRAMS.map((item) => {
          const href = safeUrl(item.portalUrl);
          return `
            <article class="gv-card p-5 flex flex-col justify-between gap-3 border border-[#D9EAE0]">
              <div class="space-y-2">
                <span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-extrabold">
                  ${escapeHtml(item.agency)}
                </span>
                <h4 class="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                  ${escapeHtml(isBn ? item.nameBn : item.nameEn)}
                </h4>
                <p class="text-xs text-[#334155] leading-relaxed">
                  ${escapeHtml(isBn ? item.supportBn : item.supportEn)}
                </p>
                <p class="text-[11px] text-[#475569] bg-[#F8FBF8] border border-[#E2EFE6] rounded-xl px-3 py-2">
                  <strong class="text-[#14532D]">${isBn ? "যোগ্যতা:" : "Eligibility:"}</strong> ${escapeHtml(isBn ? item.eligibilityBn : item.eligibilityEn)}
                </p>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF3EE]">
                ${href ? `
                  <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">
                    ${isBn ? "অফিশিয়াল পোর্টাল ↗" : "Official Portal ↗"}
                  </a>
                ` : ""}
                <button
                  type="button"
                  data-nav="money"
                  data-from-zone="agri-entrepreneurship"
                  class="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F4FAF6] border border-[#D9EAE0] text-[#14532D] text-xs font-bold"
                >${isBn ? "আয়-ব্যয় হিসাব (₹)" : "Track Budget (₹)"}</button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderSchemesSubView(state, ae, isBn) {
  const allSchemes = getAgriEntrepreneurshipSchemes(state.agricultureSchemes || []);
  const q = String(ae.schemeSearch || "").trim().toLowerCase();
  const filtered = q
    ? allSchemes.filter((s) =>
        `${s.name || ""} ${s.nameBn || ""} ${s.purpose || ""} ${s.benefits || ""} ${s.applicableState || ""}`
          .toLowerCase()
          .includes(q)
      )
    : allSchemes;

  return `
    <section data-ae-panel="schemes" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="space-y-1">
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
            ${isBn ? "কৃষি উদ্যোক্তাদের সরকারি প্রকল্প ও ভর্তুকি" : "Agribusiness Government Schemes & Subsidies"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${isBn
              ? "গুরুজি ভিশনের একক যাচাইকৃত প্রকল্প ডাটাবেস থেকে উদ্যোক্তা, FPO, কোল্ড স্টোরেজ ও কৃষি ঋণ প্রকল্প দেখানো হচ্ছে।"
              : `Live view from Guru Ji Vision's unified verified scheme directory (${allSchemes.length} agribusiness, FPO, credit, storage & allied schemes).`}
          </p>
        </div>
        <button
          type="button"
          data-nav="farmer-finance"
          data-from-zone="agri-entrepreneurship"
          data-open-ff-sub="schemes"
          data-open-ff-quick="TRAINING_ENTREPRENEURSHIP"
          class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0F3D22] text-white text-xs font-extrabold shrink-0 transition-colors"
        >${isBn ? "সম্পূর্ণ সরকারি প্রকল্প ডিরেক্টরি খুলুন →" : "Open Full Schemes Directory →"}</button>
      </div>

      <div class="gv-card p-3.5">
        <label for="aeSchemeSearchInput" class="sr-only">Search agribusiness schemes</label>
        <input
          id="aeSchemeSearchInput"
          type="search"
          value="${escapeHtml(ae.schemeSearch || "")}"
          placeholder="${isBn ? "প্রকল্প খুঁজুন (যেমন: AIF, PMFME, FPO, MIDH, KCC)..." : "Search schemes (e.g., AIF, PMFME, FPO, MIDH, PMMSY, KCC)..."}"
          class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs sm:text-sm"
        />
      </div>

      ${filtered.length === 0 ? `
        <div class="gv-card p-6 text-center space-y-2">
          <p class="text-sm font-extrabold text-[#14532D]">${isBn ? "কোনো প্রকল্প মেলেনি" : "No matching agribusiness schemes found"}</p>
          <p class="text-xs text-[#475569]">${isBn ? "সার্চ শব্দ পরিবর্তন করুন বা সম্পূর্ণ ডিরেক্টরি দেখুন।" : "Try another keyword or open the full Government Schemes directory."}</p>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${filtered.slice(0, 12).map((s) => {
            const cat = SCHEME_CATEGORY_MAP[s.category];
            const href = safeUrl(s.officialPortalUrl || s.officialSourceUrl || "");
            return `
              <article class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3 border border-[#D9EAE0]">
                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] text-[10px] font-extrabold">
                      ${escapeHtml(cat ? (isBn ? cat.bn : cat.en) : s.category)}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      ${escapeHtml(s.applicableState || s.govtLevel || "India")}
                    </span>
                  </div>
                  <h4 class="text-sm font-extrabold text-[#0F172A] leading-snug">
                    ${escapeHtml(isBn && s.nameBn ? s.nameBn : s.name)}
                  </h4>
                  <p class="text-xs text-[#475569] leading-relaxed line-clamp-3">
                    ${escapeHtml(isBn && s.benefitsBn ? s.benefitsBn : (s.benefits || s.purpose || ""))}
                  </p>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF3EE]">
                  ${href ? `
                    <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="text-xs font-extrabold text-[#15803D] hover:underline">
                      ${isBn ? "সরকারি পোর্টাল ↗" : "Official Portal ↗"}
                    </a>
                  ` : `<span></span>`}
                  <button
                    type="button"
                    data-nav="farmer-finance"
                    data-from-zone="agri-entrepreneurship"
                    data-open-ff-sub="schemes"
                    class="text-xs font-extrabold text-[#14532D] hover:underline"
                  >${isBn ? "বিস্তারিত দেখুন →" : "Full Eligibility & Docs →"}</button>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    </section>
  `;
}

function renderTrainingSubView(state, isBn) {
  const courses = getAgriEntrepreneurshipSkillPrograms(state.skillPrograms || []);

  return `
    <section data-ae-panel="training" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="space-y-1">
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
            ${isBn ? "কৃষি উদ্যোক্তা প্রশিক্ষণ ও দক্ষতা উন্নয়ন" : "Agriculture Training & Entrepreneurship Skill Development"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${isBn
              ? "স্কিল জোনের যাচাইকৃত ব্যবসা, খাদ্য প্রক্রিয়াকরণ, নার্সারি ও অ্যাগ্রি-টেক কোর্সগুলো এখানে যুক্ত করা হয়েছে।"
              : `Reuses live verified courses from Skill Zone (${courses.length} entrepreneurship, value-addition, nursery, digital agri-tech & financial literacy programs).`}
          </p>
        </div>
        <button
          type="button"
          data-nav="skill-zone"
          data-from-zone="agri-entrepreneurship"
          data-open-skill-cat="ENTREPRENEURSHIP_BUSINESS"
          class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0F3D22] text-white text-xs font-extrabold shrink-0 transition-colors"
        >${isBn ? "স্কিল জোনে এনরোল করুন →" : "Open & Enroll in Skill Zone →"}</button>
      </div>

      ${courses.length === 0 ? `
        <div class="gv-card p-6 text-center space-y-2">
          <p class="text-sm font-extrabold text-[#14532D]">${isBn ? "বর্তমানে কোনো প্রশিক্ষণ তালিকা লোড হয়নি" : "No training programs currently loaded"}</p>
          <p class="text-xs text-[#475569]">${isBn ? "সম্পূর্ণ প্রশিক্ষণ তালিকার জন্য স্কিল জোন দেখুন।" : "Open Skill Zone to browse all 15 skill training categories."}</p>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${courses.slice(0, 8).map((prog) => {
            const cat = SKILL_CATEGORY_MAP[prog.category];
            const courseUrl = safeUrl(prog.courseUrl || prog.officialSourceUrl || "");
            return `
              <article class="gv-card p-4 sm:p-5 flex flex-col justify-between gap-3 border border-[#D9EAE0]">
                <div class="space-y-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${escapeHtml(cat?.badge || "bg-emerald-100 text-emerald-950 border-emerald-200")}">
                      ${escapeHtml(cat ? (isBn ? cat.bn : cat.en) : prog.category)}
                    </span>
                    ${prog.duration ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">${escapeHtml(prog.duration)}</span>` : ""}
                  </div>
                  <h4 class="text-sm font-extrabold text-[#0F172A] leading-snug">
                    ${escapeHtml(isBn && prog.titleBn ? prog.titleBn : prog.title)}
                  </h4>
                  ${prog.provider ? `<p class="text-[11px] font-bold text-[#15803D]">${escapeHtml(prog.provider)}</p>` : ""}
                  <p class="text-xs text-[#475569] leading-relaxed line-clamp-3">${escapeHtml(prog.description || "")}</p>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF3EE]">
                  <button
                    type="button"
                    data-nav="skill-zone"
                    data-from-zone="agri-entrepreneurship"
                    data-open-skill-cat="${escapeHtml(prog.category)}"
                    class="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold"
                  >${isBn ? "কোর্স ও পাঠ দেখুন →" : "Track Lessons in Skill Zone →"}</button>
                  ${courseUrl ? `
                    <a href="${escapeHtml(courseUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-[#15803D] hover:underline">
                      ${isBn ? "অফিশিয়াল পোর্টাল ↗" : "Official Portal ↗"}
                    </a>
                  ` : ""}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    </section>
  `;
}

function renderMarketSubView(state, isBn) {
  const marketCount = (state.mandiApiRecords?.length || 0) + (state.firestoreMarketPrices?.filter((r) => r.published !== false).length || 0);
  const marketCards = [
    {
      route: "market",
      icon: "trendingUp",
      accent: "emerald",
      featured: true,
      badge: marketCount > 0 ? `${marketCount} Live Rates` : "28 States + 8 UTs",
      title: isBn ? "লাইভ মান্ডি বাজারদর (AGMARKNET)" : "Live Mandi Prices & APMC Directory",
      subtitle: isBn
        ? "ভারতের ২৮টি রাজ্য ও ৮টি কেন্দ্রশাসিত অঞ্চলের ফসলের পাইকারি বাজারদর বিশ্লেষণ করুন।"
        : "Analyze real-time wholesale crop prices across Indian States, Districts & APMC Mandis to price your agri-products.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    },
    {
      route: "marketplace",
      icon: "store",
      accent: "forest",
      featured: true,
      badge: "Official Store",
      title: isBn ? "গ্রিন হেভেন এগ্রি মার্কেটপ্লেস" : "Green Heaven Agricultural Marketplace",
      subtitle: isBn
        ? "উদ্ভিদ, গ্ল্যাডিওলাস বাল্ব এবং ভার্মিকম্পোস্টের সরাসরি ক্রেতা বাজার ও পণ্যের মান দেখুন।"
        : "Explore live direct-to-consumer horticulture plants, Gladiolus bulbs, and organic Vermi Compost retail benchmarks.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    },
    {
      route: "farmer-zone",
      icon: "mapPin",
      accent: "teal",
      badge: "6 Shop Categories",
      title: isBn ? "নিকটবর্তী কৃষি দোকান ও সাপ্লায়ার" : "Nearby Local Agri Shops & Supply Chain",
      subtitle: isBn
        ? "পিন কোড ও ম্যাপের মাধ্যমে সার, বীজ, কীটনাশক ও কৃষি যন্ত্রপাতির স্থানীয় সরবরাহকারী খুঁজুন।"
        : "Locate local Seed, Fertilizer, Pesticide, Equipment & Grocery retailers by PIN code & OpenStreetMap.",
      attrs: { "data-from-zone": "agri-entrepreneurship", "data-open-farmer-tab": "nearby" }
    },
    {
      route: "tools",
      icon: "calculator",
      accent: "lime",
      badge: "Precision Tools",
      title: isBn ? "কৃষি ইনপুট ও উৎপাদন ক্যালকুলেটর" : "Agri Input & Yield Planning Calculators",
      subtitle: isBn
        ? "প্রতি একর/বিঘা বীজ, সার ও চারা সংখ্যার নিখুঁত হিসাব করে উৎপাদন ব্যয় কমান।"
        : "Estimate exact NPK fertilizer doses, seed requirements, and plant density to control farm production costs.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    }
  ];

  return `
    <section data-ae-panel="market" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 space-y-1">
        <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
          ${isBn ? "কৃষি বাজার, পণ্য ও ব্যবসার সুযোগ" : "Market Linkages & Agribusiness Opportunities"}
        </h3>
        <p class="text-xs text-[#475569]">
          ${isBn
            ? "প্ল্যাটফর্মের লাইভ বাজারদর, মার্কেটপ্লেস, স্থানীয় সাপ্লাই চেইন এবং সরকারি ই-মার্কেট পোর্টাল ব্যবহার করে বিক্রি বাড়ান।"
            : "Connect directly to live wholesale market data, local supply directories, and official national agricultural trade portals."}
        </p>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        ${marketCards.map((c) => renderFeatureNavCard({ zone: "entrepreneur", ...c })).join("")}
      </div>

      <div class="gv-card p-5 space-y-3">
        <h4 class="text-sm font-extrabold text-[#14532D]">
          ${isBn ? "অফিশিয়াল জাতীয় ও রপ্তানি বাজার পোর্টাল" : "Official National & Export Trade Portals"}
        </h4>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a href="https://www.enam.gov.in/" target="_blank" rel="noopener noreferrer" class="rounded-2xl bg-[#F7FBF8] hover:bg-[#ECFDF5] border border-[#D9EAE0] p-4 space-y-1 transition-colors">
            <div class="text-sm font-extrabold text-[#14532D]">e-NAM Portal ↗</div>
            <p class="text-xs text-[#475569]">National electronic trading platform for farmers, FPOs & registered traders.</p>
          </a>
          <a href="https://apeda.gov.in/" target="_blank" rel="noopener noreferrer" class="rounded-2xl bg-[#F7FBF8] hover:bg-[#ECFDF5] border border-[#D9EAE0] p-4 space-y-1 transition-colors">
            <div class="text-sm font-extrabold text-[#14532D]">APEDA Export Portal ↗</div>
            <p class="text-xs text-[#475569]">Agricultural & Processed Food Products Export Development Authority registration & export guides.</p>
          </a>
          <a href="https://sfacindia.com/" target="_blank" rel="noopener noreferrer" class="rounded-2xl bg-[#F7FBF8] hover:bg-[#ECFDF5] border border-[#D9EAE0] p-4 space-y-1 transition-colors">
            <div class="text-sm font-extrabold text-[#14532D]">SFAC India (FPOs) ↗</div>
            <p class="text-xs text-[#475569]">Small Farmers' Agribusiness Consortium equity grant & FPO market linkage guidelines.</p>
          </a>
        </div>
      </div>
    </section>
  `;
}

function renderStoriesSubView(state, isBn) {
  const realStories = getRealEntrepreneurSuccessStories(state.communityPosts || [], Boolean(state.isAdmin));

  return `
    <section data-ae-panel="stories" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="space-y-1">
          <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
            ${isBn ? "কৃষি উদ্যোক্তাদের বাস্তব সাফল্যের গল্প" : "Agri-Entrepreneur Success Stories"}
          </h3>
          <p class="text-xs text-[#475569]">
            ${isBn
              ? "এখানে শুধুমাত্র গুরুজি ভিশন কমিউনিটির সদস্যদের শেয়ার করা বাস্তব অভিজ্ঞতা ও সাফল্যের গল্প দেখানো হয় — কোনো কাল্পনিক গল্প যোগ করা হয় না।"
              : "Displays authentic success stories and agribusiness journeys shared by real Guru Ji Vision community members in Firestore — never fabricated profiles."}
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            data-nav="community"
            data-from-zone="agri-entrepreneurship"
            data-open-comm-sub="forum"
            class="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#0F3D22] text-white text-xs font-extrabold"
          >${isBn ? "কমিউনিটিতে গল্প শেয়ার করুন →" : "Share Your Story on Community →"}</button>
          <button
            type="button"
            data-nav="women-farmer"
            class="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold"
          >${isBn ? "নারী কৃষক আলোচনা বোর্ড" : "Women Farmer Stories"}</button>
        </div>
      </div>

      ${realStories.length === 0 ? `
        <div class="gv-card p-6 sm:p-8 text-center space-y-3 border border-dashed border-[#BBF7D0]">
          <div class="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center mx-auto">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
            </svg>
          </div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#14532D]">
            ${isBn ? "এখনও কোনো কমিউনিটি সাফল্যের গল্প প্রকাশিত হয়নি" : "No Community Success Stories Published Yet"}
          </h4>
          <p class="text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
            ${isBn
              ? "আমরা কোনো বানানো বা কাল্পনিক উদ্যোক্তার গল্প দেখাই না। আপনার নিজের নার্সারি, ভার্মিকম্পোস্ট, খাদ্য প্রক্রিয়াকরণ, দুগ্ধ বা কৃষি ব্যবসার বাস্তব অভিজ্ঞতা থাকলে কমিউনিটি বোর্ডে শেয়ার করুন — তা স্বয়ংক্রিয়ভাবে এখানে প্রদর্শিত হবে।"
              : "To maintain complete authenticity, Guru Ji Vision never displays fabricated entrepreneur stories. If you have started a nursery, dairy, vermicompost, food processing, or agri-service venture, share your real journey on the Community Board and it will appear here automatically."}
          </p>
          <div class="pt-1 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              data-nav="community"
              data-from-zone="agri-entrepreneurship"
              data-open-comm-sub="forum"
              class="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0F3D22] text-white text-xs font-extrabold"
            >${isBn ? "প্রথম গল্পটি লিখুন →" : "Post the First Success Story →"}</button>
          </div>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${realStories.map((post) => `
            <article class="gv-card p-5 space-y-2.5 border border-[#D9EAE0]">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-extrabold">
                  ${escapeHtml(post.category || post.topic || "Agri-Business Story")}
                </span>
                <span class="text-[11px] text-[#64748B]">${escapeHtml(formatDateShort(post.createdAt))}</span>
              </div>
              <h4 class="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">${escapeHtml(post.title || "Community Story")}</h4>
              <p class="text-xs sm:text-sm text-[#334155] leading-relaxed">${escapeHtml(post.body || post.content || "")}</p>
              <div class="text-[11px] font-bold text-[#15803D] pt-1 border-t border-[#EDF3EE]">
                ${escapeHtml(post.authorName || "Community Member")}${post.authorRole ? ` • ${escapeHtml(post.authorRole)}` : ""}
              </div>
            </article>
          `).join("")}
        </div>
      `}
    </section>
  `;
}

function renderExpertsSubView(state, isBn) {
  const professors = Array.isArray(state.professors) ? state.professors : [];
  const guidanceCards = [
    {
      route: "farmer-advisor",
      icon: "userCheck",
      accent: "emerald",
      featured: true,
      badge: `${professors.length} Experts`,
      title: isBn ? "কৃষি বিশেষজ্ঞের ১-টু-১ পরামর্শ" : "1-on-1 Farmer Advisor Expert Desk",
      subtitle: isBn
        ? "ফসল নির্বাচন, খামার পরিকল্পনা এবং কৃষি উদ্যোগ নিয়ে যাচাইকৃত বিশেষজ্ঞদের ব্যক্তিগত পরামর্শ নিন।"
        : "Private consultation with verified agricultural advisors for crop selection, farm economics & enterprise setup.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    },
    {
      route: "career-guidance",
      icon: "compass",
      accent: "indigo",
      badge: "Academic Mentors",
      title: isBn ? "ফ্যাকাল্টি মেন্টরশিপ ও ক্যারিয়ার গাইড" : "Faculty Mentors & Agri-Startup Guidance",
      subtitle: isBn
        ? "B.Sc/M.Sc কৃষি শিক্ষার্থীদের জন্য ACABC, RKVY-RAFTAAR ও কৃষি স্টার্টআপ মেন্টরশিপ।"
        : "Connect with verified agriculture faculty for ACABC, RKVY-RAFTAAR incubation & research-to-business guidance.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    },
    {
      route: "meeting",
      icon: "video",
      accent: "sky",
      badge: "Live Sessions",
      title: isBn ? "লাইভ গুগল মিট ওয়ার্কশপ" : "Live Google Meet Workshops & Q&A",
      subtitle: isBn
        ? "নির্ধারিত অনলাইন প্রশিক্ষণ, উদ্যোক্তা কর্মশালা এবং বিশেষজ্ঞ প্রশ্নোত্তর সেশনে যোগ দিন।"
        : "Join scheduled live webinars, practical workshops, and interactive mentoring sessions.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    },
    {
      route: "ai",
      icon: "sparkles",
      accent: "violet",
      badge: "Verified Notes",
      title: isBn ? "AI গুরু নলেজ বেস অনুসন্ধান" : "AI Guru Verified Knowledge Base",
      subtitle: isBn
        ? "ICAR ফসল উৎপাদন গাইড, রোগ ব্যবস্থাপনা এবং কৃষি নোটস থেকে তাৎক্ষণিক তথ্য খুঁজুন।"
        : "Search verified B.Sc Agriculture notes, ICAR crop guides, and official agricultural references instantly.",
      attrs: { "data-from-zone": "agri-entrepreneurship" }
    }
  ];

  return `
    <section data-ae-panel="experts" class="space-y-4">
      <div class="gv-card p-4 sm:p-5 space-y-1">
        <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">
          ${isBn ? "বিশেষজ্ঞ পরামর্শ ও মেন্টরশিপ সহায়তা" : "Expert Guidance & Official Mentorship Resources"}
        </h3>
        <p class="text-xs text-[#475569]">
          ${isBn
            ? "গুরুজি ভিশনের যাচাইকৃত কৃষি বিশেষজ্ঞ ও সরকারি ইনকিউবেশন কেন্দ্রের মাধ্যমে সঠিক দিকনির্দেশনা পান।"
            : "Consult Guru Ji Vision's verified faculty advisors or connect with official Government KVK, MANAGE & NABARD mentoring desks."}
        </p>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        ${guidanceCards.map((c) => renderFeatureNavCard({ zone: "entrepreneur", ...c })).join("")}
      </div>

      ${professors.length > 0 ? `
        <div class="gv-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="text-sm font-extrabold text-[#14532D]">
              ${isBn ? "গুরুজি ভিশনের যাচাইকৃত ফ্যাকাল্টি ও কৃষি বিশেষজ্ঞ" : "Verified Faculty & Agricultural Advisors on Platform"}
            </h4>
            <span class="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[11px] font-bold text-[#14532D]">
              ${professors.length} Advisors
            </span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${professors.slice(0, 6).map((p) => `
              <div class="rounded-2xl bg-[#F8FBF9] border border-[#D9EAE0] p-3.5 space-y-1">
                <div class="text-sm font-extrabold text-[#0F172A]">${escapeHtml(p.name || p.displayName || "Agricultural Advisor")}</div>
                ${p.specialization || p.department ? `<div class="text-[11px] font-bold text-[#15803D]">${escapeHtml(p.specialization || p.department)}</div>` : ""}
                ${p.institution ? `<div class="text-[11px] text-[#475569]">${escapeHtml(p.institution)}</div>` : ""}
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <div class="gv-card p-5 space-y-2.5">
        <h4 class="text-sm font-extrabold text-[#14532D]">
          ${isBn ? "সরকারি মেন্টরশিপ ও কৃষি বিজ্ঞান কেন্দ্র (KVK)" : "Official Public Mentorship Institutions"}
        </h4>
        <div class="flex flex-wrap gap-2">
          <a href="https://kvk.icar.gov.in/" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">ICAR KVK Portal ↗</a>
          <a href="https://www.manage.gov.in/" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">MANAGE Hyderabad ↗</a>
          <a href="https://www.nabard.org/" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-xs font-extrabold">NABARD Official ↗</a>
        </div>
      </div>
    </section>
  `;
}

export function renderAgriEntrepreneurshipZoneView(state) {
  const isBn = state.lang === "bn";
  const ae = state.agriEntrepreneurship || createInitialAgriEntrepreneurshipState();
  const activeTab = ae.subTab || "ideas";

  const entrepreneurSchemes = getAgriEntrepreneurshipSchemes(state.agricultureSchemes || []);
  const entrepreneurCourses = getAgriEntrepreneurshipSkillPrograms(state.skillPrograms || []);
  const realStories = getRealEntrepreneurSuccessStories(state.communityPosts || [], Boolean(state.isAdmin));
  const advisorCount = (state.professors || []).length;

  const featureCards = [
    {
      key: "ideas",
      icon: "lightbulb",
      accent: "lime",
      featured: activeTab === "ideas",
      badge: `${AGRIBUSINESS_IDEAS.length} ${isBn ? "মডেল" : "Ideas"}`,
      title: isBn ? "অ্যাগ্রিবিজনেস আইডিয়া" : "Agribusiness Ideas",
      subtitle: isBn
        ? "নার্সারি, ভার্মিকম্পোস্ট, খাদ্য প্রক্রিয়াকরণ, মাশরুম, দুগ্ধ, মৎস্য ও CHC ব্যবসার সুযোগ দেখুন।"
        : "Explore agriculture-based business opportunities across processing, nursery, bio-inputs, dairy & agri-tech."
    },
    {
      key: "planning",
      icon: "fileSpreadsheet",
      accent: "emerald",
      featured: activeTab === "planning",
      badge: isBn ? "DPR ও ক্যালকুলেটর" : "DPR + Estimator",
      title: isBn ? "বিজনেস প্ল্যানিং ও গাইডেন্স" : "Business Planning & Guidance",
      subtitle: isBn
        ? "ধাপে ধাপে কৃষি ব্যবসার পরিকল্পনা, সরকারি নিবন্ধন এবং ব্রেক-ইভেন হিসাব শিখুন।"
        : "Learn how to prepare an agriculture business plan, registrations checklist & break-even estimate."
    },
    {
      key: "funding",
      icon: "rocket",
      accent: "amber",
      featured: activeTab === "funding",
      badge: `${AGRIBUSINESS_FUNDING_PROGRAMS.length} ${isBn ? "পোর্টাল" : "Funding Paths"}`,
      title: isBn ? "স্টার্টআপ ও ফান্ডিং সাপোর্ট" : "Startup & Funding Support",
      subtitle: isBn
        ? "RKVY-RAFTAAR, AIF, ACABC, PMFME এবং মুদ্রা ঋণ ও স্টার্টআপ সহায়তার তথ্য।"
        : "Information about startup incubation, loans, interest subvention & funding opportunities."
    },
    {
      key: "schemes",
      icon: "landmark",
      accent: "orange",
      featured: activeTab === "schemes",
      badge: `${entrepreneurSchemes.length} ${isBn ? "প্রকল্প" : "Schemes"}`,
      title: isBn ? "সরকারি প্রকল্প ও ভর্তুকি" : "Government Schemes & Subsidies",
      subtitle: isBn
        ? "কৃষি উদ্যোগ, FPO, কোল্ড স্টোরেজ ও আর্থিক সহায়তার যাচাইকৃত সরকারি প্রকল্প।"
        : "Useful government schemes and financial support for agribusiness, FPOs & storage."
    },
    {
      key: "training",
      icon: "graduationCap",
      accent: "teal",
      featured: activeTab === "training",
      badge: `${entrepreneurCourses.length} ${isBn ? "কোর্স" : "Courses"}`,
      title: isBn ? "কৃষি প্রশিক্ষণ ও দক্ষতা উন্নয়ন" : "Agriculture Training & Skill Development",
      subtitle: isBn
        ? "ব্যবহারিক ব্যবসা, খাদ্য প্রক্রিয়াকরণ এবং উদ্যোক্তা দক্ষতা অর্জনের কোর্স।"
        : "Learn practical business, value-addition, digital & entrepreneurship skills."
    },
    {
      key: "market",
      icon: "trendingUp",
      accent: "forest",
      featured: activeTab === "market",
      badge: isBn ? "মান্ডি ও e-NAM" : "Mandi & Trade",
      title: isBn ? "বাজার ও ব্যবসার সুযোগ" : "Market & Business Opportunities",
      subtitle: isBn
        ? "লাইভ মান্ডি বাজারদর, গ্রিন হেভেন স্টোর, স্থানীয় সাপ্লায়ার ও রপ্তানি পোর্টাল।"
        : "Explore agricultural markets, live mandi rates, local supply shops & export opportunities."
    },
    {
      key: "stories",
      icon: "award",
      accent: "rose",
      featured: activeTab === "stories",
      badge: realStories.length > 0 ? `${realStories.length} ${isBn ? "গল্প" : "Stories"}` : (isBn ? "কমিউনিটি" : "Community"),
      title: isBn ? "সাফল্যের গল্প (Success Stories)" : "Success Stories",
      subtitle: isBn
        ? "সফল কৃষি উদ্যোক্তাদের বাস্তব অভিজ্ঞতা পড়ুন এবং নিজের যাত্রা শেয়ার করুন।"
        : "Learn from real agricultural entrepreneurs in our community and share your journey."
    },
    {
      key: "experts",
      icon: "userCheck",
      accent: "indigo",
      featured: activeTab === "experts",
      badge: `${advisorCount} ${isBn ? "বিশেষজ্ঞ" : "Advisors"}`,
      title: isBn ? "বিশেষজ্ঞ পরামর্শ ও গাইডেন্স" : "Expert Guidance",
      subtitle: isBn
        ? "কৃষিভিত্তিক ব্যবসা শুরু করার জন্য ফ্যাকাল্টি অ্যাডভাইজার, KVK ও MANAGE সহায়তা।"
        : "Guidance and verified resources from faculty advisors, KVKs & NABARD for starting an agribusiness."
    }
  ];

  return `
    <div data-zone-dashboard="agri-entrepreneurship" data-module="agri-entrepreneurship-zone" class="space-y-6">
      <!-- Top Zone Navigation Bar (5 Primary Zones in Exact Order) -->
      ${renderZoneTopNavBar("agri-entrepreneurship")}

      <!-- Agri-Entrepreneurship Zone Hero Banner -->
      <section class="relative overflow-hidden rounded-3xl text-white p-5 sm:p-7" style="background: linear-gradient(135deg, #073B2A 0%, #14532D 52%, #3F6212 100%); box-shadow: 0 18px 40px -20px rgba(20, 83, 45, 0.55);">
        <div class="absolute inset-0 gv-hero-grid pointer-events-none"></div>
        <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-14 h-14 rounded-2xl bg-white/15 border border-lime-300/35 backdrop-blur-sm flex items-center justify-center shrink-0">
              <svg class="w-7 h-7 text-lime-200" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
                <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
                <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
                <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
              </svg>
            </div>
            <div class="space-y-1.5">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-lime-400/25 border border-lime-300/40 text-lime-100 text-[10px] font-extrabold uppercase tracking-wider">
                ${isBn ? "জোন ৫ • কৃষি-উদ্যোক্তা, অ্যাগ্রিবিজনেস ও স্টার্টআপ" : "Zone 5 • Agribusiness, Startups & Rural Innovation"}
              </span>
              <h2 class="font-display text-2xl sm:text-3xl font-bold leading-tight">
                ${isBn ? "অ্যাগ্রি-এন্টারপ্রেনারশিপ জোন | কৃষি উদ্যোক্তা জোন" : "Agri-Entrepreneurship Zone | কৃষি উদ্যোক্তা জোন"}
              </h2>
              <p class="text-xs sm:text-sm text-[#ECFCCB]/95 max-w-2xl">
                ${isBn
                  ? "কৃষি শিক্ষার্থী, কৃষক এবং উদীয়মান উদ্যোক্তাদের জন্য কৃষি-ব্যবসার ধারণা, বিজনেস প্ল্যানিং, স্টার্টআপ ফান্ডিং, সরকারি ভর্তুকি, দক্ষতা প্রশিক্ষণ ও বাজার সংযোগ।"
                  : "Agricultural entrepreneurship, agribusiness opportunities, DPR business planning, startup funding, verified government subsidies, skill training, and market linkages for students, farmers, and aspiring entrepreneurs."}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 shrink-0">
            <div class="rounded-2xl bg-white/12 border border-white/20 px-3 py-2 text-center">
              <div class="text-lg font-extrabold text-lime-200">${AGRIBUSINESS_IDEAS.length}</div>
              <div class="text-[10px] text-[#DCFCE7] font-bold">${isBn ? "ব্যবসার মডেল" : "Agri Models"}</div>
            </div>
            <div class="rounded-2xl bg-white/12 border border-white/20 px-3 py-2 text-center">
              <div class="text-lg font-extrabold text-white">${entrepreneurSchemes.length}</div>
              <div class="text-[10px] text-[#DCFCE7] font-bold">${isBn ? "সরকারি প্রকল্প" : "Schemes"}</div>
            </div>
            <div class="rounded-2xl bg-white/12 border border-white/20 px-3 py-2 text-center">
              <div class="text-lg font-extrabold text-lime-200">${entrepreneurCourses.length}</div>
              <div class="text-[10px] text-[#DCFCE7] font-bold">${isBn ? "দক্ষতা কোর্স" : "Skill Courses"}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 8 Modern Feature Navigation Cards (Unified Zone Card System) -->
      <section class="space-y-3">
        <div class="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-[#14532D] tracking-tight">
              ${isBn ? "কৃষি উদ্যোক্তা ও ব্যবসা সহায়তা বিভাগ" : "Agri-Entrepreneurship & Startup Modules"}
            </h3>
            <p class="text-xs text-[#475569]">
              ${isBn
                ? "যেকোনো কার্ডে ট্যাপ করে সংশ্লিষ্ট বিভাগটি খুলুন — আইডিয়া, প্ল্যানিং, ফান্ডিং, সরকারি প্রকল্প, প্রশিক্ষণ, বাজার, সাফল্যের গল্প এবং বিশেষজ্ঞ পরামর্শ।"
                : "Tap any module card below to explore agribusiness ideas, DPR planning, startup funding, verified schemes, skill training, market opportunities, stories & expert guidance."}
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-lime-50 border border-lime-300 text-[11px] font-extrabold text-[#365314]">8 Modules</span>
        </div>

        <nav
          data-feature-card-grid="entrepreneur"
          class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5"
          role="tablist"
          aria-label="Agri-Entrepreneurship Zone Navigation"
        >
          ${featureCards.map((card) => {
            const isActive = activeTab === card.key;
            return renderFeatureNavCard({
              zone: "entrepreneur",
              variant: "default",
              accent: card.accent,
              icon: card.icon,
              title: card.title,
              subtitle: card.subtitle,
              badge: card.badge,
              active: isActive,
              featured: isActive,
              attrs: {
                role: "tab",
                "aria-selected": isActive ? "true" : "false",
                "data-ae-sub": card.key
              }
            });
          }).join("")}
        </nav>
      </section>

      <!-- Active Section Panel -->
      <div id="aeActiveSectionPanel">
        ${activeTab === "ideas" ? renderIdeasSubView(ae, isBn) : ""}
        ${activeTab === "planning" ? renderPlanningSubView(ae, isBn) : ""}
        ${activeTab === "funding" ? renderFundingSubView(isBn) : ""}
        ${activeTab === "schemes" ? renderSchemesSubView(state, ae, isBn) : ""}
        ${activeTab === "training" ? renderTrainingSubView(state, isBn) : ""}
        ${activeTab === "market" ? renderMarketSubView(state, isBn) : ""}
        ${activeTab === "stories" ? renderStoriesSubView(state, isBn) : ""}
        ${activeTab === "experts" ? renderExpertsSubView(state, isBn) : ""}
      </div>

      <!-- 5 Unified Common Services -->
      ${renderSharedCommonModulesSection(state, "agri-entrepreneurship")}
    </div>
  `;
}

export function bindAgriEntrepreneurshipEvents({ state, renderActiveView }) {
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-ae-sub], [data-ae-sector]");
    if (!target) return;

    if (!state.agriEntrepreneurship) {
      state.agriEntrepreneurship = createInitialAgriEntrepreneurshipState();
    }

    if (target.dataset.aeSub) {
      state.agriEntrepreneurship.subTab = target.dataset.aeSub;
      renderActiveView();
      const panel = document.getElementById("aeActiveSectionPanel");
      if (panel && typeof panel.scrollIntoView === "function") {
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    if (target.dataset.aeSector) {
      state.agriEntrepreneurship.ideaSector = target.dataset.aeSector;
      renderActiveView();
      return;
    }
  });

  document.addEventListener("input", (e) => {
    const target = e.target;
    if (!target) return;

    if (target.id === "aeSchemeSearchInput") {
      if (!state.agriEntrepreneurship) {
        state.agriEntrepreneurship = createInitialAgriEntrepreneurshipState();
      }
      state.agriEntrepreneurship.schemeSearch = target.value || "";
      renderActiveView();
      const inputEl = document.getElementById("aeSchemeSearchInput");
      if (inputEl) {
        inputEl.focus();
        try {
          inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
        } catch {
          // ignore selection errors on non-text inputs
        }
      }
      return;
    }

    const plannerField = target.dataset?.aePlannerInput;
    if (plannerField) {
      if (!state.agriEntrepreneurship) {
        state.agriEntrepreneurship = createInitialAgriEntrepreneurshipState();
      }
      const val = Math.max(0, Number(target.value) || 0);
      state.agriEntrepreneurship[plannerField] = val;
      const focusedId = target.id;
      renderActiveView();
      const nextInput = focusedId ? document.getElementById(focusedId) : null;
      if (nextInput) {
        nextInput.focus();
      }
    }
  });
}
