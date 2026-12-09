"use client";

import { useRef, useState } from "react";
import jsQR from "jsqr";
import {
  AlertCircle,
  Loader2,
  QrCode,
  ScanSearch,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import type { ScanResult } from "@/types/scan";
import { ScanReport } from "@/components/analyzer/scan-report";

const QR_PRESETS = [
  {
    label: "Fake UPI Refund QR Trap",
    badge: "UPI Fraud",
    payload:
      "upi://pay?pa=refund-desk@okaxis&pn=RBI%20Refund%20Cell&am=4999&tn=Scan%20to%20receive%20cashback%20refund",
  },
  {
    label: "Fake Electricity Bill UPI QR",
    badge: "High Risk",
    payload:
      "upi://pay?pa=power-kyc@okicici&pn=Electricity%20Verification&am=2500&tn=Urgent%20kyc%20verification%20fee",
  },
  {
    label: "Phishing URL QR ('Quishing')",
    badge: "Phishing",
    payload: "http://sbi-kyc-update-alert.xyz/verify",
  },
  {
    label: "Malicious APK Download QR",
    badge: "APK Drop",
    payload: "http://198.51.100.24/echallan_verify.apk",
  },
  {
    label: "Legitimate Coffee Shop Merchant UPI",
    badge: "Safe Control",
    payload:
      "upi://pay?pa=campuscoffee@icici&pn=Campus%20Cafe&am=60&mc=5814&tn=Coffee",
  },
];

async function decodeQrImageFile(file: File): Promise<string | null> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read QR image."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image format."));
    image.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const decoded = jsQR(imageData.data, imageData.width, imageData.height);
  return decoded?.data ?? null;
}

export default function QrScannerPage() {
  const [payload, setPayload] = useState("");
  const [autoRunPreset, setAutoRunPreset] = useState(false);
  const [decoding, setDecoding] = useState(false);
  const [decodeMsg, setDecodeMsg] = useState<string | null>(null);
  const [saveHistory, setSaveHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  async function analyzePayload(textPayload: string) {
    if (textPayload.trim().length < 2) {
      setError("Please enter or decode a QR payload before analyzing.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: textPayload, save_history: saveHistory }),
      });
      const json = (await res.json()) as {
        success: boolean;
        result?: ScanResult;
        error?: string;
      };
      if (!res.ok || !json.success || !json.result) {
        setError(json.error ?? "Unable to analyze QR payload.");
        return;
      }
      setResult(json.result);
      requestAnimationFrame(() => {
        reportRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      });
    } catch {
      setError("Network error while analyzing QR payload.");
    } finally {
      setLoading(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setDecodeMsg(null);
    setDecoding(true);
    try {
      const decoded = await decodeQrImageFile(file);
      if (!decoded) {
        setError("No QR code found in that image. Try a clearer crop.");
        return;
      }
      setPayload(decoded);
      if (autoRunPreset) {
        setDecodeMsg("QR decoded locally in browser. Running fraud inspection...");
        await analyzePayload(decoded);
      } else {
        setDecodeMsg(
          "QR decoded locally in browser. Click 'Analyze QR Payload' below to inspect."
        );
      }
    } catch {
      setError("Unable to decode the selected image.");
    } finally {
      setDecoding(false);
    }
  }

  function applyPreset(preset: (typeof QR_PRESETS)[number]) {
    setError(null);
    setDecodeMsg(null);
    setPayload(preset.payload);
    if (autoRunPreset) {
      void analyzePayload(preset.payload);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void analyzePayload(payload);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <section className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-300">
          <QrCode className="h-3.5 w-3.5" />
          QR Code (&ldquo;Quishing&rdquo;) &amp; UPI Payment Trap Inspector
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Inspect QR Codes Before Scanning With Your Payment App
        </h1>
        <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
          Upload any QR image (decoded 100% locally in your browser via{" "}
          <code>jsQR</code>) or paste a UPI/QR payload to reveal hidden outgoing
          payment debits and phishing links before money leaves your account.
        </p>
      </section>

      <div className="cyber-panel-3d space-y-5 rounded-2xl p-5 sm:p-6">
        <div className="space-y-2 rounded-xl border border-white/10/80 bg-[#050608]/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-lime-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Presentation Demo Kit (Select QR preset):</span>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-neutral-300">
              <input
                type="checkbox"
                checked={autoRunPreset}
                onChange={(e) => setAutoRunPreset(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-white/25 bg-neutral-950 accent-lime-400"
              />
              <Zap className="h-3 w-3 text-amber-400" />
              <span>1-Click Auto-Analyze</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QR_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15/80 bg-neutral-950/90 px-2.5 py-1 text-[11px] text-neutral-100 transition hover:border-lime-400/60 hover:text-lime-200"
              >
                <span>{p.label}</span>
                <span className="rounded bg-neutral-900 px-1.5 py-0.5 text-[9px] text-lime-300">
                  {p.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-lime-400/35 bg-[#050608]/75 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Upload className="h-4 w-4 text-lime-400" />
            <span>Upload QR Code Image (PNG / JPG / WebP)</span>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="mt-2.5 block text-xs text-neutral-300 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-lime-300 hover:file:bg-neutral-800"
          />
          {decoding && (
            <p className="mt-2 text-xs text-lime-300">Decoding QR locally...</p>
          )}
          {decodeMsg && (
            <p className="mt-2 text-xs text-emerald-300">{decodeMsg}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-300">
              Decoded QR Payload or UPI Intent URI
            </label>
            <textarea
              rows={3}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              placeholder="upi://pay?pa=example@bank&pn=Name&am=5000&tn=Refund"
              className="w-full rounded-xl border border-white/15 bg-[#050608]/90 p-3 font-mono text-xs text-white placeholder:text-neutral-500 focus:border-lime-400 focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
              <input
                type="checkbox"
                checked={saveHistory}
                onChange={(e) => setSaveHistory(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 bg-[#050608] accent-lime-400"
              />
              <span>Save redacted summary to history</span>
            </label>

            <button
              type="submit"
              disabled={loading || decoding}
              className="inline-flex min-w-[192px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-black shadow-lg shadow-lime-400/15 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Inspecting QR...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" />
                  <span>Analyze QR Payload</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div ref={reportRef}>
          <ScanReport key={result.id} result={result} />
        </div>
      )}
    </div>
  );
}
