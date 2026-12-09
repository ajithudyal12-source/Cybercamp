"use client";

import { useRef, useState } from "react";
import JSZip from "jszip";
import {
  AlertCircle,
  CheckCircle2,
  FileCode2,
  Loader2,
  ScanSearch,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";
import type { AppInstallSource, ScanResult } from "@/types/scan";
import { ANDROID_PERMISSION_CATALOG } from "@/services/engine/app-analyzer";
import { parseAndroidManifestBuffer } from "@/lib/apk/axml-parser";
import { ScanReport } from "@/components/analyzer/scan-report";
import { cn } from "@/lib/utils";

const APP_PRESETS: Array<{
  label: string;
  app_name: string;
  package_name: string;
  developer_name: string;
  install_source: AppInstallSource;
  permissions: string[];
}> = [
  {
    label: "WhatsApp e-Challan APK (High Risk)",
    app_name: "Traffic eChallan Verify",
    package_name: "com.echallan.verify.apk",
    developer_name: "Unknown",
    install_source: "whatsapp_telegram",
    permissions: [
      "BIND_ACCESSIBILITY_SERVICE",
      "READ_SMS",
      "RECEIVE_SMS",
      "SYSTEM_ALERT_WINDOW",
      "REQUEST_INSTALL_PACKAGES",
    ],
  },
  {
    label: "Predatory Instant Loan App",
    app_name: "FastCash KYC Loan",
    package_name: "com.fastcash.kyc.loan",
    developer_name: "FastCash FinTech",
    install_source: "third_party_store",
    permissions: ["READ_CONTACTS", "READ_SMS", "CAMERA", "RECORD_AUDIO"],
  },
  {
    label: "Official Banking App (Low Risk)",
    app_name: "HDFC Bank MobileBanking",
    package_name: "com.snapwork.hdfc",
    developer_name: "HDFC Bank Ltd.",
    install_source: "google_play",
    permissions: ["CAMERA", "ACCESS_FINE_LOCATION"],
  },
];

async function computeSha256Hex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function AppCheckerPage() {
  const [appName, setAppName] = useState("");
  const [packageName, setPackageName] = useState("");
  const [developerName, setDeveloperName] = useState("");
  const [installSource, setInstallSource] =
    useState<AppInstallSource>("google_play");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [apkHash, setApkHash] = useState<string>("");
  const [apkFileName, setApkFileName] = useState<string>("");
  const [apkFileSize, setApkFileSize] = useState<number | undefined>(undefined);
  const [manifestNotice, setManifestNotice] = useState<string | null>(null);
  const [autoRunPreset, setAutoRunPreset] = useState(false);
  const [hashing, setHashing] = useState(false);
  const [saveHistory, setSaveHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  function togglePermission(perm: string) {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  }

  async function runAppAnalysis(override?: {
    app_name: string;
    package_name: string;
    developer_name: string;
    install_source: AppInstallSource;
    requested_permissions: string[];
  }) {
    const target = override ?? {
      app_name: appName,
      package_name: packageName,
      developer_name: developerName,
      install_source: installSource,
      requested_permissions: permissions,
    };

    if (target.app_name.trim().length < 2) {
      setError("Please enter the application name (at least 2 characters).");
      return;
    }
    if (target.package_name.trim().length < 3) {
      setError("Please enter a package ID (e.g., com.example.app).");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze/app", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...target,
          apk_sha256: apkHash.trim() || undefined,
          apk_file_name: apkFileName || undefined,
          apk_file_size_bytes: apkFileSize,
          save_history: saveHistory,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        result?: ScanResult;
        error?: string;
      };
      if (!res.ok || !json.success || !json.result) {
        setError(json.error ?? "Unable to analyze application profile.");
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
      setError("Network error while analyzing application profile.");
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(preset: (typeof APP_PRESETS)[number]) {
    setError(null);
    setAppName(preset.app_name);
    setPackageName(preset.package_name);
    setDeveloperName(preset.developer_name);
    setInstallSource(preset.install_source);
    setPermissions(preset.permissions);
    if (autoRunPreset) {
      void runAppAnalysis({
        app_name: preset.app_name,
        package_name: preset.package_name,
        developer_name: preset.developer_name,
        install_source: preset.install_source,
        requested_permissions: preset.permissions,
      });
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setManifestNotice(null);
    setHashing(true);
    try {
      const hex = await computeSha256Hex(file);
      setApkHash(hex);
      setApkFileName(file.name);
      setApkFileSize(file.size);
      if (!appName) {
        setAppName(file.name.replace(/\.apk$/i, ""));
      }

      // Auto-extract AndroidManifest.xml inside browser ZIP without server upload
      try {
        const zip = await JSZip.loadAsync(file);
        const manifestEntry = zip.file("AndroidManifest.xml");
        if (manifestEntry) {
          const manifestBuffer = await manifestEntry.async("arraybuffer");
          const parsed = parseAndroidManifestBuffer(manifestBuffer);
          if (parsed.packageName && !packageName) {
            setPackageName(parsed.packageName);
          }
          if (parsed.permissions.length > 0) {
            setPermissions((prev) =>
              Array.from(new Set([...prev, ...parsed.permissions]))
            );
          }
          setManifestNotice(
            `Auto-extracted AndroidManifest.xml (${parsed.stringsCount} strings): found ${parsed.permissions.length} permissions${parsed.packageName ? ` and package '${parsed.packageName}'` : ""}.`
          );
        } else {
          setManifestNotice(
            "SHA-256 computed locally. No AndroidManifest.xml found in archive."
          );
        }
      } catch {
        setManifestNotice("SHA-256 computed locally in browser.");
      }
    } catch {
      setError("Failed to inspect APK file in browser.");
    } finally {
      setHashing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await runAppAnalysis();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <section className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <Smartphone className="h-3.5 w-3.5" />
          Malicious Application &amp; APK Manifest Checker
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Application Security &amp; Permission Analyzer
        </h1>
        <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
          Evaluate suspicious Android apps by installation source, package ID, and
          dangerous permission combinations. Optional APK files are hashed and
          manifest-inspected locally in your browser (never uploaded or executed).
        </p>
      </section>

      <div className="cyber-panel-3d rounded-2xl p-5 sm:p-6">
        <div className="mb-4 space-y-2 rounded-xl border border-white/10/80 bg-[#050608]/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-lime-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Presentation Demo Kit (Select app profile):</span>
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
          <div className="flex flex-wrap gap-2">
            {APP_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-lg border border-white/15 bg-[#050608]/80 px-2.5 py-1.5 text-xs text-neutral-300 hover:border-lime-400/50 hover:text-lime-300"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-300">
                Application Name
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g. SBI KYC Update"
                className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-300">
                Package ID
              </label>
              <input
                type="text"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                placeholder="e.g. com.example.app"
                className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 font-mono text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-300">
                Developer / Publisher
              </label>
              <input
                type="text"
                value={developerName}
                onChange={(e) => setDeveloperName(e.target.value)}
                placeholder="e.g. HDFC Bank Ltd. or Unknown"
                className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-300">
                Installation Source
              </label>
              <select
                value={installSource}
                onChange={(e) =>
                  setInstallSource(e.target.value as AppInstallSource)
                }
                className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
              >
                <option value="google_play">Google Play Store</option>
                <option value="apple_app_store">Apple App Store</option>
                <option value="official_website">Official Company Website</option>
                <option value="third_party_store">Third-Party App Store</option>
                <option value="whatsapp_telegram">
                  WhatsApp / Telegram Forwarded APK
                </option>
                <option value="unknown_apk">Unknown Website / Direct APK</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-neutral-300">
              Requested Permissions ({permissions.length} selected)
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {ANDROID_PERMISSION_CATALOG.map((item) => {
                const selected = permissions.includes(item.permission);
                return (
                  <button
                    key={item.permission}
                    type="button"
                    onClick={() => togglePermission(item.permission)}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-3 text-left transition",
                      selected
                        ? "border-lime-400/60 bg-lime-400/10"
                        : "border-white/10 bg-[#050608]/70 hover:border-white/15"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                          item.risk === "critical"
                            ? "bg-rose-500/20 text-rose-300"
                            : item.risk === "high"
                              ? "bg-orange-500/20 text-orange-300"
                              : item.risk === "medium"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-neutral-900 text-neutral-300"
                        )}
                      >
                        {item.risk}
                      </span>
                    </div>
                    <span className="mt-1 font-mono text-[10px] text-lime-300/80">
                      {item.permission}
                    </span>
                    <span className="mt-1 text-[11px] text-neutral-400">
                      {item.reason}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Client-Side APK SHA-256 Hashing */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-[#050608]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-100">
              <FileCode2 className="h-4 w-4 text-lime-400" />
              <span>Optional: Client-Side APK SHA-256 Hash Check</span>
            </div>
            <p className="text-[11px] text-neutral-400">
              Select an `.apk` file to compute its SHA-256 and auto-extract
              <code> AndroidManifest.xml</code> permissions locally in your
              browser (binary is never uploaded to the server).
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept=".apk,.zip,.bin"
                onChange={handleFileSelect}
                className="text-xs text-neutral-300 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-lime-300 hover:file:bg-neutral-800"
              />
              {hashing && (
                <span className="text-xs text-lime-300">
                  Hashing &amp; extracting manifest...
                </span>
              )}
            </div>
            {manifestNotice && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{manifestNotice}</span>
              </p>
            )}
            <input
              type="text"
              value={apkHash}
              onChange={(e) => setApkHash(e.target.value)}
              placeholder="Optional 64-character SHA-256 hex digest"
              className="w-full rounded-lg border border-white/15 bg-neutral-950 px-3 py-1.5 font-mono text-xs text-neutral-100 focus:border-lime-400 focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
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
              <span>Save redacted summary to history (privacy opt-in)</span>
            </label>

            <button
              type="submit"
              disabled={loading || hashing}
              className="inline-flex min-w-[192px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-black shadow-lg shadow-lime-400/15 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Evaluating App...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" />
                  <span>Analyze App Risk</span>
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
