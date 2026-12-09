"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, History, Loader2, Trash2 } from "lucide-react";
import type { StoredScanRecord } from "@/types/scan";

export default function HistoryPage() {
  const [scans, setScans] = useState<StoredScanRecord[]>([]);
  const [storageMode, setStorageMode] = useState<string>("local-fallback");
  const [loading, setLoading] = useState(true);

  async function handleClear() {
    setLoading(true);
    try {
      await fetch("/api/scans", { method: "DELETE" });
      const res = await fetch("/api/scans");
      const json = (await res.json()) as {
        success: boolean;
        scans?: StoredScanRecord[];
        storage_mode?: string;
      };
      if (json.success && json.scans) {
        setScans(json.scans);
      }
      if (json.storage_mode) {
        setStorageMode(json.storage_mode);
      }
    } finally {
      setLoading(false);
    }
  }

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
          if (json.success && json.scans) {
            setScans(json.scans);
          }
          if (json.storage_mode) {
            setStorageMode(json.storage_mode);
          }
        }
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-lime-400 hover:text-lime-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Analyzer
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-white">
            <History className="h-6 w-6 text-lime-400" />
            Opt-In Scan History
          </h1>
          <p className="text-xs text-neutral-400">
            Active storage backend:{" "}
            <span className="font-mono text-lime-300">{storageMode}</span> • Only
            scans where you checked &ldquo;Save redacted summary&rdquo; appear here.
          </p>
        </div>

        {storageMode === "local-fallback" && scans.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-300 hover:border-rose-500/40 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Local History
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-neutral-950/60 p-6 text-sm text-neutral-300">
          <Loader2 className="h-4 w-4 animate-spin text-lime-400" />
          <span>Loading saved scans...</span>
        </div>
      ) : scans.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-neutral-950/60 p-8 text-center">
          <p className="text-sm text-neutral-300">No saved scans yet.</p>
          <p className="mt-1 text-xs text-neutral-500">
            Run an analysis on the home page with &ldquo;Save redacted summary to
            history&rdquo; checked to test persistence.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {scans.map((scan) => (
            <div
              key={scan.id}
              className="rounded-xl border border-white/10 bg-neutral-950/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-neutral-900 px-2 py-0.5 font-mono text-[11px] uppercase text-lime-300">
                    {scan.input_type}
                  </span>
                  <span className="text-sm font-semibold text-white">
                    Score: {scan.risk_score}/100 ({scan.risk_level.toUpperCase()})
                  </span>
                  <span className="text-xs text-neutral-400">
                    • {scan.threat_category.replace("_", " ")}
                  </span>
                </div>
                <span className="text-[11px] text-neutral-500">
                  {new Date(scan.created_at).toLocaleString()}
                </span>
              </div>
              <p className="mt-2 font-mono text-xs text-neutral-300">
                {scan.redacted_preview}
              </p>
              <p className="mt-1.5 text-xs text-neutral-400">{scan.why_flagged}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
