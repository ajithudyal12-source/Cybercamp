const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF\u00AD]/g;

const URL_EXTRACT_REGEX =
  /\b((?:https?:\/\/|www\.)[^\s<>"'`()[\]{}]+|(?:[a-z0-9-]+\.)+(?:com|in|org|net|co\.in|gov\.in|xyz|top|tk|ml|ga|cf|gq|click|info|biz|icu|vip|online|site|link|live|club|shop|ly|gd)(?:\/[^\s<>"'`()[\]{}]*)?)/gi;

const PROTECTIVE_PATTERNS: Array<{ code: string; pattern: RegExp; label: string }> = [
  {
    code: "PROT_NEVER_SHARE",
    pattern:
      /\b(never|do\s+not|don't|dont|avoid|refuse\s+to)\s+(ever\s+)?(share|send|disclose|give|enter|transfer)\s+(your\s+)?(otp|upi\s+pin|atm\s+pin|mpin|pin|cvv|password|money|bank\s+details|credentials)\b/i,
    label: "Protective security advice against sharing credentials or money",
  },
  {
    code: "PROT_NO_DIGITAL_ARREST",
    pattern:
      /\b(no\s+(legal\s+)?concept\s+of\s+digital\s+arrest|digital\s+arrest\s+(is\s+a\s+)?(scam|fraud|fake|illegal)|beware\s+of\s+digital\s+arrest)\b/i,
    label: "Educational warning explaining digital arrest scams",
  },
  {
    code: "PROT_AWARENESS_FRAMING",
    pattern:
      /\b(awareness\s+(alert|campaign|advisory|post)|cyber\s*safety\s+tip|for\s+educational\s+purposes|how\s+to\s+(identify|spot|recognize|report)\s+(a\s+)?(scam|phishing|fraud)|report\s+(such\s+)?(calls|messages)\s+to\s+1930|official\s+advisory)\b/i,
    label: "Cybersecurity awareness or official reporting guidance framing",
  },
  {
    code: "PROT_SELF_REFUSAL",
    pattern:
      /\b(i\s+will\s+not|i\s+won't|i\s+refuse\s+to)\s+(share|send|give|pay|transfer)\b/i,
    label: "User statement refusing a scam demand",
  },
];

export interface NormalizedTextResult {
  raw: string;
  normalized: string;
  compactTokens: string;
  extractedUrls: string[];
  protectiveSignals: Array<{ code: string; label: string; match: string }>;
}

/**
 * Normalizes suspicious text by stripping zero-width obfuscation, collapsing
 * whitespace, recovering spaced-out keywords (e.g., "O T P", "K.Y.C"), and
 * detecting protective/educational framing to reduce false positives.
 */
export function normalizeText(input: string): NormalizedTextResult {
  const cleaned = input
    .replace(ZERO_WIDTH_REGEX, "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim();

  // Recover spaced or dotted obfuscation like "O.T.P", "O T P", "K.Y.C"
  const compactTokens = cleaned
    .replace(/\b([a-zA-Z])(?:[.\-_\s]+)([a-zA-Z])(?:[.\-_\s]+)([a-zA-Z])\b/g, "$1$2$3")
    .replace(/\b0tp\b/gi, "otp")
    .replace(/\bkyc\b/gi, "kyc");

  const rawUrls = cleaned.match(URL_EXTRACT_REGEX) ?? [];
  const extractedUrls = Array.from(
    new Set(
      rawUrls.map((candidate) => candidate.replace(/[.,;!?)]+$/, ""))
    )
  );

  const protectiveSignals: Array<{ code: string; label: string; match: string }> = [];
  for (const item of PROTECTIVE_PATTERNS) {
    const match = cleaned.match(item.pattern);
    if (match) {
      protectiveSignals.push({
        code: item.code,
        label: item.label,
        match: match[0],
      });
    }
  }

  return {
    raw: input,
    normalized: cleaned,
    compactTokens,
    extractedUrls,
    protectiveSignals,
  };
}

export function createRedactedPreview(input: string, maxLength = 120): string {
  const redacted = input
    .replace(/\b\d{10,16}\b/g, "[REDACTED_NUMBER]")
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "[REDACTED_PAN]")
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "[REDACTED_ID]")
    .replace(/\b\d{4,6}\b(?=\s*(?:is\s+your\s+otp|otp))/gi, "[REDACTED_OTP]")
    .replace(/\s+/g, " ")
    .trim();

  if (redacted.length <= maxLength) {
    return redacted;
  }
  return `${redacted.slice(0, maxLength - 3)}...`;
}
