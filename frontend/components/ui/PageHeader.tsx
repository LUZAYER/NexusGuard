'use client';

import React from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  badges,
  actions,
}: PageHeaderProps) {
  return (
    <div className="surface-card rounded-[14px] px-5 py-4 md:px-6 md:py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {eyebrow && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[8px] bg-[#789DBB]/10 border border-[#789DBB]/25 text-[11px] font-mono font-semibold text-[#789DBB] uppercase tracking-wider">
              {eyebrow}
            </span>
          )}
          {badges}
        </div>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          {title}
        </h1>
        {description && (
          <p className="text-xs md:text-sm text-[var(--foreground-muted)] max-w-3xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>
      )}
    </div>
  );
}
