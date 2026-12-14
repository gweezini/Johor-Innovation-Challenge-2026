"use client";

import React from "react";
import {
  ANTI_CHEAT_OPTIONS,
  AntiCheatOptionId,
  CONTRACT_AT_RISK_RM,
  CarbonMetricsSummary,
  ReportTier,
  SAJ_EMISSION_FACTOR,
  SAJ_FACTOR_CITATION,
  TNB_EMISSION_FACTOR,
  TNB_FACTOR_CITATION,
  UtilityBillRecord,
  formatCarbon,
  formatRM,
  generateDynamicRecommendations,
} from "@/lib/carbon";

interface PrintableCertificateProps {
  reportId?: string;
  tnbBill: UtilityBillRecord | null;
  sajBill: UtilityBillRecord | null;
  metrics: CarbonMetricsSummary;
  reportTier: ReportTier;
  selectedOptionId: AntiCheatOptionId | null;
  generatedAt: string | null;
  verifiedAt: string | null;
}

export function PrintableCertificate({
  reportId = "GL-JSSEZ-2026-08",
  tnbBill,
  sajBill,
  metrics,
  reportTier,
  selectedOptionId,
  generatedAt,
  verifiedAt,
}: PrintableCertificateProps) {
  const selectedOption = ANTI_CHEAT_OPTIONS.find((opt) => opt.id === selectedOptionId);
  const companyName =
  tnbBill?.accountHolder?.trim() ||
    sajBill?.accountHolder?.trim() ||
    "SME Facility (Company Name Pending)";
  const premiseAddress =
  tnbBill?.premiseAddress?.trim() ||
    sajBill?.premiseAddress?.trim() ||
    "Johor, Malaysia";
  const billingPeriod =
  tnbBill?.billingPeriod?.trim() ||
    sajBill?.billingPeriod?.trim() ||
    "Current Reporting Cycle";

  const isLevel2 = reportTier === "level2";
  const isLevel1 = reportTier === "level1";

  const recommendations = generateDynamicRecommendations(tnbBill, sajBill, metrics);
  const sourceLabels = [
    tnbBill ? `TNB (${tnbBill.sourceMode})` : null,
    sajBill ? `SAJ (${sajBill.sourceMode})` : null,
  ]
    .filter(Boolean)
    .join(" • ");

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
            SME Carbon Disclosure &amp; Preliminary Readiness Report
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Data Sources: {sourceLabels || "None"} • Zero Server Storage
          </p>
        </div>
        <div className="text-right text-xs">
          <p className="whitespace-nowrap font-mono font-bold text-slate-900">
            REPORT-ID: {reportId}
          </p>
          <p className="whitespace-nowrap text-slate-600">Cycle: {billingPeriod}</p>
          {generatedAt && (
            <p className="whitespace-nowrap text-slate-500">Issued: {generatedAt}</p>
          )}
        </div>
      </div>

      {/* Tier Status Box */}
      <div
        className={`mt-4 rounded-lg border-2 p-3.5 ${isLevel2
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
              className={`mt-0.5 text-base font-extrabold tracking-tight ${isLevel2
                ? "text-emerald-900"
                : isLevel1
                  ? "text-amber-900"
                  : "text-slate-800"
                }`}
            >
              {isLevel2
                  ? "LEVEL 2 PREVIEW: SIMULATED VERIFICATION LAYOUT"
                  : isLevel1
              ? "LEVEL 1: BILL-BASED REPORT (Preliminary • Not Independently Verified)"
                : "DRAFT PREVIEW: PENDING SME OWNER SIGN-OFF"}
            </p>
            <p className="mt-1 text-[11px] text-slate-700">
              {isLevel2
                  ? `UI Demonstration Preview (${verifiedAt ?? "Demo"}). Independent third-party verification under ISO 14064-3 is required before claiming formal buyer certification.`
                  : isLevel1
              ? "Calculated deterministically from user-provided TNB & Ranhill SAJ utility records with SME attestation. Preliminary bill-based estimate only; not independently audited."
                : "Owner review and variance attestation pending completion."}
            </p>
          </div>
          <div className="shrink-0 rounded-md border border-current px-3 py-1.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider">Audit Status</p>
            <p className="text-sm font-black">
              {isLevel2 ? "SIMULATED" : isLevel1 ? "PROVISIONAL" : "DRAFT"}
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
            <span>TNB Acc: {tnbBill?.accountNumber || "N/A"}</span>
            <span>SAJ Acc: {sajBill?.accountNumber || "N/A"}</span>
            <span>
              Validation:{" "}
              <strong>
                {metrics.hasValidationIssue ? "REVIEW FLAGGED" : "PASSED"}
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-300 bg-slate-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Estimated Utility Footprint
          </p>
          <p className="mt-1 whitespace-nowrap font-mono text-2xl font-extrabold tabular-nums text-emerald-900">
            {formatCarbon(metrics.totalTco2e)}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            Annualized (12×):{" "}
            <strong className="whitespace-nowrap tabular-nums">
              {formatRM(metrics.annualUtilitySpendRm)}
            </strong>
          </p>
          <p className="text-[11px] text-slate-600">
            Illustrative Scenario:{" "}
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
                {tnbBill && tnbBill.usage > 0
                  ? `${tnbBill.usage.toLocaleString("en-MY")} kWh`
                  : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-semibold tabular-nums">
                {tnbBill && tnbBill.totalRm > 0 ? formatRM(tnbBill.totalRm) : "—"}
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
                Scope 3 (Cat 1) — Water Supply (Ranhill SAJ)
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums">
                {sajBill && sajBill.usage > 0
                  ? `${sajBill.usage.toLocaleString("en-MY")} m3`
                  : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-semibold tabular-nums">
                {sajBill && sajBill.totalRm > 0 ? formatRM(sajBill.totalRm) : "—"}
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
                Total Preliminary Utility Footprint (Phase 1 Boundary)
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-bold tabular-nums">
                {formatRM(metrics.monthlySpendRm)} / mo
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right text-[10px] text-emerald-200">
                ST 2021 &amp; UK DEFRA Proxy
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
              Operational Attestation ({metrics.consumptionAlert.badgeText})
            </p>
            <p className="mt-1 font-bold text-slate-900">
              {selectedOption
                ? `${selectedOption.code}: ${selectedOption.title}`
                : "No owner attestation selected"}
            </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
            {selectedOption?.description || "Awaiting SME owner explanation."}
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-lg border border-slate-300 p-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Tailored Recommendations (Illustrative Estimates)
            </p>
              <p className="mt-1 text-xs font-extrabold text-emerald-900">
                {recommendations[0]?.title} ({recommendations[0]?.badgeText})
              </p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">
            {recommendations[1]?.title} • {recommendations[2]?.title}. Subject to site survey and
            agency/bank eligibility checks.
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
            : `Attested for ${companyName}`}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Independent Third-Party Verification
          </p>
          <div className="mt-6 border-b border-slate-400 pb-1 font-semibold text-slate-800">
            {isLevel2
            ? `Simulated Preview Only (${verifiedAt ?? "Demo"}) — Not Accredited`
              : "Pending Independent Verification (Level 1 Bill-Based Estimate)"}
          </div>
        </div>
      </div>

      <footer className="mt-4 border-t border-slate-200 pt-2.5 text-[10px] leading-relaxed text-slate-500">
        <strong>Methodology &amp; Limitations:</strong> Electricity uses{" "}
        <code>{TNB_EMISSION_FACTOR} kg CO2e/kWh</code> ({TNB_FACTOR_CITATION}); Water uses{" "}
        <code>{SAJ_EMISSION_FACTOR} kg CO2e/m3</code> ({SAJ_FACTOR_CITATION}). Phase 1
        Boundary excludes Scope 1 diesel/fleet fuel and Scope 3 Cat 5 wastewater. Annual spend is a
        12× projection of the active cycle. Generated via GreenLog JS-SEZ.
      </footer>
    </section>
  );
}
