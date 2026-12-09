-- CyberCamp Seed Data for Initial Detection Rules & Known Threat Indicators

insert into public.detection_rules (rule_code, rule_name, category, bucket, pattern, severity, points, active)
values
  ('PHISH_URGENCY', 'Urgent Deadline Pressure', 'phishing', 'suspicious_keywords', '(within\\s+\\d+\\s*(hours?|hrs?|mins?|minutes?)|immediately|act\\s+now|last\\s+warning|expires?\\s+today)', 'medium', 10, true),
  ('PHISH_ACCOUNT_SUSPEND', 'Account Suspension Threat', 'phishing', 'phishing_patterns', '(account\\s+(will\\s+be\\s+)?(blocked|suspended|frozen|deactivated|closed)|kyc\\s+(expired|incomplete|pending|update))', 'high', 15, true),
  ('PHISH_OTP_PIN', 'Credential or OTP Solicitation', 'phishing', 'financial_or_identity', '(share|send|enter|verify|confirm)\\s+(your\\s+)?(otp|pin|cvv|mpin|upi\\s+pin|password)', 'critical', 15, true),
  ('DA_AGENCY_IMPERSONATION', 'Law Enforcement or Agency Impersonation', 'digital_arrest', 'phishing_patterns', '(cbi|ncb|enforcement\\s+directorate|cyber\\s*crime\\s*(cell|branch|police)|mumbai\\s+police|delhi\\s+police|supreme\\s+court|trai|customs\\s+officer)', 'high', 18, true),
  ('DA_DIGITAL_CUSTODY', 'Digital Arrest or Video Surveillance Threat', 'digital_arrest', 'phishing_patterns', '(digital\\s+arrest|under\\s+digital\\s+custody|video\\s+(call|verification)\\s+surveillance|keep\\s+(your\\s+)?camera\\s+on|do\\s+not\\s+disconnect)', 'critical', 20, true),
  ('DA_SECRECY_DEMAND', 'Secrecy and Isolation Intimidation', 'digital_arrest', 'financial_or_identity', '(do\\s+not\\s+(tell|inform)\\s+(anyone|family|relatives)|confidential\\s+investigation|non[- ]?disclosure)', 'high', 15, true)
on conflict (rule_code) do nothing;
