"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Loader2,
  Printer,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type {
  QuizQuestionClient,
  QuizSubmissionResult,
} from "@/types/community";
import { cn } from "@/lib/utils";

export default function QuizzesPage() {
  const [questions, setQuestions] = useState<QuizQuestionClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [participantName, setParticipantName] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/quiz")
      .then((res) => res.json())
      .then((json: { success: boolean; questions?: QuizQuestionClient[] }) => {
        if (active && json.success && json.questions) {
          setQuestions(json.questions);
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
    setError(null);

    if (Object.keys(answers).length < questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participant_name: participantName,
          answers: Object.entries(answers).map(([question_id, selected_index]) => ({
            question_id,
            selected_index,
          })),
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        result?: QuizSubmissionResult;
        error?: string;
      };
      if (!res.ok || !json.success || !json.result) {
        setError(json.error ?? "Unable to submit quiz.");
        return;
      }
      setResult(json.result);
    } catch {
      setError("Network error while grading quiz.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetry() {
    setAnswers({});
    setResult(null);
    setError(null);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <section className="no-print space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <Award className="h-3.5 w-3.5" />
          CyberCamp Certification Quiz
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Cyber Awareness Quiz &amp; Certificate
        </h1>
        <p className="text-xs text-slate-300 sm:text-sm">
          Score 70% or higher across 8 real-world scam defense questions to
          unlock achievement badges and a printable CyberCamp Awareness
          Certificate.
        </p>
      </section>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
          <span>Loading certification questions...</span>
        </div>
      ) : result ? (
        <div className="space-y-6">
          {/* Certificate Card */}
          {result.passed && result.certificate_code ? (
            <div className="rounded-2xl border-2 border-cyan-400/60 bg-gradient-to-br from-slate-900 via-[#0b172c] to-slate-950 p-6 text-center shadow-2xl sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/15 ring-1 ring-cyan-400/50">
                <ShieldCheck className="h-6 w-6 text-cyan-400" />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">
                Certificate of Cyber Awareness
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {result.participant_name}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-300">
                has successfully completed the CyberCamp Cyber Security
                Awareness Assessment covering Phishing, Digital Arrest Scam
                Defense, UPI Safety, and Malicious App Recognition with a score
                of{" "}
                <strong className="text-cyan-300">
                  {result.score_percent}% ({result.correct_count}/
                  {result.total_questions})
                </strong>
                .
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
                <span>
                  Certificate ID:{" "}
                  <strong className="font-mono text-cyan-300">
                    {result.certificate_code}
                  </strong>
                </span>
                <span>•</span>
                <span>
                  Issued: {new Date(result.issued_at).toLocaleDateString()}
                </span>
              </div>
              <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save Certificate PDF
                </button>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retake Quiz
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-6 text-center">
              <p className="text-lg font-bold text-white">
                Score: {result.score_percent}% ({result.correct_count}/
                {result.total_questions})
              </p>
              <p className="mt-1 text-xs text-amber-200">
                70% is required to earn the certificate. Review the explanations
                below and try again!
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Try Again
              </button>
            </div>
          )}

          {/* Achievements */}
          {result.achievements_unlocked.length > 0 && (
            <div className="no-print flex flex-wrap gap-2">
              {result.achievements_unlocked.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300"
                >
                  <Award className="h-3.5 w-3.5" />
                  {badge}
                </span>
              ))}
            </div>
          )}

          {/* Answer Review */}
          <div className="no-print space-y-3">
            <h3 className="text-sm font-semibold text-white">Answer Review</h3>
            {result.review.map((item, idx) => (
              <div
                key={item.id}
                className={cn(
                  "rounded-xl border p-4 text-xs",
                  item.is_correct
                    ? "border-emerald-500/30 bg-emerald-950/15"
                    : "border-rose-500/30 bg-rose-950/15"
                )}
              >
                <div className="flex items-start gap-2 font-semibold text-white">
                  {item.is_correct ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>
                    Q{idx + 1}. {item.question}
                  </span>
                </div>
                <p className="mt-2 leading-relaxed text-slate-300">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Full Name (Printed on Certificate)
            </label>
            <input
              type="text"
              required
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-cyan-300">
                  <span>Question {idx + 1}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5">
                    {q.category}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-white">
                  {q.question}
                </p>
                <div className="mt-3 grid gap-2">
                  {q.options.map((opt, optIdx) => {
                    const checked = answers[q.id] === optIdx;
                    return (
                      <label
                        key={optIdx}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs transition",
                          checked
                            ? "border-cyan-500 bg-cyan-500/15 text-white"
                            : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                        )}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={checked}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className="text-cyan-500"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Award className="h-4 w-4" />
            )}
            <span>Submit Quiz &amp; Generate Certificate</span>
          </button>
        </form>
      )}
    </div>
  );
}
