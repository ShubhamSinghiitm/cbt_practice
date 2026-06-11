/**
 * Translation Utility for CBT Exam
 */

export type Language = "en" | "hi";

export interface TranslationDict {
  systemName: string;
  candidateName: string;
  subject: string;
  timeLeft: string;
  viewIn: string;
  instructions: string;
  generalInstructions: string;
  readInstructions: string;
  next: string;
  previous: string;
  submit: string;
  submitTest: string;
  saveNext: string;
  markReview: string;
  clearResponse: string;
  questionType: string;
  marks: string;
  negativeMarks: string;
  profile: string;
  questionNo: string;
  legendAnswered: string;
  legendNotAnswered: string;
  legendNotVisited: string;
  legendMarkedReview: string;
  legendAnsMarkedReview: string;
  beginTest: string;
  changeTest: string;
  acknowledgementText: string;
  readyBegin: string;
  timeRemaining: string;
  calculator: string;
  filterAll: string;
  filterAnswered: string;
  filterUnanswered: string;
  filterMarked: string;
  filterBookmarked: string;
  examSummaryTitle: string;
  sectionSummary: string;
  totalQs: string;
  answeredCount: string;
  notAnsweredCount: string;
  markedReviewCount: string;
  notVisitedCount: string;
  areYouSureSubmit: string;
  backToTest: string;
  confirmSubmit: string;
  submittingText: string;
  keyboardShortcuts: string;
  keyboardKeysDesc: string;
  saveNextShort: string;
  markReviewShort: string;
  nextShort: string;
  prevShort: string;
  examConsole: string;
}

export const translations: Record<Language, TranslationDict> = {
  en: {
    systemName: "System Name :",
    candidateName: "Candidate Name :",
    subject: "Subject :",
    timeLeft: "Time Left",
    viewIn: "View In :",
    instructions: "Instructions",
    generalInstructions: "General Instructions",
    readInstructions: "Please read the instructions carefully before starting the exam.",
    next: "Next",
    previous: "Previous",
    submit: "Submit",
    submitTest: "Submit Test",
    saveNext: "Save & Next",
    markReview: "Mark for Review & Next",
    clearResponse: "Clear Response",
    questionType: "Question Type :",
    marks: "Marks",
    negativeMarks: "Negative",
    profile: "Profile",
    questionNo: "Question No :",
    legendAnswered: "You have answered the question.",
    legendNotAnswered: "You have visited but not answered the question.",
    legendNotVisited: "You have not visited the question yet.",
    legendMarkedReview: "You have not answered the question but have marked it for review.",
    legendAnsMarkedReview: "The question is answered and marked for review. It will be evaluated.",
    beginTest: "Begin Test",
    changeTest: "Change Test / Name",
    acknowledgementText: "I have read and understood all the instructions. I agree that in case of any discrepancy or offline network crash during practice, my data will be synced with local storage.",
    readyBegin: "I am ready to begin the practice test.",
    timeRemaining: "Time Left :",
    calculator: "Calculator",
    filterAll: "All Qs",
    filterAnswered: "Answered",
    filterUnanswered: "Unanswered",
    filterMarked: "Marked",
    filterBookmarked: "Bookmarked",
    examSummaryTitle: "Exam Submission Summary",
    sectionSummary: "Section Summary",
    totalQs: "Total Questions",
    answeredCount: "Answered",
    notAnsweredCount: "Not Answered",
    markedReviewCount: "Marked for Review",
    notVisitedCount: "Not Visited",
    areYouSureSubmit: "Are you sure you want to submit your test? You will not be able to change your answers after submission.",
    backToTest: "Back to Test",
    confirmSubmit: "Confirm Submission",
    submittingText: "Submitting answers...",
    keyboardShortcuts: "Keyboard Shortcuts for Quick Navigation",
    keyboardKeysDesc: "You can use the following keyboard shortcuts while in the exam interface:",
    saveNextShort: "Save & Next",
    markReviewShort: "Mark for Review",
    nextShort: "Next (Skip)",
    prevShort: "Previous Qs",
    examConsole: "Exam Console",
  },
  hi: {
    systemName: "सिस्टम का नाम :",
    candidateName: "अभ्यर्थी का नाम :",
    subject: "विषय :",
    timeLeft: "शेष समय",
    viewIn: "देखें :",
    instructions: "निर्देश",
    generalInstructions: "सामान्य निर्देश",
    readInstructions: "कृपया परीक्षा शुरू करने से पहले निर्देशों को ध्यान से पढ़ें।",
    next: "अगला",
    previous: "पिछला",
    submit: "सबमिट करें",
    submitTest: "परीक्षा समाप्त करें",
    saveNext: "सहेजें और अगला",
    markReview: "समीक्षा के लिए चिह्नित करें और अगला",
    clearResponse: "उत्तर साफ़ करें",
    questionType: "प्रश्न का प्रकार :",
    marks: "अंक",
    negativeMarks: "ऋणात्मक",
    profile: "प्रोफ़ाइल",
    questionNo: "प्रश्न संख्या :",
    legendAnswered: "आपने प्रश्न का उत्तर दे दिया है।",
    legendNotAnswered: "आपने प्रश्न देख लिया है लेकिन उत्तर नहीं दिया है।",
    legendNotVisited: "आप अभी तक प्रश्न पर नहीं गए हैं।",
    legendMarkedReview: "आपने प्रश्न का उत्तर नहीं दिया है लेकिन समीक्षा के लिए चिह्नित किया है।",
    legendAnsMarkedReview: "प्रश्न का उत्तर दिया गया है और समीक्षा के लिए चिह्नित भी है। इसका मूल्यांकन किया जाएगा।",
    beginTest: "परीक्षा शुरू करें",
    changeTest: "परीक्षा / नाम बदलें",
    acknowledgementText: "मैंने सभी निर्देशों को पढ़ और समझ लिया है। मैं सहमत हूँ कि अभ्यास के दौरान किसी भी विसंगति या ऑफ़लाइन नेटवर्क क्रैश के मामले में, मेरा डेटा स्थानीय स्टोरेज के साथ समन्वयित किया जाएगा।",
    readyBegin: "मैं अभ्यास परीक्षा शुरू करने के लिए तैयार हूँ।",
    timeRemaining: "शेष समय :",
    calculator: "कैलकुलेटर",
    filterAll: "सभी प्रश्न",
    filterAnswered: "उत्तर दिए गए",
    filterUnanswered: "उत्तर नहीं दिए",
    filterMarked: "चिह्नित",
    filterBookmarked: "पसंदीदा",
    examSummaryTitle: "परीक्षा सबमिशन सारांश",
    sectionSummary: "अनुभाग सारांश",
    totalQs: "कुल प्रश्न",
    answeredCount: "उत्तर दिया",
    notAnsweredCount: "उत्तर नहीं दिया",
    markedReviewCount: "समीक्षा के लिए चिह्नित",
    notVisitedCount: "नहीं देखा",
    areYouSureSubmit: "क्या आप वाकई अपनी परीक्षा सबमिट करना चाहते हैं? सबमिशन के बाद आप अपने उत्तर नहीं बदल पाएंगे।",
    backToTest: "परीक्षा पर वापस जाएं",
    confirmSubmit: "सबमिशन की पुष्टि करें",
    submittingText: "उत्तर सबमिट किए जा रहे हैं...",
    keyboardShortcuts: "त्वरित नेविगेशन के लिए कीबोर्ड शॉर्टकट",
    keyboardKeysDesc: "आप परीक्षा इंटरफ़ेस में निम्नलिखित कीबोर्ड शॉर्टकट का उपयोग कर सकते हैं:",
    saveNextShort: "सहेजें और अगला",
    markReviewShort: "समीक्षा के लिए चिह्नित करें",
    nextShort: "अगला (छोड़ें)",
    prevShort: "पिछला प्रश्न",
    examConsole: "परीक्षा कंसोल",
  },
};

/**
 * Splits and retrieves translation for bilingual content formatted as "English ||| Hindi".
 * If the selected language is Hindi and a translation exists, returns Hindi.
 * Otherwise returns the English version or the original text.
 */
export function getTranslation(text: string | null | undefined, lang: Language): string {
  if (!text) return "";
  const parts = text.split("|||");
  if (parts.length < 2) {
    return text.trim();
  }
  
  if (lang === "hi") {
    return parts[1].trim();
  }
  return parts[0].trim();
}
