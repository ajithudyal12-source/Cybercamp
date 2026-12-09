"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Gamepad2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { SIMULATOR_SCENARIOS } from "@/lib/data/learning-content";
import { cn } from "@/lib/utils";

export default function SimulatorPage() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [scoreSaved, setScoreSaved] = useState(false);

  const current = SIMULATOR_SCENARIOS[index];
  const userChoice = answers[current.id];
  const hasAnswered = userChoice !== undefined;
  const isCorrect = hasAnswered && userChoice === current.isScam;

  const answeredCount = Object.keys(answers).length;
  const correctCount = SIMULATOR_SCENARIOS.filter(
    (s) => answers[s.id] !== undefined && answers[s.id] === s.isScam
  ).length;

  function recordChoice(choiceIsScam: boolean) {
    if (hasAnswered) return;
    const next = { ...answers, [current.id]: choiceIsScam };
    setAnswers(next);

    if (Object.keys(next).length === SIMULATOR_SCENARIOS.length) {
      const finalScore = SIMULATOR_SCENARIOS.filter(
        (s) => next[s.id] === s.isScam
      ).length;
      try {
        localStorage.setItem(
          "cybercamp_simulator_score",
          JSON.stringify({
            correct: finalScore,
            total: SIMULATOR_SCENARIOS.length,
            updatedAt: new Date().toISOString(),
          })
        );
        setScoreSaved(true);
      } catch {
        // Ignore storage restriction
      }
    }
  }

  function resetSimulator() {
    setAnswers({});
    setIndex(0);
    setScoreSaved(false);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-300">
            <Gamepad2 className="h-3.5 w-3.5" />
            Interactive Scam Simulator
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Spot the Scam Before You Click
          </h1>
          <p className="text-xs text-neutral-400 sm:text-sm">
            Evaluate realistic SMS, WhatsApp Digital Arrest, and APK scenarios.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-neutral-950 px-3.5 py-2 text-xs">
            Score:{" "}
            <span className="font-bold text-lime-300">
              {correctCount}/{SIMULATOR_SCENARIOS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={resetSimulator}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* Progress Dots */}
      <div className="flex gap-2">
        {SIMULATOR_SCENARIOS.map((sc, i) => {
          const ans = answers[sc.id];
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "h-2.5 flex-1 rounded-full transition",
                i === index
                  ? "bg-lime-400"
                  : ans === undefined
                    ? "bg-neutral-900"
                    : ans === sc.isScam
                      ? "bg-emerald-500"
                      : "bg-rose-500"
              )}
              aria-label={`Scenario ${i + 1}`}
            />
          );
        })}
      </div>

      {/* Scenario Card */}
      <div className="space-y-5 rounded-2xl border border-white/10 bg-neutral-950/75 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-xs">
          <span className="rounded-full bg-neutral-900 px-2.5 py-1 font-medium text-lime-300">
            Scenario {index + 1} of {SIMULATOR_SCENARIOS.length} •{" "}
            {current.channel}
          </span>
          <span className="font-mono text-neutral-400">
            From: {current.sender}
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#050608] p-4 text-sm leading-relaxed text-white">
          {current.message}
        </div>

        {!hasAnswered ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => recordChoice(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
            >
              <ShieldAlert className="h-4 w-4" />
              Fraudulent / Scam
            </button>
            <button
              type="button"
              onClick={() => recordChoice(false)}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <ShieldCheck className="h-4 w-4" />
              Genuine / Safe
            </button>
          </div>
        ) : (
          <div
            className={cn(
              "space-y-3 rounded-xl border p-4",
              isCorrect
                ? "border-emerald-500/40 bg-emerald-950/25"
                : "border-rose-500/40 bg-rose-950/25"
            )}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <span>Correct! ({current.category})</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-400" />
                  <span>
                    Not quite — this is{" "}
                    {current.isScam ? "a Scam" : "Genuine"} ({current.category})
                  </span>
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed text-neutral-100">
              {current.explanation}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {current.indicators.map((ind) => (
                <span
                  key={ind}
                  className="rounded-md bg-neutral-950/90 px-2 py-1 text-[11px] text-neutral-300 ring-1 ring-white/15"
                >
                  • {ind}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-neutral-300 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-neutral-400">
            Completed: {answeredCount}/{SIMULATOR_SCENARIOS.length}
            {scoreSaved ? " (Saved to Dashboard)" : ""}
          </span>
          <button
            type="button"
            disabled={index === SIMULATOR_SCENARIOS.length - 1}
            onClick={() =>
              setIndex((i) => Math.min(SIMULATOR_SCENARIOS.length - 1, i + 1))
            }
            className="rounded-lg bg-lime-400 px-3.5 py-1.5 text-xs font-semibold text-black disabled:opacity-40"
          >
            Next Scenario
          </button>
        </div>
      </div>
    </div>
  );
}
