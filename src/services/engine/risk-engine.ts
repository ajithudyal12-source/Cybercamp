import type {
  ConfidenceLevel,
  Finding,
  InputType,
  RiskLevel,
  ScoreBreakdown,
  ThreatCategory,
  ThreatIntelCheck,
  UrlSignalSummary,
} from "@/types/scan";

const BUCKET_CAPS: ScoreBreakdown = {
  suspicious_keywords: 20,
  phishing_patterns: 20,
  deceptive_url: 25,
  financial_or_identity: 15,
  threat_intelligence: 20,
};

export interface RiskScoringInput {
  inputType: InputType;
  findings: Finding[];
  extractedUrls: UrlSignalSummary[];
  threatIntel: ThreatIntelCheck;
  protectiveSignalsCount: number;
  digitalArrestDimensionCount: number;
  phishingDimensionCount: number;
  semanticProbability?: number;
}

export interface ComputedRiskAssessment {
  risk_score: number;
  risk_level: RiskLevel;
  threat_category: ThreatCategory;
  confidence: ConfidenceLevel;
  score_breakdown: ScoreBreakdown;
  why_flagged: string;
  recommendations: string[];
}

export function classifyRiskLevel(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "moderate";
  return "low";
}

function determineThreatCategory(
  inputType: InputType,
  findings: Finding[],
  digitalArrestCount: number,
  phishingCount: number,
  score: number
): ThreatCategory {
  if (score < 25) return "safe";

  const daPoints = findings
    .filter((f) => f.category === "digital_arrest")
    .reduce((sum, f) => sum + f.points, 0);
  const phishPoints = findings
    .filter((f) => f.category === "phishing")
    .reduce((sum, f) => sum + f.points, 0);
  const urlPoints = findings
    .filter((f) => f.category === "malicious_url")
    .reduce((sum, f) => sum + f.points, 0);

  if (digitalArrestCount >= 2 || daPoints >= 28) {
    return "digital_arrest";
  }
  if (inputType === "url" && urlPoints >= phishPoints) {
    return "malicious_url";
  }
  if (daPoints > 0 && phishPoints > 0 && daPoints === phishPoints) {
    return "mixed";
  }
  if (phishingCount > 0 || phishPoints > 0) {
    return "phishing";
  }
  if (urlPoints > 0) {
    return "malicious_url";
  }
  return "phishing";
}

function buildRecommendations(
  category: ThreatCategory,
  riskLevel: RiskLevel,
  extractedUrls: UrlSignalSummary[]
): string[] {
  if (riskLevel === "low") {
    return [
      "No strong scam signatures detected, though a low score never guarantees 100% safety.",
      "Still verify unexpected requests for money, links, or personal details through an official app or website.",
    ];
  }

  if (category === "digital_arrest") {
    return [
      "Disconnect the call immediately. There is NO legal concept of 'Digital Arrest' in India (I4C Advisory).",
      "Do NOT transfer money to any 'RBI', 'escrow', or 'verification' account and do NOT stay on video-call surveillance.",
      "Do NOT share Aadhaar, PAN, OTPs, or bank details, and ignore demands to keep the call secret from family.",
      "Report the incident on cybercrime.gov.in or call India's National Cyber Crime Helpline at 1930.",
    ];
  }

  const actions = [
    "Do NOT click embedded links, scan QR codes, or download APK files from this message.",
    "Never share OTPs, ATM/UPI PINs, CVV numbers, or netbanking passwords with anyone.",
    "Verify directly using your bank's or service provider's official app or customer care number.",
  ];

  if (extractedUrls.some((u) => u.isShortener || u.impersonatedBrand)) {
    actions.push(
      "Avoid shortened or lookalike domains; manually type the official website address in your browser."
    );
  }

  if (riskLevel === "critical" || riskLevel === "high") {
    actions.push(
      "If you already clicked a link or shared financial details, freeze your card/UPI immediately and call 1930."
    );
  }

  return actions;
}

function buildExplanation(
  category: ThreatCategory,
  riskLevel: RiskLevel,
  findings: Finding[],
  protectiveSignalsCount: number
): string {
  if (findings.length === 0) {
    return "No known phishing, digital arrest, or deceptive URL indicators matched this input.";
  }

  const topNames = findings
    .slice(0, 3)
    .map((f) => f.name.toLowerCase())
    .join(", ");

  if (riskLevel === "low" && protectiveSignalsCount > 0) {
    return `Detected cybersecurity terms (${topNames}), but protective or educational framing significantly lowered the risk score.`;
  }

  if (category === "digital_arrest") {
    return `Flagged as a high-confidence Digital Arrest scam pattern due to ${topNames}. Real law enforcement never conducts arrests or demands verification transfers over video calls.`;
  }

  if (category === "malicious_url") {
    return `Flagged for deceptive URL characteristics including ${topNames}.`;
  }

  return `Flagged as ${riskLevel} risk (${category.replace("_", " ")}) based on ${topNames}.`;
}

export function computeRiskAssessment(
  input: RiskScoringInput
): ComputedRiskAssessment {
  const rawBuckets: ScoreBreakdown = {
    suspicious_keywords: 0,
    phishing_patterns: 0,
    deceptive_url: 0,
    financial_or_identity: 0,
    threat_intelligence: 0,
  };

  for (const finding of input.findings) {
    rawBuckets[finding.bucket] += finding.points;
  }

  // Threat intelligence verdict points
  if (input.threatIntel.verdict === "malicious") {
    rawBuckets.threat_intelligence += 20;
  } else if (input.threatIntel.verdict === "suspicious") {
    rawBuckets.threat_intelligence += 12;
  }

  const score_breakdown: ScoreBreakdown = {
    suspicious_keywords: Math.min(
      BUCKET_CAPS.suspicious_keywords,
      rawBuckets.suspicious_keywords
    ),
    phishing_patterns: Math.min(
      BUCKET_CAPS.phishing_patterns,
      rawBuckets.phishing_patterns
    ),
    deceptive_url: Math.min(BUCKET_CAPS.deceptive_url, rawBuckets.deceptive_url),
    financial_or_identity: Math.min(
      BUCKET_CAPS.financial_or_identity,
      rawBuckets.financial_or_identity
    ),
    threat_intelligence: Math.min(
      BUCKET_CAPS.threat_intelligence,
      rawBuckets.threat_intelligence
    ),
  };

  let totalScore =
    score_breakdown.suspicious_keywords +
    score_breakdown.phishing_patterns +
    score_breakdown.deceptive_url +
    score_breakdown.financial_or_identity +
    score_breakdown.threat_intelligence;

  // Co-occurrence sensitivity: multi-dimension Digital Arrest or Phishing combinations
  if (input.digitalArrestDimensionCount >= 4) {
    totalScore += 32;
  } else if (input.digitalArrestDimensionCount === 3) {
    totalScore += 28;
  } else if (input.digitalArrestDimensionCount === 2) {
    totalScore += 16;
  }

  if (input.phishingDimensionCount >= 3) {
    totalScore += 14;
  } else if (input.phishingDimensionCount === 2) {
    totalScore += 8;
  }

  // Semantic NLP boost for paraphrased / subtle scams when multiple concepts co-occur
  if (
    typeof input.semanticProbability === "number" &&
    input.semanticProbability >= 0.5 &&
    input.protectiveSignalsCount === 0
  ) {
    totalScore = Math.max(
      totalScore,
      Math.round(input.semanticProbability * 62)
    );
  }

  // Standalone URL scan scaling: URLs alone only have deceptive_url (25) + threat_intel (20),
  // so scale strong structural URL signals so clear brand-spoof + TLD/IP links reach High/Critical.
  if (input.inputType === "url" && score_breakdown.deceptive_url >= 18) {
    totalScore = Math.max(
      totalScore,
      Math.round(score_breakdown.deceptive_url * 2.5) +
        score_breakdown.threat_intelligence
    );
  }

  // Protective / educational framing dampener to prevent false positives
  if (input.protectiveSignalsCount > 0) {
    const dampeningFactor = input.protectiveSignalsCount >= 2 ? 0.22 : 0.35;
    totalScore = Math.round(totalScore * dampeningFactor);
  }

  const risk_score = Math.max(0, Math.min(100, totalScore));
  const risk_level = classifyRiskLevel(risk_score);
  const threat_category = determineThreatCategory(
    input.inputType,
    input.findings,
    input.digitalArrestDimensionCount,
    input.phishingDimensionCount,
    risk_score
  );

  let confidence: ConfidenceLevel = "low";
  if (
    input.threatIntel.verdict === "malicious" ||
    input.findings.length >= 3 ||
    input.digitalArrestDimensionCount >= 2
  ) {
    confidence = "high";
  } else if (input.findings.length >= 1) {
    confidence = "medium";
  }

  const sortedFindings = [...input.findings].sort((a, b) => b.points - a.points);

  return {
    risk_score,
    risk_level,
    threat_category,
    confidence,
    score_breakdown,
    why_flagged: buildExplanation(
      threat_category,
      risk_level,
      sortedFindings,
      input.protectiveSignalsCount
    ),
    recommendations: buildRecommendations(
      threat_category,
      risk_level,
      input.extractedUrls
    ),
  };
}
