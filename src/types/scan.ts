export type RiskLevel = "low" | "moderate" | "high" | "critical";

export type ThreatCategory =
  | "phishing"
  | "digital_arrest"
  | "malicious_url"
  | "suspicious_app"
  | "upi_fraud"
  | "prompt_injection"
  | "mixed"
  | "safe";

export type InputType = "text" | "url" | "app" | "qr" | "email";

export type Severity = "low" | "medium" | "high" | "critical";

export type ConfidenceLevel = "low" | "medium" | "high";

export type ScoreBucket =
  | "suspicious_keywords"
  | "phishing_patterns"
  | "deceptive_url"
  | "financial_or_identity"
  | "threat_intelligence";

export interface ScoreBreakdown {
  suspicious_keywords: number; // 0 - 20
  phishing_patterns: number; // 0 - 20
  deceptive_url: number; // 0 - 25
  financial_or_identity: number; // 0 - 15
  threat_intelligence: number; // 0 - 20
}

export interface Finding {
  id: string;
  rule_code: string;
  name: string;
  category: ThreatCategory | "protective_context";
  bucket: ScoreBucket;
  severity: Severity;
  points: number;
  evidence: string;
  description: string;
  source: "heuristic_rule" | "url_structure" | "threat_intel";
}

export interface UrlSignalSummary {
  url: string;
  normalizedUrl: string;
  hostname: string;
  domain: string | null;
  subdomain: string | null;
  isHttps: boolean;
  isIpAddress: boolean;
  isShortener: boolean;
  isPunycode: boolean;
  hasAtSymbol: boolean;
  impersonatedBrand: string | null;
  suspiciousTld: string | null;
  riskScore: number;
  findings: Finding[];
}

export interface ThreatIntelCheck {
  checked: boolean;
  provider: "local-cache" | "google-safe-browsing" | "virustotal" | "none";
  verdict: "malicious" | "suspicious" | "clean" | "unknown";
  detail: string;
  checkedAt: string;
}

export type AppInstallSource =
  | "google_play"
  | "apple_app_store"
  | "official_website"
  | "whatsapp_telegram"
  | "third_party_store"
  | "unknown_apk";

export interface AppAnalysisSummary {
  app_name: string;
  package_name: string;
  developer_name: string;
  install_source: AppInstallSource;
  requested_permissions: string[];
  high_risk_permissions: string[];
  apk_sha256?: string;
  apk_file_name?: string;
  apk_file_size_bytes?: number;
}

export interface QrUpiSummary {
  payload_type: "upi_payment" | "url" | "text";
  raw_preview: string;
  payee_vpa?: string;
  payee_name?: string;
  amount_inr?: string;
  transaction_note?: string;
  is_outgoing_debit: boolean;
}

export interface EmailAnalysisSummary {
  sender_email: string;
  reply_to?: string;
  subject: string;
  spoofing_detected: boolean;
  hidden_html_detected: boolean;
  prompt_injection_detected: boolean;
  extracted_links_count: number;
}

export interface ScanResult {
  id: string;
  input_type: InputType;
  risk_score: number;
  risk_level: RiskLevel;
  threat_category: ThreatCategory;
  confidence: ConfidenceLevel;
  detection_method: "hybrid-deterministic" | "deterministic-plus-intel";
  score_breakdown: ScoreBreakdown;
  findings: Finding[];
  extracted_urls: UrlSignalSummary[];
  app_summary?: AppAnalysisSummary;
  qr_summary?: QrUpiSummary;
  email_summary?: EmailAnalysisSummary;
  threat_intel: ThreatIntelCheck;
  why_flagged: string;
  recommendations: string[];
  protective_context_detected: boolean;
  saved: boolean;
  storage_mode: "supabase" | "local-fallback";
  created_at: string;
}

export interface StoredScanRecord {
  id: string;
  input_type: InputType;
  redacted_preview: string;
  risk_score: number;
  risk_level: RiskLevel;
  threat_category: ThreatCategory;
  confidence: ConfidenceLevel;
  findings_count: number;
  score_breakdown: ScoreBreakdown;
  findings: Finding[];
  why_flagged: string;
  recommendations: string[];
  storage_mode: "supabase" | "local-fallback";
  created_at: string;
}
