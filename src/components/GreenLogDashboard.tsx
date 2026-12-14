"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  Droplets,
  Eye,
  FileCheck2,
  Fuel,
  Landmark,
  Loader2,
  Maximize2,
  Minimize2,
  Pencil,
  Printer,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import {
  ANTI_CHEAT_OPTIONS,
  AntiCheatOptionId,
  CONTRACT_AT_RISK_RM,
  DEMO_REFERRAL_ID,
  PASIR_GUDANG_SAJ_SAMPLE,
  PASIR_GUDANG_TNB_SAMPLE,
  ReportTier,
  SAJ_EMISSION_FACTOR,
  SAJ_FACTOR_CITATION,
  TNB_EMISSION_FACTOR,
  TNB_FACTOR_CITATION,
  UtilityBillRecord,
  UtilityProvider,
  applyTariffGuardrail,
  calculateCarbonMetrics,
  evaluateBuyerReadiness,
  formatCarbon,
  formatRM,
  generateDynamicRecommendations,
  generateSessionCode,
} from "@/lib/carbon";
import { BillSourceModal } from "./BillSourceModal";
import { GlassNavBar, NavTabItem } from "./GlassNavBar";
import { LiquidGlassCard } from "./LiquidGlassCard";
import { PowerTrendChart } from "./PowerTrendChart";
import { PrintableCertificate } from "./PrintableCertificate";

type ModuleId = "audit" | "bills" | "chart" | "incentives";
type NavViewId = "all" | ModuleId;

const NAV_ITEMS: NavTabItem<NavViewId>[] = [
  { id: "all", label: "Overview" },
  { id: "audit", label: "Buyer Audit" },
  { id: "bills", label: "Bills & OCR" },
  { id: "chart", label: "Energy Trend" },
  { id: "incentives", label: "Incentives" },
];

export function GreenLogDashboard() {
  // Zero-database, zero-auth: all state lives in React useState
  const [tnbBill, setTnbBill] = useState<UtilityBillRecord | null>(PASIR_GUDANG_TNB_SAMPLE);
  const [sajBill, setSajBill] = useState<UtilityBillRecord | null>(PASIR_GUDANG_SAJ_SAMPLE);
  const [previousTnbKwh, setPreviousTnbKwh] = useState<number | null>(null);

  const [reportTier, setReportTier] = useState<ReportTier>("pending");
  const [selectedOptionId, setSelectedOptionId] = useState<AntiCheatOptionId | null>(
    "option_a"
  );
  const [manualOverrideConfirmed, setManualOverrideConfirmed] = useState<boolean>(false);
  const [reportId, setReportId] = useState<string>("GL-JSSEZ-2026-08");
  const [referralId, setReferralId] = useState<string>(DEMO_REFERRAL_ID);
  const [referralGenerated, setReferralGenerated] = useState<boolean>(false);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [verifiedAt, setVerifiedAt] = useState<string | null>(null);

  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [isEditingBills, setIsEditingBills] = useState<boolean>(false);
  const [uploadNotice, setUploadNotice] = useState<{
    tone: "emerald" | "amber";
    message: string;
  } | null>(null);
  const [billTypeHint, setBillTypeHint] = useState<"AUTO" | "TNB" | "SAJ">("AUTO");
  const [isSourceModalOpen, setIsSourceModalOpen] = useState<boolean>(false);
  const [stampAnimKey, setStampAnimKey] = useState<number>(1);

  // Module expand / shrink detail view state
  const [expandedModule, setExpandedModule] = useState<ModuleId | null>(null);
  const [closingModule, setClosingModule] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const metrics = calculateCarbonMetrics(tnbBill, sajBill, previousTnbKwh);
  const recommendations = generateDynamicRecommendations(tnbBill, sajBill, metrics);
  const readiness = evaluateBuyerReadiness(
    tnbBill,
    sajBill,
    metrics,
    selectedOptionId,
    reportTier
  );
  const selectedOption = ANTI_CHEAT_OPTIONS.find((opt) => opt.id === selectedOptionId);
  const isGuardrailBlocked = selectedOptionId === "option_c";
  const hasAnyBill = Boolean((tnbBill && tnbBill.usage > 0) || (sajBill && sajBill.usage > 0));
  const canSignOff =
    hasAnyBill &&
    Boolean(selectedOption?.isValid) &&
  !isGuardrailBlocked &&
    (!metrics.hasValidationIssue || manualOverrideConfirmed);

  const activeNavId: NavViewId = expandedModule ?? "all";

  const handleCloseModule = useCallback(() => {
    if (!expandedModule) return;
    setClosingModule(true);
    window.setTimeout(() => {
      setExpandedModule(null);
      setClosingModule(false);
    }, 180);
  }, [expandedModule]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expandedModule) {
        handleCloseModule();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedModule, handleCloseModule]);

  const handleNavSelect = (id: NavViewId) => {
    if (id === "all") {
      handleCloseModule();
    } else {
      setClosingModule(false);
      setExpandedModule(id);
    }
  };

  const handleExpandModule = (id: ModuleId) => {
    setClosingModule(false);
    setExpandedModule(id);
  };

  const handleCardSurfaceClick = (
    e: React.MouseEvent<HTMLDivElement>,
    id: ModuleId
  ) => {
    if (expandedModule === id) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, label, select, textarea")) {
      return;
    }
    handleExpandModule(id);
  };

  const formatTimestamp = () =>
    new Date().toLocaleString("en-MY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const revokeObjectUrl = (url?: string | null) => {
    if (url) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current = objectUrlsRef.current.filter((u) => u !== url);
    }
  };

  const handleLoadSample = () => {
    revokeObjectUrl(tnbBill?.uploadedImageUrl);
    revokeObjectUrl(sajBill?.uploadedImageUrl);
    setTnbBill({ ...PASIR_GUDANG_TNB_SAMPLE });
    setSajBill({ ...PASIR_GUDANG_SAJ_SAMPLE });
    setPreviousTnbKwh(null);
    setBillTypeHint("AUTO");
    setReportTier("pending");
    setSelectedOptionId("option_a");
    setManualOverrideConfirmed(false);
    setIsEditingBills(false);
    setReferralGenerated(false);
    setReportId("GL-JSSEZ-2026-08");
    setReferralId(DEMO_REFERRAL_ID);
    setGeneratedAt(null);
    setVerifiedAt(null);
    setStampAnimKey((k) => k + 1);
    setUploadNotice({
      tone: "emerald",
      message: "✓ AI OCR Extraction Verified (98% Confidence)",
      message: "✓ Loaded Pasir Gudang Sample Dataset (Demo Fixture)",
    });
  };

  const handleSimulateTariffAnomaly = () => {
    const base = tnbBill ?? PASIR_GUDANG_TNB_SAMPLE;
    const anomalyBill = applyTariffGuardrail({
      ...base,
      totalRm: 27_900,
      rawConfidence: 98,
      sourceMode: base.sourceMode === "sample" ? "manual" : base.sourceMode,
      manuallyConfirmed: false,
    });
    setTnbBill(anomalyBill);
    setManualOverrideConfirmed(false);
    setReportTier("pending");
    setGeneratedAt(null);
    setVerifiedAt(null);
    setUploadNotice({
      tone: "amber",
      message: "Tariff cross-check flagged RM 0.98/kWh. Confidence dropped to 45%.",
    });
  };

  const handleRemoveBill = (provider: UtilityProvider) => {
    if (provider === "TNB") {
      revokeObjectUrl(tnbBill?.uploadedImageUrl);
      setTnbBill(null);
      setPreviousTnbKwh(null);
    } else {
      revokeObjectUrl(sajBill?.uploadedImageUrl);
      setSajBill(null);
    }
    setManualOverrideConfirmed(false);
    setReportTier("pending");
    setGeneratedAt(null);
    setVerifiedAt(null);
    setStampAnimKey((k) => k + 1);
    setUploadNotice({
      tone: "amber",
      message: `Removed ${provider} bill record from session.`,
    });
  };

  const handleUpdateBillField = (
    provider: UtilityProvider,
    patch: Partial<UtilityBillRecord>
  ) => {
    const current = provider === "TNB" ? tnbBill : sajBill;
    const base: UtilityBillRecord = current ?? {
      provider,
      providerName:
        provider === "TNB" ? "Tenaga Nasional Berhad (TNB)" : "Ranhill SAJ Sdn Bhd",
      accountHolder: "",
      accountNumber: "",
      premiseAddress: "",
      billingPeriod: "",
      usage: 0,
      unit: provider === "TNB" ? "kWh" : "m3",
      totalRm: 0,
      rawConfidence: 100,
      effectiveConfidence: 45,
      spikePct: null,
      sourceMode: "manual",
      manuallyConfirmed: false,
    };

    if (
      provider === "TNB" &&
      patch.usage !== undefined &&
      current &&
      current.usage > 0 &&
      current.sourceMode !== "sample" &&
      previousTnbKwh === null
    ) {
      setPreviousTnbKwh(current.usage);
    }

    const updated = applyTariffGuardrail({
      ...base,
      ...patch,
      sourceMode: "manual",
      rawConfidence: 100,
      manuallyConfirmed: false,
    });

    if (provider === "TNB") {
      setTnbBill(updated);
    } else {
      setSajBill(updated);
    }
    setManualOverrideConfirmed(false);
    setReportTier("pending");
    setGeneratedAt(null);
    setVerifiedAt(null);
  };

  const handleConfirmManualEdits = () => {
    if (tnbBill) {
      setTnbBill(applyTariffGuardrail({ ...tnbBill, manuallyConfirmed: true }));
    }
    if (sajBill) {
      setSajBill(applyTariffGuardrail({ ...sajBill, manuallyConfirmed: true }));
    }
    setIsEditingBills(false);
    setStampAnimKey((k) => k + 1);
    setUploadNotice({
      tone: metrics.hasValidationIssue ? "amber" : "emerald",
      message: metrics.hasValidationIssue
        ? "Values updated — review flagged tariff/missing-field warning."
        : "✓ Utility bill values confirmed and recalculated.",
    });
  };

  const handleFileUpload = async (file: File) => {
    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (file.size === 0) {
      setUploadNotice({
        tone: "amber",
        message: "Upload rejected: file is empty (0 bytes).",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadNotice({
        tone: "amber",
        message: "Upload rejected: file exceeds 5 MB limit.",
      });
      return;
    }
    if (!allowedTypes.has(file.type)) {
      setUploadNotice({
        tone: "amber",
        message: "Unsupported file format. Please upload JPG, PNG, or WebP.",
      });
      return;
    }

    const isDuplicate =
      (tnbBill?.fileName === file.name && tnbBill?.fileSize === file.size) ||
      (sajBill?.fileName === file.name && sajBill?.fileSize === file.size);

    setIsParsing(true);
    setUploadNotice(null);

    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(previewUrl);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("billTypeHint", billTypeHint);

      const res = await fetch("/api/parse-bill", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as {
        bill: UtilityBillRecord;
        fallback: boolean;
        fallbackReason: string | null;
        error?: string;
        bill?: UtilityBillRecord;
        fallback?: boolean;
        fallbackReason?: string | null;
      };

      const extractedWithPreview: UtilityBillRecord = {
        if(!res.ok || !payload.bill) {
          revokeObjectUrl(previewUrl);
      setUploadNotice({
        tone: "amber",
        message: payload.error || "Upload failed. Please upload a valid JPG, PNG, or WebP bill.",
      });
      return;
    }

      const extractedWithPreview = applyTariffGuardrail({
      ...payload.bill,
      uploadedImageUrl: previewUrl,
      fileName: file.name,
    };
    fileSize: file.size,
      });

  if (extractedWithPreview.provider === "SAJ") {
    revokeObjectUrl(sajBill?.uploadedImageUrl);
    setSajBill(extractedWithPreview);
  } else {
    setTnbBill(applyTariffGuardrail(extractedWithPreview));
    if (tnbBill && tnbBill.usage > 0 && tnbBill.sourceMode !== "sample") {
      setPreviousTnbKwh(tnbBill.usage);
    }
    revokeObjectUrl(tnbBill?.uploadedImageUrl);
    setTnbBill(extractedWithPreview);
  }

  setManualOverrideConfirmed(false);
  setReportTier("pending");
  setGeneratedAt(null);
  setVerifiedAt(null);
  setStampAnimKey((k) => k + 1);

  const finalBill =
    extractedWithPreview.provider === "TNB"
      ? applyTariffGuardrail(extractedWithPreview)
      : extractedWithPreview;
  const needsReview =
    Boolean(payload.fallback) ||
    (extractedWithPreview.missingFields?.length ?? 0) > 0 ||
    Boolean(extractedWithPreview.invalidBillingPeriod) ||
    extractedWithPreview.effectiveConfidence < 70;

  setUploadNotice({
    tone: finalBill.effectiveConfidence < 70 ? "amber" : "emerald",
    message:
      finalBill.effectiveConfidence < 70
        ? `Tariff Check Alert: Confidence adjusted to ${finalBill.effectiveConfidence}% for manual review.`
        : `✓ AI OCR Extraction Verified (${finalBill.effectiveConfidence}% Confidence)`,
  });
} catch {
  const fallbackBill =
    billTypeHint === "SAJ"
      ? {
        ...PASIR_GUDANG_SAJ_SAMPLE,
        sourceMode: "fallback" as const,
        uploadedImageUrl: previewUrl,
        fileName: file.name,
      }
      : {
        ...PASIR_GUDANG_TNB_SAMPLE,
        sourceMode: "fallback" as const,
        uploadedImageUrl: previewUrl,
        fileName: file.name,
      };
  if (needsReview) {
    setIsEditingBills(true);
  }

  if (fallbackBill.provider === "SAJ") {
    setSajBill(fallbackBill);
    const dupPrefix = isDuplicate ? "Duplicate file replaced • " : "";

    if (payload.fallback) {
      setUploadNotice({
        tone: "amber",
        message: `${dupPrefix}Demo Fallback Loaded (Not Live AI OCR) — Edit & confirm values below.`,
      });
    } else if (needsReview) {
      setUploadNotice({
        tone: "amber",
        message: `${dupPrefix}Extraction needs review (${extractedWithPreview.effectiveConfidence}% Conf.) — Check highlighted fields.`,
      });
    } else {
      setTnbBill(fallbackBill);
      setUploadNotice({
        tone: "emerald",
        message: `${dupPrefix}✓ AI OCR Extracted (${extractedWithPreview.effectiveConfidence}% Confidence)`,
      });
    }

    setStampAnimKey((k) => k + 1);
  } catch {
    revokeObjectUrl(previewUrl);
    setUploadNotice({
      tone: "emerald",
      message: "✓ AI OCR Extraction Verified (98% Confidence)",
      tone: "amber",
      message: "Network/API error while parsing bill. Retry or use Edit / Confirm to enter values.",
    });
  } finally {
    setIsParsing(false);
  }
};

const handleOptionSelect = (optionId: AntiCheatOptionId) => {
  setSelectedOptionId(optionId);
  if (optionId === "option_c" && reportTier !== "pending") {
    setReportTier("pending");
    setGeneratedAt(null);
    setVerifiedAt(null);
    setStampAnimKey((k) => k + 1);
  }
};

const handleGenerateLevel1 = () => {
  if (!canSignOff) return;
  setReportTier("level1");
  setGeneratedAt(formatTimestamp());
  setVerifiedAt(null);
  setReportId(generateSessionCode("GL-JSSEZ"));
  setStampAnimKey((k) => k + 1);
};

const handleUpgradeLevel2 = () => {
  if (!canSignOff || reportTier === "pending") return;
  setReportTier("level2");
  setVerifiedAt(formatTimestamp());
  setStampAnimKey((k) => k + 1);
};

const handleConnectGreenBank = () => {
  setReferralId(generateSessionCode("GL-JB"));
  setReferralGenerated(true);
};

const handlePrintPdf = () => {
  window.print();
};

// Metadata for bottom glass thumbnail strip when a module is expanded
const moduleThumbnails: {
  id: ModuleId;
  title: string;
  metric: string;
  sub: string;
  dark?: boolean;
}[] = [
    {
      id: "audit",
      title: "Buyer Audit Simulator",
      metric:
        reportTier === "pending"
          ? formatRM(CONTRACT_AT_RISK_RM)
          : `+${formatRM(YEAR_1_TOTAL_SAVINGS_RM)}`,
      sub:
        reportTier === "level2"
          ? "Level 2 Verified"
          : reportTier === "level1"
            ? "Level 1 Ready"
            : "Baseline Rejected",
      dark: true,
    },
    {
      id: "bills",
      title: "Utility Bills & OCR",
      metric: formatCarbon(metrics.totalTco2e),
      sub: `${formatRM(metrics.monthlySpendRm)} / mo`,
    },
    {
      id: "chart",
      title: "Monthly Power Trend",
      metric: "+34% Aug Spike",
      sub: `${tnbBill ? tnbBill.usage.toLocaleString("en-MY") : 0} kWh`,
    },
    {
      id: "incentives",
      title: "Incentives & Sign-Off",
      metric: `+${formatRM(YEAR_1_TOTAL_SAVINGS_RM)}`,
      sub: isGuardrailBlocked ? "Guardrail Blocked" : "SEDA + SME Corp",
    },
  ];
{
  id: "audit",
    title: "Buyer Audit Simulator",
      metric:
  reportTier === "pending"
    ? formatRM(CONTRACT_AT_RISK_RM)
    : formatCarbon(metrics.totalTco2e),
    sub: readiness.stampText,
      dark: true,
    },
{
  id: "bills",
    title: "Utility Bills & OCR",
      metric: formatCarbon(metrics.totalTco2e),
        sub: `${formatRM(metrics.monthlySpendRm)} / mo`,
    },
{
  id: "chart",
    title: "Monthly Power Trend",
      metric: metrics.consumptionAlert.badgeText,
        sub: `${tnbBill ? tnbBill.usage.toLocaleString("en-MY") : 0} kWh`,
    },
{
  id: "incentives",
    title: "Incentives & Sign-Off",
      metric: recommendations[0]?.badgeText ?? "Review",
        sub: isGuardrailBlocked ? "Guardrail Blocked" : "Tailored Actions",
    },
  ];

/* -------------------- MODULE RENDERERS -------------------- */
const renderAuditModule = (isExpanded: boolean) => {
  const isLevel2 = reportTier === "level2";
  const isLevel1 = reportTier === "level1";

  const innerCardTheme = isLevel2
    ? "border-emerald-400/45 bg-gradient-to-br from-emerald-950/75 via-[#064E3B]/45 to-[#1B1B19]"
    : isLevel1
      ? "border-amber-400/45 bg-gradient-to-br from-amber-950/60 via-[#1B1B19] to-[#1B1B19]"
      : "border-red-500/40 bg-gradient-to-br from-red-950/60 via-[#1B1B19] to-[#1B1B19]";

  const stamperInkColor = isLevel2
    ? "#10B981"
    : isLevel1
      ? "#F59E0B"
      : "#DC2626";

  return (
    <div
      key={`audit-impact-${stampAnimKey}`}
      className="relative animate-card-impact"
    >
      {/* Physical Rubber Stamper Graphic flying in & slamming onto the card */}
      <div
        key={`stamper-handle-${stampAnimKey}`}
        aria-hidden="true"
        className="animate-stamper-handle pointer-events-none absolute top-11 right-10 z-30 opacity-0 drop-shadow-[0_18px_22px_rgba(0,0,0,0.45)]"
      >
        <svg
          width="86"
          height="92"
          viewBox="0 0 86 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ergonomic Walnut / Copper Knob */}
          <ellipse cx="43" cy="18" rx="17" ry="15" fill="url(#handleGrad)" />
          <ellipse cx="38" cy="13" rx="6" ry="4" fill="rgba(255,255,255,0.28)" />
          {/* Neck Shaft */}
          <path d="M35 30H51L48 54H38L35 30Z" fill="url(#neckGrad)" />
          {/* Metallic Collar */}
          <rect x="20" y="53" width="46" height="8" rx="3" fill="#D4D4D8" />
          <rect x="20" y="53" width="46" height="2.5" rx="1" fill="#FFFFFF" fillOpacity="0.6" />
          {/* Stamp Mount Block */}
          <rect x="10" y="61" width="66" height="15" rx="4" fill="#27272A" />
          {/* Inked Rubber Die Pad */}
          <rect x="13" y="76" width="60" height="7" rx="2" fill={stamperInkColor} />
          <defs>
            <linearGradient id="handleGrad" x1="26" y1="3" x2="58" y2="33" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E7A471" />
              <stop offset="0.55" stopColor="#B66D44" />
              <stop offset="1" stopColor="#5C321C" />
            </linearGradient>
            <linearGradient id="neckGrad" x1="35" y1="30" x2="51" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A1623F" />
              <stop offset="1" stopColor="#4A2714" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <LiquidGlassCard
        variant="dark"
        onClick={(e) => handleCardSurfaceClick(e, "audit")}
        className={`p-4 ${isExpanded ? "animate-module-expand" : "cursor-pointer"}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B66D44]/50 bg-[#B66D44]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#E7A471]">
              SGX Scope 3 Buyer Audit
            </span>
            <h2 className="mt-1 text-base font-bold tracking-tight text-white">
              {tnbBill?.accountHolder ?? "Kilang Precision Pasir Gudang Sdn Bhd"}
              {tnbBill?.accountHolder ||
                sajBill?.accountHolder ||
                "No SME Facility Loaded"}
            </h2>
            <p className="text-[11px] text-white/55">
              {tnbBill?.billingPeriod ?? "01 Aug 2026 – 31 Aug 2026"} • Pasir Gudang, Johor
              {tnbBill?.billingPeriod || sajBill?.billingPeriod || "No Billing Cycle"} • Johor,
              Malaysia
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              isExpanded ? handleCloseModule() : handleExpandModule("audit")
            }
            aria-label={isExpanded ? "Close detail view" : "Expand Buyer Audit"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            {isExpanded ? <X className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Single Unified Dynamic Audit Status View */}
        <div
          className={`mt-3 rounded-2xl border p-4 transition-all duration-500 ${innerCardTheme}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/55">
                {isLevel2
                  ? "Verified SGX Audit Status"
                  : isLevel1
                    ? "Provisional Audit Status"
                    : "Current Audit Status (Unmitigated)"}
                {readiness.statusLabel}
              </span>

              {isLevel2 ? (
                <p className="mt-1.5 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-emerald-300">
                  +{formatRM(YEAR_1_TOTAL_SAVINGS_RM)}{" "}
                  <span className="text-sm font-semibold text-emerald-200/90">
                    Year-1 Savings Confirmed
                  </span>
                  <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-emerald-300">
                    {readiness.headlineText}
                  </p>
                  ) : isLevel1 ? (
                  <p className="mt-1.5 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-amber-300">
                    +{formatRM(YEAR_1_TOTAL_SAVINGS_RM)}{" "}
                    <span className="text-sm font-semibold text-amber-200/90">
                      Year-1 Savings Unlocked
                    </span>
                    <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-amber-300">
                      {readiness.headlineText}
                    </p>
                    ) : (
                    <p className="mt-1.5 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-white">
                      {formatRM(CONTRACT_AT_RISK_RM)}{" "}
                      <span className="text-sm font-semibold text-[#FCA5A5]">
                        Est. Contract At Risk
                      </span>
                      <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-white">
                        {readiness.headlineText}
                      </p>
                )}
                    </div>

                    {/* Imprinted Rubber Ink Stamp */}
                    <div className="shrink-0">
                      {isLevel2 ? (
                        <span
                          key={`ink-l2-${stampAnimKey}`}
                          className="animate-stamp-ink inline-block -rotate-6 rounded-md border-2 border-[#10B981] bg-[#059669]/25 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-300 shadow-xs"
                        >
                          LEVEL 2: VERIFIED &amp; APPROVED
                          {readiness.stampText}
                        </span>
                      ) : isLevel1 ? (
                        <span
                          key={`ink-l1-${stampAnimKey}`}
                          className="animate-stamp-ink inline-block -rotate-6 rounded-md border-2 border-dashed border-[#F59E0B] bg-[#D97706]/25 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#FCD34D] shadow-xs"
                        >
                          LEVEL 1: BILL-BASED REPORT
                          {readiness.stampText}
                        </span>
                      ) : (
                        <span
                          key={`ink-rej-${stampAnimKey}`}
                          className="animate-stamp-ink inline-block -rotate-6 rounded-md border-2 border-dashed border-[#DC2626] bg-[#DC2626]/20 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-[#FCA5A5] shadow-xs"
                        >
                          REJECTED
                          {readiness.stampText}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/75">
                    <span>
                      {isLevel2
                        ? `RM ${CONTRACT_AT_RISK_RM.toLocaleString("en-MY")} SG Buyer Contract Protected • Independently verified for SGX Scope 3.`
                        : isLevel1
                          ? "RM 32,500/yr SEDA Solar/SELCO + RM 15,000 SME Corp • Pending independent verification."
                          : "Unexplained +34% Aug power spike fails SGX Scope 3 buyer criteria."}
                    </span>
                    <span>{readiness.reasonText}</span>
                    <span className="font-mono font-semibold tabular-nums text-white/90">
                      Annual Spend: {formatRM(metrics.annualUtilitySpendRm)}
                    </span>
                  </div>
                </div>

          {isExpanded && (
                <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs text-white/80 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      Total Disclosed Footprint
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                      {formatCarbon(metrics.totalTco2e)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      Audit Readiness
                    </p>
                    <p className="mt-1 font-semibold text-[#E7A471]">
                      {isLevel2
                        ? `ISO 14064-3 Approved (${verifiedAt ?? "2026"})`
                          ? `Simulated Level 2 Preview (${verifiedAt ?? "2026"})`
                          : isLevel1
                            ? `Provisional Bill-Based (${generatedAt ?? "2026"})`
                            : "Requires Anti-Cheat Attestation"}
                      ? `Provisional Bill-Based (${generatedAt ?? "2026"})`
                    : "Requires Operational Attestation"}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handlePrintPdf}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#B66D44] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#c87b50]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print A4 Certificate
                    </button>
                  </div>
                </div>
              )}
            </LiquidGlassCard>
          </div>
          );
  };

  const renderBillsModule = (isExpanded: boolean) => (
          <LiquidGlassCard
            variant="glass"
            onClick={(e) => handleCardSurfaceClick(e, "bills")}
            className={`p-4 ${isExpanded ? "animate-module-expand" : "cursor-pointer"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B66D44]">
                  Phase 1 Utilities • OCR
                </span>
                <h2 className="text-sm font-bold text-[#1B1B19]">
                  Extracted Bills &amp; Carbon
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold tabular-nums text-[#1B1B19]">
                  {formatCarbon(metrics.totalTco2e)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    isExpanded ? handleCloseModule() : handleExpandModule("bills")
                  }
                  aria-label={isExpanded ? "Close detail view" : "Expand Bills & OCR"}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B1B19]/75 transition hover:bg-white/85"
                >
                  {isExpanded ? <X className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* One-Click Demo Sample + Upload */}
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#064E3B] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#059669]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load Pasir Gudang Sample</span>
              </button>

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) void handleFileUpload(dropped);
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/80 bg-white/60 px-3 py-2 text-xs font-semibold text-[#1B1B19] transition hover:bg-white/85"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleFileUpload(file);
                    e.target.value = "";
                  }}
                />
                {isParsing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B66D44]" />
                    <span>Parsing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5 text-[#1B1B19]/70" />
                    <span>Upload JPG/PNG</span>
                  </>
                )}
              </label>
            </div>

            {uploadNotice && (
              <div className="mt-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${uploadNotice.tone === "amber"
                    ? "border-amber-200 bg-amber-50/90 text-[#D97706]"
                    : "border-emerald-200 bg-emerald-50/90 text-[#059669]"
                    }`}
                >
                  {uploadNotice.message}
                </span>
              </div>
            )}

            {/* Divider-free Table Rows separated strictly by whitespace */}
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between py-0.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/70 text-[#B66D44]">
                    <Zap className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1B1B19]">TNB Electricity (Scope 2)</p>
                    <p className="font-mono text-[11px] tabular-nums text-[#1B1B19]/60">
                      {tnbBill ? `${tnbBill.usage.toLocaleString("en-MY")} kWh` : "—"} •{" "}
                      {formatCarbon(metrics.scope2PowerTco2e)}
                      {tnbBill?.fileName ? ` • ${tnbBill.fileName}` : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs font-bold tabular-nums text-[#1B1B19]">
                    {tnbBill ? formatRM(tnbBill.totalRm) : "—"}
                  </p>
                  <p
                    className={`font-mono text-[10px] font-semibold tabular-nums ${metrics.tariffCheck.passed ? "text-[#059669]" : "text-[#D97706]"
                      < div className="flex items-center gap-2 text-right">
                    <div>
                      <p className="font-mono text-xs font-bold tabular-nums text-[#1B1B19]">
                        {tnbBill ? formatRM(tnbBill.totalRm) : "—"}
                      </p>
                      <p
                        className={`font-mono text-[10px] font-semibold tabular-nums ${tnbBill?.sourceMode === "fallback"
                            ? "text-[#D97706]"
                            : metrics.tariffCheck.passed
                              ? "text-[#059669]"
                              : "text-[#D97706]"
                          }`}
                      >
                        {tnbBill ? `${tnbBill.effectiveConfidence}% Conf.` : "—"}
                      </p>
              >
                      {tnbBill
                        ? tnbBill.sourceMode === "fallback"
                          ? "Demo Fallback"
                          : `${tnbBill.effectiveConfidence}% Conf.`
                        : "—"}
                  </p>
                </div>
                {tnbBill && (
                  <button
                    type="button"
                    onClick={() => handleRemoveBill("TNB")}
                    aria-label="Remove TNB bill"
                    title="Remove TNB bill"
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-white/70 text-[#1B1B19]/60 transition hover:bg-red-50 hover:text-[#DC2626]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between py-0.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/70 text-[#1B1B19]/70">
                  <Droplets className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#1B1B19]">Ranhill SAJ Water (Scope 3)</p>
                  <p className="font-mono text-[11px] tabular-nums text-[#1B1B19]/60">
                    {sajBill ? `${sajBill.usage.toLocaleString("en-MY")} m3` : "—"} •{" "}
                    {formatCarbon(metrics.scope3WaterTco2e)}
                    {sajBill?.fileName ? ` • ${sajBill.fileName}` : ""}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-bold tabular-nums text-[#1B1B19]">
                  {sajBill ? formatRM(sajBill.totalRm) : "—"}
                </p>
                <p className="font-mono text-[10px] font-semibold tabular-nums text-[#1B1B19]/60">
                  {sajBill ? `${sajBill.effectiveConfidence}% Conf.` : "—"}
                </p>
                <div className="flex items-center gap-2 text-right">
                  <div>
                    <p className="font-mono text-xs font-bold tabular-nums text-[#1B1B19]">
                      {sajBill ? formatRM(sajBill.totalRm) : "—"}
                    </p>
                    <p
                      className={`font-mono text-[10px] font-semibold tabular-nums ${sajBill?.sourceMode === "fallback"
                          ? "text-[#D97706]"
                          : metrics.sajTariffCheck.passed || !sajBill
                            ? "text-[#1B1B19]/60"
                            : "text-[#D97706]"
                        }`}
                    >
                      {sajBill
                        ? sajBill.sourceMode === "fallback"
                          ? "Demo Fallback"
                          : `${sajBill.effectiveConfidence}% Conf.`
                        : "—"}
                    </p>
                  </div>
                  {sajBill && (
                    <button
                      type="button"
                      onClick={() => handleRemoveBill("SAJ")}
                      aria-label="Remove SAJ bill"
                      title="Remove SAJ bill"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-white/70 text-[#1B1B19]/60 transition hover:bg-red-50 hover:text-[#DC2626]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {!isExpanded && (
                <div className="flex items-center justify-between py-0.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                      <Fuel className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-xs font-medium text-slate-400">
                      Commercial Diesel &amp; Fleet (Scope 1)
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    Upcoming · v2.0
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-[#1B1B19]/65">Annualized Utility Spend</span>
                <span className="font-mono font-bold tabular-nums text-[#1B1B19]">
                  {formatRM(metrics.annualUtilitySpendRm)}/yr
                </span>
              </div>
            </div>

            {!metrics.tariffCheck.passed && metrics.tariffCheck.warningMessage && (
              {
                metrics.hasValidationIssue && (
                  <div className="mt-2 flex items-start gap-2 rounded-xl border border-[#D97706]/35 bg-amber-50/85 p-2 text-[10px] font-medium text-[#D97706]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{metrics.tariffCheck.warningMessage}</span>
                    <span>
                      {metrics.missingFields.length > 0
                        ? `Missing required fields: ${metrics.missingFields.join(", ")}. `
                        : ""}
                      {metrics.invalidPeriodBills.length > 0
                        ? `Check billing period on ${metrics.invalidPeriodBills.join(" & ")}. `
                        : ""}
                      {!metrics.tariffCheck.passed && metrics.tariffCheck.warningMessage
                        ? metrics.tariffCheck.warningMessage
                        : !metrics.sajTariffCheck.passed && metrics.sajTariffCheck.warningMessage
                          ? metrics.sajTariffCheck.warningMessage
                          : ""}
                    </span>
                  </div>
                )
              }

              < div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setIsSourceModalOpen(true)}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1B1B19] transition hover:text-[#B66D44]"
            >
              <Eye className="h-3.5 w-3.5" />
              View Original Bill Source
            </button>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <select
                  value={billTypeHint}
                  onChange={(e) => setBillTypeHint(e.target.value as "AUTO" | "TNB" | "SAJ")}
                  aria-label="Bill type hint"
                  className="rounded-full border border-white/75 bg-white/55 px-2.5 py-0.5 text-[11px] font-medium text-[#1B1B19] outline-none"
                >
                  <option value="AUTO">OCR: Auto</option>
                  <option value="TNB">OCR: TNB</option>
                  <option value="SAJ">OCR: SAJ</option>
                </select>
                <button
                  type="button"
                  onClick={() => setIsEditingBills((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#064E3B] hover:underline"
                >
                  <Pencil className="h-3 w-3" />
                  {isEditingBills ? "Close Edit" : "Edit / Confirm"}
                </button>
                <button
                  type="button"
                  onClick={handleSimulateTariffAnomaly}
                  className="text-[11px] font-semibold text-[#B66D44] hover:underline"
                >
                  Test Tariff Check
                </button>
              </div>
            </div>

            {isEditingBills && (
              <div className="mt-3 space-y-2.5 rounded-2xl border border-white/80 bg-white/70 p-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1B1B19]">
                    Review &amp; Correct Extracted Values
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmManualEdits}
                    className="inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-3 py-1 text-[10px] font-semibold text-white transition hover:bg-[#059669]"
                  >
                    <Check className="h-3 w-3" />
                    Confirm &amp; Apply
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {/* TNB Fields */}
                  <div className="space-y-1.5 rounded-xl bg-white/80 p-2.5">
                    <p className="font-bold text-[#1B1B19]">TNB Electricity (kWh &amp; RM)</p>
                    <input
                      type="text"
                      aria-label="TNB Company Name"
                      placeholder="Company Name"
                      value={tnbBill?.accountHolder ?? ""}
                      onChange={(e) =>
                        handleUpdateBillField("TNB", { accountHolder: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-[#1B1B19]"
                    />
                    <input
                      type="text"
                      aria-label="TNB Billing Period"
                      placeholder="Billing Period (e.g. 01 Aug 2026 - 31 Aug 2026)"
                      value={tnbBill?.billingPeriod ?? ""}
                      onChange={(e) =>
                        handleUpdateBillField("TNB", { billingPeriod: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-[#1B1B19]"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        min={0}
                        aria-label="TNB Usage kWh"
                        placeholder="kWh"
                        value={tnbBill?.usage ?? ""}
                        onChange={(e) =>
                          handleUpdateBillField("TNB", {
                            usage: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-[#1B1B19]"
                      />
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        aria-label="TNB Amount RM"
                        placeholder="Total RM"
                        value={tnbBill?.totalRm ?? ""}
                        onChange={(e) =>
                          handleUpdateBillField("TNB", {
                            totalRm: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-[#1B1B19]"
                      />
                    </div>
                  </div>

                  {/* SAJ Fields */}
                  <div className="space-y-1.5 rounded-xl bg-white/80 p-2.5">
                    <p className="font-bold text-[#1B1B19]">Ranhill SAJ Water (m³ &amp; RM)</p>
                    <input
                      type="text"
                      aria-label="SAJ Company Name"
                      placeholder="Company Name"
                      value={sajBill?.accountHolder ?? ""}
                      onChange={(e) =>
                        handleUpdateBillField("SAJ", { accountHolder: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-[#1B1B19]"
                    />
                    <input
                      type="text"
                      aria-label="SAJ Billing Period"
                      placeholder="Billing Period (e.g. 01 Aug 2026 - 31 Aug 2026)"
                      value={sajBill?.billingPeriod ?? ""}
                      onChange={(e) =>
                        handleUpdateBillField("SAJ", { billingPeriod: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-[#1B1B19]"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        min={0}
                        aria-label="SAJ Usage m3"
                        placeholder="m3"
                        value={sajBill?.usage ?? ""}
                        onChange={(e) =>
                          handleUpdateBillField("SAJ", {
                            usage: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-[#1B1B19]"
                      />
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        aria-label="SAJ Amount RM"
                        placeholder="Total RM"
                        value={sajBill?.totalRm ?? ""}
                        onChange={(e) =>
                          handleUpdateBillField("SAJ", {
                            totalRm: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-[#1B1B19]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isExpanded && (
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-white/55 p-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-white/75 p-3.5">
                  <p className="font-semibold text-[#1B1B19]">
                    Bill Verification &amp; Tariff Check
                  </p>
                  <div className="mt-2.5 space-y-2.5 text-[11px]">
                    <div className="rounded-lg bg-[#F8FAFC] px-3 py-2">
                      <p className="font-semibold text-[#1B1B19]">TNB Rate Check</p>
                      <p
                        className={`mt-0.5 font-medium tabular-nums ${metrics.tariffCheck.passed ? "text-[#059669]" : "text-[#D97706]"
                          }`}
                      >
                        {tnbBill
                          ? `${formatRM(tnbBill.totalRm)} ÷ ${tnbBill.usage.toLocaleString(
                            "en-MY"
                          )} kWh = RM ${(metrics.tariffCheck.rateRmPerKwh ?? 0).toFixed(2)}/kWh (${metrics.tariffCheck.passed
                            ? "Normal Commercial Range ✓"
                            : "Outside Normal Range ⚠"
                          })`
                          : "No TNB electricity bill loaded yet"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#F8FAFC] px-3 py-2">
                      <p className="font-semibold text-[#1B1B19]">SAJ Water Check</p>
                      <p className="mt-0.5 font-medium tabular-nums text-[#059669]">
                        <p
                          className={`mt-0.5 font-medium tabular-nums ${!sajBill
                              ? "text-[#1B1B19]/60"
                              : metrics.sajTariffCheck.passed
                                ? "text-[#059669]"
                                : "text-[#D97706]"
                            }`}
                        >
                          {sajBill
                            ? `${sajBill.usage.toLocaleString("en-MY")} m³ Verified ✓`
                              ? `${sajBill.usage.toLocaleString("en-MY")} m³ (RM ${(
                                metrics.sajTariffCheck.ratePerUnit ?? 0
                              ).toFixed(2)}/m³ • ${metrics.sajTariffCheck.passed ? "Plausible ✓" : "Needs Review ⚠"
                              })`
                              : "No SAJ water bill loaded yet"}
                        </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-3">
                  <div className="rounded-xl bg-white/75 p-3.5">
                    <p className="font-semibold text-[#1B1B19]">
                      Automated Tariff Protection
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#1B1B19]/75">
                      Automated Tariff Protection: Verifies that your TNB bill falls within normal
                      Malaysian commercial rates (RM 0.45 – RM 0.75/kWh) to prevent scanning mistakes.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/65 px-3.5 py-2.5 text-[11px] text-[#1B1B19]/75">
                    <strong>Phase 2 Roadmap:</strong> Scope 1 Commercial Diesel &amp; Fleet Fuel receipt
                    scanning planned.
                  </div>
                </div>
              </div>
            )}
          </LiquidGlassCard>
          );

  const renderChartModule = (isExpanded: boolean) => (
          <LiquidGlassCard
            variant="glass"
            onClick={(e) => handleCardSurfaceClick(e, "chart")}
            className={`p-3.5 ${isExpanded ? "animate-module-expand" : "cursor-pointer"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B66D44]">
                  Load Anomaly Profile
                </span>
                <h2 className="text-sm font-bold text-[#1B1B19]">
                  2026 Monthly Power Trend
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#B66D44]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#B66D44]">
                  +34% Aug
                  {metrics.consumptionAlert.badgeText}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    isExpanded ? handleCloseModule() : handleExpandModule("chart")
                  }
                  aria-label={isExpanded ? "Close detail view" : "Expand Energy Trend"}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B1B19]/75 transition hover:bg-white/85"
                >
                  {isExpanded ? <X className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div className="mt-3">
              <PowerTrendChart
                augustKwh={tnbBill?.usage ?? PASIR_GUDANG_TNB_SAMPLE.usage}
                augustRm={tnbBill?.totalRm ?? PASIR_GUDANG_TNB_SAMPLE.totalRm}
                augustKwh={tnbBill?.usage ?? 0}
                augustRm={tnbBill?.totalRm ?? 0}
                expanded={isExpanded}
                variancePct={metrics.consumptionAlert.variancePct}
                hasComparisonData={metrics.consumptionAlert.hasComparisonData}
                alertType={metrics.consumptionAlert.alertType}
                alertLabel={metrics.consumptionAlert.badgeText}
                isSampleMode={tnbBill?.sourceMode === "sample"}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#1B1B19]/65">
              <span>TNB Peninsular: {TNB_EMISSION_FACTOR} kg CO2e/kWh (ST / MGTC)</span>
              <span>SAJ: {SAJ_EMISSION_FACTOR} kg CO2e/m3</span>
              <span>TNB: {TNB_EMISSION_FACTOR} kg CO2e/kWh (ST 2021)</span>
              <span>SAJ: {SAJ_EMISSION_FACTOR} kg CO2e/m3 (DEFRA Proxy)</span>
            </div>

            {isExpanded && (
              <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-white/50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-[#1B1B19]">Deterministic Carbon Math</p>
                  <p className="mt-1 font-mono text-[11px] text-[#1B1B19]/75">
                    Scope 2: {tnbBill ? tnbBill.usage.toLocaleString("en-MY") : 0} kWh ×{" "}
                    {TNB_EMISSION_FACTOR} = <strong>{formatCarbon(metrics.scope2PowerTco2e)}</strong>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#1B1B19]/75">
                    Scope 3: {sajBill ? sajBill.usage.toLocaleString("en-MY") : 0} m3 ×{" "}
                    Scope 3 (Cat 1): {sajBill ? sajBill.usage.toLocaleString("en-MY") : 0} m3 ×{" "}
                    {SAJ_EMISSION_FACTOR} = <strong>{formatCarbon(metrics.scope3WaterTco2e)}</strong>
                  </p>
                  <p className="mt-1 text-[10px] text-[#1B1B19]/65">
                    {metrics.consumptionAlert.summaryText}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#1B1B19]">Official Baseline Citations</p>
                  <p className="font-semibold text-[#1B1B19]">Methodology &amp; Citations</p>
                  <p className="mt-1 text-[11px] text-[#1B1B19]/70">
                    Latest Published ST / MGTC Baseline (Peninsular Grid) &amp; Malaysian Water
                    Benchmark. Phase 2 adds Scope 1 Commercial Diesel &amp; Fleet Fuel.
                    {TNB_FACTOR_CITATION}; {SAJ_FACTOR_CITATION}. Phase 2 adds Scope 1 Commercial Diesel
                    &amp; Fleet Fuel.
                  </p>
                </div>
              </div>
            )}
          </LiquidGlassCard>
          );

  const renderIncentivesModule = (isExpanded: boolean) => (
          <LiquidGlassCard
            variant="solid"
            onClick={(e) => handleCardSurfaceClick(e, "incentives")}
            className={`p-3.5 ${isExpanded ? "animate-module-expand" : "cursor-pointer"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B66D44]">
                  Matched Incentives &amp; Sign-Off
                </span>
                <h2 className="text-sm font-bold text-[#1B1B19]">
                  Anti-Cheat Review &amp; Green Grants
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  isExpanded ? handleCloseModule() : handleExpandModule("incentives")
                }
                aria-label={isExpanded ? "Close detail view" : "Expand Incentives & Actions"}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1B1B19]/10 bg-white text-[#1B1B19]/75 transition hover:bg-white/90"
              >
                {isExpanded ? <X className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>

            {/* Divider-free Ranking List on #F3F1F1 Solid Surface */}
            <div className="mt-2.5 space-y-1.5">
              <div className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#B66D44]">01</span>
                  <span className="text-xs font-semibold text-[#1B1B19]">
                    SEDA Solar / SELCO Plan
                    {recommendations.map((rec) => (
          <div
            key={rec.code}
            className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-1.5"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#B66D44]">
                {rec.code}
              </span>
              <span className="text-xs font-semibold text-[#1B1B19]">{rec.title}</span>
            </div>
            <span
              className={`font-mono text-[11px] font-bold tabular-nums ${
                rec.tone === "emerald"
                  ? "text-[#059669]"
                  : rec.tone === "amber"
                  ? "text-[#D97706]"
                  : rec.tone === "copper"
                  ? "rounded-full bg-[#B66D44]/15 px-2 py-0.5 text-[10px] text-[#B66D44]"
                  : "text-slate-500"
              }`}
            >
              {rec.badgeText}
            </span>
          </div>
          <span className="font-mono text-xs font-bold tabular-nums text-[#059669]">
            {formatRM(SEDA_SOLAR_RECURRING_RM)}/yr
          </span>
        </div>

                <div className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#B66D44]">02</span>
                    <span className="text-xs font-semibold text-[#1B1B19]">
                      SME Corp Matching Grant
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#059669]">
                    {formatRM(SME_CORP_GRANT_RM)}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#B66D44]">03</span>
                    <span className="text-xs font-semibold text-[#1B1B19]">
                      MIDA GITA &amp; GTFS Financing
                    </span>
                  </div>
                  <span className="rounded-full bg-[#B66D44]/15 px-2 py-0.5 text-[10px] font-bold text-[#B66D44]">
                    Eligible
                  </span>
                </div>
        ))}
              </div>

              {/* Anti-Cheat 3-Option Radio Pill Selector */}
              <div className="mt-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1B1B19]/60">
                  Anti-Cheat Review (+34% Aug Spike)
                  Operational Variance Review ({metrics.consumptionAlert.badgeText})
                </p>

                <div
                  className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3"
                  role="radiogroup"
                  aria-label="Power spike justification"
                >
                  {ANTI_CHEAT_OPTIONS.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    const isRedOpt = !opt.isValid;

                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-start gap-2 rounded-xl border px-2.5 py-2 transition ${isSelected
                          ? isRedOpt
                            ? "border-[#DC2626] bg-red-50/90"
                            : "border-[#B66D44] bg-white shadow-xs"
                          : "border-transparent bg-white/60 hover:bg-white/90"
                          }`}
                      >
                        <input
                          type="radio"
                          name="antiCheatReview"
                          value={opt.id}
                          checked={isSelected}
                          onChange={() => handleOptionSelect(opt.id)}
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${isRedOpt ? "accent-[#DC2626]" : "accent-[#B66D44]"
                            }`}
                        />
                        <span
                          className={`text-[11px] font-semibold leading-tight ${isSelected && isRedOpt ? "text-[#DC2626]" : "text-[#1B1B19]"
                            }`}
                        >
                          {opt.code}: {opt.title}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {isGuardrailBlocked && (
                  <div
                    role="alert"
                    className="mt-2 rounded-xl border border-[#DC2626]/30 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-[#DC2626]"
                  >
                    ⛔ Guardrail Blocked — Select Option A or B to unlock Level 1 report sign-off.
                  </div>
                )}

                {metrics.hasValidationIssue && (
                  <label className="mt-2 flex cursor-pointer items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-1.5 text-[11px] font-medium text-amber-900">
                    <input
                      type="checkbox"
                      checked={manualOverrideConfirmed}
                      onChange={(e) => setManualOverrideConfirmed(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#064E3B]"
                    />
                    <span>
                      Validation warning active — confirm you reviewed the bill figures before generating
                      Level 1 Report.
                    </span>
                  </label>
                )}
              </div>

              {/* Primary Action Pills */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateLevel1}
                  disabled={!canSignOff}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${!canSignOff
                    ? "cursor-not-allowed bg-black/10 text-black/35"
                    : reportTier !== "pending"
                      ? "border border-[#D97706] bg-amber-50 text-[#D97706]"
                      : "bg-[#064E3B] text-white shadow-sm hover:bg-[#059669]"
                    }`}
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                  {reportTier === "pending" ? "Generate Level 1 Report" : "Level 1 Ready"}
                </button>

                <button
                  type="button"
                  onClick={handleUpgradeLevel2}
                  disabled={!canSignOff || reportTier === "pending" || reportTier === "level2"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${reportTier === "level2"
                    ? "border border-[#059669] bg-emerald-50 text-[#064E3B]"
                    : !canSignOff || reportTier === "pending"
                      ? "cursor-not-allowed bg-black/5 text-black/30"
                      : "bg-[#1B1B19] text-white shadow-sm hover:bg-black"
                    }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  {reportTier === "level2" ? "Level 2 Verified" : "Simulate Level 2"}
                  {reportTier === "level2" ? "Level 2 Preview Active" : "Preview Level 2"}
                </button>

                <button
                  type="button"
                  onClick={handleConnectGreenBank}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1B1B19]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B1B19] transition hover:border-[#B66D44] hover:text-[#B66D44]"
                >
                  <Landmark className="h-3.5 w-3.5" />
                  Green Bank &amp; Solar
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1B1B19]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B1B19] transition hover:bg-white/80"
                >
                  <Printer className="h-3.5 w-3.5" />
                  A4 PDF
                </button>
              </div>

              {referralGenerated && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/90 px-3.5 py-2 text-xs">
                  <span className="text-[#1B1B19]/75">
                    Maybank/Alliance &amp; SEDA Referral (5% survey waiver perk)
                    Simulated Partner Referral Preview (Not Connected to Live Bank/EPC)
                  </span>
                  <span className="font-mono font-bold text-[#B66D44]">{DEMO_REFERRAL_ID}</span>
                  <span className="font-mono font-bold text-[#B66D44]">{referralId}</span>
                </div>
              )}

              {isExpanded && (
                <div className="mt-4 rounded-2xl bg-white/80 p-4 text-[11px] leading-relaxed text-[#1B1B19]/75">
                  <strong>Sustainable Business Model:</strong> 100% free for Johor SMEs to accelerate
                  JS-SEZ adoption. Revenue is generated via partner referral tracking (
                  <code className="font-mono font-semibold text-[#B66D44]">{DEMO_REFERRAL_ID}</code>)
                  with green financing banks and certified SEDA solar installers.
                  <strong>Proposed Business Model:</strong> Free utility preparation for Johor SMEs,
                  with proposed referral attribution (
                  <code className="font-mono font-semibold text-[#B66D44]">{referralId}</code>) for
                  prospective green-financing banks and SEDA solar EPCs (partnerships not yet signed).
                </div>
              )}
          </LiquidGlassCard>
          );

  const renderExpandedModule = (id: ModuleId) => {
    switch (id) {
      case "audit":
          return renderAuditModule(true);
          case "bills":
          return renderBillsModule(true);
          case "chart":
          return renderChartModule(true);
          case "incentives":
          return renderIncentivesModule(true);
    }
  };

          return (
          <>
            <div className="relative min-h-screen overflow-x-hidden sunset-canvas px-4 pt-3 pb-4 sm:px-6 no-print">
              {/* Subtle Translucent Sunset Light Arcs */}
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 overflow-hidden"
              >
                <div className="absolute -top-40 -left-24 h-[520px] w-[720px] rounded-full border-[36px] border-white/25 blur-2xl" />
                <div className="absolute right-[-140px] bottom-[-180px] h-[560px] w-[760px] rounded-full border-[44px] border-white/20 blur-3xl" />
              </div>

              {/* LAYER 1: OUTER MAIN GLASS SHELL */}
              <div className="glass-shell relative z-10 mx-auto max-w-6xl px-4 py-3.5 sm:px-5 sm:py-4">
                {/* Header Row: Compact Title + Single-Row Pills + Sliding Capsule Menu */}
                <header className="flex flex-col gap-3 pt-1 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto text-[10px] font-semibold whitespace-nowrap">
                      <span className="shrink-0 rounded-full bg-[#B66D44]/15 px-2 py-0.5 text-[#B66D44]">
                        JS-SEZ ESG FinTech
                      </span>
                      <span className="shrink-0 rounded-full bg-white/50 px-2 py-0.5 text-[#1B1B19]/75">
                        Scope 2 Power &amp; Scope 3 Water
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 ${metrics.tariffCheck.passed
                          ? "bg-white/50 text-[#059669]"
                          : "bg-amber-100/80 text-[#D97706]"
                          }`}
                        className={`shrink-0 rounded-full px-2 py-0.5 ${!metrics.hasValidationIssue
                            ? "bg-white/50 text-[#059669]"
                            : "bg-amber-100/80 text-[#D97706]"
                          }`}
                      >
                        {metrics.tariffCheck.passed
                  {!metrics.hasValidationIssue
                          ? "Math Cross-Check: Passed"
                          : "Math Cross-Check: Warning (45%)"}
                    : "Math Cross-Check: Review Needed"}
                      </span>
                      <span className="shrink-0 rounded-full bg-white/50 px-2 py-0.5 text-[#1B1B19]/75">
                        PDPA Compliant
                        Zero Server Storage
                      </span>
                    </div>

                    <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#1B1B19] sm:text-[34px] sm:leading-tight">
                      GreenLog <span className="text-[#B66D44]">JS-SEZ</span>
                    </h1>
                  </div>

                  {/* Requirement 1: Sliding Elastic Glass Capsule Nav */}
                  <div className="shrink-0 self-start lg:self-center">
                    <GlassNavBar
                      items={NAV_ITEMS}
                      activeId={activeNavId}
                      onSelect={handleNavSelect}
                    />
                  </div>
                </header>

                {/* LAYER 2: MODULES GRID OR EXPANDED DETAIL VIEW + THUMBNAIL STRIP */}
                {expandedModule === null ? (
                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="flex flex-col gap-4 lg:col-span-5">
                      {renderBillsModule(false)}
                      {renderChartModule(false)}
                    </div>

                    <div className="flex flex-col gap-4 lg:col-span-7">
                      {renderAuditModule(false)}
                      {renderIncentivesModule(false)}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`mt-4 space-y-4 transition-all duration-200 ${closingModule ? "scale-95 opacity-0" : "scale-100 opacity-100"
                      }`}
                  >
                    {/* Expanded Detail View */}
                    <div>{renderExpandedModule(expandedModule)}</div>

                    {/* Remaining Modules Shrunk into Bottom Glass Thumbnail Strip */}
                    <div>
                      <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-semibold text-[#1B1B19]/60">
                        <span>Other Modules (Click to Switch)</span>
                        <button
                          type="button"
                          onClick={handleCloseModule}
                          className="inline-flex items-center gap-1 text-[#B66D44] hover:underline"
                        >
                          <Minimize2 className="h-3 w-3" />
                          Return to Grid
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {moduleThumbnails
                          .filter((thumb) => thumb.id !== expandedModule)
                          .map((thumb) => (
                            <button
                              key={thumb.id}
                              type="button"
                              onClick={() => handleExpandModule(thumb.id)}
                              className={`group flex cursor-pointer items-center justify-between rounded-[20px] border p-4 text-left backdrop-blur-xl transition hover:-translate-y-0.5 ${thumb.dark
                                ? "border-white/20 bg-[#1B1B19] text-white shadow-lg"
                                : "border-white/65 bg-white/50 text-[#1B1B19] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] hover:bg-white/70"
                                }`}
                            >
                              <div>
                                <p
                                  className={`text-[11px] font-semibold ${thumb.dark ? "text-[#E7A471]" : "text-[#B66D44]"
                                    }`}
                                >
                                  {thumb.title}
                                </p>
                                <p className="mt-0.5 font-mono text-base font-bold tabular-nums">
                                  {thumb.metric}
                                </p>
                                <p
                                  className={`text-[11px] ${thumb.dark ? "text-white/60" : "text-[#1B1B19]/60"
                                    }`}
                                >
                                  {thumb.sub}
                                </p>
                              </div>
                              <Maximize2
                                className={`h-4 w-4 opacity-50 transition group-hover:opacity-100 ${thumb.dark ? "text-white" : "text-[#1B1B19]"
                                  }`}
                              />
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* VIEW ORIGINAL BILL SOURCE MODAL */}
            <BillSourceModal
              isOpen={isSourceModalOpen}
              onClose={() => setIsSourceModalOpen(false)}
              tnbBill={tnbBill}
              sajBill={sajBill}
            />

            {/* DEDICATED @MEDIA PRINT A4 CERTIFICATE */}
            <PrintableCertificate
              reportId={reportId}
              tnbBill={tnbBill}
              sajBill={sajBill}
              metrics={metrics}
              reportTier={reportTier}
              selectedOptionId={selectedOptionId}
              generatedAt={generatedAt}
              verifiedAt={verifiedAt}
            />
          </>
          );
}
