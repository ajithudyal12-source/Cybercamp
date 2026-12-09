import { NextResponse } from "next/server";
import {
  moderateReportSchema,
  ruleToggleSchema,
} from "@/lib/validation/stage3-schemas";
import {
  getRulesWithStates,
  listAllReportsForAdmin,
  listAuditLogs,
  moderateCommunityReport,
  toggleRuleState,
} from "@/lib/storage/community-store";
import { listRecentScans } from "@/lib/storage/scan-store";
import { getStorageMode, isSupabaseConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";

async function checkAdminAccess(): Promise<{
  allowed: boolean;
  demoMode: boolean;
}> {
  if (getStorageMode() === "local-fallback" || !isSupabaseConfigured()) {
    return { allowed: true, demoMode: true };
  }

  const supabase = await getSupabaseServerClient();
  const { data: userData } = supabase
    ? await supabase.auth.getUser()
    : { data: { user: null } };

  if (!supabase || !userData.user) {
    return { allowed: false, demoMode: false };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .single();

  return {
    allowed: profile?.role === "admin" || profile?.role === "moderator",
    demoMode: false,
  };
}

export async function GET() {
  try {
    const auth = await checkAdminAccess();
    if (!auth.allowed) {
      return NextResponse.json(
        { success: false, error: "Admin authorization required." },
        { status: 403 }
      );
    }

    const [reports, rules, auditLogs, scanData] = await Promise.all([
      listAllReportsForAdmin(),
      getRulesWithStates(),
      listAuditLogs(),
      listRecentScans(),
    ]);

    const riskCounts = { low: 0, moderate: 0, high: 0, critical: 0 };
    for (const s of scanData.scans) {
      riskCounts[s.risk_level] += 1;
    }

    return NextResponse.json({
      success: true,
      demo_admin_mode: auth.demoMode,
      storage_mode: scanData.storage_mode,
      analytics: {
        total_saved_scans: scanData.scans.length,
        risk_counts: riskCounts,
        pending_reports: reports.filter((r) => r.status === "pending").length,
        approved_alerts: reports.filter((r) => r.status === "approved").length,
        active_rules: rules.filter((r) => r.active).length,
        total_rules: rules.length,
      },
      reports,
      rules,
      audit_logs: auditLogs,
    });
  } catch (error) {
    console.error("[/api/admin/overview GET] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load admin overview." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await checkAdminAccess();
    if (!auth.allowed) {
      return NextResponse.json(
        { success: false, error: "Admin authorization required." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid admin action payload." },
        { status: 400 }
      );
    }

    if ("report_id" in body) {
      const parsed = moderateReportSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: "Invalid moderation payload." },
          { status: 400 }
        );
      }
      const updated = await moderateCommunityReport(parsed.data);
      if (!updated) {
        return NextResponse.json(
          { success: false, error: "Report not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, report: updated });
    }

    if ("rule_code" in body) {
      const parsed = ruleToggleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: "Invalid rule toggle payload." },
          { status: 400 }
        );
      }
      const rules = await toggleRuleState(
        parsed.data.rule_code,
        parsed.data.active
      );
      return NextResponse.json({ success: true, rules });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported admin action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[/api/admin/overview PATCH] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to apply admin action." },
      { status: 500 }
    );
  }
}
