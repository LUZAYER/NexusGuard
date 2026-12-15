import Link from "next/link";

const COMPARISON_ROWS = [
  {
    capability: "Monthly evaluated volume",
    pilot: "Up to 50,000 txns",
    enterprise: "Up to 500,000 txns",
    sovereign: "5M+ / Unlimited TPS",
  },
  {
    capability: "Inference latency target (p95)",
    pilot: "< 25 ms",
    enterprise: "< 15 ms",
    sovereign: "< 12 ms dedicated",
  },
  {
    capability: "Engines included",
    pilot: "LightGBM + Isolation Forest",
    enterprise: "All 4 Engines + TreeSHAP",
    sovereign: "Custom ensemble + GNN",
  },
  {
    capability: "Network graph traversal",
    pilot: "2-hop wallet adjacency",
    enterprise: "4-hop cycle detection",
    sovereign: "Full multi-rail topology",
  },
  {
    capability: "WalletGuard ATO & device telemetry",
    pilot: "Included",
    enterprise: "Included + SIM-swap rules",
    sovereign: "Included + custom signals",
  },
  {
    capability: "Maker-Checker 4-eyes custody",
    pilot: "Single reviewer",
    enterprise: "Dual-control countersign",
    sovereign: "Multi-entity MLRO quorum",
  },
  {
    capability: "BFIU STR & FATF Rec. 10/16 export",
    pilot: "JSON + CSV",
    enterprise: "Signed PDF + BFIU pack",
    sovereign: "Direct central bank relay",
  },
  {
    capability: "Audit trail retention",
    pilot: "30 days",
    enterprise: "1 year chained SHA-256",
    sovereign: "7+ years immutable WORM",
  },
  {
    capability: "Deployment model",
    pilot: "Managed Sandbox",
    enterprise: "Single-tenant VPC",
    sovereign: "Air-gapped on-premise",
  },
  {
    capability: "Monthly licensing (USD)",
    pilot: "$499 / mo",
    enterprise: "$4,500 / mo",
    sovereign: "Custom engagement",
  },
];

interface PricingCardsProps {
  annual?: boolean;
  compact?: boolean;
}

export default function PricingCards({ annual = false }: PricingCardsProps) {
  const rows = COMPARISON_ROWS.map((row) => {
    if (!annual || row.capability !== "Monthly licensing (USD)") return row;
    return {
      ...row,
      pilot: "$399 / mo (billed annually)",
      enterprise: "$3,800 / mo (billed annually)",
      sovereign: "Annual institutional agreement",
    };
  });

  return (
    <div className="rounded-2xl surface-elevated overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--rule)] bg-[var(--background)]/85">
            <th className="py-5 px-5 text-sm font-medium text-[var(--foreground-muted)] w-[34%]">
              Specification
            </th>
            <th className="py-5 px-5 font-display text-lg font-medium text-[var(--foreground)] border-l border-[var(--rule)] w-[22%]">
              FinTech Pilot
              <span className="block text-sm font-normal text-[var(--foreground-muted)] mt-1">
                Wallets &amp; sandbox
              </span>
            </th>
            <th className="relative py-5 px-5 font-display text-lg font-medium text-[var(--accent-primary)] border-l border-[var(--rule)] w-[22%] bg-[var(--accent-subtle)]/40">
              <div className="flex items-center justify-between gap-2">
                <span>Enterprise Core</span>
                <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-[var(--accent-primary)]/40 bg-[var(--accent-subtle)] text-[var(--accent-primary)]">
                  Recommended
                </span>
              </div>
              <span className="block text-sm font-normal text-[var(--foreground-muted)] mt-1">
                MFS &amp; commercial banks
              </span>
            </th>
            <th className="py-5 px-5 font-display text-lg font-medium text-[var(--foreground)] border-l border-[var(--rule)] w-[22%]">
              Sovereign Bank
              <span className="block text-sm font-normal text-[var(--foreground-muted)] mt-1">
                Air-gapped on-premise
              </span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--rule)]">
          {rows.map((row) => {
            const isPrice = row.capability === "Monthly licensing (USD)";
            return (
              <tr
                key={row.capability}
                className="hover:bg-[var(--surface-hover)] transition-colors"
              >
                <td className="py-3.5 px-5 font-medium text-[var(--foreground)]">
                  {row.capability}
                </td>
                <td
                  className={`py-3.5 px-5 border-l border-[var(--rule)] font-mono text-sm tabular-nums ${
                    isPrice
                      ? "text-[var(--foreground)] font-medium"
                      : "text-[var(--foreground-muted)]"
                  }`}
                >
                  {row.pilot}
                </td>
                <td
                  className={`py-3.5 px-5 border-l border-[var(--rule)] bg-[var(--accent-subtle)]/20 font-mono text-sm tabular-nums ${
                    isPrice
                      ? "text-[var(--accent-primary)] font-semibold"
                      : "text-[var(--foreground)]"
                  }`}
                >
                  {row.enterprise}
                </td>
                <td
                  className={`py-3.5 px-5 border-l border-[var(--rule)] font-mono text-sm tabular-nums ${
                    isPrice
                      ? "text-[var(--verdigris-text)] font-medium"
                      : "text-[var(--foreground-muted)]"
                  }`}
                >
                  {row.sovereign}
                </td>
              </tr>
            );
          })}
          <tr className="bg-[var(--background)]/85">
            <td className="py-4 px-5 text-sm font-medium text-[var(--foreground-muted)]">
              Next step
            </td>
            <td className="py-4 px-5 border-l border-[var(--rule)]">
              <Link
                href="/demo?tier=pilot"
                className="inline-block px-4 py-2 border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] text-sm font-medium rounded-full hover:border-[var(--accent-primary)] shadow-xs transition-colors"
              >
                Request pilot demo
              </Link>
            </td>
            <td className="py-4 px-5 border-l border-[var(--rule)] bg-[var(--accent-subtle)]/20">
              <Link
                href="/demo?tier=enterprise"
                className="inline-block px-5 py-2.5 btn-accent-primary text-sm font-medium rounded-full"
              >
                Schedule walkthrough
              </Link>
            </td>
            <td className="py-4 px-5 border-l border-[var(--rule)]">
              <Link
                href="/demo?tier=sovereign"
                className="inline-block px-4 py-2 border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--foreground)] text-sm font-medium rounded-full hover:border-[var(--verdigris)] shadow-xs transition-colors"
              >
                Request sovereign brief
              </Link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
