# Testing Results: GreenLog JS-SEZ (Functionality-Only Update)

**Project:** GreenLog JS-SEZ  
**Date:** 14 December 2026  

---

## 1. Automated Verification Summary (Executed After Final Code Edits)

| Test Area | Verification Method | Result | Observed Evidence |
|---|---|---|---|
| **TypeScript Compilation** | `.\node_modules\.bin\tsc.cmd --noEmit` | **PASSED** (`TSC_EXIT=0`) | Zero type errors across all modified files (`strict: true`). |
| **ESLint Static Check** | `npm.cmd run lint` | **PASSED** (`LINT_EXIT=0`) | Zero ESLint errors or warnings. |
| **Test 1 & 4: Carbon Math & Rounding** | `verify-functionality.ts` (`calculateCarbonMetrics`) | **PASSED** | `28,500 kWh × 0.758 = 21.60 tCO2e`; `1,420 m³ × 0.344 = 0.49 tCO2e`; Total = `22.09 tCO2e`; Spend = `RM 21,200/mo` (`RM 254,400/yr`). |
| **Test 2 & C: Validation & Error Handling** | `verify-functionality.ts` (`applyTariffGuardrail`, `isValidBillingPeriod`) | **PASSED** | Confirmed: (1) TNB `RM 27,900 / 28,500 kWh` drops confidence to `45%` (`tariffCheck.passed = false`); (2) SAJ `RM 100 / 1,420 m³` drops confidence to `45%`; (3) Invalid period `"unknown"` flags `invalidBillingPeriod = true`; (4) Fallback mode sets `effectiveConfidence = 0`. |
| **Test 3 & 5: Manual Edit & Synchronization** | `verify-functionality.ts` (`applyTariffGuardrail`, `calculateCarbonMetrics`) | **PASSED** | Updating TNB to `10,000 kWh` / `RM 5,500` recalculates Scope 2 to `7.58 tCO2e`, Total to `8.07 tCO2e`, and Monthly Spend to `RM 8,700`. |
| **Test 6: Consumption Alerts** | `verify-functionality.ts` (`computeConsumptionAlert`) | **PASSED** | Verified all 3 branches: **Increase** (`+34% Spike`), **Decrease** (`-25% Drop` for `15,000` vs `20,000 kWh`), and **Insufficient History** (`Single Cycle Only`, `hasComparisonData = false`). |
| **Dynamic Recommendations & Readiness** | `verify-functionality.ts` (`generateDynamicRecommendations`, `evaluateBuyerReadiness`) | **PASSED** | High kWh triggers Solar ATAP/SELCO; lower kWh triggers Efficiency Audit; empty data shows `Pending Data`; Option C returns `REJECTED`; Option A + Level 1 returns `LEVEL 1: BILL-BASED REPORT`. |
| **Test 9: Original UI Preservation** | `git diff --stat` | **PASSED** | Confirmed **zero edits** to `src/app/globals.css`, `src/app/layout.tsx`, `src/components/LiquidGlassCard.tsx`, `src/components/GlassNavBar.tsx`, `src/components/FloatingGlassDock.tsx`, `package.json`, and `next.config.ts`. |

---

## 2. Live Browser Testing Limitation (Transparent Disclosure)

Automated Chrome DevTools testing against `http://localhost:3000` was attempted via the browser subagent, but **could not connect to Chrome**:

> `Could not connect to Chrome. Check if Chrome is running and remote debugging is enabled by going to chrome://inspect/#remote-debugging.`  
> `Cause: Could not find DevToolsActivePort for chrome at C:\Users\User\AppData\Local\Google\Chrome\User Data\DevToolsActivePort (ENOENT)`

Per strict QA reporting standards, **no live DOM click-through, file-upload HTTP round-trip, or print-preview observations are claimed as executed**.

---

## 3. Manual Browser QA Checklist (Tests 1–9 in Chrome)

Open `http://localhost:3000` in Chrome (with `npm run dev` running) to verify the live browser interactions:

1. **Test 1 (Valid Upload / Fallback):** Upload a JPG/PNG bill in `Bills & AI OCR`. Without `GEMINI_API_KEY`, confirm an **amber** `"Demo Fallback Loaded (Not Live AI OCR) — Edit & confirm values below."` badge appears and the inline `Edit / Confirm` panel opens.
2. **Test 2 (Invalid & Duplicate Upload):** Try uploading a `.txt`/`.pdf` or empty file $\rightarrow$ confirm `"Unsupported file format"` / `"0 bytes"` warning appears. Upload the same image twice $\rightarrow$ confirm `"Duplicate file replaced"` prefix appears.
3. **Test 3 & 5 (Manual Edit & Sync):** Click `Edit / Confirm`, change TNB `kWh` to `10000` and `RM` to `5500`, click `Confirm & Apply` $\rightarrow$ confirm Scope 2 updates to `7.58 tCO2e`, Total to `8.07 tCO2e`, and `PowerTrendChart` updates.
4. **Test 6 (Alerts & Removal):** Click `×` on the TNB row to test empty power state (`No Power Data`); click `Load Pasir Gudang Sample` to verify `+34% Aug` returns.
5. **Test 7 (Report & Print):** Click `Test Tariff Check` $\rightarrow$ verify `Generate Level 1 Report` stays disabled until the `"Validation warning active"` checkbox is ticked. Tick checkbox + select Option A $\rightarrow$ click `Generate Level 1 Report` $\rightarrow$ click `A4 PDF` to inspect the A4 Print Preview.
6. **Test 8 (Navigation):** Test all 5 `GlassNavBar` tabs, card expand/collapse, bottom thumbnails, `View Original Bill Source` (TNB/SAJ tabs), `Preview Level 2`, and `Green Bank & Solar` (generates dynamic `GL-JB-2026-XXXX`).
7. **Test 9 (UI Preservation):** Visually confirm the Sunset Liquid Glass backdrop, `#B66D44` copper / `#064E3B` emerald accents, rubber-stamper animation, and 5/7 card layout match the original design.
