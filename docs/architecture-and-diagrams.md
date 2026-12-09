# CyberCamp — System Architecture, Diagrams & Evaluation Report

Reference documentation for the CyberCamp college project report (Chapters 5, 6, 7, 8, and 10).

---

## 1. System Architecture Diagram

```mermaid
flowchart TD
    U["User Browser (Desktop / Mobile / Extension)"] --> UI["Next.js App Router UI (React 19 + Tailwind CSS)"]
    U -->|"Local Browser Only"| CLIENT["Client Parsers (jsQR, Tesseract OCR, JSZip AXML, Web Speech)"]
    CLIENT -->|"Extracted Text / Hash / Payload"| UI
    UI -->|"HTTPS JSON"| RL["Rate Limiter & Zod Validation"]
    RL --> API["Next.js Route Handlers (/api/analyze/*, /api/auth/*, /api/quiz/*, /api/admin/*)"]

    subgraph Engine["Hybrid Detection & Risk Scoring Layer"]
        API --> NORM["Normalizer & Protective Context Guard"]
        NORM --> TEXT["Phishing & Regional (EN/HI/KN) Rules"]
        NORM --> ARREST["Digital Arrest Specialized Rules"]
        NORM --> SEM["AI Semantic NLP Classifier"]
        API --> EMAIL["Email Spoofing & Prompt Injection Analyzer"]
        API --> URL["SSRF-Safe URL Analyzer (tldts + Levenshtein)"]
        API --> QR["QR & UPI Intent Analyzer"]
        API --> APP["App Permission & Hash Analyzer"]
        TEXT --> RISK["Deterministic Risk Engine (0-100)"]
        ARREST --> RISK
        SEM --> RISK
        EMAIL --> RISK
        URL --> RISK
        QR --> RISK
        APP --> RISK
    end

    subgraph Intel["External Intelligence & AI (Optional with Fallbacks)"]
        RISK --> TI["Threat Intel Cache (Safe Browsing / VirusTotal)"]
        RISK --> AI["AI Safety Explainer (OpenAI / Gemini / Deterministic)"]
    end

    subgraph Storage["Persistence Layer (Supabase + Local Fallback)"]
        API --> AUTH["Supabase Auth / Local HMAC-Scrypt Auth"]
        API --> DB["Supabase PostgreSQL (RLS) / Local JSON Store"]
    end
```

---

## 2. Data Flow Diagrams (DFD)

### Level 0 (Context Diagram)

```mermaid
flowchart LR
    USER["End User / Student"] -->|"Suspicious Text, URL, Email, QR, App Profile, Quiz"| CC["CyberCamp Platform"]
    CC -->|"0-100 Risk Score, Evidence, Safety Guidance, Certificate"| USER
    ADMIN["Moderator / Admin"] -->|"Approve Reports, Toggle Rules"| CC
    CC -->|"Analytics, Moderation Queue, Audit Logs"| ADMIN
    CC <-->|"URL / Hash Reputation Lookup"| EXT["Google Safe Browsing / VirusTotal / AI API"]
```

### Level 1 (Core Analysis Flow)

```mermaid
flowchart TD
    IN["1.0 Input Validation (Zod + Rate Limit)"] -->|"Text / Email / URL / QR / App"| NORM["2.0 Normalization & Local Parsing"]
    NORM -->|"Normalized Tokens & Extracted URLs"| RULES["3.0 Rule Engines (Phishing, Digital Arrest, Email PI, App, URL)"]
    NORM -->|"Normalized Text"| NLP["4.0 Semantic NLP & Protective Context Check"]
    RULES --> SCORE["5.0 Hybrid Risk Scorer (0-100 Across 5 Buckets)"]
    NLP --> SCORE
    SCORE -->|"URL or SHA-256 Only (No SSRF Fetch)"| TI["6.0 Threat Intelligence Check (24h Cache)"]
    TI --> SCORE
    SCORE -->|"Opt-In Save = true"| DB["7.0 Redacted Scan Store (Supabase / Local Fallback)"]
    SCORE --> REPORT["8.0 Scan Report & AI Plain-Language Explainer"]
```

---

## 3. Database Entity-Relationship (ER) Diagram

Matches `supabase/migrations/001_initial_schema.sql`, `002_stage3_community_learning_admin.sql`, and `003_stage4_email_qr_inputs.sql`:

```mermaid
erDiagram
    PROFILES ||--o{ SCANS : performs
    SCANS ||--|{ SCAN_FINDINGS : produces
    SCANS ||--o| APP_ANALYSIS : has_metadata
    PROFILES ||--o{ SCAM_REPORTS : submits
    PROFILES ||--o{ QUIZ_RESULTS : earns
    AWARENESS_COURSES ||--o{ QUIZZES : contains
    QUIZZES ||--|{ QUIZ_QUESTIONS : contains
    QUIZZES ||--o{ QUIZ_RESULTS : records
    PROFILES ||--o{ USER_ACHIEVEMENTS : unlocks
    ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : awarded_in
    PROFILES ||--o{ NOTIFICATIONS : receives
    PROFILES ||--o{ AUDIT_LOGS : logs

    PROFILES {
        uuid id PK
        text name
        text email
        text role
    }
    SCANS {
        uuid id PK
        uuid user_id FK
        text input_type
        text input_hash
        text redacted_preview
        int risk_score
        text risk_level
        text threat_category
    }
    SCAN_FINDINGS {
        uuid id PK
        uuid scan_id FK
        text rule_code
        text severity
        int points
        text evidence
    }
    DETECTION_RULES {
        uuid id PK
        text rule_code
        text category
        text bucket
        int points
        boolean active
    }
    SCAM_REPORTS {
        uuid id PK
        uuid user_id FK
        text category
        text channel
        text indicator
        text status
    }
    AUDIT_LOGS {
        uuid id PK
        uuid admin_id FK
        text actor_label
        text action
    }
```

---

## 4. Scan Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Browser as Next.js Client
    participant API as /api/analyze/text
    participant Engine as Deterministic + NLP Engine
    participant Intel as Threat Intel Cache
    participant Store as Scan Store (Supabase / Local)

    User->>Browser: Paste text or select preset & click Analyze
    Browser->>API: POST { content, save_history }
    API->>API: Rate-limit & Zod validate input
    API->>Engine: normalizeText() + evaluate rules + semantic NLP
    Engine->>Engine: Extract embedded URLs (no HTTP fetch)
    Engine->>Intel: checkUrlThreatIntel(url)
    Intel-->>Engine: Cached / API verdict
    Engine-->>API: Score (0-100), risk_level, findings, recommendations
    opt save_history == true
        API->>Store: Save redacted preview + SHA-256 hash + findings
    end
    API-->>Browser: JSON ScanResult
    Browser-->>User: Render 0-100 Gauge, Evidence & 1930 Guidance
```

---

## 5. Chapter 8 — Hybrid Risk Scoring Model

CyberCamp computes a transparent `0–100` score across five capped buckets (`src/services/engine/risk-engine.ts`):

| Evidence Bucket | Max Points | Examples |
| :--- | :---: | :--- |
| `suspicious_keywords` | `20` | Urgency deadlines, advance fees, semantic NLP intent signals |
| `phishing_patterns` | `20` | Account block threats, KYC pretexts, CBI/ED impersonation, video custody |
| `deceptive_url` | `25` | Raw IP host, `@` credential masking, punycode, Levenshtein brand spoofing |
| `financial_or_identity` | `15` | OTP/PIN/CVV requests, verification transfers, secrecy demands |
| `threat_intelligence` | `20` | Local indicator / Google Safe Browsing / VirusTotal match |

* **Risk Thresholds:** `0–24` Low · `25–49` Moderate · `50–74` High · `75–100` Critical.
* **Co-Occurrence Sensitivity:** Multi-dimension Digital Arrest (`>= 2`, `3`, `4+` cues) and multi-dimension Phishing signals receive deterministic combination boosts.
* **False-Positive Guard:** Protective/educational phrases (e.g., *"Never share your OTP"*, *"no legal concept of digital arrest"*) apply a `0.22–0.35` dampening factor so awareness posts stay Low Risk.

---

## 6. Chapter 10 — Testing & Evaluation Results

Verified via `npm.cmd test` and `npm.cmd run eval` across `tests/unit/*.test.ts` and `tests/eval/benchmark.test.ts`:

* **Unit & Integration Test Suites:** `31/31` passing (`14` suites, `0` failures).
* **105-Sample Labelled Synthetic Dataset (`tests/eval/dataset.ts`):**
  * **Composition:** `35` Phishing messages (including Hindi & Kannada), `20` Digital Arrest scams, `20` Suspicious URLs, `10` App Permission profiles, and `20` Benign / Educational negative controls.
  * **Confusion Matrix:** `TP = 79`, `FP = 0`, `TN = 25`, `FN = 1`
  * **Accuracy:** `99.0%`
  * **Precision:** `100.0%`
  * **Recall:** `98.8%`
  * **F1-Score:** `99.4%`
  * **False Positive Rate (FPR):** `0.0%`
  * **False Negative Rate (FNR):** `1.3%`
  * **Average Evaluation Latency:** `< 1.5 ms/sample`

*(Note: All dataset samples are synthetic academic test cases; live external network lookups are skipped in offline benchmark runs.)*
