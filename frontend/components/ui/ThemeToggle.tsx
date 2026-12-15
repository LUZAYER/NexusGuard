"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface ThemeToggleProps {
  variant?: "pill" | "icon" | "full";
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = "pill",
  className = "",
}) => {
  const { toggleTheme, isDark } = useTheme();

  const handleToggleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    toggleTheme(e);
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleToggleClick}
        data-theme-toggle="true"
        title={isDark ? "Switch to Warm Paper Light Mode" : "Switch to Void Ink Dark Mode"}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`h-9 w-9 inline-flex items-center justify-center rounded-full border border-[var(--rule)] bg-transparent text-[var(--foreground)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer ${className}`}
      >
        {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>
    );
  }

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={handleToggleClick}
        data-theme-toggle="true"
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer ${className}`}
      >
        <div className="flex items-center gap-2">
          {isDark ? (
            <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          )}
          <span className="text-xs font-medium">
            {isDark ? "Void Ink" : "Warm Paper"}
          </span>
        </div>
        <span className="font-mono text-xs text-[var(--foreground-muted)] uppercase">
          {isDark ? "Dark" : "Light"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggleClick}
      data-theme-toggle="true"
      title={isDark ? "Switch to Warm Paper Light Mode" : "Switch to Void Ink Dark Mode"}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--rule)] bg-transparent text-[var(--foreground)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer ${className}`}
    >
      {isDark ? (
        <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
      ) : (
        <Sun className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
      )}
      <span className="text-xs font-medium">
        {isDark ? "Dark" : "Light"}
      </span>
    </button>
  );
};
