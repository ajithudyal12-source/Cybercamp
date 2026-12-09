import { randomUUID } from "crypto";
import type {
  Finding,
  ScanResult,
  ThreatIntelCheck,
  UrlSignalSummary,
} from "@/types/scan";
import { normalizeText } from "@/services/engine/normalizer";
import {
  PHISHING_RULES,
  type DetectionRuleDefinition,
} from "@/services/engine/rules/phishing-rules";
import { DIGITAL_ARREST_RULES } from "@/services/engine/rules/digital-arrest-rules";
import { analyzeUrlStructure } from "@/services/engine/url-analyzer";
import { checkUrlThreatIntel } from "@/services/engine/threat-intel";
import { analyzeTextSemantics } from "@/services/engine/ai-semantic-analyzer";
import { computeRiskAssessment } from "@/services/engine/risk-engine";
import { getStorageMode } from "@/lib/env";

function evaluateRuleSet(
  text: string,
  rules: DetectionRuleDefinition[]
): { findings: Finding[]; dimensions: Set<string> } {
  const findings: Finding[] = [];
  const dimensions = new Set<string>();

  for (const rule of rules) {
    for (const pattern of rule.patterns) {
      const match = text.match(pattern);
      if (match) {
        dimensions.add(rule.dimension);
        findings.push({
          id: `${rule.rule_code}-${findings.length}`,
          rule_code: rule.rule_code,
          name: rule.name,
          category: rule.category,
          bucket: rule.bucket,
          severity: rule.severity,
          points: rule.points,
          evidence: match[0],
          description: rule.description,
          source: "heuristic_rule",
        });
        break; // Deduplicate multiple pattern hits within the same rule
      }
    }
  }

  return { findings, dimensions };
}

export async function analyzeSuspiciousText(
  rawText: string,
  options?: { skipExternalIntel?: boolean; disabledRules?: Set<string> }
): Promise<ScanResult> {
  const norm = normalizeText(rawText);
  const searchSpace = `${norm.normalized} ${norm.compactTokens}`;

  const activePhishingRules = options?.disabledRules
    ? PHISHING_RULES.filter((r) => !options.disabledRules!.has(r.rule_code))
    : PHISHING_RULES;
  const activeArrestRules = options?.disabledRules
    ? DIGITAL_ARREST_RULES.filter((r) => !options.disabledRules!.has(r.rule_code))
    : DIGITAL_ARREST_RULES;

  const phishingEval = evaluateRuleSet(searchSpace, activePhishingRules);
  const arrestEval = evaluateRuleSet(searchSpace, activeArrestRules);

  const semantic = await analyzeTextSemantics(
    searchSpace,
    norm.protectiveSignals.length,
    { skipExternalLlm: options?.skipExternalIntel }
  );

  const extractedUrls: UrlSignalSummary[] = norm.extractedUrls.map((u) =>
    analyzeUrlStructure(u)
  );

  const urlFindings = extractedUrls.flatMap((u) => u.findings);
  const allFindings = [
    ...arrestEval.findings,
    ...phishingEval.findings,
    ...urlFindings,
    ...(semantic.finding ? [semantic.finding] : []),
  ];

  let threatIntel: ThreatIntelCheck = {
    checked: false,
    provider: "none",
    verdict: "unknown",
    detail: "No URLs extracted for external threat intelligence lookup.",
    checkedAt: new Date().toISOString(),
  };

  if (extractedUrls.length > 0 && !options?.skipExternalIntel) {
    const primaryUrl = extractedUrls[0];
    threatIntel = await checkUrlThreatIntel(
      primaryUrl.normalizedUrl,
      primaryUrl.hostname
    );
    if (threatIntel.verdict === "malicious") {
      allFindings.push({
        id: "TI_MALICIOUS_URL",
        rule_code: "TI_MALICIOUS_URL",
        name: "Threat Intelligence Malicious URL Match",
        category: "malicious_url",
        bucket: "threat_intelligence",
        severity: "critical",
        points: 20,
        evidence: primaryUrl.hostname,
        description: threatIntel.detail,
        source: "threat_intel",
      });
    }
  }

  const assessment = computeRiskAssessment({
    inputType: "text",
    findings: allFindings,
    extractedUrls,
    threatIntel,
    protectiveSignalsCount: norm.protectiveSignals.length,
    digitalArrestDimensionCount: arrestEval.dimensions.size,
    phishingDimensionCount: phishingEval.dimensions.size,
    semanticProbability: semantic.probability,
  });

  return {
    id: randomUUID(),
    input_type: "text",
    risk_score: assessment.risk_score,
    risk_level: assessment.risk_level,
    threat_category: assessment.threat_category,
    confidence: assessment.confidence,
    detection_method: threatIntel.checked
      ? "deterministic-plus-intel"
      : "hybrid-deterministic",
    score_breakdown: assessment.score_breakdown,
    findings: allFindings,
    extracted_urls: extractedUrls,
    threat_intel: threatIntel,
    why_flagged: assessment.why_flagged,
    recommendations: assessment.recommendations,
    protective_context_detected: norm.protectiveSignals.length > 0,
    saved: false,
    storage_mode: getStorageMode(),
    created_at: new Date().toISOString(),
  };
}

export async function analyzeSuspiciousUrl(
  rawUrl: string,
  options?: { skipExternalIntel?: boolean }
): Promise<ScanResult> {
  const urlSummary = analyzeUrlStructure(rawUrl);
  const allFindings = [...urlSummary.findings];

  let threatIntel: ThreatIntelCheck = {
    checked: false,
    provider: "none",
    verdict: "unknown",
    detail: "External threat intelligence skipped or unconfigured.",
    checkedAt: new Date().toISOString(),
  };

  if (!options?.skipExternalIntel) {
    threatIntel = await checkUrlThreatIntel(
      urlSummary.normalizedUrl,
      urlSummary.hostname
    );
    if (threatIntel.verdict === "malicious") {
      allFindings.push({
        id: "TI_MALICIOUS_URL",
        rule_code: "TI_MALICIOUS_URL",
        name: "Threat Intelligence Malicious URL Match",
        category: "malicious_url",
        bucket: "threat_intelligence",
        severity: "critical",
        points: 20,
        evidence: urlSummary.hostname,
        description: threatIntel.detail,
        source: "threat_intel",
      });
    }
  }

  const assessment = computeRiskAssessment({
    inputType: "url",
    findings: allFindings,
    extractedUrls: [urlSummary],
    threatIntel,
    protectiveSignalsCount: 0,
    digitalArrestDimensionCount: 0,
    phishingDimensionCount: 0,
  });

  return {
    id: randomUUID(),
    input_type: "url",
    risk_score: assessment.risk_score,
    risk_level: assessment.risk_level,
    threat_category: assessment.threat_category,
    confidence: assessment.confidence,
    detection_method: threatIntel.checked
      ? "deterministic-plus-intel"
      : "hybrid-deterministic",
    score_breakdown: assessment.score_breakdown,
    findings: allFindings,
    extracted_urls: [urlSummary],
    threat_intel: threatIntel,
    why_flagged: assessment.why_flagged,
    recommendations: assessment.recommendations,
    protective_context_detected: false,
    saved: false,
    storage_mode: getStorageMode(),
    created_at: new Date().toISOString(),
  };
}
