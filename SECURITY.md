# Security Policy

CyberCamp is a cybersecurity awareness and scam detection platform built with defense-in-depth principles.

## Built-In Architectural Safeguards

1. **SSRF-Safe URL Inspection:** Submitted URLs are parsed locally with `tldts` and Node's `URL` parser (`src/services/engine/url-analyzer.ts`). CyberCamp never fetches, crawls, or renders user-submitted external web pages from the backend.
2. **Zero Server-Side APK Execution:** APK manifests and SHA-256 checksums are inspected in the user's browser (`jszip`, `src/lib/apk/axml-parser.ts`, `crypto.subtle`). Uploaded APKs are never installed or executed on the server.
3. **Privacy-First Scan Storage:** Scan history persistence is opt-in (`save_history: false` by default). When saved, payloads are stored using SHA-256 hashes and PII-redacted previews (`src/lib/storage/scan-store.ts`).
4. **Input Validation & Abuse Controls:** Every API route validates payloads via Zod schemas (`src/lib/validation/`) and applies sliding-window IP rate limiting (`src/lib/security/rate-limit.ts`).
5. **Database & Auth Isolation:** Supabase tables enforce PostgreSQL Row Level Security (RLS), and local fallback sessions use salted `scrypt` password hashes with HMAC-SHA256 signed cookies (`src/lib/auth/`).
6. **Secret Hygiene:** API keys (`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_SAFE_BROWSING_API_KEY`, `VIRUSTOTAL_API_KEY`) are read strictly on the server via `src/lib/env.ts` and are never exposed to client bundles.

## Reporting a Vulnerability

If you discover a security issue in CyberCamp:

1. **Do not** open a public issue with exploit details.
2. Share a minimal proof-of-concept and affected file paths privately with the maintainer via GitHub Security Advisories or email (`ajithudyal12@gmail.com`).
3. Include steps to reproduce and the potential impact.
