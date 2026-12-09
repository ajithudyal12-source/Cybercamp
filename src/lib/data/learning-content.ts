export interface LearningModule {
  id: string;
  category: "Phishing" | "Digital Arrest" | "UPI Fraud" | "Malicious APKs";
  title: string;
  readTime: string;
  summary: string;
  redFlags: string[];
  goldenRule: string;
}

export interface SimulatorScenario {
  id: string;
  channel: "SMS" | "WhatsApp Video" | "Email" | "Android APK";
  sender: string;
  message: string;
  isScam: boolean;
  category: string;
  explanation: string;
  indicators: string[];
}

export interface EmergencyPlaybook {
  id: "clicked_link" | "shared_otp" | "installed_apk" | "sent_money";
  title: string;
  urgency: string;
  steps: string[];
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: "phishing-kyc",
    category: "Phishing",
    title: "Spotting Fake Bank & KYC Suspension Messages",
    readTime: "2 min read",
    summary:
      "Scammers use artificial 2-hour deadlines and lookalike links (e.g., sbi-kyc-alert.xyz) to steal netbanking passwords and OTPs.",
    redFlags: [
      "Urgent threats like 'account will be blocked tonight'",
      "Shortened links or domains ending in .xyz, .top, .click",
      "Asking for OTP, CVV, or PAN details via an external web form",
    ],
    goldenRule:
      "Never click a link inside an SMS to update KYC—open your bank's official app directly.",
  },
  {
    id: "digital-arrest-i4c",
    category: "Digital Arrest",
    title: "How Digital Arrest Scams Manipulate Victims",
    readTime: "3 min read",
    summary:
      "Fraudsters impersonate CBI, NCB, ED, or Police on video calls, claiming a parcel with drugs was linked to your Aadhaar, and demand secrecy plus 'verification' transfers.",
    redFlags: [
      "Orders to stay on WhatsApp/Skype video continuously",
      "Fake arrest warrants or 'RBI safe account' transfer demands",
      "Commands not to inform family or local police",
    ],
    goldenRule:
      "There is NO legal concept of digital arrest in India (I4C Advisory). Hang up and dial 1930.",
  },
  {
    id: "upi-collect-fraud",
    category: "UPI Fraud",
    title: "UPI PIN Myth: Receiving vs Paying Money",
    readTime: "2 min read",
    summary:
      "Marketplace buyers or fake refund agents send UPI 'Collect Requests' or QR codes claiming you must enter your UPI PIN to receive cash.",
    redFlags: [
      "'Scan this QR code or enter UPI PIN to receive your refund'",
      "Unsolicited collect requests from unknown handles",
      "Claims of accidental double-transfer demanding instant return",
    ],
    goldenRule:
      "You NEVER need to enter your UPI PIN or scan a QR code to receive money.",
  },
  {
    id: "malicious-apks",
    category: "Malicious APKs",
    title: "Why WhatsApp APKs & Accessibility Permissions Are Dangerous",
    readTime: "2 min read",
    summary:
      "Fake traffic-challan, wedding-invite, or KYC '.apk' files sent over WhatsApp request Accessibility & SMS permissions to silently steal banking OTPs.",
    redFlags: [
      "Files ending in .apk shared in WhatsApp or Telegram chats",
      "Utility/challan apps requesting Read SMS + Accessibility Service",
      "Unknown publisher or off-store installation prompts",
    ],
    goldenRule:
      "Never install .apk files from messaging apps; disable Unknown Sources.",
  },
];

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: "sim-1",
    channel: "SMS",
    sender: "VM-SBIALT",
    message:
      "Dear Customer, your SBI account will be suspended within 2 hours due to incomplete KYC. Update immediately at http://sbi-kyc-update.xyz/login",
    isScam: true,
    category: "Phishing / Brand Spoofing",
    explanation:
      "This is a classic KYC phishing SMS. It uses a 2-hour urgency threat and a non-official '.xyz' domain instead of sbi.co.in / onlinesbi.sbi.",
    indicators: [
      "Artificial 2-hour deadline",
      "Account suspension fear tactic",
      "Spoofed '.xyz' domain",
    ],
  },
  {
    id: "sim-2",
    channel: "WhatsApp Video",
    sender: "+91-98XXXXXX12 (CBI Officer)",
    message:
      "Your Aadhaar was used in a seized FedEx parcel containing narcotics. You are under digital arrest. Keep your camera on, do not tell your family, and transfer Rs 40,000 to RBI verification account.",
    isScam: true,
    category: "Digital Arrest Scam",
    explanation:
      "100% a Digital Arrest scam. Real agencies never place citizens under video surveillance or demand money transfers for clearance.",
    indicators: [
      "Fake parcel crime pretext",
      "Video-call custody & secrecy demand",
      "Verification money transfer demand",
    ],
  },
  {
    id: "sim-3",
    channel: "SMS",
    sender: "AD-HDFCBK",
    message:
      "HDFC Bank Advisory: Never share your OTP, CVV, or UPI PIN with anyone—even callers claiming to be bank or police officials. View alerts safely in the official HDFC MobileBanking app.",
    isScam: false,
    category: "Legitimate Bank Awareness Advisory",
    explanation:
      "This message is genuine awareness guidance. It asks for no credentials, contains no suspicious link, and advises using the official app.",
    indicators: [
      "No links or payment demands",
      "Protective advice against sharing OTP/PIN",
    ],
  },
  {
    id: "sim-4",
    channel: "Android APK",
    sender: "Unknown WhatsApp Contact",
    message:
      "Traffic E-Challan Pending! Download eChallan_Verify.apk to view photo proof and pay Rs 500 fine. Grant SMS and Accessibility permission during setup.",
    isScam: true,
    category: "Malicious APK / Banking Trojan",
    explanation:
      "Fake e-Challan APK scam. Legitimate traffic challans are checked on parivahan.gov.in—never via a WhatsApp '.apk' requesting SMS and Accessibility access.",
    indicators: [
      "APK distributed via WhatsApp",
      "Requests Read SMS + Accessibility Service",
    ],
  },
  {
    id: "sim-5",
    channel: "Email",
    sender: "registrar@college-portal.edu.in",
    message:
      "Reminder: Mid-semester project review schedule has been posted on the official campus noticeboard. Bring your lab record on Friday at 10:00 AM.",
    isScam: false,
    category: "Genuine Institutional Notice",
    explanation:
      "Safe administrative notice with no urgent financial demand, credential solicitation, or deceptive external link.",
    indicators: ["No credential/money request", "No deceptive link"],
  },
];

export const EMERGENCY_PLAYBOOKS: EmergencyPlaybook[] = [
  {
    id: "clicked_link",
    title: "I Clicked a Suspicious Link",
    urgency: "Immediate Check",
    steps: [
      "Close the browser tab immediately—do NOT enter any username, password, card number, or OTP on the page.",
      "If you entered your banking or email password, change it right away from your official app or a clean browser.",
      "Check browser downloads to confirm no '.apk' or unknown file was downloaded.",
    ],
  },
  {
    id: "shared_otp",
    title: "I Shared an OTP, PIN, or CVV",
    urgency: "Critical — Act Within Minutes",
    steps: [
      "Immediately lock/freeze your debit/credit card and disable UPI in your official banking app.",
      "Call your bank's official fraud helpline and reset your netbanking/UPI PIN.",
      "Call India's National Cyber Crime Helpline 1930 and report at cybercrime.gov.in.",
    ],
  },
  {
    id: "installed_apk",
    title: "I Installed a Suspicious APK or Remote App",
    urgency: "Critical — Isolate Device",
    steps: [
      "Turn ON Airplane Mode (or disconnect Wi-Fi and Mobile Data) immediately so the app cannot forward OTPs.",
      "Uninstall the unknown APK / AnyDesk / QuickSupport from Settings -> Apps (revoke Device Admin/Accessibility first if needed).",
      "Run Google Play Protect, change banking passwords from another trusted device, and monitor statements.",
    ],
  },
  {
    id: "sent_money",
    title: "I Transferred Money to a Scammer",
    urgency: "Golden Hour — Call 1930 Now",
    steps: [
      "Dial 1930 immediately with the UTR / Transaction Reference Number, amount, date, and scammer UPI/account ID.",
      "File a formal Financial Cyber Fraud report on cybercrime.gov.in.",
      "Contact your bank immediately with the complaint acknowledgement number to mark a lien on the fraudster's account.",
    ],
  },
];
