import type { ScoreBucket, Severity } from "@/types/scan";

export interface DetectionRuleDefinition {
  rule_code: string;
  name: string;
  category: "phishing" | "digital_arrest";
  bucket: Exclude<ScoreBucket, "deceptive_url" | "threat_intelligence">;
  dimension: string;
  severity: Severity;
  points: number;
  patterns: RegExp[];
  description: string;
}

export const PHISHING_RULES: DetectionRuleDefinition[] = [
  {
    rule_code: "PHISH_URGENT_DEADLINE",
    name: "Urgent Deadline Pressure",
    category: "phishing",
    bucket: "suspicious_keywords",
    dimension: "urgency",
    severity: "medium",
    points: 10,
    patterns: [
      /\bwithin\s+\d+\s*(hours?|hrs?|minutes?|mins?)\b/i,
      /\b(act\s+now|immediately|right\s+now|asap|urgent(\s+(action|notice|attention|update))?|last\s+(warning|chance|reminder)|expires?\s+(today|soon|tonight)|final\s+notice|before\s+midnight)\b/i,
    ],
    description:
      "Uses artificial time pressure to force rushed action before the victim can verify.",
  },
  {
    rule_code: "PHISH_ACCOUNT_SUSPENSION",
    name: "Account Suspension or Block Threat",
    category: "phishing",
    bucket: "phishing_patterns",
    dimension: "account_threat",
    severity: "high",
    points: 15,
    patterns: [
      /\b(bank\s+account|account|card|debit\s+card|credit\s+card|upi|wallet|sim\s+card|mobile\s+number|electricity(\s+connection)?|power(\s+supply)?|subscription|netflix|prime)\s+(will\s+be\s+|has\s+been\s+|is\s+)?(blocked|suspended|frozen|deactivated|closed|disconnected|terminated|on\s+hold|failed)\b/i,
      /\b(avoid\s+(account\s+)?(suspension|blocking|deactivation|disconnection)|account\s+suspension\s+(warning|alert|notice)|payment\s+(failed|declined)\s+update)\b/i,
    ],
    description:
      "Threatens imminent loss of banking, SIM, subscription, or utility access to induce panic.",
  },
  {
    rule_code: "PHISH_KYC_IMPERSONATION",
    name: "Fake KYC / PAN / Compliance Update",
    category: "phishing",
    bucket: "phishing_patterns",
    dimension: "kyc_pretext",
    severity: "high",
    points: 14,
    patterns: [
      /\b(kyc|e-?kyc|re-?kyc|pan\s*(card)?|aadhaar)\s*(is\s*)?(incomplete|expired|pending|suspended|blocked|verification|update|required)\b/i,
      /\b(update|complete|verify)\s+(your\s+)?(kyc|pan|aadhaar)\b/i,
    ],
    description:
      "Matches high-frequency KYC/PAN/Aadhaar update phishing pretexts.",
  },
  {
    rule_code: "PHISH_OTP_CREDENTIAL_THEFT",
    name: "OTP, PIN, or Password Solicitation",
    category: "phishing",
    bucket: "financial_or_identity",
    dimension: "credential_request",
    severity: "critical",
    points: 15,
    patterns: [
      /\b(share|sharing|send|sending|provide|providing|enter|entering|submit|submitting|confirm|confirming|verify|verifying|tell|forward)\s+(us\s+)?(your\s+)?(debit\s+card\s+|credit\s+card\s+|bank\s+)?(otp|one\s+time\s+password|pin|atm\s+pin|upi\s+pin|mpin|cvv|password|netbanking)\b/i,
      /\b(otp|pin|cvv)\s+(verification|validation)\s+(required|link|now)\b/i,
    ],
    description:
      "Directly asks for OTP, PIN, CVV, or banking credentials—legitimate institutions never request these.",
  },
  {
    rule_code: "PHISH_PAYMENT_REFUND_LURE",
    name: "Fake Refund, Cashback, or Lottery Lure",
    category: "phishing",
    bucket: "phishing_patterns",
    dimension: "financial_lure",
    severity: "high",
    points: 15,
    patterns: [
      /\b(claim\s+(your\s+)?(tax\s+)?(refund|cashback|reward|prize|bonus)|congratulations[,!]?\s+you\s+(have\s+)?won|tax\s+refund\s+(approved|pending)|upi\s+refund)\b/i,
      /\b(enter\s+upi\s+pin\s+to\s+receive|accept\s+collect\s+request\s+to\s+(get|receive))\b/i,
    ],
    description:
      "Lures victims with fake refunds, prizes, or tricks them into entering a UPI PIN to 'receive' money.",
  },
  {
    rule_code: "PHISH_DELIVERY_CUSTOMS",
    name: "Fake Delivery or Customs Fee Notice",
    category: "phishing",
    bucket: "phishing_patterns",
    dimension: "delivery_lure",
    severity: "high",
    points: 15,
    patterns: [
      /\b(package|parcel|shipment|consignment|delivery)\s+(is\s+|couldn't\s+be\s+|could\s+not\s+be\s+|was\s+)?(on\s+hold|detained|failed|pending|returned|delivered|undelivered)\b.*\b(address|fee|pay|duty|customs|link|click|verify|confirm|rs\.?|rupees|₹)\b/i,
      /\b(india\s*post|fedex|dhl|bluedart|delhivery)\b.*\b(update\s+address|pay\s+(customs|redelivery)|confirm\s+delivery|track\s+via)\b/i,
    ],
    description:
      "Impersonates courier services to collect card details or small 'redelivery' fees on fake links.",
  },
  {
    rule_code: "PHISH_FAKE_JOB_TASK",
    name: "Suspicious Job / Part-Time Task Scam",
    category: "phishing",
    bucket: "phishing_patterns",
    dimension: "job_scam",
    severity: "high",
    points: 18,
    patterns: [
      /\b(earn|make)\s+(rs\.?|inr|₹)?\s*\d{3,6}\s*(daily|per\s+day|weekly)\b.*\b(work\s+from\s+home|part[- ]?time|like\s+videos|youtube|telegram|reviewing)\b/i,
      /\b(prepaid\s+task|hr\s+manager\s+on\s+whatsapp|telegram\s+task)\b/i,
    ],
    description:
      "Exhibits hallmarks of prepaid task/part-time job scams promising unrealistic daily payouts.",
  },
  {
    rule_code: "PHISH_ADVANCE_FEE_REQUEST",
    name: "Upfront Registration or Processing Fee Demand",
    category: "phishing",
    bucket: "financial_or_identity",
    dimension: "advance_fee",
    severity: "high",
    points: 15,
    patterns: [
      /\b(pay|deposit|send)\s+(a\s+)?(small\s+)?(registration|joining|processing|security|clearance)\s+fee\b/i,
      /\b(registration|joining|processing)\s+fee\b.*\b(whatsapp|telegram|upi|link|hr)\b/i,
    ],
    description:
      "Requests an upfront fee for a job, prize, or refund—a classic advance-fee fraud signal.",
  },
  {
    rule_code: "PHISH_CALL_OR_CLICK_CTA",
    name: "Suspicious Direct Action Prompt",
    category: "phishing",
    bucket: "suspicious_keywords",
    dimension: "cta_pressure",
    severity: "low",
    points: 6,
    patterns: [
      /\b(click\s+(the\s+)?(link|here|below)|verify\s+(here|now|via\s+link)|download\s+(the\s+)?apk|install\s+anydesk|teamviewer|quicksupport)\b/i,
    ],
    description:
      "Pushes the recipient to click an unverified link, sideload an APK, or install remote-access software.",
  },
  {
    rule_code: "PHISH_REGIONAL_HINDI_KANNADA",
    name: "Regional Language (Hindi / Kannada) Account / KYC Threat",
    category: "phishing",
    bucket: "phishing_patterns",
    dimension: "regional_phish",
    severity: "high",
    points: 16,
    patterns: [
      /(खाता\s*बंद|केवाईसी\s*(अपडेट|अधूरा)|तुरंत\s*वेरीफाई)/u,
      /(ಖಾತೆ\s*ಬಂದ್|ಕೆವೈಸಿ\s*(ಅಪ್‌ಡೇಟ್|ಬಾಕಿ)|ತಕ್ಷಣ\s*ಪರಿಶೀಲಿಸಿ)/u,
    ],
    description:
      "Detects high-risk account blocking or KYC update phishing phrases in Hindi and Kannada.",
  },
  {
    rule_code: "PHISH_REGIONAL_OTP_DEMAND",
    name: "Regional Language (Hindi / Kannada) OTP Solicitation",
    category: "phishing",
    bucket: "financial_or_identity",
    dimension: "regional_otp",
    severity: "critical",
    points: 15,
    patterns: [
      /(ओटीपी\s*(बताएं|भेजें|शेयर|दें)|पिन\s*(बताएं|भेजें))/u,
      /(ಒಟಿಪಿ\s*(ಕಳುಹಿಸಿ|ಹಂಚಿಕೊಳ್ಳಿ|ತಿಳಿಸಿ)|ಪಿನ್\s*(ಕಳುಹಿಸಿ|ತಿಳಿಸಿ))/u,
    ],
    description:
      "Detects direct requests for OTP or PIN in Hindi and Kannada.",
  },
];
