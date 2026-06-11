"use client";

import React, { useState } from "react";
import { X, Delete, Percent } from "lucide-react";

interface CalculatorProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Calculator: React.FC<CalculatorProps> = ({ isOpen, onClose }) => {
  const [display, setDisplay] = useState("0");
  const [equation, setEquation] = useState("");

  if (!isOpen) return null;

  const handleNum = (num: string) => {
    if (display === "0") {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + " " + op + " ");
    setDisplay("0");
  };

  const handleClear = () => {
    setDisplay("0");
    setEquation("");
  };

  const handleBackspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay("0");
    }
  };

  const handleEvaluate = () => {
    try {
      const fullEq = equation + display;
      // Sanitize evaluation string (only allow numbers and basic math ops)
      const sanitized = fullEq.replace(/[^0-9+\-*/().\s]/g, "");
      // eslint-disable-next-line no-eval
      const result = eval(sanitized);
      setDisplay(String(Number(result.toFixed(6))));
      setEquation("");
    } catch (err) {
      setDisplay("Error");
    }
  };

  const handleSpec = (spec: string) => {
    const val = parseFloat(display);
    if (isNaN(val)) return;
    if (spec === "sqrt") {
      setDisplay(String(Math.sqrt(val)));
    } else if (spec === "square") {
      setDisplay(String(val * val));
    } else if (spec === "sin") {
      setDisplay(String(Math.sin(val)));
    } else if (spec === "cos") {
      setDisplay(String(Math.cos(val)));
    } else if (spec === "log") {
      setDisplay(String(Math.log10(val)));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] dark:bg-zinc-900 border border-[#C8B185] dark:border-zinc-800 rounded-sm shadow-2xl w-full max-w-sm overflow-hidden select-none animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#8C7A5B] dark:bg-zinc-850 px-4 py-2 flex items-center justify-between text-white font-bold text-sm">
          <span>Virtual Calculator</span>
          <button onClick={onClose} className="hover:text-amber-300 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Display screen */}
        <div className="bg-slate-100 dark:bg-zinc-950 p-4 border-b border-[#D5C29D] dark:border-zinc-800 text-right">
          <div className="text-xs text-slate-500 dark:text-zinc-500 min-h-[16px] truncate font-mono">
            {equation}
          </div>
          <div className="text-2xl font-bold text-slate-800 dark:text-zinc-100 truncate font-mono mt-1">
            {display}
          </div>
        </div>

        {/* Keys layout */}
        <div className="p-4 grid grid-cols-5 gap-2 text-xs md:text-sm font-semibold text-slate-700 dark:text-zinc-300">
          {/* Scientific buttons row */}
          <button onClick={() => handleSpec("sqrt")} className="p-2 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 rounded-sm">√</button>
          <button onClick={() => handleSpec("square")} className="p-2 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 rounded-sm">x²</button>
          <button onClick={() => handleSpec("sin")} className="p-2 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 rounded-sm">sin</button>
          <button onClick={() => handleSpec("cos")} className="p-2 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 rounded-sm">cos</button>
          <button onClick={() => handleSpec("log")} className="p-2 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 rounded-sm">log</button>

          {/* Numbers & Standard Ops */}
          <button onClick={handleClear} className="col-span-2 p-2 bg-red-100 hover:bg-red-200 dark:bg-red-950/40 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-sm">Clear</button>
          <button onClick={handleBackspace} className="p-2 bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-600 dark:text-amber-400 rounded-sm flex items-center justify-center"><Delete className="h-4 w-4" /></button>
          <button onClick={() => handleOperator("%")} className="p-2 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 rounded-sm flex items-center justify-center"><Percent className="h-4 w-4" /></button>
          <button onClick={() => handleOperator("/")} className="p-2 bg-[#FAF7F2] border border-slate-200 dark:border-zinc-800 dark:bg-zinc-850 hover:bg-slate-300 dark:hover:bg-zinc-750 rounded-sm font-bold text-amber-600 dark:text-amber-400">/</button>

          <button onClick={() => handleNum("7")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">7</button>
          <button onClick={() => handleNum("8")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">8</button>
          <button onClick={() => handleNum("9")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">9</button>
          <button onClick={() => handleOperator("*")} className="p-2 bg-[#FAF7F2] border border-slate-200 dark:border-zinc-800 dark:bg-zinc-850 hover:bg-slate-300 dark:hover:bg-zinc-750 rounded-sm font-bold text-amber-600 dark:text-amber-400">*</button>
          <button onClick={() => handleOperator("-")} className="p-2 bg-[#FAF7F2] border border-slate-200 dark:border-zinc-800 dark:bg-zinc-850 hover:bg-slate-300 dark:hover:bg-zinc-750 rounded-sm font-bold text-amber-600 dark:text-amber-400">-</button>

          <button onClick={() => handleNum("4")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">4</button>
          <button onClick={() => handleNum("5")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">5</button>
          <button onClick={() => handleNum("6")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">6</button>
          <button onClick={() => handleOperator("+")} className="p-2 bg-[#FAF7F2] border border-slate-200 dark:border-zinc-800 dark:bg-zinc-850 hover:bg-slate-300 dark:hover:bg-zinc-750 rounded-sm font-bold text-amber-600 dark:text-amber-400">+</button>
          <button onClick={handleEvaluate} className="row-span-2 p-2 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 rounded-sm font-bold flex items-center justify-center">=</button>

          <button onClick={() => handleNum("1")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">1</button>
          <button onClick={() => handleNum("2")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">2</button>
          <button onClick={() => handleNum("3")} className="p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750">3</button>
          <button onClick={() => handleNum(".")} className="p-2.5 bg-[#FAF7F2] dark:bg-zinc-850 hover:bg-slate-200 dark:hover:bg-zinc-750 rounded-sm border border-slate-200 dark:border-zinc-750 font-bold">.</button>

          <button onClick={() => handleNum("0")} className="col-span-4 p-2.5 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-sm border border-slate-200 dark:border-zinc-750 text-center">0</button>
        </div>
      </div>
    </div>
  );
};
