import { NextResponse } from "next/server";
import { analyzeQrSchema } from "@/lib/validation/scan-schemas";
import { analyzeQrPayload } from "@/services/engine/qr-upi-analyzer";
import { saveScanResult } from "@/lib/storage/scan-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`analyze-qr:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many QR scan requests. Please wait a moment.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = analyzeQrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid QR payload.",
        },
        { status: 400 }
      );
    }

    const result = await analyzeQrPayload(parsed.data.payload);

    if (parsed.data.save_history) {
      const persistence = await saveScanResult(result, parsed.data.payload);
      result.saved = persistence.saved;
      result.storage_mode = persistence.storage_mode;
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("[/api/analyze/qr] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to analyze QR payload right now." },
      { status: 500 }
    );
  }
}
