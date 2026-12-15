import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/landing/HeroSection";
import IntegrationsReel from "@/components/landing/IntegrationsReel";
import SpatialScrollSection from "@/components/landing/SpatialScrollSection";
import HomepageTelemetrySection from "@/components/landing/HomepageTelemetrySection";
import PricingSection from "@/components/landing/PricingSection";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexusguard.luzayer.xyz"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
  description:
    "Sub-15ms LightGBM ensemble scoring, multi-hop graph resolution, account integrity defense, and dual-control BFIU compliance built for banking and Mobile Financial Services.",
  openGraph: {
    title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    description:
      "Precision intelligence for trusted finance.",
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630 }],
  },
};

export default function LandingPage() {
  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--accent-primary)] selection:text-[var(--accent-fg)]">
      {/* 1. Minimalist Split Hero & 3D-Tilt Architecture Card */}
      <HeroSection />

      {/* 2. Payment Rail Schema Compatibility */}
      <ScrollReveal>
        <IntegrationsReel />
      </ScrollReveal>

      {/* 3. Scroll-Synchronized 3D Topological Stage */}
      <SpatialScrollSection />

      {/* 4. Interactive Benchmark Graphs, Model Metrics & Capabilities Matrix */}
      <ScrollReveal>
        <HomepageTelemetrySection />
      </ScrollReveal>

      {/* 5. Interactive Licensing Matrix */}
      <ScrollReveal>
        <PricingSection />
      </ScrollReveal>

      {/* 6. Regulatory Readiness Cards & Dimensional CTA Banner */}
      <ScrollReveal>
        <section className="relative overflow-hidden py-16 lg:py-24 bg-[var(--background)]">
          <div className="w-full px-6 sm:px-10 lg:px-14 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl surface-elevated p-6 space-y-2.5 border-t-2 border-t-[var(--accent-primary)] hover:-translate-y-0.5">
                <span className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                  BFIU STR · goAML
                </span>
                <p className="text-[var(--foreground)] font-medium text-base">
                  Structured compliance reporting packages
                </p>
                <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">
                  Standardized evidence exports aligned with central bank filing timelines.
                </p>
              </div>
              <div className="rounded-2xl surface-elevated p-6 space-y-2.5 border-t-2 border-t-[var(--accent-secondary)] hover:-translate-y-0.5">
                <span className="font-mono text-xs font-medium text-[var(--accent-secondary)]">
                  FATF Rec. 10 · CDD
                </span>
                <p className="text-[var(--foreground)] font-medium text-base">
                  Risk-based behavioral due diligence
                </p>
                <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">
                  Adaptive posture controls across retail wallets, merchants, and agent terminals.
                </p>
              </div>
              <div className="rounded-2xl surface-elevated p-6 space-y-2.5 border-t-2 border-t-[var(--verdigris)] hover:-translate-y-0.5">
                <span className="font-mono text-xs font-medium text-[var(--verdigris-text)]">
                  FATF Rec. 16 · SHA-256
                </span>
                <p className="text-[var(--foreground)] font-medium text-base">
                  End-to-end originator-beneficiary lineage
                </p>
                <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">
                  Cryptographically chained governance logs verified on demand.
                </p>
              </div>
            </div>

            <div
              className="relative rounded-2xl surface-elevated p-8 sm:p-10 lg:p-12 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8"
              style={{
                backgroundImage:
                  "radial-gradient(600px circle at 15% 50%, var(--accent-subtle), transparent 65%)",
              }}
            >
              <div className="space-y-2.5 max-w-2xl">
                <span className="font-mono text-sm text-[var(--accent-primary)]">
                  Enterprise deployment
                </span>
                <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight">
                  Deploy sovereign infrastructure for{" "}
                  <em className="italic text-accent-gradient font-normal">trusted payments</em>
                </h2>
              </div>

              <div className="flex flex-wrap gap-3.5 shrink-0">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 btn-accent-primary text-[15px] font-medium rounded-full"
                >
                  <span>Request Institutional Demo</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                </Link>
                <Link
                  href="/login"
                  className="px-7 py-3.5 border border-[var(--card-border-hover)] bg-[var(--background)]/85 text-[var(--foreground)] text-[15px] font-medium rounded-full hover:border-[var(--accent-primary)] shadow-xs transition-colors"
                >
                  Operator Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
