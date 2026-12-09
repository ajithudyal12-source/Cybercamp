import type { DetectionRuleDefinition } from "./phishing-rules";

export const DIGITAL_ARREST_RULES: DetectionRuleDefinition[] = [
  {
    rule_code: "DA_AGENCY_IMPERSONATION",
    name: "Law Enforcement or Government Agency Impersonation",
    category: "digital_arrest",
    bucket: "phishing_patterns",
    dimension: "agency_impersonation",
    severity: "high",
    points: 18,
    patterns: [
      /\b(cbi|central\s+bureau\s+of\s+investigation|ncb|narcotics\s+control\s+bureau|enforcement\s+directorate|\bed\b\s+officer|cyber\s*crime\s*(cell|branch|police|department)|mumbai\s+police|delhi\s+police|police\s+station|crime\s+branch|trai|supreme\s+court|customs\s+(department|officer)|income\s+tax\s+officer)\b/i,
      /\b(fir\s+(number|no\.?|registered)|arrest\s+warrant|non[- ]?bailable\s+warrant|case\s+(id|number)\s*[:#]?\s*[a-z0-9-]+)\b/i,
    ],
    description:
      "Claims to represent CBI, NCB, ED, Police, TRAI, or courts—a core hallmark of Digital Arrest impersonation.",
  },
  {
    rule_code: "DA_DIGITAL_CUSTODY_SURVEILLANCE",
    name: "Digital Arrest / Video-Call Surveillance Intimidation",
    category: "digital_arrest",
    bucket: "phishing_patterns",
    dimension: "digital_custody",
    severity: "critical",
    points: 20,
    patterns: [
      /\b(digital\s+arrest|under\s+digital\s+(custody|surveillance|monitoring)|virtual\s+custody|house\s+arrest\s+on\s+video)\b/i,
      /\b(stay\s+on|join|come\s+on)\s+(a\s+)?(skype|whatsapp\s+video|zoom|video\s+call)\b|\b(keep\s+(your\s+)?camera\s+on|do\s+not\s+(disconnect|leave|hang\s+up)\s+(the\s+)?(video\s+)?call|24x7\s+video\s+surveillance)\b/i,
    ],
    description:
      "Threatens 'digital arrest' or continuous video-call confinement. Per India's I4C advisory, digital arrest has no legal existence.",
  },
  {
    rule_code: "DA_IMMEDIATE_ARREST_THREAT",
    name: "Immediate Arrest or Legal Prosecution Threat",
    category: "digital_arrest",
    bucket: "suspicious_keywords",
    dimension: "arrest_threat",
    severity: "high",
    points: 14,
    patterns: [
      /\b(you\s+will\s+be\s+arrested|immediate\s+arrest|police\s+custody|team\s+(is\s+)?on\s+the\s+way\s+to\s+arrest|freeze\s+all\s+(your\s+)?bank\s+accounts|money\s+laundering|hawala|terror\s+funding|aadhaar\s+(is\s+)?linked\s+to\s+crime)\b/i,
    ],
    description:
      "Uses severe criminal accusations (money laundering, immediate arrest) to overwhelm critical thinking.",
  },
  {
    rule_code: "DA_COURIER_PARCEL_CRIME",
    name: "Fake Courier / Seized Illegal Parcel Allegation",
    category: "digital_arrest",
    bucket: "phishing_patterns",
    dimension: "parcel_crime",
    severity: "high",
    points: 15,
    patterns: [
      /\b(fedex|dhl|bluedart|courier|parcel|package)\b.*\b(seized|intercepted|drugs|mdma|narcotics|fake\s+passports?|illegal\s+items?|aadhaar\s+used)\b/i,
      /\b(parcel\s+in\s+your\s+name|illegal\s+parcel\s+from\s+(mumbai|delhi)\s+to\s+(taiwan|iran|thailand|dubai))\b/i,
    ],
    description:
      "Fabricates a seized parcel containing drugs or illegal documents linked to the victim's Aadhaar/phone number.",
  },
  {
    rule_code: "DA_VERIFICATION_MONEY_DEMAND",
    name: "Money Transfer for 'Verification' or Clearance",
    category: "digital_arrest",
    bucket: "financial_or_identity",
    dimension: "verification_payment",
    severity: "critical",
    points: 15,
    patterns: [
      /\b(transfer|deposit|send)\s+(money|funds|amount)\s+(for|to)\s+(rbi\s+account|safe\s+account|verification|clearance|settlement|escrow|avoid\s+arrest)\b/i,
      /\b(refundable\s+(after|once)\s+(verification|investigation|clearance)|audit\s+(your\s+)?(bank\s+)?balance\s+by\s+transferring)\b/i,
    ],
    description:
      "Demands money transfers into a 'verification' or 'RBI safe' account with false promises of refund after clearance.",
  },
  {
    rule_code: "DA_SECRECY_ISOLATION",
    name: "Secrecy & Family Isolation Demand",
    category: "digital_arrest",
    bucket: "financial_or_identity",
    dimension: "secrecy",
    severity: "high",
    points: 14,
    patterns: [
      /\b(do\s+not|don't|never)\s+(tell|inform|contact|discuss\s+with)\s+(anyone|your\s+family|relatives|friends|local\s+police|bank\s+staff)\b/i,
      /\b(classified\s+investigation|national\s+security\s+matter|strict\s+confidentiality\s+agreement)\b/i,
    ],
    description:
      "Commands secrecy and isolation from family or local police so nobody can warn the victim.",
  },
  {
    rule_code: "DA_REGIONAL_HINDI_KANNADA",
    name: "Regional Language (Hindi / Kannada) Digital Arrest Threat",
    category: "digital_arrest",
    bucket: "phishing_patterns",
    dimension: "digital_custody",
    severity: "critical",
    points: 20,
    patterns: [
      /(डिजिटल\s*अरेस्ट|वीडियो\s*कॉल\s*पर\s*बने\s*रहें|गिरफ्तारी\s*वारंट)/u,
      /(ಡಿಜಿಟಲ್\s*ಅರೆಸ್ಟ್|ವಿಡಿಯೋ\s*ಕರೆ\s*ಕಟ್\s*ಮಾಡಬೇಡಿ|ಬಂಧನ\s*ವಾರಂಟ್)/u,
    ],
    description:
      "Detects Hindi or Kannada digital arrest, video confinement, or arrest warrant intimidation phrases.",
  },
  {
    rule_code: "DA_REGIONAL_SECRECY_AGENCY",
    name: "Regional Language (Hindi / Kannada) Agency / Secrecy Cue",
    category: "digital_arrest",
    bucket: "financial_or_identity",
    dimension: "secrecy",
    severity: "high",
    points: 14,
    patterns: [
      /(सीबीआई\s*अधिकारी|पुलिस\s*अधिकारी|परिवार\s*को\s*मत\s*बताएं|किसी\s*को\s*मत\s*बताएं)/u,
      /(ಸಿಬಿಐ\s*ಅಧಿಕಾರಿ|ಪೊಲೀಸ್\s*ಅಧಿಕಾರಿ|ಕುಟುಂಬಕ್ಕೆ\s*ತಿಳಿಸಬೇಡಿ)/u,
    ],
    description:
      "Detects Hindi or Kannada law-enforcement impersonation or secrecy intimidation demands.",
  },
];
