"use client";

import React from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeCustomizerDock } from "@/components/ui/ThemeCustomizerDock";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          {children}
          <ThemeCustomizerDock />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
