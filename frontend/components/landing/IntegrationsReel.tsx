"use client";

const RAILS = [
  { name: "bKash Schema", kind: "MFS Wallet", dot: "#E0583C", glow: "rgba(224,88,60,0.45)" },
  { name: "Nagad Schema", kind: "Postal MFS", dot: "#F59E0B", glow: "rgba(245,158,11,0.45)" },
  { name: "Rocket / DBBL", kind: "Mobile Bank", dot: "#A78BFA", glow: "rgba(167,139,250,0.45)" },
  { name: "Upay Rail", kind: "Retail Wallet", dot: "#38BDF8", glow: "rgba(56,189,248,0.45)" },
  { name: "NPSB Switch", kind: "Instant Rail", dot: "#34D399", glow: "rgba(52,211,153,0.45)" },
  { name: "BEFTN / RTGS", kind: "Interbank", dot: "#FB7185", glow: "rgba(251,113,133,0.45)" },
];

export default function IntegrationsReel() {
  return (
    <section className="border-b border-[var(--rule)] bg-[var(--background)] py-8">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--foreground-muted)]">
          <span>Normalized compatibility across domestic payment rails</span>
          <span className="font-mono text-xs">Independent · Non-affiliated</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {RAILS.map((rail) => (
            <div
              key={rail.name}
              className="group rounded-xl surface-elevated px-4 py-3.5 flex items-center justify-between gap-2 hover:-translate-y-0.5"
            >
              <div>
                <div className="text-sm font-medium text-[var(--foreground)]">{rail.name}</div>
                <div className="text-xs text-[var(--foreground-muted)] mt-0.5">{rail.kind}</div>
              </div>
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0 transition-transform duration-200 group-hover:scale-125"
                style={{
                  backgroundColor: rail.dot,
                  boxShadow: `0 0 12px ${rail.glow}`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
