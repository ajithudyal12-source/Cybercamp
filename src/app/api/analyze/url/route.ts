import { NextResponse } from "next/server";
import { analyzeUrlSchema } from "@/lib/validation/scan-schemas";
import { analyzeSuspiciousUrl } from "@/services/engine/text-analyzer";
import { saveScanResult } from "@/lib/storage/scan-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`analyze-url:${ip}`, 40, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many URL scan requests. Please wait a moment and try again.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = analyzeUrlSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid URL input.",
        },
        { status: 400 }
      );
    }

    const result = await analyzeSuspiciousUrl(parsed.data.url);

    if (parsed.data.save_history) {
      const persistence = await saveScanResult(result, parsed.data.url);
      result.saved = persistence.saved;
      result.storage_mode = persistence.storage_mode;
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("[/api/analyze/url] error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to analyze URL right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
