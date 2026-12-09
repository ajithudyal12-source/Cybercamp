import { NextResponse } from "next/server";
import { aiExplainSchema } from "@/lib/validation/scan-schemas";
import { generateSafetyExplanation } from "@/services/engine/ai-explainer";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`ai-explain:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many assistant requests. Please wait a moment.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = aiExplainSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid explanation request.",
        },
        { status: 400 }
      );
    }

    const explanation = await generateSafetyExplanation(parsed.data);

    return NextResponse.json({
      success: true,
      explanation,
    });
  } catch (error) {
    console.error("[/api/ai/explain] error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to generate safety explanation right now.",
      },
      { status: 500 }
    );
  }
}
