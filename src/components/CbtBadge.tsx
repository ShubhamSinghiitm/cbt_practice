"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type CbtStatus =
  | "NOT_VISITED"
  | "NOT_ANSWERED"
  | "ANSWERED"
  | "MARKED_FOR_REVIEW"
  | "ANSWERED_AND_MARKED_FOR_REVIEW";

interface CbtBadgeProps {
  status: CbtStatus;
  num: number | string;
  isActive?: boolean;
  isBookmarked?: boolean;
  onClick?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const CbtBadge: React.FC<CbtBadgeProps> = ({
  status,
  num,
  isActive = false,
  isBookmarked = false,
  onClick,
  className,
  size = "md",
}) => {
  // Dimension definitions
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  const dims = {
    sm: 32,
    md: 40,
    lg: 48,
  };

  const d = dims[size];

  // Colors
  const colors = {
    NOT_VISITED: {
      fill: "fill-gray-200 dark:fill-zinc-800",
      stroke: "stroke-gray-400 dark:stroke-zinc-600",
      text: "fill-gray-700 dark:fill-zinc-300 font-bold",
    },
    NOT_ANSWERED: {
      fill: "fill-orange-600 dark:fill-orange-700",
      stroke: "stroke-orange-700 dark:stroke-orange-800",
      text: "fill-white font-bold",
    },
    ANSWERED: {
      fill: "fill-green-600 dark:fill-green-700",
      stroke: "stroke-green-700 dark:stroke-green-800",
      text: "fill-white font-bold",
    },
    MARKED_FOR_REVIEW: {
      fill: "fill-indigo-600 dark:fill-indigo-700",
      stroke: "stroke-indigo-700 dark:stroke-indigo-800",
      text: "fill-white font-bold",
    },
    ANSWERED_AND_MARKED_FOR_REVIEW: {
      fill: "fill-indigo-600 dark:fill-indigo-700",
      stroke: "stroke-indigo-700 dark:stroke-indigo-800",
      text: "fill-white font-bold",
    },
  };

  const currentColors = colors[status] || colors.NOT_VISITED;

  // Render SVG based on status
  const renderShape = () => {
    switch (status) {
      case "NOT_VISITED":
        // Rounded rectangle
        return (
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="4"
            className={cn(currentColors.fill, currentColors.stroke)}
            strokeWidth="1.5"
          />
        );
      case "NOT_ANSWERED":
        // Pentagon pointing down (flat top, pointed bottom)
        return (
          <path
            d="M 2,2 L 38,2 L 38,24 L 20,38 L 2,24 Z"
            className={cn(currentColors.fill, currentColors.stroke)}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        );
      case "ANSWERED":
        // Pentagon pointing up (pointed top, flat bottom)
        return (
          <path
            d="M 20,2 L 38,16 L 38,38 L 2,38 L 2,16 Z"
            className={cn(currentColors.fill, currentColors.stroke)}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        );
      case "MARKED_FOR_REVIEW":
        // Circle
        return (
          <circle
            cx="20"
            cy="20"
            r="17"
            className={cn(currentColors.fill, currentColors.stroke)}
            strokeWidth="1.5"
          />
        );
      case "ANSWERED_AND_MARKED_FOR_REVIEW":
        // Circle + small green checkbox in the bottom right corner
        return (
          <>
            <circle
              cx="20"
              cy="20"
              r="17"
              className={cn(currentColors.fill, currentColors.stroke)}
              strokeWidth="1.5"
            />
            {/* Small green box in the bottom right */}
            <rect
              x="24"
              y="24"
              width="14"
              height="14"
              rx="2"
              className="fill-green-600 stroke-white"
              strokeWidth="1"
            />
            {/* White checkmark inside the small green box */}
            <path
              d="M 27,31 L 29,33 L 35,27"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        "relative flex items-center justify-center select-none outline-none transition-transform active:scale-95 duration-100",
        sizeClasses[size],
        onClick ? "cursor-pointer" : "cursor-default",
        isActive && "ring-4 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-950 scale-105 z-10 rounded-sm",
        className
      )}
      type="button"
      title={`${status.replace(/_/g, " ")} - Question ${num}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="w-full h-full drop-shadow-sm filter"
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderShape()}
        {/* Render text centered */}
        <text
          x="20"
          y="24"
          textAnchor="middle"
          className={cn("text-xs font-semibold select-none", currentColors.text)}
        >
          {num}
        </text>
      </svg>

      {/* Bookmarked Star Overlay */}
      {isBookmarked && (
        <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] text-white shadow-sm border border-white font-bold select-none animate-pulse">
          ★
        </span>
      )}
    </button>
  );
};
