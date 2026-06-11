"use client";

import React, { useState } from "react";
import { X, Delete, ArrowUp, Keyboard } from "lucide-react";

interface VirtualKeyboardProps {
  isOpen: boolean;
  onClose: () => void;
  value: string;
  onChange: (val: string) => void;
  fieldName: string; // "Candidate Name" or "Password"
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  isOpen,
  onClose,
  value,
  onChange,
  fieldName,
}) => {
  const [isShifted, setIsShifted] = useState(false);
  const [isCapsLock, setIsCapsLock] = useState(false);

  if (!isOpen) return null;

  const normalKeys = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
    ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
  ];

  const shiftKeys = [
    ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "_", "+"],
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "{", "}"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", ":", '"'],
    ["Z", "X", "C", "V", "B", "N", "M", "<", ">", "?"],
  ];

  const handleKeyPress = (char: string) => {
    let finalChar = char;
    
    // Determine letter casing
    const isLetter = /^[a-zA-Z]$/.test(char);
    if (isLetter) {
      const shouldBeUpper = isShifted !== isCapsLock; // XOR logic: one is active, not both
      finalChar = shouldBeUpper ? char.toUpperCase() : char.toLowerCase();
    }

    onChange(value + finalChar);
    
    // Reset shift after press if it was active
    if (isShifted) {
      setIsShifted(false);
    }
  };

  const handleBackspace = () => {
    if (value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const handleClear = () => {
    onChange("");
  };

  const handleSpace = () => {
    onChange(value + " ");
  };

  const activeKeys = isShifted ? shiftKeys : normalKeys;

  return (
    <div className="fixed inset-0 bg-black/45 z-55 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-sm shadow-2xl w-full max-w-2xl overflow-hidden select-none animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#8C7A5B] dark:bg-zinc-850 px-4 py-3 flex items-center justify-between text-white font-bold text-sm border-b border-[#736243] dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-amber-300" />
            <span>Onscreen Keyboard - Entering {fieldName}</span>
          </div>
          <button onClick={onClose} className="hover:text-amber-300 transition-colors p-1" title="Close Keyboard">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Display / Input Value Preview */}
        <div className="bg-slate-100 dark:bg-zinc-950 p-3.5 border-b border-slate-200 dark:border-zinc-800 flex justify-between items-center">
          <div className="flex-1 mr-4">
            <div className="text-[10px] text-slate-500 dark:text-zinc-500 font-semibold uppercase tracking-wider">
              Current Input Preview
            </div>
            <div className="text-lg font-mono font-bold text-slate-800 dark:text-zinc-100 truncate mt-0.5">
              {fieldName.toLowerCase().includes("password") 
                ? "•".repeat(value.length) || <span className="text-slate-400 dark:text-zinc-600 italic font-sans text-sm font-normal">Empty</span>
                : value || <span className="text-slate-400 dark:text-zinc-600 italic font-sans text-sm font-normal">Empty</span>
              }
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleClear}
              className="px-3 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 dark:bg-red-950/20 dark:hover:bg-red-950/40 dark:border-red-900/50 dark:text-red-400 text-xs font-semibold rounded-sm transition-all"
            >
              Clear All
            </button>
            <button
              onClick={handleBackspace}
              className="p-1 bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 rounded-sm border border-slate-300 dark:border-zinc-700"
              title="Backspace"
            >
              <Delete className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Keyboard Layout */}
        <div className="p-4 space-y-2.5 bg-slate-50/50 dark:bg-zinc-900/30">
          {activeKeys.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-1.5">
              {/* Caps Lock before Q row */}
              {rowIndex === 2 && (
                <button
                  onClick={() => setIsCapsLock(!isCapsLock)}
                  className={`w-16 md:w-20 text-[10px] md:text-xs font-bold rounded-sm border transition-all ${
                    isCapsLock
                      ? "bg-amber-500 border-amber-600 text-white shadow-inner"
                      : "bg-white hover:bg-slate-100 border-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700 text-slate-600 dark:text-zinc-300"
                  }`}
                >
                  Caps Lock
                </button>
              )}

              {/* Shift before Z row */}
              {rowIndex === 3 && (
                <button
                  onClick={() => setIsShifted(!isShifted)}
                  className={`w-12 md:w-14 text-[10px] md:text-xs font-bold rounded-sm border flex items-center justify-center gap-1 transition-all ${
                    isShifted
                      ? "bg-amber-500 border-amber-600 text-white shadow-inner"
                      : "bg-white hover:bg-slate-100 border-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700 text-slate-600 dark:text-zinc-300"
                  }`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Shift</span>
                </button>
              )}

              {row.map((char) => {
                // Determine display character
                let displayChar = char;
                if (/^[a-zA-Z]$/.test(char)) {
                  const upper = isShifted !== isCapsLock;
                  displayChar = upper ? char.toUpperCase() : char.toLowerCase();
                }

                return (
                  <button
                    key={char}
                    onClick={() => handleKeyPress(char)}
                    className="w-8 h-9 sm:w-10 sm:h-10 md:w-12 md:h-11 bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:active:bg-zinc-750 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 rounded-sm font-semibold text-xs md:text-sm shadow-xs transition-all active:scale-95 flex items-center justify-center"
                  >
                    {displayChar}
                  </button>
                );
              })}

              {/* Backspace inside the first row (instead of normal) */}
              {rowIndex === 0 && (
                <button
                  onClick={handleBackspace}
                  className="w-12 sm:w-14 bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-slate-300 dark:border-zinc-700 rounded-sm text-slate-700 dark:text-zinc-300 flex items-center justify-center"
                  title="Backspace"
                >
                  <Delete className="h-4 w-4" />
                </button>
              )}

              {/* Shift after Z row */}
              {rowIndex === 3 && (
                <button
                  onClick={() => setIsShifted(!isShifted)}
                  className={`w-12 md:w-14 text-[10px] md:text-xs font-bold rounded-sm border flex items-center justify-center gap-1 transition-all ${
                    isShifted
                      ? "bg-amber-500 border-amber-600 text-white shadow-inner"
                      : "bg-white hover:bg-slate-100 border-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700 text-slate-600 dark:text-zinc-300"
                  }`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Shift</span>
                </button>
              )}
            </div>
          ))}

          {/* Space and Action keys row */}
          <div className="flex justify-center gap-2 pt-1">
            <button
              onClick={handleSpace}
              className="flex-1 max-w-md h-10 bg-white hover:bg-slate-100 border border-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700 rounded-sm text-slate-600 dark:text-zinc-300 text-xs md:text-sm font-semibold shadow-xs flex items-center justify-center"
            >
              Space
            </button>
            <button
              onClick={onClose}
              className="px-6 h-10 bg-[#1b7596] hover:bg-[#155a74] text-white rounded-sm font-bold text-xs md:text-sm shadow-md transition-all flex items-center justify-center"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
