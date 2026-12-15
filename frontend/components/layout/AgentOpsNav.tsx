'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Bot, DollarSign, Eye, FlaskConical, GitBranch, Plug } from 'lucide-react';

const TABS = [
  { label: 'Sessions', href: '/sessions', icon: Activity },
  { label: 'Distributed Traces', href: '/traces', icon: GitBranch },
  { label: 'Service Map & RED', href: '/observability', icon: Eye },
  { label: 'Autonomous Agents', href: '/agents', icon: Bot },
  { label: 'Evaluations', href: '/evals', icon: FlaskConical },
  { label: 'Token & Cost', href: '/costs', icon: DollarSign },
  { label: 'MCP Hub', href: '/integrations', icon: Plug },
];

export function AgentOpsNav() {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--background-secondary)] p-1.5">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              active
                ? 'bg-[var(--brass)]/14 text-[var(--brass)] border border-[var(--brass)]/28 font-semibold'
                : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)] border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
