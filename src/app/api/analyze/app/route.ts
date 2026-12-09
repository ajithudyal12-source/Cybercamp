import { NextResponse } from "next/server";
import { analyzeAppSchema } from "@/lib/validation/scan-schemas";
import { analyzeApplicationProfile } from "@/services/engine/app-analyzer";
import { saveScanResult } from "@/lib/storage/scan-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`analyze-app:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many app analysis requests. Please wait a moment.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = analyzeAppSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid application details.",
        },
        { status: 400 }
      );
    }

    const result = await analyzeApplicationProfile(parsed.data);

    if (parsed.data.save_history) {
      const summaryText = `${parsed.data.app_name} (${parsed.data.package_name}) via ${parsed.data.install_source}`;
      const persistence = await saveScanResult(result, summaryText);
      result.saved = persistence.saved;
      result.storage_mode = persistence.storage_mode;
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("[/api/analyze/app] error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to analyze application profile right now.",
      },
      { status: 500 }
    );
  }
}
