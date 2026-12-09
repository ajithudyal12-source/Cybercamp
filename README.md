<div align="center">

# CyberCamp

### AI-Powered Cyber Security Awareness & Multi-Modal Scam Detection Platform

**Think Before You Click. Detect Before You Trust.**

[![CI](https://github.com/ajithudyal12-source/Cybercamp/actions/workflows/ci.yml/badge.svg)](https://github.com/ajithudyal12-source/Cybercamp/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tests](https://img.shields.io/badge/Tests-31%2F31_Passing-22C55E)](#testing--evaluation-benchmark)
[![Benchmark](https://img.shields.io/badge/Eval_F1-99.4%25-10B981)](#testing--evaluation-benchmark)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B)](./LICENSE)

[Architecture](#system-architecture) · [Tech Stack](#technology-stack) · [API Reference](#api-reference) · [Quick Start](#quick-start) · [Deployment](#deploying-to-vercel) · [Docs](./docs/architecture-and-diagrams.md)

</div>

---

## Overview

**CyberCamp** is a full-stack cybersecurity defense, risk-scoring, and community awareness platform built to help everyday users, students, and families detect suspicious communications before falling victim to fraud. It specializes in five high-impact threat vectors:

1. **Phishing & Impersonation Scams** — Fake bank KYC deadlines, delivery traps, job offers, and credential/OTP theft across **English, Hindi, and Kannada**.
2. **Digital Arrest Scams** — Dedicated detection rules for fake Police/CBI/ED impersonation, courier-crime pretexts, video-call custody intimidation, secrecy demands, and "verification transfer" extortion (aligned with India's I4C & `1930` helpline advisory).
3. **Email Phishing & Hidden Prompt Injections** — Detects header/reply-to spoofing, zero-width / CSS-hidden text steganography, and adversarial AI prompt injections (`Ignore previous instructions...`).
4. **QR & UPI Payment Traps ("Quishing")** — Decodes QR payloads locally in the browser and flags `upi://pay` debit intents disguised as refunds or prize claims.
5. **Malicious Android Applications & APKs** — Flags toxic permission combinations (`BIND_ACCESSIBILITY_SERVICE`, `READ_SMS`, `SYSTEM_ALERT_WINDOW`, `REQUEST_INSTALL_PACKAGES`) and extracts `AndroidManifest.xml` permissions + SHA-256 hashes client-side without ever executing APKs on the server.

> **Core Architecture Principle:** The deterministic hybrid risk engine (`src/services/engine/`) always computes the final `0–100` score and auditable evidence breakdown. Optional LLMs (OpenAI / Gemini) are used strictly to translate findings into plain-language guidance—never to invent verdicts.

---

## System Architecture

CyberCamp runs on a **Supabase Cloud + Local Fallback** architecture: it works offline out-of-the-box via signed HMAC auth and local JSON storage (`.cybercamp-local/`), and switches seamlessly to Supabase PostgreSQL (with Row Level Security) and Auth when credentials are supplied.

```mermaid
flowchart TD
    U["User Browser (Web UI / Manifest V3 Extension)"] --> UI["Next.js 16 App Router (React 19 + Tailwind CSS v4)"]
    U -->|"Local Browser Only (Zero Server Upload)"| CLIENT["Client Parsers: jsQR · Tesseract OCR · JSZip AXML · Web Speech · Web Crypto"]
    CLIENT -->|"Extracted Text / URI / Permissions / SHA-256"| UI
    UI -->|"JSON over HTTPS"| RL["Sliding-Window Rate Limiter & Zod Schemas"]
    RL --> API["Next.js Route Handlers (/api/analyze/*, /api/auth/*, /api/quiz/*, /api/admin/*)"]

    subgraph Engine["Hybrid Detection & Risk Scoring Engine"]
        API --> NORM["Normalizer & Protective Context Guard"]
        NORM --> TEXT["Phishing & Multilingual Rules (EN / HI / KN)"]
        NORM --> ARREST["Digital Arrest Specialized Rules"]
        NORM --> SEM["Weighted Semantic NLP Classifier"]
        API --> EMAIL["Email Spoofing & Prompt Injection Analyzer"]
        API --> URL["SSRF-Safe URL Analyzer (tldts + Levenshtein)"]
        API --> QR["QR & UPI Intent Analyzer"]
        API --> APP["App Permission & APK Hash Analyzer"]
        TEXT --> RISK["Deterministic Risk Engine (0-100 across 5 Buckets)"]
        ARREST --> RISK
        SEM --> RISK
        EMAIL --> RISK
        URL --> RISK
        QR --> RISK
        APP --> RISK
    end

    subgraph Intel["Optional External Intelligence & AI Explanations"]
        RISK --> TI["Threat Intel Cache (Google Safe Browsing / VirusTotal)"]
        RISK --> AI["AI Safety Explainer (OpenAI / Gemini / Offline Fallback)"]
    end

    subgraph Storage["Dual-Mode Persistence (Supabase + Local Fallback)"]
        API --> AUTH["Supabase Auth / Salted Scrypt + HMAC Cookie"]
        API --> DB["Supabase PostgreSQL (RLS) / .cybercamp-local JSON Store"]
    end
```

Full **DFD (Level 0 & Level 1)**, **Database ER Diagram**, and **Sequence Diagrams** are available in [docs/architecture-and-diagrams.md](./docs/architecture-and-diagrams.md).

---

## Technology Stack

| Layer | Technologies & Libraries | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `5` | Server/client rendering, multi-route defense hub, type safety |
| **UI & Styling** | Tailwind CSS `v4` (`@tailwindcss/postcss`), `lucide-react`, `clsx`, `tailwind-merge` | Responsive dark cybersecurity UI, Family Safe Mode, print-ready reports |
| **Backend API & Validation** | Next.js Route Handlers (`src/app/api/*`), Zod `v4` | REST endpoints, strict schema validation, IP sliding-window rate limiting |
| **Detection & NLP Engine** | Custom TypeScript rule modules, `tldts`, Levenshtein similarity | Deterministic 5-bucket scorer (`0–100`), multilingual normalization, protective negation guard |
| **Client-Side Security Parsers** | `jsqr`, `jszip`, `tesseract.js`, Web Crypto (`crypto.subtle`), Web Speech API | Offline QR decoding, APK manifest extraction + SHA-256, screenshot OCR, live call monitor |
| **Database & Authentication** | `@supabase/supabase-js`, `@supabase/ssr`, Node `crypto` (`scrypt` + HMAC) | PostgreSQL + RLS in cloud mode; `.cybercamp-local/` JSON store + signed cookies in fallback mode |
| **Threat Intel & AI (Optional)** | Google Safe Browsing API, VirusTotal API, OpenAI API, Gemini API | Cached URL/file reputation checks & plain-language explanation synthesis |
| **Browser Extension** | Chrome/Edge Manifest V3 (`extension/`) | Right-click context menu scanner & popup quick check |
| **Testing & CI** | Node built-in `node:test`, `eslint`, `tsc --noEmit`, GitHub Actions | 31 unit/integration tests + 105-sample labelled evaluation benchmark |

---

## Key Features & Routes

| Route | Module | Capabilities |
| :--- | :--- | :--- |
| `/` | **AI Scam Defense Hub** | Unified **Message / Email / URL / Screenshot OCR** analyzer, sample presets, Family Safe Mode, EN/HI/KN switcher, Voice Read-Aloud, PDF/Print report & AI Assistant |
| `/qr-scanner` | **QR & UPI Trap Inspector** | Offline QR image decoder (`jsQR`), `upi://pay` vs refund deception analysis, clickable sample presets |
| `/app-checker` | **App & APK Manifest Checker** | Risky Android permission auditor + local `.apk` `AndroidManifest.xml` extractor & SHA-256 checker |
| `/digital-arrest` | **Digital Arrest Defense** | Fake Police/CBI red flags, live speakerphone transcript detector, I4C `1930` emergency playbook |
| `/simulator` | **Interactive Scam Simulator** | Scenario training ("Real vs Scam") with instant forensic explanations |
| `/learning` | **Awareness & Emergency Triage** | Multilingual scam playbooks and step-by-step "What should I do now?" checklists |
| `/quizzes` | **Certification Quiz** | Scored knowledge assessments awarding printable certificates (`CC-2026-...`) for `>= 70%` |
| `/community` | **Community Scam Feed** | PII-auto-redacted user scam reporting & verified threat advisories |
| `/dashboard` & `/history` | **User Workspace** | Personal threat telemetry and redacted scan history logs |
| `/admin` | **Admin Console** | Report moderation queue, live rule toggles, scan analytics, audit logs |
| `/login` | **Authentication** | Sign in / registration with built-in Student & Admin demo quick-fill |

---

## Hybrid Risk Scoring Engine

Risk scores (`0–100`) are aggregated deterministically across five capped evidence buckets (`src/services/engine/risk-engine.ts`):

| Bucket | Cap | Detection Signals |
| :--- | :---: | :--- |
| `suspicious_keywords` | `20` | Urgency deadlines, advance-fee bait, weighted semantic NLP scores |
| `phishing_patterns` | `20` | Account block threats, KYC pretexts, Police/CBI/ED impersonation, email prompt injections |
| `deceptive_url` | `25` | Raw IP hosts, `@` credential masking, punycode (`xn--`), shorteners, brand typosquatting |
| `financial_or_identity` | `15` | OTP/PIN/CVV requests, verification fund transfers, UPI collect traps, secrecy demands |
| `threat_intelligence` | `20` | Local indicator database, Google Safe Browsing, or VirusTotal hash/URL verdicts |

* **Risk Classifications:** `0–24` Low · `25–49` Moderate · `50–74` High · `75–100` Critical
* **Protective Context Guard:** Educational/advisory statements (e.g., *"Never share your OTP with anyone"* or *"There is no concept of digital arrest under Indian law"*) apply an automated dampening factor (`0.22–0.35`) to prevent false alarms.

---

## API Reference

All API handlers validate inputs with **Zod** and enforce per-IP rate limits:

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/analyze/text` | `POST` | Analyze SMS, WhatsApp, or social messages (Phishing + Digital Arrest + Semantic NLP) |
| `/api/analyze/email` | `POST` | Inspect email headers, body, and hidden HTML/CSS prompt injections |
| `/api/analyze/url` | `POST` | SSRF-safe structural URL inspection and reputation lookup |
| `/api/analyze/qr` | `POST` | Analyze decoded QR payloads and `upi://` payment intent parameters |
| `/api/analyze/app` | `POST` | Evaluate app metadata, dangerous permission combos, and optional APK SHA-256 |
| `/api/ai/explain` | `POST` | Plain-language explanation & incident response checklist |
| `/api/scans` | `GET` | Retrieve authenticated user's redacted scan history |
| `/api/reports` & `/api/alerts` | `POST` / `GET` | Submit PII-redacted scam reports and fetch verified community alerts |
| `/api/quiz` & `/api/quiz/submit` | `GET` / `POST` | Fetch questions and score certification attempts |
| `/api/admin/overview` | `GET` / `POST` | Admin dashboard metrics, report moderation, and rule state updates |
| `/api/auth/{login,register,logout,me}` | `POST` / `GET` | Session authentication endpoints (Supabase Auth or local fallback) |
| `/api/health` | `GET` | Storage mode, capability flags, and active engine diagnostics |

<details>
<summary><strong>Example Request & Response (<code>POST /api/analyze/text</code>)</strong></summary>

**Request:**
```json
{
  "content": "Your bank account will be blocked today. Update your KYC immediately at http://sbi-kyc-verify.top or share OTP.",
  "save_history": false
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "result": {
    "id": "scan_...",
    "input_type": "text",
    "risk_score": 88,
    "risk_level": "critical",
    "threat_category": "phishing",
    "confidence": "high",
    "score_breakdown": {
      "suspicious_keywords": 16,
      "phishing_patterns": 20,
      "deceptive_url": 25,
      "financial_or_identity": 15,
      "threat_intelligence": 12
    },
    "findings": [
      {
        "rule_code": "PHISH_ACCOUNT_SUSPENSION",
        "name": "Account suspension or freeze threat",
        "severity": "high",
        "points": 15
      }
    ],
    "recommendations": [
      "Do not click suspicious links or install verification APKs.",
      "Never share OTP, UPI PIN, CVV, or banking passwords."
    ]
  }
}
```

</details>

---

## Repository Structure

```text
Cybercamp/
├── .github/workflows/ci.yml      # GitHub Actions CI (typecheck, lint, test, build)
├── docs/
│   ├── architecture-and-diagrams.md   # Mermaid System, DFD, ER & Sequence diagrams + metrics
│   └── presentation-and-demo-script.md
├── extension/                    # Chrome / Edge Manifest V3 quick-scan extension
├── scripts/
│   └── run-next.mjs              # Cross-platform Next.js runner (WASM fallback on Windows)
├── src/
│   ├── app/                      # Next.js App Router pages & /api/* route handlers
│   ├── components/               # Dashboard UI, 3D Shield, Analyzer Workspace, Scan Report
│   ├── lib/                      # Auth, APK AXML parser, i18n, Rate Limiter, Storage, Zod
│   ├── services/engine/          # Modular phishing, digital arrest, URL, email, QR & app engines
│   └── types/                    # Shared TypeScript interfaces
├── supabase/
│   ├── migrations/               # 001_initial_schema.sql .. 003_stage4_email_qr_inputs.sql
│   └── seed.sql                  # Initial detection rules, courses, quizzes & alerts
├── tests/
│   ├── unit/                     # Engine + Stage 2–5 integration & API tests
│   └── eval/                     # 105-sample labelled synthetic benchmark dataset
├── .env.example
├── CONTRIBUTING.md
├── LICENSE
└── SECURITY.md
```

---

## Quick Start

### Prerequisites
* **Node.js** `20+` (tested on Node `22` / `24`) and **npm**

### 1. Clone & Install
```bash
git clone https://github.com/ajithudyal12-source/Cybercamp.git
cd Cybercamp
npm install
```
*(On Windows PowerShell if `npm.ps1` is blocked by execution policy, use `npm.cmd` and `npx.cmd`.)*

### 2. Configure Environment
Copy `.env.example` to `.env.local` (leave external keys blank to run immediately in **Local Fallback Mode**):
```bash
cp .env.example .env.local
```

### 3. Run Typecheck, Tests & Benchmark
```bash
npx tsc --noEmit
npm run lint
npm test
npm run eval
```

### 4. Start Locally
```bash
npm run dev
# Or production mode:
npm run build && npm run start
```
Open **http://localhost:3000**.

#### Built-In Local Demo Accounts (`/login`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@cybercamp.local` | `CyberCamp@2026` |
| **Admin** | `admin@cybercamp.local` | `Admin@2026` |

---

## Testing & Evaluation Benchmark

Evaluated via `npm test` and `npm run eval` across `tests/unit/*.test.ts` and `tests/eval/benchmark.test.ts`:

* **Unit & Integration Suites:** `31/31` passing across `14` suites (`0` failures)
* **105-Sample Labelled Synthetic Dataset (`tests/eval/dataset.ts`):**
  * **Confusion Matrix:** `TP = 79`, `FP = 0`, `TN = 25`, `FN = 1`
  * **Accuracy:** `99.0%` · **Precision:** `100.0%` · **Recall:** `98.8%` · **F1-Score:** `99.4%` · **FPR:** `0.0%`

---

## Connecting Supabase Cloud (Optional)

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Execute the SQL files in order inside the **Supabase SQL Editor**:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_stage3_community_learning_admin.sql`
   3. `supabase/migrations/003_stage4_email_qr_inputs.sql`
   4. `supabase/seed.sql`
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (or Vercel Environment Variables).

---

## Loading the Browser Extension (`extension/`)

1. Start CyberCamp locally (`http://localhost:3000`) or point the popup host setting to your deployed URL.
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` directory.
4. Right-click any link or highlighted message on any webpage to analyze it in CyberCamp.

---

## Deploying to Vercel

1. Push this repository to GitHub (done: `ajithudyal12-source/Cybercamp`).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add environment variables from [`.env.example`](./.env.example) under **Project Settings → Environment Variables** (`CYBERCAMP_STORAGE_MODE`, `CYBERCAMP_AUTH_SECRET`, Supabase keys, and optional threat-intel/AI keys).
4. Click **Deploy** and add your production Vercel URL to **Supabase Auth → URL Configuration → Redirect URLs**.

---

## Emergency Resources (India)

* **National Cyber Crime Helpline:** Dial **`1930`** immediately for suspected financial fraud.
* **Official Reporting Portal:** [cybercrime.gov.in](https://cybercrime.gov.in/)
* **Advisory Note:** Per I4C advisories, there is **no legal concept of "digital arrest"** in India—real law enforcement agencies never conduct custodial interrogations or demand money via video calls.

---

## License

Released under the [MIT License](./LICENSE).
