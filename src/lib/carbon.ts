export const TNB_EMISSION_FACTOR = 0.758; // kg CO2e / kWh (Latest Published ST / MGTC Baseline)
export const SAJ_EMISSION_FACTOR = 0.344; // kg CO2e / m3 (Malaysian Water Benchmark)

export const TARIFF_MIN_RM_PER_KWH = 0.45;
export const TARIFF_MAX_RM_PER_KWH = 0.75;
export const TARIFF_MISMATCH_CONFIDENCE = 45;

export const CONTRACT_AT_RISK_RM = 350_000;
export const SEDA_SOLAR_RECURRING_RM = 32_500;
export const SME_CORP_GRANT_RM = 15_000;
export const YEAR_1_TOTAL_SAVINGS_RM = SEDA_SOLAR_RECURRING_RM + SME_CORP_GRANT_RM; // 47,500

export const DEMO_REFERRAL_ID = "GL-JB-2026-8891";

export type UtilityProvider = "TNB" | "SAJ";
export type ReportTier = "pending" | "level1" | "level2";
export type AntiCheatOptionId = "option_a" | "option_b" | "option_c" | "option_d";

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
  sourceMode: "sample" | "gemini" | "fallback";
  uploadedImageUrl?: string | null;
  fileName?: string | null;
}

export interface TariffCrossCheckResult {
  applicable: boolean;
  passed: boolean;
  rateRmPerKwh: number | null;
  effectiveConfidence: number;
  warningMessage: string | null;
}

export interface CarbonMetricsSummary {
  scope2PowerTco2e: number;
  scope3WaterTco2e: number;
  totalTco2e: number;
  monthlySpendRm: number;
  annualUtilitySpendRm: number;
  tariffCheck: TariffCrossCheckResult;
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
      "Unable to substantiate +34% electricity surge or commit to energy corrective action.",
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
};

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
      effectiveConfidence: TARIFF_MISMATCH_CONFIDENCE,
      warningMessage:
        "Tariff Cross-Check Warning: Unable to verify RM/kWh ratio. Confidence reduced to 45% for manual bill review.",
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
      effectiveConfidence: TARIFF_MISMATCH_CONFIDENCE,
      warningMessage: `Tariff Anomaly Detected: Implied rate is RM ${rateRmPerKwh.toFixed(
        2
      )}/kWh, outside normal Malaysian commercial/industrial band (RM ${TARIFF_MIN_RM_PER_KWH.toFixed(
        2
      )} – RM ${TARIFF_MAX_RM_PER_KWH.toFixed(2)}/kWh). Extraction confidence dropped to 45%.`,
    };
  }

  return {
    applicable: true,
    passed: true,
    rateRmPerKwh,
    effectiveConfidence: rawConfidence,
    warningMessage: null,
  };
}

export function applyTariffGuardrail(tnb: UtilityBillRecord): UtilityBillRecord {
  const check = checkTnbTariff(tnb.totalRm, tnb.usage, tnb.rawConfidence);
  return {
    ...tnb,
    effectiveConfidence: check.effectiveConfidence,
  };
}

export function calculateCarbonMetrics(
  tnb: UtilityBillRecord | null,
  saj: UtilityBillRecord | null
): CarbonMetricsSummary {
  const tnbKwh = tnb?.usage ?? 0;
  const sajM3 = saj?.usage ?? 0;

  // Round each scope to 2 decimal places so Scope 2 (21.60) + Scope 3 (0.49) = Total (22.09)
  const scope2PowerTco2e = Number(((tnbKwh * TNB_EMISSION_FACTOR) / 1000).toFixed(2));
  const scope3WaterTco2e = Number(((sajM3 * SAJ_EMISSION_FACTOR) / 1000).toFixed(2));
  const totalTco2e = Number((scope2PowerTco2e + scope3WaterTco2e).toFixed(2));

  const monthlySpendRm = (tnb?.totalRm ?? 0) + (saj?.totalRm ?? 0);
  const annualUtilitySpendRm = monthlySpendRm * 12;

  const tariffCheck = tnb
    ? checkTnbTariff(tnb.totalRm, tnb.usage, tnb.rawConfidence)
    : {
      applicable: false,
      passed: false,
      rateRmPerKwh: null,
      effectiveConfidence: 0,
      warningMessage: null,
    };

  return {
    scope2PowerTco2e,
    scope3WaterTco2e,
    totalTco2e,
    monthlySpendRm,
    annualUtilitySpendRm,
    tariffCheck,
  };
}

export function formatRM(amount: number): string {
  return `RM ${Math.round(amount).toLocaleString("en-MY")}`;
}

export function formatCarbon(tco2e: number): string {
  return `${tco2e.toFixed(2)} tCO2e`;
}
