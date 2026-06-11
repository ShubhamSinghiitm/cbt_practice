"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  Trophy,
  CheckCircle,
  XCircle,
  HelpCircle,
  Clock,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Bookmark,
  FileText,
  Percent,
  TrendingUp,
  RotateCcw
} from "lucide-react";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from "chart.js";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getTranslation, Language } from "@/lib/translations";

// Register Chart.js modules
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

interface GradedAnswer {
  answer: any;
  status: string;
  isCorrect: boolean;
  marksAwarded: number;
}

interface Attempt {
  id: string;
  candidate: string;
  testId: string;
  score: number;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  percentage: number;
  timeTaken: number;
  answers: Record<string, GradedAnswer>;
  submittedAt: string;
}

interface Question {
  id: string;
  type: "single" | "multiple" | "numerical";
  subject: string;
  question: string;
  options: string[] | null;
  correctAnswer: any;
  marks: number;
  negativeMarks: number;
  explanation: string;
}

interface Test {
  id: string;
  title: string;
  duration: number;
  totalMarks: number;
  questions: Question[];
}

interface PageProps {
  params: Promise<{ attemptId: string }>;
}

export default function ResultPage({ params }: PageProps) {
  const router = useRouter();
  const { attemptId } = use(params);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [test, setTest] = useState<Test | null>(null);
  const [lang, setLang] = useState<Language>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("cbt_lang") as Language;
    if (savedLang === "en" || savedLang === "hi") {
      setLang(savedLang);
    }
  }, []);

  // Review Mode filters
  const [reviewFilter, setReviewFilter] = useState<"all" | "correct" | "incorrect" | "unattempted" | "bookmarked">("all");
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadAttemptData() {
      try {
        const res = await fetch(`/api/attempts/${attemptId}`);
        if (res.ok) {
          const data = await res.json();
          setAttempt(data.attempt);
          setTest(data.test);

          // Read bookmarks from localStorage if saved during the exam
          const testId = data.test.id;
          const savedBookmarks = localStorage.getItem(`cbt_bookmarks_${testId}`);
          if (savedBookmarks) {
            setBookmarks(JSON.parse(savedBookmarks));
          }
        } else {
          setError("Failed to locate attempt details.");
        }
      } catch (err) {
        console.error(err);
        setError("Error loading result data.");
      } finally {
        setLoading(false);
      }
    }
    loadAttemptData();
  }, [attemptId]);

  const toggleBookmark = (qId: string) => {
    if (!test) return;
    const updated = { ...bookmarks, [qId]: !bookmarks[qId] };
    setBookmarks(updated);
    localStorage.setItem(`cbt_bookmarks_${test.id}`, JSON.stringify(updated));
  };

  const toggleSolution = (qId: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-zinc-400">Analyzing Performance...</p>
      </div>
    );
  }

  if (error || !attempt || !test) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-zinc-950 p-4">
        <h2 className="text-xl font-bold text-red-600">Error Loading Results</h2>
        <p className="text-sm text-slate-500">{error || "Attempt details could not be found."}</p>
        <button onClick={() => router.push("/")} className="mt-4 px-4 py-2 bg-[#8C7A5B] text-white rounded-sm">
          Return to Sign-In
        </button>
      </div>
    );
  }

  // Format time taken: MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  // Compile Subject-wise statistics
  const subjectStats: Record<
    string,
    {
      total: number;
      possibleMarks: number;
      marksObtained: number;
      correct: number;
      incorrect: number;
      unattempted: number;
    }
  > = {};

  test.questions.forEach((q) => {
    if (!subjectStats[q.subject]) {
      subjectStats[q.subject] = {
        total: 0,
        possibleMarks: 0,
        marksObtained: 0,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
      };
    }

    const stat = subjectStats[q.subject];
    stat.total++;
    stat.possibleMarks += q.marks;

    const answer = attempt.answers[q.id];
    if (answer) {
      stat.marksObtained += answer.marksAwarded;
      const isAns = answer.status === "ANSWERED" || answer.status === "ANSWERED_AND_MARKED_FOR_REVIEW";
      if (!isAns) {
        stat.unattempted++;
      } else if (answer.isCorrect) {
        stat.correct++;
      } else {
        stat.incorrect++;
      }
    } else {
      stat.unattempted++;
    }
  });

  const subjectsList = Object.keys(subjectStats);

  // Chart 1: Doughnut Chart (Correct, Incorrect, Unattempted)
  const doughnutData = {
    labels: [
      lang === "hi" ? "सही उत्तर" : "Correct Answers",
      lang === "hi" ? "गलत उत्तर" : "Incorrect Answers",
      lang === "hi" ? "अनुत्तरित" : "Unattempted"
    ],
    datasets: [
      {
        data: [attempt.correct, attempt.incorrect, attempt.unattempted],
        backgroundColor: [
          "rgba(34, 197, 94, 0.85)", // green-500
          "rgba(239, 68, 68, 0.85)",  // red-500
          "rgba(148, 163, 184, 0.7)", // slate-400
        ],
        borderColor: ["#22c55e", "#ef4444", "#94a6b8"],
        borderWidth: 1.5,
      },
    ],
  };

  // Chart 2: Bar Chart (Subject-wise performance)
  const barData = {
    labels: subjectsList.map((s) => getTranslation(s, lang).split(" ")[0]), // short names e.g. "Quantitative"
    datasets: [
      {
        label: lang === "hi" ? "प्राप्त अंक" : "Marks Obtained",
        data: subjectsList.map((s) => subjectStats[s].marksObtained),
        backgroundColor: "rgba(59, 130, 246, 0.8)", // blue-500
        borderColor: "#3b82f6",
        borderWidth: 1,
      },
      {
        label: lang === "hi" ? "अधिकतम अंक" : "Max Marks",
        data: subjectsList.map((s) => subjectStats[s].possibleMarks),
        backgroundColor: "rgba(226, 232, 240, 0.6)", // slate-200
        borderColor: "#cbd5e1",
        borderWidth: 1,
      },
    ],
  };

  // Grade Simulation (Mock Rank Simulation)
  const getSimulatedRank = () => {
    const score = attempt.score;
    const totalMarks = test.totalMarks;
    const ratio = Math.max(0, score / totalMarks);
    
    if (ratio >= 0.9) return { rank: "1st", percentile: "Top 99.8%", remark: "Exceptional Merit!" };
    if (ratio >= 0.8) return { rank: "12th", percentile: "Top 98.5%", remark: "Brilliant Work!" };
    if (ratio >= 0.7) return { rank: "54th", percentile: "Top 94.2%", remark: "Great Score!" };
    if (ratio >= 0.5) return { rank: "241st", percentile: "Top 78.4%", remark: "Good Attempt!" };
    if (ratio >= 0.3) return { rank: "740th", percentile: "Top 52.1%", remark: "Average Attempt." };
    return { rank: "1,420th", percentile: "Top 21.3%", remark: "Needs improvement." };
  };

  const rankSim = getSimulatedRank();

  // Review Filtered Questions List
  const getFilteredReviewQs = () => {
    return test.questions.filter((q) => {
      const ans = attempt.answers[q.id];
      const isBookmarked = bookmarks[q.id];
      const isAns = ans?.status === "ANSWERED" || ans?.status === "ANSWERED_AND_MARKED_FOR_REVIEW";

      if (reviewFilter === "correct") {
        return isAns && ans?.isCorrect;
      }
      if (reviewFilter === "incorrect") {
        return isAns && !ans?.isCorrect;
      }
      if (reviewFilter === "unattempted") {
        return !isAns;
      }
      if (reviewFilter === "bookmarked") {
        return !!isBookmarked;
      }
      return true; // "all"
    });
  };

  const filteredReviewQs = getFilteredReviewQs();

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col font-sans text-slate-800 dark:text-zinc-200">
      
      {/* Header Bar */}
      <header className="bg-[#8C7A5B] dark:bg-zinc-900 border-b border-[#736243] dark:border-zinc-800 text-[#F6EFE2] py-3.5 px-4 md:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-300" />
            <h1 className="text-xl font-bold tracking-wide">
              {lang === "hi" ? "परिणाम डैशबोर्ड" : "Result Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-[#FAF7F2]/10 border border-[#FAF7F2]/20 text-[#FAF6EC] px-2 py-1 rounded-sm text-xs">
              <span className="text-[#E5D7C2] font-semibold hidden sm:inline">{lang === "hi" ? "देखें :" : "View In :"}</span>
              <select
                value={lang}
                onChange={(e) => {
                  const newLang = e.target.value as Language;
                  setLang(newLang);
                  localStorage.setItem("cbt_lang", newLang);
                }}
                className="bg-transparent font-bold focus:outline-none cursor-pointer text-amber-300 border-none text-xs"
              >
                <option value="en" className="bg-[#8C7A5B] text-white">English</option>
                <option value="hi" className="bg-[#8C7A5B] text-amber-300">हिन्दी (Hindi)</option>
              </select>
            </div>

            <button
              onClick={() => router.push("/")}
              className="text-xs md:text-sm font-semibold hover:text-amber-300 transition-colors flex items-center gap-1 bg-[#FAF7F2]/10 border border-[#FAF7F2]/20 py-1 px-3 rounded-sm cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              {lang === "hi" ? "पुनः अभ्यास करें" : "Practice Again"}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Analytics Container */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-6 space-y-6">
        
        {/* Top Summary Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Candidate Card */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 rounded-sm shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block">
                {lang === "hi" ? "अभ्यर्थी का नाम" : "Candidate Name"}
              </span>
              <h2 className="text-xl font-extrabold text-[#5C4A31] dark:text-zinc-100 truncate mt-1">
                {attempt.candidate}
              </h2>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock className="h-4 w-4 text-[#8C7A5B]" />
              {lang === "hi" ? "जमा किया:" : "Submitted:"} {new Date(attempt.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {/* Score Card */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 rounded-sm shadow-sm text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block">
              {lang === "hi" ? "प्राप्त अंक" : "Marks Obtained"}
            </span>
            <span className="text-3xl font-black text-[#1b7596] block mt-2">
              {attempt.score} <span className="text-sm font-normal text-slate-400">/ {test.totalMarks}</span>
            </span>
            <span className="inline-block text-[10px] font-bold bg-[#E6F3F7] dark:bg-sky-950/20 text-[#1b7596] px-2 py-0.5 rounded-sm mt-2">
              {attempt.percentage}% {lang === "hi" ? "अंक" : "Score"}
            </span>
          </div>

          {/* Time & Speed Card */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 rounded-sm shadow-sm text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block">
              {lang === "hi" ? "लिया गया समय" : "Time Taken"}
            </span>
            <span className="text-3xl font-black text-slate-700 dark:text-zinc-300 block mt-2">
              {formatTime(attempt.timeTaken)}
            </span>
            <span className="inline-block text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 px-2 py-0.5 rounded-sm mt-2">
              {lang === "hi" ? "सीमा:" : "Limit:"} {test.duration} {lang === "hi" ? "मिनट" : "Min"}
            </span>
          </div>

          {/* Simulated Rank Card */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 rounded-sm shadow-sm flex flex-col justify-between items-center text-center">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block">
                {lang === "hi" ? "सिम्युलेटेड रैंक" : "Simulated Rank"}
              </span>
              <span className="text-3xl font-black text-amber-500 block mt-1">
                {rankSim.rank} <span className="text-xs font-semibold text-slate-400">({rankSim.percentile})</span>
              </span>
            </div>
            <span className="text-[10px] font-semibold text-[#8C7A5B] italic mt-1 block">
              {lang === "hi" && rankSim.remark === "Exceptional Merit!" ? "असाधारण योग्यता!" :
               lang === "hi" && rankSim.remark === "Brilliant Work!" ? "शानदार काम!" :
               lang === "hi" && rankSim.remark === "Great Score!" ? "बहुत बढ़िया स्कोर!" :
               lang === "hi" && rankSim.remark === "Good Attempt!" ? "अच्छा प्रयास!" :
               lang === "hi" && rankSim.remark === "Average Attempt." ? "औसत प्रयास।" :
               lang === "hi" && rankSim.remark === "Needs improvement." ? "सुधार की आवश्यकता है।" :
               rankSim.remark}
            </span>
          </div>
        </div>

        {/* Charts and Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Charts Row */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 rounded-sm shadow-sm space-y-8">
            <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200 border-b pb-2 flex items-center gap-1.5">
              <TrendingUp className="h-5 w-5 text-[#8C7A5B]" />
              {lang === "hi" ? "प्रदर्शन विश्लेषण" : "Performance Analytics"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Doughnut Chart */}
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-4 uppercase">
                  {lang === "hi" ? "प्रयास वितरण" : "Attempt Distribution"}
                </span>
                <div className="w-48 h-48">
                  <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                </div>
                <div className="flex gap-4 text-[10px] font-bold text-slate-500 dark:text-zinc-400 mt-4">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500"></span> {lang === "hi" ? "सही" : "Correct"} ({attempt.correct})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> {lang === "hi" ? "गलत" : "Incorrect"} ({attempt.incorrect})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> {lang === "hi" ? "छोड़ा गया" : "Skipped"} ({attempt.unattempted})</span>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-4 uppercase">
                  {lang === "hi" ? "विषयवार प्राप्त अंक" : "Subject Marks Obtained"}
                </span>
                <div className="w-full h-48">
                  <Bar
                    data={barData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true } },
                    }}
                  />
                </div>
                <div className="flex gap-4 text-[10px] font-bold text-slate-500 dark:text-zinc-400 mt-4">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500"></span> {lang === "hi" ? "प्राप्त अंक" : "Obtained Marks"}</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-zinc-800"></span> {lang === "hi" ? "अधिकतम अंक" : "Max Marks"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Subject Stats Panel */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 rounded-sm shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200 border-b pb-2 flex items-center gap-1.5">
              <FileText className="h-5 w-5 text-[#8C7A5B]" />
              {lang === "hi" ? "विषयवार प्रदर्शन" : "Subject Performance"}
            </h2>

            <div className="space-y-4">
              {subjectsList.map((subject) => {
                const s = subjectStats[subject];
                const percentage = s.possibleMarks > 0 ? Math.max(0, parseFloat(((s.marksObtained / s.possibleMarks) * 100).toFixed(1))) : 0;
                
                return (
                  <div key={subject} className="space-y-1.5 text-xs font-semibold">
                    <div className="flex justify-between text-slate-700 dark:text-zinc-300">
                      <span className="font-bold">{getTranslation(subject, lang)}</span>
                      <span>
                        {s.marksObtained} / {s.possibleMarks} ({percentage}%)
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${percentage}%` }}
                        className={`h-full rounded-full transition-all ${
                          percentage >= 75
                            ? "bg-green-500"
                            : percentage >= 50
                            ? "bg-blue-500"
                            : percentage >= 33
                            ? "bg-amber-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                    </div>
                    {/* Breakdowns */}
                    <div className="flex justify-between text-[10px] text-slate-400 dark:text-zinc-500">
                      <span>{lang === "hi" ? "सही" : "Correct"}: {s.correct}</span>
                      <span>{lang === "hi" ? "गलत" : "Incorrect"}: {s.incorrect}</span>
                      <span>{lang === "hi" ? "छोड़ा गया" : "Skipped"}: {s.unattempted}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* REVIEW MODE AND DETAILED SOLUTIONS */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 rounded-sm shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-4 gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200">
                {lang === "hi" ? "प्रश्नों और समाधानों की समीक्षा" : "Review Questions & Solutions"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {lang === "hi" ? "सही उत्तरों, स्पष्टीकरणों और अपने सबमिशन की समीक्षा करें।" : "Review correct answers, explanations, and your submissions."}
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: lang === "hi" ? "सभी प्रश्न" : "All Questions", value: "all" },
                { label: lang === "hi" ? "सही" : "Correct", value: "correct" },
                { label: lang === "hi" ? "गलत" : "Incorrect", value: "incorrect" },
                { label: lang === "hi" ? "छोड़ा गया" : "Skipped", value: "unattempted" },
                { label: lang === "hi" ? "★ बुकमार्क किया गया" : "★ Bookmarked", value: "bookmarked" },
              ].map((btn) => (
                <button
                  key={btn.value}
                  onClick={() => setReviewFilter(btn.value as any)}
                  className={`px-3 py-1.5 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
                    reviewFilter === btn.value
                      ? "bg-[#1b7596] border-[#1b7596] text-white"
                      : "bg-white border-slate-200 text-slate-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300 hover:bg-slate-50"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filtered questions list */}
          <div className="space-y-4">
            {filteredReviewQs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                {lang === "hi" ? "चयनित समीक्षा फ़िल्टर से कोई प्रश्न मेल नहीं खाता।" : "No questions match the selected review filter."}
              </div>
            ) : (
              filteredReviewQs.map((q) => {
                const ans = attempt.answers[q.id];
                const globalIdx = test.questions.findIndex((tq) => tq.id === q.id) + 1;
                const isBookmarked = bookmarks[q.id];
                const isAns = ans?.status === "ANSWERED" || ans?.status === "ANSWERED_AND_MARKED_FOR_REVIEW";

                let statusBadge = (
                  <span className="flex items-center gap-1 bg-slate-100 text-slate-600 px-2 py-0.5 rounded-sm">
                    <HelpCircle className="h-3 w-3" /> {lang === "hi" ? "छोड़ा गया" : "Skipped"}
                  </span>
                );

                if (isAns) {
                  if (ans.isCorrect) {
                    statusBadge = (
                      <span className="flex items-center gap-1 bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400 px-2 py-0.5 rounded-sm">
                        <CheckCircle className="h-3 w-3" /> {lang === "hi" ? "सही" : "Correct"} (+{q.marks})
                      </span>
                    );
                  } else {
                    statusBadge = (
                      <span className="flex items-center gap-1 bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400 px-2 py-0.5 rounded-sm">
                        <XCircle className="h-3 w-3" /> {lang === "hi" ? "गलत" : "Incorrect"} (-{q.negativeMarks})
                      </span>
                    );
                  }
                }

                return (
                  <div
                    key={q.id}
                    className={`border rounded-sm p-4 md:p-5 transition-shadow relative ${
                      isAns
                        ? ans.isCorrect
                          ? "border-green-200 bg-green-50/10 dark:border-green-900/30"
                          : "border-red-200 bg-red-50/10 dark:border-red-900/30"
                        : "border-slate-200 bg-slate-50/30 dark:border-zinc-800/40"
                    }`}
                  >
                    {/* Top row status */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold uppercase mb-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-[#8C7A5B] text-white px-2 py-0.5 rounded-sm">
                          {lang === "hi" ? "प्रश्न " : "Question "}{globalIdx}
                        </span>
                        <span className="bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-2 py-0.5 rounded-sm">
                          {getTranslation(q.subject, lang)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {statusBadge}
                        <button
                          onClick={() => toggleBookmark(q.id)}
                          className={`p-1.5 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-sm cursor-pointer ${
                            isBookmarked ? "text-amber-500 bg-amber-50 border-amber-300" : "text-slate-400"
                          }`}
                          title={isBookmarked ? "Remove Bookmark" : "Bookmark Question"}
                        >
                          <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </div>

                    {/* Question text */}
                    <p className="text-sm font-semibold text-slate-800 dark:text-zinc-150 leading-relaxed whitespace-pre-line">
                      {getTranslation(q.question, lang)}
                    </p>

                    {/* Options summary */}
                    {q.options && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4 text-xs font-semibold">
                        {q.options.map((opt, oIdx) => {
                          const optLetter = String.fromCharCode(65 + oIdx);
                          
                          // Check if user selected this option
                          const isUserSelected =
                            q.type === "multiple"
                              ? Array.isArray(ans?.answer) && ans.answer.includes(opt)
                              : ans?.answer === opt;

                          // Check if this option is correct
                          const isCorrectOpt =
                            q.type === "multiple"
                              ? Array.isArray(q.correctAnswer) && q.correctAnswer.includes(opt)
                              : q.correctAnswer === opt;

                          let optClass = "border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/30 text-slate-600 dark:text-zinc-400";
                          if (isUserSelected && isCorrectOpt) {
                            optClass = "border-green-300 bg-green-100/30 text-green-800 dark:text-green-455 dark:border-green-900/40";
                          } else if (isUserSelected && !isCorrectOpt) {
                            optClass = "border-red-300 bg-red-100/30 text-red-800 dark:text-red-455 dark:border-red-900/40";
                          } else if (isCorrectOpt) {
                            optClass = "border-green-300 bg-green-50/40 text-green-700 dark:text-green-400 dark:border-green-900/30";
                          }

                          return (
                            <div key={opt} className={`p-2.5 border rounded-sm flex items-center gap-2 ${optClass}`}>
                              <span className="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center text-[10px] font-black bg-white dark:bg-zinc-800 text-slate-500">
                                {optLetter}
                              </span>
                              <span>{getTranslation(opt, lang)}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Answers text block summary */}
                    <div className="mt-4 p-3 bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-850 rounded-sm grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block font-bold uppercase text-[10px]">
                          {lang === "hi" ? "आपका उत्तर:" : "Your Response:"}
                        </span>
                        <span className={`font-semibold ${!isAns ? "text-slate-550 italic" : ans.isCorrect ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                          {!isAns
                            ? (lang === "hi" ? "अनुत्तरित" : "Unattempted")
                            : Array.isArray(ans.answer)
                            ? ans.answer.map(a => getTranslation(a, lang)).join(", ")
                            : getTranslation(String(ans.answer), lang)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-bold uppercase text-[10px]">
                          {lang === "hi" ? "सही उत्तर:" : "Correct Answer:"}
                        </span>
                        <span className="font-semibold text-green-600 dark:text-green-400">
                          {Array.isArray(q.correctAnswer) 
                            ? q.correctAnswer.map(a => getTranslation(a, lang)).join(", ") 
                            : getTranslation(String(q.correctAnswer), lang)}
                        </span>
                      </div>
                    </div>

                    {/* Explanation toggle drawer */}
                    <div className="mt-3 border-t border-slate-200/50 dark:border-zinc-800/50 pt-3 flex flex-col gap-2">
                      <button
                        onClick={() => toggleSolution(q.id)}
                        className="text-xs text-[#1b7596] hover:text-[#155a74] dark:text-blue-400 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {expandedSolutions[q.id] ? (
                          <>
                            <ChevronUp className="h-4 w-4" /> {lang === "hi" ? "विस्तृत विवरण छुपाएं" : "Hide Detailed Explanation"}
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4" /> {lang === "hi" ? "विस्तृत विवरण देखें" : "View Detailed Explanation"}
                          </>
                        )}
                      </button>

                      {expandedSolutions[q.id] && (
                        <div className="bg-slate-50 dark:bg-zinc-950 p-4 border border-dashed border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 rounded-sm whitespace-pre-line leading-relaxed font-semibold">
                          {getTranslation(q.explanation, lang) || (lang === "hi" ? "इस प्रश्न के लिए कोई स्पष्टीकरण नहीं दिया गया है।" : "No explanation provided for this question.")}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center border-t border-slate-200 dark:border-zinc-800 text-[10px] text-slate-500 dark:text-zinc-500">
        CBT Practice • TCS iON-inspired Layout Mock Portal
      </footer>
    </div>
  );
}
