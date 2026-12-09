import { NextResponse } from "next/server";
import { listApprovedAlerts } from "@/lib/storage/community-store";

export async function GET() {
  try {
    const alerts = await listApprovedAlerts();
    return NextResponse.json({
      success: true,
      alerts,
    });
  } catch (error) {
    console.error("[/api/alerts] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load verified threat alerts." },
      { status: 500 }
    );
  }
}
