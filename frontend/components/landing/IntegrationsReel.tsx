"use client";

const RAILS = [
  { name: "bKash Schema", kind: "MFS Wallet" },
  { name: "Nagad Schema", kind: "Postal MFS" },
  { name: "Rocket / DBBL", kind: "Mobile Bank" },
  { name: "Upay Rail", kind: "Retail Wallet" },
  { name: "NPSB Switch", kind: "Instant Rail" },
  { name: "BEFTN / RTGS", kind: "Interbank" },
];

export default function IntegrationsReel() {
  return (
    <section className="border-y border-[var(--rule)] bg-[var(--background)] py-8">
      <div className="w-full px-6 sm:px-10 lg:px-14 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--foreground-muted)]">
          <span>Designed for Bangladesh payment rail schemas</span>
          <span className="font-mono text-xs">Independent · Non-affiliated</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {RAILS.map((rail) => (
            <div
              key={rail.name}
              className="rounded-lg border border-[var(--rule)] bg-[var(--card-bg)] px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div>
                <div className="text-xs font-medium text-[var(--foreground)]">{rail.name}</div>
                <div className="text-xs text-[var(--foreground-muted)]">{rail.kind}</div>
              </div>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--foreground-muted)]/60 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
