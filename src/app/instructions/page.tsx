"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CbtBadge } from "@/components/CbtBadge";
import { FileText, ArrowLeft, ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { translations, getTranslation, Language } from "@/lib/translations";

export default function InstructionsPage() {
  const router = useRouter();
  const [candidateName, setCandidateName] = useState("");
  const [testId, setTestId] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testDuration, setTestDuration] = useState(90);
  const [acknowledged, setAcknowledged] = useState(false);
  const [lang, setLang] = useState<Language>("en");

  useEffect(() => {
    // Get candidate and test details from localStorage
    const name = localStorage.getItem("candidate_name");
    const tid = localStorage.getItem("selected_test_id");
    const title = localStorage.getItem("selected_test_title");
    const duration = localStorage.getItem("selected_test_duration");
    const storedLang = localStorage.getItem("cbt_lang") as Language;

    if (!name || !tid) {
      router.push("/"); // Redirect back to login if not logged in
      return;
    }

    setCandidateName(name);
    setTestId(tid);
    setTestTitle(title || "CBT Practice Test");
    setTestDuration(duration ? parseInt(duration) : 90);

    if (storedLang === "en" || storedLang === "hi") {
      setLang(storedLang);
    }
  }, [router]);

  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem("cbt_lang", newLang);
  };

  const handleBeginTest = () => {
    if (!acknowledged) return;
    router.push(`/exam/${testId}`);
  };

  const t = translations[lang];

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col font-sans text-slate-800 dark:text-zinc-200">
      {/* Header Bar */}
      <header className="bg-[#4D4C38] dark:bg-zinc-900 border-b border-[#3D3E2E] dark:border-zinc-800 text-[#FAF6EC] py-3 px-4 md:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#FFC53D]" />
            <h1 className="text-lg md:text-xl font-bold tracking-wide">{t.generalInstructions}</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-xs">
              <span className="text-[#E5D7C2]">{t.candidateName} </span>
              <span className="font-bold text-[#FFC53D]">{candidateName}</span>
            </div>

            {/* Language Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-[#3D3E2E] border border-[#C8B185]/30 text-white px-2.5 py-1 rounded-sm text-xs">
              <span className="text-[#E5D7C2] font-semibold">{t.viewIn}</span>
              <select
                value={lang}
                onChange={(e) => handleLangChange(e.target.value as Language)}
                className="bg-transparent font-bold focus:outline-none cursor-pointer text-[#FFC53D] border-none"
              >
                <option value="en" className="bg-[#4D4C38] text-white">English</option>
                <option value="hi" className="bg-[#4D4C38] text-[#FFC53D]">हिन्दी (Hindi)</option>
              </select>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6 flex flex-col gap-6">
        
        {/* Test Overview Card */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-sm p-4 shadow-sm flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#4D4C38] dark:text-zinc-100">{getTranslation(testTitle, lang)}</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{t.readInstructions}</p>
          </div>
          <div className="flex gap-4 md:gap-8">
            <div className="text-center bg-white dark:bg-zinc-800 px-4 py-2 border border-slate-200 dark:border-zinc-800 rounded-sm">
              <span className="block text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-semibold">
                {lang === "hi" ? "अवधि" : "Duration"}
              </span>
              <span className="text-lg font-bold text-[#1C7497]">{testDuration} {lang === "hi" ? "मिनट" : "Minutes"}</span>
            </div>
            <div className="text-center bg-white dark:bg-zinc-800 px-4 py-2 border border-slate-200 dark:border-zinc-800 rounded-sm">
              <span className="block text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-semibold font-sans">
                {lang === "hi" ? "अंक योजना" : "Marks Scheme"}
              </span>
              <span className="text-lg font-bold text-[#1C7497]">+1 / -0</span>
            </div>
            <div className="text-center bg-white dark:bg-zinc-800 px-4 py-2 border border-slate-200 dark:border-zinc-800 rounded-sm">
              <span className="block text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-semibold">
                {lang === "hi" ? "प्रश्न" : "Questions"}
              </span>
              <span className="text-lg font-bold text-[#1C7497]">12 Qs</span>
            </div>
          </div>
        </div>

        {/* Scrollable Instructions Content */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-sm shadow-sm flex-1 overflow-y-auto max-h-[60vh] p-6 space-y-6">
          
          {/* General Section */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#4D4C38] dark:text-zinc-200 border-b border-slate-200 dark:border-zinc-800 pb-1.5">
              {lang === "hi" ? "1. सामान्य निर्देश" : "1. General Instructions"}
            </h3>
            {lang === "hi" ? (
              <ul className="list-decimal list-inside text-sm text-slate-600 dark:text-zinc-400 space-y-2.5 pl-2 leading-relaxed">
                <li>घड़ी को सर्वर पर सेट किया गया है। स्क्रीन के शीर्ष दाएं कोने में काउंटडाउन टाइमर परीक्षा को पूरा करने के लिए उपलब्ध शेष समय को प्रदर्शित करेगा।</li>
                <li>जब टाइमर शून्य पर पहुंच जाएगा, तो परीक्षा अपने आप समाप्त हो जाएगी। आपको अपनी परीक्षा सबमिट या समाप्त करने की आवश्यकता नहीं होगी।</li>
                <li>वर्चुअल कैलकुलेटर की अनुमति है और इसे आवश्यकतानुसार परीक्षा कंसोल के शीर्ष पर कैलकुलेटर बटन दबाकर उपयोग किया जा सकता है।</li>
                <li>परीक्षा के दौरान ब्राउज़र विंडो को रिफ्रेश या बंद न करें। ऐसा करने से आपकी वर्तमान परीक्षा का इतिहास खो सकता है, हालांकि स्थानीय डेटा समय-समय पर सहेजा जाता है।</li>
              </ul>
            ) : (
              <ul className="list-decimal list-inside text-sm text-slate-600 dark:text-zinc-400 space-y-2.5 pl-2 leading-relaxed">
                <li>The clock will be set at the server. The countdown timer in the top right corner of screen will display the remaining time available for you to complete the examination.</li>
                <li>When the timer reaches zero, the examination will end by itself. You will not be required to end or submit your examination.</li>
                <li>Virtual calculators are allowed and can be accessed on the top bar of the exam layout (if required).</li>
                <li>Do not refresh or close the browser window during the test. Doing so might lose your current exam session history, although local states are saved periodically.</li>
              </ul>
            )}
          </section>

          {/* Color Legend Section */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#4D4C38] dark:text-zinc-200 border-b border-slate-200 dark:border-zinc-800 pb-1.5">
              {lang === "hi" ? "2. प्रश्न स्थिति संकेतक (रंग सूचक)" : "2. Question Status Indicators (Color Legend)"}
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              {lang === "hi" 
                ? "स्क्रीन के दाईं ओर प्रदर्शित प्रश्न पैलेट प्रत्येक प्रश्न की स्थिति को निम्नलिखित प्रतीकों में से एक का उपयोग करके दिखाएगा:"
                : "The Question Palette displayed on the right side of screen will show the status of each question using one of the following symbols:"}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
              <div className="flex items-center gap-3">
                <CbtBadge status="NOT_VISITED" num="1" size="md" />
                <span className="text-sm text-slate-600 dark:text-zinc-400">
                  {t.legendNotVisited}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CbtBadge status="NOT_ANSWERED" num="2" size="md" />
                <span className="text-sm text-slate-600 dark:text-zinc-400">
                  {t.legendNotAnswered}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CbtBadge status="ANSWERED" num="3" size="md" />
                <span className="text-sm text-slate-600 dark:text-zinc-400">
                  {t.legendAnswered}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CbtBadge status="MARKED_FOR_REVIEW" num="4" size="md" />
                <span className="text-sm text-slate-600 dark:text-zinc-400">
                  {t.legendMarkedReview}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CbtBadge status="ANSWERED_AND_MARKED_FOR_REVIEW" num="5" size="md" />
                <span className="text-sm text-slate-600 dark:text-zinc-400">
                  {t.legendAnsMarkedReview}
                </span>
              </div>
            </div>
          </section>

          {/* Navigation Section */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#4D4C38] dark:text-zinc-200 border-b border-slate-200 dark:border-zinc-800 pb-1.5">
              {lang === "hi" ? "3. किसी प्रश्न पर जाना (नेविगेशन)" : "3. Navigating to a Question"}
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              {lang === "hi" ? "प्रश्न का उत्तर देने के लिए निम्नलिखित चरणों का पालन करें:" : "To answer a question, perform the following steps:"}
            </p>
            {lang === "hi" ? (
              <ul className="list-disc list-inside text-sm text-slate-600 dark:text-zinc-400 space-y-2.5 pl-2 leading-relaxed">
                <li>सीधे उस प्रश्न पर जाने के लिए अपनी स्क्रीन के दाईं ओर स्थित प्रश्न पैलेट में प्रश्न संख्या पर क्लिक करें।</li>
                <li>वर्तमान प्रश्न के लिए अपना उत्तर सहेजने के लिए <span className="font-semibold text-slate-800 dark:text-zinc-200">सहेजें और अगला (Save & Next)</span> पर क्लिक करें और फिर अगले प्रश्न पर जाएँ।</li>
                <li>अपना उत्तर सहेजने, समीक्षा के लिए चिह्नित करने और फिर अगले प्रश्न पर जाने के लिए <span className="font-semibold text-slate-800 dark:text-zinc-200">समीक्षा के लिए चिह्नित करें और अगला (Mark for Review & Next)</span> पर क्लिक करें।</li>
                <li>वर्तमान प्रश्न के लिए चयनित उत्तर को रीसेट या साफ़ करने के लिए <span className="font-semibold text-slate-800 dark:text-zinc-200">उत्तर साफ़ करें (Clear Response)</span> पर क्लिक करें।</li>
              </ul>
            ) : (
              <ul className="list-disc list-inside text-sm text-slate-600 dark:text-zinc-400 space-y-2.5 pl-2 leading-relaxed">
                <li>Click on the question number in the Question Palette on the right of your screen to go to that question directly.</li>
                <li>Click on <span className="font-semibold text-slate-700 dark:text-zinc-300">Save & Next</span> to save your answer for the current question and then go to the next question.</li>
                <li>Click on <span className="font-semibold text-slate-700 dark:text-zinc-300">Mark for Review & Next</span> to save your answer for the current question, mark it for review, and then go to the next question.</li>
                <li>Click on <span className="font-semibold text-slate-700 dark:text-zinc-300">Clear Response</span> to reset or clear the selected answer for the current question.</li>
              </ul>
            )}
          </section>

          {/* Keyboard Shortcuts Section */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-[#4D4C38] dark:text-zinc-200 border-b border-slate-200 dark:border-zinc-800 pb-1.5">
              {t.keyboardShortcuts}
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              {t.keyboardKeysDesc}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs md:text-sm font-semibold pl-2">
              <div className="bg-white dark:bg-zinc-800 p-2.5 rounded-sm border border-slate-200 dark:border-zinc-700 text-center">
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-zinc-700 rounded-md text-xs mr-2 font-mono">S</kbd>
                {t.saveNextShort}
              </div>
              <div className="bg-white dark:bg-zinc-800 p-2.5 rounded-sm border border-slate-200 dark:border-zinc-700 text-center">
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-zinc-700 rounded-md text-xs mr-2 font-mono">M</kbd>
                {t.markReviewShort}
              </div>
              <div className="bg-white dark:bg-zinc-800 p-2.5 rounded-sm border border-slate-200 dark:border-zinc-700 text-center">
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-zinc-700 rounded-md text-xs mr-2 font-mono">N</kbd>
                {t.nextShort}
              </div>
              <div className="bg-white dark:bg-zinc-800 p-2.5 rounded-sm border border-slate-200 dark:border-zinc-700 text-center">
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-zinc-700 rounded-md text-xs mr-2 font-mono">P</kbd>
                {t.prevShort}
              </div>
            </div>
          </section>
        </div>

        {/* Checkbox Acknowledgment and Start Button */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 rounded-sm space-y-4 shadow-sm">
          <div className="flex items-start gap-3">
            <input
              id="acknowledge-checkbox"
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-1 h-4 w-4 text-[#1C7497] border-[#C8B185] focus:ring-[#1C7497] rounded-sm cursor-pointer"
            />
            <label
              htmlFor="acknowledge-checkbox"
              className="text-xs md:text-sm text-[#4D4C38] dark:text-zinc-300 font-semibold cursor-pointer select-none leading-relaxed"
            >
              {t.acknowledgementText} <strong className="text-[#1C7497] block sm:inline mt-1 sm:mt-0">{t.readyBegin}</strong>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-between items-center border-t border-slate-200 mt-4">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 text-xs md:text-sm text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 font-semibold py-2 px-4 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.changeTest}
            </button>
            <button
              onClick={handleBeginTest}
              disabled={!acknowledged}
              className={`flex items-center gap-2 py-2.5 px-8 rounded-sm font-bold tracking-wide transition-all shadow-md ${
                acknowledged
                  ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer active:scale-95"
                  : "bg-slate-300 dark:bg-zinc-800 text-slate-500 dark:text-zinc-600 cursor-not-allowed"
              }`}
            >
              {t.beginTest}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-3 text-center border-t border-slate-200 dark:border-zinc-800 text-[10px] text-slate-500 dark:text-zinc-500 bg-white dark:bg-zinc-900">
        CBT Practice • TCS iON-inspired Layout Mock Portal
      </footer>
    </div>
  );
}
