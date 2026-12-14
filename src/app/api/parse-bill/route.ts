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
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface GeminiExtractedBill {
  provider: UtilityProvider;
  accountHolder?: string | null;
  accountNumber?: string | null;
  premiseAddress?: string | null;
  billingPeriod?: string | null;
  usage?: number | null;
  totalRm?: number | null;
  confidence?: number | null;
  spikePct?: number | null;
}

function resolveFallbackBill(
  hint: string | null,
  fileName: string | null,
  fileSize: number | null,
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
      rawConfidence: 0,
      effectiveConfidence: 0,
      manuallyConfirmed: false,
      fileName: fileName ?? null,
      fileSize: fileSize ?? null,
      fallbackReason: reason,
    },
    fallback: true,
    fallbackReason: reason,
  };
}

function sanitizeExtractedBill(
  parsed: GeminiExtractedBill,
  fileName: string | null,
  fileSize: number | null
): UtilityBillRecord {
  const provider: UtilityProvider = parsed.provider === "SAJ" ? "SAJ" : "TNB";
  const isTnb = provider === "TNB";

  const usage =
    typeof parsed.usage === "number" && Number.isFinite(parsed.usage) && parsed.usage > 0
      ? Math.round(parsed.usage)
      : 0;

  const totalRm =
    typeof parsed.totalRm === "number" && Number.isFinite(parsed.totalRm) && parsed.totalRm > 0
      ? Number(parsed.totalRm.toFixed(2))
      : 0;

  const rawConfidence =
    typeof parsed.confidence === "number" && Number.isFinite(parsed.confidence)
      ?Math.min(99, Math.max(25, Math.round(parsed.confidence)))
      : 75;

  const record: UtilityBillRecord = {
    provider,
    providerName: isTnb ? "Tenaga Nasional Berhad (TNB)" : "Ranhill SAJ Sdn Bhd",
    accountHolder: parsed.accountHolder?.trim() || "",
    accountNumber: parsed.accountNumber?.trim() || "",
    premiseAddress: parsed.premiseAddress?.trim() || "",
    billingPeriod: parsed.billingPeriod?.trim() || "",
    usage,
    unit: isTnb ? "kWh" : "m3",
    totalRm,
    rawConfidence,
    effectiveConfidence: rawConfidence,
    spikePct:
      typeof parsed.spikePct === "number" && Number.isFinite(parsed.spikePct)
        ? Math.round(parsed.spikePct)
        : null,
    sourceMode: "gemini",
      manuallyConfirmed: false,
        fileName,
        fileSize,
        fallbackReason: null,
  };

return applyTariffGuardrail(record);
}

export async function POST(request: NextRequest) {
  let billTypeHint: string | null = null;
  let fileName: string | null = null;
  let fileSize: number | null = null;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const hintField = formData.get("billTypeHint");
    billTypeHint = typeof hintField === "string" ? hintField : null;

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "No image file provided. Please upload a JPG, PNG, or WebP bill image.",
        },
        { status: 400 }
      );
    }

    fileName = file.name || "uploaded-bill.jpg";
    fileSize = file.size;

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty (0 bytes). Please choose a valid image." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 5 MB limit. Please upload a smaller utility bill image." },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error: `Unsupported format (${file.type}). Only JPG, PNG, and WebP images are supported.`,
        },
        { status: 400 }
      );
    }

    const mimeType = ALLOWED_MIME_TYPES.has(file.type) ? file.type : "image/jpeg";

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        resolveFallbackBill(
          billTypeHint,
          fileName,
          fileSize,
          "GEMINI_API_KEY not configured on server; loaded sample demo figures (not live OCR)."
        ),
        { status: 200 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const ai = new GoogleGenAI({ apiKey });
    const abortController = new AbortController();

    const extractionPrompt = `You are a Malaysian SME utility bill parser for GreenLog JS-SEZ.
Analyze the uploaded Malaysian utility bill image (Tenaga Nasional Berhad / TNB electricity bill or Ranhill SAJ Johor water bill).
${billTypeHint && billTypeHint !== "AUTO" ? `User hint: likely ${billTypeHint}.` : ""}
Extract ONLY values clearly visible on the document; do NOT invent missing fields (return "" or 0 if unreadable):
- provider: "TNB" for electricity or "SAJ" for water
- accountHolder: registered company or account name
- accountNumber: utility account number
- premiseAddress: service address in Johor / Malaysia
- billingPeriod: statement billing period
- usage: total consumption numeric value (kWh for TNB, m3 for SAJ)
- totalRm: total current bill amount in RM (numeric)
- confidence: extraction confidence 0-100
- spikePct: month-over-month percentage change if explicitly visible, else null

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
          fileSize,
          "Empty response from Gemini 2.5 Flash; loaded demo fallback data."
        ),
        { status: 200 }
      );
    }

    const parsed = JSON.parse(text) as GeminiExtractedBill;
    const sanitized = sanitizeExtractedBill(parsed, fileName, fileSize);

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
        fileSize,
        `Auto-fallback triggered (${message}).`
      ),
      { status: 200 }
    );
  }
}
