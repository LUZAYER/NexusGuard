"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { mockIntegrations } from "@/lib/mock-data";

export default function IntegrationsPage() {
  return (
    <div className="space-y-6 w-full pb-10">
      <div className="border-b border-[var(--rule)] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            CONNECTOR MATRIX
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)] mt-1">
            Integrations &amp; Rails
          </h1>
        </div>

        <Link
          href="/admin/integrations"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-mono text-xs uppercase bg-[var(--brass)] text-[var(--ink)] font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> Add Connector
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--rule)] bg-[var(--card-bg)]">
        {mockIntegrations.map((item) => (
          <div key={item.name} className="p-5 border-r border-b border-[var(--rule)] flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-xs text-[var(--brass-text)] uppercase">{item.category}</div>
                <h2 className="text-base font-medium text-[var(--foreground)] mt-0.5">{item.name}</h2>
              </div>
              <span
                className={`font-mono text-xs px-2 py-0.5 border rounded-lg shrink-0 ${
                  item.status === "connected"
                    ? "border-[var(--verdigris)] text-[var(--verdigris-text)]"
                    : "border-[var(--rule)] text-[var(--foreground-muted)]"
                }`}
              >
                {item.status === "connected" ? "✓ LIVE" : "READY"}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono text-xs text-[var(--foreground-muted)] pt-2 border-t border-[var(--rule)]">
              <span>{item.category} Schema</span>
              <Link href="/admin/integrations" className="text-[var(--brass-text)] hover:underline">
                Configure →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
