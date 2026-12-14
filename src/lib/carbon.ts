export const TNB_EMISSION_FACTOR = 0.758; // kg CO2e / kWh (Suruhanjaya Tenaga Peninsular GEF 2021 Baseline)
export const SAJ_EMISSION_FACTOR = 0.344; // kg CO2e / m3 (Malaysian Water Supply Benchmark)

export const TNB_FACTOR_CITATION =
  "Suruhanjaya Tenaga Peninsular GEF 2021 (0.758 kg CO2e/kWh)";
export const SAJ_FACTOR_CITATION =
  "Malaysian Water Supply Benchmark (0.344 kg CO2e/m3)";

export const TARIFF_MIN_RM_PER_KWH = 0.45;
export const TARIFF_MAX_RM_PER_KWH = 0.75;
export const SAJ_MIN_RM_PER_M3 = 1.5;
export const SAJ_MAX_RM_PER_M3 = 7.0;
export const TARIFF_MISMATCH_CONFIDENCE = 45;

export const SAMPLE_BASELINE_JULY_KWH = 21_269;

export const CONTRACT_AT_RISK_RM = 350_000;
export const SEDA_SOLAR_RECURRING_RM = 32_500;
export const SME_CORP_GRANT_RM = 15_000;
export const YEAR_1_TOTAL_SAVINGS_RM = SEDA_SOLAR_RECURRING_RM + SME_CORP_GRANT_RM; // 47,500 (sample reference)

export const DEMO_REFERRAL_ID = "GL-JB-2026-8891";

export type UtilityProvider = "TNB" | "SAJ";
export type ReportTier = "pending" | "level1" | "level2";
export type AntiCheatOptionId = "option_a" | "option_b" | "option_c" | "option_d";
export type BillSourceMode = "sample" | "gemini" | "fallback" | "manual";

export interface UtilityBillRecord {
  provider: UtilityProvider;
  providerName: string;
  accountHolder: string;
  accountNumber: string;
  premiseAddress: string;
  billingPeriod: string;
  usage: number;
  unit: "kWh" | "m3";
  totalRm: number;
  rawConfidence: number;
  effectiveConfidence: number;
  spikePct: number | null;
  sourceMode: BillSourceMode;
  uploadedImageUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  missingFields?: string[];
  invalidBillingPeriod?: boolean;
  manuallyConfirmed?: boolean;
  fallbackReason?: string | null;
}

export interface TariffCrossCheckResult {
  applicable: boolean;
  passed: boolean;
  rateRmPerKwh: number | null;
  ratePerUnit: number | null;
  effectiveConfidence: number;
  warningMessage: string | null;
}

export interface ConsumptionAlertResult {
  hasComparisonData: boolean;
  variancePct: number | null;
  alertType: "increase" | "decrease" | "normal" | "insufficient_data";
  badgeText: string;
  summaryText: string;
}

export interface DynamicRecommendation {
  code: "01" | "02" | "03";
  title: string;
  badgeText: string;
  tone: "emerald" | "copper" | "amber" | "slate";
}

export interface BuyerReadinessResult {
  statusLabel: string;
  headlineText: string;
  reasonText: string;
  stampText: string;
}

export interface CarbonMetricsSummary {
  scope2PowerTco2e: number;
  scope3WaterTco2e: number;
  totalTco2e: number;
  monthlySpendRm: number;
  annualUtilitySpendRm: number;
  tariffCheck: TariffCrossCheckResult;
  sajTariffCheck: TariffCrossCheckResult;
  missingFields: string[];
  invalidPeriodBills: UtilityProvider[];
  hasValidationIssue: boolean;
  consumptionAlert: ConsumptionAlertResult;
}

export interface AntiCheatOption {
  id: AntiCheatOptionId;
  code: "Option A" | "Option B" | "Option C" | "Option D";
  title: string;
  description: string;
  isValid: boolean;
}

export const ANTI_CHEAT_OPTIONS: AntiCheatOption[] = [
  {
    id: "option_a",
    code: "Option A",
    title: "Urgent SG MNC Order + SEDA Solar/SELCO Plan",
    description:
      "Verified overtime production shift for Singapore electronics buyer; mitigating baseline via rooftop SELCO solar offset.",
    isValid: true,
  },
  {
    id: "option_b",
    code: "Option B",
    title: "Scheduled Machinery Maintenance",
    description:
      "Temporary CNC & compressor recalibration test run during August shutdown window; normal load resumes next cycle.",
    isValid: true,
  },
  {
    id: "option_c",
    code: "Option C",
    title: "Unknown / No Mitigation Plan",
    description:
      "Unable to substantiate abnormal electricity variance or commit to energy corrective action.",
    isValid: false,
  },
  {
    id: "option_d",
    code: "Option D",
    title: "Other reason (please specify)",
    description: "Custom explanation provided by the enterprise.",
    isValid: true,
  },
];

export const PASIR_GUDANG_TNB_SAMPLE: UtilityBillRecord = {
  provider: "TNB",
  providerName: "Tenaga Nasional Berhad (TNB)",
  accountHolder: "Kilang Precision Pasir Gudang Sdn Bhd",
  accountNumber: "2204-8819-4012",
  premiseAddress: "PLO 42, Jalan Keluli 3, Kawasan Perindustrian Pasir Gudang, 81700 Johor",
  billingPeriod: "01 Aug 2026 – 31 Aug 2026",
  usage: 28_500,
  unit: "kWh",
  totalRm: 18_000,
  rawConfidence: 98,
  effectiveConfidence: 98,
  spikePct: 34,
  sourceMode: "sample",
  missingFields: [],
  invalidBillingPeriod: false,
  manuallyConfirmed: true,
};

export const PASIR_GUDANG_SAJ_SAMPLE: UtilityBillRecord = {
  provider: "SAJ",
  providerName: "Ranhill SAJ Sdn Bhd",
  accountHolder: "Kilang Precision Pasir Gudang Sdn Bhd",
  accountNumber: "SAJ-PG-0094821",
  premiseAddress: "PLO 42, Jalan Keluli 3, Kawasan Perindustrian Pasir Gudang, 81700 Johor",
  billingPeriod: "01 Aug 2026 – 31 Aug 2026",
  usage: 1_420,
  unit: "m3",
  totalRm: 3_200,
  rawConfidence: 96,
  effectiveConfidence: 96,
  spikePct: null,
  sourceMode: "sample",
  missingFields: [],
  invalidBillingPeriod: false,
  manuallyConfirmed: true,
};

export function isValidBillingPeriod(period: string): boolean {
  const trimmed = period.trim();
  if (trimmed.length < 4) return false;
  const hasMonthOrYear =
    /\b20\d{2}\b/.test(trimmed) ||
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i.test(trimmed) ||
    /\d{1,2}[/-]\d{1,2}/.test(trimmed);
  return hasMonthOrYear;
}

export function validateBillFields(bill: UtilityBillRecord | null): {
  missingFields: string[];
  invalidBillingPeriod: boolean;
} {
  if (!bill) {
    return { missingFields: [], invalidBillingPeriod: false };
  }
  const missingFields: string[] = [];
  if (!bill.accountHolder.trim()) missingFields.push(`${bill.provider} Company Name`);
  if (!bill.billingPeriod.trim()) missingFields.push(`${bill.provider} Billing Period`);
  if (!Number.isFinite(bill.usage) || bill.usage <= 0) {
    missingFields.push(`${bill.provider} Usage (${bill.unit})`);
  }
  if (!Number.isFinite(bill.totalRm) || bill.totalRm <= 0) {
    missingFields.push(`${bill.provider} Amount (RM)`);
  }
  const invalidBillingPeriod =
    Boolean(bill.billingPeriod.trim()) && !isValidBillingPeriod(bill.billingPeriod);

  return { missingFields, invalidBillingPeriod };
}

export function checkTnbTariff(
  totalRm: number,
  totalKwh: number,
  rawConfidence: number
): TariffCrossCheckResult {
  if (!Number.isFinite(totalRm) || !Number.isFinite(totalKwh) || totalKwh <= 0 || totalRm <= 0) {
    return {
      applicable: true,
      passed: false,
      rateRmPerKwh: null,
      ratePerUnit: null,
      effectiveConfidence: TARIFF_MISMATCH_CONFIDENCE,
      warningMessage:
        "TNB Validation Warning: Missing or non-positive kWh/RM value. Confidence reduced to 45% for manual review.",
    };
  }

  const rateRmPerKwh = totalRm / totalKwh;
  const passed =
    rateRmPerKwh >= TARIFF_MIN_RM_PER_KWH && rateRmPerKwh <= TARIFF_MAX_RM_PER_KWH;

  if (!passed) {
    return {
      applicable: true,
      passed: false,
      rateRmPerKwh,
      ratePerUnit: rateRmPerKwh,
      effectiveConfidence: TARIFF_MISMATCH_CONFIDENCE,
      warningMessage: `Tariff Anomaly Detected: Implied rate is RM ${rateRmPerKwh.toFixed(
        2
      )}/kWh, outside reference SME heuristic (RM ${TARIFF_MIN_RM_PER_KWH.toFixed(
        2
      )
        } – RM ${TARIFF_MAX_RM_PER_KWH.toFixed(
          2
        )
        } /kWh; ST RP4 Capacity/AFA charges can vary). Confidence dropped to 45 % for manual review.`,
    };
  }

  return {
    applicable: true,
    passed: true,
    rateRmPerKwh,
    ratePerUnit: rateRmPerKwh,
    effectiveConfidence: rawConfidence,
    warningMessage: null,
  };
}

export function checkSajTariff(
  totalRm: number,
  totalM3: number,
  rawConfidence: number
): TariffCrossCheckResult {
  if (!Number.isFinite(totalRm) || !Number.isFinite(totalM3) || totalM3 <= 0 || totalRm <= 0) {
    return {
      applicable: true,
      passed: false,
      rateRmPerKwh: null,
      ratePerUnit: null,
      effectiveConfidence: TARIFF_MISMATCH_CONFIDENCE,
      warningMessage:
        "SAJ Validation Warning: Missing or non-positive m3/RM value. Confidence reduced to 45% for manual review.",
    };
  }

  const ratePerM3 = totalRm / totalM3;
  const passed = ratePerM3 >= SAJ_MIN_RM_PER_M3 && ratePerM3 <= SAJ_MAX_RM_PER_M3;

  if (!passed) {
    return {
      applicable: true,
      passed: false,
      rateRmPerKwh: null,
      ratePerUnit: ratePerM3,
      effectiveConfidence: TARIFF_MISMATCH_CONFIDENCE,
      warningMessage: `SAJ Amount Warning: Implied water rate is RM ${ratePerM3.toFixed(
        2
      )
        }/m3, outside typical commercial water plausibility band (RM ${SAJ_MIN_RM_PER_M3.toFixed(
          2
        )
        } – RM ${SAJ_MAX_RM_PER_M3.toFixed(2)}/m3). Verify m3 and RM values.`,
    };
  }

  return {
    applicable: true,
    passed: true,
    rateRmPerKwh: null,
    ratePerUnit: ratePerM3,
    effectiveConfidence: rawConfidence,
    warningMessage: null,
  };
}

export function applyTariffGuardrail(bill: UtilityBillRecord): UtilityBillRecord {
  const { missingFields, invalidBillingPeriod } = validateBillFields(bill);
  const check =
    bill.provider === "TNB"
      ? checkTnbTariff(bill.totalRm, bill.usage, bill.rawConfidence)
      : checkSajTariff(bill.totalRm, bill.usage, bill.rawConfidence);

  const effectiveConfidence =
    bill.sourceMode === "fallback"
      ? 0
      : missingFields.length > 0 || invalidBillingPeriod
        ? Math.min(check.effectiveConfidence, TARIFF_MISMATCH_CONFIDENCE)
        : check.effectiveConfidence;

  return {
    ...bill,
    missingFields,
    invalidBillingPeriod,
    effectiveConfidence,
  };
}

export function computeConsumptionAlert(
  tnb: UtilityBillRecord | null,
  previousTnbKwh: number | null = null
): ConsumptionAlertResult {
  if (!tnb || !Number.isFinite(tnb.usage) || tnb.usage <= 0) {
    return {
      hasComparisonData: false,
      variancePct: null,
      alertType: "insufficient_data",
      badgeText: "No Power Data",
      summaryText: "Load or upload a TNB bill to evaluate monthly power consumption.",
    };
  }

  let variancePct: number | null = null;
  let comparisonSource = "";

  if (tnb.sourceMode === "sample") {
    variancePct = Math.round(
      ((tnb.usage - SAMPLE_BASELINE_JULY_KWH) / SAMPLE_BASELINE_JULY_KWH) * 100
    );
    comparisonSource = `July baseline(${SAMPLE_BASELINE_JULY_KWH.toLocaleString("en-MY")} kWh)`;
  } else if (previousTnbKwh !== null && Number.isFinite(previousTnbKwh) && previousTnbKwh > 0) {
    variancePct = Math.round(((tnb.usage - previousTnbKwh) / previousTnbKwh) * 100);
    comparisonSource = `previous session bill(${previousTnbKwh.toLocaleString("en-MY")} kWh)`;
  } else if (typeof tnb.spikePct === "number" && Number.isFinite(tnb.spikePct)) {
    variancePct = Math.round(tnb.spikePct);
    comparisonSource = "extracted bill comparison";
  }

  if (variancePct === null) {
    return {
      hasComparisonData: false,
      variancePct: null,
      alertType: "insufficient_data",
      badgeText: "Single Cycle Only",
      summaryText:
        "Insufficient prior-month history for the active bill; upload a prior cycle to detect spikes or drops.",
    };
  }

  if (variancePct >= 15) {
    return {
      hasComparisonData: true,
      variancePct,
      alertType: "increase",
      badgeText: `+ ${variancePct}% Spike`,
      summaryText: `Electricity increased by + ${variancePct}% compared to ${comparisonSource}. Document operational reason below.`,
    };
  }

  if (variancePct <= -15) {
    return {
      hasComparisonData: true,
      variancePct,
      alertType: "decrease",
      badgeText: `${variancePct}% Drop`,
      summaryText: `Electricity decreased by ${variancePct}% compared to ${comparisonSource}. Verify meter reading or partial - month shift.`,
    };
  }

  return {
    hasComparisonData: true,
    variancePct,
    alertType: "normal",
    badgeText: `${variancePct >= 0 ? `+${variancePct}` : variancePct}% Normal`,
    summaryText: `Electricity variance(${variancePct >= 0 ? `+${variancePct}` : variancePct}%) is within normal ±15 % range vs.${comparisonSource}.`,
  };
}

export function calculateCarbonMetrics(
  tnb: UtilityBillRecord | null,
  saj: UtilityBillRecord | null,
  previousTnbKwh: number | null = null
): CarbonMetricsSummary {
  const tnbKwh = tnb && Number.isFinite(tnb.usage) && tnb.usage > 0 ? tnb.usage : 0;
  const sajM3 = saj && Number.isFinite(saj.usage) && saj.usage > 0 ? saj.usage : 0;

  // Round each scope to 2 decimal places so Scope 2 (21.60) + Scope 3 (0.49) = Total (22.09)
  const scope2PowerTco2e = Number(((tnbKwh * TNB_EMISSION_FACTOR) / 1000).toFixed(2));
  const scope3WaterTco2e = Number(((sajM3 * SAJ_EMISSION_FACTOR) / 1000).toFixed(2));
  const totalTco2e = Number((scope2PowerTco2e + scope3WaterTco2e).toFixed(2));

  const monthlySpendRm =
    (tnb && Number.isFinite(tnb.totalRm) && tnb.totalRm > 0 ? tnb.totalRm : 0) +
    (saj && Number.isFinite(saj.totalRm) && saj.totalRm > 0 ? saj.totalRm : 0);
  const annualUtilitySpendRm = Number((monthlySpendRm * 12).toFixed(2));

  const tariffCheck = tnb
    ? checkTnbTariff(tnb.totalRm, tnb.usage, tnb.rawConfidence)
    : {
      applicable: false,
      passed: false,
      rateRmPerKwh: null,
      ratePerUnit: null,
      effectiveConfidence: 0,
      warningMessage: null,
    };

  const sajTariffCheck = saj
    ? checkSajTariff(saj.totalRm, saj.usage, saj.rawConfidence)
    : {
      applicable: false,
      passed: false,
      rateRmPerKwh: null,
      ratePerUnit: null,
      effectiveConfidence: 0,
      warningMessage: null,
    };

  const tnbVal = validateBillFields(tnb);
  const sajVal = validateBillFields(saj);
  const missingFields = [...tnbVal.missingFields, ...sajVal.missingFields];
  const invalidPeriodBills: UtilityProvider[] = [];
  if (tnbVal.invalidBillingPeriod) invalidPeriodBills.push("TNB");
  if (sajVal.invalidBillingPeriod) invalidPeriodBills.push("SAJ");

  const hasValidationIssue =
    missingFields.length > 0 ||
    invalidPeriodBills.length > 0 ||
    (tariffCheck.applicable && !tariffCheck.passed) ||
    (sajTariffCheck.applicable && !sajTariffCheck.passed);

  const consumptionAlert = computeConsumptionAlert(tnb, previousTnbKwh);

  return {
    scope2PowerTco2e,
    scope3WaterTco2e,
    totalTco2e,
    monthlySpendRm,
    annualUtilitySpendRm,
    tariffCheck,
    sajTariffCheck,
    missingFields,
    invalidPeriodBills,
    hasValidationIssue,
    consumptionAlert,
  };
}

export function generateDynamicRecommendations(
  tnb: UtilityBillRecord | null,
  saj: UtilityBillRecord | null,
  metrics: CarbonMetricsSummary
): DynamicRecommendation[] {
  const tnbKwh = tnb?.usage ?? 0;
  const tnbRm = tnb?.totalRm ?? 0;
  const sajM3 = saj?.usage ?? 0;

  if (tnbKwh <= 0 && sajM3 <= 0) {
    return [
      {
        code: "01",
        title: "Upload TNB Bill for Solar / Efficiency Sizing",
        badgeText: "Pending Data",
        tone: "slate",
      },
      {
        code: "02",
        title: "Upload Ranhill SAJ Bill for Water Audit",
        badgeText: "Pending Data",
        tone: "slate",
      },
      {
        code: "03",
        title: "MIDA GITA & GTFS 5.0 / PKSlestari Check",
        badgeText: "Eligibility Req.",
        tone: "copper",
      },
    ];
  }

  const annualTnbRm = tnbRm * 12;
  const estSolarMin = Math.round(annualTnbRm * 0.25);
  const estSolarMax = Math.round(annualTnbRm * 0.35);
  const tariffConfirmationPending =
    metrics.tariffCheck.applicable && !metrics.tariffCheck.passed;

  const item1: DynamicRecommendation =
    tnbKwh >= 15_000
      ? {
        code: "01",
        title:
          tnbKwh > 150_000
            ? "SEDA SELCO Solar (High Daytime Load)"
            : "SEDA Solar ATAP / SELCO Plan",
        badgeText: tariffConfirmationPending
          ? "Pending Tariff Confirmation"
          : annualTnbRm > 0
            ? `Est. ${formatRM(estSolarMin)} – ${formatRM(estSolarMax)}/yr`
            : "Site Survey Req.",
        tone: "emerald",
      }
      : tnbKwh > 0
        ? {
          code: "01",
          title: "LED, VSD & Peak Demand Efficiency Audit",
          badgeText: tariffConfirmationPending
            ? "Pending Tariff Confirmation"
            : annualTnbRm > 0
              ? `Est. ${formatRM(Math.round(annualTnbRm * 0.12))}/yr`
              : "Est. 10–15%",
          tone: "emerald",
        }
        : {
          code: "01",
          title: "Add TNB Electricity Bill for Scope 2 Plan",
          badgeText: "Pending TNB",
          tone: "slate",
        };

  const item2: DynamicRecommendation =
    sajM3 >= 1_000
      ? {
        code: "02",
        title: "High Water Use: Sub-Metering & Leak Check",
        badgeText: "Est. 10–20% m3",
        tone: "amber",
      }
      : metrics.consumptionAlert.alertType === "increase"
        ? {
          code: "02",
          title: "Peak Load & Compressor Recalibration",
          badgeText: `${metrics.consumptionAlert.badgeText} Trigger`,
          tone: "amber",
        }
        : {
          code: "02",
          title: "SME Corp PKSlestari ESG Assessment",
          badgeText: "Financing / Guide",
          tone: "emerald",
        };

  const item3: DynamicRecommendation = {
    code: "03",
    title: "MGTC GITA Asset & GTFS 5.0 Financing",
    badgeText: tnbKwh >= 15_000 ? "Eligibility Req." : "Check Criteria",
    tone: "copper",
  };

  return [item1, item2, item3];
}

export function evaluateBuyerReadiness(
  tnb: UtilityBillRecord | null,
  saj: UtilityBillRecord | null,
  metrics: CarbonMetricsSummary,
  selectedOptionId: AntiCheatOptionId | null,
  reportTier: ReportTier
): BuyerReadinessResult {
  if (!tnb && !saj) {
    return {
      statusLabel: "Ready for Utility Bills",
      headlineText: "Upload or Load Sample Bills to Run Audit",
      reasonText:
        "Load your TNB and Ranhill SAJ bills to calculate emissions and assess buyer audit readiness.",
      stampText: "READY",
    };
  }

  if (metrics.hasValidationIssue) {
    return {
      statusLabel: "Illustrative Readiness Check (Review Needed)",
      headlineText: "Manual Verification Required",
      reasonText:
        metrics.missingFields.length > 0
          ? `Missing fields: ${metrics.missingFields.join(", ")}. Confirm values before buyer submission.`
          : metrics.tariffCheck.warningMessage ||
          metrics.sajTariffCheck.warningMessage ||
          "Invalid billing period format detected.",
      stampText: "NEEDS REVIEW",
    };
  }

  if (selectedOptionId === "option_c") {
    return {
      statusLabel: "Illustrative Scenario (High Buyer Friction)",
      headlineText: `${formatRM(CONTRACT_AT_RISK_RM)} Illustrative Tender Exposure`,
      reasonText:
        "Option C leaves consumption variance unexplained without a corrective plan; buyers requesting Scope 3 data may flag incomplete disclosures.",
      stampText: "REJECTED",
    };
  }

  if (reportTier === "level2") {
    return {
      statusLabel: "Simulated Level 2 Preview (Demo Only)",
      headlineText: `${formatCarbon(metrics.totalTco2e)} Preview Verified`,
      reasonText: `Demonstrates post-audit state for ${formatRM(
        CONTRACT_AT_RISK_RM
      )} illustrative buyer review. Real Level 2 requires accredited ISO 14064-3 verification.`,
      stampText: "LEVEL 2: SIMULATED",
    };
  }

  if (reportTier === "level1") {
    return {
      statusLabel: "Provisional Disclosure Ready",
      headlineText: `${formatCarbon(metrics.totalTco2e)} Level 1 Disclosed`,
      reasonText:
        "Bill-based preliminary report issued with owner attestation; buyer acceptance criteria vary across SGX/JS-SEZ MNCs.",
      stampText: "LEVEL 1: BILL-BASED REPORT",
    };
  }

  return {
    statusLabel: "Illustrative Scenario (Pending Sign-Off)",
    headlineText: `${formatRM(CONTRACT_AT_RISK_RM)} Illustrative Tender Exposure`,
    reasonText:
      metrics.consumptionAlert.alertType === "increase"
        ? `Unattested ${metrics.consumptionAlert.badgeText} variance; generate Level 1 Report to attach operational justification.`
        : "Utility metrics validated; click Generate Level 1 Report to issue preliminary disclosure.",
    stampText: "PENDING SIGN-OFF",
  };
}

export function generateSessionCode(prefix: "GL-JSSEZ" | "GL-JB"): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-2026-${digits}`;
}

export function formatRM(amount: number): string {
  return `RM ${Math.round(amount).toLocaleString("en-MY")}`;
}

export function formatCarbon(tco2e: number): string {
  return `${tco2e.toFixed(2)} tCO2e`;
}
