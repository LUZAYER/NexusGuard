import type { ReactNode } from "react";

export function SectionHeader({
  index,
  title,
  right,
}: {
  index: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-2 mb-3">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--brass)]">
          {index}
        </span>
        <h2 className="font-serif-display text-lg tracking-tight text-[var(--fg)]">
          {title}
        </h2>
      </div>
      {right ? <div className="font-mono-data text-[11px] text-[var(--fg-muted)]">{right}</div> : null}
    </div>
  );
}

export function RiskBadge({ level, score }: { level: string; score?: number | null }) {
  const norm = (level || "low").toLowerCase();
  const styles =
    norm === "critical"
      ? "border-[var(--vermilion)] text-[var(--vermilion)] bg-[var(--ink)]"
      : norm === "high"
        ? "border-[var(--brass)] text-[var(--brass)] bg-[var(--ink)]"
        : norm === "moderate"
          ? "border-[var(--verdigris)] text-[var(--verdigris)] bg-[var(--ink)]"
          : "border-[var(--border)] text-[var(--fg-muted)] bg-[var(--surface)]";

  const glyph =
    norm === "critical" ? "!" : norm === "high" ? "^" : norm === "moderate" ? "~" : "-";

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-1.5 py-0.5 font-mono-data text-[10px] uppercase tracking-[0.08em] rounded-[2px] ${styles}`}
    >
      <span>[{glyph}]</span>
      <span>{norm}</span>
      {typeof score === "number" ? <span>{score.toFixed(1)}</span> : null}
    </span>
  );
}

export function StatusTag({ status }: { status: string }) {
  const s = (status || "open").toLowerCase();
  const tone =
    s === "resolved" || s === "completed" || s === "closed"
      ? "border-[var(--verdigris)] text-[var(--verdigris)]"
      : s === "in_review" || s === "in_progress"
        ? "border-[var(--brass)] text-[var(--brass)]"
        : "border-[var(--border)] text-[var(--fg-muted)]";

  return (
    <span
      className={`inline-block border px-1.5 py-0.5 font-mono-data text-[10px] uppercase tracking-[0.06em] rounded-[2px] ${tone}`}
    >
      {s.replace(/_/g, " ")}
    </span>
  );
}

export function ScoreBar({
  label,
  value,
  sub,
}: {
  label: string;
  value: number | null | undefined;
  sub?: string;
}) {
  const numeric = typeof value === "number" ? Math.max(0, Math.min(100, value)) : 0;
  const barColor =
    numeric >= 75
      ? "bg-[var(--vermilion)]"
      : numeric >= 50
        ? "bg-[var(--brass)]"
        : "bg-[var(--verdigris)]";

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-[var(--fg)] font-medium">{label}</span>
        <span className="font-mono-data text-[var(--fg)]">{numeric.toFixed(1)}/100</span>
      </div>
      <div className="h-1.5 w-full bg-[var(--ink)] border border-[var(--border)]">
        <div className={`h-full ${barColor}`} style={{ width: `${numeric}%` }} />
      </div>
      {sub ? <div className="font-mono-data text-[10px] text-[var(--fg-muted)]">{sub}</div> : null}
    </div>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="p-3 space-y-2">
          <div className="h-3 w-1/3 bg-[var(--border)]" />
          <div className="h-3 w-4/5 bg-[var(--border)]" />
        </div>
      ))}
    </div>
  );
}

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatTimeAgo(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
