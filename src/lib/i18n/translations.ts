export type SupportedLang = "en" | "hi" | "kn";

export interface UiDictionary {
  tagline: string;
  familyModeLabel: string;
  familyBanner: string;
  emergencyCta: string;
  readAloud: string;
  stopSpeaking: string;
  riskLabels: {
    low: string;
    moderate: string;
    high: string;
    critical: string;
  };
  emergencyAdvice: string;
}

export const TRANSLATIONS: Record<SupportedLang, UiDictionary> = {
  en: {
    tagline: "Think Before You Click. Detect Before You Trust.",
    familyModeLabel: "Family Safe Mode",
    familyBanner:
      "Family Safe Mode Active — Simplified large-text alerts. Never share OTP, PIN, or transfer money on video calls. Dial 1930 for help.",
    emergencyCta: "Call 1930 Now",
    readAloud: "Read Result Aloud",
    stopSpeaking: "Stop Voice",
    riskLabels: {
      low: "Low Risk",
      moderate: "Moderate Risk",
      high: "High Risk",
      critical: "Critical Risk",
    },
    emergencyAdvice:
      "Disconnect immediately, do not pay or share OTP, and report on cybercrime.gov.in or helpline 1930.",
  },
  hi: {
    tagline: "क्लिक करने से पहले सोचें। भरोसा करने से पहले जांचें।",
    familyModeLabel: "फ़ैमिली सेफ मोड",
    familyBanner:
      "फ़ैमिली सेफ मोड चालू है — कभी भी OTP, PIN साझा न करें और वीडियो कॉल पर पैसे न भेजें। मदद के लिए 1930 डायल करें।",
    emergencyCta: "1930 पर कॉल करें",
    readAloud: "परिणाम सुनें",
    stopSpeaking: "आवाज़ रोकें",
    riskLabels: {
      low: "कम जोखिम",
      moderate: "मध्यम जोखिम",
      high: "उच्च जोखिम",
      critical: "गंभीर जोखिम",
    },
    emergencyAdvice:
      "तुरंत कॉल काटें, कोई OTP या पैसा न भेजें, और cybercrime.gov.in या हेल्पलाइन 1930 पर शिकायत दर्ज करें।",
  },
  kn: {
    tagline: "ಕ್ಲಿಕ್ ಮಾಡುವ ಮೊದಲು ಯೋಚಿಸಿ. ನಂಬುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.",
    familyModeLabel: "ಕುಟುಂಬ ಸುರಕ್ಷಾ ಮೋಡ್",
    familyBanner:
      "ಕುಟುಂಬ ಸುರಕ್ಷಾ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ — OTP, PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ ಮತ್ತು ವಿಡಿಯೋ ಕರೆಯಲ್ಲಿ ಹಣ ಕಳುಹಿಸಬೇಡಿ. ಸಹಾಯಕ್ಕಾಗಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.",
    emergencyCta: "1930 ಗೆ ಕರೆ ಮಾಡಿ",
    readAloud: "ಫಲಿತಾಂಶ ಕೇಳಿ",
    stopSpeaking: "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ",
    riskLabels: {
      low: "ಕಡಿಮೆ ಅಪಾಯ",
      moderate: "ಮಧ್ಯಮ ಅಪಾಯ",
      high: "ಹೆಚ್ಚಿನ ಅಪಾಯ",
      critical: "ಗಂಭೀರ ಅಪಾಯ",
    },
    emergencyAdvice:
      "ತಕ್ಷಣ ಕರೆ ಕಟ್ ಮಾಡಿ, OTP ಅಥವಾ ಹಣ ಕಳುಹಿಸಬೇಡಿ ಮತ್ತು cybercrime.gov.in ಅಥವಾ 1930 ಸಹಾಯವಾಣಿಗೆ ದೂರು ನೀಡಿ.",
  },
};

export const SPEECH_LOCALES: Record<SupportedLang, string> = {
  en: "en-IN",
  hi: "hi-IN",
  kn: "kn-IN",
};
