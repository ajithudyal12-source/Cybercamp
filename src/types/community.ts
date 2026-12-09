export type ReportCategory =
  | "phishing"
  | "digital_arrest"
  | "malicious_url"
  | "suspicious_app"
  | "upi_fraud";

export type ReportChannel =
  | "sms"
  | "whatsapp"
  | "call"
  | "email"
  | "website"
  | "apk";

export type ReportStatus = "pending" | "approved" | "rejected";

export interface ScamReportRecord {
  id: string;
  category: ReportCategory;
  channel: ReportChannel;
  indicator: string;
  description: string;
  status: ReportStatus;
  moderator_notes?: string;
  created_at: string;
}

export interface QuizQuestionClient {
  id: string;
  category: string;
  question: string;
  options: string[];
}

export interface QuizSubmissionResult {
  score_percent: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
  certificate_code: string | null;
  participant_name: string;
  achievements_unlocked: string[];
  review: Array<{
    id: string;
    question: string;
    selected_index: number;
    correct_index: number;
    is_correct: boolean;
    explanation: string;
  }>;
  issued_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_label: string;
  action: string;
  target_id?: string;
  created_at: string;
}

export interface RuleToggleState {
  rule_code: string;
  name: string;
  category: "phishing" | "digital_arrest";
  severity: string;
  points: number;
  active: boolean;
}
