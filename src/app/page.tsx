"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, KeyRound, Monitor, Keyboard, Laptop } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";

interface Test {
  id: string;
  title: string;
  duration: number;
  totalMarks: number;
}

export default function LoginPage() {
  const router = useRouter();
  const [candidateName, setCandidateName] = useState("");
  const [password, setPassword] = useState("");
  const [activeInput, setActiveInput] = useState<"name" | "password" | null>(null);
  const [selectedTestId, setSelectedTestId] = useState("");
  const [tests, setTests] = useState<Test[]>([]);
  const [loadingTests, setLoadingTests] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Load tests from API
  useEffect(() => {
    async function fetchTests() {
      try {
        const res = await fetch("/api/tests");
        if (res.ok) {
          const data = await res.json();
          setTests(data);
          if (data.length > 0) {
            setSelectedTestId(data[0].id);
          }
        } else {
          console.error("Failed to load tests");
        }
      } catch (err) {
        console.error("Error fetching tests:", err);
      } finally {
        setLoadingTests(false);
      }
    }
    fetchTests();
  }, []);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) {
      setErrorMsg("Please enter your name to begin the practice test.");
      return;
    }

    const test = tests.find((t) => t.id === selectedTestId);
    if (!test) {
      setErrorMsg("Please select an exam to practice.");
      return;
    }

    // Save login info in localStorage
    localStorage.setItem("candidate_name", candidateName.trim());
    localStorage.setItem("selected_test_id", selectedTestId);
    localStorage.setItem("selected_test_title", test.title);
    localStorage.setItem("selected_test_duration", String(test.duration));
    
    // Clear any previous exam states
    localStorage.removeItem(`cbt_answers_${selectedTestId}`);
    localStorage.removeItem(`cbt_timer_${selectedTestId}`);
    localStorage.removeItem(`cbt_bookmarks_${selectedTestId}`);

    // Navigate to instructions
    router.push("/instructions");
  };

  // Find selected test title for dynamic subject preview
  const activeTest = tests.find((t) => t.id === selectedTestId);
  const activeTestTitle = activeTest ? activeTest.title.split("|||")[0].trim() : "Mock Exam";

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col font-sans selection:bg-slate-200">
      {/* Top Banner exactly matching TCS iON screenshot layout and styling */}
      <header className="bg-[#4D4C38] dark:bg-zinc-900 border-b border-[#3D3E2E] dark:border-zinc-800 text-[#FAF6EC] py-2 px-4 md:px-8 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-[10px] md:text-xs text-[#E5D7C2] block font-semibold uppercase tracking-wider">System Name :</span>
              <h1 className="text-3xl md:text-4xl font-black text-[#FFC53D] leading-none">C001</h1>
              <p className="text-[10px] md:text-xs text-[#E5D7C2] mt-1 font-medium max-w-xs md:max-w-md">
                Contact invigilator if the Name and Photograph displayed on the screen is not yours.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6">
            <div className="text-right hidden sm:block space-y-1">
              <div>
                <span className="text-[10px] md:text-xs text-[#E5D7C2] block font-semibold uppercase tracking-wider">Candidate Name :</span>
                <span className="text-lg font-bold text-[#FFC53D] block leading-tight">
                  {candidateName.trim() || "John Smith"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#E5D7C2] inline font-semibold uppercase tracking-wider">Subject : </span>
                <span className="text-xs font-bold text-[#FFC53D]">
                  {activeTestTitle}
                </span>
              </div>
            </div>
            
            {/* High Fidelity Candidate Avatar Frame */}
            <div className="h-16 w-14 md:h-20 md:w-18 border border-slate-200 dark:border-zinc-700 bg-white flex items-center justify-center overflow-hidden shadow-sm shrink-0">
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
            
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Login Form Container */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-sm border border-slate-200 dark:border-zinc-800 shadow-xl overflow-hidden">
          {/* Card Header matching screenshot exactly */}
          <div className="bg-slate-50 dark:bg-zinc-850 border-b border-slate-200 dark:border-zinc-800 px-5 py-2.5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#4D4C38] dark:text-zinc-200">
              Login
            </h2>
            <span className="text-[10px] font-semibold bg-[#4D4C38] text-white dark:bg-zinc-800 px-2 py-0.5 rounded-sm">
              Practice Mode
            </span>
          </div>

          <form onSubmit={handleSignIn} className="p-6 space-y-5">
            {errorMsg && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 px-3 py-2 rounded-sm text-sm">
                {errorMsg}
              </div>
            )}

            {/* Candidate Name Input */}
            <div className="space-y-1">
              <label htmlFor="candidate-name" className="block text-xs font-semibold text-[#4D4C38] dark:text-zinc-400">
                Candidate Name
              </label>
              <div className="relative flex items-center bg-white dark:bg-zinc-800 rounded-sm border border-slate-200 dark:border-zinc-700">
                <span className="absolute left-3 text-slate-400 dark:text-zinc-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="candidate-name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={candidateName}
                  onChange={(e) => {
                    setCandidateName(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  className="w-full pl-10 pr-12 py-2 bg-transparent focus:outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm"
                />
                <button
                  type="button"
                  title="Virtual Keyboard"
                  onClick={() => setActiveInput("name")}
                  className="absolute right-0 top-0 bottom-0 px-3.5 border-l border-slate-200 dark:border-zinc-700 bg-slate-100/80 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-400 rounded-r-sm transition-all flex items-center justify-center cursor-pointer"
                >
                  <Keyboard className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Test Selection Dropdown */}
            <div className="space-y-1">
              <label htmlFor="test-select" className="block text-xs font-semibold text-[#4D4C38] dark:text-zinc-400">
                Select Practice Test
              </label>
              {loadingTests ? (
                <div className="h-10 bg-slate-100 dark:bg-zinc-800 animate-pulse rounded-sm w-full" />
              ) : (
                <div className="relative flex items-center bg-white dark:bg-zinc-800 rounded-sm border border-slate-200 dark:border-zinc-700">
                  <select
                    id="test-select"
                    value={selectedTestId}
                    onChange={(e) => setSelectedTestId(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent focus:outline-none text-slate-900 dark:text-slate-100 appearance-none cursor-pointer text-sm"
                  >
                    {tests.map((test) => {
                      const displayTitle = test.title.split("|||")[0].trim();
                      return (
                        <option key={test.id} value={test.id} className="dark:bg-zinc-900">
                          {displayTitle} ({test.duration} Min)
                        </option>
                      );
                    })}
                  </select>
                  <span className="absolute right-3 pointer-events-none text-slate-500">▼</span>
                </div>
              )}
            </div>

            {/* Password Input Field */}
            <div className="space-y-1">
              <label htmlFor="password-input" className="block text-xs font-semibold text-[#4D4C38] dark:text-zinc-400">
                Password / Access Key
              </label>
              <div className="relative flex items-center bg-white dark:bg-zinc-800 rounded-sm border border-slate-200 dark:border-zinc-700">
                <span className="absolute left-3 text-slate-400 dark:text-zinc-500">
                  <KeyRound className="h-4 w-4" />
                </span>
                <input
                  id="password-input"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-2 bg-transparent focus:outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm"
                />
                <button
                  type="button"
                  title="Virtual Keyboard"
                  onClick={() => setActiveInput("password")}
                  className="absolute right-0 top-0 bottom-0 px-3.5 border-l border-slate-200 dark:border-zinc-700 bg-slate-100/80 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-400 rounded-r-sm transition-all flex items-center justify-center cursor-pointer"
                >
                  <Keyboard className="h-4 w-4" />
                </button>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-zinc-500 block">
                Practice Mode: You can type any password or leave it blank.
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-[#1C7497] hover:bg-[#155A74] text-white py-2.5 rounded-sm font-bold tracking-wide transition-all shadow-md active:scale-[0.99] cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="py-4 text-center border-t border-slate-200 dark:border-zinc-800 text-xs text-slate-500 dark:text-zinc-500 max-w-6xl mx-auto w-full">
        <p>© 2026 CBT Practice. All Rights Reserved. For practice purposes only.</p>
        <p className="mt-1 font-mono text-[10px] text-slate-400 dark:text-zinc-600">
          This portal does not copy or represent any trademarked/copyrighted platforms.
        </p>
      </footer>

      <VirtualKeyboard
        isOpen={activeInput !== null}
        onClose={() => setActiveInput(null)}
        value={activeInput === "name" ? candidateName : activeInput === "password" ? password : ""}
        onChange={(val) => {
          if (activeInput === "name") {
            setCandidateName(val);
            if (errorMsg) setErrorMsg("");
          } else if (activeInput === "password") {
            setPassword(val);
          }
        }}
        fieldName={activeInput === "name" ? "Candidate Name" : activeInput === "password" ? "Password" : ""}
      />
    </div>
  );
}
