"use client";

import React, { useState } from "react";
import { X, Zap, Droplets, FileText, ShieldCheck, AlertTriangle } from "lucide-react";
import { SAMPLE_BASELINE_JULY_KWH, UtilityBillRecord, formatRM } from "@/lib/carbon";

interface BillSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  tnbBill: UtilityBillRecord | null;
  sajBill: UtilityBillRecord | null;
}

function getSourceModeText(bill: UtilityBillRecord): string {
  switch (bill.sourceMode) {
    case "gemini":
      return `Gemini 2.5 Flash OCR (${bill.effectiveConfidence}% Confidence)`;
    case "fallback":
      return "Demo Fallback Data (Not Live AI OCR)";
    case "manual":
      return `Manually Edited / Confirmed (${bill.effectiveConfidence}% Confidence)`;
    default:
      return `Pasir Gudang Sample (${bill.effectiveConfidence}% Confidence)`;
  }
}

export function BillSourceModal({
  isOpen,
  onClose,
  tnbBill,
  sajBill,
}: BillSourceModalProps) {
  const [activeTab, setActiveTab] = useState<"TNB" | "SAJ">("TNB");

  if (!isOpen) return null;

  const currentBill = activeTab === "TNB" ? tnbBill : sajBill;
  const variancePct =
    activeTab === "TNB" && currentBill
      ? currentBill.sourceMode === "sample"
        ? Math.round(
          ((currentBill.usage - SAMPLE_BASELINE_JULY_KWH) / SAMPLE_BASELINE_JULY_KWH) * 100
        )
        : currentBill.spikePct
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bill-source-modal-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-emerald-400" />
            <div>
              <h2 id="bill-source-modal-title" className="text-sm font-semibold">
                Original Utility Bill Source Preview
              </h2>
              <p className="text-[11px] text-slate-300">
                Ephemeral in-memory browser preview • Zero server database storage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close bill source preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("TNB")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeTab === "TNB"
              ? "bg-emerald-900 text-white shadow-xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
          >
            <Zap className="h-3.5 w-3.5" />
            TNB Electricity Bill (Scope 2)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("SAJ")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeTab === "SAJ"
              ? "bg-emerald-900 text-white shadow-xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            Ranhill SAJ Water Bill (Scope 3 Cat 1)
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {!currentBill ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No {activeTab} bill loaded yet. Upload a JPG/PNG bill or click{" "}
              <span className="font-semibold text-slate-700">
                Load Pasir Gudang Sample
              </span>
              .
            </div>
          ) : currentBill.uploadedImageUrl ? (
            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  <span className="font-medium">
                    Uploaded File: {currentBill.fileName || "Utility Bill Image"} •{" "}
                    {getSourceModeText(currentBill)}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {currentBill.usage.toLocaleString("en-MY")} {currentBill.unit} •{" "}
                    {formatRM(currentBill.totalRm)}
                  </span>
                </div>

                {currentBill.sourceMode === "fallback" && currentBill.fallbackReason && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{currentBill.fallbackReason}</span>
                  </div>
                )}

                <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentBill.uploadedImageUrl}
                    alt={`Uploaded ${currentBill.providerName} bill`}
                    className="mx-auto max-h-[52vh] w-auto object-contain"
                  />
                </div>
              </div>
              ) : (
              /* Authentic Pasir Gudang Digital Statement Mockup */
              <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-white ${activeTab === "TNB" ? "bg-blue-700" : "bg-cyan-700"
                          }`}
                      >
                        {activeTab}
                      </span>
                      <div>
                        <p className="text-sm font-bold tracking-tight text-slate-900">
                          {currentBill.providerName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {activeTab === "TNB"
                          ? "Commercial & Industrial • Peninsular Grid"
                          : "Non-Domestic Water Supply • Johor Darul Ta'zim"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                      {currentBill.sourceMode === "manual"
                        ? "Manually Edited Record"
                        : "Sample Statement Preview"}
                    </span>
                    <p className="mt-1 font-mono text-xs font-semibold text-slate-800">
                      Acc: {currentBill.accountNumber || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-md bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Registered SME Premise
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {currentBill.accountHolder || "Not provided"}
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      {currentBill.premiseAddress || "Johor industrial premise"}
                    </p>
                  </div>
                  <div className="rounded-md bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Billing Cycle &amp; Extraction Status
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {currentBill.billingPeriod || "Not provided"}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {getSourceModeText(currentBill)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-[11px] uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-3 py-2">Metered Charge Item</th>
                        <th className="px-3 py-2 text-right">Consumption</th>
                        <th className="px-3 py-2 text-right">Amount (MYR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <td className="px-3 py-2.5 font-medium text-slate-800">
                          {activeTab === "TNB"
                          ? "Total Active Energy Consumption"
                          : "Industrial Metered Water Supply"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                          {currentBill.usage.toLocaleString("en-MY")} {currentBill.unit}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900">
                          {formatRM(currentBill.totalRm)}
                        </td>
                      </tr>
                      {activeTab === "TNB" &&
                        variancePct !== null &&
                        Math.abs(variancePct) >= 15 && (
                          <tr className="bg-amber-50/70">
                            <td className="px-3 py-2 text-amber-900" colSpan={2}>
                              <span className="font-semibold">Month-on-Month Variance Flag:</span>{" "}
                              Consumption shifted vs. prior baseline ({SAMPLE_BASELINE_JULY_KWH.toLocaleString("en-MY")} kWh)
                            </td>
                            <td className="px-3 py-2 text-right font-mono font-bold text-amber-800">
                              {variancePct > 0 ? `+${variancePct}%` : `${variancePct}%`}
                            </td>
                          </tr>
                        )}
                    </tbody>
                    <tfoot className="bg-slate-900 text-white">
                      <tr>
                        <td className="px-3 py-2.5 font-semibold" colSpan={2}>
                          Total Current Bill Payable
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-sm font-bold tabular-nums">
                          {formatRM(currentBill.totalRm)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
          )}
            </div>

        {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
            <span>GreenLog JS-SEZ Document Audit Viewer</span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 font-semibold text-white transition hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </div>
      </div>
      );
}
