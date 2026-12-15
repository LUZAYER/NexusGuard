"use client";

import React from "react";
import { Cpu, Gauge } from "lucide-react";

const MODELS = [
  { name: "Gemini 2.0 Flash", provider: "Google AI", context: "1.0M", cost: "$0.10 / $0.40", latencyMs: 240, quality: 94.2, tags: ["Fast", "Multimodal"] },
  { name: "Claude 3.5 Sonnet", provider: "Anthropic", context: "200k", cost: "$3.00 / $15.0", latencyMs: 450, quality: 96.8, tags: ["Citations", "Tools"] },
  { name: "Llama 3.1 70B", provider: "Ollama Local", context: "128k", cost: "$0.00 Local", latencyMs: 310, quality: 91.4, tags: ["Air-Gapped", "0 Egress"] },
  { name: "DeepSeek V3", provider: "DeepSeek", context: "64k", cost: "$0.14 / $0.28", latencyMs: 280, quality: 92.6, tags: ["Cost Opt", "Reasoning"] },
];

export default function ModelsPage() {
  return (
    <div className="space-y-6 w-full pb-10">
      <div className="border-b border-[var(--rule)] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            FOUNDATION REGISTRY
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[var(--foreground)]">
            LLM Weights &amp; Latency Profile
          </h1>
        </div>
        <span className="font-mono text-xs text-[var(--verdigris-text)] border border-[var(--rule)] bg-[var(--card-bg)] px-2.5 py-1">
          ✓ 4 MODELS REGISTERED
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {MODELS.map((m) => (
          <div key={m.name} className="p-5 rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[var(--brass-text)]" />
                <span className="font-mono text-xs text-[var(--brass-text)] border border-[var(--brass)] px-2 py-0.5 rounded-lg">
                  {m.provider}
                </span>
              </div>
              <span className="font-mono text-xs text-[var(--verdigris-text)] flex items-center gap-1 tabular-nums">
                <Gauge className="w-3.5 h-3.5" /> {m.latencyMs} ms p95
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-xl text-[var(--foreground)]">{m.name}</h2>
              <span className="font-mono text-xs text-[var(--foreground-muted)]">{m.context} ctx</span>
            </div>

            {/* Visual Accuracy + Latency Bars */}
            <div className="space-y-2 pt-1">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-[var(--foreground-muted)]">FAITHFULNESS</span>
                  <span className="text-[var(--foreground)] tabular-nums">{m.quality}%</span>
                </div>
                <div className="h-1.5 w-full bg-[var(--background)] border border-[var(--rule)]">
                  <div className="h-full bg-[var(--verdigris)]" style={{ width: `${m.quality}%` }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-[var(--foreground-muted)]">LATENCY (500ms CAP)</span>
                  <span className="text-[var(--brass-text)] tabular-nums">{m.latencyMs} ms</span>
                </div>
                <div className="h-1.5 w-full bg-[var(--background)] border border-[var(--rule)]">
                  <div className="h-full bg-[var(--brass)]" style={{ width: `${(m.latencyMs / 500) * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between font-mono text-xs">
              <div className="flex gap-1.5">
                {m.tags.map((t) => (
                  <span key={t} className="border border-[var(--rule)] bg-[var(--background)] px-2 py-0.5 text-xs text-[var(--foreground-muted)]">
                    {t}
                  </span>
                ))}
              </div>
              <span className="text-[var(--foreground)]">{m.cost}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
