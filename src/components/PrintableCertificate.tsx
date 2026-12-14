"use client";

import React from "react";
import {
  ANTI_CHEAT_OPTIONS,
  AntiCheatOptionId,
  CONTRACT_AT_RISK_RM,
  CarbonMetricsSummary,
  ReportTier,
  SAJ_EMISSION_FACTOR,
  TNB_EMISSION_FACTOR,
  UtilityBillRecord,
  YEAR_1_TOTAL_SAVINGS_RM,
  formatCarbon,
  formatRM,
} from "@/lib/carbon";

interface PrintableCertificateProps {
  tnbBill: UtilityBillRecord | null;
  sajBill: UtilityBillRecord | null;
  metrics: CarbonMetricsSummary;
  reportTier: ReportTier;
  selectedOptionId: AntiCheatOptionId | null;
  customReason?: string;
  generatedAt: string | null;
  verifiedAt: string | null;
}

export function PrintableCertificate({
  tnbBill,
  sajBill,
  metrics,
  reportTier,
  selectedOptionId,
  customReason = "",
  generatedAt,
  verifiedAt,
}: PrintableCertificateProps) {
  const selectedOption = ANTI_CHEAT_OPTIONS.find((opt) => opt.id === selectedOptionId);
  const companyName =
    tnbBill?.accountHolder ||
    sajBill?.accountHolder ||
    "Kilang Precision Pasir Gudang Sdn Bhd";
  const premiseAddress =
    tnbBill?.premiseAddress ||
    sajBill?.premiseAddress ||
    "PLO 42, Jalan Keluli 3, Kawasan Perindustrian Pasir Gudang, 81700 Johor";
  const billingPeriod =
    tnbBill?.billingPeriod || sajBill?.billingPeriod || "01 Aug 2026 – 31 Aug 2026";

  const isLevel2 = reportTier === "level2";
  const isLevel1 = reportTier === "level1";

  return (
    <section
      aria-label="Printable A4 Carbon Certificate"
      className="hidden print-only mx-auto max-w-[210mm] bg-white p-10 text-slate-900"
    >
      {/* Top Banner */}
      <div className="flex items-start justify-between border-b-4 border-emerald-900 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-900">
            GreenLog JS-SEZ • Johor-Singapore Special Economic Zone
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            SME Carbon Disclosure &amp; Buyer Audit Certificate
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            SGX Scope 3 Supplier Readiness • Malaysia PDPA 2010 Ephemeral Audit Trail
          </p>
        </div>
        <div className="text-right text-xs">
          <p className="whitespace-nowrap font-mono font-bold text-slate-900">
            CERT-ID: GL-JSSEZ-2026-08
          </p>
          <p className="whitespace-nowrap text-slate-600">Cycle: {billingPeriod}</p>
          {generatedAt && (
            <p className="whitespace-nowrap text-slate-500">Issued: {generatedAt}</p>
          )}
        </div>
      </div>

      {/* Tier Status Box */}
      <div
        className={`mt-4 rounded-lg border-2 p-3.5 ${
          isLevel2
            ? "border-emerald-800 bg-emerald-50"
            : isLevel1
            ? "border-amber-600 bg-amber-50"
            : "border-slate-400 bg-slate-50"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Verification Tier Classification
            </p>
            <p
              className={`mt-0.5 text-base font-extrabold tracking-tight ${
                isLevel2
                  ? "text-emerald-900"
                  : isLevel1
                  ? "text-amber-900"
                  : "text-slate-800"
              }`}
            >
              {isLevel2
                ? "LEVEL 2: VERIFIED & APPROVED CERTIFICATE"
                : isLevel1
                ? "LEVEL 1: BILL-BASED REPORT (Pending Independent Verification)"
                : "DRAFT PREVIEW: PENDING SME OWNER SIGN-OFF"}
            </p>
            <p className="mt-1 text-[11px] text-slate-700">
              {isLevel2
                ? `Independently verified by Independent ESG Verification Partner (${verifiedAt ?? "Verified"}). Approved for SGX Scope 3 MNC procurement submission.`
                : isLevel1
                ? "Derived deterministically from official TNB & Ranhill SAJ utility bills with SME owner attestation. Not yet independently verified; valid for preliminary JS-SEZ tender submission."
                : "Owner anti-cheat review and declaration pending completion."}
            </p>
          </div>
          <div className="shrink-0 rounded-md border border-current px-3 py-1.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider">Audit Status</p>
            <p className="text-sm font-black">
              {isLevel2 ? "APPROVED" : isLevel1 ? "PROVISIONAL" : "DRAFT"}
            </p>
          </div>
        </div>
      </div>

      {/* Entity & Financial Metrics Grid */}
      <div className="mt-4 grid grid-cols-3 items-stretch gap-3 text-xs">
        <div className="col-span-2 rounded-lg border border-slate-300 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Reporting SME Facility
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">{companyName}</p>
          <p className="mt-0.5 text-slate-600">{premiseAddress}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-slate-700">
            <span>TNB Acc: {tnbBill?.accountNumber ?? "N/A"}</span>
            <span>SAJ Acc: {sajBill?.accountNumber ?? "N/A"}</span>
            <span>
              Tariff Cross-Check:{" "}
              <strong>{metrics.tariffCheck.passed ? "PASSED" : "REVIEW"}</strong>
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-300 bg-slate-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Carbon Disclosure
          </p>
          <p className="mt-1 whitespace-nowrap font-mono text-2xl font-extrabold tabular-nums text-emerald-900">
            {formatCarbon(metrics.totalTco2e)}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            Annual Spend:{" "}
            <strong className="whitespace-nowrap tabular-nums">
              {formatRM(metrics.annualUtilitySpendRm)}
            </strong>
          </p>
          <p className="text-[11px] text-slate-600">
            SG Contract:{" "}
            <strong className="whitespace-nowrap tabular-nums">
              {formatRM(CONTRACT_AT_RISK_RM)}
            </strong>
          </p>
        </div>
      </div>

      {/* Scope Breakdown Table */}
      <div className="mt-4 overflow-hidden rounded-lg border border-slate-300">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-[10px] uppercase tracking-wider text-white">
            <tr>
              <th className="px-3 py-2">GHG Scope &amp; Utility Source</th>
              <th className="px-3 py-2 text-right">Activity Data</th>
              <th className="px-3 py-2 text-right">Monthly Spend</th>
              <th className="px-3 py-2 text-right">Emission Factor</th>
              <th className="px-3 py-2 text-right">Emissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="px-3 py-2.5 font-semibold text-slate-900">
                Scope 2 — Purchased Electricity (TNB)
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums">
                {tnbBill ? `${tnbBill.usage.toLocaleString("en-MY")} kWh` : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-semibold tabular-nums">
                {tnbBill ? formatRM(tnbBill.totalRm) : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-slate-600">
                {TNB_EMISSION_FACTOR} kg CO2e/kWh
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900">
                {formatCarbon(metrics.scope2PowerTco2e)}
              </td>
            </tr>
            <tr>
              <td className="px-3 py-2.5 font-semibold text-slate-900">
                Scope 3 — Industrial Water Supply (Ranhill SAJ)
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums">
                {sajBill ? `${sajBill.usage.toLocaleString("en-MY")} m3` : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-semibold tabular-nums">
                {sajBill ? formatRM(sajBill.totalRm) : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-slate-600">
                {SAJ_EMISSION_FACTOR} kg CO2e/m3
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900">
                {formatCarbon(metrics.scope3WaterTco2e)}
              </td>
            </tr>
          </tbody>
          <tfoot className="bg-emerald-950 text-white">
            <tr>
              <td className="px-3 py-2.5 font-bold" colSpan={2}>
                Total Verified Utility Footprint (Phase 1 Boundary)
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-bold tabular-nums">
                {formatRM(metrics.monthlySpendRm)} / mo
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right text-[10px] text-emerald-200">
                ST / MGTC &amp; Water Benchmark
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-sm font-extrabold tabular-nums">
                {formatCarbon(metrics.totalTco2e)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Anomaly Attestation & Decarbonization Plan (Equal Height) */}
      <div className="mt-4 grid grid-cols-2 items-stretch gap-3 text-xs">
        <div className="flex h-full flex-col justify-between rounded-lg border border-slate-300 p-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Anti-Cheat Anomaly Attestation (+34% Aug Power Spike)
            </p>
            <p className="mt-1 font-bold text-slate-900">
              {selectedOption
                ? `${selectedOption.code}: ${selectedOption.title}`
                : "No owner attestation selected"}
            </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
            {selectedOptionId === "option_d"
              ? customReason.trim() || "Awaiting SME owner explanation."
              : selectedOption?.description || "Awaiting SME owner explanation."}
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-lg border border-slate-300 p-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Decarbonization &amp; Green Financing Pathway
            </p>
            <p className="mt-1 whitespace-nowrap text-sm font-extrabold tabular-nums text-emerald-900">
              Est. Year-1 Savings &amp; Grants: +{formatRM(YEAR_1_TOTAL_SAVINGS_RM)}
            </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">
            RM 32,500/yr SEDA Solar/SELCO + RM 15,000 SME Corp Grant • MIDA GITA &amp; GTFS
            eligible for long-term Scope 2 intensity reduction.
          </p>
        </div>
      </div>

      {/* Signatures & Footnotes */}
      <div className="mt-5 grid grid-cols-2 gap-6 border-t border-slate-300 pt-4 text-xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            SME Authorized Signatory
          </p>
          <div className="mt-6 border-b border-slate-400 pb-1 font-semibold text-slate-800">
            {reportTier === "pending"
              ? "Pending Owner Sign-Off"
              : "Digitally Signed — Managing Director, Kilang Precision Pasir Gudang Sdn Bhd"}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Independent Third-Party Verification
          </p>
          <div className="mt-6 border-b border-slate-400 pb-1 font-semibold text-slate-800">
            {isLevel2
              ? `Verified & Approved — Independent ESG Verification Partner (${verifiedAt ?? "2026"})`
              : "Pending Independent Verification (Level 1 Bill-Based Disclosure)"}
          </div>
        </div>
      </div>

      <footer className="mt-4 border-t border-slate-200 pt-2.5 text-[10px] leading-relaxed text-slate-500">
        <strong>Methodology &amp; Official Baselines:</strong> TNB Peninsular Grid Emission Factor{" "}
        <code>0.758 kg CO2e/kWh</code> (Latest Published ST / MGTC Baseline); Ranhill SAJ Water
        Factor <code>0.344 kg CO2e/m3</code> (Malaysian Water Benchmark). Phase 1 Scope Boundary:
        Scope 2 Electricity &amp; Scope 3 Water (Phase 2 Scope 1 Diesel &amp; Fleet Fuel planned).
        Generated via GreenLog JS-SEZ — 100% Free for Johor SMEs.
      </footer>
    </section>
  );
}
