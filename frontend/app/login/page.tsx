"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, OperatorPreset } from "@/context/AuthContext";
import { ArrowRight, Lock, Mail } from "lucide-react";

import { ThemeToggle } from "@/components/ui/ThemeToggle";

const OPERATORS = [
  { id: "reyazul", name: "Reyazul Islam", role: "Administrator & MLRO", initials: "RI" },
  { id: "sadia", name: "Sadia Jannat", role: "Senior Fraud Analyst", initials: "SJ" },
  { id: "rafi", name: "Rafi Mahmud", role: "Risk Operations", initials: "RM" },
  { id: "badol", name: "Mohammad Badol", role: "ML & Graph Lead", initials: "MB" },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const { login, quickLogin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push(nextPath.startsWith("/") ? nextPath : "/dashboard");
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Verify credentials.");
      setLoading(false);
    }
  };

  const handleQuickLogin = async (key: OperatorPreset) => {
    setError(null);
    setLoading(true);
    try {
      await quickLogin(key);
      router.push(nextPath.startsWith("/") ? nextPath : "/dashboard");
    } catch (err: any) {
      setError(err?.message || "Quick sign-in failed.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col items-center justify-center px-4 py-12 relative">
      <div className="absolute top-6 right-6 sm:right-10">
        <ThemeToggle variant="icon" />
      </div>
      <div className="w-full max-w-md space-y-7">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Image src="/logo.png" alt="NexusGuard" width={28} height={28} className="object-contain" priority />
            <span className="font-display text-lg font-medium tracking-tight">NexusGuard</span>
          </Link>
          <h1 className="font-serif-editorial text-4xl sm:text-[46px] leading-[1.02] font-normal tracking-tight">
            Operator <em className="italic text-[var(--accent-primary)] font-normal">clearance</em>.
          </h1>
        </div>

        {/* 1-Click Demo Operator Presets */}
        <div className="obsidian-card p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--foreground)]">Instant Demo Access</span>
            <span className="font-mono text-xs text-[var(--accent-primary)]">RBAC Active</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {OPERATORS.map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => handleQuickLogin(op.id as OperatorPreset)}
                disabled={loading}
                className="flex items-center gap-2.5 p-2.5 rounded-lg border border-[var(--rule)] bg-[var(--background)] hover:border-[var(--card-border-hover)] text-left transition-colors cursor-pointer disabled:opacity-50"
              >
                <div className="h-8 w-8 rounded-full bg-[var(--accent-subtle)] border border-[var(--rule)] flex items-center justify-center text-xs font-semibold text-[var(--accent-primary)] shrink-0">
                  {op.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--foreground)] truncate">{op.name}</p>
                  <p className="text-xs text-[var(--foreground-muted)] truncate">{op.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Credentials Form */}
        <div className="obsidian-card p-6">
          {error && (
            <div className="mb-4 rounded-lg border border-[var(--vermilion)]/40 bg-[var(--vermilion)]/10 p-3 text-xs text-[var(--vermilion-text)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[var(--foreground-muted)] mb-1.5">
                Operator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[var(--foreground-muted)]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reyazul.islam@sentinelflow.demo"
                  className="w-full rounded-lg border border-[var(--rule)] bg-[var(--background)] text-[var(--foreground)] pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-medium text-[var(--foreground-muted)]">
                  Passcode
                </label>
                <span className="font-mono text-xs text-[var(--foreground-muted)]">
                  SentinelDemo#2026
                </span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[var(--foreground-muted)]" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-[var(--rule)] bg-[var(--background)] text-[var(--foreground)] pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[var(--foreground)] text-[var(--background)] font-medium py-2.5 text-sm hover:opacity-88 disabled:opacity-50 cursor-pointer transition-opacity inline-flex items-center justify-center gap-2"
            >
              <span>{loading ? "Authorizing..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[var(--rule)] flex items-center justify-between text-xs text-[var(--foreground-muted)]">
            <span>New analyst seat?</span>
            <Link href="/signup" className="font-medium text-[var(--accent-primary)] hover:underline">
              Create account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)]" />}>
      <LoginContent />
    </Suspense>
  );
}
