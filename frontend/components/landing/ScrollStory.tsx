"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CitationChip, scrollAndHighlightCitation } from "@/components/ui/CitationChip";
import { computeSha256Hex, truncateHash } from "@/components/ui/AuditLedgerRow";

const SHAP_BARS = [
  { id: "S1", label: "Amount vs 30-day median (15.1×)", value: 38.4, raw: "+38.4 pts", tone: "vermilion" },
  { id: "S2", label: "Unseen hardware device (DEV-8821)", value: 24.1, raw: "+24.1 pts", tone: "vermilion" },
  { id: "S3", label: "Sylhet off-hours 02:13 BST delta", value: 14.7, raw: "+14.7 pts", tone: "brass" },
  { id: "S4", label: "Recipient 24h inbound fan-in (12)", value: 11.9, raw: "+11.9 pts", tone: "vermilion" },
  { id: "S5", label: "Prior recipient trust discount", value: 5.2, raw: "-5.2 pts", tone: "verdigris" },
];

const CLUSTER_NODES = [
  { id: "A", label: "WAL-9821 (Sender)", role: "Origin", x: 90, y: 155, cycle: true },
  { id: "B", label: "WAL-4410 (Relay 1)", role: "Mule", x: 250, y: 72, cycle: true },
  { id: "C", label: "WAL-7104 (Relay 2)", role: "Cash-Out", x: 410, y: 155, cycle: true },
  { id: "D", label: "WAL-2091", role: "Feeder", x: 160, y: 40, cycle: false },
  { id: "E", label: "WAL-3188", role: "Feeder", x: 340, y: 40, cycle: false },
  { id: "F", label: "WAL-5520", role: "Agent", x: 250, y: 245, cycle: false },
  { id: "G", label: "WAL-6044", role: "Peer", x: 95, y: 245, cycle: false },
  { id: "H", label: "WAL-8832", role: "Peer", x: 405, y: 245, cycle: false },
  { id: "I", label: "WAL-1193", role: "Peripheral", x: 40, y: 80, cycle: false },
  { id: "J", label: "WAL-7750", role: "Peripheral", x: 465, y: 80, cycle: false },
  { id: "K", label: "WAL-3302", role: "Peripheral", x: 175, y: 270, cycle: false },
  { id: "L", label: "WAL-9041", role: "Peripheral", x: 325, y: 270, cycle: false },
];

const GRAPH_EDGES = [
  { from: "A", to: "B", amount: "৳18,700", cycle: true, citation: "G1" },
  { from: "B", to: "C", amount: "৳18,450", cycle: true, citation: "G2" },
  { from: "C", to: "A", amount: "৳17,900", cycle: true, citation: "G3" },
  { from: "D", to: "B", amount: "৳6,200", cycle: false },
  { from: "E", to: "B", amount: "৳4,900", cycle: false },
  { from: "C", to: "F", amount: "৳9,100", cycle: false },
  { from: "G", to: "A", amount: "৳1,240", cycle: false },
  { from: "F", to: "H", amount: "৳5,400", cycle: false },
  { from: "I", to: "A", amount: "৳950", cycle: false },
  { from: "C", to: "J", amount: "৳3,800", cycle: false },
  { from: "F", to: "K", amount: "৳2,100", cycle: false },
  { from: "F", to: "L", amount: "৳2,450", cycle: false },
];

const FOOTNOTES = [
  {
    id: "S1",
    source: "TreeSHAP Attribution",
    detail: "৳18,700.00 evaluated vs ৳1,240.00 30-day rolling customer median (+1,408% / 15.1× ratio).",
  },
  {
    id: "S2",
    source: "WalletGuard Device Telemetry",
    detail: "Hardware fingerprint DEV-8821 first observed 19 seconds prior to disbursement from Sylhet IP block.",
  },
  {
    id: "G3",
    source: "NetworkX Directed Cycle",
    detail: "Closed 3-hop wash path WAL-9821 → WAL-4410 → WAL-7104 → WAL-9821 returning 95.7% of principal inside 12-wallet cluster.",
  },
];

const LEDGER_PAYLOAD =
  "TXN-982173|APPROVE_HOLD|OFFICER:Reyazul Islam|AMT:18700|CYCLE:A-B-C-A|TS:2026-12-15T02:14:19Z";
const PREV_HASH = "8f41c09e2d77b61a3f1108e9a4c2d0715b8c9e11203d94a017b5e418a91c22d1";

export default function ScrollStory() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [stamped, setStamped] = useState(true);
  const [verifiedHash, setVerifiedHash] = useState<string>(
    "4c91e7a2b50d3f18a92c4e77d103f5b28e64c1a9f037b25d18c4a6e910f32b7a"
  );
  const [hashChecked, setHashChecked] = useState<boolean>(false);

  useEffect(() => {
    computeSha256Hex(`${PREV_HASH}:${LEDGER_PAYLOAD}`).then((digest) => {
      setVerifiedHash(digest);
    });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let ctx: any;
    let mounted = true;

    (async () => {
      try {
        const gsapMod = await import("gsap");
        const stMod = await import("gsap/ScrollTrigger");
        if (!mounted || !root) return;

        const gsap = gsapMod.gsap || gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.fromTo(
            ".story-shap-bar",
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 0.26,
              ease: "power2.out",
              stagger: 0.04,
              scrollTrigger: {
                trigger: "#stage-01-score",
                start: "top 75%",
                once: true,
              },
            }
          );

          gsap.fromTo(
            ".story-cycle-edge",
            { strokeDashoffset: 320, strokeDasharray: 320 },
            {
              strokeDashoffset: 0,
              duration: 0.28,
              ease: "power2.out",
              stagger: 0.06,
              scrollTrigger: {
                trigger: "#stage-02-connect",
                start: "top 75%",
                once: true,
              },
            }
          );

          gsap.fromTo(
            ".story-stage",
            { opacity: 0.65, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.22,
              ease: "power2.out",
              stagger: 0.08,
              scrollTrigger: {
                trigger: root,
                start: "top 80%",
                once: true,
              },
            }
          );
        }, root);
      } catch {
        // Static fallback preserved automatically
      }
    })();

    return () => {
      mounted = false;
      ctx?.revert?.();
    };
  }, []);

  const nodeMap = Object.fromEntries(CLUSTER_NODES.map((n) => [n.id, n]));

  const handleVerifyHash = async () => {
    const recomputed = await computeSha256Hex(`${PREV_HASH}:${LEDGER_PAYLOAD}`);
    setVerifiedHash(recomputed);
    setHashChecked(true);
  };

  return (
    <section
      ref={rootRef}
      aria-label="Forensic walkthrough of TXN-982173"
      className="py-24 lg:py-32 border-b border-[var(--rule)] bg-[var(--background)]"
    >
      <div className="w-full px-6 sm:px-10 lg:px-14">
        {/* Section Thesis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10 border-b border-[var(--rule)] items-end">
          <div className="lg:col-span-4 font-mono text-xs uppercase tracking-[0.08em] text-[var(--brass-text)]">
            FORENSIC TRACE · TXN-982173
          </div>
          <div className="lg:col-span-8 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.04] text-[var(--foreground)]">
              From <em className="italic text-[var(--accent-primary)] font-normal">14.8 ms</em> score to sealed ledger.
            </h2>
            <div className="flex gap-2 font-mono text-xs">
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-full px-3 py-0.5 text-[var(--vermilion-text)]">৳18,700</span>
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-full px-3 py-0.5 text-[var(--foreground-muted)]">02:13 BST · Sylhet</span>
            </div>
          </div>
        </div>

        {/* STAGE 01 · SCORE */}
        <article
          id="stage-01-score"
          className="story-stage py-14 lg:py-20 border-b border-[var(--rule)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-4 space-y-4">
            <div className="font-mono text-xs uppercase tracking-wider text-[var(--brass-text)]">
              01 · SCORE
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-[var(--foreground)]">
              SHAP feature decomposition
            </h3>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2.5 py-1 rounded-lg">LightGBM + IForest</span>
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2.5 py-1 rounded-lg">38 features</span>
            </div>
            <div className="pt-4 border-t border-[var(--rule)]">
              <div className="font-display text-5xl sm:text-6xl font-semibold text-[var(--foreground)] tracking-tight leading-none tabular-nums">
                14.8 ms
              </div>
              <div className="mt-2 flex items-center gap-3 font-mono text-xs text-[var(--foreground-muted)]">
                <span>P95 INFERENCE</span>
                <Link
                  href="/evals"
                  className="text-[var(--brass-text)] underline underline-offset-2"
                >
                  Synthetic benchmark
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 obsidian-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule)] font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)]">
              <span>TXN-982173 · SHAP ATTRIBUTION</span>
              <span className="text-[var(--vermilion-text)] font-semibold">COMPOSITE RISK 94.3 / 100</span>
            </div>

            <div className="space-y-4">
              {SHAP_BARS.map((bar) => (
                <div
                  key={bar.id}
                  id={`citation-${bar.id}`}
                  data-citation-id={bar.id}
                  className="space-y-1.5 p-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs text-[var(--brass-text)]">
                        [{bar.id}]
                      </span>
                      <span className="text-[var(--foreground)] truncate">
                        {bar.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                        bar.tone === "vermilion"
                          ? "text-[var(--vermilion-text)]"
                          : bar.tone === "brass"
                            ? "text-[var(--brass-text)]"
                            : "text-[var(--verdigris-text)]"
                      }`}
                    >
                      {bar.raw}
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[var(--background)] border border-[var(--rule)] rounded-full overflow-hidden">
                    <div
                      className={`story-shap-bar h-full rounded-full ${
                        bar.tone === "vermilion"
                          ? "bg-[var(--vermilion)]"
                          : bar.tone === "brass"
                            ? "bg-[var(--brass)]"
                            : "bg-[var(--verdigris)]"
                      }`}
                      style={{ width: `${Math.min(100, (bar.value / 42) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Accessible data-table fallback */}
            <details className="pt-2 border-t border-[var(--rule)]">
              <summary className="font-mono text-xs text-[var(--foreground-muted)] cursor-pointer hover:text-[var(--foreground)]">
                View SHAP attribution as tabular record
              </summary>
              <table className="mt-3 w-full border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--rule)] text-xs uppercase text-[var(--foreground-muted)]">
                    <th className="py-1.5 text-left">Ref</th>
                    <th className="py-1.5 text-left">Signal</th>
                    <th className="py-1.5 text-right">Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule)]">
                  {SHAP_BARS.map((bar) => (
                    <tr key={bar.id}>
                      <td className="py-1.5 text-[var(--brass-text)]">[{bar.id}]</td>
                      <td className="py-1.5 font-sans">{bar.label}</td>
                      <td className="py-1.5 text-right tabular-nums">{bar.raw}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>
        </article>

        {/* STAGE 02 · CONNECT */}
        <article
          id="stage-02-connect"
          className="story-stage py-16 lg:py-24 border-b border-[var(--rule)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-4 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--brass-text)]">
              02 · CONNECT
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.08] text-[var(--foreground)]">
              12-wallet wash cycle graph
            </h3>
            <div className="border-t border-[var(--rule)] pt-4 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--foreground-muted)]">CYCLE PATH</span>
                <span className="text-[var(--vermilion-text)]">A → B → C → A</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-muted)]">CLUSTER SIZE</span>
                <span className="text-[var(--foreground)] tabular-nums">12 wallets</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-muted)]">BETWEENNESS</span>
                <span className="text-[var(--foreground)] tabular-nums">0.842</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule)] font-mono text-xs uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
              <span>TOPOLOGY GRAPH · WAL-9821 CLUSTER</span>
              <div className="flex items-center gap-4 text-xs">
                <span className="text-[var(--vermilion-text)]">― WASH CYCLE</span>
                <span className="text-[var(--verdigris-text)]">● RELAY / AGENT</span>
                <span className="text-[var(--foreground-muted)]">○ PEER NODE</span>
              </div>
            </div>

            <div className="bg-[var(--background)] border border-[var(--rule)] p-3 overflow-x-auto">
              <svg
                viewBox="0 0 510 300"
                className="w-full h-auto min-w-[420px]"
                role="img"
                aria-label="12-wallet mule cluster topology highlighting cycle A to B to C to A in vermilion"
              >
                <defs>
                  <marker
                    id="arrow-vermilion"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--vermilion)" />
                  </marker>
                </defs>

                {/* Benign / baseline edges first */}
                {GRAPH_EDGES.filter((e) => !e.cycle).map((edge, idx) => {
                  const s = nodeMap[edge.from];
                  const t = nodeMap[edge.to];
                  return (
                    <line
                      key={`base-${idx}`}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke="var(--rule)"
                      strokeWidth="1.25"
                    />
                  );
                })}

                {/* Vermilion wash-cycle edges A -> B -> C -> A */}
                {GRAPH_EDGES.filter((e) => e.cycle).map((edge) => {
                  const s = nodeMap[edge.from];
                  const t = nodeMap[edge.to];
                  const mx = (s.x + t.x) / 2;
                  const my = (s.y + t.y) / 2;
                  return (
                    <g
                      key={`${edge.from}-${edge.to}`}
                      id={edge.citation ? `citation-${edge.citation}` : undefined}
                      data-citation-id={edge.citation}
                    >
                      <line
                        x1={s.x}
                        y1={s.y}
                        x2={t.x}
                        y2={t.y}
                        stroke="var(--vermilion)"
                        strokeWidth="2.25"
                        markerEnd="url(#arrow-vermilion)"
                        className="story-cycle-edge"
                      />
                      <rect
                        x={mx - 26}
                        y={my - 9}
                        width="52"
                        height="16"
                        fill="var(--background)"
                        stroke="var(--vermilion)"
                        strokeWidth="1"
                      />
                      <text
                        x={mx}
                        y={my + 2}
                        textAnchor="middle"
                        fill="var(--bone)"
                        fontSize="9"
                        fontFamily="var(--font-mono)"
                      >
                        {edge.from}→{edge.to}
                      </text>
                    </g>
                  );
                })}

                {/* Nodes */}
                {CLUSTER_NODES.map((node) => (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <circle
                      r={node.cycle ? 13 : 8}
                      fill="var(--ink-2)"
                      stroke={node.cycle ? "var(--vermilion)" : "var(--verdigris)"}
                      strokeWidth={node.cycle ? 2 : 1.25}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill={node.cycle ? "var(--vermilion)" : "var(--bone)"}
                      fontSize={node.cycle ? "10" : "8"}
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      {node.id}
                    </text>
                    <text
                      y={node.cycle ? 25 : 19}
                      textAnchor="middle"
                      fill="var(--bone-dim)"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {node.cycle ? node.label : node.id}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <details className="pt-1">
              <summary className="font-mono text-xs text-[var(--foreground-muted)] cursor-pointer hover:text-[var(--foreground)]">
                View 12-wallet transfer ledger fallback
              </summary>
              <table className="mt-2 w-full border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--rule)] text-xs uppercase text-[var(--foreground-muted)]">
                    <th className="py-1.5 text-left">Edge</th>
                    <th className="py-1.5 text-left">Classification</th>
                    <th className="py-1.5 text-right">Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule)]">
                  {GRAPH_EDGES.map((e, i) => (
                    <tr key={i}>
                      <td className="py-1">{e.from} → {e.to}</td>
                      <td className={`py-1 ${e.cycle ? "text-[var(--vermilion-text)]" : "text-[var(--foreground-muted)]"}`}>
                        {e.cycle ? "◆ Wash Cycle" : "Cluster Peer"}
                      </td>
                      <td className="py-1 text-right tabular-nums">{e.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>
        </article>

        {/* STAGE 03 · INVESTIGATE */}
        <article
          id="stage-03-investigate"
          className="story-stage py-16 lg:py-24 border-b border-[var(--rule)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-4 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--brass-text)]">
              03 · INVESTIGATE
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.08] text-[var(--foreground)]">
              Citation-locked AI dossier
            </h3>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs">
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5 text-[var(--verdigris-text)]">Local Ollama VPC</span>
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5">Read-Only MCP</span>
            </div>
          </div>

          <div className="lg:col-span-8 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule)] font-mono text-xs uppercase tracking-[0.06em]">
              <span className="text-[var(--foreground)]">
                CASE FILE NG-SAR-982173 · DRAFT SUMMARY
              </span>
              <span className="text-[var(--brass-text)]">ADVISORY · NO FREEZE AUTHORITY</span>
            </div>

            <div className="space-y-3 text-sm leading-[1.6] text-[var(--foreground)] max-w-[68ch]">
              <p>
                Transaction{" "}
                <span className="font-mono text-xs">TXN-982173</span> disbursed{" "}
                <span className="font-mono text-xs">৳18,700.00</span> from
                account holder{" "}
                <span className="font-bengali font-semibold">আরিফ হোসেন</span>{" "}
                (Arif Hossain), representing a{" "}
                <span className="font-mono text-xs text-[var(--vermilion-text)]">
                  15.1× surge
                </span>{" "}
                above the customer&apos;s 30-day rolling median{" "}
                <CitationChip
                  code="S1"
                  label="Amount vs 30-day median"
                  onCite={(c) => scrollAndHighlightCitation(c, `footnote-${c}`)}
                />
                .
              </p>
              <p>
                Authentication occurred at 02:13 BST from hardware fingerprint{" "}
                <span className="font-mono text-xs">DEV-8821</span> in Sylhet
                with zero prior session history on the account{" "}
                <CitationChip
                  code="S2"
                  label="Unseen hardware device"
                  onCite={(c) => scrollAndHighlightCitation(c, `footnote-${c}`)}
                />
                .
              </p>
              <p>
                Post-disbursement traversal places recipient wallet{" "}
                <span className="font-mono text-xs">WAL-4410</span> inside a
                12-wallet cash-out ring exhibiting closed cyclic return{" "}
                <span className="font-mono text-xs">A → B → C → A</span>{" "}
                consistent with rapid layering under FATF Recommendation 10{" "}
                <CitationChip
                  code="G3"
                  label="Directed mule cycle"
                  onCite={(c) => scrollAndHighlightCitation(c, `footnote-${c}`)}
                />
                .
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--rule)] space-y-2">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                EVIDENTIARY FOOTNOTES
              </div>
              <ol className="divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--background)]">
                {FOOTNOTES.map((fn) => (
                  <li
                    key={fn.id}
                    id={`footnote-${fn.id}`}
                    data-citation-id={fn.id}
                    className="px-3.5 py-2.5 flex items-start gap-3 text-xs rounded-lg"
                  >
                    <span className="font-mono text-xs text-[var(--brass-text)] shrink-0">
                      [{fn.id}]
                    </span>
                    <div>
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)] block">
                        {fn.source}
                      </span>
                      <span className="text-[var(--foreground)]">{fn.detail}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </article>

        {/* STAGE 04 · DECIDE */}
        <article
          id="stage-04-decide"
          className="story-stage pt-16 lg:pt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-4 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--brass-text)]">
              04 · DECIDE
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.08] text-[var(--foreground)]">
              4-Eyes countersign &amp; SHA-256 seal
            </h3>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs">
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5 text-[var(--brass-text)]">No Auto-Freeze</span>
              <span className="border border-[var(--rule)] bg-[var(--card-bg)] px-2 py-0.5">WORM Audit Chain</span>
            </div>
          </div>

          <div className="lg:col-span-8 border border-[var(--rule)] bg-[var(--card-bg)] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--rule)]">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                  AUTHORIZATION RECORD · FOUR-EYES
                </div>
                <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5">
                  Reyazul Islam — Principal MLRO &amp; Compliance Officer
                </div>
                <div className="font-mono text-xs text-[var(--foreground-muted)] mt-0.5 tabular-nums">
                  Disposition: HOLD WAL-9821 · File BFIU STR within 24h · 2026-12-15 02:14:19 UTC
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStamped((s) => !s)}
                className={`px-3.5 py-2 rounded-lg font-mono text-xs uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                  stamped
                    ? "bg-[var(--brass)] border-[var(--brass)] text-[var(--ink)] font-medium"
                    : "bg-[var(--background)] border-[var(--rule)] text-[var(--brass-text)]"
                }`}
              >
                {stamped ? "COUNTERSIGNED · MLRO SEAL" : "CLICK TO COUNTERSIGN"}
              </button>
            </div>

            <div className="border border-[var(--rule)] bg-[var(--background)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                  APPEND-ONLY AUDIT LEDGER ROW #48,291
                </span>
                <button
                  type="button"
                  onClick={handleVerifyHash}
                  className="px-2.5 py-1 border border-[var(--brass)] text-[var(--brass-text)] font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-[var(--brass)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                >
                  Verify integrity
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 font-mono text-xs pt-2 border-t border-[var(--rule)]">
                <div className="sm:col-span-5">
                  <span className="block text-xs text-[var(--foreground-muted)] uppercase">
                    PREVIOUS HASH
                  </span>
                  <span className="text-[var(--foreground-muted)] tabular-nums">
                    {truncateHash(PREV_HASH, 12, 8)}
                  </span>
                </div>
                <div className="sm:col-span-5">
                  <span className="block text-xs text-[var(--foreground-muted)] uppercase">
                    ENTRY SHA-256 DIGEST
                  </span>
                  <span className="text-[var(--foreground)] tabular-nums">
                    {truncateHash(verifiedHash, 12, 8)}
                  </span>
                </div>
                <div className="sm:col-span-2 sm:text-right">
                  <span className="block text-xs text-[var(--foreground-muted)] uppercase">
                    STATE
                  </span>
                  <span className="text-[var(--verdigris-text)]">
                    {hashChecked ? "✓ RECOMPUTED" : "✓ SEALED"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
