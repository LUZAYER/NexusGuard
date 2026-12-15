"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import {
  InkThemeTransition,
  buildShredClipKeyframes,
  type InkTransitionTrigger,
  type ShredStyle,
} from "@/components/ui/InkThemeTransition";

export type ThemeMode = "dark" | "light";
export type ThemeId = ThemeMode;
export type ThemePalette = "crimson" | "sapphire" | "emerald" | "sovereign";

export interface ThemeContextType {
  theme: ThemeMode;
  palette: ThemePalette;
  shredStyle: ShredStyle;
  toggleTheme: (e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }) => void;
  setTheme: (
    theme: ThemeMode,
    e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
  ) => void;
  setPalette: (
    palette: ThemePalette,
    e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
  ) => void;
  setShredStyle: (style: ShredStyle) => void;
  replayShredTransition: (
    e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
  ) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const PALETTES: ThemePalette[] = ["crimson", "sapphire", "emerald", "sovereign"];
const SHREDS: ShredStyle[] = ["ink-shred", "paper-strips", "diagonal-tear"];

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [palette, setPaletteState] = useState<ThemePalette>("crimson");
  const [shredStyle, setShredStyleState] = useState<ShredStyle>("ink-shred");
  const [inkTrigger, setInkTrigger] = useState<InkTransitionTrigger | null>(null);

  const applyDOMState = useCallback((t: ThemeMode, p: ThemePalette) => {
    const root = document.documentElement;
    root.classList.remove("dark", "light", "theme-obsidian", "theme-alabaster");

    if (t === "light") {
      root.classList.add("light", "theme-alabaster");
      root.setAttribute("data-theme", "light");
    } else {
      root.classList.add("dark", "theme-obsidian");
      root.setAttribute("data-theme", "dark");
    }
    root.setAttribute("data-palette", p);
  }, []);

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("nexusguard_theme");
      const initialTheme: ThemeMode =
        storedTheme === "light" || storedTheme === "alabaster" ? "light" : "dark";
      const storedPalette = localStorage.getItem("nexusguard_palette") as ThemePalette | null;
      const initialPalette: ThemePalette =
        storedPalette && PALETTES.includes(storedPalette) ? storedPalette : "crimson";
      const storedShred = localStorage.getItem("nexusguard_shred") as ShredStyle | null;
      const initialShred: ShredStyle =
        storedShred && SHREDS.includes(storedShred) ? storedShred : "ink-shred";

      setThemeState(initialTheme);
      setPaletteState(initialPalette);
      setShredStyleState(initialShred);
      applyDOMState(initialTheme, initialPalette);
    } catch {
      applyDOMState("dark", "crimson");
    }
  }, [applyDOMState]);

  const commitState = useCallback(
    (newTheme: ThemeMode, newPalette: ThemePalette) => {
      setThemeState(newTheme);
      setPaletteState(newPalette);
      applyDOMState(newTheme, newPalette);
      try {
        localStorage.setItem("nexusguard_theme", newTheme);
        localStorage.setItem("nexusguard_palette", newPalette);
      } catch {
        // ignore
      }
    },
    [applyDOMState]
  );

  const runShredTransition = useCallback(
    (
      nextTheme: ThemeMode,
      nextPalette: ThemePalette,
      styleOverride?: ShredStyle,
      e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
    ) => {
      const activeShred = styleOverride || shredStyle;
      const w = typeof window !== "undefined" ? window.innerWidth : 1280;
      const h = typeof window !== "undefined" ? window.innerHeight : 800;

      const originX =
        e && typeof e.clientX === "number" && e.clientX > 0 ? e.clientX : w - 64;
      const originY =
        e && typeof e.clientY === "number" && e.clientY > 0 ? e.clientY : 36;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        commitState(nextTheme, nextPalette);
        return;
      }

      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (typeof docWithVT.startViewTransition === "function") {
        const DURATION = 740;
        try {
          const transition = docWithVT.startViewTransition(() => {
            flushSync(() => {
              commitState(nextTheme, nextPalette);
            });
          });

          // Synchronized organic FBM ink-splatter & ember rim canvas right along the tear front
          setInkTrigger({
            id: Date.now(),
            targetTheme: nextTheme,
            targetPalette: nextPalette,
            shredStyle: activeShred,
            originX,
            originY,
            mode: "overlay-rim",
            durationMs: DURATION,
          });

          transition.ready
            .then(() => {
              const keyframes = buildShredClipKeyframes(
                activeShred,
                Math.max(0, Math.min(1, originX / Math.max(1, w))),
                Math.max(0, Math.min(1, originY / Math.max(1, h)))
              );
              document.documentElement.animate(
                { clipPath: keyframes },
                {
                  duration: DURATION,
                  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                  pseudoElement: "::view-transition-new(root)",
                  fill: "forwards",
                }
              );
            })
            .catch(() => {
              commitState(nextTheme, nextPalette);
            });
          return;
        } catch {
          // fall through to WebGL sweep fallback
        }
      }

      // Fallback WebGL full-screen FBM ink sweep
      setPaletteState(nextPalette);
      applyDOMState(theme, nextPalette);
      setInkTrigger({
        id: Date.now(),
        targetTheme: nextTheme,
        targetPalette: nextPalette,
        shredStyle: activeShred,
        originX,
        originY,
        mode: "full-fallback",
      });
    },
    [shredStyle, commitState, applyDOMState, theme]
  );

  const setTheme = useCallback(
    (
      newTheme: ThemeMode,
      e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
    ) => {
      if (newTheme === theme) return;
      runShredTransition(newTheme, palette, shredStyle, e);
    },
    [theme, palette, shredStyle, runShredTransition]
  );

  const toggleTheme = useCallback(
    (e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }) => {
      runShredTransition(theme === "dark" ? "light" : "dark", palette, shredStyle, e);
    },
    [theme, palette, shredStyle, runShredTransition]
  );

  const setPalette = useCallback(
    (
      newPalette: ThemePalette,
      e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }
    ) => {
      if (newPalette === palette) return;
      runShredTransition(theme, newPalette, shredStyle, e);
    },
    [theme, palette, shredStyle, runShredTransition]
  );

  const setShredStyle = useCallback((style: ShredStyle) => {
    setShredStyleState(style);
    try {
      localStorage.setItem("nexusguard_shred", style);
    } catch {
      // ignore
    }
  }, []);

  const replayShredTransition = useCallback(
    (e?: React.MouseEvent | MouseEvent | { clientX: number; clientY: number }) => {
      runShredTransition(theme === "dark" ? "light" : "dark", palette, shredStyle, e);
    },
    [theme, palette, shredStyle, runShredTransition]
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        palette,
        shredStyle,
        toggleTheme,
        setTheme,
        setPalette,
        setShredStyle,
        replayShredTransition,
        isDark: theme === "dark",
      }}
    >
      {children}
      <InkThemeTransition
        trigger={inkTrigger}
        onCommitTheme={(t) => commitState(t, palette)}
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
