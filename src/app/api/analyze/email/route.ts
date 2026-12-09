import { NextResponse } from "next/server";
import { analyzeEmailSchema } from "@/lib/validation/scan-schemas";
import { analyzeEmailMessage } from "@/services/engine/email-analyzer";
import { saveScanResult } from "@/lib/storage/scan-store";
import { getRulesWithStates } from "@/lib/storage/community-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`analyze-email:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many email scan requests. Please wait a moment.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = analyzeEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid email payload.",
        },
        { status: 400 }
      );
    }

    const ruleStates = await getRulesWithStates();
    const disabledRules = new Set(
      ruleStates.filter((r) => !r.active).map((r) => r.rule_code)
    );

    const result = await analyzeEmailMessage(parsed.data, { disabledRules });

    if (parsed.data.save_history) {
      const previewSource = `Email [${parsed.data.subject || "No Subject"}] from ${parsed.data.sender_email || "Unknown"}: ${parsed.data.body}`;
      const persistence = await saveScanResult(result, previewSource);
      result.saved = persistence.saved;
      result.storage_mode = persistence.storage_mode;
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("[/api/analyze/email] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to analyze email right now." },
      { status: 500 }
    );
  }
}
