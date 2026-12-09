import { NextResponse } from "next/server";
import {
  getStorageMode,
  hasAiExplainerKey,
  hasGoogleSafeBrowsingKey,
  hasVirusTotalKey,
  isSupabaseConfigured,
} from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    storage_mode: getStorageMode(),
    supabase_configured: isSupabaseConfigured(),
    integrations: {
      google_safe_browsing: hasGoogleSafeBrowsingKey(),
      virustotal: hasVirusTotalKey(),
      ai_explainer: hasAiExplainerKey(),
    },
    engine: "hybrid-deterministic-v1",
  });
}
