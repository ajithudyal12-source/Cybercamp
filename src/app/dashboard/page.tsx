"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Award,
  BookOpen,
  Gamepad2,
  History,
  LayoutDashboard,
  LogIn,
  Megaphone,
  QrCode,
  Shield,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import type { StoredScanRecord } from "@/types/scan";

export default function DashboardPage() {
  const [scans, setScans] = useState<StoredScanRecord[]>([]);
  const [storageMode, setStorageMode] = useState<string>("local-fallback");
  const [simScore, setSimScore] = useState<{
    correct: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/scans")
      .then((res) => res.json())
      .then(
        (json: {
          success: boolean;
          scans?: StoredScanRecord[];
          storage_mode?: string;
        }) => {
          if (!active) return;
          if (json.success && json.scans) setScans(json.scans);
          if (json.storage_mode) setStorageMode(json.storage_mode);
          try {
            const savedSim = localStorage.getItem("cybercamp_simulator_score");
            if (savedSim) {
              const parsed = JSON.parse(savedSim) as {
                correct?: number;
                total?: number;
              };
              if (
                typeof parsed.correct === "number" &&
                typeof parsed.total === "number"
              ) {
                setSimScore({ correct: parsed.correct, total: parsed.total });
              }
            }
          } catch {
            // Ignore storage access issues
          }
        }
      )
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const riskBuckets = {
    low: scans.filter((s) => s.risk_level === "low").length,
    moderate: scans.filter((s) => s.risk_level === "moderate").length,
    high: scans.filter((s) => s.risk_level === "high").length,
    critical: scans.filter((s) => s.risk_level === "critical").length,
  };
  const threatsDetected = riskBuckets.high + riskBuckets.critical;
  const maxRisk = Math.max(1, ...Object.values(riskBuckets));

  const channelCounts = {
    text: scans.filter((s) => s.input_type === "text").length,
    url: scans.filter((s) => s.input_type === "url").length,
    app: scans.filter((s) => s.input_type === "app").length,
    qr: scans.filter((s) => s.input_type === "qr").length,
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <LayoutDashboard className="h-6 w-6 text-lime-400" />
            Security Analytics &amp; Overview
          </h1>
          <p className="mt-1 text-xs text-neutral-400">
            Active storage backend:{" "}
            <span className="font-mono text-lime-300">{storageMode}</span>
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-neutral-100 hover:border-lime-400/50"
        >
          <LogIn className="h-3.5 w-3.5 text-lime-400" />
          Account / Supabase Auth
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cyber-card-3d rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Saved Opt-In Scans</span>
            <Activity className="h-4 w-4 text-lime-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{scans.length}</p>
          <p className="mt-1 text-[11px] text-neutral-400">
            Redacted summaries stored
          </p>
        </div>

        <div className="cyber-card-3d rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>High / Critical Threats</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-rose-300">
            {threatsDetected}
          </p>
          <p className="mt-1 text-[11px] text-neutral-400">
            Flagged by deterministic rules
          </p>
        </div>

        <div className="cyber-card-3d rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Scam Simulator Score</span>
            <Gamepad2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-300">
            {simScore ? `${simScore.correct}/${simScore.total}` : "Not run"}
          </p>
          <p className="mt-1 text-[11px] text-neutral-400">
            Practice scenario mastery
          </p>
        </div>

        <div className="cyber-card-3d rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Engine Eval Precision</span>
            <ShieldCheck className="h-4 w-4 text-lime-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-lime-300">100%</p>
          <p className="mt-1 text-[11px] text-neutral-400">
            99.0% accuracy across 105 samples
          </p>
        </div>
      </div>

      {/* Visual Risk & Channel Telemetry */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="cyber-panel-3d space-y-3 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white">
            Risk Severity Distribution
          </h2>
          {(
            [
              { key: "critical", label: "Critical (75–100)", color: "bg-rose-500" },
              { key: "high", label: "High (50–74)", color: "bg-orange-500" },
              { key: "moderate", label: "Moderate (25–49)", color: "bg-amber-500" },
              { key: "low", label: "Low (0–24)", color: "bg-emerald-500" },
            ] as const
          ).map((item) => {
            const count = riskBuckets[item.key];
            const pct = Math.round((count / maxRisk) * 100);
            return (
              <div key={item.key} className="space-y-1 text-xs">
                <div className="flex justify-between text-neutral-300">
                  <span>{item.label}</span>
                  <span className="font-mono">{count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-900">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        <section className="cyber-panel-3d space-y-3 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white">
            Scans by Input Channel
          </h2>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl border border-white/10 bg-[#050608]/75 p-3">
              <span className="text-[11px] text-neutral-400">Text / SMS / OCR</span>
              <p className="mt-1 font-mono text-xl font-bold text-white">
                {channelCounts.text}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050608]/75 p-3">
              <span className="text-[11px] text-neutral-400">URL Structure</span>
              <p className="mt-1 font-mono text-xl font-bold text-lime-300">
                {channelCounts.url}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050608]/75 p-3">
              <span className="text-[11px] text-neutral-400">QR / UPI Intents</span>
              <p className="mt-1 font-mono text-xl font-bold text-emerald-300">
                {channelCounts.qr}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050608]/75 p-3">
              <span className="text-[11px] text-neutral-400">App / APK Profiles</span>
              <p className="mt-1 font-mono text-xl font-bold text-amber-300">
                {channelCounts.app}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <ShieldCheck className="h-5 w-5 text-lime-400" />
          <div>
            <p className="text-sm font-semibold text-white">Text, URL &amp; OCR</p>
            <p className="text-[11px] text-neutral-400">Phishing &amp; Digital Arrest</p>
          </div>
        </Link>
        <Link
          href="/qr-scanner"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <QrCode className="h-5 w-5 text-emerald-400" />
          <div>
            <p className="text-sm font-semibold text-white">QR &amp; UPI Trap</p>
            <p className="text-[11px] text-neutral-400">Inspect payment QRs</p>
          </div>
        </Link>
        <Link
          href="/app-checker"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <Smartphone className="h-5 w-5 text-amber-400" />
          <div>
            <p className="text-sm font-semibold text-white">App &amp; APK Check</p>
            <p className="text-[11px] text-neutral-400">Manifest &amp; permissions</p>
          </div>
        </Link>
        <Link
          href="/learning"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <BookOpen className="h-5 w-5 text-rose-400" />
          <div>
            <p className="text-sm font-semibold text-white">Emergency Triage</p>
            <p className="text-[11px] text-neutral-400">What should I do now?</p>
          </div>
        </Link>
        <Link
          href="/quizzes"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <Award className="h-5 w-5 text-lime-400" />
          <div>
            <p className="text-sm font-semibold text-white">Certification Quiz</p>
            <p className="text-[11px] text-neutral-400">Earn awareness certificate</p>
          </div>
        </Link>
        <Link
          href="/community"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <Megaphone className="h-5 w-5 text-rose-300" />
          <div>
            <p className="text-sm font-semibold text-white">Community Feed</p>
            <p className="text-[11px] text-neutral-400">Report &amp; browse alerts</p>
          </div>
        </Link>
        <Link
          href="/simulator"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <Gamepad2 className="h-5 w-5 text-lime-300" />
          <div>
            <p className="text-sm font-semibold text-white">Scam Simulator</p>
            <p className="text-[11px] text-neutral-400">Interactive scenarios</p>
          </div>
        </Link>
        <Link
          href="/admin"
          className="cyber-card-3d flex items-center gap-3 rounded-xl p-4"
        >
          <Shield className="h-5 w-5 text-white" />
          <div>
            <p className="text-sm font-semibold text-white">Admin Console</p>
            <p className="text-[11px] text-neutral-400">Moderation &amp; rules</p>
          </div>
        </Link>
      </div>

      {/* Recent Scans */}
      <div className="cyber-panel-3d space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <History className="h-4 w-4 text-lime-400" />
            Recent Saved Scans
          </h2>
          <Link
            href="/history"
            className="text-xs font-medium text-lime-400 hover:text-lime-300"
          >
            View All History →
          </Link>
        </div>

        {scans.length === 0 ? (
          <p className="text-xs text-neutral-400">
            No saved scans yet. Enable &ldquo;Save redacted summary to history&rdquo;
            on any analyzer to track results here.
          </p>
        ) : (
          <div className="space-y-2">
            {scans.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050608]/70 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded bg-neutral-900 px-2 py-0.5 font-mono uppercase text-lime-300">
                    {s.input_type}
                  </span>
                  <span className="max-w-md truncate text-neutral-100">
                    {s.redacted_preview}
                  </span>
                </div>
                <span className="font-semibold text-white">
                  {s.risk_score}/100 ({s.risk_level})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
