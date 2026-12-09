"use client";

import { useRef, useState } from "react";
import {
  Loader2,
  Mic,
  MicOff,
  Radio,
  ScanSearch,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { ScanResult } from "@/types/scan";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function LiveCallDetector() {
  const [listening, setListening] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [liveResult, setLiveResult] = useState<ScanResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  async function scanTranscript(text: string) {
    if (text.trim().length < 8) {
      setNotice("Please enter or record at least 8 characters of call text.");
      return;
    }
    setNotice(null);
    setAnalyzing(true);
    try {
      const res = await fetch("/api/analyze/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text, save_history: false }),
      });
      const json = (await res.json()) as {
        success: boolean;
        result?: ScanResult;
      };
      if (json.success && json.result) {
        setLiveResult(json.result);
      }
    } catch {
      // Ignore transient network errors during live polling
    } finally {
      setAnalyzing(false);
    }
  }

  function startMicMonitor() {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec) {
      setNotice(
        "Live browser speech recognition is unavailable in this browser. Use 'Simulate Speakerphone Call' or type/paste spoken phrases below."
      );
      return;
    }

    setNotice(null);
    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";

    rec.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + " ";
      }
      const trimmed = combined.trim();
      setTranscript(trimmed);
      void scanTranscript(trimmed);
    };

    rec.onerror = () => {
      setListening(false);
      setNotice("Microphone permission denied or stopped.");
    };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }

  function stopMicMonitor() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  function simulateCall() {
    const sample =
      "Hello, I am Inspector Sharma from Mumbai Police CBI Cyber Cell. Your Aadhaar is linked to a seized FedEx parcel containing drugs. You are under digital arrest—keep your video camera on, do not inform your family, and transfer Rs 50,000 to RBI safe account for verification.";
    setTranscript(sample);
    setNotice("Simulated transcript loaded. Click 'Analyze Call Transcript' to scan.");
  }

  return (
    <section className="cyber-panel-3d space-y-4 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-cyan-400">
            <Radio className="h-4 w-4" />
            <h2 className="text-base font-bold text-white">
              Live Speakerphone Call Scam Monitor
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Transcribes audio locally via Web Speech API and flags Digital
            Arrest intimidation cues in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={simulateCall}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/50"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Simulate Speakerphone Call
          </button>

          {!listening ? (
            <button
              type="button"
              onClick={startMicMonitor}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Mic className="h-3.5 w-3.5" />
              Start Live Mic Check
            </button>
          ) : (
            <button
              type="button"
              onClick={stopMicMonitor}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-400"
            >
              <MicOff className="h-3.5 w-3.5" />
              Stop Listening
            </button>
          )}
        </div>
      </div>

      {notice && <p className="text-xs text-amber-300">{notice}</p>}

      <textarea
        rows={3}
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        placeholder="Live call transcript appears here—or type what the caller is saying..."
        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
      />

      <div className="flex justify-end">
        <button
          type="button"
          disabled={analyzing}
          onClick={() => void scanTranscript(transcript)}
          className="inline-flex min-w-[192px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
        >
          {analyzing ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Analyzing Call...</span>
            </>
          ) : (
            <>
              <ScanSearch className="h-3.5 w-3.5" />
              <span>Analyze Call Transcript</span>
            </>
          )}
        </button>
      </div>

      {liveResult && (
        <div
          className={`rounded-xl border p-4 text-xs ${
            liveResult.risk_score >= 50
              ? "border-rose-500/50 bg-rose-950/35 text-rose-100"
              : "border-emerald-500/35 bg-emerald-950/20 text-emerald-100"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-bold">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              Live Risk Score: {liveResult.risk_score}/100 (
              {liveResult.threat_category.replace("_", " ").toUpperCase()})
            </span>
            <span>{liveResult.findings.length} warning cues detected</span>
          </div>
          <p className="mt-1.5">{liveResult.why_flagged}</p>
        </div>
      )}
    </section>
  );
}
