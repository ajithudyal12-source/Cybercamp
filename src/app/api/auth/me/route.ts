import { NextResponse } from "next/server";
import { getCurrentLocalSession } from "@/lib/auth/session";
import { getStorageMode, isSupabaseConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (getStorageMode() === "supabase" && isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseServerClient();
      const { data } = supabase
        ? await supabase.auth.getUser()
        : { data: { user: null } };
      if (data.user) {
        return NextResponse.json({
          authenticated: true,
          mode: "supabase",
          user: {
            id: data.user.id,
            email: data.user.email ?? "",
            name: data.user.user_metadata?.name ?? data.user.email ?? "User",
            role: "user",
          },
        });
      }
    } catch {
      // Fallback cleanly
    }
  }

  const localUser = await getCurrentLocalSession();
  return NextResponse.json({
    authenticated: Boolean(localUser),
    mode: "local-fallback",
    user: localUser,
  });
}
