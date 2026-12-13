import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  PASIR_GUDANG_SAJ_SAMPLE,
  PASIR_GUDANG_TNB_SAMPLE,
  UtilityBillRecord,
  UtilityProvider,
  applyTariffGuardrail,
} from "@/lib/carbon";

const GEMINI_TIMEOUT_MS = 8000;

interface GeminiExtractedBill {
  provider: UtilityProvider;
  accountHolder?: string;
  accountNumber?: string;
  premiseAddress?: string;
  billingPeriod?: string;
  usage: number;
  totalRm: number;
  confidence?: number;
  spikePct?: number | null;
}

function resolveFallbackBill(
  hint: string | null,
  fileName: string | null,
  reason: string
): { bill: UtilityBillRecord; fallback: true; fallbackReason: string } {
  const normalized = `${hint ?? ""} ${fileName ?? ""}`.toLowerCase();
  const isSaj =
    normalized.includes("saj") ||
    normalized.includes("water") ||
    normalized.includes("air") ||
    normalized.includes("ranhill");

  const base = isSaj ? PASIR_GUDANG_SAJ_SAMPLE : PASIR_GUDANG_TNB_SAMPLE;

  return {
    bill: {
      ...base,
      sourceMode: "fallback",
      fileName: fileName ?? null,
    },
    fallback: true,
    fallbackReason: reason,
  };
}

function sanitizeExtractedBill(
  parsed: GeminiExtractedBill,
  fileName: string | null
): UtilityBillRecord {
  const provider: UtilityProvider = parsed.provider === "SAJ" ? "SAJ" : "TNB";
  const isTnb = provider === "TNB";

  const usage =
    typeof parsed.usage === "number" && Number.isFinite(parsed.usage) && parsed.usage > 0
      ? Math.round(parsed.usage)
      : isTnb
      ? PASIR_GUDANG_TNB_SAMPLE.usage
      : PASIR_GUDANG_SAJ_SAMPLE.usage;

  const totalRm =
    typeof parsed.totalRm === "number" && Number.isFinite(parsed.totalRm) && parsed.totalRm > 0
      ? Number(parsed.totalRm.toFixed(2))
      : isTnb
      ? PASIR_GUDANG_TNB_SAMPLE.totalRm
      : PASIR_GUDANG_SAJ_SAMPLE.totalRm;

  const rawConfidence =
    typeof parsed.confidence === "number" && Number.isFinite(parsed.confidence)
      ? Math.min(99, Math.max(40, Math.round(parsed.confidence)))
      : isTnb
      ? 96
      : 94;

  const record: UtilityBillRecord = {
    provider,
    providerName: isTnb ? "Tenaga Nasional Berhad (TNB)" : "Ranhill SAJ Sdn Bhd",
    accountHolder:
      parsed.accountHolder?.trim() || "Kilang Precision Pasir Gudang Sdn Bhd",
    accountNumber:
      parsed.accountNumber?.trim() || (isTnb ? "2204-8819-4012" : "SAJ-PG-0094821"),
    premiseAddress:
      parsed.premiseAddress?.trim() ||
      "PLO 42, Jalan Keluli 3, Kawasan Perindustrian Pasir Gudang, 81700 Johor",
    billingPeriod: parsed.billingPeriod?.trim() || "01 Aug 2026 – 31 Aug 2026",
    usage,
    unit: isTnb ? "kWh" : "m3",
    totalRm,
    rawConfidence,
    effectiveConfidence: rawConfidence,
    spikePct:
      typeof parsed.spikePct === "number" && Number.isFinite(parsed.spikePct)
        ? Math.round(parsed.spikePct)
        : isTnb
        ? 34
        : null,
    sourceMode: "gemini",
    fileName,
  };

  return isTnb ? applyTariffGuardrail(record) : record;
}

export async function POST(request: NextRequest) {
  let billTypeHint: string | null = null;
  let fileName: string | null = null;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const hintField = formData.get("billTypeHint");
    billTypeHint = typeof hintField === "string" ? hintField : null;

    if (!(file instanceof File)) {
      return NextResponse.json(
        resolveFallbackBill(billTypeHint, null, "No image file provided; loaded demo baseline."),
        { status: 200 }
      );
    }

    fileName = file.name || "uploaded-bill.jpg";
    const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    const mimeType = allowedMimeTypes.has(file.type) ? file.type : "image/jpeg";

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        resolveFallbackBill(
          billTypeHint,
          fileName,
          "GEMINI_API_KEY not configured on server; returned deterministic demo extraction."
        ),
        { status: 200 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const ai = new GoogleGenAI({ apiKey });
    const abortController = new AbortController();

    const extractionPrompt = `You are a Malaysian SME utility bill parser for GreenLog JS-SEZ.
Analyze the uploaded Malaysian utility bill image (either Tenaga Nasional Berhad / TNB electricity bill or Ranhill SAJ Johor water bill).
${billTypeHint && billTypeHint !== "AUTO" ? `User hint: likely ${billTypeHint}.` : ""}
Extract:
- provider: "TNB" for electricity or "SAJ" for water
- accountHolder: registered company or account name
- accountNumber: utility account number
- premiseAddress: service address in Johor / Malaysia
- billingPeriod: statement billing period
- usage: total consumption numeric value (kWh for TNB, m3 for SAJ)
- totalRm: total current bill amount in RM (numeric)
- confidence: extraction confidence 0-100
- spikePct: month-over-month spike percentage if visible, else null

Return strictly JSON matching the schema.`;

    const geminiPromise = ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: extractionPrompt },
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      config: {
        abortSignal: abortController.signal,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "object",
          properties: {
            provider: { type: "string", enum: ["TNB", "SAJ"] },
            accountHolder: { type: "string" },
            accountNumber: { type: "string" },
            premiseAddress: { type: "string" },
            billingPeriod: { type: "string" },
            usage: { type: "number" },
            totalRm: { type: "number" },
            confidence: { type: "number" },
            spikePct: { type: ["number", "null"] },
          },
          required: ["provider", "usage", "totalRm"],
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        abortController.abort();
        reject(new Error("Gemini extraction exceeded 8-second timeout"));
      }, GEMINI_TIMEOUT_MS);
    });

    const response = await Promise.race([geminiPromise, timeoutPromise]);
    const text = response.text;

    if (!text) {
      return NextResponse.json(
        resolveFallbackBill(
          billTypeHint,
          fileName,
          "Empty response from Gemini 2.5 Flash; returned demo fallback data."
        ),
        { status: 200 }
      );
    }

    const parsed = JSON.parse(text) as GeminiExtractedBill;
    const sanitized = sanitizeExtractedBill(parsed, fileName);

    return NextResponse.json(
      {
        bill: sanitized,
        fallback: false,
        fallbackReason: null,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected bill parsing error";

    return NextResponse.json(
      resolveFallbackBill(
        billTypeHint,
        fileName,
        `Auto-fallback triggered (${message}).`
      ),
      { status: 200 }
    );
  }
}
