import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { ScanResult, StoredScanRecord } from "@/types/scan";
import { getStorageMode, isSupabaseConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { createRedactedPreview } from "@/services/engine/normalizer";

const LOCAL_DATA_DIR = path.join(process.cwd(), ".cybercamp-local");
const LOCAL_SCANS_FILE = path.join(LOCAL_DATA_DIR, "scans.json");
const MAX_LOCAL_RECORDS = 50;

function hashInput(rawInput: string): string {
  return createHash("sha256").update(rawInput).digest("hex");
}

async function readLocalScans(): Promise<StoredScanRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_SCANS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredScanRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalScans(records: StoredScanRecord[]): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(
    LOCAL_SCANS_FILE,
    JSON.stringify(records.slice(0, MAX_LOCAL_RECORDS), null, 2),
    "utf8"
  );
}

/**
 * Persists an opt-in scan result using Supabase when configured & authenticated,
 * automatically falling back to local JSON persistence for seamless offline dev.
 */
export async function saveScanResult(
  scan: ScanResult,
  rawInput: string
): Promise<{ saved: boolean; storage_mode: "supabase" | "local-fallback" }> {
  const redactedPreview = createRedactedPreview(rawInput);
  const inputHash = hashInput(rawInput);
  const mode = getStorageMode();

  if (mode === "supabase" && isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseServerClient();
      const { data: userData } = supabase
        ? await supabase.auth.getUser()
        : { data: { user: null } };

      if (supabase && userData.user) {
        const { error: scanError } = await supabase.from("scans").insert({
          id: scan.id,
          user_id: userData.user.id,
          input_type: scan.input_type,
          input_hash: inputHash,
          redacted_preview: redactedPreview,
          risk_score: scan.risk_score,
          risk_level: scan.risk_level,
          threat_category: scan.threat_category,
          confidence: scan.confidence,
          detection_method: scan.detection_method,
          score_breakdown: scan.score_breakdown,
          recommendations: scan.recommendations,
          explanation: scan.why_flagged,
        });

        if (!scanError) {
          if (scan.findings.length > 0) {
            await supabase.from("scan_findings").insert(
              scan.findings.map((f) => ({
                scan_id: scan.id,
                rule_code: f.rule_code,
                name: f.name,
                category: f.category,
                severity: f.severity,
                points: f.points,
                evidence: f.evidence,
                description: f.description,
              }))
            );
          }

          if (scan.input_type === "app" && scan.app_summary) {
            await supabase.from("app_analysis").insert({
              scan_id: scan.id,
              app_name: scan.app_summary.app_name,
              package_name: scan.app_summary.package_name,
              developer_name: scan.app_summary.developer_name,
              install_source: scan.app_summary.install_source,
              permissions: scan.app_summary.requested_permissions,
              metadata: {
                high_risk_permissions: scan.app_summary.high_risk_permissions,
                apk_sha256: scan.app_summary.apk_sha256 ?? null,
                apk_file_name: scan.app_summary.apk_file_name ?? null,
                apk_file_size_bytes: scan.app_summary.apk_file_size_bytes ?? null,
              },
            });
          }

          return { saved: true, storage_mode: "supabase" };
        }
      }
    } catch {
      // Fall back safely to local storage if Supabase fails or user is guest
    }
  }

  const record: StoredScanRecord = {
    id: scan.id,
    input_type: scan.input_type,
    redacted_preview: redactedPreview,
    risk_score: scan.risk_score,
    risk_level: scan.risk_level,
    threat_category: scan.threat_category,
    confidence: scan.confidence,
    findings_count: scan.findings.length,
    score_breakdown: scan.score_breakdown,
    findings: scan.findings,
    why_flagged: scan.why_flagged,
    recommendations: scan.recommendations,
    storage_mode: "local-fallback",
    created_at: scan.created_at,
  };

  const existing = await readLocalScans();
  await writeLocalScans([record, ...existing]);
  return { saved: true, storage_mode: "local-fallback" };
}

export async function listRecentScans(): Promise<{
  scans: StoredScanRecord[];
  storage_mode: "supabase" | "local-fallback";
}> {
  const mode = getStorageMode();

  if (mode === "supabase" && isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseServerClient();
      const { data: userData } = supabase
        ? await supabase.auth.getUser()
        : { data: { user: null } };

      if (supabase && userData.user) {
        const { data, error } = await supabase
          .from("scans")
          .select("*, scan_findings(*)")
          .order("created_at", { ascending: false })
          .limit(30);

        if (!error && data) {
          const mapped: StoredScanRecord[] = data.map((row) => ({
            id: row.id,
            input_type: row.input_type,
            redacted_preview: row.redacted_preview,
            risk_score: row.risk_score,
            risk_level: row.risk_level,
            threat_category: row.threat_category,
            confidence: row.confidence,
            findings_count: Array.isArray(row.scan_findings)
              ? row.scan_findings.length
              : 0,
            score_breakdown: row.score_breakdown,
            findings: row.scan_findings ?? [],
            why_flagged: row.explanation,
            recommendations: row.recommendations ?? [],
            storage_mode: "supabase",
            created_at: row.created_at,
          }));
          return { scans: mapped, storage_mode: "supabase" };
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  const localScans = await readLocalScans();
  return { scans: localScans, storage_mode: "local-fallback" };
}

export async function clearLocalScans(): Promise<void> {
  await writeLocalScans([]);
}
