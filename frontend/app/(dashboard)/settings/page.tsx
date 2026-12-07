'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CreditCard,
  Database,
  Key,
  Layers,
  Shield,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function SettingsOverviewPage() {
  const { hasPermission } = useAuth();

  const sections = [
    {
      title: 'Team & Collaboration',
      desc: 'Manage workspace members and analyst assignment preferences.',
      href: '/settings/team',
      icon: Users,
      accent: 'text-[#789DBB]',
    },
    {
      title: 'API Keys & Access Tokens',
      desc: 'Provision service credentials, rotate secrets, and manage IP allowlists.',
      href: '/settings/api-keys',
      icon: Key,
      accent: 'text-[#9DA8B5]',
    },
    {
      title: 'Billing & Plan Tiers',
      desc: 'Review scored transaction volume, inference throughput, and tier quotas.',
      href: '/settings/billing',
      icon: CreditCard,
      accent: 'text-[#A17C52]',
    },
    {
      title: 'Operators & RBAC Matrix',
      desc: 'Configure enterprise user clearance, roles, and access control policies.',
      href: '/admin/users',
      icon: Shield,
      accent: 'text-[#789DBB]',
      requiredPermission: 'users:manage',
    },
    {
      title: 'PostgreSQL Database Explorer',
      desc: 'Inspect 21.5M+ transactions, 2.05M+ customer records, and table indexes.',
      href: '/admin/database',
      icon: Database,
      accent: 'text-[#9DA8B5]',
      requiredPermission: 'system:db',
    },
    {
      title: 'Enterprise Banking Connectors',
      desc: 'Monitor MFS rails, core banking adapters, KYC webhooks, and ingestion sync.',
      href: '/admin/integrations',
      icon: Layers,
      accent: 'text-[#789DBB]',
      requiredPermission: 'users:manage',
    },
  ].filter((sec) => !sec.requiredPermission || hasPermission(sec.requiredPermission));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="surface-card rounded-[14px] p-5">
        <h1 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
          System Settings &amp; Platform Configuration
        </h1>
        <p className="text-xs text-[var(--foreground-muted)] mt-1">
          Configure workspace parameters, API security credentials, RBAC permissions, and enterprise infrastructure.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Link
              key={sec.title}
              href={sec.href}
              className="surface-card rounded-[12px] p-5 flex flex-col justify-between group"
            >
              <div>
                <div className="w-9 h-9 rounded-[10px] bg-[var(--background-secondary)] border border-[var(--card-border)] flex items-center justify-center mb-3.5">
                  <Icon className={`w-4 h-4 ${sec.accent}`} />
                </div>
                <h3 className="font-semibold text-[var(--foreground)] text-sm mb-1">
                  {sec.title}
                </h3>
                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                  {sec.desc}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[var(--card-border)] text-xs font-medium text-[#789DBB] flex items-center justify-between">
                <span>Configure</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
