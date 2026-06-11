"use client";

import React, { useState, useEffect, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { CbtBadge, CbtStatus } from "@/components/CbtBadge";
import { Calculator } from "@/components/Calculator";
import {
  User,
  Clock,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Menu,
  X,
  BookMarked,
  RotateCcw,
  Calculator as CalcIcon,
  Check,
  AlertTriangle
} from "lucide-react";
import confetti from "canvas-confetti";
import { ThemeToggle } from "@/components/ThemeToggle";
import { translations, getTranslation, Language } from "@/lib/translations";

interface Question {
  id: string;
  type: "single" | "multiple" | "numerical";
  subject: string;
  question: string;
  options: string[] | null;
  marks: number;
  negativeMarks: number;
}

interface TestData {
  id: string;
  title: string;
  duration: number; // in minutes
  questions: Question[];
}

interface ExamPageProps {
  params: Promise<{ testId: string }>;
}

export default function ExamPage({ params }: ExamPageProps) {
  const router = useRouter();
  const { testId } = use(params);

  // States
  const [test, setTest] = useState<TestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [candidateName, setCandidateName] = useState("Guest");
  const [currentSection, setCurrentSection] = useState("Quantitative Aptitude");
  const [lang, setLang] = useState<Language>("en");

  // Question lists filtered by section
  const [sectionQuestions, setSectionQuestions] = useState<Question[]>([]);
  const [currentIdxInSection, setCurrentIdxInSection] = useState(0);

  // Active question across the whole test
  const [currentGlobalIndex, setCurrentGlobalIndex] = useState(0);

  // Exam States (Answers, Statuses, Bookmarks)
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [statuses, setStatuses] = useState<Record<string, CbtStatus>>({});
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  // Palette Filter
  const [paletteFilter, setPaletteFilter] = useState<"all" | "answered" | "unanswered" | "marked" | "bookmarked">("all");

  // UI States
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [calcOpen, setCalcOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Timer States
  const [timeLeft, setTimeLeft] = useState<number>(5400); // 90 mins in seconds
  const [endTime, setEndTime] = useState<number | null>(null);

  // Keyboard shortcut listener references
  const mainRef = useRef<HTMLDivElement>(null);

  // Fetch Test Data
  useEffect(() => {
    const name = localStorage.getItem("candidate_name");
    if (name) setCandidateName(name);

    const storedLang = localStorage.getItem("cbt_lang") as Language;
    if (storedLang === "en" || storedLang === "hi") {
      setLang(storedLang);
    }

    async function loadTest() {
      try {
        const res = await fetch(`/api/tests/${testId}?mode=exam`);
        if (res.ok) {
          const data = await res.json();
          setTest(data);

          // Initialize local storage states if present, else default
          const storedAnswers = localStorage.getItem(`cbt_answers_${testId}`);
          const storedStatuses = localStorage.getItem(`cbt_statuses_${testId}`);
          const storedBookmarks = localStorage.getItem(`cbt_bookmarks_${testId}`);
          const storedEndTime = localStorage.getItem(`cbt_end_time_${testId}`);

          let initAnswers = storedAnswers ? JSON.parse(storedAnswers) : {};
          let initStatuses = storedStatuses ? JSON.parse(storedStatuses) : {};
          let initBookmarks = storedBookmarks ? JSON.parse(storedBookmarks) : {};

          // Initialize statuses of all questions to NOT_VISITED if not already set
          data.questions.forEach((q: Question) => {
            if (!initStatuses[q.id]) {
              initStatuses[q.id] = "NOT_VISITED";
            }
          });

          // Set first question of first section to current
          const firstSection = data.questions[0]?.subject || "Quantitative Aptitude";
          setCurrentSection(firstSection);

          // Locate first question ID of that section and mark as NOT_ANSWERED (visited)
          const sectionQs = data.questions.filter((q: Question) => q.subject === firstSection);
          if (sectionQs.length > 0) {
            const firstQId = sectionQs[0].id;
            if (initStatuses[firstQId] === "NOT_VISITED") {
              initStatuses[firstQId] = "NOT_ANSWERED";
            }
          }

          setAnswers(initAnswers);
          setStatuses(initStatuses);
          setBookmarks(initBookmarks);

          // Configure persistent timer
          const durationSeconds = data.duration * 60;
          let calculatedEndTime = 0;

          if (storedEndTime) {
            calculatedEndTime = parseInt(storedEndTime);
            const remaining = Math.max(0, Math.floor((calculatedEndTime - Date.now()) / 1000));
            if (remaining <= 0) {
              // Time's up, auto submit
              setTimeLeft(0);
            } else {
              setTimeLeft(remaining);
            }
          } else {
            calculatedEndTime = Date.now() + durationSeconds * 1000;
            localStorage.setItem(`cbt_end_time_${testId}`, String(calculatedEndTime));
            setTimeLeft(durationSeconds);
          }
          setEndTime(calculatedEndTime);

        } else {
          console.error("Error loading test details");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadTest();
  }, [testId, router]);

  // Synchronize state changes to localStorage
  useEffect(() => {
    if (test) {
      localStorage.setItem(`cbt_answers_${testId}`, JSON.stringify(answers));
    }
  }, [answers, testId, test]);

  useEffect(() => {
    if (test) {
      localStorage.setItem(`cbt_statuses_${testId}`, JSON.stringify(statuses));
    }
  }, [statuses, testId, test]);

  useEffect(() => {
    if (test) {
      localStorage.setItem(`cbt_bookmarks_${testId}`, JSON.stringify(bookmarks));
    }
  }, [bookmarks, testId, test]);

  // Timer countdown hook
  useEffect(() => {
    if (loading || !endTime) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        // Time over! Auto-submit
        handleAutoSubmit();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime, loading]);

  // Set current index in section and global questions
  useEffect(() => {
    if (!test) return;
    const filtered = test.questions.filter((q) => q.subject === currentSection);
    setSectionQuestions(filtered);

    // If the global index matches a question in this section, select it
    const activeQ = test.questions[currentGlobalIndex];
    if (activeQ && activeQ.subject === currentSection) {
      const idx = filtered.findIndex((q) => q.id === activeQ.id);
      setCurrentIdxInSection(idx >= 0 ? idx : 0);
    } else {
      // Otherwise set active question to the first question of this section
      if (filtered.length > 0) {
        const globalIdx = test.questions.findIndex((q) => q.id === filtered[0].id);
        setCurrentGlobalIndex(globalIdx >= 0 ? globalIdx : 0);
        setCurrentIdxInSection(0);
      }
    }
  }, [currentSection, currentGlobalIndex, test]);

  // Set visited state for current question
  useEffect(() => {
    if (!test) return;
    const currentQ = test.questions[currentGlobalIndex];
    if (!currentQ) return;

    if (statuses[currentQ.id] === "NOT_VISITED") {
      setStatuses((prev) => ({
        ...prev,
        [currentQ.id]: "NOT_ANSWERED",
      }));
    }
  }, [currentGlobalIndex, test, statuses]);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable shortcuts when user is typing in input fields
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.getAttribute("contenteditable") === "true")
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "s") {
        e.preventDefault();
        handleSaveAndNext();
      } else if (key === "m") {
        e.preventDefault();
        handleMarkForReview();
      } else if (key === "n") {
        e.preventDefault();
        handleNext();
      } else if (key === "p") {
        e.preventDefault();
        handlePrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentGlobalIndex, test, answers]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-zinc-400">Loading Exam Interface...</p>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-zinc-950 p-4">
        <h2 className="text-xl font-bold text-red-600">Error Loading Test</h2>
        <p className="text-sm text-slate-500">Could not retrieve mock exam details. Please log in again.</p>
        <button onClick={() => router.push("/")} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md">
          Go Back
        </button>
      </div>
    );
  }

  const t = translations[lang];

  // Question sections unique list
  const sections = Array.from(new Set(test.questions.map((q) => q.subject)));

  // Current global question
  const currentQuestion = test.questions[currentGlobalIndex];

  // Format Timer Left: HH:MM:SS
  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [
      hrs.toString().padStart(2, "0"),
      mins.toString().padStart(2, "0"),
      secs.toString().padStart(2, "0"),
    ].join(":");
  };

  // Status statistics for Submission summary modal
  const getStats = () => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let marked = 0;
    let answeredMarked = 0;

    test.questions.forEach((q) => {
      const s = statuses[q.id];
      if (s === "ANSWERED") answered++;
      else if (s === "NOT_ANSWERED") notAnswered++;
      else if (s === "MARKED_FOR_REVIEW") marked++;
      else if (s === "ANSWERED_AND_MARKED_FOR_REVIEW") answeredMarked++;
      else notVisited++;
    });

    return { answered, notAnswered, notVisited, marked, answeredMarked };
  };

  const stats = getStats();

  // Navigation Logic
  const navigateToQuestionId = (id: string) => {
    const idx = test.questions.findIndex((q) => q.id === id);
    if (idx >= 0) {
      setCurrentGlobalIndex(idx);
      setCurrentSection(test.questions[idx].subject);
    }
  };

  const handleNext = () => {
    if (currentGlobalIndex < test.questions.length - 1) {
      setCurrentGlobalIndex(currentGlobalIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentGlobalIndex > 0) {
      setCurrentGlobalIndex(currentGlobalIndex - 1);
    }
  };

  const handleSaveAndNext = () => {
    if (!currentQuestion) return;
    const ans = answers[currentQuestion.id];
    const hasValue =
      ans !== undefined &&
      ans !== null &&
      ans !== "" &&
      (!Array.isArray(ans) || ans.length > 0);

    if (hasValue) {
      setStatuses((prev) => ({
        ...prev,
        [currentQuestion.id]: "ANSWERED",
      }));
    } else {
      setStatuses((prev) => ({
        ...prev,
        [currentQuestion.id]: "NOT_ANSWERED",
      }));
    }
    handleNext();
  };

  const handleMarkForReview = () => {
    if (!currentQuestion) return;
    const ans = answers[currentQuestion.id];
    const hasValue =
      ans !== undefined &&
      ans !== null &&
      ans !== "" &&
      (!Array.isArray(ans) || ans.length > 0);

    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: hasValue ? "ANSWERED_AND_MARKED_FOR_REVIEW" : "MARKED_FOR_REVIEW",
    }));
    handleNext();
  };

  const handleClearResponse = () => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentQuestion.id];
      return copy;
    });
    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: "NOT_ANSWERED",
    }));
  };

  const handleBookmarkToggle = () => {
    if (!currentQuestion) return;
    setBookmarks((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  // Option select handlers
  const handleSelectOptionSingle = (opt: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: opt,
    }));
  };

  const handleSelectOptionMultiple = (opt: string) => {
    if (!currentQuestion) return;
    const currentAns = answers[currentQuestion.id] || [];
    let nextAns: string[] = [];

    if (currentAns.includes(opt)) {
      nextAns = currentAns.filter((a: string) => a !== opt);
    } else {
      nextAns = [...currentAns, opt];
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: nextAns,
    }));
  };

  const handleNumericalChange = (val: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: val,
    }));
  };

  // Submit Logic
  const submitTestAttempt = async () => {
    setSubmitting(true);
    try {
      const totalDurationSecs = test.duration * 60;
      const timeTaken = totalDurationSecs - timeLeft;

      // Pack answers with status for submission
      const packedAnswers: Record<string, { answer: any; status: string }> = {};
      test.questions.forEach((q) => {
        packedAnswers[q.id] = {
          answer: answers[q.id] || null,
          status: statuses[q.id] || "NOT_VISITED",
        };
      });

      const res = await fetch(`/api/tests/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate: candidateName,
          answers: packedAnswers,
          timeTaken,
        }),
      });

      if (res.ok) {
        const attempt = await res.json();
        // Clear local storage exam state
        localStorage.removeItem(`cbt_answers_${testId}`);
        localStorage.removeItem(`cbt_statuses_${testId}`);
        localStorage.removeItem(`cbt_bookmarks_${testId}`);
        localStorage.removeItem(`cbt_end_time_${testId}`);

        // Celebrate!
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });

        router.push(`/result/${attempt.id}`);
      } else {
        alert("Failed to submit exam. Please try again.");
        setSubmitting(false);
      }
    } catch (err) {
      console.error("Exam submission error:", err);
      alert("Error submitting exam. Please check connection.");
      setSubmitting(false);
    }
  };

  const handleAutoSubmit = () => {
    // If modal is open, close it
    setSubmitModalOpen(false);
    submitTestAttempt();
  };

  // Filtering palette questions
  const getFilteredPaletteQs = () => {
    return test.questions.filter((q) => {
      // Match section tab first
      if (q.subject !== currentSection) return false;

      // Match filter type
      const status = statuses[q.id];
      const bookmarked = bookmarks[q.id];

      if (paletteFilter === "answered") {
        return status === "ANSWERED" || status === "ANSWERED_AND_MARKED_FOR_REVIEW";
      }
      if (paletteFilter === "unanswered") {
        return status === "NOT_ANSWERED" || status === "NOT_VISITED" || status === "MARKED_FOR_REVIEW";
      }
      if (paletteFilter === "marked") {
        return status === "MARKED_FOR_REVIEW" || status === "ANSWERED_AND_MARKED_FOR_REVIEW";
      }
      if (paletteFilter === "bookmarked") {
        return !!bookmarked;
      }
      return true; // "all"
    });
  };

  const filteredPaletteQs = getFilteredPaletteQs();

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col font-sans selection:bg-[#E5D7C2] text-slate-800 dark:text-zinc-200">
      {/* Dynamic Calculator Overlay */}
      <Calculator isOpen={calcOpen} onClose={() => setCalcOpen(false)} />

      {/* STICKY HEADER */}
      <header className="sticky top-0 bg-[#4D4C38] dark:bg-zinc-900 border-b border-[#3D3E2E] dark:border-zinc-800 text-[#FAF6EC] py-2 px-4 shadow-md z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-1 hover:bg-[#FAF7F2]/20 rounded-sm text-white"
              title="Toggle Palette Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm md:text-base font-bold truncate max-w-[200px] sm:max-w-none text-[#FFC53D]">
                {getTranslation(test.title, lang)}
              </h1>
              <p className="text-[10px] text-[#E5D7C2] hidden sm:block font-semibold">{t.examConsole}</p>
            </div>
          </div>

          {/* Center Info Tabs */}
          <div className="flex items-center gap-3 md:gap-4">
            {/* Language Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-[#3D3E2E] border border-[#C8B185]/30 text-white px-2 py-1 rounded-sm text-xs">
              <span className="text-[#E5D7C2] font-semibold hidden sm:inline">{t.viewIn}</span>
              <select
                value={lang}
                onChange={(e) => {
                  const newLang = e.target.value as Language;
                  setLang(newLang);
                  localStorage.setItem("cbt_lang", newLang);
                }}
                className="bg-transparent font-bold focus:outline-none cursor-pointer text-[#FFC53D] border-none text-xs"
              >
                <option value="en" className="bg-[#4D4C38] text-white">English</option>
                <option value="hi" className="bg-[#4D4C38] text-[#FFC53D]">हिन्दी (Hindi)</option>
              </select>
            </div>

            {/* Timer Block */}
            <div
              className={`flex items-center gap-2 px-3 py-1 rounded-sm border font-mono font-bold shadow-inner ${
                timeLeft < 300
                  ? "bg-red-600 border-red-700 text-white animate-pulse"
                  : "bg-[#3D3E2E] border-[#C8B185]/20 text-amber-200"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span className="text-xs md:text-sm">{formatTimer(timeLeft)}</span>
            </div>

            {/* Scientific Calculator Trigger */}
            <button
              onClick={() => setCalcOpen(true)}
              className="bg-[#FAF7F2]/10 hover:bg-[#FAF7F2]/20 border border-[#FAF7F2]/30 px-2.5 py-1 rounded-sm text-xs font-semibold flex items-center gap-1.5 cursor-pointer text-white"
              title="Open Scientific Calculator"
            >
              <CalcIcon className="h-4 w-4 text-amber-300" />
              <span className="hidden md:inline">{t.calculator}</span>
            </button>

            <ThemeToggle />

            {/* Direct Submit Button */}
            <button
              onClick={() => setSubmitModalOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-sm text-xs md:text-sm shadow-md transition-all cursor-pointer active:scale-95"
            >
              {t.submitTest}
            </button>
          </div>
        </div>
      </header>

      {/* TOP TAB SECTION NAVIGATION */}
      <nav className="bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-850 py-1.5 px-4 shadow-sm z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-1.5">
          {sections.map((sec) => (
            <button
              key={sec}
              onClick={() => setCurrentSection(sec)}
              className={`px-4 py-1.5 rounded-t-sm text-xs md:text-sm font-bold tracking-wide transition-all border-b-2 uppercase ${
                currentSection === sec
                  ? "bg-white dark:bg-zinc-800 text-[#1b7596] border-[#1b7596] dark:border-blue-500 shadow-sm"
                  : "bg-transparent text-slate-600 dark:text-zinc-400 hover:bg-slate-100/30 border-transparent"
              }`}
            >
              {getTranslation(sec, lang)}
            </button>
          ))}
        </div>
      </nav>

      {/* TWO-COLUMN GRID CONTENT */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full relative">
        
        {/* LEFT QUESTION PANEL */}
        <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-zinc-900 border-r border-[#D5C29D] dark:border-zinc-800">
          
          {/* Question Meta Header info */}
          <div className="bg-white dark:bg-zinc-850 px-4 md:px-6 py-2 border-b border-slate-200 dark:border-zinc-850 flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-4 text-slate-700 dark:text-zinc-300">
              <span>{lang === "hi" ? "प्रश्न संख्या" : "Question No"}: <strong className="text-base text-slate-900 dark:text-zinc-100">{currentGlobalIndex + 1}</strong></span>
              <span className="hidden sm:inline bg-[#4D4C38] text-white px-1.5 py-0.5 rounded-sm font-bold text-[10px]">
                {currentQuestion.type === "single"
                  ? (lang === "hi" ? "एकल विकल्प सही (MCQ)" : "MCQ Single Correct")
                  : currentQuestion.type === "multiple"
                  ? (lang === "hi" ? "बहु-विकल्प सही (MCQ)" : "MCQ Multiple Correct")
                  : (lang === "hi" ? "संख्यात्मक उत्तर प्रकार (NAT)" : "Numerical Answer Type")}
              </span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-zinc-400">
              <span className="flex items-center gap-1">
                {lang === "hi" ? "अंक" : "Marks"}: <strong className="text-green-600 dark:text-green-400">+{currentQuestion.marks}</strong>
              </span>
              <span className="flex items-center gap-1">
                {lang === "hi" ? "ऋणात्मक" : "Negative"}: <strong className="text-red-500 dark:text-red-400">-{currentQuestion.negativeMarks}</strong>
              </span>
              <button
                onClick={handleBookmarkToggle}
                className={`flex items-center gap-1 px-2 py-0.5 border rounded-sm transition-all cursor-pointer ${
                  bookmarks[currentQuestion.id]
                    ? "bg-amber-100 border-amber-300 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-400 font-bold"
                    : "border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800"
                }`}
              >
                ★ {bookmarks[currentQuestion.id] ? (lang === "hi" ? "पसंदीदा" : "Bookmarked") : (lang === "hi" ? "बुकमार्क" : "Bookmark")}
              </button>
            </div>
          </div>

          {/* MAIN QUESTION & OPTIONS VIEWER AREA */}
          <div className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto max-h-[55vh]">
            <div className="space-y-4">
              <p className="text-base font-semibold leading-relaxed whitespace-pre-line text-slate-800 dark:text-zinc-100">
                {getTranslation(currentQuestion.question, lang)}
              </p>
            </div>

            {/* Render options list based on question type */}
            <div className="space-y-3 pt-4">
              {currentQuestion.type === "single" && currentQuestion.options && (
                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((opt, oIdx) => {
                    const optionLabel = String.fromCharCode(65 + oIdx); // A, B, C, D
                    const isSelected = answers[currentQuestion.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelectOptionSingle(opt)}
                        className={`flex items-center gap-3 p-3.5 border rounded-sm text-left transition-all text-sm font-semibold cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 border-blue-400 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-300"
                            : "border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold ${
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-slate-400 dark:border-zinc-600 text-slate-500 dark:text-zinc-500"
                          }`}
                        >
                          {optionLabel}
                        </span>
                        <span>{getTranslation(opt, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "multiple" && currentQuestion.options && (
                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((opt, oIdx) => {
                    const optionLabel = String.fromCharCode(65 + oIdx);
                    const currentAnsArr = answers[currentQuestion.id] || [];
                    const isSelected = currentAnsArr.includes(opt);
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelectOptionMultiple(opt)}
                        className={`flex items-center gap-3 p-3.5 border rounded-sm text-left transition-all text-sm font-semibold cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 border-blue-400 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-300"
                            : "border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-sm border flex items-center justify-center text-xs font-bold ${
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-slate-400 dark:border-zinc-600 text-slate-500 dark:text-zinc-500"
                          }`}
                        >
                          {isSelected ? "✓" : optionLabel}
                        </span>
                        <span>{getTranslation(opt, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "numerical" && (
                <div className="space-y-2">
                  <label htmlFor="numeric-ans" className="block text-xs font-bold text-slate-500 dark:text-zinc-400">
                    {lang === "hi" ? "अपना संख्यात्मक उत्तर टाइप करें:" : "Type Your Numeric Answer:"}
                  </label>
                  <input
                    id="numeric-ans"
                    type="text"
                    pattern="[0-9]*\.?[0-9]*"
                    placeholder={lang === "hi" ? "संख्यात्मक मान दर्ज करें" : "Enter numerical value"}
                    value={answers[currentQuestion.id] || ""}
                    onChange={(e) => handleNumericalChange(e.target.value)}
                    className="w-full max-w-xs px-4 py-2.5 border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-base font-bold"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-zinc-500">
                    {lang === "hi" 
                      ? "यदि आवश्यक हो तो दशमलव का प्रयोग करें। सटीक संख्यात्मक मान दर्ज करें (जैसे 7.2, 13, 210)।"
                      : "Use decimals if required. Enter exact numeric value (e.g. 7.2, 13, 210)."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM NAVIGATION ACTION PANEL */}
          <footer className="bg-white dark:bg-zinc-850 border-t border-slate-200 dark:border-zinc-850 p-4 flex flex-wrap justify-between items-center gap-3">
            <div className="flex gap-2">
              <button
                onClick={handleMarkForReview}
                className="bg-[#8c7a5b] hover:bg-[#78674c] text-[#FAF7F2] font-semibold text-xs md:text-sm py-2 px-3 md:px-4 rounded-sm transition-all flex items-center gap-1 active:scale-95 cursor-pointer shadow-sm animate-none"
              >
                {t.markReviewShort}
              </button>
              <button
                onClick={handleClearResponse}
                className="bg-white hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 font-semibold text-xs md:text-sm py-2 px-3 md:px-4 rounded-sm transition-all flex items-center gap-1 active:scale-95 cursor-pointer shadow-sm animate-none"
              >
                <RotateCcw className="h-4 w-4" />
                {t.clearResponse}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handlePrevious}
                disabled={currentGlobalIndex === 0}
                className={`border font-semibold text-xs md:text-sm py-2 px-3 md:px-4 rounded-sm transition-all flex items-center gap-1 active:scale-95 shadow-sm ${
                  currentGlobalIndex === 0
                    ? "border-slate-200 dark:border-zinc-800 text-slate-400 dark:text-zinc-600 cursor-not-allowed bg-transparent"
                    : "border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-850 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 cursor-pointer"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                {t.previous}
              </button>
              <button
                onClick={handleNext}
                disabled={currentGlobalIndex === test.questions.length - 1}
                className={`border font-semibold text-xs md:text-sm py-2 px-3 md:px-4 rounded-sm transition-all flex items-center gap-1 active:scale-95 shadow-sm ${
                  currentGlobalIndex === test.questions.length - 1
                    ? "border-slate-200 dark:border-zinc-800 text-slate-400 dark:text-zinc-600 cursor-not-allowed bg-transparent"
                    : "border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-850 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 cursor-pointer"
                }`}
              >
                {t.next}
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={handleSaveAndNext}
                className="bg-[#1b7596] hover:bg-[#155a74] text-white font-bold text-xs md:text-sm py-2 px-4 md:px-6 rounded-sm shadow-md transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                {t.saveNext}
              </button>
            </div>
          </footer>
        </main>

        {/* RIGHT SIDEBAR PANEL */}
        <aside
          className={`fixed inset-y-0 right-0 w-80 bg-white dark:bg-zinc-900 border-l border-slate-200 dark:border-zinc-800 shadow-xl lg:shadow-none transition-transform duration-250 z-45 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "translate-x-full"
          } flex flex-col`}
        >
          {/* Mobile close sidebar panel header */}
          <div className="flex lg:hidden items-center justify-between p-3 border-b border-slate-200 dark:border-zinc-800 bg-[#4D4C38] text-white">
            <span className="text-xs font-bold uppercase">{lang === "hi" ? "प्रश्न पैलेट सूची" : "Question Palette Menu"}</span>
            <button onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Candidate Card Profiler exactly matching Login screen top banner */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-850/80 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-3">
            {/* Candidate avatar SVG frame */}
            <div className="h-16 w-14 border border-slate-200 bg-white flex items-center justify-center overflow-hidden shadow-sm shrink-0">
              <svg className="h-full w-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="100" height="100" fill="#FFFFFF"/>
                <path d="M30 45 C30 25, 70 25, 70 45 C70 50, 65 50, 65 48 C65 40, 35 40, 35 48 C35 50, 30 50, 30 45 Z" fill="#784E29"/>
                <ellipse cx="50" cy="46" rx="16" ry="19" fill="#E2B892"/>
                <circle cx="33" cy="46" r="4" fill="#D2A882"/>
                <circle cx="67" cy="46" r="4" fill="#D2A882"/>
                <path d="M38 34 C42 22, 58 22, 62 34 C64 36, 60 38, 55 35 C50 32, 44 35, 42 36 C40 37, 38 36, 38 34 Z" fill="#5F3A1D"/>
                <rect x="45" y="62" width="10" height="12" fill="#E2B892"/>
                <path d="M40 70 L50 78 L60 70 L55 85 L45 85 Z" fill="#FFFFFF"/>
                <path d="M48 78 L52 78 L54 92 L50 96 L46 92 Z" fill="#0E5B84"/>
                <path d="M25 80 C25 72, 35 70, 42 72 L45 85 L35 98 L20 98 Z" fill="#1C7497"/>
                <path d="M75 80 C75 72, 65 70, 58 72 L55 85 L65 98 L80 98 Z" fill="#1C7497"/>
              </svg>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-semibold">{lang === "hi" ? "अभ्यर्थी" : "Candidate"}</p>
              <h4 className="text-sm font-bold text-[#5C4A31] dark:text-zinc-100 max-w-[170px] truncate leading-tight mt-0.5">
                {candidateName}
              </h4>
              <span className="inline-block text-[9px] bg-slate-200 dark:bg-zinc-800 px-1 py-0.5 rounded-sm dark:text-zinc-400 mt-1 font-mono">
                ID: 191-CBT
              </span>
            </div>
          </div>

          {/* Question List Legend Summaries */}
          <div className="p-3 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
            <div className="flex items-center gap-1.5">
              <CbtBadge status="ANSWERED" num={stats.answered} size="sm" />
              <span>{lang === "hi" ? "उत्तर दिया" : "Answered"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CbtBadge status="NOT_ANSWERED" num={stats.notAnswered} size="sm" />
              <span>{lang === "hi" ? "उत्तर नहीं दिया" : "Not Answered"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CbtBadge status="NOT_VISITED" num={stats.notVisited} size="sm" />
              <span>{lang === "hi" ? "नहीं देखा" : "Not Visited"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CbtBadge status="MARKED_FOR_REVIEW" num={stats.marked} size="sm" />
              <span>{lang === "hi" ? "समीक्षा के लिए" : "Marked for Review"}</span>
            </div>
            <div className="flex items-center gap-1.5 col-span-2 border-t border-slate-100 dark:border-zinc-800/50 pt-1.5 mt-0.5">
              <CbtBadge status="ANSWERED_AND_MARKED_FOR_REVIEW" num={stats.answeredMarked} size="sm" />
              <span>{lang === "hi" ? "उत्तर व समीक्षा के लिए चिह्नित" : "Answered & Marked (Graded)"}</span>
            </div>
          </div>

          {/* Subject Title display */}
          <div className="bg-[#4D4C38] dark:bg-zinc-800 border-b border-[#3D3E2E] px-4 py-2 flex items-center justify-between text-[#FAF6EC] text-xs font-bold shadow-xs">
            <span className="uppercase">{getTranslation(currentSection, lang)}</span>
            <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-sm">
              {filteredPaletteQs.length} {lang === "hi" ? "प्रश्न" : "Questions"}
            </span>
          </div>

          {/* QUESTION PALETTE GRID */}
          <div className="flex-1 p-4 overflow-y-auto max-h-[35vh] bg-white dark:bg-zinc-900">
            {filteredPaletteQs.length === 0 ? (
              <div className="text-center text-xs text-slate-400 dark:text-zinc-600 py-8">
                {lang === "hi" ? "कोई भी प्रश्न चुनी गई श्रेणी से मेल नहीं खाता।" : "No questions match selected filters."}
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-3.5">
                {filteredPaletteQs.map((q) => {
                  const globalIdx = test.questions.findIndex((tq) => tq.id === q.id);
                  const isCurrent = globalIdx === currentGlobalIndex;
                  const status = statuses[q.id] || "NOT_VISITED";
                  const bookmarked = bookmarks[q.id] || false;
                  
                  return (
                    <CbtBadge
                      key={q.id}
                      status={status}
                      num={globalIdx + 1}
                      size="md"
                      isActive={isCurrent}
                      isBookmarked={bookmarked}
                      onClick={() => navigateToQuestionId(q.id)}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* FILTERS PANEL */}
          <div className="p-3 bg-slate-50 dark:bg-zinc-850 border-t border-slate-200 dark:border-zinc-800 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-500 block">
              {lang === "hi" ? "पैलेट सूची फ़िल्टर करें:" : "Filter Palette List:"}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: t.filterAll, value: "all" },
                { label: t.filterAnswered, value: "answered" },
                { label: t.filterUnanswered, value: "unanswered" },
                { label: t.filterMarked, value: "marked" },
                { label: t.filterBookmarked, value: "bookmarked" },
              ].map((btn) => (
                <button
                  key={btn.value}
                  onClick={() => setPaletteFilter(btn.value as any)}
                  className={`px-2 py-1 rounded-sm text-[10px] font-bold border transition-colors cursor-pointer text-center ${
                    paletteFilter === btn.value
                      ? "bg-[#1b7596] border-[#1b7596] text-white"
                      : "bg-white border-slate-200 text-slate-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300 hover:bg-slate-50"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* CONFIRMATION SUBMIT TEST MODAL */}
      {submitModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-[#D5C29D] dark:border-zinc-800 rounded-sm shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-slate-800 dark:text-zinc-200">
            {/* Header */}
            <div className="bg-red-600 px-4 py-3 flex items-center gap-2 text-white font-bold">
              <AlertTriangle className="h-5 w-5 text-amber-300" />
              <span>{t.examSummaryTitle}</span>
            </div>

            {/* Stats Summary Table */}
            <div className="p-6 space-y-4">
              <p className="text-sm font-semibold text-slate-600 dark:text-zinc-400 leading-relaxed">
                {t.areYouSureSubmit}
              </p>

              <div className="border border-slate-200 dark:border-zinc-800 rounded-sm overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-zinc-800 border-b border-slate-200 dark:border-zinc-700">
                      <th className="p-2.5 font-bold text-slate-700 dark:text-zinc-300">{lang === "hi" ? "प्रश्न की स्थिति" : "Question Status"}</th>
                      <th className="p-2.5 font-bold text-slate-700 dark:text-zinc-300 text-right">{lang === "hi" ? "संख्या" : "Count"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 font-semibold">
                    <tr>
                      <td className="p-2.5 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-600"></span> {t.answeredCount}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-green-600 dark:text-green-400">
                        {stats.answered}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-600"></span> {t.notAnsweredCount}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-orange-600 dark:text-orange-400">
                        {stats.notAnswered}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> {t.markedReviewCount}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-indigo-500 dark:text-indigo-400">
                        {stats.marked}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 border border-green-600"></span> {lang === "hi" ? "उत्तर व समीक्षा के लिए चिह्नित" : "Answered & Marked"}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-indigo-500 dark:text-indigo-400">
                        {stats.answeredMarked}
                      </td>
                    </tr>
                    <tr className="bg-slate-50 dark:bg-zinc-800/40">
                      <td className="p-2.5 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-zinc-700"></span> {t.notVisitedCount}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-500 dark:text-zinc-500">
                        {stats.notVisited}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setSubmitModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800 rounded-sm text-xs font-bold transition-all cursor-pointer"
                >
                  {t.backToTest}
                </button>
                <button
                  onClick={submitTestAttempt}
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-slate-300 dark:disabled:bg-zinc-800 text-white font-bold px-6 py-2 rounded-sm text-xs md:text-sm flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  {submitting ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>{t.submittingText}</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>{t.confirmSubmit}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
