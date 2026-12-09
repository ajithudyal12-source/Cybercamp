import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analyzeApplicationProfile } from "@/services/engine/app-analyzer";
import { generateSafetyExplanation } from "@/services/engine/ai-explainer";
import { SIMULATOR_SCENARIOS, EMERGENCY_PLAYBOOKS } from "@/lib/data/learning-content";

describe("Stage 2: App Permission & APK Hash Analyzer", () => {
  it("flags sideloaded WhatsApp APK with trojan permissions as critical risk", async () => {
    const res = await analyzeApplicationProfile(
      {
        app_name: "Traffic eChallan Verify",
        package_name: "com.echallan.verify.apk",
        developer_name: "Unknown",
        install_source: "whatsapp_telegram",
        requested_permissions: [
          "BIND_ACCESSIBILITY_SERVICE",
          "READ_SMS",
          "SYSTEM_ALERT_WINDOW",
          "REQUEST_INSTALL_PACKAGES",
        ],
      },
      { skipExternalIntel: true }
    );

    assert.equal(res.input_type, "app");
    assert.ok(res.risk_score >= 75, `Expected >= 75, got ${res.risk_score}`);
    assert.equal(res.risk_level, "critical");
    assert.equal(res.threat_category, "suspicious_app");
    assert.ok(res.app_summary?.high_risk_permissions.includes("BIND_ACCESSIBILITY_SERVICE"));
  });

  it("keeps official Play Store banking app at low risk", async () => {
    const res = await analyzeApplicationProfile(
      {
        app_name: "HDFC Bank MobileBanking",
        package_name: "com.snapwork.hdfc",
        developer_name: "HDFC Bank Ltd.",
        install_source: "google_play",
        requested_permissions: ["CAMERA", "ACCESS_FINE_LOCATION"],
      },
      { skipExternalIntel: true }
    );

    assert.ok(res.risk_score < 25, `Expected < 25, got ${res.risk_score}`);
    assert.equal(res.risk_level, "low");
    assert.equal(res.threat_category, "safe");
  });

  it("flags local known-bad test SHA-256 hash", async () => {
    const res = await analyzeApplicationProfile({
      app_name: "Sample APK",
      package_name: "com.test.sample",
      developer_name: "Unknown",
      install_source: "unknown_apk",
      requested_permissions: ["READ_SMS"],
      apk_sha256:
        "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f",
    });

    assert.equal(res.threat_intel.verdict, "malicious");
    assert.ok(res.findings.some((f) => f.rule_code === "APP_TI_MALICIOUS_HASH"));
  });
});

describe("Stage 2: AI Safety Explainer & Triage Content", () => {
  it("provides deterministic OTP incident guidance offline", async () => {
    const res = await generateSafetyExplanation({
      question: "I accidentally shared my OTP, what should I do?",
    });

    assert.equal(res.provider, "deterministic-assistant");
    assert.ok(res.immediate_steps.some((s) => s.includes("1930")));
  });

  it("includes balanced scam and genuine simulator scenarios plus 4 emergency playbooks", () => {
    const scams = SIMULATOR_SCENARIOS.filter((s) => s.isScam);
    const genuine = SIMULATOR_SCENARIOS.filter((s) => !s.isScam);
    assert.ok(scams.length >= 3);
    assert.ok(genuine.length >= 2);
    assert.equal(EMERGENCY_PLAYBOOKS.length, 4);
  });
});
