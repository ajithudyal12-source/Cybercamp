# CyberCamp — AI-Powered Cyber Security Awareness & Scam Detection Platform

**Think Before You Click. Detect Before You Trust.**

CyberCamp is a full-stack cybersecurity awareness, scam detection, and incident-triage platform designed to help everyday users identify **phishing attacks**, **Digital Arrest scams**, **hidden email prompt injections**, **UPI / QR payment traps ("quishing")**, and **malicious Android applications** before becoming victims.

---

## Key Capabilities

### Detection Suite
* **Smart Text & Digital Arrest Analyzer (`/`, `POST /api/analyze/text`):** Hybrid deterministic rule engine + weighted NLP semantic classifier (`src/services/engine/ai-semantic-analyzer.ts`) covering English, Hindi, and Kannada cues, with a protective/educational negation guard so security advisories aren't falsely flagged.
* **Email Phishing & Prompt Injection Scanner (`/`, `POST /api/analyze/email`):** Detects sender/reply-to spoofing, invisible HTML/CSS or zero-width steganography, and adversarial AI prompt injections (`Ignore previous instructions...`, OTP/email exfiltration payloads).
* **SSRF-Safe URL Structure Scanner (`/`, `POST /api/analyze/url`):** Parses URLs strictly locally via `tldts` and `URL` (never fetches submitted links) to detect brand typosquatting, punycode (`xn--`), raw IP hosts, `@` credential masking, URL shorteners, and high-risk TLDs.
* **Screenshot OCR Analyzer (`/`):** Extracts text from uploaded scam screenshots or fake arrest notices locally in the browser using `tesseract.js` and feeds it directly into the detection engine.
* **QR & UPI Trap Inspector (`/qr-scanner`, `POST /api/analyze/qr`):** Decodes QR images locally via `jsqr` and warns users when a `upi://pay` QR initiates an outgoing debit disguised as a "refund" or "prize."
* **App & APK Manifest Checker (`/app-checker`, `POST /api/analyze/app`):** Evaluates dangerous Android permission combinations (`BIND_ACCESSIBILITY_SERVICE`, `READ_SMS`, `SYSTEM_ALERT_WINDOW`, `REQUEST_INSTALL_PACKAGES`) and auto-extracts `AndroidManifest.xml` permissions + SHA-256 hash locally in the browser via `jszip` and `src/lib/apk/axml-parser.ts`.
* **Live Speakerphone Call Monitor (`/digital-arrest`):** Transcribes speakerphone calls locally via Web Speech API (`SpeechRecognition`) and highlights Digital Arrest cues in real time.

### Awareness, Community & Operations
* **AI Cyber Safety Assistant (`POST /api/ai/explain`):** Explains deterministic findings in plain language and guides users on urgent incidents (uses `OPENAI_API_KEY` or `GEMINI_API_KEY` when set, with an offline deterministic fallback).
* **Family Safe Mode, Multilingual UI (`EN / HI / KN`) & Voice Read-Aloud:** Accessible large-text warnings and `speechSynthesis` narration.
* **Interactive Scam Simulator (`/simulator`), Learning & Emergency Triage (`/learning`), and Certification Quiz (`/quizzes`):** Generates printable Awareness Certificates (`CC-2026-...`) for scores `>= 70%`.
* **Community Scam Reporting (`/community`) & Admin Console (`/admin`):** Auto-redacts PII on submitted reports, queues them for moderator approval, supports live rule toggles, and records an audit log.
* **Manifest V3 Browser Extension (`extension/`):** Chrome/Edge right-click link & text checker.

---

## Tech Stack

* **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`)
* **Backend & Validation:** Next.js Route Handlers (`src/app/api/*`), Zod (`src/lib/validation/*`), rate limiting (`src/lib/security/rate-limit.ts`)
* **Database & Auth:** Supabase PostgreSQL (Row Level Security) + Supabase Auth, with automatic **Local Fallback** (`src/lib/storage/*`, `src/lib/auth/local-auth.ts`) using `.cybercamp-local/` JSON files and signed HMAC cookies
* **Client-Side Security Parsers:** `jsqr`, `jszip`, `tesseract.js`, Web Crypto API (`crypto.subtle`)
* **Testing:** Node.js built-in `node:test` runner with TypeScript type stripping (`tests/`)

---

## Running Locally

### 1. Install Dependencies
```powershell
cd C:\Users\ajith\.gemini\antigravity\scratch\cybercamp
npm.cmd install
```
*(On Windows PowerShell where `npm.ps1` is restricted by Execution Policy, use `npm.cmd` and `npx.cmd`.)*

### 2. Configure Environment (`.env.local`)
`.env.local` is pre-configured for **Local Fallback Mode** (no external keys required to run immediately). Copy from `.env.example` if creating fresh:
```powershell
Copy-Item .env.example .env.local
```

### 3. Run Tests & Evaluation Benchmark
```powershell
npm.cmd test
npm.cmd run eval
```
* **Unit & Integration Tests:** `31/31` passing across `engine`, `stage2`, `stage3`, `stage4`, `stage5`, and `benchmark`.
* **105-Sample Synthetic Evaluation (`npm.cmd run eval`):** `99.0%` accuracy, `100.0%` precision, `98.8%` recall, `99.4%` F1, `0.0%` false-positive rate.

### 4. Start the Application
```powershell
npm.cmd run build
npm.cmd run start
```
Open **http://localhost:3000** (or **http://127.0.0.1:3000**).

#### Built-In Local Demo Accounts (`/login`)
* **Student:** `student@cybercamp.local` / `CyberCamp@2026`
* **Admin:** `admin@cybercamp.local` / `Admin@2026`

---

## Connecting Cloud Supabase & External APIs (Optional)

1. Create a project on [Supabase](https://supabase.com) and run the SQL migrations in order in the Supabase SQL Editor:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_stage3_community_learning_admin.sql`
   3. `supabase/migrations/003_stage4_email_qr_inputs.sql`
   4. `supabase/seed.sql`
2. Add your keys in `.env.local`:
   * `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   * `SUPABASE_SERVICE_ROLE_KEY` (server-only)
   * Optional: `OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_SAFE_BROWSING_API_KEY`, `VIRUSTOTAL_API_KEY`

---

## Loading the Browser Extension (`extension/`)

1. Start CyberCamp locally (`http://localhost:3000`).
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select `extension/`.
4. Right-click any link or selected text on a page to analyze it with CyberCamp.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Add all variables from `.env.local` in **Vercel -> Settings -> Environment Variables**.
4. Add your deployed Vercel URL to **Supabase Auth -> URL Configuration -> Redirect URLs**.
