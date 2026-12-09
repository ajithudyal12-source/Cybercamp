"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  LifeBuoy,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import {
  EMERGENCY_PLAYBOOKS,
  LEARNING_MODULES,
} from "@/lib/data/learning-content";
import { cn } from "@/lib/utils";

export default function LearningPage() {
  const [selectedPlaybookId, setSelectedPlaybookId] = useState(
    EMERGENCY_PLAYBOOKS[0].id
  );

  const activePlaybook =
    EMERGENCY_PLAYBOOKS.find((p) => p.id === selectedPlaybookId) ??
    EMERGENCY_PLAYBOOKS[0];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <section className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-300">
          <BookOpen className="h-3.5 w-3.5" />
          Awareness Hub &amp; Incident Triage
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Cyber Awareness Learning Hub
        </h1>
        <p className="text-xs text-neutral-300 sm:text-sm">
          Short practical lessons on phishing, digital arrest scams, UPI collect
          frauds, and malicious Android APKs.
        </p>
      </section>

      {/* Learning Cards */}
      <section className="grid gap-4 md:grid-cols-2">
        {LEARNING_MODULES.map((mod) => (
          <article
            key={mod.id}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-neutral-950/70 p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-lime-400/15 px-2.5 py-0.5 font-semibold text-lime-300">
                  {mod.category}
                </span>
                <span className="text-neutral-400">{mod.readTime}</span>
              </div>
              <h2 className="mt-3 text-base font-bold text-white">{mod.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                {mod.summary}
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-neutral-400">
                {mod.redFlags.map((rf) => (
                  <li key={rf} className="flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    <span>{rf}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-3 text-xs text-emerald-200">
              <span className="font-semibold">Golden Rule: </span>
              {mod.goldenRule}
            </div>
          </article>
        ))}
      </section>

      {/* What Should I Do Now? Triage Wizard */}
      <section className="space-y-4 rounded-2xl border border-rose-500/30 bg-neutral-950/80 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-rose-400">
              <LifeBuoy className="h-5 w-5" />
              <h2 className="text-lg font-bold text-white">
                What Should I Do Now? — Incident Response Assistant
              </h2>
            </div>
            <p className="mt-1 text-xs text-neutral-300">
              Select what happened to get an immediate step-by-step containment
              checklist.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-500/40">
            <PhoneCall className="h-3.5 w-3.5" />
            <span>India Cyber Fraud Helpline: 1930</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {EMERGENCY_PLAYBOOKS.map((pb) => (
            <button
              key={pb.id}
              type="button"
              onClick={() => setSelectedPlaybookId(pb.id)}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
                selectedPlaybookId === pb.id
                  ? "border-lime-400 bg-lime-400/15 text-lime-200"
                  : "border-white/15 bg-[#050608] text-neutral-300 hover:border-white/25"
              )}
            >
              {pb.title}
            </button>
          ))}
        </div>

        <div className="space-y-3 rounded-xl border border-white/10 bg-[#050608]/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-lime-400" />
              {activePlaybook.title}
            </h3>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
              {activePlaybook.urgency}
            </span>
          </div>
          <ol className="space-y-2">
            {activePlaybook.steps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-neutral-100"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
