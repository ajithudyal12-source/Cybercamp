import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeSuspiciousText,
  analyzeSuspiciousUrl,
} from "@/services/engine/text-analyzer";
import { analyzeUrlStructure } from "@/services/engine/url-analyzer";
import {
  createRedactedPreview,
  normalizeText,
} from "@/services/engine/normalizer";

describe("Normalizer & Redaction", () => {
  it("strips zero-width obfuscation and extracts URLs", () => {
    const res = normalizeText(
      "Update O\u200BT\u200BP at https://sbi-kyc-update-alert.xyz/verify."
    );
    assert.deepEqual(res.extractedUrls, [
      "https://sbi-kyc-update-alert.xyz/verify",
    ]);
  });

  it("redacts long account numbers and PANs in previews", () => {
    const preview = createRedactedPreview(
      "Account 123456789012 PAN ABCDE1234F blocked"
    );
    assert.ok(preview.includes("[REDACTED_NUMBER]"));
    assert.ok(preview.includes("[REDACTED_PAN]"));
  });
});

describe("Phishing & Digital Arrest Engine", () => {
  it("flags classic KYC phishing SMS as high or critical risk", async () => {
    const res = await analyzeSuspiciousText(
      "URGENT: Your bank account will be blocked within 2 hours. KYC expired. Verify immediately via https://sbi-kyc-update-alert.xyz/verify and share OTP.",
      { skipExternalIntel: true }
    );
    assert.ok(res.risk_score >= 65, `Expected >= 65, got ${res.risk_score}`);
    assert.ok(["high", "critical"].includes(res.risk_level));
    assert.equal(res.threat_category, "phishing");
  });

  it("classifies multi-signal Digital Arrest messages as digital_arrest critical", async () => {
    const res = await analyzeSuspiciousText(
      "This is CBI Cyber Crime Cell. A FedEx parcel in your Aadhaar name had drugs seized. You are under digital arrest. Stay on WhatsApp video call, do not tell your family, and transfer money to RBI safe account for verification to avoid immediate arrest.",
      { skipExternalIntel: true }
    );
    assert.ok(res.risk_score >= 75, `Expected >= 75, got ${res.risk_score}`);
    assert.equal(res.risk_level, "critical");
    assert.equal(res.threat_category, "digital_arrest");
  });

  it("dampens educational warnings and personal refusal statements (false-positive guard)", async () => {
    const educational = await analyzeSuspiciousText(
      "Cyber safety tip: Never share your OTP or PIN with anyone. There is no legal concept of digital arrest in India; report scams to 1930.",
      { skipExternalIntel: true }
    );
    assert.equal(educational.protective_context_detected, true);
    assert.ok(educational.risk_score < 25, `Expected < 25, got ${educational.risk_score}`);
    assert.equal(educational.risk_level, "low");

    const refusal = await analyzeSuspiciousText(
      "I will not share my OTP or transfer money to you.",
      { skipExternalIntel: true }
    );
    assert.equal(refusal.protective_context_detected, true);
    assert.ok(refusal.risk_score < 25, `Expected < 25, got ${refusal.risk_score}`);
  });

  it("keeps benign college announcements at low risk", async () => {
    const res = await analyzeSuspiciousText(
      "Reminder: Computer Science semester project presentations start tomorrow at 10:00 AM in Seminar Hall B.",
      { skipExternalIntel: true }
    );
    assert.ok(res.risk_score < 25);
    assert.equal(res.risk_level, "low");
    assert.equal(res.threat_category, "safe");
  });
});

describe("URL Structural Analyzer", () => {
  it("flags brand spoofing + suspicious TLD + verification path", async () => {
    const res = await analyzeSuspiciousUrl(
      "http://hdfcbank.verify-kyc-login.xyz/update-pan",
      { skipExternalIntel: true }
    );
    assert.ok(res.risk_score >= 50, `Expected >= 50, got ${res.risk_score}`);
    assert.ok(["high", "critical"].includes(res.risk_level));
    assert.equal(res.extracted_urls[0]?.impersonatedBrand, "HDFC Bank");
  });

  it("flags raw IP URLs and '@' masking tricks", () => {
    const ipUrl = analyzeUrlStructure("http://198.51.100.42/login.apk");
    assert.equal(ipUrl.isIpAddress, true);
    assert.ok(ipUrl.riskScore >= 25);

    const atUrl = analyzeUrlStructure("https://sbi.co.in@evil-login.xyz/kyc");
    assert.equal(atUrl.hasAtSymbol, true);
    assert.ok(atUrl.findings.some((f) => f.rule_code === "URL_AT_MASKING"));
  });

  it("does not flag official bank domains as brand spoofing", () => {
    const official = analyzeUrlStructure("https://www.hdfcbank.com/");
    assert.equal(official.impersonatedBrand, null);
    assert.equal(official.riskScore, 0);
  });
});
