# 🚀 VayuPulse AI — Autonomous Last-Mile Control Tower

[![Live Demo](https://img.shields.io/badge/Production-Live%20on%20Vercel-success?style=for-the-badge&logo=vercel)](https://dispatch-agent-control-tower.vercel.app/)
[![React 18](https://img.shields.io/badge/React-18.3.1-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Playwright](https://img.shields.io/badge/Playwright-Automated%201080p-green?style=for-the-badge&logo=playwright)](https://playwright.dev/)

> **VayuPulse AI** is an enterprise-grade autonomous last-mile delivery control tower designed to eliminate Non-Delivery Reports (NDR), boost First-Attempt Delivery Rates (FADR), and automate exception recovery across high-density Indian logistics networks.

---

## 🌐 Live Production Deployments

- **Control Tower Executive Dashboard**: [https://dispatch-agent-control-tower.vercel.app/](https://dispatch-agent-control-tower.vercel.app/)
- **Customer Self-Reschedule In-App Route**: [https://dispatch-agent-control-tower.vercel.app/?reschedule=ORD000007](https://dispatch-agent-control-tower.vercel.app/?reschedule=ORD000007)

---

## 🎬 Product Demo Video (45-Second 1080p 16:9 with Narration)

The repository includes a fully automated 45-second 1080p widescreen product demo walkthrough with studio-grade neural voice narration (`en-US-JennyNeural`):

- **Universal MP4 Video (H.264 / AAC)**: [`recordings/vayupulse_product_walkthrough_with_narration_1080p.mp4`](file:///C:/Users/harsh/.gemini/antigravity/scratch/dispatch-agent-control-tower/recordings/vayupulse_product_walkthrough_with_narration_1080p.mp4) *(3.5 MB, `-movflags +faststart` enabled)*
- **Universal WebM Video (VP9 / Opus)**: [`recordings/vayupulse_product_walkthrough_with_narration_1080p.webm`](file:///C:/Users/harsh/.gemini/antigravity/scratch/dispatch-agent-control-tower/recordings/vayupulse_product_walkthrough_with_narration_1080p.webm) *(12.8 MB)*
- **Automated Recording Script**: [`record_walkthrough.mjs`](file:///C:/Users/harsh/.gemini/antigravity/scratch/dispatch-agent-control-tower/record_walkthrough.mjs)
- **Audio Mixing & Mastering Pipeline**: [`mix_narration_video.py`](file:///C:/Users/harsh/.gemini/antigravity/scratch/dispatch-agent-control-tower/mix_narration_video.py)

---

## 🏗️ System Architecture & Workflow

```mermaid
flowchart TD
    subgraph INGESTION["1. Telematics & Ingestion"]
        A1["6 National Hubs (1,500 Orders)<br/>HYD, BEN, MUM, CHE, DEL, PUN"] --> B["Control Tower Core Orchestrator (App.tsx)"]
        A2["Fleet Telematics Engine<br/>Weight kg, Vol L, Odometer"] --> B
        A3["Carrier Partners<br/>DELH, BLUD, XPRS, SFX"] --> B
    end

    subgraph ENGINE["2. Autonomous Control Tower"]
        B --> C1["Top Bento Grid<br/>Operator Mamata • Active Shipments • FADR Arc"]
        B --> C2["Wave Schedule Planner<br/>07:00 • 08:00 • 09:00 • 10:00"]
        B --> C3["NDR Exception Triage<br/>Taxonomy: CUST-01, CUST-02, ADDR-01..03"]
        B --> C4["Address Intelligence<br/>4m x 4m National DIGIPIN Grid"]
        B --> C5["Governance & Safety<br/>DPDP PII Masking • Vehicle Safety Locks"]
    end

    subgraph HITL["3. Human-In-The-Loop Actions"]
        C3 --> D1["Real-Time Single Alert Modal"]
        C3 --> D2["Multi-Order Batch Matrix Modal<br/>Independent Numbers & Evening Slots"]
        C3 --> D3["AI Phone Voice Simulator<br/>Direct Call & 5-Star Feedback"]
    end

    subgraph RESCHEDULE["4. Customer Self-Reschedule Route (?reschedule=ORD...)"]
        D1 & D2 --> E["Dynamic Link Generation"]
        E --> F["Consignee Mobile Portal"]
        F --> G1["Pick Evening Slot (17:00–20:00)"]
        F --> G2["Handover: Direct / Security / Neighbor"]
        F --> G3["Gate Directions & Landmark Note"]
        G1 & G2 & G3 --> H["Confirm Reschedule"]
    end

    subgraph SYNC["5. Real-Time State & Audit Sync"]
        H --> I1["State Sync: CUSTOMER_CONFIRMED"]
        H --> I2["Append Immutable SHA-256 Audit Entry"]
        H --> I3["Statutory DPDP Opt-In Interaction"]
        I1 & I2 & I3 --> B
    end
```

---

## ✨ Core Features & Innovations

### 1. Executive Operations Command Tower (`Overview` Landing Page)
- **Operator Persona (`Mamata`)**: Lead Dispatch Operations Orchestrator with real-time shift status (`HYD-04 • Hyderabad Core Hub`).
- **Dynamic 6-Hub Network Selector**: Instant switching between Hyderabad (`HUB-HYD`), Bengaluru (`HUB-BEN`), Mumbai (`HUB-MUM`), Chennai (`HUB-CHE`), Delhi (`HUB-DEL`), Pune (`HUB-PUN`), and network-wide aggregation (`All Hubs (1,500)`).
- **Active Shipments Hero Card**: Midnight Slate (`#0F172A`) elevated card displaying `235 Active Shipments` / `87.2% FADR` with progress toward the 90.0% SLA target.
- **Wave Planner & Corridor Telemetry**: 4 interactive dispatch waves (`07:00` Early Morning, `08:00` Morning Rush, `09:00` Midday Express, `10:00` Afternoon Wave).
- **Delivery Target Arc Gauge**: Real-time semi-circular FADR gauge with 1-click **JSON**, **CSV** export, and immutable audit trail inspection.

### 2. Standardized Exception Taxonomy & NDR Queue
- Strict enforcement of last-mile failure taxonomy:
  - `CUST-01`: Customer Phone Unreachable (Triggers automated WhatsApp/SMS slot link).
  - `CUST-02`: Consignee Unavailable / Absent (Locks package for Wave 2/3 reattempt).
  - `ADDR-01` to `ADDR-03`: Incomplete Address, Geofence Mismatch, or Missing Landmark.
  - `ACCESS-01`: Gated Society Entry Restricted.
  - `CARR-01`: Carrier Execution Anomaly.

### 3. Multi-Order Batch Dispatch Matrix Modal
- **Shared Control Tower Contact**: Editable `Sender WhatsApp` (`+91 80000 11223`, persisted in `localStorage`) and `Sender Ops Email` (`dispatch@vayupulse.local`).
- **Per-Order Independence**: When 2 or more orders are checked in the queue, launch the matrix to assign independent recipient phone numbers, emails, and evening reattempt windows (`17:00–20:00 (Evening Express)`).
- **Direct Non-Blocking Actions**: Individual `WA ↗` and `Mail ↗` action pills on every row that bypass browser pop-up blockers, plus sequential launch queueing and webhook JSON payloads.

### 4. Self-Hosted Customer Reschedule Route (`?reschedule=ORD...`)
- **Zero DNS Failures**: Replaced static dummy domains with dynamic current-origin URL generation (`${window.location.origin}${window.location.pathname}?reschedule=${order.order_id}`).
- **Mobile-Friendly Reschedule Experience**:
  - Displays consignee order context, carrier (`DELH`), locality, and verified DIGIPIN.
  - Preferred delivery slot selection (`09:00–12:00`, `12:00–15:00`, `15:00–18:00`, `17:00–20:00`).
  - Handover preference selection: **Direct Handover**, **Leave with Building Security**, or **Neighbor Drop**.
  - Custom gate notes / entrance directions.
  - Instant status sync back to Control Tower as `CUSTOMER_CONFIRMED` with immutable audit logging.

### 5. Conversational AI Co-Pilot & Customer Coordinator
- **Dual Operating Modes**:
  - `Control Tower Ops`: Analyzes real-time telemetry, explains local cohort drops (e.g. Begumpet 500003 geofence mismatch), and generates structured tool actions.
  - `Customer Coordinator`: Empathic WhatsApp coordinator that understands colloquial Hinglish (*"office mein hoon till 7, shaam ko aao"*) without leaking technical exception codes.
- **Hybrid AI Engine**: Direct Gemini 2.5 Flash API integration with an intelligent deterministic local state-machine fallback.

### 6. Address Intelligence & 4m × 4m DIGIPIN Workbench
- National Digital Address Grid coordinates (`DP-500081-101`).
- Address Confidence Score (ACS 94% / HIGH) analysis.
- Non-destructive canonical address patch workbench (original address vs verified patch).

### 7. Governance, Fleet Telematics & DPDP Act 2023 Guardrails
- **Statutory PII Masking Toggle**: One-click unmasking (`Masked (DPDP Standard)` $\leftrightarrow$ `UNMASKED (Audited)`) with automatic audit log creation.
- **Non-Overridable Safety Lock**: Physical safety enforcement on overdue fleet vehicles (`VEH0003` - Pre-trip hold overdue by -12 km, marked `DISPATCH LOCKED`).

### 8. Interactive Geospatial Vector Map & 4m Grid View
- Real-time animated vector map displaying moving delivery vans, route vectors, delivery hotspots, and DIGIPIN boundary cells.

### 9. AI Voice Phone Call Simulator & Feedback Collector
- Simulated live voice coordinator call with editable receiver mobile number and interactive 5-star delivery quality feedback rating collection.

---

## 📂 Project Structure

```
dispatch-agent-control-tower/
├── public/
│   ├── _redirects                     # SPA redirect for Vercel/Netlify routing
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── main.tsx                       # React DOM root entry
│   ├── App.tsx                        # Master Control Tower Orchestrator (1,304 lines)
│   ├── index.css                      # Tailwind styling, custom scrollbars, glassmorphism
│   ├── types/
│   │   └── dispatch.ts                # Domain interfaces (NDR, Fleet, DIGIPIN, Audit)
│   ├── data/
│   │   ├── pilotData.js               # 6-Hub, 1,500-order sample dataset
│   │   └── pilotData.d.ts             # TypeScript definitions for mock data
│   ├── services/
│   │   └── aiAgentService.ts          # Gemini Flash API + Deterministic Fallback Engine
│   ├── utils/
│   │   └── piiMasking.ts              # DPDP phone, email, and customer ID masking
│   ├── components/
│   │   ├── Navigation.tsx             # 64px executive top header & tab bar
│   │   ├── LeftRail.tsx               # Collapsible utility rail (Settings, EPCIS, Audit)
│   │   ├── TopBentoCards.tsx          # Operator Mamata card & 6-Hub selector
│   │   ├── DispatchWaveSchedule.tsx   # 4 dispatch waves (07:00–10:00) with route telemetry
│   │   ├── PinCohortChart.tsx         # PIN cohort FADR & delivery cost proportional bars
│   │   ├── DeliveryTargetGauge.tsx    # Semi-circular FADR arc gauge + CSV/JSON exports
│   │   ├── CarrierScorecardTable.tsx  # Cohort-normalized carrier scorecard (DELH, BLUD, etc.)
│   │   ├── NdrActionCalloutCard.tsx   # Quick alert triggers & batch triage card
│   │   ├── NDRQueueView.tsx           # Taxonomy tabs, row checkboxes, batch dispatch bar
│   │   ├── CustomerRescheduleView.tsx # Self-hosted customer reschedule portal (?reschedule=...)
│   │   ├── AddressIntelligenceView.tsx# 4m x 4m DIGIPIN grid & patch workbench
│   │   ├── GovernanceView.tsx         # DPDP masking toggle & VEH0003 safety lock grid
│   │   ├── GeospatialMapView.tsx      # Vector map with moving vans & DIGIPIN boundaries
│   │   ├── FloatingActionDock.tsx     # Glassmorphic pill bar with Co-Pilot & Quick Alert
│   │   ├── DispatchSimToast.tsx       # Real-time toast feedback notifications
│   │   └── modals/
│   │       ├── BatchAlertModal.tsx    # Multi-order batch alert & slot matrix modal
│   │       ├── RealtimeAlertModal.tsx # Single-order real-time WhatsApp/Email alert modal
│   │       ├── AiAgentDrawer.tsx      # Conversational Co-Pilot slide-over drawer
│   │       ├── VoiceCallSimulatorModal.tsx # AI voice phone call simulator & feedback
│   │       ├── DigipinVerifyModal.tsx # DIGIPIN coordinate verification modal
│   │       ├── WhatsAppSlotModal.tsx  # WhatsApp slot confirm modal
│   │       ├── AssignWaveModal.tsx    # Fleet vehicle assignment modal
│   │       ├── AuditTrailModal.tsx    # Immutable SHA-256 audit log modal
│   │       ├── CommandPaletteModal.tsx# Cmd+K quick command palette
│   │       ├── EpcisSchemaModal.tsx   # EPCIS 2.0 / GS1 JSON-LD export modal
│   │       ├── ExceptionDrawer.tsx    # Exception details slide-over
│   │       ├── LiveTelemetryDrawer.tsx# Live telemetry drawer
│   │       ├── QuickInspectDrawer.tsx # Contextual drawer for waves, pins, carriers
│   │       └── SettingsDrawer.tsx     # Control tower thresholds & webhook settings
├── recordings/
│   ├── vayupulse_product_walkthrough_with_narration_1080p.mp4  # Master 1080p Narrated Video
│   └── vayupulse_product_walkthrough_with_narration_1080p.webm # 1080p VP9/Opus Video
├── record_walkthrough.mjs             # Playwright automated 1080p 16:9 walkthrough script
├── generate_narration.py              # Neural speech synthesis script (Edge-TTS)
├── mix_narration_video.py             # FFmpeg audio delay filter & video muxing script
├── package.json
├── vercel.json                        # SPA rewrite rule: /(.*) -> /index.html
└── vite.config.ts
```

---

## ⚡ Quick Start & Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) `>= 18.0.0`
- [Python](https://www.python.org/) `>= 3.10` (optional, for re-recording video or regenerating narration)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/dispatch-agent-control-tower.git
cd dispatch-agent-control-tower
npm install
```

### 2. Environment Configuration (Optional)
Copy the example environment file:
```bash
cp .env.example .env
```
Add your optional Google Gemini API key if you want cloud-hosted LLM generation for the AI Co-Pilot (otherwise the smart local engine runs automatically):
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. Build for Production
```bash
npm run build
```
The optimized production bundle is output to `dist/`.

---

## 🎥 Automated Walkthrough Video Generation

To re-record the full 45-second 1080p 16:9 product demo walkthrough directly from the live application:

```bash
# 1. Run Playwright automated browser recorder (1920x1080)
node record_walkthrough.mjs

# 2. Synthesize studio voiceover narration and mix audio tracks
python mix_narration_video.py
```

The resulting high-definition narrated video will be generated at:
`recordings/vayupulse_product_walkthrough_with_narration_1080p.mp4`

---

## 🚀 Deployment to Vercel

The application is pre-configured for seamless single-page application (SPA) routing on Vercel:

1. Push your repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. The build settings are auto-detected (`npm run build`, output: `dist`).
4. `vercel.json` and `public/_redirects` automatically handle all deep-links (`/?reschedule=ORD...`).

---

## 📄 License & Attribution

Built for the **Autonomous Last-Mile Logistics Hackathon / Pilot Architecture Challenge**.  
Licensed under the **MIT License**.
