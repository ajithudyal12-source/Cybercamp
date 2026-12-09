import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type {
  AuditLogRecord,
  ReportCategory,
  ReportChannel,
  RuleToggleState,
  ScamReportRecord,
} from "@/types/community";
import { createRedactedPreview } from "@/services/engine/normalizer";
import { PHISHING_RULES } from "@/services/engine/rules/phishing-rules";
import { DIGITAL_ARREST_RULES } from "@/services/engine/rules/digital-arrest-rules";
import { getStorageMode, isSupabaseConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const LOCAL_DATA_DIR = path.join(process.cwd(), ".cybercamp-local");
const COMMUNITY_FILE = path.join(LOCAL_DATA_DIR, "community-admin.json");

interface LocalCommunityState {
  reports: ScamReportRecord[];
  audit_logs: AuditLogRecord[];
  disabled_rules: string[];
}

const SEED_REPORTS: ScamReportRecord[] = [
  {
    id: "seed-alert-1",
    category: "digital_arrest",
    channel: "whatsapp",
    indicator: "Fake CBI / FedEx Video Call Threat",
    description:
      "Callers impersonate Mumbai Police or CBI officers claiming an Aadhaar-linked parcel held drugs, ordering victims onto Skype/WhatsApp video custody and demanding verification transfers.",
    status: "approved",
    moderator_notes: "Verified against I4C March 2025 Digital Arrest Advisory.",
    created_at: "2026-12-01T09:30:00.000Z",
  },
  {
    id: "seed-alert-2",
    category: "phishing",
    channel: "sms",
    indicator: "sbi-kyc-update-alert.xyz",
    description:
      "Fake bank SMS threatening account blocking within 2 hours unless KYC and OTP are submitted on an external '.xyz' lookalike domain.",
    status: "approved",
    moderator_notes: "Confirmed phishing domain pattern.",
    created_at: "2026-12-02T14:15:00.000Z",
  },
  {
    id: "seed-alert-3",
    category: "suspicious_app",
    channel: "apk",
    indicator: "eChallan_Verify.apk (WhatsApp Sideload)",
    description:
      "Fake traffic challan APK circulated via messaging groups requesting Accessibility Service and Read SMS permissions to intercept banking OTPs.",
    status: "approved",
    moderator_notes: "Confirmed malicious APK distribution tactic.",
    created_at: "2026-12-04T11:00:00.000Z",
  },
  {
    id: "seed-alert-4",
    category: "upi_fraud",
    channel: "whatsapp",
    indicator: "Fake Refund Collect Request",
    description:
      "Scammers pose as marketplace buyers or support agents sending a UPI collect link claiming the victim must enter their UPI PIN to receive a refund.",
    status: "approved",
    moderator_notes: "Verified UPI collect fraud advisory.",
    created_at: "2026-12-05T16:45:00.000Z",
  },
];

async function readLocalState(): Promise<LocalCommunityState> {
  try {
    const raw = await fs.readFile(COMMUNITY_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalCommunityState>;
    return {
      reports: Array.isArray(parsed.reports) ? parsed.reports : [...SEED_REPORTS],
      audit_logs: Array.isArray(parsed.audit_logs) ? parsed.audit_logs : [],
      disabled_rules: Array.isArray(parsed.disabled_rules)
        ? parsed.disabled_rules
        : [],
    };
  } catch {
    return {
      reports: [...SEED_REPORTS],
      audit_logs: [
        {
          id: "seed-audit-1",
          actor_label: "system-seed",
          action: "Initialized CyberCamp verified threat intelligence advisories",
          created_at: "2026-12-01T09:00:00.000Z",
        },
      ],
      disabled_rules: [],
    };
  }
}

async function writeLocalState(state: LocalCommunityState): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(COMMUNITY_FILE, JSON.stringify(state, null, 2), "utf8");
}

function redactIndicator(raw: string): string {
  return raw
    .replace(/\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g, "[REDACTED_PHONE]")
    .replace(/\s+/g, " ")
    .trim();
}

export async function listApprovedAlerts(): Promise<ScamReportRecord[]> {
  if (getStorageMode() === "supabase" && isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("scam_reports")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(30);
        if (!error && data && data.length > 0) {
          return data as ScamReportRecord[];
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  const state = await readLocalState();
  return state.reports.filter((r) => r.status === "approved");
}

export async function listAllReportsForAdmin(): Promise<ScamReportRecord[]> {
  const state = await readLocalState();
  return state.reports;
}

export async function submitCommunityReport(input: {
  category: ReportCategory;
  channel: ReportChannel;
  indicator: string;
  description: string;
}): Promise<{ report: ScamReportRecord; storage_mode: "supabase" | "local-fallback" }> {
  const safeIndicator = redactIndicator(input.indicator);
  const safeDescription = createRedactedPreview(input.description, 1000);
  const newReport: ScamReportRecord = {
    id: randomUUID(),
    category: input.category,
    channel: input.channel,
    indicator: safeIndicator,
    description: safeDescription,
    status: "pending",
    created_at: new Date().toISOString(),
  };

  if (getStorageMode() === "supabase" && isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseServerClient();
      const { data: userData } = supabase
        ? await supabase.auth.getUser()
        : { data: { user: null } };

      if (supabase) {
        const { error } = await supabase.from("scam_reports").insert({
          id: newReport.id,
          user_id: userData.user?.id ?? null,
          category: newReport.category,
          channel: newReport.channel,
          indicator: newReport.indicator,
          description: newReport.description,
          status: "pending",
        });
        if (!error) {
          return { report: newReport, storage_mode: "supabase" };
        }
      }
    } catch {
      // Fall back to local
    }
  }

  const state = await readLocalState();
  state.reports = [newReport, ...state.reports];
  await writeLocalState(state);
  return { report: newReport, storage_mode: "local-fallback" };
}

export async function moderateCommunityReport(input: {
  report_id: string;
  status: "approved" | "rejected";
  moderator_notes?: string;
}): Promise<ScamReportRecord | null> {
  const state = await readLocalState();
  const idx = state.reports.findIndex((r) => r.id === input.report_id);
  if (idx === -1) return null;

  const updated: ScamReportRecord = {
    ...state.reports[idx],
    status: input.status,
    moderator_notes: input.moderator_notes || `Marked ${input.status} by admin`,
  };
  state.reports[idx] = updated;
  state.audit_logs = [
    {
      id: randomUUID(),
      actor_label: "admin",
      action: `Report ${input.status}: ${updated.indicator}`,
      target_id: updated.id,
      created_at: new Date().toISOString(),
    },
    ...state.audit_logs,
  ].slice(0, 50);

  await writeLocalState(state);
  return updated;
}

export async function getRulesWithStates(): Promise<RuleToggleState[]> {
  const state = await readLocalState();
  const disabled = new Set(state.disabled_rules);

  return [...DIGITAL_ARREST_RULES, ...PHISHING_RULES].map((rule) => ({
    rule_code: rule.rule_code,
    name: rule.name,
    category: rule.category,
    severity: rule.severity,
    points: rule.points,
    active: !disabled.has(rule.rule_code),
  }));
}

export async function toggleRuleState(
  ruleCode: string,
  active: boolean
): Promise<RuleToggleState[]> {
  const state = await readLocalState();
  const disabled = new Set(state.disabled_rules);
  if (active) {
    disabled.delete(ruleCode);
  } else {
    disabled.add(ruleCode);
  }
  state.disabled_rules = Array.from(disabled);
  state.audit_logs = [
    {
      id: randomUUID(),
      actor_label: "admin",
      action: `Rule ${ruleCode} ${active ? "enabled" : "disabled"}`,
      target_id: ruleCode,
      created_at: new Date().toISOString(),
    },
    ...state.audit_logs,
  ].slice(0, 50);
  await writeLocalState(state);
  return getRulesWithStates();
}

export async function listAuditLogs(): Promise<AuditLogRecord[]> {
  const state = await readLocalState();
  return state.audit_logs;
}
