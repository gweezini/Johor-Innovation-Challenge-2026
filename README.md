# 🌿 GreenLog JS-SEZ

**AI-Powered Carbon Reporting & Green Grant Platform for Johor SMEs**  
*Submitted for **Johor Innovation Challenge 2026** — Track 1: SME Readiness for JS-SEZ Industries*

**Team:** Anak Johor Innovators (Cross-Campus Johor Student Team)  
**Members:** Choo Zheng Yet • Gwee Zi Ni • Lee Jia Yee • Leong Jia Ling • Tan Xin Tian

---

## 🔗 Quick Access Links (Demo, Video, Slides & Report)
* 🌐 **Live Interactive Web Prototype (Vercel):** [Click here to launch GreenLog JS-SEZ](https://johor-innovation-challenge-2026.vercel.app/)
* 🎬 **3-Minute Pitch & Demo Video:** [Watch Video Walkthrough](https://drive.google.com/file/d/1Bw_vMS5PhrSuN29g_3iTRCcFpuhW9K52/view?usp=sharing)
* 📊 **Presentation Deck (Canva PDF):** [View Pitch Slides](https://github.com/gweezini/Johor-Innovation-Challenge-2026/blob/main/GreenLog_JS_SEZ%20Presentation%20Slide_.pdf)
* 📄 **Official Project Report (PDF):** [Read Project Report](https://github.com/gweezini/Johor-Innovation-Challenge-2026/blob/main/GreenLog_JS_SEZ%20Report.pdf)

---

## 📌 Problem Statement
As the **Johor-Singapore Special Economic Zone (JS-SEZ)** expands, Singaporean MNCs and supply chain partners under **SGX Scope 3** guidelines increasingly require Johor SMEs to report monthly carbon emissions. However, 97% of Johor businesses are SMEs that typically hold only **TNB electricity** and **Ranhill SAJ water** bills. Hiring external ESG consultants costs **RM 15,000 – RM 50,000**, while manual tracking leads to costly errors—putting cross-border contracts at risk.

## 💡 Proposed Solution
**GreenLog JS-SEZ** translates complex carbon metrics into plain Malaysian Ringgit (`RM`) savings and buyer-ready reports so factory owners do not need to decode emission formulas:

1. **AI Bill Extraction & Tariff Guardrail**: Extracts usage and costs from monthly TNB electricity and Ranhill SAJ water bills (handled in line with Malaysia's **PDPA**), cross-checking commercial tariff rates (`RM 0.45 – RM 0.75/kWh`) to prevent scanning errors.
2. **Deterministic Carbon Accounting**: Computes **Scope 2** electricity (`0.758 kg CO2e/kWh`, *Suruhanjaya Tenaga Peninsular GEF*) and **Scope 3** water (`0.344 kg CO2e/m³`, *Malaysian Water Supply Benchmark*) emissions, highlighting unusual monthly spikes (`+34% Aug`).
3. **Two-Tier Anti-Greenwashing Reports**:
   - **Level 1 (Bill-Based Report)**: Instant report clearly labelled as derived from utility bills and not independently verified, avoiding delays in urgent buyer bids.
   - **Level 2 (Verified Certificate)**: Upgrades upon independent third-party verification, with clean **A4 PDF Certificate** export.
4. **Action Plan & Malaysian Incentives**: Matches factories with **SEDA Solar (ATAP/SELCO)**, **MIDA GITA**, and **GTFS 5.0** green financing—unlocking an estimated **RM 54,000 – RM 75,600/yr** in savings.
5. **Sustainable B2B2B Business Model**: 100% free for Johor SMEs; monetizes via disclosed partner referral commissions tracked through unique `GL-ID` referral codes (`GL-JB-2026-xxxx`).

## 🗺️ Product Roadmap
- **Phase 1 (Live MVP)**: TNB Electricity (Scope 2) + Ranhill SAJ Water (Scope 3) extraction, tariff guardrail, two-tier reporting, and A4 PDF generation.
- **Phase 2 (Upcoming v2.0)**: Commercial Diesel & Fleet Fuel receipts (**Scope 1**) for complete Scope 1, 2, and 3 carbon coverage.

## 🛠️ Tech Stack
- **Framework**: Next.js 14+ (App Router), TypeScript, React
- **Styling**: Tailwind CSS, Lucide Icons
- **AI & Guardrails**: Multimodal Bill Extraction (`@google/genai` with deterministic demo fallback) & Commercial Tariff Math Cross-Check
- **Deployment**: Vercel

## 🚀 Local Setup & Running

```bash
# 1. Clone the repository
git clone https://github.com
cd Johor-Innovation-Challenge-2026

# 2. Install dependencies
npm install

# 3. (Optional) Configure Gemini API key for live bill OCR
# If omitted, the built-in Pasir Gudang SME sample & demo fallback run seamlessly.
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# 4. Start development server
npm run dev
```

Open `http://localhost:3000` in your browser to view the application.
