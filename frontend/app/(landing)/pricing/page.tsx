"use client";

import { useState } from "react";
import Link from "next/link";
import PricingCards from "@/components/landing/PricingCards";
import { ChevronDown, ChevronUp } from "lucide-react";

const FAQS = [
  {
    q: "What counts as an evaluated transaction?",
    a: "One financial event scored through the REST API or streaming worker — including P2P transfers, merchant payments, agent cash-outs, or login risk checks.",
  },
  {
    q: "Do we need external LLM API keys for case dossiers?",
    a: "No. Enterprise and Sovereign tiers run local inference via Ollama or vLLM inside your network perimeter so customer records never cross external APIs.",
  },
  {
    q: "Where do the 21.5M transaction figures come from?",
    a: "Every benchmark metric is generated against our deterministic synthetic MFS dataset calibrated for Bangladesh rails. Full holdout methodology is documented at /evals.",
  },
  {
    q: "How is Maker-Checker enforced?",
    a: "Models only score and rank risk. Account holds and BFIU STR exports require an authorized officer countersignature, recorded into a chained SHA-256 audit log.",
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-20 lg:py-28">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[var(--rule)] pb-10">
          <div className="lg:col-span-8 space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
              LICENSING &amp; SOVEREIGN DEPLOYMENT
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.05]">
              Sandbox to Air-Gapped Sovereign Core
            </h1>
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs uppercase tracking-[0.06em]">
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5">p95 &lt; 15ms SLA</span>
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5">Zero Cloud PII Egress</span>
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5">BFIU goAML Export</span>
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="inline-flex border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-4 py-2 font-mono text-xs uppercase tracking-wider cursor-pointer ${
                  !annual
                    ? "bg-[var(--brass)] text-[var(--ink)] font-medium"
                    : "text-[var(--foreground-muted)]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-4 py-2 font-mono text-xs uppercase tracking-wider border-l border-[var(--rule)] cursor-pointer ${
                  annual
                    ? "bg-[var(--brass)] text-[var(--ink)] font-medium"
                    : "text-[var(--foreground-muted)]"
                }`}
              >
                Annual (-16%)
              </button>
            </div>
          </div>
        </div>

        <PricingCards annual={annual} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-[var(--rule)]">
          <div className="lg:col-span-4 space-y-2">
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
              PROCUREMENT NOTES
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-normal">
              Questions compliance &amp; infosec teams ask first.
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {FAQS.map((item, idx) => (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {item.q}
                  </span>
                  {openFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-[var(--brass-text)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--foreground-muted)] shrink-0" />
                  )}
                </button>
                {openFaq === idx && (
                  <p className="pb-4 text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed max-w-[66ch]">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-normal">
              Ready for technical evaluation?
            </h3>
            <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1">
              Review our synthetic holdout benchmarks or request a live session.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/evals"
              className="px-4 py-2.5 border border-[var(--rule)] font-mono text-xs uppercase tracking-wider rounded-lg hover:border-[var(--brass)]"
            >
              Read the evaluation
            </Link>
            <Link
              href="/demo"
              className="px-5 py-2.5 bg-[var(--brass)] text-[var(--ink)] font-mono text-xs font-medium uppercase tracking-wider rounded-lg"
            >
              Request Institutional Demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
