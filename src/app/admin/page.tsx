"use client";

import React, { useState, useEffect } from "react";
import {
  FileUp,
  Trash2,
  Plus,
  ArrowLeft,
  Download,
  Info,
  Calendar,
  Layers,
  Clock,
  Check,
  X,
  FileSpreadsheet
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Question {
  id?: string;
  type: "single" | "multiple" | "numerical";
  subject: string;
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  marks: number;
  negativeMarks: number;
  explanation: string;
}

interface Test {
  id: string;
  title: string;
  duration: number;
  totalMarks: number;
  createdAt: string;
  _count?: {
    questions: number;
  };
}

export default function AdminPage() {
  const router = useRouter();

  // Tab State
  const [activeTab, setActiveTab] = useState<"list" | "create" | "import">("list");

  // Tests Data
  const [tests, setTests] = useState<Test[]>([]);
  const [loadingTests, setLoadingTests] = useState(true);

  // Create Test Form State
  const [testTitle, setTestTitle] = useState("");
  const [testDuration, setTestDuration] = useState("90");
  const [questions, setQuestions] = useState<Question[]>([]);

  // Current Question Form State (for adding one by one)
  const [qType, setQType] = useState<"single" | "multiple" | "numerical">("single");
  const [qSubject, setQSubject] = useState("Quantitative Aptitude");
  const [qText, setQText] = useState("");
  const [qMarks, setQMarks] = useState("3");
  const [qNegative, setQNegative] = useState("1");
  const [qExplanation, setQExplanation] = useState("");
  
  // MCQ Options
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [singleCorrect, setSingleCorrect] = useState("0"); // index of options
  const [multiCorrect, setMultiCorrect] = useState<Record<number, boolean>>({}); // option index map
  const [numericalCorrect, setNumericalCorrect] = useState("");

  // Import Form State
  const [importTitle, setImportTitle] = useState("");
  const [importDuration, setImportDuration] = useState("90");
  const [importFeedback, setImportFeedback] = useState<{ success?: string; error?: string }>({});

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const res = await fetch("/api/tests");
      if (res.ok) {
        const data = await res.json();
        setTests(data);
      }
    } catch (err) {
      console.error("Error loading tests:", err);
    } finally {
      setLoadingTests(false);
    }
  };

  const handleDeleteTest = async (id: string) => {
    if (!confirm("Are you sure you want to delete this mock test? This will delete all associated questions and attempts.")) return;

    try {
      const res = await fetch(`/api/tests/${id}`, { method: "DELETE" });
      if (res.ok) {
        setTests(tests.filter((t) => t.id !== id));
      } else {
        alert("Failed to delete test");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add question to active list in Create Test Tab
  const handleAddQuestion = () => {
    if (!qText.trim()) {
      alert("Please enter question text.");
      return;
    }

    let correctAnswerVal: string | string[] = "";
    let formattedOptions: string[] | undefined = undefined;

    if (qType === "single" || qType === "multiple") {
      // Filter empty options
      const filteredOptions = options.map((o) => o.trim()).filter((o) => o !== "");
      if (filteredOptions.length < 2) {
        alert("Please provide at least 2 options.");
        return;
      }
      formattedOptions = filteredOptions;

      if (qType === "single") {
        const correctIdx = parseInt(singleCorrect);
        const correctOpt = filteredOptions[correctIdx];
        if (!correctOpt) {
          alert("Selected correct option index is invalid.");
          return;
        }
        correctAnswerVal = correctOpt;
      } else {
        // Multiple
        const selectedOpts = Object.keys(multiCorrect)
          .filter((k) => multiCorrect[parseInt(k)])
          .map((k) => filteredOptions[parseInt(k)]);
        if (selectedOpts.length === 0) {
          alert("Please select at least one correct option.");
          return;
        }
        correctAnswerVal = selectedOpts;
      }
    } else {
      // Numerical
      if (!numericalCorrect.trim()) {
        alert("Please provide the correct numerical answer.");
        return;
      }
      correctAnswerVal = numericalCorrect.trim();
    }

    const newQuestion: Question = {
      type: qType,
      subject: qSubject,
      question: qText.trim(),
      options: formattedOptions,
      correctAnswer: correctAnswerVal,
      marks: parseInt(qMarks) || 3,
      negativeMarks: parseInt(qNegative) || 0,
      explanation: qExplanation.trim(),
    };

    setQuestions([...questions, newQuestion]);

    // Reset question form fields
    setQText("");
    setQExplanation("");
    setOptions(["", "", "", ""]);
    setSingleCorrect("0");
    setMultiCorrect({});
    setNumericalCorrect("");
  };

  // Submit created test to API
  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) {
      alert("Please enter a test title.");
      return;
    }
    if (questions.length === 0) {
      alert("Please add at least one question to the test.");
      return;
    }

    try {
      const res = await fetch("/api/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: testTitle.trim(),
          duration: parseInt(testDuration) || 90,
          questions,
        }),
      });

      if (res.ok) {
        alert("Mock Test created successfully!");
        setTestTitle("");
        setQuestions([]);
        fetchTests();
        setActiveTab("list");
      } else {
        alert("Failed to save test.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Export questions to JSON
  const handleExportTest = async (testId: string, title: string) => {
    try {
      const res = await fetch(`/api/tests/${testId}`);
      if (res.ok) {
        const data = await res.json();
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
          JSON.stringify(data.questions, null, 2)
        )}`;
        const downloadAnchor = document.createElement("a");
        downloadAnchor.setAttribute("href", jsonString);
        downloadAnchor.setAttribute("download", `${title.replace(/\s+/g, "_")}_questions.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      }
    } catch (err) {
      console.error("Export failed:", err);
    }
  };

  // Bulk CSV parser
  const parseCSV = (text: string): Omit<Question, "id">[] => {
    const lines = text.split(/\r?\n/);
    const parsedQs: Omit<Question, "id">[] = [];
    
    if (lines.length < 2) return [];

    // Header index map: type,question,option1,option2,option3,option4,answer,marks,negative,explanation,subject
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

    const getIndex = (name: string) => headers.indexOf(name);

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Simple CSV splitter handling double quotes
      const row: string[] = [];
      let currentVal = "";
      let inQuotes = false;

      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          row.push(currentVal.trim());
          currentVal = "";
        } else {
          currentVal += char;
        }
      }
      row.push(currentVal.trim());

      const getValue = (name: string) => {
        const idx = getIndex(name);
        return idx >= 0 && idx < row.length ? row[idx] : "";
      };

      const type = (getValue("type") || "single").toLowerCase() as any;
      const question = getValue("question");
      const option1 = getValue("option1");
      const option2 = getValue("option2");
      const option3 = getValue("option3");
      const option4 = getValue("option4");
      const rawAnswer = getValue("answer");
      const marks = parseInt(getValue("marks")) || 3;
      const negative = parseInt(getValue("negative")) || 0;
      const explanation = getValue("explanation");
      const subject = getValue("subject") || "Quantitative Aptitude";

      if (!question) continue;

      let optionsList: string[] | undefined = undefined;
      let finalAnswer: string | string[] = rawAnswer;

      if (type === "single" || type === "multiple") {
        optionsList = [option1, option2, option3, option4].filter((o) => o !== "");
        
        if (type === "multiple") {
          // Expecting comma-separated correct answers in CSV, e.g. "Option A,Option B"
          // Or index based: "0,2"
          finalAnswer = rawAnswer.split(";").map((ans) => ans.trim());
        }
      }

      parsedQs.push({
        type,
        subject,
        question,
        options: optionsList,
        correctAnswer: finalAnswer,
        marks,
        negativeMarks: negative,
        explanation,
      });
    }

    return parsedQs;
  };

  // Bulk JSON/CSV uploader handler
  const handleBulkImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportFeedback({});
    const file = e.target.files?.[0];
    if (!file) return;

    if (!importTitle.trim()) {
      setImportFeedback({ error: "Please enter a test title before importing questions." });
      e.target.value = ""; // Reset file input
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const fileContent = event.target?.result as string;
        let importedQuestions: Omit<Question, "id">[] = [];

        if (file.name.endsWith(".json")) {
          importedQuestions = JSON.parse(fileContent);
        } else if (file.name.endsWith(".csv")) {
          importedQuestions = parseCSV(fileContent);
        } else {
          setImportFeedback({ error: "Unsupported file format. Please upload a .json or .csv file." });
          return;
        }

        if (importedQuestions.length === 0) {
          setImportFeedback({ error: "No valid questions were parsed from the uploaded file." });
          return;
        }

        // Send to API to create test
        const res = await fetch("/api/tests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: importTitle.trim(),
            duration: parseInt(importDuration) || 90,
            questions: importedQuestions,
          }),
        });

        if (res.ok) {
          setImportFeedback({ success: `Successfully imported test with ${importedQuestions.length} questions!` });
          setImportTitle("");
          fetchTests();
        } else {
          const errData = await res.json();
          setImportFeedback({ error: errData.error || "Failed to import questions." });
        }
      } catch (err: any) {
        console.error(err);
        setImportFeedback({ error: `File parsing error: ${err.message || err}` });
      }
    };

    reader.readAsText(file);
    e.target.value = ""; // Reset file input
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col font-sans text-slate-800 dark:text-zinc-200">
      {/* Header */}
      <header className="bg-[#8C7A5B] dark:bg-zinc-900 border-b border-[#736243] dark:border-zinc-800 text-[#F6EFE2] py-3.5 px-4 md:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Layers className="h-6 w-6 text-amber-300" />
            <h1 className="text-xl font-bold tracking-wide">CBT Admin Console</h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="text-xs md:text-sm font-semibold hover:text-amber-300 transition-colors flex items-center gap-1 bg-[#FAF7F2]/10 border border-[#FAF7F2]/20 py-1 px-3 rounded-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Main Portal
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Tabs Container */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-6 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-zinc-800">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-6 py-2.5 font-bold text-sm tracking-wide border-b-2 transition-all ${
              activeTab === "list"
                ? "border-[#8C7A5B] text-[#5C4A31] dark:text-zinc-100"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Manage Tests
          </button>
          <button
            onClick={() => setActiveTab("create")}
            className={`px-6 py-2.5 font-bold text-sm tracking-wide border-b-2 transition-all ${
              activeTab === "create"
                ? "border-[#8C7A5B] text-[#5C4A31] dark:text-zinc-100"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Create Test manually
          </button>
          <button
            onClick={() => setActiveTab("import")}
            className={`px-6 py-2.5 font-bold text-sm tracking-wide border-b-2 transition-all ${
              activeTab === "import"
                ? "border-[#8C7A5B] text-[#5C4A31] dark:text-zinc-100"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Bulk Import (JSON/CSV)
          </button>
        </div>

        {/* TAB 1: TESTS LIST */}
        {activeTab === "list" && (
          <div className="bg-white dark:bg-zinc-900 border border-[#D5C29D] dark:border-zinc-800 rounded-sm shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200">Mock Exams Database</h2>
            
            {loadingTests ? (
              <div className="py-12 flex justify-center">
                <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : tests.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                No mock tests configured yet. Create a test manually or bulk import some questions to get started.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tests.map((test) => (
                  <div
                    key={test.id}
                    className="border border-[#D5C29D]/50 dark:border-zinc-800 p-4 rounded-sm hover:shadow-md transition-shadow flex justify-between items-start bg-slate-50/50 dark:bg-zinc-900/40"
                  >
                    <div className="space-y-2">
                      <h3 className="font-bold text-slate-800 dark:text-zinc-200 text-sm md:text-base leading-snug">
                        {test.title}
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-zinc-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {test.duration} Min
                        </span>
                        <span className="flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5" /> {test._count?.questions || 0} Questions
                        </span>
                        <span className="flex items-center gap-1">
                          Score: {test.totalMarks} Marks
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Calendar className="h-3 w-3" /> Created: {new Date(test.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleExportTest(test.id, test.title)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-sm cursor-pointer"
                        title="Export Questions as JSON"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTest(test.id)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-sm cursor-pointer"
                        title="Delete Mock Test"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CREATE TEST MANUALLY */}
        {activeTab === "create" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Test Details Form */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-[#D5C29D] dark:border-zinc-800 rounded-sm p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200">1. Test Settings</h2>
              
              <form onSubmit={handleSaveTest} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Test Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Quantitative Aptitude Sectional Test A"
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-750 bg-white dark:bg-zinc-800 rounded-sm focus:outline-none focus:ring-1 focus:ring-[#8C7A5B]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Duration (Minutes)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={testDuration}
                      onChange={(e) => setTestDuration(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-750 bg-white dark:bg-zinc-800 rounded-sm focus:outline-none focus:ring-1 focus:ring-[#8C7A5B]"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-500">
                    Questions Added: <strong className="text-[#1b7596] text-base">{questions.length}</strong>
                  </span>
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2 rounded-sm text-sm shadow-md transition-all cursor-pointer active:scale-95"
                  >
                    Save Mock Test
                  </button>
                </div>
              </form>

              {/* Questions preview grid */}
              {questions.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#D5C29D]/30">
                  <h3 className="text-sm font-bold text-slate-700 dark:text-zinc-350">Questions List Preview</h3>
                  <div className="space-y-2 max-h-[30vh] overflow-y-auto">
                    {questions.map((q, idx) => (
                      <div key={idx} className="border border-slate-200 dark:border-zinc-850 p-3 rounded-sm flex justify-between items-start text-xs bg-slate-50/40 dark:bg-zinc-800/20">
                        <div className="space-y-1.5 flex-1 pr-4">
                          <span className="inline-block bg-[#8C7A5B] text-white text-[9px] px-1 py-0.5 rounded-sm uppercase font-bold">
                            Q{idx + 1} • {q.subject} • {q.type}
                          </span>
                          <p className="font-semibold text-slate-800 dark:text-zinc-200 line-clamp-2">{q.question}</p>
                        </div>
                        <button
                          onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}
                          className="text-red-500 hover:text-red-750 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Col: Add Question Form */}
            <div className="bg-white dark:bg-zinc-900 border border-[#D5C29D] dark:border-zinc-800 rounded-sm p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200 flex items-center gap-1">
                <Plus className="h-5 w-5" />
                Add Question
              </h2>

              <div className="space-y-3 text-xs md:text-sm">
                {/* Subject selection */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Subject Area</label>
                  <select
                    value={qSubject}
                    onChange={(e) => setQSubject(e.target.value)}
                    className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm"
                  >
                    <option value="Quantitative Aptitude">Quantitative Aptitude</option>
                    <option value="Logical Reasoning">Logical Reasoning</option>
                    <option value="Verbal Ability">Verbal Ability</option>
                    <option value="Computer Science">Computer Science</option>
                  </select>
                </div>

                {/* Question Type selection */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Question Type</label>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as any)}
                    className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm"
                  >
                    <option value="single">Single Correct MCQ</option>
                    <option value="multiple">Multiple Correct MCQ</option>
                    <option value="numerical">Numerical Answer Type</option>
                  </select>
                </div>

                {/* Question text */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Question Text</label>
                  <textarea
                    rows={3}
                    placeholder="Enter question content..."
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm"
                  />
                </div>

                {/* Marks selection */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Awarded Marks</label>
                    <input
                      type="number"
                      value={qMarks}
                      onChange={(e) => setQMarks(e.target.value)}
                      className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Negative Marks</label>
                    <input
                      type="number"
                      value={qNegative}
                      onChange={(e) => setQNegative(e.target.value)}
                      className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm"
                    />
                  </div>
                </div>

                {/* Options builders for MCQs */}
                {(qType === "single" || qType === "multiple") && (
                  <div className="space-y-2 border-t border-[#D5C29D]/20 pt-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300">MCQ Options (Check/Select Correct)</label>
                    
                    {options.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        {qType === "single" ? (
                          <input
                            type="radio"
                            name="correct-single"
                            checked={singleCorrect === String(idx)}
                            onChange={() => setSingleCorrect(String(idx))}
                            className="cursor-pointer text-[#1b7596]"
                          />
                        ) : (
                          <input
                            type="checkbox"
                            checked={!!multiCorrect[idx]}
                            onChange={(e) =>
                              setMultiCorrect({ ...multiCorrect, [idx]: e.target.checked })
                            }
                            className="cursor-pointer text-[#1b7596]"
                          />
                        )}
                        <input
                          type="text"
                          placeholder={`Option ${idx + 1}`}
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...options];
                            newOptions[idx] = e.target.value;
                            setOptions(newOptions);
                          }}
                          className="flex-1 p-1.5 border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 text-xs rounded-sm focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Numerical Input correct answer */}
                {qType === "numerical" && (
                  <div className="space-y-1 border-t border-[#D5C29D]/20 pt-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300">Correct Answer</label>
                    <input
                      type="text"
                      placeholder="e.g. 7.2 or 210"
                      value={numericalCorrect}
                      onChange={(e) => setNumericalCorrect(e.target.value)}
                      className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm font-mono text-sm font-bold"
                    />
                  </div>
                )}

                {/* Question explanation */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Explanation</label>
                  <textarea
                    rows={2}
                    placeholder="Enter correct solution explanation..."
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    className="w-full p-2 border border-[#C8B185] dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="w-full bg-[#1b7596] hover:bg-[#155a74] text-white py-2 rounded-sm font-bold shadow-sm transition-all active:scale-98 cursor-pointer mt-2"
                >
                  Add Question to Test
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BULK IMPORT */}
        {activeTab === "import" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Import form left */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-[#D5C29D] dark:border-zinc-800 rounded-sm p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200">Import Questions in Bulk</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Imported Test Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Imported Quantitative Aptitude Test"
                      value={importTitle}
                      onChange={(e) => setImportTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-850 rounded-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400">Duration (Minutes)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={importDuration}
                      onChange={(e) => setImportDuration(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-850 rounded-sm"
                    />
                  </div>
                </div>

                {/* Feedback area */}
                {importFeedback.success && (
                  <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 text-green-700 dark:text-green-400 px-4 py-3 rounded-sm text-sm">
                    {importFeedback.success}
                  </div>
                )}
                {importFeedback.error && (
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 px-4 py-3 rounded-sm text-sm">
                    {importFeedback.error}
                  </div>
                )}

                {/* File Upload drag card */}
                <div className="border-2 border-dashed border-slate-200 dark:border-zinc-700 rounded-sm p-8 text-center bg-slate-50 dark:bg-zinc-900/40 relative hover:bg-slate-100/30 transition-colors flex flex-col items-center justify-center gap-3">
                  <FileUp className="h-10 w-10 text-[#8C7A5B]" />
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">Choose CSV or JSON File to Upload</p>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">Files must strictly adhere to the format scheme</p>
                  </div>
                  <input
                    type="file"
                    accept=".csv,.json"
                    onChange={handleBulkImport}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    title="Upload CSV or JSON file"
                  />
                </div>
              </div>
            </div>

            {/* Formatting templates right */}
            <div className="bg-white dark:bg-zinc-900 border border-[#D5C29D] dark:border-zinc-800 rounded-sm p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-[#5C4A31] dark:text-zinc-200 flex items-center gap-1.5">
                <Info className="h-5 w-5 text-[#8C7A5B]" />
                File Formatting Guide
              </h2>

              <div className="space-y-4 text-xs">
                {/* CSV Format Schema */}
                <div className="space-y-1.5">
                  <span className="font-bold text-[#5C4A31] dark:text-zinc-300 flex items-center gap-1">
                    <FileSpreadsheet className="h-4 w-4 text-green-600" />
                    CSV File Scheme:
                  </span>
                  <p className="text-slate-500 leading-relaxed font-semibold">
                    The CSV file must contain a header row. Column headers can be:
                  </p>
                  <code className="block bg-slate-50 dark:bg-zinc-950 p-2 font-mono text-[10px] border border-slate-100 rounded-sm break-all">
                    type,question,option1,option2,option3,option4,answer,marks,negative,explanation,subject
                  </code>
                  <p className="text-slate-500 font-bold mt-1.5">Rules:</p>
                  <ul className="list-disc list-inside text-slate-500 space-y-1 font-semibold pl-1">
                    <li><code className="font-mono text-[10px]">type</code>: <code className="font-mono">single</code>, <code className="font-mono">multiple</code>, or <code className="font-mono">numerical</code></li>
                    <li><code className="font-mono text-[10px]">answer</code>: Option text for single; semicolon separated (e.g. <code className="font-mono">A;B</code>) for multiple; number for numerical.</li>
                    <li>Surround fields with quotes if they contain commas (standard CSV formatting).</li>
                  </ul>
                </div>

                {/* JSON Format Schema */}
                <div className="space-y-1.5 border-t border-[#D5C29D]/20 pt-4">
                  <span className="font-bold text-[#5C4A31] dark:text-zinc-300 flex items-center gap-1">
                    📄 JSON Format Example:
                  </span>
                  <pre className="bg-slate-50 dark:bg-zinc-950 p-2.5 font-mono text-[9px] border border-slate-100 rounded-sm max-h-[200px] overflow-y-auto">
{JSON.stringify([
  {
    type: "single",
    subject: "Computer Science",
    question: "What is 2+2?",
    options: ["2", "3", "4", "5"],
    correctAnswer: "4",
    marks: 3,
    negativeMarks: 1,
    explanation: "Simple math: 2+2 equals 4."
  }
], null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center border-t border-[#D5C29D]/40 dark:border-zinc-800 text-[10px] text-[#8C7A5B]/80 dark:text-zinc-500">
        CBT Practice • Admin Console Manager
      </footer>
    </div>
  );
}
