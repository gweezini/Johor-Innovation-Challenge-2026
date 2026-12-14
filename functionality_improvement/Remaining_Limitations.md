# Remaining Limitations: GreenLog JS-SEZ

**Project:** GreenLog JS-SEZ  
**Date:** 14 December 2026  

---

## 1. Features That Remain Simulated or Illustrative

1. **Historical Jan–Jul Power Chart Series (`PowerTrendChart.tsx`):**  
   When the Pasir Gudang sample is loaded, Jan–Jul bars represent a fixed 7-month sample baseline (`20,400–21,800 kWh`). When a user uploads or enters a custom single-month bill, Jan–Jul bars drop to `0` (`—`) because Phase 1 intentionally has no database for storing multi-month history.
2. **Buyer Readiness Rejection Simulator (`evaluateBuyerReadiness`):**  
   The `RM 350,000 Illustrative Tender Exposure` scenario illustrates buyer onboarding friction and is not connected to any live Singapore or Malaysian buyer procurement portal.
3. **Level 2 Verification Preview (`Preview Level 2`):**  
   Clicking `Preview Level 2` demonstrates the post-verification layout in client state only. Real Level 2 assurance requires an accredited third-party verifier (e.g., SIRIM QAS, SGS, TÜV SÜD, LRQA) under ISO 14064-3.
4. **Partner Referral Tracking (`GL-JB-2026-XXXX`):**  
   Clicking `Green Bank & Solar` generates a unique session referral code locally; no live bank (e.g., Maybank, Alliance Bank) or solar EPC API/partnership is integrated.
5. **Phase 2 Scope 1 Diesel & Fleet Fuel:**  
   Displayed strictly as an `Upcoming · v2.0` placeholder row and not implemented.

---

## 2. Features That Could Not Be Verified Live & Why

1. **Live Gemini 2.5 Flash Extraction on Real Bills:**  
   No `.env.local` with a live `GEMINI_API_KEY` is present in the workspace, so `/api/parse-bill` resolves cleanly via Demo Fallback Mode locally. Live extraction precision on real TNB RP4 and Ranhill SAJ bills remains unbenchmarked until an API key is supplied.
2. **Automated Browser UI Testing (`http://localhost:3000`):**  
   Chrome DevTools MCP could not connect because Chrome remote debugging (`DevToolsActivePort`) was not active on the host machine; live DOM interaction, file upload round-trip in Chrome, and print-preview rendering require manual browser verification by the team.

---

## 3. Recommended Next Steps (Without Changing UI)

1. Add a valid `GEMINI_API_KEY` to `.env.local` (gitignored) and test uploading 5–10 real TNB & SAJ bill images.
2. Run through the manual browser verification steps in `functionality_improvement/Testing_Results.md`.
3. Consider updating `TNB_EMISSION_FACTOR` from ST 2021 (`0.758`) to ST 2023 (`0.760`) or ST 2024 provisional (`0.740`) and aligning the sample SAJ bill RM amount (`RM 3,200` → `RM 7,486`) if the team updates the competition report figures.
