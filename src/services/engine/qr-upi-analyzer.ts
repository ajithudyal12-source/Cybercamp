import { randomUUID } from "crypto";
import type {
  Finding,
  QrUpiSummary,
  ScanResult,
  ScoreBreakdown,
} from "@/types/scan";
import { classifyRiskLevel } from "@/services/engine/risk-engine";
import {
  analyzeSuspiciousText,
  analyzeSuspiciousUrl,
} from "@/services/engine/text-analyzer";
import { getStorageMode } from "@/lib/env";

const DECEPTIVE_UPI_NOTE_REGEX =
  /\b(refund|cashback|prize|lottery|reward|kyc|verification|clearance|rbi|cbi|receive|claim|bonus)\b/i;

const SUSPICIOUS_VPA_BRAND_REGEX =
  /\b(sbi|hdfc|icici|axis|rbi|cbi|police|paytm|phonepe|refund|kyc|prize)\b/i;

/**
 * Inspects a decoded QR code payload:
 * - Detects `upi://pay` outgoing debit traps (often disguised as "refund/prize" QRs)
 * - Delegates HTTP/domain URLs to the SSRF-safe URL analyzer
 * - Delegates free text payloads to the scam text analyzer
 */
export async function analyzeQrPayload(
  rawPayload: string,
  options?: { skipExternalIntel?: boolean }
): Promise<ScanResult> {
  const payload = rawPayload.trim();

  if (/^upi:\/\/pay/i.test(payload)) {
    return analyzeUpiIntentQr(payload);
  }

  if (
    /^https?:\/\//i.test(payload) ||
    (!payload.includes(" ") &&
      /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(payload))
  ) {
    const urlRes = await analyzeSuspiciousUrl(payload, options);
    const qrSummary: QrUpiSummary = {
      payload_type: "url",
      raw_preview: payload.slice(0, 140),
      is_outgoing_debit: false,
    };
    return {
      ...urlRes,
      input_type: "qr",
      qr_summary: qrSummary,
    };
  }

  const textRes = await analyzeSuspiciousText(payload, options);
  const qrSummary: QrUpiSummary = {
    payload_type: "text",
    raw_preview: payload.slice(0, 140),
    is_outgoing_debit: false,
  };
  return {
    ...textRes,
    input_type: "qr",
    qr_summary: qrSummary,
  };
}

function analyzeUpiIntentQr(payload: string): ScanResult {
  let params: URLSearchParams;
  try {
    const queryIdx = payload.indexOf("?");
    params = new URLSearchParams(queryIdx >= 0 ? payload.slice(queryIdx + 1) : "");
  } catch {
    params = new URLSearchParams();
  }

  const payeeVpa = params.get("pa")?.trim() || "Unknown VPA";
  const payeeName = params.get("pn")?.trim() || "Unknown Payee";
  const amount = params.get("am")?.trim() || "";
  const note = params.get("tn")?.trim() || "";
  const merchantCode = params.get("mc")?.trim() || "";

  const findings: Finding[] = [
    {
      id: "QR_UPI_OUTGOING_DEBIT",
      rule_code: "QR_UPI_OUTGOING_DEBIT",
      name: "Outgoing UPI Payment Request (Debit Warning)",
      category: "upi_fraud",
      bucket: "phishing_patterns",
      severity: "low",
      points: 12,
      evidence: `pa=${payeeVpa}${amount ? `, am=INR ${amount}` : ""}`,
      description:
        "This QR code initiates an outgoing UPI PAYMENT from your bank account. Scanning a UPI QR and entering your PIN NEVER credits a refund or prize.",
      source: "heuristic_rule",
    },
  ];

  let keywordPoints = 0;
  let patternPoints = 12;
  let financialPoints = 8;

  if (note && DECEPTIVE_UPI_NOTE_REGEX.test(note)) {
    keywordPoints += 16;
    financialPoints += 7;
    findings.push({
      id: "QR_UPI_REFUND_LURE_NOTE",
      rule_code: "QR_UPI_REFUND_LURE_NOTE",
      name: "Deceptive 'Refund / Prize / Verification' Payment Note",
      category: "upi_fraud",
      bucket: "suspicious_keywords",
      severity: "critical",
      points: 16,
      evidence: `tn=${note}`,
      description:
        "The QR payment note uses refund, prize, or verification wording on an outgoing debit request—the exact signature of UPI QR fraud.",
      source: "heuristic_rule",
    });
  }

  const vpaUser = payeeVpa.split("@")[0] ?? "";
  if (
    SUSPICIOUS_VPA_BRAND_REGEX.test(vpaUser) ||
    SUSPICIOUS_VPA_BRAND_REGEX.test(payeeName)
  ) {
    patternPoints += 12;
    findings.push({
      id: "QR_UPI_IMPERSONATION_HANDLE",
      rule_code: "QR_UPI_IMPERSONATION_HANDLE",
      name: "Suspicious Bank / Agency / Refund Payee Handle",
      category: "upi_fraud",
      bucket: "phishing_patterns",
      severity: "high",
      points: 12,
      evidence: `${payeeName} (${payeeVpa})`,
      description:
        "Payee handle or display name references a bank, government agency, or refund desk—verify before paying.",
      source: "heuristic_rule",
    });
  }

  if (amount && Number(amount) >= 1000 && !merchantCode) {
    financialPoints += 5;
    findings.push({
      id: "QR_UPI_HIGH_UNVERIFIED_AMOUNT",
      rule_code: "QR_UPI_HIGH_UNVERIFIED_AMOUNT",
      name: "Preset High-Value Debit Without Merchant Code",
      category: "upi_fraud",
      bucket: "financial_or_identity",
      severity: "high",
      points: 10,
      evidence: `INR ${amount} (no merchant code)`,
      description:
        "Pre-fills a large debit amount to an unverified personal handle instead of a registered merchant.",
      source: "heuristic_rule",
    });
  }

  const score_breakdown: ScoreBreakdown = {
    suspicious_keywords: Math.min(20, keywordPoints),
    phishing_patterns: Math.min(20, patternPoints),
    deceptive_url: 0,
    financial_or_identity: Math.min(15, financialPoints),
    threat_intelligence: 0,
  };

  let rawScore =
    score_breakdown.suspicious_keywords +
    score_breakdown.phishing_patterns +
    score_breakdown.financial_or_identity;

  if (findings.length >= 3) {
    rawScore += 28;
  } else if (findings.length === 2) {
    rawScore += 18;
  }

  const risk_score = Math.min(100, rawScore);
  const risk_level = classifyRiskLevel(risk_score);

  return {
    id: randomUUID(),
    input_type: "qr",
    risk_score,
    risk_level,
    threat_category: risk_score >= 35 ? "upi_fraud" : "safe",
    confidence: findings.length >= 2 ? "high" : "medium",
    detection_method: "hybrid-deterministic",
    score_breakdown,
    findings,
    extracted_urls: [],
    qr_summary: {
      payload_type: "upi_payment",
      raw_preview: payload.slice(0, 140),
      payee_vpa: payeeVpa,
      payee_name: payeeName,
      amount_inr: amount || undefined,
      transaction_note: note || undefined,
      is_outgoing_debit: true,
    },
    threat_intel: {
      checked: false,
      provider: "none",
      verdict: "unknown",
      detail: "UPI QR decoded locally and evaluated using UPI intent rules.",
      checkedAt: new Date().toISOString(),
    },
    why_flagged: `Decoded a UPI payment intent to '${payeeName}' (${payeeVpa})${amount ? ` for ₹${amount}` : ""}. Remember: scanning a QR and entering your UPI PIN ALWAYS sends money OUT of your account.`,
    recommendations: [
      "If someone told you to scan this QR code to RECEIVE a refund, prize, or OLX/marketplace payment, STOP immediately—it is a scam.",
      "You NEVER need to scan a QR code or enter your UPI PIN to receive money.",
      "Only enter your UPI PIN when you intend to PAY the displayed payee and amount.",
      "If you already paid under deception, dial 1930 immediately and report on cybercrime.gov.in.",
    ],
    protective_context_detected: false,
    saved: false,
    storage_mode: getStorageMode(),
    created_at: new Date().toISOString(),
  };
}
