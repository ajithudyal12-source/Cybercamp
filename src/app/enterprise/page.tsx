"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

type RiskTimelineMode = "day1" | "day90";
type ModalKind = "demo" | "trial" | null;

export default function EnterpriseLandingPage() {
  const [timeline, setTimeline] = useState<RiskTimelineMode>("day90");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [email, setEmail] = useState("");
  const [companySize, setCompanySize] = useState("50-250");
  const [submitted, setSubmitted] = useState(false);

  const isSecure = timeline === "day90";

  function openModal(kind: Exclude<ModalKind, null>) {
    setSubmitted(false);
    setEmail("");
    setModalKind(kind);
    setMobileOpen(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div id="top">
      {/* Sticky Navbar */}
      <header className="cc-navbar">
        <div className="cc-container cc-nav-inner">
          <a href="#top" className="cc-brand" aria-label="Cyber Camp Home">
            <span className="cc-brand-mark" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
                <path
                  d="M16 2.5L27 6.8V15.4C27 22.4 22.3 27.9 16 30C9.7 27.9 5 22.4 5 15.4V6.8L16 2.5Z"
                  fill="#0A0F1C"
                  stroke="#00F0FF"
                  strokeWidth="1.6"
                />
                <path
                  d="M16 10.5L21.5 20.5H10.5L16 10.5Z"
                  stroke="#F8FAFC"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 15.2V20.5"
                  stroke="#00F0FF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="7.4" r="1.4" fill="#00F0FF" />
              </svg>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[17px] font-bold text-[#F8FAFC]">
                Cyber Camp
              </span>
              <span className="cc-mono cc-cyan text-[10px] tracking-[0.12em]">
                HUMAN FIREWALL
              </span>
            </span>
          </a>

          <nav className="cc-nav-links" aria-label="Primary Navigation">
            <a href="#platform">Platform</a>
            <a href="#phishing-sims">Phishing Sims</a>
            <a href="#training-library">Training Library</a>
            <a href="#pricing">Pricing</a>
            <Link href="/" className="cc-mono text-xs text-[#00F0FF]">
              Live Scam Scanner ↗
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openModal("demo")}
              className="cc-btn cc-btn-primary cc-btn-sm hidden md:inline-flex"
            >
              Book a Demo
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#24324D] bg-[#0A0F1C] text-[#F8FAFC] md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#24324D] bg-[#162033] py-4 md:hidden">
            <div className="cc-container flex flex-col gap-3 text-sm">
              <a
                href="#platform"
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#24324D] pb-2 text-[#F8FAFC]"
              >
                Platform
              </a>
              <a
                href="#phishing-sims"
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#24324D] pb-2 text-[#F8FAFC]"
              >
                Phishing Sims
              </a>
              <a
                href="#training-library"
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#24324D] pb-2 text-[#F8FAFC]"
              >
                Training Library
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#24324D] pb-2 text-[#F8FAFC]"
              >
                Pricing
              </a>
              <Link
                href="/"
                className="border-b border-[#24324D] pb-2 text-[#00F0FF]"
              >
                Open Live Scam Scanner ↗
              </Link>
              <button
                type="button"
                onClick={() => openModal("demo")}
                className="cc-btn cc-btn-primary cc-btn-full"
              >
                Book a Demo
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="cc-hero" id="platform">
          <div className="cc-container cc-hero-grid">
            <div className="cc-hero-copy">
              <div className="cc-eyebrow">
                <span className="cc-pulse-dot" aria-hidden="true" />
                <span className="cc-mono text-[11px]">
                  HUMAN RISK MANAGEMENT • ZERO-TRUST WORKFORCE
                </span>
              </div>

              <h1 className="cc-hero-title">
                Turn Your Employees Into Your Strongest Firewall
              </h1>

              <p className="cc-hero-subtitle">
                Reduce human-factor breaches with bite-sized security training
                and automated phishing drills that adapt to every role—measuring
                real behavioral risk reduction from day one.
              </p>

              <div className="mb-6 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => openModal("trial")}
                  className="cc-btn cc-btn-primary cc-btn-lg w-full sm:w-auto"
                >
                  Start Free Trial
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                      stroke="#0A0F1C"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <a
                  href="#phishing-sims"
                  className="cc-btn cc-btn-ghost cc-btn-lg w-full sm:w-auto"
                >
                  Explore Phishing Sims
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#94A3B8]">
                <span className="cc-mono">14-DAY FULL WORKSPACE TRIAL</span>
                <span className="text-[#24324D]">•</span>
                <span>Okta, Google &amp; Microsoft 365 SSO ready</span>
              </div>
            </div>

            {/* Live Company Risk Score Dashboard Mockup */}
            <div
              className="cc-hero-mockup"
              aria-label="Interactive Cyber Camp Risk Score Dashboard Preview"
            >
              <div className="cc-mockup-chrome">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#24324D]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#24324D]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#24324D]" />
                </div>
                <span className="cc-mono text-[11px] text-[#94A3B8]">
                  cybercamp.app/human-risk
                </span>
                <span
                  className={`cc-mono rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    isSecure
                      ? "border-[#00F0FF]/45 bg-[#00F0FF]/10 text-[#00F0FF]"
                      : "border-[#24324D] bg-[#162033] text-[#94A3B8]"
                  }`}
                >
                  {isSecure ? "SECURE POSTURE" : "HIGH RISK"}
                </span>
              </div>

              <div className="flex flex-col gap-4 p-4 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="cc-mono mb-1 text-[11px] tracking-[0.08em] text-[#94A3B8]">
                      COMPANY RISK SCORE
                    </p>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="cc-mono text-[40px] leading-none font-bold text-[#F8FAFC]">
                        {isSecure ? "18" : "78"}
                      </span>
                      <span className="cc-mono text-sm text-[#94A3B8]">/ 100</span>
                      <span className="cc-mono cc-cyan rounded-md border border-[#24324D] bg-[#0A0F1C] px-2 py-0.5 text-[11px] font-semibold">
                        {isSecure
                          ? "↓ High (78) → Secure (18)"
                          : "BASELINE • PRE-TRAINING"}
                      </span>
                    </div>
                  </div>

                  <div
                    className="inline-flex gap-1 rounded-lg border border-[#24324D] bg-[#0A0F1C] p-1"
                    role="group"
                    aria-label="Risk Timeline Simulation"
                  >
                    <button
                      type="button"
                      onClick={() => setTimeline("day1")}
                      className={`cc-mono cursor-pointer rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        !isSecure
                          ? "bg-[#00F0FF] text-[#0A0F1C]"
                          : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      Day 1 (High)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeline("day90")}
                      className={`cc-mono cursor-pointer rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        isSecure
                          ? "bg-[#00F0FF] text-[#0A0F1C]"
                          : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      Day 90 (Secure)
                    </button>
                  </div>
                </div>

                {/* Progress Card */}
                <div className="rounded-xl border border-[#24324D] bg-[#0A0F1C] p-4">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                    <span className="font-semibold text-[#F8FAFC]">
                      Risk Reduction Progress
                    </span>
                    <span className="cc-mono cc-cyan text-xs">
                      {isSecure ? "94% Drill Resilience" : "22% Drill Resilience"}
                    </span>
                  </div>
                  <div
                    className="cc-progress-track"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={isSecure ? 82 : 22}
                  >
                    <div
                      className="cc-progress-fill"
                      style={{ width: isSecure ? "82%" : "22%" }}
                    />
                  </div>
                  <div className="cc-mono mt-2 flex flex-wrap justify-between gap-2 text-[10px] text-[#94A3B8]">
                    <span>0 (SECURE)</span>
                    <span>50 (MODERATE)</span>
                    <span>100 (CRITICAL)</span>
                  </div>
                </div>

                {/* Department Bars */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-[#24324D] bg-[#0A0F1C] p-3">
                    <div className="mb-2 flex justify-between text-xs font-semibold">
                      <span>Finance</span>
                      <span className="cc-mono cc-cyan">
                        {isSecure ? "12" : "84"}
                      </span>
                    </div>
                    <div className="mb-2 h-1 overflow-hidden rounded-full bg-[#162033]">
                      <span
                        className="block h-full rounded-full bg-[#00F0FF] transition-all duration-300"
                        style={{ width: isSecure ? "88%" : "18%" }}
                      />
                    </div>
                    <span className="cc-mono block text-[10px] text-[#94A3B8]">
                      {isSecure ? "0/42 clicked BEC lure" : "19/42 clicked lure"}
                    </span>
                  </div>

                  <div className="rounded-lg border border-[#24324D] bg-[#0A0F1C] p-3">
                    <div className="mb-2 flex justify-between text-xs font-semibold">
                      <span>Engineering</span>
                      <span className="cc-mono cc-cyan">
                        {isSecure ? "16" : "69"}
                      </span>
                    </div>
                    <div className="mb-2 h-1 overflow-hidden rounded-full bg-[#162033]">
                      <span
                        className="block h-full rounded-full bg-[#00F0FF] transition-all duration-300"
                        style={{ width: isSecure ? "84%" : "31%" }}
                      />
                    </div>
                    <span className="cc-mono block text-[10px] text-[#94A3B8]">
                      {isSecure ? "98% OAuth MFA pass" : "14% reused token"}
                    </span>
                  </div>

                  <div className="rounded-lg border border-[#24324D] bg-[#0A0F1C] p-3">
                    <div className="mb-2 flex justify-between text-xs font-semibold">
                      <span>Operations</span>
                      <span className="cc-mono cc-cyan">
                        {isSecure ? "24" : "81"}
                      </span>
                    </div>
                    <div className="mb-2 h-1 overflow-hidden rounded-full bg-[#162033]">
                      <span
                        className="block h-full rounded-full bg-[#00F0FF] transition-all duration-300"
                        style={{ width: isSecure ? "76%" : "20%" }}
                      />
                    </div>
                    <span className="cc-mono block text-[10px] text-[#94A3B8]">
                      {isSecure ? "5-min coaching done" : "Training unassigned"}
                    </span>
                  </div>
                </div>

                {/* Telemetry Status */}
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#24324D] bg-[#0A0F1C] px-3.5 py-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#24324D] bg-[#162033]"
                    aria-hidden="true"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 2L20 5.5V11.8C20 17 16.6 21.1 12 22.5C7.4 21.1 4 17 4 11.8V5.5L12 2Z"
                        stroke="#00F0FF"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M9 12L11 14L15.5 9.5"
                        stroke="#00F0FF"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-xs text-[#F8FAFC]">
                      {isSecure
                        ? "2,410 employees completed Q4 Spear-Phish Drill"
                        : "Baseline Assessment: 31% opened simulated lure"}
                    </strong>
                    <span className="block text-[11px] text-[#94A3B8]">
                      {isSecure
                        ? "Mean time to report dropped from 42m to 3m 10s"
                        : "Recommended: Enable automated 5-min coaching trigger"}
                    </span>
                  </div>
                  <span className="cc-mono cc-cyan rounded-full border border-[#00F0FF]/35 px-2 py-0.5 text-[10px] font-bold">
                    LIVE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof & Compliance Strip */}
        <section
          className="border-y border-[#24324D] bg-[#162033] py-8"
          aria-label="Trust Metrics and Security Compliance"
        >
          <div className="cc-container flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex max-w-[220px] items-center gap-3">
                <span className="cc-mono cc-cyan text-[26px] leading-none font-bold">
                  94%
                </span>
                <span className="text-xs leading-snug text-[#94A3B8]">
                  94% reduction in phishing click rates within 90 days
                </span>
              </div>
              <div className="hidden h-8 w-px bg-[#24324D] sm:block" />
              <div className="flex max-w-[210px] items-center gap-3">
                <span className="cc-mono text-[26px] leading-none font-bold text-[#F8FAFC]">
                  4.8m
                </span>
                <span className="text-xs leading-snug text-[#94A3B8]">
                  Average micro-learning completion time
                </span>
              </div>
              <div className="hidden h-8 w-px bg-[#24324D] sm:block" />
              <div className="flex max-w-[210px] items-center gap-3">
                <span className="cc-mono text-[26px] leading-none font-bold text-[#F8FAFC]">
                  3.2x
                </span>
                <span className="text-xs leading-snug text-[#94A3B8]">
                  Faster employee threat reporting to SOC
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {["SOC 2 TYPE II", "ISO 27001", "GDPR READY"].map((badge) => (
                <div
                  key={badge}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#24324D] bg-[#0A0F1C] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC]"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 2L20 5.5V11.8C20 17 16.6 21.1 12 22.5C7.4 21.1 4 17 4 11.8V5.5L12 2Z"
                      stroke="#00F0FF"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M9 12L11.2 14.2L15.5 9.8"
                      stroke="#00F0FF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="cc-mono">{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Column Bento Grid */}
        <section className="py-20" id="phishing-sims">
          <div className="cc-container">
            <div className="mb-12 max-w-[680px]">
              <span className="cc-mono cc-cyan mb-3 block text-[11px] font-semibold tracking-[0.12em]">
                CORE DEFENSE ARCHITECTURE
              </span>
              <h2 className="mb-4 text-[clamp(26px,3vw,36px)] leading-[1.15] font-bold">
                Built to Measure and Eliminate Human Cyber Risk
              </h2>
              <p className="text-base text-[#94A3B8]">
                Replace annual checkbox slide decks with continuous attack
                readiness, just-in-time coaching, and executive risk visibility.
              </p>
            </div>

            <div className="cc-bento-grid">
              <article className="cc-bento-card flex flex-col">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-[#24324D] bg-[#0A0F1C]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M4 6H20V18H4V6Z"
                      stroke="#00F0FF"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4 7L12 13L20 7"
                      stroke="#00F0FF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle cx="19" cy="6" r="2.5" fill="#00F0FF" />
                  </svg>
                </div>
                <span className="cc-mono cc-cyan mb-2 text-[10.5px] tracking-[0.08em]">
                  SIMULATION ENGINE
                </span>
                <h3 className="mb-3 text-xl font-bold">
                  Automated Phishing Simulations
                </h3>
                <p className="mb-6 flex-1 text-[14.5px] text-[#94A3B8]">
                  Launch multi-vector spear-phishing, OAuth consent lures, QR
                  traps, and executive impersonation drills automatically
                  calibrated to each department&apos;s tools.
                </p>
                <div className="flex flex-col gap-2.5 rounded-xl border border-[#24324D] bg-[#0A0F1C] p-4 text-xs text-[#94A3B8]">
                  <div className="flex justify-between">
                    <span className="cc-mono">SSO Re-Auth Lure</span>
                    <span className="cc-mono cc-cyan">2.1% Click Rate</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="cc-mono">Payroll Wire Spoof</span>
                    <span className="cc-mono cc-cyan">96% Reported</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="cc-mono">Cadence</span>
                    <span className="cc-mono">Adaptive Bi-Weekly</span>
                  </div>
                </div>
              </article>

              <article
                className="cc-bento-card flex flex-col"
                id="training-library"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-[#24324D] bg-[#0A0F1C]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="#00F0FF" strokeWidth="1.8" />
                    <path
                      d="M12 7V12L15.5 14"
                      stroke="#00F0FF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <span className="cc-mono cc-cyan mb-2 text-[10.5px] tracking-[0.08em]">
                  JUST-IN-TIME TRAINING
                </span>
                <h3 className="mb-3 text-xl font-bold">
                  5-Minute Micro-Learning Modules
                </h3>
                <p className="mb-6 flex-1 text-[14.5px] text-[#94A3B8]">
                  Trigger engaging, scenario-based 5-minute lessons the moment an
                  employee interacts with a simulated threat—teaching red flags
                  without disrupting workday flow.
                </p>
                <div className="flex flex-col gap-2.5 rounded-xl border border-[#24324D] bg-[#0A0F1C] p-4 text-xs text-[#94A3B8]">
                  <div className="flex justify-between">
                    <span className="cc-mono">Spot Lookalike Domains</span>
                    <span className="cc-mono cc-cyan">04:30</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#162033]">
                    <span className="block h-full w-[91%] rounded-full bg-[#00F0FF]" />
                  </div>
                  <div className="flex justify-between">
                    <span className="cc-mono">Library Depth</span>
                    <span className="cc-mono">140+ Interactive Labs</span>
                  </div>
                </div>
              </article>

              <article className="cc-bento-card flex flex-col">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-[#24324D] bg-[#0A0F1C]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M4 19H20"
                      stroke="#24324D"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M6 15L10.5 10.5L14 13.5L19.5 7.5"
                      stroke="#00F0FF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="19.5" cy="7.5" r="2" fill="#00F0FF" />
                  </svg>
                </div>
                <span className="cc-mono cc-cyan mb-2 text-[10.5px] tracking-[0.08em]">
                  EXECUTIVE TELEMETRY
                </span>
                <h3 className="mb-3 text-xl font-bold">
                  Real-Time Human Risk Analytics
                </h3>
                <p className="mb-6 flex-1 text-[14.5px] text-[#94A3B8]">
                  Track individual and department-level human risk scores in real
                  time, surface repeat high-risk cohorts, and export audit-ready
                  compliance reports in one click.
                </p>
                <div className="flex flex-col gap-2.5 rounded-xl border border-[#24324D] bg-[#0A0F1C] p-4 text-xs text-[#94A3B8]">
                  <div className="flex justify-between">
                    <span className="cc-mono">Org Risk Index</span>
                    <span className="cc-mono cc-cyan">18 / 100 (Secure)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="cc-mono">Audit Export</span>
                    <span className="cc-mono">SOC 2 / ISO Ready</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="cc-mono">SIEM Sync</span>
                    <span className="cc-mono">Splunk • Sentinel</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="pb-20" id="pricing">
          <div className="cc-container">
            <div className="mb-12 max-w-[680px]">
              <span className="cc-mono cc-cyan mb-3 block text-[11px] font-semibold tracking-[0.12em]">
                PREDICTABLE SEAT PRICING
              </span>
              <h2 className="mb-4 text-[clamp(26px,3vw,36px)] leading-[1.15] font-bold">
                Scale Security Culture Across Every Team
              </h2>
              <p className="text-base text-[#94A3B8]">
                Start with a 14-day free workspace trial. No credit card required.
              </p>
            </div>

            <div className="cc-pricing-grid">
              <div className="cc-pricing-card flex flex-col justify-between gap-6">
                <div>
                  <span className="cc-mono text-[11px] tracking-[0.08em] text-[#94A3B8]">
                    GROWTH
                  </span>
                  <h3 className="mt-2 mb-2 text-[22px] font-bold">Team Shield</h3>
                  <p className="mb-5 text-sm text-[#94A3B8]">
                    For scaling startups establishing continuous phishing defense.
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="cc-mono text-4xl font-bold">$4</span>
                    <span className="text-xs text-[#94A3B8]">/ user / mo</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#F8FAFC]">
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Automated monthly phishing drills</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>5-minute micro-learning library</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Google &amp; Microsoft 365 SSO</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Department risk scorecards</li>
                </ul>
                <button
                  type="button"
                  onClick={() => openModal("trial")}
                  className="cc-btn cc-btn-ghost cc-btn-full"
                >
                  Start Free Trial
                </button>
              </div>

              <div className="cc-pricing-card flex flex-col justify-between gap-6 border-[#00F0FF]/50 shadow-[0_24px_48px_-28px_rgba(0,240,255,0.32)]">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="cc-mono cc-cyan text-[11px] tracking-[0.08em]">
                      RECOMMENDED
                    </span>
                    <span className="cc-mono cc-cyan rounded-full border border-[#00F0FF]/45 bg-[#0A0F1C] px-2 py-0.5 text-[10px]">
                      MOST POPULAR
                    </span>
                  </div>
                  <h3 className="mt-2 mb-2 text-[22px] font-bold">
                    Enterprise Camp
                  </h3>
                  <p className="mb-5 text-sm text-[#94A3B8]">
                    Adaptive human-risk scoring with automated just-in-time coaching.
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="cc-mono text-4xl font-bold">$7</span>
                    <span className="text-xs text-[#94A3B8]">/ user / mo</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#F8FAFC]">
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Adaptive AI spear phishing</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Instant micro-coaching triggers</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Outlook &amp; Gmail report button</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>SOC 2 &amp; ISO 27001 evidence exports</li>
                </ul>
                <button
                  type="button"
                  onClick={() => openModal("trial")}
                  className="cc-btn cc-btn-primary cc-btn-full"
                >
                  Start Free Trial
                </button>
              </div>

              <div className="cc-pricing-card flex flex-col justify-between gap-6">
                <div>
                  <span className="cc-mono text-[11px] tracking-[0.08em] text-[#94A3B8]">
                    CUSTOM
                  </span>
                  <h3 className="mt-2 mb-2 text-[22px] font-bold">
                    Global Defense
                  </h3>
                  <p className="mb-5 text-sm text-[#94A3B8]">
                    Dedicated risk architects, SIEM webhooks, and custom simulations.
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="cc-mono text-4xl font-bold">Custom</span>
                    <span className="text-xs text-[#94A3B8]">annual billing</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#F8FAFC]">
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Unlimited global workspaces</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Multi-language custom content</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Splunk, CrowdStrike &amp; Sentinel</li>
                  <li><span className="cc-cyan mr-2 font-bold">✓</span>Dedicated Security Architect</li>
                </ul>
                <button
                  type="button"
                  onClick={() => openModal("demo")}
                  className="cc-btn cc-btn-ghost cc-btn-full"
                >
                  Book a Demo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Conversion Banner */}
        <section className="pb-20">
          <div className="cc-container">
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#24324D] bg-[#162033] p-7 sm:p-10">
              <div className="max-w-[600px]">
                <span className="cc-mono cc-cyan mb-2.5 block text-[11px] tracking-[0.1em]">
                  DEPLOY IN UNDER 15 MINUTES
                </span>
                <h2 className="mb-3 text-[clamp(24px,3vw,32px)] font-bold">
                  Ready to Drop Your Company Risk Score?
                </h2>
                <p className="text-[15px] text-[#94A3B8]">
                  Launch your first phishing baseline drill today or schedule a
                  walkthrough with a Cyber Camp security architect.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openModal("trial")}
                  className="cc-btn cc-btn-primary cc-btn-lg"
                >
                  Start Free Trial
                </button>
                <button
                  type="button"
                  onClick={() => openModal("demo")}
                  className="cc-btn cc-btn-ghost cc-btn-lg"
                >
                  Book a Demo
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Conversion Footer */}
      <footer className="border-t border-[#24324D] bg-[#162033] pt-14 pb-8">
        <div className="cc-container">
          <div className="cc-footer-grid">
            <div>
              <a href="#top" className="cc-brand">
                <span className="cc-brand-mark" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                    <path
                      d="M16 2.5L27 6.8V15.4C27 22.4 22.3 27.9 16 30C9.7 27.9 5 22.4 5 15.4V6.8L16 2.5Z"
                      fill="#0A0F1C"
                      stroke="#00F0FF"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M16 10.5L21.5 20.5H10.5L16 10.5Z"
                      stroke="#F8FAFC"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="16" cy="7.4" r="1.4" fill="#00F0FF" />
                  </svg>
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[17px] font-bold text-[#F8FAFC]">
                    Cyber Camp
                  </span>
                  <span className="cc-mono cc-cyan text-[10px] tracking-[0.12em]">
                    HUMAN RISK MANAGEMENT
                  </span>
                </span>
              </a>
              <p className="mt-4 max-w-[320px] text-sm text-[#94A3B8]">
                Turning every employee into an active layer of organizational
                cyber defense through continuous simulations and micro-learning.
              </p>
              <div className="cc-mono mt-4 inline-flex items-center gap-2 rounded-md border border-[#24324D] bg-[#0A0F1C] px-2.5 py-1.5 text-[11px] text-[#F8FAFC]">
                <span className="cc-pulse-dot" aria-hidden="true" />
                <span>ALL TELEMETRY NODES OPERATIONAL</span>
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-bold">Platform</h4>
              <ul className="space-y-2.5 text-sm text-[#94A3B8]">
                <li><a href="#platform" className="hover:text-[#00F0FF]">Human Risk Score</a></li>
                <li><a href="#phishing-sims" className="hover:text-[#00F0FF]">Phishing Simulations</a></li>
                <li><a href="#training-library" className="hover:text-[#00F0FF]">5-Min Micro-Learning</a></li>
                <li><Link href="/" className="text-[#00F0FF] hover:underline">Live Threat Scanner</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-bold">Solutions</h4>
              <ul className="space-y-2.5 text-sm text-[#94A3B8]">
                <li><a href="#phishing-sims" className="hover:text-[#00F0FF]">BEC &amp; Executive Fraud</a></li>
                <li><a href="#training-library" className="hover:text-[#00F0FF]">SOC 2 Workforce Training</a></li>
                <li><Link href="/digital-arrest" className="hover:text-[#00F0FF]">Digital Arrest Defense</Link></li>
                <li><Link href="/qr-scanner" className="hover:text-[#00F0FF]">Quishing QR Inspector</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-bold">Trust &amp; Legal</h4>
              <ul className="space-y-2.5 text-sm text-[#94A3B8]">
                <li><a href="#top" className="hover:text-[#00F0FF]">SOC 2 Type II Report</a></li>
                <li><a href="#top" className="hover:text-[#00F0FF]">ISO 27001 Certification</a></li>
                <li><a href="#top" className="hover:text-[#00F0FF]">GDPR Data Processing</a></li>
                <li><a href="#pricing" className="hover:text-[#00F0FF]">Enterprise Terms</a></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-6 text-xs text-[#94A3B8]">
            <p>© 2026 Cyber Camp Security Inc. All rights reserved.</p>
            <p className="cc-mono">60-30-10 DEEP OBSIDIAN DESIGN SYSTEM</p>
          </div>
        </div>
      </footer>

      {/* Demo / Trial Modal */}
      {modalKind && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0F1C]/80 p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalKind(null);
          }}
        >
          <div className="w-full max-w-[440px] rounded-2xl border border-[#24324D] bg-[#162033] p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <span className="cc-mono cc-cyan mb-1 block text-[10.5px]">
                  {modalKind === "demo"
                    ? "GUIDED WALKTHROUGH"
                    : "WORKSPACE PROVISIONING"}
                </span>
                <h3 className="text-xl font-bold">
                  {modalKind === "demo"
                    ? "Book a Cyber Camp Demo"
                    : "Start Your 14-Day Free Trial"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalKind(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#24324D] bg-[#0A0F1C] text-[#94A3B8]"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-[13px] font-medium">
                <span>Work Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="rounded-lg border border-[#24324D] bg-[#0A0F1C] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00F0FF] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[13px] font-medium">
                <span>Company Size</span>
                <select
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className="rounded-lg border border-[#24324D] bg-[#0A0F1C] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00F0FF] focus:outline-none"
                >
                  <option value="50-250">50 – 250 employees</option>
                  <option value="250-1000">250 – 1,000 employees</option>
                  <option value="1000+">1,000+ employees</option>
                </select>
              </label>
              <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                {modalKind === "demo" ? "Schedule Demo" : "Provision Workspace"}
              </button>
              {submitted && (
                <p className="rounded-lg border border-[#00F0FF]/35 bg-[#0A0F1C] px-3 py-2.5 text-xs text-[#00F0FF]">
                  Request received — workspace details have been queued for {email}.
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
