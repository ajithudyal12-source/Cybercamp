import { NextResponse } from "next/server";
import { analyzeTextSchema } from "@/lib/validation/scan-schemas";
import { analyzeSuspiciousText } from "@/services/engine/text-analyzer";
import { saveScanResult } from "@/lib/storage/scan-store";
import { getRulesWithStates } from "@/lib/storage/community-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`analyze-text:${ip}`, 40, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many analysis requests. Please wait a moment and try again.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = analyzeTextSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid text input.",
        },
        { status: 400 }
      );
    }

    const ruleStates = await getRulesWithStates();
    const disabledRules = new Set(
      ruleStates.filter((r) => !r.active).map((r) => r.rule_code)
    );

    const result = await analyzeSuspiciousText(parsed.data.content, {
      disabledRules,
    });

    if (parsed.data.save_history) {
      const persistence = await saveScanResult(result, parsed.data.content);
      result.saved = persistence.saved;
      result.storage_mode = persistence.storage_mode;
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("[/api/analyze/text] error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to analyze text right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
