import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analyzeQrPayload } from "@/services/engine/qr-upi-analyzer";
import { parseAndroidManifestBuffer } from "@/lib/apk/axml-parser";
import { TRANSLATIONS } from "@/lib/i18n/translations";

function buildMockAxmlBuffer(strings: string[]): ArrayBuffer {
  const encoder = new TextEncoder();
  const encodedStrings = strings.map((s) => encoder.encode(s));

  // ResStringPool header = 28 bytes, offset table = N * 4 bytes
  const headerSize = 28;
  const offsetsSize = strings.length * 4;
  let stringsDataSize = 0;
  for (const bytes of encodedStrings) {
    stringsDataSize += 2 + bytes.length + 1; // charLen(1) + byteLen(1) + utf8 + null
  }
  const poolSize = headerSize + offsetsSize + stringsDataSize;
  const totalSize = 8 + poolSize;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const u8 = new Uint8Array(buffer);

  // RES_XML_TYPE header
  view.setUint16(0, 0x0003, true);
  view.setUint16(2, 8, true);
  view.setUint32(4, totalSize, true);

  // RES_STRING_POOL_TYPE header at offset 8
  view.setUint16(8, 0x0001, true);
  view.setUint16(10, headerSize, true);
  view.setUint32(12, poolSize, true);
  view.setUint32(16, strings.length, true); // stringCount
  view.setUint32(20, 0, true); // styleCount
  view.setUint32(24, 1 << 8, true); // UTF8 flag
  view.setUint32(28, headerSize + offsetsSize, true); // stringsStart

  let relCursor = 0;
  for (let i = 0; i < strings.length; i++) {
    view.setUint32(8 + headerSize + i * 4, relCursor, true);
    const strBytes = encodedStrings[i];
    const absPos = 8 + headerSize + offsetsSize + relCursor;
    view.setUint8(absPos, strings[i].length);
    view.setUint8(absPos + 1, strBytes.length);
    u8.set(strBytes, absPos + 2);
    u8[absPos + 2 + strBytes.length] = 0;
    relCursor += 2 + strBytes.length + 1;
  }

  return buffer;
}

describe("Stage 4: QR Code & UPI Fraud Analyzer", () => {
  it("flags deceptive UPI refund QR traps as high/critical upi_fraud", async () => {
    const res = await analyzeQrPayload(
      "upi://pay?pa=refund-desk@okaxis&pn=RBI%20Refund%20Cell&am=4999&tn=Scan%20to%20receive%20cashback%20refund",
      { skipExternalIntel: true }
    );

    assert.equal(res.input_type, "qr");
    assert.equal(res.threat_category, "upi_fraud");
    assert.equal(res.qr_summary?.is_outgoing_debit, true);
    assert.ok(res.risk_score >= 70, `Expected >= 70, got ${res.risk_score}`);
  });

  it("delegates URL QR payloads to URL analyzer", async () => {
    const res = await analyzeQrPayload(
      "http://hdfcbank.verify-kyc-login.xyz/update-pan",
      { skipExternalIntel: true }
    );

    assert.equal(res.input_type, "qr");
    assert.equal(res.qr_summary?.payload_type, "url");
    assert.ok(res.risk_score >= 50);
  });

  it("keeps small verified merchant UPI QR at low/moderate risk", async () => {
    const res = await analyzeQrPayload(
      "upi://pay?pa=campuscoffee@icici&pn=Campus%20Cafe&am=60&mc=5814&tn=Coffee",
      { skipExternalIntel: true }
    );

    assert.equal(res.qr_summary?.is_outgoing_debit, true);
    assert.ok(res.risk_score < 35, `Expected < 35, got ${res.risk_score}`);
  });
});

describe("Stage 4: APK Binary XML (AXML) Manifest Parser", () => {
  it("extracts package name and dangerous permissions from AXML string pool", () => {
    const axml = buildMockAxmlBuffer([
      "manifest",
      "com.echallan.verify.apk",
      "android.permission.BIND_ACCESSIBILITY_SERVICE",
      "android.permission.READ_SMS",
      "android.permission.REQUEST_INSTALL_PACKAGES",
    ]);

    const parsed = parseAndroidManifestBuffer(axml);
    assert.equal(parsed.packageName, "com.echallan.verify.apk");
    assert.deepEqual(parsed.permissions, [
      "BIND_ACCESSIBILITY_SERVICE",
      "READ_SMS",
      "REQUEST_INSTALL_PACKAGES",
    ]);
  });
});

describe("Stage 4: Multilingual UI Dictionaries (EN / HI / KN)", () => {
  it("provides complete translations for English, Hindi, and Kannada", () => {
    for (const lang of ["en", "hi", "kn"] as const) {
      assert.ok(TRANSLATIONS[lang].familyBanner.length > 10);
      assert.ok(TRANSLATIONS[lang].emergencyAdvice.includes("1930"));
      assert.ok(TRANSLATIONS[lang].riskLabels.critical.length > 2);
    }
  });
});
