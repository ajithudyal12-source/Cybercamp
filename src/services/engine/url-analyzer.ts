import { parse } from "tldts";
import type { Finding, UrlSignalSummary } from "@/types/scan";

const URL_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "rb.gy",
  "cutt.ly",
  "is.gd",
  "shorturl.at",
  "ow.ly",
  "goo.gl",
  "tiny.cc",
  "rebrand.ly",
  "buff.ly",
  "s.id",
  "v.gd",
]);

const HIGH_RISK_TLDS = new Set([
  "xyz",
  "top",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "click",
  "loan",
  "buzz",
  "work",
  "icu",
  "vip",
  "club",
  "support",
  "cam",
]);

const PROTECTED_BRANDS: Array<{ name: string; officialDomains: string[] }> = [
  { name: "SBI", officialDomains: ["onlinesbi.sbi", "sbi.co.in", "sbi.bank.in"] },
  { name: "HDFC Bank", officialDomains: ["hdfcbank.com", "hdfcbank.net"] },
  { name: "ICICI Bank", officialDomains: ["icicibank.com"] },
  { name: "Axis Bank", officialDomains: ["axisbank.com"] },
  { name: "Kotak Bank", officialDomains: ["kotak.com"] },
  { name: "Paytm", officialDomains: ["paytm.com", "paytmbank.com"] },
  { name: "PhonePe", officialDomains: ["phonepe.com"] },
  { name: "Google Pay", officialDomains: ["pay.google.com", "google.com"] },
  { name: "India Post", officialDomains: ["indiapost.gov.in"] },
  { name: "Cyber Crime Portal", officialDomains: ["cybercrime.gov.in"] },
  { name: "UIDAI / Aadhaar", officialDomains: ["uidai.gov.in", "myaadhaar.uidai.gov.in"] },
  { name: "Income Tax India", officialDomains: ["incometax.gov.in"] },
  { name: "Amazon", officialDomains: ["amazon.in", "amazon.com"] },
  { name: "FedEx", officialDomains: ["fedex.com"] },
  { name: "DHL", officialDomains: ["dhl.com"] },
];

const SUSPICIOUS_PATH_REGEX =
  /(kyc|verify|verification|update[-_]?pan|login|signin|refund|claim|reward|webmail|unlock|suspend|blocked|customs|parcel|challan|\.apk$)/i;

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function normalizeLookalikes(label: string): string {
  return label
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

function detectBrandImpersonation(
  hostname: string,
  registrableDomain: string | null,
  subdomain: string | null
): string | null {
  const hostLower = hostname.toLowerCase();
  const domainWithoutTld = (registrableDomain ?? hostLower).split(".")[0] ?? "";
  const normalizedDomainLabel = normalizeLookalikes(domainWithoutTld);
  const fullNormalized = normalizeLookalikes(hostLower);

  for (const brand of PROTECTED_BRANDS) {
    const isOfficial = brand.officialDomains.some(
      (official) =>
        hostLower === official || hostLower.endsWith(`.${official}`)
    );
    if (isOfficial) {
      return null;
    }

    for (const official of brand.officialDomains) {
      const officialLabel = official.split(".")[0];
      if (officialLabel.length < 3) continue;

      // Subdomain or compound domain spoofing (e.g., sbi-kyc-update.xyz or sbi.verify-login.com)
      if (
        (subdomain && normalizeLookalikes(subdomain).includes(officialLabel)) ||
        (fullNormalized.includes(officialLabel) &&
          domainWithoutTld !== officialLabel)
      ) {
        return brand.name;
      }

      // Close typosquatting on main domain label (e.g., paytm -> paytmm / p4ytm, hdfc -> hdfcc)
      if (
        Math.abs(normalizedDomainLabel.length - officialLabel.length) <= 2 &&
        levenshtein(normalizedDomainLabel, officialLabel) === 1
      ) {
        return brand.name;
      }
    }
  }

  return null;
}

/**
 * Performs strictly local, SSRF-safe structural analysis of a URL.
 * Never opens network connections or fetches the submitted URL.
 */
export function analyzeUrlStructure(rawUrl: string): UrlSignalSummary {
  const trimmed = rawUrl.trim();
  const normalizedUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;

  const findings: Finding[] = [];
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    findings.push({
      id: "url-invalid",
      rule_code: "URL_MALFORMED",
      name: "Malformed URL Syntax",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "medium",
      points: 10,
      evidence: trimmed,
      description:
        "The link uses malformed syntax that can confuse users or URL parsers.",
      source: "url_structure",
    });

    return {
      url: rawUrl,
      normalizedUrl,
      hostname: trimmed,
      domain: null,
      subdomain: null,
      isHttps: false,
      isIpAddress: false,
      isShortener: false,
      isPunycode: false,
      hasAtSymbol: trimmed.includes("@"),
      impersonatedBrand: null,
      suspiciousTld: null,
      riskScore: 10,
      findings,
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const tldInfo = parse(hostname, { allowPrivateDomains: true });
  const domain = tldInfo.domain ?? null;
  const subdomain = tldInfo.subdomain ?? null;
  const publicSuffix = tldInfo.publicSuffix ?? null;

  const isHttps = parsedUrl.protocol === "https:";
  const isIpAddress = Boolean(tldInfo.isIp) || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  const isShortener = Boolean(domain && URL_SHORTENERS.has(domain));
  const isPunycode = hostname.includes("xn--");
  const hasAtSymbol = trimmed.includes("@");
  const impersonatedBrand = detectBrandImpersonation(hostname, domain, subdomain);
  const tldRoot = publicSuffix?.split(".").pop() ?? null;
  const suspiciousTld = tldRoot && HIGH_RISK_TLDS.has(tldRoot) ? `.${tldRoot}` : null;

  if (isIpAddress) {
    findings.push({
      id: `url-ip-${hostname}`,
      rule_code: "URL_IP_HOST",
      name: "Direct IP-Address Hostname",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "high",
      points: 18,
      evidence: hostname,
      description:
        "Uses a raw IP address instead of a verified domain name—common in phishing kits and malware drops.",
      source: "url_structure",
    });
  }

  if (hasAtSymbol) {
    findings.push({
      id: `url-at-${hostname}`,
      rule_code: "URL_AT_MASKING",
      name: "Credential '@' Masking Trick",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "high",
      points: 16,
      evidence: trimmed,
      description:
        "Uses '@' in the URL to display a trusted domain before '@' while actually navigating to the host after '@'.",
      source: "url_structure",
    });
  }

  if (isPunycode) {
    findings.push({
      id: `url-punycode-${hostname}`,
      rule_code: "URL_PUNYCODE_HOMOGLYPH",
      name: "Punycode / Homoglyph Domain",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "high",
      points: 15,
      evidence: hostname,
      description:
        "Contains internationalized 'xn--' punycode encoding, often abused to visually spoof trusted brand characters.",
      source: "url_structure",
    });
  }

  if (impersonatedBrand) {
    findings.push({
      id: `url-brand-${hostname}`,
      rule_code: "URL_BRAND_IMPERSONATION",
      name: `Suspected ${impersonatedBrand} Brand Spoofing`,
      category: "phishing",
      bucket: "deceptive_url",
      severity: "critical",
      points: 20,
      evidence: hostname,
      description: `References or typosquats '${impersonatedBrand}' outside its official domain.`,
      source: "url_structure",
    });
  }

  if (isShortener) {
    findings.push({
      id: `url-shortener-${hostname}`,
      rule_code: "URL_SHORTENER",
      name: "URL Shortener Concealing Destination",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "medium",
      points: 10,
      evidence: domain ?? hostname,
      description:
        "Uses a link shortener that hides the final destination until clicked.",
      source: "url_structure",
    });
  }

  if (suspiciousTld) {
    findings.push({
      id: `url-tld-${hostname}`,
      rule_code: "URL_SUSPICIOUS_TLD",
      name: `High-Abuse Top-Level Domain (${suspiciousTld})`,
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "medium",
      points: 9,
      evidence: suspiciousTld,
      description:
        "Uses a low-cost TLD frequently abused in disposable phishing campaigns.",
      source: "url_structure",
    });
  }

  const subdomainCount = subdomain ? subdomain.split(".").filter(Boolean).length : 0;
  if (subdomainCount >= 3) {
    findings.push({
      id: `url-subdomains-${hostname}`,
      rule_code: "URL_EXCESSIVE_SUBDOMAINS",
      name: "Deeply Nested Subdomain Structure",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "medium",
      points: 8,
      evidence: subdomain ?? hostname,
      description:
        "Stacks multiple subdomains to push the real registered domain out of view on mobile screens.",
      source: "url_structure",
    });
  }

  const pathAndQuery = `${parsedUrl.pathname}${parsedUrl.search}`;
  const pathMatch = pathAndQuery.match(SUSPICIOUS_PATH_REGEX);
  if (pathMatch) {
    findings.push({
      id: `url-path-${pathMatch[0]}`,
      rule_code: "URL_SUSPICIOUS_PATH",
      name: "High-Risk Verification or APK Path Token",
      category: "phishing",
      bucket: "deceptive_url",
      severity: pathMatch[0].toLowerCase() === ".apk" ? "high" : "medium",
      points: pathMatch[0].toLowerCase() === ".apk" ? 14 : 7,
      evidence: pathMatch[0],
      description:
        "Path or query string targets account verification, KYC updates, refunds, or direct APK downloads.",
      source: "url_structure",
    });
  }

  if (!isHttps && /^https?:\/\//i.test(trimmed)) {
    findings.push({
      id: `url-no-https-${hostname}`,
      rule_code: "URL_INSECURE_HTTP",
      name: "Unencrypted HTTP Link",
      category: "malicious_url",
      bucket: "deceptive_url",
      severity: "low",
      points: 5,
      evidence: parsedUrl.protocol,
      description:
        "Transmits traffic over unencrypted HTTP. (Note: HTTPS alone also does not guarantee legitimacy.)",
      source: "url_structure",
    });
  }

  const rawPoints = findings.reduce((sum, f) => sum + f.points, 0);
  const riskScore = Math.min(100, rawPoints);

  return {
    url: rawUrl,
    normalizedUrl,
    hostname,
    domain,
    subdomain,
    isHttps,
    isIpAddress,
    isShortener,
    isPunycode,
    hasAtSymbol,
    impersonatedBrand,
    suspiciousTld,
    riskScore,
    findings,
  };
}
