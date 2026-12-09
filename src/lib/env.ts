export type StorageMode = "supabase" | "local-fallback";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey && url.startsWith("http"));
}

export function getStorageMode(): StorageMode {
  const explicit = process.env.CYBERCAMP_STORAGE_MODE?.trim().toLowerCase();
  if (explicit === "local") return "local-fallback";
  if (explicit === "supabase") {
    return isSupabaseConfigured() ? "supabase" : "local-fallback";
  }
  return isSupabaseConfigured() ? "supabase" : "local-fallback";
}

export function hasGoogleSafeBrowsingKey(): boolean {
  return Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY?.trim());
}

export function hasVirusTotalKey(): boolean {
  return Boolean(process.env.VIRUSTOTAL_API_KEY?.trim());
}

export function hasAiExplainerKey(): boolean {
  return Boolean(
    process.env.OPENAI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim()
  );
}
