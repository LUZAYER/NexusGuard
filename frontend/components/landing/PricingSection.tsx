"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PricingCards from "@/components/landing/PricingCards";

export default function PricingSection() {
  const [annual, setAnnual] = useState(false);

  return (
    <section className="py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--background)]">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono text-xs text-[var(--accent-primary)]">
              Deployment tiers
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight">
              Sandbox to Sovereign Core
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              className="inline-flex items-center rounded-full border border-[var(--rule)] bg-[var(--card-bg)] p-1"
              role="group"
              aria-label="Billing cadence"
            >
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  !annual
                    ? "bg-[var(--foreground)] text-[var(--background)]"
                    : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  annual
                    ? "bg-[var(--foreground)] text-[var(--background)]"
                    : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                }`}
              >
                Annual (Save ~15%)
              </button>
            </div>

            <Link
              href="/pricing"
              className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] underline underline-offset-4 decoration-[var(--rule)] inline-flex items-center gap-1"
            >
              <span>Full licensing details</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        <PricingCards annual={annual} />
      </div>
    </section>
  );
}
