import type { AiExplainInput } from "@/lib/validation/scan-schemas";

export interface AiExplanationResponse {
  provider: "openai" | "gemini" | "deterministic-assistant";
  summary: string;
  key_points: string[];
  immediate_steps: string[];
}

function buildDeterministicExplanation(
  input: AiExplainInput
): AiExplanationResponse {
  const q = input.question.toLowerCase();
  const scan = input.scan_result;

  // Guided incident response for urgent user situations
  if (
    q.includes("otp") ||
    q.includes("pin") ||
    q.includes("password") ||
    q.includes("shared")
  ) {
    return {
      provider: "deterministic-assistant",
      summary:
        "If you already shared an OTP, PIN, or banking password, act within the first few minutes to limit unauthorized transfers.",
      key_points: [
        "OTPs authorize live transactions or SIM/UPI logins—do not wait to see if money moves.",
        "Fraudsters often ask for a second OTP pretending to 'cancel' the first one.",
      ],
      immediate_steps: [
        "Call your bank's official 24x7 helpline or freeze your debit/credit card & UPI immediately in your banking app.",
        "Change your netbanking and email passwords from a clean device.",
        "Call India's National Cyber Crime Helpline at 1930 and file a complaint on cybercrime.gov.in.",
      ],
    };
  }

  if (
    q.includes("transferred") ||
    q.includes("sent money") ||
    q.includes("debited") ||
    q.includes("upi")
  ) {
    return {
      provider: "deterministic-assistant",
      summary:
        "Speed is critical after a fraudulent transfer—reporting within the 'golden hour' helps 1930 freeze the recipient's bank account.",
      key_points: [
        "Do NOT pay any additional 'release' or 'refund verification' fee.",
        "Keep your UTR / Transaction ID, scammer's UPI ID/phone number, and screenshots ready.",
      ],
      immediate_steps: [
        "Call 1930 immediately with the transaction ID (UTR), exact amount, and timestamp.",
        "Submit a Financial Fraud report at cybercrime.gov.in and notify your bank branch for a lien/dispute request.",
        "Block the caller/account and preserve call recordings or chat screenshots as evidence.",
      ],
    };
  }

  if (
    q.includes("apk") ||
    q.includes("installed") ||
    q.includes("app") ||
    q.includes("anydesk")
  ) {
    return {
      provider: "deterministic-assistant",
      summary:
        "Suspicious APKs or remote-access tools (like AnyDesk/QuickSupport) can read SMS OTPs or control your screen.",
      key_points: [
        "Disconnecting internet immediately stops remote commands and OTP forwarding.",
        "Banking apps should not be opened until the suspicious APK is removed.",
      ],
      immediate_steps: [
        "Turn on Airplane Mode / disable Wi-Fi and mobile data immediately.",
        "Go to Settings -> Apps -> Uninstall the suspicious APK or remote-access app (disable Device Admin/Accessibility first if blocked).",
        "Run Google Play Protect scan, reset banking PINs from another phone, and call 1930 if any debit occurred.",
      ],
    };
  }

  if (
    q.includes("digital arrest") ||
    q.includes("police") ||
    q.includes("cbi") ||
    q.includes("parcel")
  ) {
    return {
      provider: "deterministic-assistant",
      summary:
        "There is NO legal concept of 'Digital Arrest' in India (I4C Advisory). Real police, CBI, or ED officers never conduct interrogations or demand money over Skype/WhatsApp video.",
      key_points: [
        "Forged court/CBI logos and fake parcel numbers are psychological pressure tactics.",
        "Secrecy demands ('do not tell family') exist only to stop someone from warning you.",
      ],
      immediate_steps: [
        "Disconnect the video or voice call immediately and block the number.",
        "Speak with a trusted family member right away.",
        "Report the caller number/screenshot under Suspect Details at cybercrime.gov.in or dial 1930.",
      ],
    };
  }

  if (scan) {
    const findingBullets =
      scan.findings.length > 0
        ? scan.findings
            .slice(0, 4)
            .map((f) => `${f.name} (${f.severity}): ${f.description}`)
        : [
            "No high-risk keyword, phishing, or deceptive URL patterns matched in this input.",
          ];

    return {
      provider: "deterministic-assistant",
      summary: `Based on CyberCamp's deterministic score of ${scan.risk_score}/100 (${scan.risk_level.toUpperCase()} risk — ${scan.threat_category.replace("_", " ")}), ${scan.why_flagged}`,
      key_points: findingBullets,
      immediate_steps: scan.recommendations,
    };
  }

  return {
    provider: "deterministic-assistant",
    summary:
      "I can explain any scan report in simple language or guide you step-by-step if you clicked a link, shared an OTP, installed an APK, or sent money.",
    key_points: [
      "Paste a suspicious message/URL/app in the scanner first for a deterministic risk score.",
      "Ask questions like 'I already shared my OTP' or 'Someone claims to be CBI on video call'.",
    ],
    immediate_steps: [
      "Pause before clicking links or transferring funds under urgency.",
      "Use official bank apps or call 1930 (India Cyber Crime Helpline) for urgent fraud.",
    ],
  };
}

/**
 * Generates plain-language safety guidance strictly from deterministic findings
 * or incident triage queries. Never alters or computes the risk score.
 */
export async function generateSafetyExplanation(
  input: AiExplainInput
): Promise<AiExplanationResponse> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const fallback = buildDeterministicExplanation(input);

  const systemInstruction =
    "You are CyberCamp's cyber safety assistant. Explain ONLY the provided deterministic findings and practical safety steps in clear, calm language. Never invent or change the numeric risk score. Reply in strict JSON with keys: summary (string), key_points (string[]), immediate_steps (string[]).";

  const userPrompt = JSON.stringify({
    user_question: input.question || "Explain these scan findings simply.",
    deterministic_scan: input.scan_result ?? null,
  });

  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(7000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = data.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AiExplanationResponse>;
          if (parsed.summary && Array.isArray(parsed.immediate_steps)) {
            return {
              provider: "openai",
              summary: parsed.summary,
              key_points: Array.isArray(parsed.key_points)
                ? parsed.key_points.slice(0, 5)
                : fallback.key_points,
              immediate_steps: parsed.immediate_steps.slice(0, 5),
            };
          }
        }
      }
    } catch {
      // Fallback cleanly to deterministic assistant
    }
  }

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: `${systemInstruction}\n\nInput:\n${userPrompt}` }],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(7000),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AiExplanationResponse>;
          if (parsed.summary && Array.isArray(parsed.immediate_steps)) {
            return {
              provider: "gemini",
              summary: parsed.summary,
              key_points: Array.isArray(parsed.key_points)
                ? parsed.key_points.slice(0, 5)
                : fallback.key_points,
              immediate_steps: parsed.immediate_steps.slice(0, 5),
            };
          }
        }
      }
    } catch {
      // Fallback cleanly to deterministic assistant
    }
  }

  return fallback;
}
