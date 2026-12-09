"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Megaphone,
  Send,
  ShieldCheck,
} from "lucide-react";
import type {
  ReportCategory,
  ReportChannel,
  ScamReportRecord,
} from "@/types/community";

export default function CommunityPage() {
  const [alerts, setAlerts] = useState<ScamReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<ReportCategory>("phishing");
  const [channel, setChannel] = useState<ReportChannel>("sms");
  const [indicator, setIndicator] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/alerts")
      .then((res) => res.json())
      .then((json: { success: boolean; alerts?: ScamReportRecord[] }) => {
        if (active && json.success && json.alerts) {
          setAlerts(json.alerts);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitErr(null);
    setSubmitMsg(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          channel,
          indicator,
          description,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: string;
        storage_mode?: string;
      };
      if (!res.ok || !json.success) {
        setSubmitErr(json.error ?? "Failed to submit scam report.");
        return;
      }
      setIndicator("");
      setDescription("");
      setSubmitMsg(
        `Report submitted (${json.storage_mode}) and queued as 'pending'. Phone numbers/PII were automatically redacted; once approved in Admin Dashboard, it publishes to the Verified Threat Feed.`
      );
    } catch {
      setSubmitErr("Network error while submitting report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <section className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-300">
          <Megaphone className="h-3.5 w-3.5" />
          Community Threat Intelligence &amp; Verified Advisories
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Community Scam Reporting &amp; Verified Alert Feed
        </h1>
        <p className="text-xs text-neutral-300 sm:text-sm">
          Report anonymized scam patterns for moderator review and browse
          admin-verified threats targeting ordinary users.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Submit Report Form */}
        <section className="rounded-2xl border border-white/10 bg-neutral-950/75 p-5 sm:p-6">
          <h2 className="text-base font-bold text-white">
            Submit Anonymized Scam Pattern
          </h2>
          <p className="mt-1 text-xs text-neutral-400">
            Phone numbers, PANs, and long account digits are redacted
            automatically before storage.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-neutral-300">
                  Threat Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ReportCategory)
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                >
                  <option value="phishing">Phishing / Fake KYC</option>
                  <option value="digital_arrest">Digital Arrest Scam</option>
                  <option value="malicious_url">Malicious URL</option>
                  <option value="suspicious_app">Suspicious APK / App</option>
                  <option value="upi_fraud">UPI / Refund Fraud</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-neutral-300">
                  Channel
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as ReportChannel)}
                  className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                >
                  <option value="sms">SMS</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="call">Phone / Video Call</option>
                  <option value="email">Email</option>
                  <option value="website">Website</option>
                  <option value="apk">Android APK</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-neutral-300">
                Suspicious Indicator (Domain, App Name, or Impersonated Agency)
              </label>
              <input
                type="text"
                required
                value={indicator}
                onChange={(e) => setIndicator(e.target.value)}
                placeholder="e.g. Fake CBI video call or xyz-kyc-alert.xyz"
                className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-neutral-300">
                Describe the Scam Tactics
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what the scammer asked for (e.g., threatened account block, demanded secrecy, sent APK)..."
                className="w-full rounded-xl border border-white/15 bg-[#050608] p-3 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            {submitErr && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{submitErr}</span>
              </div>
            )}

            {submitMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{submitMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-semibold text-black hover:bg-lime-300 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Submit Report for Moderation</span>
            </button>
          </form>
        </section>

        {/* Verified Threat Awareness Feed */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Admin-Verified Threat Feed ({alerts.length})
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-neutral-950/60 p-6 text-xs text-neutral-300">
              <Loader2 className="h-4 w-4 animate-spin text-lime-400" />
              <span>Loading verified advisories...</span>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <article
                  key={alert.id}
                  className="rounded-2xl border border-white/10 bg-neutral-950/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-semibold uppercase text-rose-300">
                        {alert.category.replace("_", " ")}
                      </span>
                      <span className="rounded bg-neutral-900 px-2 py-0.5 font-mono uppercase text-lime-300">
                        {alert.channel}
                      </span>
                    </div>
                    <span className="text-emerald-300">Verified Alert</span>
                  </div>
                  <h3 className="mt-2 font-mono text-sm font-semibold text-white">
                    {alert.indicator}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                    {alert.description}
                  </p>
                  {alert.moderator_notes && (
                    <p className="mt-2 text-[11px] text-neutral-400">
                      Moderator note: {alert.moderator_notes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
