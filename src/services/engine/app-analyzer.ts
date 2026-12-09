import { randomUUID } from "crypto";
import type {
  AppInstallSource,
  Finding,
  ScanResult,
  ScoreBreakdown,
  ThreatIntelCheck,
} from "@/types/scan";
import { classifyRiskLevel } from "@/services/engine/risk-engine";
import { checkFileHashThreatIntel } from "@/services/engine/threat-intel";
import { getStorageMode } from "@/lib/env";

export const ANDROID_PERMISSION_CATALOG: Array<{
  permission: string;
  label: string;
  risk: "critical" | "high" | "medium" | "low";
  reason: string;
}> = [
  {
    permission: "BIND_ACCESSIBILITY_SERVICE",
    label: "Accessibility Service Control",
    risk: "critical",
    reason:
      "Can read screen content and simulate taps across banking/UPI apps if abused.",
  },
  {
    permission: "READ_SMS",
    label: "Read SMS Messages",
    risk: "high",
    reason: "Allows reading incoming bank OTPs and transaction alerts.",
  },
  {
    permission: "RECEIVE_SMS",
    label: "Intercept Incoming SMS",
    risk: "high",
    reason: "Can monitor real-time SMS verification codes silently.",
  },
  {
    permission: "SYSTEM_ALERT_WINDOW",
    label: "Display Over Other Apps",
    risk: "high",
    reason: "Enables fake login or PIN-capture overlays above legitimate apps.",
  },
  {
    permission: "REQUEST_INSTALL_PACKAGES",
    label: "Install Unknown Apps (Dropper)",
    risk: "high",
    reason: "Allows downloading and prompting installation of secondary APKs.",
  },
  {
    permission: "BIND_NOTIFICATION_LISTENER_SERVICE",
    label: "Read All Notifications",
    risk: "high",
    reason: "Captures OTPs, chat previews, and payment alerts from notifications.",
  },
  {
    permission: "READ_CONTACTS",
    label: "Read Contacts",
    risk: "medium",
    reason: "Frequently abused by predatory loan apps for harassment/extortion.",
  },
  {
    permission: "RECORD_AUDIO",
    label: "Microphone Access",
    risk: "medium",
    reason: "Can record audio in the background without clear utility need.",
  },
  {
    permission: "CAMERA",
    label: "Camera Access",
    risk: "medium",
    reason: "Can capture photos/video; risky when paired with unverified loan/utility apps.",
  },
  {
    permission: "ACCESS_FINE_LOCATION",
    label: "Precise GPS Location",
    risk: "low",
    reason: "Tracks exact physical location.",
  },
];

const HIGH_RISK_PERMISSIONS = new Set(
  ANDROID_PERMISSION_CATALOG.filter(
    (p) => p.risk === "critical" || p.risk === "high"
  ).map((p) => p.permission)
);

const SENSITIVE_BRAND_IMPERSONATION_TOKENS = [
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "rbi",
  "paytm",
  "phonepe",
  "gpay",
  "uidai",
  "aadhaar",
  "parivahan",
  "echallan",
  "indiapost",
  "kyc",
];

const OFFICIAL_TRUSTED_PACKAGE_PREFIXES = [
  "com.sbi.",
  "com.snapwork.hdfc",
  "com.csam.icici",
  "com.axis.mobile",
  "net.one97.paytm",
  "com.phonepe.app",
  "com.google.android.apps.nbu.paisa.user",
];

export interface AppCheckInput {
  app_name: string;
  package_name: string;
  developer_name?: string;
  install_source: AppInstallSource;
  requested_permissions: string[];
  apk_sha256?: string;
  apk_file_name?: string;
  apk_file_size_bytes?: number;
}

/**
 * Evaluates Android application metadata, installation source, and permission
 * combinations. Explicitly notes that permissions alone cannot establish malware.
 */
export async function analyzeApplicationProfile(
  input: AppCheckInput,
  options?: { skipExternalIntel?: boolean }
): Promise<ScanResult> {
  const findings: Finding[] = [];
  const normalizedPerms = Array.from(
    new Set(input.requested_permissions.map((p) => p.trim().toUpperCase()))
  );
  const pkgLower = input.package_name.trim().toLowerCase();
  const appLower = input.app_name.trim().toLowerCase();
  const devLower = (input.developer_name ?? "").trim().toLowerCase();

  let keywordPoints = 0;
  let patternPoints = 0;
  let urlOrSourcePoints = 0;
  let financialOrIdPoints = 0;
  let intelPoints = 0;

  // 1. Installation Source Assessment
  if (
    input.install_source === "whatsapp_telegram" ||
    input.install_source === "unknown_apk"
  ) {
    urlOrSourcePoints += 20;
    findings.push({
      id: "APP_SIDELOAD_MESSAGING",
      rule_code: "APP_SIDELOAD_MESSAGING",
      name: "Unverified Messaging / Unknown APK Source",
      category: "suspicious_app",
      bucket: "deceptive_url",
      severity: "high",
      points: 20,
      evidence: input.install_source,
      description:
        "APKs forwarded on WhatsApp/Telegram or unknown sites bypass Play Store review and are a primary vector for banking trojans.",
      source: "heuristic_rule",
    });
  } else if (input.install_source === "third_party_store") {
    urlOrSourcePoints += 12;
    findings.push({
      id: "APP_THIRD_PARTY_STORE",
      rule_code: "APP_THIRD_PARTY_STORE",
      name: "Third-Party App Store Source",
      category: "suspicious_app",
      bucket: "deceptive_url",
      severity: "medium",
      points: 12,
      evidence: input.install_source,
      description:
        "Third-party app stores may host tampered or repackaged APKs.",
      source: "heuristic_rule",
    });
  }

  // 2. Package Identifier & Impersonation Checks
  const validPackageFormat = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(
    input.package_name.trim()
  );
  if (!validPackageFormat) {
    keywordPoints += 8;
    findings.push({
      id: "APP_MALFORMED_PACKAGE",
      rule_code: "APP_MALFORMED_PACKAGE",
      name: "Non-Standard Package Identifier",
      category: "suspicious_app",
      bucket: "suspicious_keywords",
      severity: "medium",
      points: 8,
      evidence: input.package_name,
      description:
        "Package ID does not follow standard reverse-domain format (e.g., com.company.app).",
      source: "heuristic_rule",
    });
  }

  const mentionsSensitiveBrand = SENSITIVE_BRAND_IMPERSONATION_TOKENS.find(
    (token) => appLower.includes(token) || pkgLower.includes(token)
  );
  const isOfficialPrefix = OFFICIAL_TRUSTED_PACKAGE_PREFIXES.some((prefix) =>
    pkgLower.startsWith(prefix)
  );

  if (
    mentionsSensitiveBrand &&
    !isOfficialPrefix &&
    input.install_source !== "google_play" &&
    input.install_source !== "apple_app_store"
  ) {
    patternPoints += 16;
    findings.push({
      id: "APP_BRAND_SPOOF_RISK",
      rule_code: "APP_BRAND_SPOOF_RISK",
      name: `Unverified '${mentionsSensitiveBrand.toUpperCase()}' / Gov App Impersonation Risk`,
      category: "suspicious_app",
      bucket: "phishing_patterns",
      severity: "critical",
      points: 16,
      evidence: `${input.app_name} (${input.package_name})`,
      description:
        "References banking, KYC, or government terms while distributed outside official app stores.",
      source: "heuristic_rule",
    });
  }

  if (!devLower || devLower.includes("unknown")) {
    keywordPoints += 6;
    findings.push({
      id: "APP_MISSING_DEVELOPER",
      rule_code: "APP_MISSING_DEVELOPER",
      name: "Missing or Unverified Developer Identity",
      category: "suspicious_app",
      bucket: "suspicious_keywords",
      severity: "low",
      points: 6,
      evidence: input.developer_name || "Not provided",
      description:
        "Legitimate financial and utility apps clearly identify a verified publisher.",
      source: "heuristic_rule",
    });
  }

  // 3. Dangerous Permission Combinations
  const hasAccessibility = normalizedPerms.includes("BIND_ACCESSIBILITY_SERVICE");
  const hasSms =
    normalizedPerms.includes("READ_SMS") ||
    normalizedPerms.includes("RECEIVE_SMS");
  const hasOverlay = normalizedPerms.includes("SYSTEM_ALERT_WINDOW");
  const hasNotifListener = normalizedPerms.includes(
    "BIND_NOTIFICATION_LISTENER_SERVICE"
  );
  const hasDropper = normalizedPerms.includes("REQUEST_INSTALL_PACKAGES");
  const hasContacts = normalizedPerms.includes("READ_CONTACTS");
  const hasMicOrCam =
    normalizedPerms.includes("RECORD_AUDIO") ||
    normalizedPerms.includes("CAMERA");

  if (hasAccessibility && (hasSms || hasOverlay || hasNotifListener)) {
    patternPoints += 18;
    financialOrIdPoints += 12;
    findings.push({
      id: "APP_TROJAN_PERMISSION_COMBO",
      rule_code: "APP_TROJAN_PERMISSION_COMBO",
      name: "High-Risk Banking Trojan Permission Combination",
      category: "suspicious_app",
      bucket: "phishing_patterns",
      severity: "critical",
      points: 18,
      evidence: normalizedPerms
        .filter((p) =>
          [
            "BIND_ACCESSIBILITY_SERVICE",
            "READ_SMS",
            "RECEIVE_SMS",
            "SYSTEM_ALERT_WINDOW",
            "BIND_NOTIFICATION_LISTENER_SERVICE",
          ].includes(p)
        )
        .join(" + "),
      description:
        "Combines Accessibility control with SMS/overlay/notification access—commonly seen in Android banking trojans and OTP-stealing APKs.",
      source: "heuristic_rule",
    });
  } else if (hasSms || hasNotifListener) {
    financialOrIdPoints += 10;
    findings.push({
      id: "APP_SMS_OTP_ACCESS",
      rule_code: "APP_SMS_OTP_ACCESS",
      name: "Sensitive SMS or Notification Interception Permission",
      category: "suspicious_app",
      bucket: "financial_or_identity",
      severity: "medium",
      points: 10,
      evidence: normalizedPerms
        .filter((p) =>
          ["READ_SMS", "RECEIVE_SMS", "BIND_NOTIFICATION_LISTENER_SERVICE"].includes(
            p
          )
        )
        .join(", "),
      description:
        "Grants access to incoming OTPs and financial alerts. Note: permissions alone do not prove an app is malicious, but require strong trust.",
      source: "heuristic_rule",
    });
  }

  if (hasDropper) {
    keywordPoints += 8;
    findings.push({
      id: "APP_DROPPER_PERMISSION",
      rule_code: "APP_DROPPER_PERMISSION",
      name: "Secondary APK Installation Permission",
      category: "suspicious_app",
      bucket: "suspicious_keywords",
      severity: "high",
      points: 8,
      evidence: "REQUEST_INSTALL_PACKAGES",
      description:
        "Permits the app to download and trigger installation of additional APK files.",
      source: "heuristic_rule",
    });
  }

  if (hasContacts && (hasSms || hasMicOrCam) && input.install_source !== "google_play") {
    financialOrIdPoints += 8;
    findings.push({
      id: "APP_PREDATORY_SPYWARE_COMBO",
      rule_code: "APP_PREDATORY_SPYWARE_COMBO",
      name: "Contacts + Media Surveillance Combination (Sideloaded)",
      category: "suspicious_app",
      bucket: "financial_or_identity",
      severity: "high",
      points: 8,
      evidence: "READ_CONTACTS + Surveillance/SMS",
      description:
        "Commonly abused by predatory loan apps and spyware to harvest contact lists and blackmail victims.",
      source: "heuristic_rule",
    });
  }

  // 4. Optional APK SHA-256 Reputation Check
  let threatIntel: ThreatIntelCheck = {
    checked: false,
    provider: "none",
    verdict: "unknown",
    detail:
      "No APK file hash provided; risk assessed from app metadata, install source, and requested permissions.",
    checkedAt: new Date().toISOString(),
  };

  if (input.apk_sha256 && !options?.skipExternalIntel) {
    threatIntel = await checkFileHashThreatIntel(input.apk_sha256);
    if (threatIntel.verdict === "malicious") {
      intelPoints = 20;
      findings.push({
        id: "APP_TI_MALICIOUS_HASH",
        rule_code: "APP_TI_MALICIOUS_HASH",
        name: "External Threat Intel Flagged APK Hash",
        category: "suspicious_app",
        bucket: "threat_intelligence",
        severity: "critical",
        points: 20,
        evidence: input.apk_sha256.slice(0, 16) + "...",
        description: threatIntel.detail,
        source: "threat_intel",
      });
    } else if (threatIntel.verdict === "suspicious") {
      intelPoints = 12;
    }
  }

  const score_breakdown: ScoreBreakdown = {
    suspicious_keywords: Math.min(20, keywordPoints),
    phishing_patterns: Math.min(20, patternPoints),
    deceptive_url: Math.min(25, urlOrSourcePoints),
    financial_or_identity: Math.min(15, financialOrIdPoints),
    threat_intelligence: Math.min(20, intelPoints),
  };

  let totalScore =
    score_breakdown.suspicious_keywords +
    score_breakdown.phishing_patterns +
    score_breakdown.deceptive_url +
    score_breakdown.financial_or_identity +
    score_breakdown.threat_intelligence;

  // Amplify if sideloaded AND requesting dangerous trojan/OTP permission combos
  if (
    (input.install_source === "whatsapp_telegram" ||
      input.install_source === "unknown_apk") &&
    (hasAccessibility || hasSms || hasDropper)
  ) {
    totalScore += 15;
  }

  const risk_score = Math.max(0, Math.min(100, totalScore));
  const risk_level = classifyRiskLevel(risk_score);
  const threat_category = risk_score >= 25 ? "suspicious_app" : "safe";

  const highRiskPermissions = normalizedPerms.filter((p) =>
    HIGH_RISK_PERMISSIONS.has(p)
  );

  const why_flagged =
    findings.length === 0
      ? "No dangerous permission combinations or sideloading risk signals were found. Remember that permissions alone cannot prove safety or malice."
      : `App profile scored ${risk_score}/100 based on ${findings
          .slice(0, 3)
          .map((f) => f.name.toLowerCase())
          .join(", ")}. Note: requested permissions indicate potential exposure, not definitive proof of malware.`;

  const recommendations =
    risk_score >= 50
      ? [
          "Do NOT install or grant Accessibility / SMS / Unknown-Sources permissions to APKs received over WhatsApp or Telegram.",
          "If already installed, switch on Airplane Mode, uninstall the app immediately, and scan the device with Google Play Protect.",
          "Change banking/UPI PINs from a separate trusted device and call 1930 if any unauthorized debit occurs.",
        ]
      : [
          "Only install apps from Google Play Store or Apple App Store and verify the official developer name.",
          "Deny SMS, Accessibility, and Notification permissions unless strictly essential for the app's core function.",
        ];

  return {
    id: randomUUID(),
    input_type: "app",
    risk_score,
    risk_level,
    threat_category,
    confidence:
      threatIntel.verdict === "malicious" || findings.length >= 3
        ? "high"
        : findings.length >= 1
          ? "medium"
          : "low",
    detection_method: threatIntel.checked
      ? "deterministic-plus-intel"
      : "hybrid-deterministic",
    score_breakdown,
    findings,
    extracted_urls: [],
    app_summary: {
      app_name: input.app_name,
      package_name: input.package_name,
      developer_name: input.developer_name || "Not provided",
      install_source: input.install_source,
      requested_permissions: normalizedPerms,
      high_risk_permissions: highRiskPermissions,
      apk_sha256: input.apk_sha256,
      apk_file_name: input.apk_file_name,
      apk_file_size_bytes: input.apk_file_size_bytes,
    },
    threat_intel: threatIntel,
    why_flagged,
    recommendations,
    protective_context_detected: false,
    saved: false,
    storage_mode: getStorageMode(),
    created_at: new Date().toISOString(),
  };
}
