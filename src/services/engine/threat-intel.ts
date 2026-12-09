import type { ThreatIntelCheck } from "@/types/scan";
import { hasGoogleSafeBrowsingKey, hasVirusTotalKey } from "@/lib/env";

// Safe synthetic / known-scam pattern indicators for offline & academic verification.
// Never uses live clickable malware payloads.
const LOCAL_KNOWN_BAD_DOMAINS = [
  "sbi-kyc-update-alert.xyz",
  "verify-hdfc-pan.top",
  "indiapost-customs-fee.click",
  "cbi-digital-warrant.icu",
  "rbi-safe-verification.online",
];

// Standard EICAR test SHA-256 + synthetic test hash for APK hash reputation verification.
const LOCAL_KNOWN_BAD_HASHES = new Set([
  "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f",
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
]);

const LOCAL_CACHE = new Map<
  string,
  { result: ThreatIntelCheck; expiresAt: number }
>();

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export async function checkFileHashThreatIntel(
  sha256: string
): Promise<ThreatIntelCheck> {
  const normalized = sha256.trim().toLowerCase();
  const now = Date.now();
  const cacheKey = `sha256:${normalized}`;
  const cached = LOCAL_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.result;
  }

  if (LOCAL_KNOWN_BAD_HASHES.has(normalized)) {
    const matchResult: ThreatIntelCheck = {
      checked: true,
      provider: "local-cache",
      verdict: "malicious",
      detail: `Matched local test threat signature for SHA-256 ${normalized.slice(0, 12)}...`,
      checkedAt: new Date().toISOString(),
    };
    LOCAL_CACHE.set(cacheKey, {
      result: matchResult,
      expiresAt: now + CACHE_TTL_MS,
    });
    return matchResult;
  }

  if (hasVirusTotalKey()) {
    try {
      const res = await fetch(
        `https://www.virustotal.com/api/v3/files/${encodeURIComponent(normalized)}`,
        {
          headers: { "x-apikey": process.env.VIRUSTOTAL_API_KEY! },
          signal: AbortSignal.timeout(4000),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            attributes?: {
              last_analysis_stats?: { malicious?: number; suspicious?: number };
            };
          };
        };
        const stats = json.data?.attributes?.last_analysis_stats;
        const malicious = stats?.malicious ?? 0;
        const suspicious = stats?.suspicious ?? 0;

        const result: ThreatIntelCheck = {
          checked: true,
          provider: "virustotal",
          verdict:
            malicious > 0 ? "malicious" : suspicious > 0 ? "suspicious" : "clean",
          detail: `VirusTotal file hash report: ${malicious} malicious, ${suspicious} suspicious engines (external intelligence).`,
          checkedAt: new Date().toISOString(),
        };
        LOCAL_CACHE.set(cacheKey, {
          result,
          expiresAt: now + CACHE_TTL_MS,
        });
        return result;
      }

      if (res.status === 404) {
        const notFound: ThreatIntelCheck = {
          checked: true,
          provider: "virustotal",
          verdict: "unknown",
          detail:
            "APK SHA-256 hash not found in VirusTotal database (unseen/rare build—treat sideloaded APKs with caution).",
          checkedAt: new Date().toISOString(),
        };
        LOCAL_CACHE.set(cacheKey, {
          result: notFound,
          expiresAt: now + CACHE_TTL_MS,
        });
        return notFound;
      }
    } catch {
      // Fall through cleanly
    }
  }

  return {
    checked: false,
    provider: "none",
    verdict: "unknown",
    detail:
      "VirusTotal API key not configured; analyzed locally using package, source, and permission risk heuristics.",
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Checks a URL against the local synthetic threat cache and, when configured,
 * Google Safe Browsing / VirusTotal with 24h caching to stay within free quotas.
 */
export async function checkUrlThreatIntel(
  normalizedUrl: string,
  hostname: string
): Promise<ThreatIntelCheck> {
  const now = Date.now();
  const cached = LOCAL_CACHE.get(normalizedUrl);
  if (cached && cached.expiresAt > now) {
    return cached.result;
  }

  const hostLower = hostname.toLowerCase();
  if (
    LOCAL_KNOWN_BAD_DOMAINS.some(
      (bad) => hostLower === bad || hostLower.endsWith(`.${bad}`)
    )
  ) {
    const matchResult: ThreatIntelCheck = {
      checked: true,
      provider: "local-cache",
      verdict: "malicious",
      detail: `Matched local threat intelligence test indicator (${hostLower}).`,
      checkedAt: new Date().toISOString(),
    };
    LOCAL_CACHE.set(normalizedUrl, {
      result: matchResult,
      expiresAt: now + CACHE_TTL_MS,
    });
    return matchResult;
  }

  if (hasGoogleSafeBrowsingKey()) {
    try {
      const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY!;
      const res = await fetch(
        `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: { clientId: "cybercamp", clientVersion: "1.0.0" },
            threatInfo: {
              threatTypes: [
                "MALWARE",
                "SOCIAL_ENGINEERING",
                "UNWANTED_SOFTWARE",
                "POTENTIALLY_HARMFUL_APPLICATION",
              ],
              platformTypes: ["ANY_PLATFORM"],
              threatEntryTypes: ["URL"],
              threatEntries: [{ url: normalizedUrl }],
            },
          }),
          signal: AbortSignal.timeout(4000),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          matches?: Array<{ threatType: string }>;
        };
        const matches = data.matches ?? [];
        const result: ThreatIntelCheck =
          matches.length > 0
            ? {
                checked: true,
                provider: "google-safe-browsing",
                verdict: "malicious",
                detail: `Google Safe Browsing flagged: ${matches.map((m) => m.threatType).join(", ")}.`,
                checkedAt: new Date().toISOString(),
              }
            : {
                checked: true,
                provider: "google-safe-browsing",
                verdict: "clean",
                detail: "No threat matches reported by Google Safe Browsing.",
                checkedAt: new Date().toISOString(),
              };

        LOCAL_CACHE.set(normalizedUrl, {
          result,
          expiresAt: now + CACHE_TTL_MS,
        });
        return result;
      }
    } catch {
      // Fall through cleanly to offline status
    }
  }

  if (hasVirusTotalKey()) {
    try {
      const apiKey = process.env.VIRUSTOTAL_API_KEY!;
      const urlId = Buffer.from(normalizedUrl)
        .toString("base64")
        .replace(/=+$/, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

      const res = await fetch(
        `https://www.virustotal.com/api/v3/urls/${urlId}`,
        {
          headers: { "x-apikey": apiKey },
          signal: AbortSignal.timeout(4000),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            attributes?: {
              last_analysis_stats?: { malicious?: number; suspicious?: number };
            };
          };
        };
        const stats = json.data?.attributes?.last_analysis_stats;
        const malicious = stats?.malicious ?? 0;
        const suspicious = stats?.suspicious ?? 0;

        const result: ThreatIntelCheck = {
          checked: true,
          provider: "virustotal",
          verdict:
            malicious > 0 ? "malicious" : suspicious > 0 ? "suspicious" : "clean",
          detail: `VirusTotal community lookup: ${malicious} malicious, ${suspicious} suspicious engines.`,
          checkedAt: new Date().toISOString(),
        };
        LOCAL_CACHE.set(normalizedUrl, {
          result,
          expiresAt: now + CACHE_TTL_MS,
        });
        return result;
      }
    } catch {
      // Fall through cleanly to offline status
    }
  }

  return {
    checked: false,
    provider: "none",
    verdict: "unknown",
    detail:
      "External reputation APIs not configured; scored using local deterministic engine.",
    checkedAt: new Date().toISOString(),
  };
}
