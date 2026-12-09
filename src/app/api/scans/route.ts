import { NextResponse } from "next/server";
import { clearLocalScans, listRecentScans } from "@/lib/storage/scan-store";

export async function GET() {
  try {
    const data = await listRecentScans();
    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (error) {
    console.error("[/api/scans] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load scan history." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await clearLocalScans();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[/api/scans DELETE] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to clear local scan history." },
      { status: 500 }
    );
  }
}
