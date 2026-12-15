import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { fetchNetworkEntity } from "../lib/api";
import type { NetworkGraph } from "../types";
import { RiskBadge, SectionHeader, SkeletonRows, formatBDT } from "./ui";

const FEATURED_ENTITIES = ["WAL-5512", "WAL-8831", "WAL-5E10", "DEV-8821", "CUST-1024"];

export function NetworkView({ initialEntity }: { initialEntity: string }) {
  const [entity, setEntity] = useState(initialEntity || "WAL-5512");
  const [graph, setGraph] = useState<NetworkGraph | null>(null);
  const [selectedNode, setSelectedNode] = useState<NetworkGraph["nodes"][number] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGraph = useCallback(async (ident: string) => {
    setLoading(true);
    setError(null);
    setSelectedNode(null);
    try {
      const g = await fetchNetworkEntity(ident.trim());
      setGraph(g);
      if (g.nodes.length > 0) setSelectedNode(g.nodes[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network cluster query failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const target = initialEntity || "WAL-5512";
    setEntity(target);
    void loadGraph(target);
  }, [initialEntity, loadGraph]);

  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-4">
      <div>
        <div className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[var(--brass)]">
          01 // GRAPH FORENSICS
        </div>
        <h1 className="font-serif-display text-2xl tracking-tight text-[var(--fg)]">
          Syndicate &amp; Mule Topology
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (entity.trim()) void loadGraph(entity);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          placeholder="WAL-5512, DEV-8821, CUST-1024..."
          className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono-data text-xs text-[var(--fg)] rounded-[2px]"
        />
        <button
          type="submit"
          className="bg-[var(--brass)] text-[#0F1311] px-3.5 py-2 font-mono-data text-[10px] uppercase font-semibold flex items-center gap-1 rounded-[2px]"
        >
          <Search className="w-3.5 h-3.5" /> Trace
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {FEATURED_ENTITIES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => {
              setEntity(code);
              void loadGraph(code);
            }}
            className={`border px-2 py-1 font-mono-data text-[10px] rounded-[2px] ${
              entity === code
                ? "border-[var(--brass)] bg-[var(--brass)] text-[#0F1311] font-semibold"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]"
            }`}
          >
            {code}
          </button>
        ))}
      </div>

      {error ? (
        <div className="border border-[var(--vermilion)] bg-[var(--surface)] p-3 font-mono-data text-xs text-[var(--vermilion)]">
          {error}
        </div>
      ) : null}

      {loading ? (
        <SkeletonRows count={4} />
      ) : (
        <>
          <div className="border border-[var(--border)] bg-[var(--surface)] p-2 rounded-[2px]">
            <svg viewBox="0 0 1000 620" className="w-full h-64 bg-[var(--bg)] border border-[var(--border)]">
              {edges.map((edge, idx) => {
                const src = nodeMap.get(edge.source);
                const dst = nodeMap.get(edge.target);
                if (!src || !dst) return null;
                const isTransfer = edge.type === "sent_to";
                return (
                  <line
                    key={`${edge.source}-${edge.target}-${idx}`}
                    x1={src.x}
                    y1={src.y}
                    x2={dst.x}
                    y2={dst.y}
                    stroke={isTransfer ? "#D8431F" : "#4F7F6F"}
                    strokeWidth={isTransfer ? 2 : 1.2}
                    strokeDasharray={isTransfer ? undefined : "4 4"}
                  />
                );
              })}

              {nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const fill =
                  node.risk_score >= 75
                    ? "#D8431F"
                    : node.risk_score >= 50
                      ? "#B79A5B"
                      : "#4F7F6F";
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 16 : 11}
                      fill={fill}
                      stroke={isSelected ? "#E9E4D6" : "#0F1311"}
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <text
                      x={node.x}
                      y={node.y + 24}
                      textAnchor="middle"
                      fill="#E9E4D6"
                      fontSize="16"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.code}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="flex justify-between px-1 pt-2 font-mono-data text-[10px] text-[var(--fg-muted)]">
              <span>{nodes.length} connected entities</span>
              <span>{edges.length} edges traced</span>
            </div>
          </div>

          {selectedNode ? (
            <section>
              <SectionHeader index="02" title="Selected Entity" right={selectedNode.type.toUpperCase()} />
              <div className="border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-data text-sm font-semibold text-[var(--fg)]">
                    {selectedNode.code}
                  </span>
                  <RiskBadge
                    level={
                      selectedNode.risk_score >= 75
                        ? "critical"
                        : selectedNode.risk_score >= 50
                          ? "high"
                          : "low"
                    }
                    score={selectedNode.risk_score}
                  />
                </div>
                <div className="text-xs text-[var(--fg-muted)]">{selectedNode.label}</div>
                <button
                  type="button"
                  onClick={() => {
                    setEntity(selectedNode.code);
                    void loadGraph(selectedNode.code);
                  }}
                  className="mt-1 border border-[var(--brass)] px-3 py-1.5 font-mono-data text-[10px] uppercase text-[var(--brass)] rounded-[2px]"
                >
                  Re-center Cluster on {selectedNode.code}
                </button>
              </div>
            </section>
          ) : null}

          <section>
            <SectionHeader index="03" title="Connected Transfers" />
            <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
              {edges.slice(0, 8).map((ed, idx) => (
                <div key={idx} className="p-2.5 flex items-center justify-between font-mono-data text-[11px]">
                  <span>
                    {ed.source} → {ed.target} ({ed.weight}x)
                  </span>
                  <span className="text-[var(--brass)]">
                    {ed.amount_total > 0 ? formatBDT(ed.amount_total) : ed.type}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
