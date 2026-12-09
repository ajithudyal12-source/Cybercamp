"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Gamepad2,
  LockKeyhole,
  Megaphone,
  PhoneCall,
  QrCode,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Cyber3DShield } from "@/components/ui/cyber-3d-shield";
import { ScamAnalyzerWorkspace } from "@/components/analyzer/scam-analyzer-workspace";
import type { StoredScanRecord } from "@/types/scan";
import type { ScamReportRecord } from "@/types/community";

const PLATFORM_MODULES = [
  {
    title: "QR & UPI Trap Inspector",
    description:
      "Decode QR images locally to catch outgoing UPI debit traps and hidden phishing links.",
    href: "/qr-scanner",
    icon: QrCode,
    badge: "Quishing Guard",
    accent: "text-lime-400 bg-lime-400/15 ring-lime-400/35",
  },
  {
    title: "App & APK Manifest Checker",
    description:
      "Auto-extract AndroidManifest.xml permissions, sideloading risks, and APK SHA-256 hashes.",
    href: "/app-checker",
    icon: Smartphone,
    badge: "Auto-Extract",
    accent: "text-white bg-white/10 ring-white/25",
  },
  {
    title: "Digital Arrest & Live Call",
    description:
      "I4C advisory facts, real-time speakerphone transcript monitor, and 1930 helpline.",
    href: "/digital-arrest",
    icon: ShieldAlert,
    badge: "Live Monitor",
    accent: "text-rose-300 bg-rose-500/15 ring-rose-500/35",
  },
  {
    title: "Interactive Scam Simulator",
    description:
      "Test your instincts against realistic SMS, WhatsApp, and malicious APK scenarios.",
    href: "/simulator",
    icon: Gamepad2,
    badge: "5 Scenarios",
    accent: "text-lime-300 bg-lime-400/15 ring-lime-400/35",
  },
  {
    title: "Learning & Emergency Triage",
    description:
      "'What Should I Do Now?' step-by-step recovery checklists for OTP/link/UPI incidents.",
    href: "/learning",
    icon: BookOpen,
    badge: "Interactive",
    accent: "text-white bg-white/10 ring-white/25",
  },
  {
    title: "Certification Quiz",
    description:
      "Pass the 8-question assessment to generate a printable CyberCamp Awareness Certificate.",
    href: "/quizzes",
    icon: Award,
    badge: "Certificate",
    accent: "text-lime-400 bg-lime-400/15 ring-lime-400/35",
  },
  {
    title: "Admin Console & Rule Manager",
    description:
      "Moderate community scam reports, toggle live detection rules, and inspect audit logs.",
    href: "/admin",
    icon: Shield,
    badge: "Operations",
    accent: "text-white bg-white/10 ring-white/25",
  },
];

export default function HomePage() {
  const [scans, setScans] = useState<StoredScanRecord[]>([]);
  const [alerts, setAlerts] = useState<ScamReportRecord[]>([]);
  const [storageMode, setStorageMode] = useState<string>("local-fallback");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/scans").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/alerts").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([scanJson, alertJson]) => {
        if (!active) return;
        if (scanJson?.success && Array.isArray(scanJson.scans)) {
          setScans(scanJson.scans);
        }
        if (scanJson?.storage_mode) {
          setStorageMode(scanJson.storage_mode);
        }
        if (alertJson?.success && Array.isArray(alertJson.alerts)) {
          setAlerts(alertJson.alerts);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const highRiskCount = scans.filter(
    (s) => s.risk_level === "high" || s.risk_level === "critical"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* 3D Command Hero */}
      <section className="cyber-panel-3d relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.9fr]">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/35 bg-lime-400/10 px-3.5 py-1 text-xs font-semibold text-lime-300">
              <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
              <span>Hybrid Deterministic Threat Intelligence Platform</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Think Before You Click.{" "}
              <span className="bg-gradient-to-r from-white via-lime-200 to-lime-400 bg-clip-text text-transparent">
                Detect Before You Trust.
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
              Analyze suspicious SMS, WhatsApp messages, Digital Arrest calls,
              phishing links, and Android APK permissions with an explainable
              0–100 risk engine—backed by real-time threat intelligence and
              guided emergency response.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#analyzer"
                className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-bold text-black shadow-lg shadow-lime-400/20 transition hover:bg-lime-300 sm:text-sm"
              >
                <LockKeyhole className="h-4 w-4" />
                Launch Scam Scanner
              </a>
              <Link
                href="/app-checker"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-lime-400/60 hover:text-lime-300 sm:text-sm"
              >
                <Smartphone className="h-4 w-4 text-lime-400" />
                Check Android App / APK
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-lime-400/60 hover:text-lime-300 sm:text-sm"
              >
                <Activity className="h-4 w-4 text-lime-400" />
                Open Full Dashboard
              </Link>
            </div>
          </div>

          <Cyber3DShield />
        </div>
      </section>

      {/* Live Telemetry KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cyber-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Benchmark Accuracy</span>
            <ShieldCheck className="h-4 w-4 text-lime-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">99.0%</p>
          <p className="mt-0.5 text-[11px] text-lime-300/90">
            105-sample eval • 100% precision
          </p>
        </div>

        <div className="cyber-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Saved Opt-In Scans</span>
            <Activity className="h-4 w-4 text-lime-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{scans.length}</p>
          <p className="mt-0.5 text-[11px] text-neutral-400">
            {highRiskCount} High/Critical flagged
          </p>
        </div>

        <div className="cyber-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Verified Threat Alerts</span>
            <Megaphone className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{alerts.length}</p>
          <p className="mt-0.5 text-[11px] text-neutral-400">
            Moderator-approved advisories
          </p>
        </div>

        <div className="cyber-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Storage &amp; Privacy</span>
            <LockKeyhole className="h-4 w-4 text-white" />
          </div>
          <p className="mt-2 font-mono text-lg font-bold text-lime-400">
            {storageMode}
          </p>
          <p className="mt-0.5 text-[11px] text-neutral-400">
            Opt-in redacted persistence
          </p>
        </div>
      </section>

      {/* Main Analyzer + Live Threat Feed Sidebar */}
      <section
        id="analyzer"
        className="grid items-start gap-6 xl:grid-cols-[1.45fr_0.85fr]"
      >
        <ScamAnalyzerWorkspace />

        <aside className="space-y-5">
          {/* Live Verified Alerts Feed */}
          <div className="cyber-panel-3d rounded-2xl p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Megaphone className="h-4 w-4 text-rose-400" />
                Live Verified Threat Feed
              </h3>
              <Link
                href="/community"
                className="text-xs font-medium text-lime-400 hover:text-lime-300"
              >
                Report Scam →
              </Link>
            </div>
            <div className="mt-3 space-y-3">
              {alerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl border border-white/10 bg-black/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-300">
                      {alert.category.replace("_", " ")}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {alert.channel}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono font-semibold text-white">
                    {alert.indicator}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-neutral-400">
                    {alert.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency 1930 Quick Box */}
          <div className="cyber-card-3d rounded-2xl border-rose-500/35 bg-gradient-to-br from-rose-950/35 to-black/95 p-5">
            <div className="flex items-center gap-2 text-rose-300">
              <PhoneCall className="h-5 w-5 text-rose-400" />
              <h3 className="text-sm font-bold text-white">
                Under Digital Arrest Pressure?
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-rose-100/80">
              There is NO concept of &ldquo;digital arrest&rdquo; under Indian
              law (I4C Advisory). Never transfer verification funds—hang up and
              dial <strong>1930</strong> immediately.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="/learning"
                className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
              >
                What Should I Do Now?
              </Link>
              <Link
                href="/digital-arrest"
                className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/15"
              >
                Read I4C Guide
              </Link>
            </div>
          </div>
        </aside>
      </section>

      {/* 3D Platform Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Complete CyberCamp Suite
            </h2>
            <p className="text-xs text-neutral-400">
              Explore every detection, training, certification, and admin module
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="cyber-card-3d group flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${mod.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white group-hover:text-lime-400">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                    {mod.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-lime-400">
                  Open Module
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
