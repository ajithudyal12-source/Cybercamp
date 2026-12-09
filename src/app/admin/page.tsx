"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Loader2,
  Shield,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  AuditLogRecord,
  RuleToggleState,
  ScamReportRecord,
} from "@/types/community";
import { cn } from "@/lib/utils";

interface AdminOverviewResponse {
  success: boolean;
  demo_admin_mode: boolean;
  storage_mode: string;
  analytics: {
    total_saved_scans: number;
    risk_counts: {
      low: number;
      moderate: number;
      high: number;
      critical: number;
    };
    pending_reports: number;
    approved_alerts: number;
    active_rules: number;
    total_rules: number;
  };
  reports: ScamReportRecord[];
  rules: RuleToggleState[];
  audit_logs: AuditLogRecord[];
  error?: string;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refreshOverview() {
    const res = await fetch("/api/admin/overview");
    const json = (await res.json()) as AdminOverviewResponse;
    if (!res.ok || !json.success) {
      setError(json.error ?? "Admin access unavailable.");
      return;
    }
    setData(json);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview")
      .then((res) => res.json())
      .then((json: AdminOverviewResponse) => {
        if (!active) return;
        if (!json.success) setError(json.error ?? "Admin access required.");
        else setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleModerate(
    report_id: string,
    status: "approved" | "rejected"
  ) {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report_id, status }),
    });
    await refreshOverview();
  }

  async function handleToggleRule(rule_code: string, active: boolean) {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rule_code, active }),
    });
    await refreshOverview();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-center gap-2 text-sm text-neutral-300">
          <Loader2 className="h-4 w-4 animate-spin text-lime-400" />
          <span>Loading CyberCamp Admin Console...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-sm text-rose-200">
          {error ?? "Admin authorization required."}
        </div>
      </div>
    );
  }

  const maxRiskCount = Math.max(
    1,
    ...Object.values(data.analytics.risk_counts)
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Shield className="h-6 w-6 text-lime-400" />
            Admin Console &amp; Rule Manager
          </h1>
          <p className="mt-1 text-xs text-neutral-400">
            Storage: <span className="font-mono text-lime-300">{data.storage_mode}</span>
            {data.demo_admin_mode && " • Local Demo Admin Mode active"}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-neutral-950/75 p-4">
          <p className="text-xs text-neutral-400">Saved Scans</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {data.analytics.total_saved_scans}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950/75 p-4">
          <p className="text-xs text-neutral-400">Pending Reports</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">
            {data.analytics.pending_reports}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950/75 p-4">
          <p className="text-xs text-neutral-400">Verified Alerts</p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            {data.analytics.approved_alerts}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-neutral-950/75 p-4">
          <p className="text-xs text-neutral-400">Active Detection Rules</p>
          <p className="mt-1 text-2xl font-bold text-lime-300">
            {data.analytics.active_rules}/{data.analytics.total_rules}
          </p>
        </div>
      </div>

      {/* Risk Distribution + Eval Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-white/10 bg-neutral-950/75 p-5">
          <h2 className="text-sm font-semibold text-white">
            Saved Scan Risk Distribution
          </h2>
          {(["low", "moderate", "high", "critical"] as const).map((lvl) => {
            const count = data.analytics.risk_counts[lvl];
            const pct = Math.round((count / maxRiskCount) * 100);
            return (
              <div key={lvl} className="space-y-1 text-xs">
                <div className="flex justify-between capitalize text-neutral-300">
                  <span>{lvl}</span>
                  <span className="font-mono">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-neutral-900">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      lvl === "critical"
                        ? "bg-rose-500"
                        : lvl === "high"
                          ? "bg-orange-500"
                          : lvl === "moderate"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        <section className="space-y-2 rounded-2xl border border-white/10 bg-neutral-950/75 p-5">
          <h2 className="text-sm font-semibold text-white">
            105-Sample Synthetic Benchmark Target
          </h2>
          <p className="text-xs leading-relaxed text-neutral-300">
            CyberCamp&apos;s evaluation suite tests 35 phishing messages, 20
            digital arrest scams, 20 deceptive URLs, 10 app permission profiles,
            and 20 benign/educational controls via{" "}
            <code className="text-lime-300">npm.cmd run eval</code>.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-white/10 bg-[#050608] p-3">
              <span className="text-neutral-400">Dataset Coverage</span>
              <p className="font-mono text-sm font-bold text-white">
                105 Samples
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050608] p-3">
              <span className="text-neutral-400">False Positive Guard</span>
              <p className="font-mono text-sm font-bold text-emerald-300">
                Negation-Aware
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Moderation Queue */}
      <section className="space-y-3 rounded-2xl border border-white/10 bg-neutral-950/75 p-5">
        <h2 className="text-sm font-semibold text-white">
          Community Report Moderation Queue
        </h2>
        <div className="space-y-2.5">
          {data.reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#050608]/70 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                      rep.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : rep.status === "rejected"
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-amber-500/15 text-amber-300"
                    )}
                  >
                    {rep.status}
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {rep.indicator}
                  </span>
                </div>
                <p className="text-neutral-400">{rep.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleModerate(rep.id, "approved")}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => void handleModerate(rep.id, "rejected")}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/30"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rule Toggles */}
      <section className="space-y-3 rounded-2xl border border-white/10 bg-neutral-950/75 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <SlidersHorizontal className="h-4 w-4 text-lime-400" />
          Live Detection Rule Toggles
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {data.rules.map((rule) => (
            <div
              key={rule.rule_code}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#050608]/70 px-3.5 py-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-white">{rule.name}</p>
                <p className="font-mono text-[10px] text-neutral-400">
                  {rule.rule_code} • {rule.category} • {rule.points} pts
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleRule(rule.rule_code, !rule.active)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] font-semibold",
                  rule.active
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-neutral-900 text-neutral-400"
                )}
              >
                {rule.active ? "Active" : "Disabled"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Audit Logs */}
      <section className="space-y-2 rounded-2xl border border-white/10 bg-neutral-950/75 p-5">
        <h2 className="text-sm font-semibold text-white">Admin Audit Trail</h2>
        <div className="space-y-1.5 font-mono text-[11px] text-neutral-300">
          {data.audit_logs.slice(0, 10).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#050608]/60 px-3 py-1.5"
            >
              <span>
                [{log.actor_label}] {log.action}
              </span>
              <span className="text-neutral-500">
                {new Date(log.created_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
