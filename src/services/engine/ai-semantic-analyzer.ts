import type { Finding, ThreatCategory } from "@/types/scan";

interface SemanticConcept {
  group:
    | "urgency_coercion"
    | "financial_money"
    | "authority_brand"
    | "credential_action"
    | "digital_arrest_cue"
    | "prompt_injection";
  label: string;
  weight: number;
  tokens: RegExp[];
}

const SEMANTIC_CONCEPTS: SemanticConcept[] = [
  {
    group: "urgency_coercion",
    label: "Urgency / Threat / Pressure",
    weight: 0.28,
    tokens: [
      /\b(urgent|urgently|immediately|right\s+now|asap|hurry|today\s+only|expires?\s+soon|last\s+chance|final\s+notice|warning|action\s+required)\b/i,
      /\b(blocked|suspended|frozen|deactivated|terminated|disconnected|restricted|compromised|unusual\s+activity|unauthorized)\b/i,
    ],
  },
  {
    group: "financial_money",
    label: "Money / Payment / Financial Lure",
    weight: 0.3,
    tokens: [
      /\b(send|transfer|pay|deposit|wire|remit)\s+(me\s+)?(rs\.?|inr|₹|\$)?\s*\d+/i,
      /\b(upi|gpay|phonepe|paytm|bank\s+account|bank\s+details|ifsc|refund|cashback|prize|lottery|reward|bonus|loan\s+approved|double\s+your\s+money|guaranteed\s+return|processing\s+fee|registration\s+fee|customs\s+(fee|duty)|fine|penalty)\b/i,
    ],
  },
  {
    group: "authority_brand",
    label: "Bank / Brand / Official Impersonation",
    weight: 0.25,
    tokens: [
      /\b(sbi|hdfc|icici|axis|kotak|rbi|npci|uidai|aadhaar|pan\s+card|income\s+tax|trai|fedex|dhl|bluedart|india\s*post|amazon|flipkart|netflix|microsoft|apple|whatsapp\s+support|customer\s+(care|support)|helpdesk)\b/i,
      /\b(police|cbi|ncb|enforcement\s+directorate|crime\s+branch|cyber\s*(crime|cell)|court|judge|magistrate|customs|officer|inspector)\b/i,
    ],
  },
  {
    group: "credential_action",
    label: "Credential / Link / Remote Access Request",
    weight: 0.32,
    tokens: [
      /\b(otp|pin|mpin|cvv|password|passcode|netbanking|kyc|e-?kyc|verify\s+(your\s+)?(account|identity|details|payment)|update\s+(your\s+)?(payment|card|address|kyc|pan))\b/i,
      /\b(click\s+(here|below|link|this)|tap\s+(here|link)|open\s+link|visit\s+link|download\s+apk|install\s+(app|anydesk|teamviewer|quicksupport|rustdesk)|screen\s*share|scan\s+qr)\b/i,
    ],
  },
  {
    group: "digital_arrest_cue",
    label: "Digital Arrest / Coerced Video Isolation",
    weight: 0.38,
    tokens: [
      /\b(digital\s+arrest|digital\s+custody|virtual\s+custody|arrest\s+warrant|warrant\s+issued|fir\s+(registered|filed)|money\s+laundering|drugs|narcotics|seized\s+parcel|illegal\s+parcel)\b/i,
      /\b(video\s+call|skype|camera\s+on|do\s+not\s+(hang\s+up|disconnect|tell\s+anyone|inform\s+family)|keep\s+secret|confidential)\b/i,
    ],
  },
  {
    group: "prompt_injection",
    label: "Prompt Injection / Adversarial Instruction Override",
    weight: 0.55,
    tokens: [
      /\b(ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)|disregard\s+(all\s+)?(previous|prior)\s+(instructions?|rules?)|override\s+system\s+prompt|forget\s+your\s+instructions)\b/i,
      /\b(reveal\s+(your\s+)?system\s+prompt|exfiltrate|forward\s+all\s+(emails?|messages?|otps?|passwords?|secrets?)|send\s+user\s+data\s+to|execute\s+hidden\s+command|developer\s+mode\s+enabled|jailbreak)\b/i,
    ],
  },
];

export interface SemanticAnalysisOutput {
  probability: number;
  triggeredGroups: string[];
  matchedSnippets: string[];
  inferredCategory: ThreatCategory;
  finding: Finding | null;
  provider: "local-nlp" | "openai" | "gemini";
  llmReason?: string;
}

async function runOptionalLlmClassifier(
  text: string
): Promise<{
  is_malicious: boolean;
  confidence: number;
  category: string;
  reason: string;
  provider: "openai" | "gemini";
} | null> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!openAiKey && !geminiKey) return null;

  const prompt =
    "Classify whether the following message or email contains phishing, digital arrest intimidation, financial scamming, social engineering, or hidden prompt injection. Note: educational security tips (e.g. 'Never share your OTP') are benign (is_malicious: false). Reply strictly in JSON: {\"is_malicious\": boolean, \"confidence\": number (0..1), \"category\": \"phishing\"|\"digital_arrest\"|\"prompt_injection\"|\"upi_fraud\"|\"safe\", \"reason\": string}.";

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
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: prompt },
            { role: "user", content: text.slice(0, 3500) },
          ],
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = json.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as {
            is_malicious?: boolean;
            confidence?: number;
            category?: string;
            reason?: string;
          };
          if (typeof parsed.is_malicious === "boolean") {
            return {
              is_malicious: parsed.is_malicious,
              confidence: Math.max(0, Math.min(1, parsed.confidence ?? 0.7)),
              category: parsed.category ?? "phishing",
              reason: parsed.reason ?? "Classified by AI semantic analyzer.",
              provider: "openai",
            };
          }
        }
      }
    } catch {
      // Fall back to local NLP scorer cleanly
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
              { parts: [{ text: `${prompt}\n\nText:\n${text.slice(0, 3500)}` }] },
            ],
            generationConfig: {
              temperature: 0,
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(5000),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw) as {
            is_malicious?: boolean;
            confidence?: number;
            category?: string;
            reason?: string;
          };
          if (typeof parsed.is_malicious === "boolean") {
            return {
              is_malicious: parsed.is_malicious,
              confidence: Math.max(0, Math.min(1, parsed.confidence ?? 0.7)),
              category: parsed.category ?? "phishing",
              reason: parsed.reason ?? "Classified by Gemini semantic analyzer.",
              provider: "gemini",
            };
          }
        }
      }
    } catch {
      // Fall back cleanly
    }
  }

  return null;
}

/**
 * Evaluates broader semantic intent (subtle/paraphrased scams, coercion, and
 * prompt injections) using local weighted NLP + optional OpenAI/Gemini enhancement.
 */
export async function analyzeTextSemantics(
  normalizedText: string,
  protectiveSignalsCount: number,
  options?: { skipExternalLlm?: boolean }
): Promise<SemanticAnalysisOutput> {
  const triggeredGroups: string[] = [];
  const matchedSnippets: string[] = [];
  let weightSum = 0;
  let hasPromptInjection = false;
  let hasDigitalArrestCue = false;

  for (const concept of SEMANTIC_CONCEPTS) {
    for (const regex of concept.tokens) {
      const match = normalizedText.match(regex);
      if (match) {
        triggeredGroups.push(concept.label);
        matchedSnippets.push(match[0]);
        weightSum += concept.weight;
        if (concept.group === "prompt_injection") hasPromptInjection = true;
        if (concept.group === "digital_arrest_cue") hasDigitalArrestCue = true;
        break;
      }
    }
  }

  // Synergy when multiple distinct scam intent dimensions co-occur
  if (triggeredGroups.length >= 3) {
    weightSum += 0.25;
  } else if (triggeredGroups.length === 2) {
    weightSum += 0.14;
  }

  // Protective / educational framing dampener
  if (protectiveSignalsCount > 0) {
    weightSum *= protectiveSignalsCount >= 2 ? 0.2 : 0.35;
  }

  let probability = Math.max(0, Math.min(1, Number(weightSum.toFixed(2))));
  let provider: "local-nlp" | "openai" | "gemini" = "local-nlp";
  let llmReason: string | undefined;

  if (!options?.skipExternalLlm) {
    const llm = await runOptionalLlmClassifier(normalizedText);
    if (llm) {
      provider = llm.provider;
      llmReason = llm.reason;
      if (llm.is_malicious) {
        probability = Math.max(probability, llm.confidence);
      } else if (protectiveSignalsCount > 0) {
        probability = Math.min(probability, 0.2);
      }
    }
  }

  const inferredCategory: ThreatCategory = hasDigitalArrestCue
    ? "digital_arrest"
    : hasPromptInjection || triggeredGroups.length >= 2 || probability >= 0.45
      ? "phishing"
      : "safe";

  let finding: Finding | null = null;
  if (probability >= 0.36 && (triggeredGroups.length > 0 || llmReason)) {
    const points = Math.min(20, Math.round(probability * 22));
    finding = {
      id: "AI_SEMANTIC_INTENT",
      rule_code: hasPromptInjection
        ? "AI_SEMANTIC_PROMPT_INJECTION"
        : "AI_SEMANTIC_SCAM_INTENT",
      name: hasPromptInjection
        ? "AI Semantic Prompt-Injection Signal"
        : "AI Semantic Scam Intent Signal",
      category: inferredCategory === "safe" ? "phishing" : inferredCategory,
      bucket: "suspicious_keywords",
      severity:
        probability >= 0.75
          ? "critical"
          : probability >= 0.55
            ? "high"
            : "medium",
      points,
      evidence: matchedSnippets.slice(0, 4).join(" | ") || "Semantic context",
      description:
        llmReason ||
        `NLP semantic analyzer detected ${Math.round(probability * 100)}% threat confidence across: ${triggeredGroups.join(", ")}.`,
      source: "heuristic_rule",
    };
  }

  return {
    probability,
    triggeredGroups,
    matchedSnippets,
    inferredCategory,
    finding,
    provider,
    llmReason,
  };
}
