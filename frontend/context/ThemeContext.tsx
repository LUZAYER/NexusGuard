"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  InkThemeTransition,
  type InkTransitionTrigger,
} from "@/components/ui/InkThemeTransition";

export type ThemeMode = "dark" | "light";
export type ThemeId = ThemeMode;

export interface ThemeContextType {
  theme: ThemeMode;
  toggleTheme: (e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }) => void;
  setTheme: (theme: ThemeMode, e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [inkTrigger, setInkTrigger] = useState<InkTransitionTrigger | null>(null);

  const applyThemeToDOM = useCallback((t: ThemeMode) => {
    const root = document.documentElement;
    root.classList.remove("dark", "light", "theme-obsidian", "theme-alabaster");

    if (t === "light") {
      root.classList.add("light", "theme-alabaster");
      root.setAttribute("data-theme", "light");
    } else {
      root.classList.add("dark", "theme-obsidian");
      root.setAttribute("data-theme", "dark");
    }
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("nexusguard_theme");
      const initialTheme: ThemeMode =
        stored === "light" || stored === "alabaster" ? "light" : "dark";
      setThemeState(initialTheme);
      applyThemeToDOM(initialTheme);
    } catch {
      applyThemeToDOM("dark");
    }
  }, [applyThemeToDOM]);

  const commitTheme = useCallback(
    (newTheme: ThemeMode) => {
      setThemeState(newTheme);
      applyThemeToDOM(newTheme);
      try {
        localStorage.setItem("nexusguard_theme", newTheme);
      } catch {
        // ignore
      }
    },
    [applyThemeToDOM]
  );

  const applyWithInkTransition = useCallback(
    (
      newTheme: ThemeMode,
      e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
    ) => {
      if (newTheme === theme) return;

      const originX =
        e && typeof e.clientX === "number" && e.clientX > 0
          ? e.clientX
          : typeof window !== "undefined"
            ? window.innerWidth - 64
            : 800;
      const originY =
        e && typeof e.clientY === "number" && e.clientY > 0
          ? e.clientY
          : 36;

      setInkTrigger({
        id: Date.now(),
        targetTheme: newTheme,
        originX,
        originY,
      });
    },
    [theme]
  );

  const setTheme = useCallback(
    (
      newTheme: ThemeMode,
      e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
    ) => {
      applyWithInkTransition(newTheme, e);
    },
    [applyWithInkTransition]
  );

  const toggleTheme = useCallback(
    (e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }) => {
      applyWithInkTransition(theme === "dark" ? "light" : "dark", e);
    },
    [theme, applyWithInkTransition]
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        isDark: theme === "dark",
      }}
    >
      {children}
      <InkThemeTransition
        trigger={inkTrigger}
        onCommitTheme={commitTheme}
        onComplete={() => setInkTrigger(null)}
      />
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
};
