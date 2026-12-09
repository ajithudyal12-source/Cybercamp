import { z } from "zod";

export const analyzeTextSchema = z.object({
  content: z
    .string()
    .trim()
    .min(3, "Please paste at least 3 characters to analyze.")
    .max(10000, "Message exceeds the 10,000-character safety limit."),
  category_hint: z
    .enum(["auto", "phishing", "digital_arrest", "sms", "whatsapp", "email"])
    .optional()
    .default("auto"),
  save_history: z.boolean().optional().default(false),
});

export const analyzeUrlSchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, "Please enter a valid URL or domain.")
    .max(2048, "URL exceeds the 2,048-character limit."),
  save_history: z.boolean().optional().default(false),
});

export const analyzeAppSchema = z.object({
  app_name: z
    .string()
    .trim()
    .min(2, "Please enter the application name.")
    .max(120, "Application name is too long."),
  package_name: z
    .string()
    .trim()
    .min(3, "Please enter a package ID (e.g., com.example.app).")
    .max(180, "Package ID is too long."),
  developer_name: z
    .string()
    .trim()
    .max(120, "Developer name is too long.")
    .optional()
    .default(""),
  install_source: z.enum([
    "google_play",
    "apple_app_store",
    "official_website",
    "whatsapp_telegram",
    "third_party_store",
    "unknown_apk",
  ]),
  requested_permissions: z
    .array(z.string().trim().min(2).max(100))
    .max(60)
    .default([]),
  apk_sha256: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{64}$/, "SHA-256 hash must be 64 hex characters.")
    .optional(),
  apk_file_name: z.string().trim().max(180).optional(),
  apk_file_size_bytes: z.number().int().min(0).max(2_000_000_000).optional(),
  save_history: z.boolean().optional().default(false),
});

export const aiExplainSchema = z.object({
  question: z.string().trim().max(1000).optional().default(""),
  scan_result: z
    .object({
      input_type: z.enum(["text", "url", "app", "qr", "email"]),
      risk_score: z.number().min(0).max(100),
      risk_level: z.enum(["low", "moderate", "high", "critical"]),
      threat_category: z.string(),
      why_flagged: z.string(),
      findings: z
        .array(
          z.object({
            name: z.string(),
            severity: z.string(),
            description: z.string(),
            evidence: z.string(),
          })
        )
        .max(25),
      recommendations: z.array(z.string()).max(15),
    })
    .optional(),
});

export const analyzeQrSchema = z.object({
  payload: z
    .string()
    .trim()
    .min(2, "QR payload is empty.")
    .max(4096, "QR payload exceeds the 4,096-character limit."),
  save_history: z.boolean().optional().default(false),
});

export const analyzeEmailSchema = z.object({
  sender_email: z
    .string()
    .trim()
    .max(240, "Sender header is too long.")
    .optional()
    .default(""),
  reply_to: z
    .string()
    .trim()
    .max(240, "Reply-To header is too long.")
    .optional()
    .default(""),
  subject: z
    .string()
    .trim()
    .max(300, "Subject is too long.")
    .optional()
    .default(""),
  body: z
    .string()
    .trim()
    .min(5, "Please paste at least 5 characters of the email body.")
    .max(15000, "Email body exceeds the 15,000-character limit."),
  save_history: z.boolean().optional().default(false),
});

export type AnalyzeTextInput = z.infer<typeof analyzeTextSchema>;
export type AnalyzeUrlInput = z.infer<typeof analyzeUrlSchema>;
export type AnalyzeAppInput = z.infer<typeof analyzeAppSchema>;
export type AiExplainInput = z.infer<typeof aiExplainSchema>;
export type AnalyzeQrInput = z.infer<typeof analyzeQrSchema>;
export type AnalyzeEmailInput = z.infer<typeof analyzeEmailSchema>;
