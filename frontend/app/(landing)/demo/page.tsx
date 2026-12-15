"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function DemoRequestContent() {
  const params = useSearchParams();
  const tierParam = params.get("tier") || "enterprise";

  const [tier, setTier] = useState(tierParam);
  const [institution, setInstitution] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [monthlyVolume, setMonthlyVolume] = useState("500k - 5M");
  const [notes, setNotes] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refId = `REQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setSubmittedRef(refId);
  };

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] py-16 lg:py-24">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
              INSTITUTIONAL WALKTHROUGH
            </span>
            <h1 className="font-display text-4xl font-normal tracking-[-0.025em] leading-[1.06]">
              Book an evaluation sandbox briefing.
            </h1>

            <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
                INCLUDED IN SANDBOX SESSION
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="border border-[var(--rule)] bg-[var(--background)] p-2">
                  <div className="text-[var(--foreground)] font-medium">14.8ms</div>
                  <div className="text-[var(--foreground-muted)]">LightGBM</div>
                </div>
                <div className="border border-[var(--rule)] bg-[var(--background)] p-2">
                  <div className="text-[var(--vermilion-text)] font-medium">4-Hop</div>
                  <div className="text-[var(--foreground-muted)]">Mule Graph</div>
                </div>
                <div className="border border-[var(--rule)] bg-[var(--background)] p-2">
                  <div className="text-[var(--verdigris-text)] font-medium">Ollama</div>
                  <div className="text-[var(--foreground-muted)]">Local LLM</div>
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--rule)] pt-5 space-y-3 font-mono text-xs">
              <div className="flex justify-between py-1.5 border-b border-[var(--rule)]">
                <span className="text-[var(--foreground-muted)]">PRIMARY RAIL FOCUS</span>
                <span>MFS · NPSB · BEFTN</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--rule)]">
                <span className="text-[var(--foreground-muted)]">SANDBOX RECORD</span>
                <Link href="/investigations?txn=TXN-982173" className="text-[var(--brass-text)] underline">
                  TXN-982173
                </Link>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--rule)]">
                <span className="text-[var(--foreground-muted)]">BENCHMARK DATA</span>
                <Link href="/evals" className="text-[var(--brass-text)] underline">
                  Synthetic benchmark (/evals)
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-6 sm:p-8">
            {submittedRef ? (
              <div className="space-y-4">
                <div className="font-mono text-xs text-[var(--verdigris-text)]">
                  ✓ BRIEFING REQUEST LOGGED · {submittedRef}
                </div>
                <h2 className="font-display text-2xl font-normal">
                  Request recorded for {institution || "your institution"}.
                </h2>
                <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">
                  Selected schedule: <span className="font-mono text-[var(--foreground)] uppercase">{tier}</span> ({monthlyVolume} monthly volume). While our engineering pod prepares a tailored deployment manifest, you can examine the live sandbox immediately.
                </p>
                <div className="pt-4 flex flex-wrap gap-4">
                  <Link
                    href="/investigations?txn=TXN-982173"
                    className="px-5 py-2.5 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-wider rounded-lg"
                  >
                    Open the demo case
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-4 py-2.5 border border-[var(--rule)] font-mono text-xs text-[var(--foreground)] rounded-lg cursor-pointer"
                  >
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="demo-tier"
                      className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] mb-1.5"
                    >
                      Deployment Schedule
                    </label>
                    <select
                      id="demo-tier"
                      value={tier}
                      onChange={(e) => setTier(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[var(--rule)] bg-[var(--background)] rounded-lg"
                    >
                      <option value="pilot">FinTech Pilot ($499/mo)</option>
                      <option value="enterprise">Enterprise Core ($4,500/mo)</option>
                      <option value="sovereign">Sovereign Bank (On-Premise)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="demo-volume"
                      className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] mb-1.5"
                    >
                      Monthly Transaction Volume
                    </label>
                    <select
                      id="demo-volume"
                      value={monthlyVolume}
                      onChange={(e) => setMonthlyVolume(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[var(--rule)] bg-[var(--background)] rounded-lg"
                    >
                      <option value="Up to 50k">Up to 50,000 / mo</option>
                      <option value="50k - 500k">50,000 – 500,000 / mo</option>
                      <option value="500k - 5M">500,000 – 5M / mo</option>
                      <option value="5M+">5M+ / Unlimited</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="demo-officer"
                      className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] mb-1.5"
                    >
                      Compliance / Engineering Lead
                    </label>
                    <input
                      id="demo-officer"
                      type="text"
                      required
                      value={officerName}
                      onChange={(e) => setOfficerName(e.target.value)}
                      placeholder="Farhana Rahman"
                      className="w-full px-3 py-2 text-xs border border-[var(--rule)] bg-[var(--background)] rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="demo-inst"
                      className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] mb-1.5"
                    >
                      Bank or MFS Institution
                    </label>
                    <input
                      id="demo-inst"
                      type="text"
                      required
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="Dhaka Commercial Bank PLC"
                      className="w-full px-3 py-2 text-xs border border-[var(--rule)] bg-[var(--background)] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-email"
                    className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] mb-1.5"
                  >
                    Institutional Email
                  </label>
                  <input
                    id="demo-email"
                    type="email"
                    required
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="compliance@bank.com.bd"
                    className="w-full px-3 py-2 text-xs border border-[var(--rule)] bg-[var(--background)] rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-notes"
                    className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)] mb-1.5"
                  >
                    Integration Rails &amp; BFIU Requirements
                  </label>
                  <textarea
                    id="demo-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="NPSB settlement monitoring, WalletGuard ATO webhooks, air-gapped deployment..."
                    className="w-full px-3 py-2 text-xs border border-[var(--rule)] bg-[var(--background)] rounded-lg"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs text-[var(--foreground-muted)]">
                    No customer PII required for evaluation.
                  </span>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-[0.06em] rounded-lg hover:opacity-90 cursor-pointer"
                  >
                    Submit Walkthrough Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DemoRequestPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[var(--background)]" />}>
      <DemoRequestContent />
    </Suspense>
  );
}
