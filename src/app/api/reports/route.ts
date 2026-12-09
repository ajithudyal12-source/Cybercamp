import { NextResponse } from "next/server";
import { createScamReportSchema } from "@/lib/validation/stage3-schemas";
import {
  listApprovedAlerts,
  submitCommunityReport,
} from "@/lib/storage/community-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function GET() {
  try {
    const alerts = await listApprovedAlerts();
    return NextResponse.json({ success: true, reports: alerts });
  } catch (error) {
    console.error("[/api/reports GET] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to load community reports." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`reports-post:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many report submissions. Please wait." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = createScamReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid report input.",
        },
        { status: 400 }
      );
    }

    const saved = await submitCommunityReport(parsed.data);
    return NextResponse.json({
      success: true,
      report: saved.report,
      storage_mode: saved.storage_mode,
    });
  } catch (error) {
    console.error("[/api/reports POST] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to submit scam report." },
      { status: 500 }
    );
  }
}
