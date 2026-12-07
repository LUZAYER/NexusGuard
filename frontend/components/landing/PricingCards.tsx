'use client'

import Link from 'next/link'
import { Check, ShieldCheck, Building2, Sparkles, ArrowRight } from 'lucide-react'

export interface PricingTier {
  name: string
  price: string
  annualPrice?: string
  description: string
  events: string
  features: string[]
  cta: string
  ctaHref: string
  highlighted?: boolean
  badge?: string
  icon: React.ReactNode
}

const tiers: PricingTier[] = [
  {
    name: 'FinTech Pilot & Growth',
    price: '$499',
    annualPrice: '$399',
    description: 'Entry-level FRAML intelligence for digital wallets, micro-lenders & sandbox pilots',
    events: 'Up to 50k txns / month',
    icon: <Sparkles className="h-5 w-5" />,
    features: [
      'Up to 50,000 transactions per month',
      'Dual ML: LightGBM + Isolation Forest (<25ms)',
      'Basic Rule Engine with real-time webhooks',
      'WalletGuard ATO biometric anomaly detection',
      '21,500,000 evaluated benchmark dataset access',
      'Standard REST API & documentation access',
      'Email & developer community support',
    ],
    cta: 'Start FinTech Pilot',
    ctaHref: '/dashboard',
  },
  {
    name: 'Enterprise Core FCMS',
    price: '$4,500',
    annualPrice: '$3,800',
    description: 'Production-ready financial crime management system for MFS operators & commercial banks',
    events: 'Up to 500k txns / month',
    icon: <ShieldCheck className="h-5 w-5" />,
    highlighted: true,
    badge: 'Recommended Production',
    features: [
      'Up to 500,000 transactions per month (<12ms p95)',
      'Customer 360° CRM & unified identity timeline',
      'Sanctions, PEP & adverse media screening engine',
      'NetworkX 4-hop money-mule graph forensics',
      'Maker-Checker 4-eyes approval & SLA case queues',
      'Autonomous LangGraph SAR regulatory report generator',
      'BFIU compliance calendar & filing automation',
      'Cryptographic SHA-256 tamper-evident audit ledger',
      '99.95% enterprise uptime SLA with 24/7 support',
    ],
    cta: 'Deploy Enterprise Core',
    ctaHref: '/dashboard',
  },
  {
    name: 'Tier-1 Bank & Sovereign Ops',
    price: 'Custom',
    annualPrice: 'From $12k/mo',
    description: 'Institutional-grade multi-entity deployment with on-premise sovereign execution',
    events: '5M+ to Unlimited txns',
    icon: <Building2 className="h-5 w-5" />,
    features: [
      '5 Million+ to unlimited throughput (15,000+ TPS)',
      'Air-gapped on-premise deployment (vLLM / Ollama)',
      'Zero external cloud egress for strict banking PII',
      'Direct BFIU / Central Bank automated filing gateway',
      'Custom Graph neural topologies & federated learning',
      'Role-based multi-tenant organizational isolation',
      'Enterprise integration hub (Finacle, Temenos, NPSB)',
      'Dedicated 24/7 financial crime engineering pod',
    ],
    cta: 'Contact Banking Solutions',
    ctaHref: '/about',
  },
]

interface PricingCardsProps {
  annual?: boolean
  compact?: boolean
}

export default function PricingCards({ annual = false, compact = false }: PricingCardsProps) {
  return (
    <div className={`grid gap-6 ${compact ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 lg:grid-cols-3'}`}>
      {tiers.map((tier) => (
        <div
          key={tier.name}
          className={`relative flex flex-col rounded-2xl border p-7 transition-all ${
            tier.highlighted
              ? 'border-[var(--accent-primary)] bg-[var(--card-bg)] shadow-xl'
              : 'border-[var(--card-border)] obsidian-card hover:border-[var(--card-border-hover)]'
          }`}
        >
          {tier.badge && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="rounded-full bg-[var(--accent-primary)] px-3.5 py-0.5 text-[10px] font-bold text-white shadow-xs uppercase tracking-wider font-mono">
                {tier.badge}
              </span>
            </div>
          )}

          <div className="mb-4 flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                tier.highlighted
                  ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/30'
                  : 'bg-[var(--surface-hover)] text-[var(--foreground-muted)] border-[var(--card-border)]'
              }`}
            >
              {tier.icon}
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)]">{tier.name}</h3>
              <p className="text-[11px] font-mono text-[var(--accent-primary)]">{tier.events}</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold font-mono text-[var(--foreground)]">
                {tier.price}
              </span>
              {tier.price !== 'Free' && tier.price !== 'Custom' && (
                <span className="text-xs text-[var(--foreground-muted)]">/ month</span>
              )}
            </div>
            <p className="text-xs text-[var(--foreground-muted)] mt-1 leading-relaxed">
              {tier.description}
            </p>
          </div>

          <div className="my-5 border-t border-[var(--card-border)]" />

          <ul className="mb-8 space-y-2.5 flex-1">
            {tier.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2 text-xs text-[var(--foreground-muted)]">
                <Check className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                <span className="leading-snug">{feat}</span>
              </li>
            ))}
          </ul>

          <Link
            href={tier.ctaHref}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-bold transition-all ${
              tier.highlighted
                ? 'bg-[var(--accent-primary)] text-white hover:opacity-90 shadow-md'
                : 'border border-[var(--card-border)] obsidian-card text-[var(--foreground)] hover:border-[var(--card-border-hover)]'
            }`}
          >
            <span>{tier.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ))}
    </div>
  )
}