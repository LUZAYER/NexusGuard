import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/landing/HeroSection";
import IntegrationsReel from "@/components/landing/IntegrationsReel";
import SpatialScrollSection from "@/components/landing/SpatialScrollSection";
import HomepageTelemetrySection from "@/components/landing/HomepageTelemetrySection";
import PlatformShowcase from "@/components/landing/PlatformShowcase";
import PricingSection from "@/components/landing/PricingSection";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexusguard.luzayer.xyz"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
  description:
    "Sub-15ms LightGBM ensemble scoring, 4-hop graph forensics, account integrity defense, and dual-control BFIU compliance built for banking and Mobile Financial Services.",
  openGraph: {
    title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    description:
      "ML assesses. Graphs connect. AI investigates. Humans decide.",
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630 }],
  },
};

export default function LandingPage() {
  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--accent-primary)] selection:text-[var(--accent-fg)]">
      {/* 1. Minimal Interactive Hero & Architecture Specs */}
      <HeroSection />

      {/* 2. Normalized Payment Rail Compatibility Strip */}
      <IntegrationsReel />

      {/* 3. Scroll-Synchronized 3D Topological Architecture */}
      <SpatialScrollSection />

      {/* 4. Benchmark Graphs & Ruled Specification Tables */}
      <HomepageTelemetrySection />

      {/* 5. Interactive Six-Module Services Explorer */}
      <PlatformShowcase />

      {/* 6. Interactive Licensing Comparison Table */}
      <PricingSection />

      {/* 7. Regulatory Readiness Strip & Institutional Call to Action */}
      <section className="py-14 lg:py-20 bg-[var(--card-bg)]">
        <div className="w-full px-6 sm:px-10 lg:px-14 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-[var(--rule)] text-xs">
            <div className="space-y-1">
              <span className="font-mono text-[var(--accent-primary)]">BFIU STR · goAML</span>
              <p className="text-[var(--foreground)] font-medium text-sm">
                Structured compliance reporting packages
              </p>
              <p className="text-[var(--foreground-muted)]">
                Standardized evidence export aligned with local supervisory timelines.
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[var(--accent-primary)]">FATF Rec. 10 · CDD</span>
              <p className="text-[var(--foreground)] font-medium text-sm">
                Risk-based behavioral due diligence
              </p>
              <p className="text-[var(--foreground-muted)]">
                Adaptive posture controls across retail wallets, merchants, and agents.
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[var(--accent-primary)]">FATF Rec. 16 · SHA-256</span>
              <p className="text-[var(--foreground)] font-medium text-sm">
                End-to-end originator-beneficiary lineage
              </p>
              <p className="text-[var(--foreground-muted)]">
                Cryptographically chained decision logs verified on demand.
              </p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="font-mono text-xs text-[var(--accent-primary)]">
                Enterprise deployment
              </span>
              <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight">
                Deploy sovereign infrastructure for{" "}
                <em className="italic text-[var(--accent-primary)] font-normal">trusted payments</em>
              </h2>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--foreground)] text-[var(--background)] text-sm font-medium rounded-full hover:opacity-88 transition-opacity"
              >
                <span>Request Institutional Demo</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/login"
                className="px-6 py-3 border border-[var(--rule)] bg-transparent text-[var(--foreground)] text-sm font-medium rounded-full hover:border-[var(--card-border-hover)] transition-colors"
              >
                Operator Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
