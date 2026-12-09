import { z } from "zod";

export const createScamReportSchema = z.object({
  category: z.enum([
    "phishing",
    "digital_arrest",
    "malicious_url",
    "suspicious_app",
    "upi_fraud",
  ]),
  channel: z.enum(["sms", "whatsapp", "call", "email", "website", "apk"]),
  indicator: z
    .string()
    .trim()
    .min(3, "Please enter the suspicious domain, app name, or masked sender.")
    .max(200, "Indicator is too long."),
  description: z
    .string()
    .trim()
    .min(10, "Please describe the scam pattern (at least 10 characters).")
    .max(1500, "Description must be under 1,500 characters."),
});

export const moderateReportSchema = z.object({
  report_id: z.string().trim().min(1),
  status: z.enum(["approved", "rejected"]),
  moderator_notes: z.string().trim().max(300).optional().default(""),
});

export const quizSubmitSchema = z.object({
  participant_name: z
    .string()
    .trim()
    .min(2, "Please enter your name for the certificate.")
    .max(80, "Name is too long."),
  answers: z
    .array(
      z.object({
        question_id: z.string().min(1),
        selected_index: z.number().int().min(0).max(5),
      })
    )
    .min(1),
});

export const ruleToggleSchema = z.object({
  rule_code: z.string().trim().min(2).max(80),
  active: z.boolean(),
});
