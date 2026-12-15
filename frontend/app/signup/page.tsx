"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Lock, Mail } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
  });
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError("Confirm acceptance of Terms and Privacy Policy.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signup(form.name, form.email, form.password, form.company);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Unable to create operator account.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="border-b border-[var(--rule)] pb-5">
          <Link href="/" className="flex items-center gap-2.5 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--card-bg)] border border-[var(--rule)] p-1">
              <Image
                src="/logo.png"
                alt="NexusGuard"
                width={22}
                height={22}
                className="object-contain"
                priority
              />
            </div>
            <span className="font-display text-2xl tracking-tight">
              NexusGuard
            </span>
          </Link>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            ANALYST PROVISIONING
          </span>
          <h1 className="font-display text-3xl font-normal tracking-tight mt-1">
            Create Compliance Seat
          </h1>
          <p className="mt-1 text-xs text-[var(--foreground-muted)]">
            New accounts start with least-privilege Fraud Analyst RBAC permissions.
          </p>
        </div>

        <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-6">
          {error && (
            <div className="mb-4 rounded-lg border border-[var(--vermilion)] bg-[var(--background)] p-3 font-mono text-xs text-[var(--vermilion-text)]">
              ◆ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="name"
                  className="block font-mono text-xs text-[var(--foreground-muted)] uppercase tracking-[0.08em] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={set("name")}
                  placeholder="Nadia Chowdhury"
                  className="w-full rounded-lg bg-[var(--background)] border border-[var(--rule)] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="company"
                  className="block font-mono text-xs text-[var(--foreground-muted)] uppercase tracking-[0.08em] mb-1.5"
                >
                  Institution
                </label>
                <input
                  id="company"
                  type="text"
                  autoComplete="organization"
                  value={form.company}
                  onChange={set("company")}
                  placeholder="Financial Crime Unit"
                  className="w-full rounded-lg bg-[var(--background)] border border-[var(--rule)] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block font-mono text-xs text-[var(--foreground-muted)] uppercase tracking-[0.08em] mb-1.5"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[var(--foreground-muted)]" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={set("email")}
                  placeholder="analyst@bank.com.bd"
                  className="w-full rounded-lg bg-[var(--background)] border border-[var(--rule)] pl-9 pr-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block font-mono text-xs text-[var(--foreground-muted)] uppercase tracking-[0.08em] mb-1.5"
              >
                Passcode (Min 8 characters)
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[var(--foreground-muted)]" />
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={set("password")}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg bg-[var(--background)] border border-[var(--rule)] pl-9 pr-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                id="agreed"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-4 w-4 rounded-lg border border-[var(--rule)]"
              />
              <label htmlFor="agreed" className="text-xs text-[var(--foreground-muted)]">
                I accept the{" "}
                <Link href="/terms" className="text-[var(--brass-text)] underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-[var(--brass-text)] underline">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[var(--brass)] text-[var(--ink)] font-mono font-medium uppercase tracking-[0.06em] py-2.5 text-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Provisioning..." : "Create Analyst Seat"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[var(--rule)] flex items-center justify-between text-xs text-[var(--foreground-muted)]">
            <span>Already provisioned?</span>
            <Link href="/login" className="font-mono text-xs text-[var(--brass-text)] hover:underline">
              Sign in →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
