"use client";

import React, { useEffect, useState } from "react";

export function useSkeletonDelay(delayMs: number = 220, triggerKey?: any): boolean {
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [triggerKey, delayMs]);

  return loading;
}

export function SkeletonBlock({
  className = "",
}: {
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      className={`editorial-placeholder rounded-lg ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-12" aria-busy="true" aria-label="Loading ledger">
      <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-6 space-y-3">
        <SkeletonBlock className="h-3 w-48" />
        <SkeletonBlock className="h-8 w-80 max-w-full" />
        <SkeletonBlock className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 h-28 flex flex-col justify-between"
          >
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-7 w-24" />
            <SkeletonBlock className="h-2.5 w-28" />
          </div>
        ))}
      </div>

      <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 space-y-3">
        {[1, 2, 3, 4, 5, 6].map((row) => (
          <div
            key={row}
            className="flex items-center justify-between gap-4 py-2 border-b border-[var(--rule)] last:border-b-0"
          >
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-40" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TransactionsTableSkeleton() {
  return (
    <div className="space-y-4 pb-12" aria-busy="true" aria-label="Loading transactions">
      <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 flex items-center justify-between gap-4">
        <SkeletonBlock className="h-4 w-48" />
        <SkeletonBlock className="h-8 w-64" />
      </div>
      <div className="border border-[var(--rule)] bg-[var(--card-bg)]">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
          <div
            key={row}
            className="flex items-center justify-between gap-4 px-4 py-3 border-b border-[var(--rule)] last:border-b-0"
          >
            <SkeletonBlock className="h-3.5 w-24" />
            <SkeletonBlock className="h-3.5 w-36" />
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="h-3.5 w-20" />
            <SkeletonBlock className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function NetworkGraphSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-12" aria-busy="true">
      <div className="lg:col-span-8 border border-[var(--rule)] bg-[var(--card-bg)] h-[520px] p-6 flex flex-col justify-between">
        <div className="flex justify-between">
          <SkeletonBlock className="h-4 w-44" />
          <SkeletonBlock className="h-4 w-28" />
        </div>
        <div className="grid grid-cols-3 gap-6 my-auto max-w-md mx-auto w-full">
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
          <SkeletonBlock className="h-16 w-full" />
        </div>
        <SkeletonBlock className="h-4 w-64" />
      </div>
      <div className="lg:col-span-4 border border-[var(--rule)] bg-[var(--card-bg)] p-5 space-y-4">
        <SkeletonBlock className="h-5 w-40" />
        {[1, 2, 3, 4, 5].map((i) => (
          <SkeletonBlock key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}

export function ModelGovernanceSkeleton() {
  return (
    <div className="space-y-6 pb-12" aria-busy="true">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 space-y-3">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-6 w-36" />
            <SkeletonBlock className="h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 space-y-3">
          {[80, 68, 56, 44, 32, 24].map((w, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <SkeletonBlock className="h-3 w-28 shrink-0" />
              <div
                className="h-4 editorial-placeholder rounded-lg"
                style={{ width: `${w}%` }}
              />
            </div>
          ))}
        </div>
        <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 space-y-3">
          {[1, 2, 3, 4, 5, 6].map((r) => (
            <SkeletonBlock key={r} className="h-8 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function UniversalDataSkeleton({
  rows = 8,
}: {
  title?: string;
  rows?: number;
}) {
  return (
    <div className="space-y-4 pb-12" aria-busy="true">
      <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 space-y-2">
        <SkeletonBlock className="h-6 w-64" />
        <SkeletonBlock className="h-3.5 w-96 max-w-full" />
      </div>
      <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 space-y-2.5">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="flex items-center justify-between py-2 border-b border-[var(--rule)] last:border-b-0 gap-4"
          >
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="h-3.5 w-44" />
            <SkeletonBlock className="h-3.5 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
