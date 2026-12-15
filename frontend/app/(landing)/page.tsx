import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Network, ShieldCheck } from "lucide-react";
import HeroSection from "@/components/landing/HeroSection";
import IntegrationsReel from "@/components/landing/IntegrationsReel";
import PlatformShowcase from "@/components/landing/PlatformShowcase";
import ModelArchitectureSection from "@/components/landing/ModelArchitectureSection";
import ScrollStory from "@/components/landing/ScrollStory";
import PricingSection from "@/components/landing/PricingSection";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexusguard.luzayer.xyz"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
  description:
    "Sub-15ms LightGBM scoring, 4-hop mule graph forensics, WalletGuard ATO defense, and 4-eyes BFIU maker-checker dossiers for banking and Mobile Financial Services.",
  openGraph: {
    title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    description:
      "ML assesses. Graphs connect. AI investigates. Humans decide.",
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630 }],
  },
};

const COMPLIANCE_PROVISIONS = [
  {
    code: "BFIU STR",
    title: "goAML Filing Readiness",
    Icon: ShieldCheck,
    summary: "Automated cash-out burst detection, mule layering attribution, and 24-hour SLA custody tracking.",
    tags: ["Cash-out bursts", "Mule layering", "24h SLA custody"],
  },
  {
    code: "FATF Rec. 10",
    title: "Risk-Based CDD",
    Icon: Lock,
    summary: "Rolling 30-day behavioral customer baselines paired with KYC tier gating and device posture checks.",
    tags: ["30-day baselines", "KYC tier gating", "Device posture"],
  },
  {
    code: "FATF Rec. 16",
    title: "End-to-End Traceability",
    Icon: Network,
    summary: "Four-hop graph resolution across MFS wallets, BEFTN & NPSB transfers sealed into a SHA-256 chain.",
    tags: ["4-hop graph", "BEFTN & NPSB", "SHA-256 chain"],
  },
];

export default function LandingPage() {
  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--accent-primary)] selection:text-[var(--accent-fg)]">
      {/* 1. Split Hero with Live Typology & Engine Simulator */}
      <HeroSection />

      {/* 2. Normalized Payment Rail Schemas */}
      <IntegrationsReel />

      {/* 3. Interactive 6-Module Platform & Services Explorer */}
      <PlatformShowcase />

      {/* 4. Interactive ML Ensemble, TreeSHAP & PSI Drift Telemetry */}
      <ModelArchitectureSection />

      {/* 5. Four-Stage Live Walkthrough of TXN-982173 */}
      <ScrollStory />

      {/* 6. Regulatory Guardrails */}
      <section className="py-16 lg:py-24 border-b border-[var(--rule)] bg-[var(--card-bg)]">
        <div className="w-full px-6 sm:px-10 lg:px-14 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="font-mono text-xs text-[var(--accent-primary)]">
                Regulatory architecture
              </span>
              <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight">
                Built for BFIU &amp; FATF auditability
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                { label: "Ledger scale", metric: "21.5M+" },
                { label: "Scoring p95", metric: "14.8 ms" },
                { label: "Graph depth", metric: "4-Hop" },
                { label: "Custody seal", metric: "SHA-256" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-4 py-2.5"
                >
                  <div className="font-mono text-sm font-medium text-[var(--foreground)] tabular-nums">
                    {s.metric}
                  </div>
                  <div className="text-xs text-[var(--foreground-muted)] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMPLIANCE_PROVISIONS.map(({ code, title, Icon, summary, tags }) => (
              <div key={code} className="rounded-xl border border-[var(--rule)] bg-[var(--background)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] flex items-center justify-center text-[var(--foreground)]">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <span className="font-mono text-xs text-[var(--accent-primary)]">{code}</span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-medium text-[var(--foreground)]">
                    {title}
                  </h3>
                  <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                    {summary}
                  </p>
                </div>
                <ul className="space-y-2 pt-2 border-t border-[var(--rule)]">
                  {tags.map((t) => (
                    <li
                      key={t}
                      className="flex items-center gap-2 text-xs text-[var(--foreground-muted)]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--verdigris)] shrink-0" strokeWidth={1.5} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Interactive Licensing Comparison Table */}
      <PricingSection />

      {/* 8. Final SaaS CTA */}
      <section className="py-16 lg:py-24 bg-[var(--card-bg)]">
        <div className="w-full px-6 sm:px-10 lg:px-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="font-mono text-xs text-[var(--accent-primary)]">
              Live environment ready
            </span>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight">
              Trace TXN-982173 from score to{" "}
              <em className="italic text-[var(--accent-primary)] font-normal">signed ledger</em>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--foreground)] text-[var(--background)] text-sm font-medium rounded-full hover:opacity-88 transition-opacity"
            >
              <span>Open Command Center</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/demo"
              className="px-6 py-3 border border-[var(--rule)] bg-transparent text-[var(--foreground)] text-sm font-medium rounded-full hover:border-[var(--card-border-hover)] transition-colors"
            >
              Request Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
