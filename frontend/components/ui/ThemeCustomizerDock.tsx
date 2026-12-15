"use client";

import React, { useState } from "react";
import { Moon, Palette, Scissors, Sparkles, Sun, X } from "lucide-react";
import { useTheme, type ThemePalette } from "@/context/ThemeContext";
import type { ShredStyle } from "@/components/ui/InkThemeTransition";

const PALETTE_OPTIONS: Array<{
  id: ThemePalette;
  label: string;
  swatch: string;
  secondary: string;
}> = [
  { id: "crimson", label: "Crimson", swatch: "#E0583C", secondary: "#E59A46" },
  { id: "sapphire", label: "Sapphire", swatch: "#38BDF8", secondary: "#818CF8" },
  { id: "emerald", label: "Emerald", swatch: "#34D399", secondary: "#2DD4BF" },
  { id: "sovereign", label: "Sovereign", swatch: "#F59E0B", secondary: "#FB7185" },
];

const SHRED_OPTIONS: Array<{ id: ShredStyle; label: string }> = [
  { id: "ink-shred", label: "Ink Shred" },
  { id: "paper-strips", label: "Strips" },
  { id: "diagonal-tear", label: "Diagonal" },
];

export const ThemeCustomizerDock: React.FC = () => {
  const {
    theme,
    palette,
    shredStyle,
    setTheme,
    setPalette,
    setShredStyle,
    replayShredTransition,
    isDark,
  } = useTheme();

  const [open, setOpen] = useState(false);
  const currentPalette =
    PALETTE_OPTIONS.find((p) => p.id === palette) || PALETTE_OPTIONS[0];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 print:hidden">
      {open && (
        <div
          role="dialog"
          aria-label="Theme and shred transition controls"
          className="w-[304px] rounded-2xl border border-[var(--card-border-hover)] bg-[var(--card-bg)]/95 backdrop-blur-md p-4 space-y-4"
          style={{ boxShadow: "var(--card-shadow-hover)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2.5">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${currentPalette.swatch}, ${currentPalette.secondary})`,
                }}
              />
              <span className="text-sm font-medium text-[var(--foreground)]">
                Theme &amp; Shred
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close theme customizer"
              className="p-1 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-[var(--foreground-muted)]">
              Surface Mode
            </div>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--background)] p-1 border border-[var(--rule)]">
              <button
                type="button"
                onClick={(e) => setTheme("dark", e)}
                data-theme-option="dark"
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isDark
                    ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--card-border-hover)] shadow-sm"
                    : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                }`}
              >
                <Moon className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Void Ink</span>
              </button>
              <button
                type="button"
                onClick={(e) => setTheme("light", e)}
                data-theme-option="light"
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  !isDark
                    ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--card-border-hover)] shadow-sm"
                    : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                }`}
              >
                <Sun className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Warm Paper</span>
              </button>
            </div>
          </div>

          {/* Color Palette Swatches */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-[var(--foreground-muted)]">
              <span>Accent Highlight</span>
              <span className="text-[var(--foreground)]">{currentPalette.label}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PALETTE_OPTIONS.map((opt) => {
                const active = opt.id === palette;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={(e) => setPalette(opt.id, e)}
                    data-palette-option={opt.id}
                    title={`${opt.label} accent palette`}
                    className={`group flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-subtle)] shadow-sm"
                        : "border-[var(--rule)] bg-[var(--background)] hover:border-[var(--card-border-hover)]"
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full shadow-inner ring-1 ring-white/15"
                      style={{
                        background: `linear-gradient(135deg, ${opt.swatch} 0%, ${opt.secondary} 100%)`,
                      }}
                    />
                    <span className="text-[11px] font-medium text-[var(--foreground)]">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shredding Effect Mode */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-[var(--foreground-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.6} />
                <span>Shred Transition</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {SHRED_OPTIONS.map((opt) => {
                const active = opt.id === shredStyle;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShredStyle(opt.id)}
                    data-shred-option={opt.id}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--foreground)]"
                        : "border-[var(--rule)] bg-[var(--background)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Shred Switch Trigger */}
          <button
            type="button"
            onClick={(e) => replayShredTransition(e)}
            className="w-full py-2.5 px-4 rounded-xl btn-accent-primary text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.7} />
            <span>Shred to {theme === "dark" ? "Warm Paper" : "Void Ink"}</span>
          </button>
        </div>
      )}

      {/* Floating Pill Toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        data-theme-dock-trigger="true"
        aria-expanded={open}
        aria-label="Open theme and shred transition controls"
        className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-[var(--card-border-hover)] bg-[var(--card-bg)]/95 backdrop-blur-md text-sm font-medium text-[var(--foreground)] hover:-translate-y-0.5 transition-[transform,border-color,box-shadow] cursor-pointer"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <span
          className="h-3 w-3 rounded-full ring-2 ring-white/15"
          style={{
            background: `linear-gradient(135deg, ${currentPalette.swatch}, ${currentPalette.secondary})`,
          }}
        />
        <Palette className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
        <span>Theme</span>
        <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-[var(--background-tertiary)] text-[var(--foreground-muted)]">
          {isDark ? "Ink" : "Paper"}
        </span>
      </button>
    </div>
  );
};
