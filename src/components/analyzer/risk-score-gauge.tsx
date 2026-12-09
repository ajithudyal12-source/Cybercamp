"use client";

import type { RiskLevel, ScoreBreakdown } from "@/types/scan";
import { cn } from "@/lib/utils";

const RISK_STYLES: Record<
  RiskLevel,
  {
    stroke: string;
    badge: string;
    label: string;
    glow: string;
  }
> = {
  low: {
    stroke: "#10b981",
    badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/40",
    label: "Low Risk",
    glow: "shadow-emerald-500/10",
  },
  moderate: {
    stroke: "#f59e0b",
    badge: "bg-amber-500/15 text-amber-300 ring-amber-500/40",
    label: "Moderate Risk",
    glow: "shadow-amber-500/10",
  },
  high: {
    stroke: "#f97316",
    badge: "bg-orange-500/15 text-orange-300 ring-orange-500/40",
    label: "High Risk",
    glow: "shadow-orange-500/15",
  },
  critical: {
    stroke: "#f43f5e",
    badge: "bg-rose-500/15 text-rose-300 ring-rose-500/40",
    label: "Critical Risk",
    glow: "shadow-rose-500/20",
  },
};

const BUCKET_META: Array<{
  key: keyof ScoreBreakdown;
  label: string;
  max: number;
}> = [
  { key: "suspicious_keywords", label: "Suspicious Keywords", max: 20 },
  { key: "phishing_patterns", label: "Phishing / Arrest Patterns", max: 20 },
  { key: "deceptive_url", label: "Deceptive URL Signals", max: 25 },
  { key: "financial_or_identity", label: "Financial / ID Manipulation", max: 15 },
  { key: "threat_intelligence", label: "Threat Intelligence", max: 20 },
];

interface RiskScoreGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  breakdown: ScoreBreakdown;
}

export function RiskScoreGauge({
  score,
  riskLevel,
  breakdown,
}: RiskScoreGaugeProps) {
  const style = RISK_STYLES[riskLevel];
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="grid gap-6 md:grid-cols-[200px_1fr] md:items-center">
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border border-white/15 bg-black/75 p-4 shadow-lg",
          style.glow
        )}
      >
        <div className="relative flex h-32 w-32 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              stroke="#1f242c"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              stroke={style.stroke}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight text-white">
              {score}
            </span>
            <span className="text-[11px] uppercase tracking-wider text-neutral-400">
              out of 100
            </span>
          </div>
        </div>
        <span
          className={cn(
            "mt-3 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ring-1",
            style.badge
          )}
        >
          {style.label}
        </span>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Evidence Score Breakdown
        </h4>
        {BUCKET_META.map((bucket) => {
          const val = breakdown[bucket.key] ?? 0;
          const pct = Math.min(100, Math.round((val / bucket.max) * 100));
          return (
            <div key={bucket.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-300">{bucket.label}</span>
                <span className="font-mono text-neutral-400">
                  {val}/{bucket.max}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-900">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: val > 0 ? style.stroke : "#262626",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
