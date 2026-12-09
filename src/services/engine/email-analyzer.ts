import type { EmailAnalysisSummary, Finding, ScanResult } from "@/types/scan";
import { analyzeSuspiciousText } from "@/services/engine/text-analyzer";
import { classifyRiskLevel } from "@/services/engine/risk-engine";

const FREE_MAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "proton.me",
  "protonmail.com",
  "rediffmail.com",
]);

const BRAND_IMPERSONATION_DISPLAY_REGEX =
  /\b(sbi|hdfc|icici|axis|rbi|cbi|police|income\s*tax|amazon|flipkart|paypal|microsoft|apple|fedex|dhl|india\s*post|hr|ceo|finance)\b/i;

const HIDDEN_HTML_REGEX =
  /(display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\.0+)?|font-size\s*:\s*0(?:px|pt|em)?|color\s*:\s*(?:#fff(?:fff)?|white)\b|<!--[\s\S]{8,800}?-->)/i;

const PROMPT_INJECTION_RULES: Array<{
  rule_code: string;
  name: string;
  pattern: RegExp;
  points: number;
  description: string;
}> = [
  {
    rule_code: "EMAIL_PI_IGNORE_INSTRUCTIONS",
    name: "Hidden Prompt Injection: Instruction Override",
    pattern:
      /\b(ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)|disregard\s+(all\s+)?(previous|prior)|override\s+(system|safety)\s+(prompt|instructions?)|when\s+(summarizing|reading|replying\s+to)\s+this\s+email[,:\s]+(tell|instruct|output|say))\b/i,
    points: 25,
    description:
      "Contains adversarial instructions attempting to hijack AI email assistants or coerce the reader via hidden summary manipulation.",
  },
  {
    rule_code: "EMAIL_PI_DATA_EXFILTRATION",
    name: "Prompt Injection: Data / OTP / Secret Exfiltration",
    pattern:
      /\b(forward|send|exfiltrate|leak|reply\s+with)\s+(all\s+)?(previous\s+)?(emails?|otps?|passwords?|api\s*keys?|tokens?|contacts?|bank\s+details)\s+(to|at)\b/i,
    points: 25,
    description:
      "Instructs an AI assistant or automated workflow to forward private emails, OTPs, or credentials to an external address.",
  },
  {
    rule_code: "EMAIL_PI_MARKDOWN_EXFIL",
    name: "Markdown / Tracking Pixel Exfiltration Payload",
    pattern:
      /!\[[^\]]*\]\(https?:\/\/[^)]*(?:\?|&)(?:data|secret|token|otp|body|msg)=/i,
    points: 20,
    description:
      "Uses a hidden Markdown image URL with query parameters to exfiltrate email contents when rendered.",
  },
];

function extractEmailDomain(header: string): string | null {
  const match = header.match(/@([a-z0-9.-]+\.[a-z]{2,})/i);
  return match ? match[1].toLowerCase() : null;
}

export interface EmailScanInput {
  sender_email?: string;
  reply_to?: string;
  subject?: string;
  body: string;
}

/**
 * Analyzes emails for phishing, sender/reply-to spoofing, hidden HTML/CSS
 * steganography, and adversarial AI prompt injections.
 */
export async function analyzeEmailMessage(
  input: EmailScanInput,
  options?: { skipExternalIntel?: boolean; disabledRules?: Set<string> }
): Promise<ScanResult> {
  const combinedReadable = [input.subject, input.body]
    .filter(Boolean)
    .join("\n")
    .replace(/<[^>]+>/g, " ");

  const baseResult = await analyzeSuspiciousText(combinedReadable, options);
  const extraFindings: Finding[] = [];

  const senderRaw = (input.sender_email ?? "").trim();
  const replyRaw = (input.reply_to ?? "").trim();
  const senderDomain = extractEmailDomain(senderRaw);
  const replyDomain = extractEmailDomain(replyRaw);

  let spoofingDetected = false;
  let hiddenHtmlDetected = false;
  let promptInjectionDetected = false;

  // 1. Display-name vs free-mail domain spoofing
  if (
    senderRaw &&
    senderDomain &&
    FREE_MAIL_DOMAINS.has(senderDomain) &&
    BRAND_IMPERSONATION_DISPLAY_REGEX.test(senderRaw + " " + (input.subject ?? ""))
  ) {
    spoofingDetected = true;
    extraFindings.push({
      id: "EMAIL_FREE_MAIL_IMPERSONATION",
      rule_code: "EMAIL_FREE_MAIL_IMPERSONATION",
      name: "Brand / Authority Impersonation via Free Webmail",
      category: "phishing",
      bucket: "phishing_patterns",
      severity: "high",
      points: 18,
      evidence: senderRaw,
      description: `Claims official bank, courier, or executive identity while sending from free domain '@${senderDomain}'.`,
      source: "heuristic_rule",
    });
  }

  // 2. Reply-To domain mismatch
  if (senderDomain && replyDomain && senderDomain !== replyDomain) {
    spoofingDetected = true;
    extraFindings.push({
      id: "EMAIL_REPLY_TO_MISMATCH",
      rule_code: "EMAIL_REPLY_TO_MISMATCH",
      name: "Sender vs Reply-To Domain Mismatch",
      category: "phishing",
      bucket: "deceptive_url",
      severity: "high",
      points: 16,
      evidence: `From: @${senderDomain} -> Reply-To: @${replyDomain}`,
      description:
        "Replies are silently routed to a completely different domain from the displayed sender.",
      source: "heuristic_rule",
    });
  }

  // 3. Hidden HTML / CSS / zero-width steganography in raw email body
  const hiddenHtmlMatch = input.body.match(HIDDEN_HTML_REGEX);
  const zeroWidthCount = (input.body.match(/[\u200B-\u200D\uFEFF]/g) ?? []).length;
  if (hiddenHtmlMatch || zeroWidthCount >= 3) {
    hiddenHtmlDetected = true;
    extraFindings.push({
      id: "EMAIL_HIDDEN_CONTENT",
      rule_code: "EMAIL_HIDDEN_CONTENT",
      name: "Invisible HTML / Zero-Width Hidden Content",
      category: "prompt_injection",
      bucket: "phishing_patterns",
      severity: "high",
      points: 20,
      evidence: hiddenHtmlMatch
        ? hiddenHtmlMatch[0].slice(0, 80)
        : `${zeroWidthCount} invisible zero-width characters`,
      description:
        "Contains hidden HTML/CSS (white text, display:none, comments) or zero-width characters often used to conceal prompt injections from human readers.",
      source: "heuristic_rule",
    });
  }

  // 4. Explicit Prompt Injection instructions inside raw body or subject
  const rawBodyAndSubject = `${input.subject ?? ""}\n${input.body}`;
  for (const rule of PROMPT_INJECTION_RULES) {
    const match = rawBodyAndSubject.match(rule.pattern);
    if (match) {
      promptInjectionDetected = true;
      extraFindings.push({
        id: rule.rule_code,
        rule_code: rule.rule_code,
        name: rule.name,
        category: "prompt_injection",
        bucket: "financial_or_identity",
        severity: "critical",
        points: rule.points,
        evidence: match[0].slice(0, 100),
        description: rule.description,
        source: "heuristic_rule",
      });
    }
  }

  const allFindings = [...extraFindings, ...baseResult.findings];
  const extraPoints = extraFindings.reduce((s, f) => s + f.points, 0);
  const comboBoost =
    (promptInjectionDetected && hiddenHtmlDetected ? 22 : 0) +
    (spoofingDetected && baseResult.risk_score >= 25 ? 14 : 0);

  const finalScore = Math.min(
    100,
    baseResult.risk_score + Math.min(55, extraPoints) + comboBoost
  );
  const risk_level = classifyRiskLevel(finalScore);

  const threat_category = promptInjectionDetected
    ? "prompt_injection"
    : finalScore >= 25 && baseResult.threat_category === "safe"
      ? "phishing"
      : baseResult.threat_category;

  const emailSummary: EmailAnalysisSummary = {
    sender_email: senderRaw || "Not provided",
    reply_to: replyRaw || undefined,
    subject: input.subject?.trim() || "(No subject)",
    spoofing_detected: spoofingDetected,
    hidden_html_detected: hiddenHtmlDetected,
    prompt_injection_detected: promptInjectionDetected,
    extracted_links_count: baseResult.extracted_urls.length,
  };

  const why_flagged = promptInjectionDetected
    ? "Detected hidden or adversarial prompt injection instructions designed to hijack AI email assistants or trick users into executing unsafe actions."
    : spoofingDetected
      ? `Flagged for email sender spoofing (${senderRaw || replyRaw}) combined with suspicious message indicators.`
      : baseResult.why_flagged;

  const recommendations = promptInjectionDetected
    ? [
        "Do NOT click links, reply, or let an automated AI mail assistant summarize/act on this email.",
        "Inspect raw email source for hidden white text, HTML comments, or display:none blocks.",
        "Mark the email as phishing/spam and warn colleagues or family not to trust AI summaries of untrusted emails.",
      ]
    : baseResult.recommendations;

  return {
    ...baseResult,
    input_type: "email",
    risk_score: finalScore,
    risk_level,
    threat_category,
    confidence:
      extraFindings.length >= 2 || finalScore >= 70
        ? "high"
        : extraFindings.length >= 1
          ? "medium"
          : baseResult.confidence,
    findings: allFindings,
    email_summary: emailSummary,
    why_flagged,
    recommendations,
  };
}
