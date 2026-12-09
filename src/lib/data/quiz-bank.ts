import { randomBytes } from "crypto";
import type { QuizQuestionClient, QuizSubmissionResult } from "@/types/community";

interface InternalQuizQuestion extends QuizQuestionClient {
  correct_index: number;
  explanation: string;
}

const QUIZ_QUESTIONS: InternalQuizQuestion[] = [
  {
    id: "q1",
    category: "Digital Arrest",
    question:
      "Under Indian law (as clarified by I4C's March 2025 advisory), what is the legal status of 'Digital Arrest' over WhatsApp or Skype video calls?",
    options: [
      "It is used only for high-value tax disputes",
      "There is NO legal concept of digital arrest; it is a cyber scam",
      "It is valid if the caller shows a CBI badge on video",
      "It applies for 24 hours until a verification fee is paid",
    ],
    correct_index: 1,
    explanation:
      "I4C explicitly clarifies that 'digital arrest' does not exist in Indian law. Real agencies never place citizens under video confinement.",
  },
  {
    id: "q2",
    category: "Phishing",
    question:
      "You receive an SMS: 'Your SBI account will be blocked in 2 hours. Update KYC at http://sbi-kyc-update.xyz'. What is the strongest red flag?",
    options: [
      "The SMS uses uppercase letters",
      "Urgent blocking threat combined with an unofficial '.xyz' domain",
      "The bank mentions KYC",
      "It arrived during business hours",
    ],
    correct_index: 1,
    explanation:
      "Legitimate banks do not threaten 2-hour suspension with third-party '.xyz' domains. Always open the official banking app directly.",
  },
  {
    id: "q3",
    category: "UPI Fraud",
    question:
      "A buyer on an online marketplace sends a UPI QR code and asks you to enter your UPI PIN to receive your ₹5,000 payment. What happens if you enter your PIN?",
    options: [
      "₹5,000 is credited to your bank account",
      "Your KYC is verified safely",
      "₹5,000 is debited FROM your account to the scammer",
      "Nothing happens until you share your Aadhaar",
    ],
    correct_index: 2,
    explanation:
      "You NEVER enter your UPI PIN or scan a QR code to receive money. Entering your PIN authorizes an outgoing debit.",
  },
  {
    id: "q4",
    category: "Malicious Apps",
    question:
      "Why is an unknown '.apk' file received on WhatsApp requesting Accessibility Service and Read SMS permissions especially dangerous?",
    options: [
      "It uses too much battery",
      "It can read screen content, intercept banking OTPs, and automate taps",
      "It slows down Wi-Fi speed",
      "It disables Bluetooth",
    ],
    correct_index: 1,
    explanation:
      "Combining BIND_ACCESSIBILITY_SERVICE with READ_SMS is a classic Android banking trojan pattern used to steal OTPs silently.",
  },
  {
    id: "q5",
    category: "URL Security",
    question:
      "Which of the following statements about HTTPS (the padlock icon) is accurate?",
    options: [
      "HTTPS guarantees a website is official and safe",
      "Only government websites can obtain HTTPS certificates",
      "HTTPS only encrypts traffic in transit; phishing sites also use HTTPS",
      "Phishing links always start with http://",
    ],
    correct_index: 2,
    explanation:
      "Free TLS certificates let phishing domains use HTTPS too. Always check the actual registered domain name, not just the padlock.",
  },
  {
    id: "q6",
    category: "Emergency Response",
    question:
      "If you accidentally transferred money to a cyber fraudster in India, what is the immediate first helpline to call during the golden hour?",
    options: [
      "1930 (National Cyber Crime Helpline) and cybercrime.gov.in",
      "Wait 7 days before informing anyone",
      "Pay an extra verification fee to reverse the transfer",
      "Post the UTR number on social media comments",
    ],
    correct_index: 0,
    explanation:
      "Dialing 1930 immediately with the transaction UTR helps law enforcement freeze fraudulent fund trails.",
  },
  {
    id: "q7",
    category: "URL Security",
    question:
      "If you see a link formatted like 'https://hdfcbank.com@verify-kyc-login.xyz', which server does the browser actually connect to?",
    options: [
      "hdfcbank.com",
      "verify-kyc-login.xyz",
      "Both domains simultaneously",
      "Google Safe Browsing",
    ],
    correct_index: 1,
    explanation:
      "In URLs containing '@', the part before '@' is treated as userinfo while the actual target host is after '@' (verify-kyc-login.xyz).",
  },
  {
    id: "q8",
    category: "Social Engineering",
    question:
      "A caller claiming to be a Customs officer says 'Do not tell your family or local police about this classified case.' Why do scammers insist on secrecy?",
    options: [
      "To protect your privacy under banking rules",
      "Because video calls are encrypted",
      "To isolate you so family or police cannot warn you that it is a scam",
      "Because RBI requires confidentiality agreements",
    ],
    correct_index: 2,
    explanation:
      "Secrecy and isolation keep victims panicked and prevent trusted family members from exposing the fraud.",
  },
];

export function getPublicQuizQuestions(): QuizQuestionClient[] {
  return QUIZ_QUESTIONS.map((q) => ({
    id: q.id,
    category: q.category,
    question: q.question,
    options: q.options,
  }));
}

export function gradeQuizSubmission(input: {
  participant_name: string;
  answers: Array<{ question_id: string; selected_index: number }>;
}): QuizSubmissionResult {
  const answerMap = new Map(
    input.answers.map((a) => [a.question_id, a.selected_index])
  );

  let correctCount = 0;
  const review = QUIZ_QUESTIONS.map((q) => {
    const selected = answerMap.get(q.id) ?? -1;
    const isCorrect = selected === q.correct_index;
    if (isCorrect) correctCount += 1;
    return {
      id: q.id,
      question: q.question,
      selected_index: selected,
      correct_index: q.correct_index,
      is_correct: isCorrect,
      explanation: q.explanation,
    };
  });

  const total = QUIZ_QUESTIONS.length;
  const scorePercent = Math.round((correctCount / total) * 100);
  const passed = scorePercent >= 70;

  const achievements: string[] = [];
  if (scorePercent >= 70) achievements.push("CyberCamp Certified Defender");
  if (scorePercent === 100) achievements.push("Zero-Click Eagle Eye (100%)");
  const daCorrect = review.find((r) => r.id === "q1")?.is_correct;
  if (daCorrect) achievements.push("Digital Arrest Mythbuster");

  const certificateCode = passed
    ? `CC-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`
    : null;

  return {
    score_percent: scorePercent,
    correct_count: correctCount,
    total_questions: total,
    passed,
    certificate_code: certificateCode,
    participant_name: input.participant_name,
    achievements_unlocked: achievements,
    review,
    issued_at: new Date().toISOString(),
  };
}
