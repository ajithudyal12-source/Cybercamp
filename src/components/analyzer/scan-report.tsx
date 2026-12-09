"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Info,
  Link2,
  Loader2,
  MailWarning,
  PhoneCall,
  Printer,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ScanResult, Severity } from "@/types/scan";
import type { AiExplanationResponse } from "@/services/engine/ai-explainer";
import { RiskScoreGauge } from "@/components/analyzer/risk-score-gauge";
import { useAccessibility } from "@/components/providers/accessibility-context";
import { SPEECH_LOCALES } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

const SEVERITY_BADGE: Record<Severity, string> = {
  low: "bg-neutral-900 text-neutral-300 ring-white/15",
  medium: "bg-amber-500/15 text-amber-300 ring-amber-500/40",
  high: "bg-orange-500/15 text-orange-300 ring-orange-500/40",
  critical: "bg-rose-500/15 text-rose-300 ring-rose-500/40",
};

const CATEGORY_LABELS: Record<ScanResult["threat_category"], string> = {
  phishing: "Phishing Attack",
  digital_arrest: "Digital Arrest Scam",
  malicious_url: "Deceptive / Malicious URL",
  suspicious_app: "Suspicious Application",
  upi_fraud: "UPI / QR Payment Fraud",
  prompt_injection: "Email Prompt Injection / Spoofing",
  mixed: "Mixed Scam Indicators",
  safe: "No Active Threat Signature",
};

interface ScanReportProps {
  result: ScanResult;
}

export function ScanReport({ result }: ScanReportProps) {
  const { lang, familyMode, t } = useAccessibility();
  const [aiLoading, setAiLoading] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResult, setAiResult] = useState<AiExplanationResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopySummary() {
    const summaryText = [
      `CyberCamp Alert: ${result.risk_score}/100 (${result.risk_level.toUpperCase()})`,
      `Category: ${CATEGORY_LABELS[result.threat_category]}`,
      `Summary: ${result.why_flagged}`,
      `Top Action: ${result.recommendations[0] ?? "Verify before trusting."}`,
      "India Cyber Crime Helpline: 1930 | cybercrime.gov.in",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  }

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [result.id]);

  function toggleReadAloud() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const verdictLabel = t.riskLabels[result.risk_level];
    const spokenText =
      lang === "en"
        ? `CyberCamp Report. Score ${result.risk_score} out of 100. ${verdictLabel}. ${result.why_flagged} Top action: ${result.recommendations[0] ?? ""}`
        : `${verdictLabel}. Score ${result.risk_score} out of 100. ${t.emergencyAdvice}`;

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = SPEECH_LOCALES[lang];
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  const showEmergencyCallout =
    result.threat_category === "digital_arrest" ||
    result.risk_level === "high" ||
    result.risk_level === "critical";

  async function handleAskAssistant(e?: React.FormEvent) {
    e?.preventDefault();
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: aiQuestion,
          scan_result: {
            input_type: result.input_type,
            risk_score: result.risk_score,
            risk_level: result.risk_level,
            threat_category: result.threat_category,
            why_flagged: result.why_flagged,
            findings: result.findings.map((f) => ({
              name: f.name,
              severity: f.severity,
              description: f.description,
              evidence: f.evidence,
            })),
            recommendations: result.recommendations,
          },
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        explanation?: AiExplanationResponse;
        error?: string;
      };
      if (!res.ok || !json.success || !json.explanation) {
        setAiError(json.error ?? "Unable to load explanation.");
        return;
      }
      setAiResult(json.explanation);
    } catch {
      setAiError("Network error while calling CyberCamp Safety Assistant.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <section
      aria-label="CyberCamp Scan Report"
      className="cyber-panel-3d space-y-6 rounded-2xl p-5 sm:p-7"
    >
      {/* Report Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime-400">
              <ShieldAlert className="h-4 w-4" />
              CyberCamp Scan Report
            </span>
            <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] text-neutral-300">
              Category: {CATEGORY_LABELS[result.threat_category]}
            </span>
            <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] capitalize text-neutral-300">
              Confidence: {result.confidence}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-neutral-400">
            Method: <span className="text-neutral-100">{result.detection_method}</span>{" "}
            • Storage:{" "}
            <span className="text-neutral-100">
              {result.saved ? `Saved (${result.storage_mode})` : "Not stored (Privacy default)"}
            </span>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleReadAloud}
            className="inline-flex items-center gap-1.5 rounded-lg border border-lime-400/40 bg-lime-400/15 px-3 py-1.5 text-xs font-medium text-lime-200 transition hover:bg-lime-400/20"
          >
            {speaking ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                {t.stopSpeaking}
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                {t.readAloud}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-900/80 px-3 py-1.5 text-xs font-medium text-neutral-100 transition hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Alert
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-900/80 px-3 py-1.5 text-xs font-medium text-neutral-100 transition hover:bg-neutral-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {(familyMode || lang !== "en") && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-4">
          <p className="text-sm font-bold text-amber-200">
            {t.riskLabels[result.risk_level]} ({result.risk_score}/100)
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-100/90 sm:text-sm">
            {t.emergencyAdvice}
          </p>
        </div>
      )}

      {/* Gauge + Breakdown */}
      <RiskScoreGauge
        score={result.risk_score}
        riskLevel={result.risk_level}
        breakdown={result.score_breakdown}
      />

      {/* Why Flagged */}
      <div className="rounded-xl border border-white/10 bg-[#050608]/60 p-4">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
          <div>
            <h4 className="text-sm font-semibold text-white">
              Why was this scored {result.risk_score}/100?
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-neutral-300">
              {result.why_flagged}
            </p>
            {result.protective_context_detected && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300 ring-1 ring-emerald-500/30">
                <ShieldCheck className="h-3.5 w-3.5" />
                Protective or educational wording detected — false-positive dampener applied.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Detected Findings */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-white">
          Detected Warning Signs ({result.findings.length})
        </h4>
        {result.findings.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              No suspicious keywords, phishing signatures, or deceptive URL patterns
              were triggered. Still verify unknown senders independently.
            </span>
          </div>
        ) : (
          <div className="grid gap-2.5">
            {result.findings.map((finding) => (
              <div
                key={finding.id}
                className="rounded-xl border border-white/10 bg-[#050608]/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    <span className="text-sm font-medium text-white">
                      {finding.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ring-1",
                        SEVERITY_BADGE[finding.severity]
                      )}
                    >
                      {finding.severity}
                    </span>
                    <span className="font-mono text-xs text-neutral-400">
                      +{finding.points} pts
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  {finding.description}
                </p>
                <p className="mt-2 font-mono text-[11px] text-lime-300/90">
                  Matched evidence: &ldquo;{finding.evidence}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Extracted URLs */}
      {result.extracted_urls.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <Link2 className="h-4 w-4 text-lime-400" />
            URL Structural Inspection (SSRF-Safe Local Parse)
          </h4>
          <div className="grid gap-2.5">
            {result.extracted_urls.map((u, idx) => (
              <div
                key={`${u.hostname}-${idx}`}
                className="rounded-xl border border-white/10 bg-[#050608]/70 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-all font-mono text-neutral-100">
                    {u.normalizedUrl}
                  </span>
                  <span className="rounded bg-neutral-900 px-2 py-0.5 font-mono text-neutral-300">
                    Host: {u.hostname}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-neutral-400">
                  <span>HTTPS: {u.isHttps ? "Yes" : "No"}</span>
                  <span>• Domain: {u.domain ?? "N/A"}</span>
                  {u.isShortener && (
                    <span className="text-amber-300">• URL Shortener</span>
                  )}
                  {u.isIpAddress && (
                    <span className="text-rose-300">• Raw IP Host</span>
                  )}
                  {u.impersonatedBrand && (
                    <span className="text-rose-300">
                      • Spoofs {u.impersonatedBrand}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Email Security & Prompt Injection Summary */}
      {result.email_summary && (
        <div
          className={cn(
            "space-y-2 rounded-xl border p-4 text-xs",
            result.email_summary.prompt_injection_detected ||
              result.email_summary.spoofing_detected
              ? "border-rose-500/40 bg-rose-950/25"
              : "border-white/10 bg-[#050608]/70"
          )}
        >
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <MailWarning className="h-4 w-4 text-lime-400" />
            Email Header &amp; Prompt Injection Audit
          </h4>
          <div className="grid gap-1.5 sm:grid-cols-2">
            <div>
              <span className="text-neutral-400">Sender: </span>
              <span className="font-mono text-neutral-100">
                {result.email_summary.sender_email}
              </span>
            </div>
            <div>
              <span className="text-neutral-400">Subject: </span>
              <span className="text-white">{result.email_summary.subject}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-semibold",
                result.email_summary.prompt_injection_detected
                  ? "bg-rose-500/20 text-rose-200"
                  : "bg-neutral-900 text-neutral-300"
              )}
            >
              Prompt Injection:{" "}
              {result.email_summary.prompt_injection_detected ? "DETECTED" : "None"}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-semibold",
                result.email_summary.hidden_html_detected
                  ? "bg-amber-500/20 text-amber-200"
                  : "bg-neutral-900 text-neutral-300"
              )}
            >
              Hidden HTML / Zero-Width:{" "}
              {result.email_summary.hidden_html_detected ? "DETECTED" : "None"}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-semibold",
                result.email_summary.spoofing_detected
                  ? "bg-orange-500/20 text-orange-200"
                  : "bg-neutral-900 text-neutral-300"
              )}
            >
              Sender Spoofing:{" "}
              {result.email_summary.spoofing_detected ? "DETECTED" : "None"}
            </span>
          </div>
        </div>
      )}

      {/* QR / UPI Intent Summary */}
      {result.qr_summary && (
        <div
          className={cn(
            "space-y-2 rounded-xl border p-4 text-xs",
            result.qr_summary.is_outgoing_debit
              ? "border-rose-500/40 bg-rose-950/25"
              : "border-white/10 bg-[#050608]/70"
          )}
        >
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <QrCode className="h-4 w-4 text-lime-400" />
            Decoded QR Payload ({result.qr_summary.payload_type.replace("_", " ")})
          </h4>
          {result.qr_summary.is_outgoing_debit && (
            <p className="font-semibold text-rose-200">
              Outgoing UPI Debit Request — Scanning this sends money OUT of your
              account. It cannot credit a refund or prize.
            </p>
          )}
          <div className="grid gap-1.5 sm:grid-cols-2">
            {result.qr_summary.payee_name && (
              <div>
                <span className="text-neutral-400">Payee Name: </span>
                <span className="font-medium text-white">
                  {result.qr_summary.payee_name}
                </span>
              </div>
            )}
            {result.qr_summary.payee_vpa && (
              <div>
                <span className="text-neutral-400">UPI ID (VPA): </span>
                <span className="font-mono text-lime-300">
                  {result.qr_summary.payee_vpa}
                </span>
              </div>
            )}
            {result.qr_summary.amount_inr && (
              <div>
                <span className="text-neutral-400">Preset Amount: </span>
                <span className="font-bold text-rose-300">
                  ₹{result.qr_summary.amount_inr}
                </span>
              </div>
            )}
            {result.qr_summary.transaction_note && (
              <div>
                <span className="text-neutral-400">Note: </span>
                <span className="text-neutral-100">
                  {result.qr_summary.transaction_note}
                </span>
              </div>
            )}
          </div>
          <p className="break-all font-mono text-[11px] text-neutral-400">
            Payload: {result.qr_summary.raw_preview}
          </p>
        </div>
      )}

      {/* App Metadata Summary */}
      {result.app_summary && (
        <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#050608]/70 p-4 text-xs">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <Smartphone className="h-4 w-4 text-lime-400" />
            Application Profile Summary
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <span className="text-neutral-400">App Name: </span>
              <span className="font-medium text-white">
                {result.app_summary.app_name}
              </span>
            </div>
            <div>
              <span className="text-neutral-400">Package ID: </span>
              <span className="font-mono text-lime-300">
                {result.app_summary.package_name}
              </span>
            </div>
            <div>
              <span className="text-neutral-400">Developer: </span>
              <span className="text-neutral-100">
                {result.app_summary.developer_name}
              </span>
            </div>
            <div>
              <span className="text-neutral-400">Install Source: </span>
              <span className="font-mono text-neutral-100">
                {result.app_summary.install_source}
              </span>
            </div>
          </div>
          {result.app_summary.apk_sha256 && (
            <div className="break-all font-mono text-[11px] text-neutral-400">
              APK SHA-256: {result.app_summary.apk_sha256}
              {result.app_summary.apk_file_name
                ? ` (${result.app_summary.apk_file_name})`
                : ""}
            </div>
          )}
        </div>
      )}

      {/* Threat Intel Status */}
      <div className="rounded-xl border border-white/10 bg-[#050608]/50 px-4 py-3 text-xs text-neutral-400">
        <span className="font-semibold text-neutral-100">Threat Intelligence: </span>
        {result.threat_intel.detail}{" "}
        <span className="text-neutral-500">
          (Provider: {result.threat_intel.provider})
        </span>
      </div>

      {/* AI Cyber Safety Assistant */}
      <div className="no-print space-y-3 rounded-xl border border-lime-400/25 bg-lime-400/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-lime-400" />
            <h4 className="text-sm font-semibold text-white">
              Cyber Safety Assistant (Explains Deterministic Findings)
            </h4>
          </div>
          <button
            type="button"
            disabled={aiLoading}
            onClick={() => void handleAskAssistant()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400/15 px-3 py-1.5 text-xs font-semibold text-lime-300 ring-1 ring-lime-400/40 hover:bg-lime-400/25 disabled:opacity-60"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Explaining...
              </>
            ) : (
              <span>Explain Simply</span>
            )}
          </button>
        </div>

        <form onSubmit={handleAskAssistant} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            placeholder="Optional follow-up (e.g., 'I already clicked the link' or 'I shared my OTP')"
            className="min-w-[220px] flex-1 rounded-lg border border-white/15 bg-[#050608]/90 px-3 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:border-lime-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={aiLoading}
            className="rounded-lg border border-white/15 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-100 hover:bg-neutral-800 disabled:opacity-60"
          >
            Ask Assistant
          </button>
        </form>

        {aiError && <p className="text-xs text-rose-300">{aiError}</p>}

        {aiResult && (
          <div className="space-y-2 rounded-lg border border-white/10 bg-[#050608]/70 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-400">
              <span>Guidance Summary</span>
              <span className="font-mono text-lime-300">
                provider: {aiResult.provider}
              </span>
            </div>
            <p className="leading-relaxed text-neutral-100">{aiResult.summary}</p>
            <ul className="space-y-1 text-neutral-300">
              {aiResult.immediate_steps.map((step, i) => (
                <li key={i}>• {step}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-semibold text-white">
          Recommended Safety Actions
        </h4>
        <ul className="space-y-2">
          {result.recommendations.map((action, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 rounded-lg border border-white/10/80 bg-[#050608]/40 px-3.5 py-2.5 text-xs leading-relaxed text-neutral-100"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
              <span>{action}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* India Emergency Callout */}
      {showEmergencyCallout && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <h5 className="text-sm font-semibold text-rose-200">
                  Suspected Financial Fraud or Digital Arrest Threat?
                </h5>
                <p className="mt-0.5 text-xs text-rose-200/80">
                  Disconnect immediately, do not transfer money, and report via
                  India&apos;s National Cyber Crime Helpline <strong>1930</strong>.
                </p>
              </div>
            </div>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-400"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
