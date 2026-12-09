# CyberCamp — College Presentation (PPT) Outline & Live Demo Script

## Recommended 12-Slide PPT Structure

1. **Title Slide:** CyberCamp — *Think Before You Click. Detect Before You Trust.* (Team & Guide details)
2. **Problem Statement:** Rise of Phishing SMS, Digital Arrest scams (I4C March 2025 advisory), UPI QR fraud, and malicious WhatsApp APKs.
3. **Existing System Limitations:** Single-purpose URL checkers miss Digital Arrest coercion, lack regional language support, fail on screenshots/QRs, and give black-box scores.
4. **Proposed System (CyberCamp):** Modular multi-modal awareness & scam detection platform with deterministic explainable scoring.
5. **System Architecture:** Next.js App Router + Hybrid Engine + Local/Supabase Fallback + Optional Threat Intel & AI Explainer.
6. **Hybrid Risk Scoring Algorithm:** 5 capped evidence buckets (`0–100`), co-occurrence boosts, and protective-context false-positive dampening.
7. **Specialized Detection Engines:**
   * Digital Arrest Engine (agency impersonation, video custody, parcel pretext, secrecy, verification transfer)
   * Email Phishing & Hidden Prompt Injection Detector
   * QR/UPI Outgoing-Debit Trap Inspector (`jsQR`)
   * App Permission & Browser APK `AndroidManifest.xml` Parser (`JSZip` + AXML)
8. **Security & Privacy Design:** SSRF-safe URL parsing (never fetches user links), salted `scrypt` + HMAC sessions, RLS in PostgreSQL, privacy-by-default opt-in history with PII redaction.
9. **Database Schema:** 15 Supabase PostgreSQL tables with UUIDs and Row Level Security.
10. **Testing & Evaluation Metrics:** 31/31 passing tests and 105-sample benchmark (`99.0%` accuracy, `100.0%` precision, `98.8%` recall, `0.0%` FPR).
11. **Live Platform Highlights:** 3D UI, EN/HI/KN support, Family Safe Mode, Voice Read-Aloud, Scam Simulator, Certification Quiz, Chrome Extension.
12. **Conclusion & Future Scope:** Cloud deployment on Vercel + Supabase, automated browser extension rollout, and expanded regional languages.

---

## 5-Minute Live Faculty Demo Walkthrough (Zero Typing Needed)

Ensure the server is running (`http://127.0.0.1:3000`) and follow this exact sequence:

1. **Home Command Center (`/`):**
   * Point out the interactive 3D Defense Core, telemetry cards (`99.0%` accuracy), and **Presentation Demo Kit**.
   * Click **Digital Arrest CBI** -> click **Analyze Threat Risk** -> show `Critical Risk`, 5-bucket breakdown, I4C `1930` alert, and click **Explain Simply** + **Read Result Aloud**.
   * Click **Safe Advisory (No FP)** -> click **Analyze Threat Risk** -> show how the protective-context guard keeps educational messages **Low Risk** (`0%` false positive).
2. **Email & Prompt Injection Tab (`/`):**
   * Switch to **Email & Prompt Injection** -> click **Prompt Injection Email** -> click **Analyze Threat Risk** -> show hidden `display:none` prompt injection & Reply-To spoofing detection (`100/100`).
3. **QR & UPI Trap Scanner (`/qr-scanner`):**
   * Click **Fake UPI Refund QR Trap** -> click **Analyze QR Payload** -> highlight the warning that `upi://pay` sends money **OUT**, never credits a refund.
4. **App & APK Manifest Checker (`/app-checker`):**
   * Click **WhatsApp e-Challan APK (High Risk)** -> click **Analyze App Risk** -> show dangerous permission combination (`BIND_ACCESSIBILITY_SERVICE` + `READ_SMS` + `SYSTEM_ALERT_WINDOW`) and explain local APK manifest auto-extraction.
5. **Quiz Certificate & Admin Console (`/quizzes`, `/community`, `/admin`):**
   * Show the 8-question certification quiz -> certificate preview, and demonstrate approving a community report + toggling a detection rule live in `/admin`.
