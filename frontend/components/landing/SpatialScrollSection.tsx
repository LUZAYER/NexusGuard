"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface StageMetric {
  label: string;
  value: string;
}

interface TelemetryBar {
  label: string;
  value: string;
  pct: number;
}

interface StageSpec {
  id: string;
  step: string;
  title: string;
  metric: string;
  metricLabel: string;
  summary: string;
  pipelineFlow: string;
  guarantee: string;
  metrics: StageMetric[];
  telemetryBars: TelemetryBar[];
  details: string[];
  nodeLabels: [string, string, string, string];
  accentCss: string;
  accentHex: number;
  targetYaw: number;
  targetPitch: number;
  targetZoom: number;
  plateTiltX: number;
  plateTiltY: number;
  href: string;
  cta: string;
}

const STAGES: StageSpec[] = [
  {
    id: "vector",
    step: "01",
    title: "Tabular ML Scoring Plane",
    metric: "14.8 ms",
    metricLabel: "p95 inference · 38 features",
    summary:
      "Calibrated gradient-boosted trees and outlier detectors score payment streams in parallel prior to ledger settlement.",
    pipelineFlow: "Ingest Stream → LightGBM + HistGB → Score + TreeSHAP",
    guarantee: "Stateless worker pool · Zero PII cached in memory",
    metrics: [
      { label: "Ensemble AUC", value: "0.9981" },
      { label: "Precision", value: "0.9886" },
      { label: "Throughput", value: "10k+ TPS" },
    ],
    telemetryBars: [
      { label: "LightGBM Risk Core", value: "0.9981 AUC", pct: 97 },
      { label: "HistGB + ExtraTrees", value: "0.9886 prec", pct: 92 },
      { label: "Isolation Forest", value: "Robust outlier", pct: 85 },
    ],
    details: [
      "38 normalized velocity, device, and baseline deviation signals",
      "Inline TreeSHAP attribution weights computed per inference call",
    ],
    nodeLabels: ["INGEST GATE", "ENSEMBLE ML", "TREESHAP", "RISK SCORE"],
    accentCss: "#F06449",
    accentHex: 0xf06449,
    targetYaw: -0.42,
    targetPitch: 0.28,
    targetZoom: 11.4,
    plateTiltX: 3.5,
    plateTiltY: -5,
    href: "/evals",
    cta: "View system benchmarks",
  },
  {
    id: "graph",
    step: "02",
    title: "Relational Graph Lattice",
    metric: "4-Hop",
    metricLabel: "directed counterparty traversal",
    summary:
      "Multi-entity graph resolution links accounts, payment rails, and shared hardware sessions to isolate structural rings.",
    pipelineFlow: "Entity Seed → 4-Hop Adjacency → Louvain + Tarjan SCC",
    guarantee: "Temporal edge decay across multi-rail transfers",
    metrics: [
      { label: "Complexity", value: "O(E log V)" },
      { label: "Community", value: "Louvain" },
      { label: "Traversal SLA", value: "< 18 ms" },
    ],
    telemetryBars: [
      { label: "Multi-Rail Adjacency", value: "4-hop depth", pct: 95 },
      { label: "Tarjan SCC Cycles", value: "Deterministic", pct: 91 },
      { label: "Hardware Session Links", value: "Salted SHA", pct: 88 },
    ],
    details: [
      "Weighted modularity community isolation across wallet topologies",
      "Identifies cyclical pass-through relays and shared terminal clusters",
    ],
    nodeLabels: ["SEED ENTITY", "RAIL LINK", "CLUSTER HUB", "CYCLE CHECK"],
    accentCss: "#38BDF8",
    accentHex: 0x38bdf8,
    targetYaw: 0.52,
    targetPitch: 0.38,
    targetZoom: 9.8,
    plateTiltX: -2.5,
    plateTiltY: 4.5,
    href: "/docs",
    cta: "Read graph architecture",
  },
  {
    id: "seal",
    step: "03",
    title: "Cryptographic Custody Vault",
    metric: "SHA-256",
    metricLabel: "dual-control BFIU audit ledger",
    summary:
      "Authorized analyst dispositions require independent second-officer verification and seal into a verifiable hash chain.",
    pipelineFlow: "Analyst Brief → 2nd-Officer Signoff → SHA-256 Chain",
    guarantee: "BFIU STR & FATF Rec. 10/16 compliant export",
    metrics: [
      { label: "Custody Rule", value: "4-Eyes RBAC" },
      { label: "Reporting", value: "goAML ready" },
      { label: "Ledger Chain", value: "Immutable" },
    ],
    telemetryBars: [
      { label: "Maker-Checker Custody", value: "Dual signoff", pct: 98 },
      { label: "Citation-Linked Dossier", value: "EN / বাংলা", pct: 94 },
      { label: "Chained Digest Seal", value: "SHA-256 link", pct: 100 },
    ],
    details: [
      "Prev -> Entry cryptographic hash chaining prevents silent edits",
      "Role-scoped JWT authorization separates proposal from signoff",
    ],
    nodeLabels: ["DOSSIER GEN", "MAKER GATE", "4-EYES SIGN", "SHA-256 SEAL"],
    accentCss: "#34D399",
    accentHex: 0x34d399,
    targetYaw: 1.28,
    targetPitch: 0.22,
    targetZoom: 10.6,
    plateTiltX: 2,
    plateTiltY: -3,
    href: "/demo",
    cta: "Request institutional demo",
  },
];

// Architectural 3D lattice nodes (indices 0, 4, 5, 10 host projected semantic callout labels)
const GRAPH_NODES: Array<{ pos: [number, number, number]; accent: boolean; scale: number; calloutIdx?: number }> = [
  { pos: [-3.1, 1.35, 0.7], accent: true, scale: 1.3, calloutIdx: 0 },
  { pos: [-3.5, -0.35, -1.1], accent: false, scale: 0.8 },
  { pos: [-2.6, -1.1, 1.4], accent: false, scale: 0.75 },
  { pos: [-2.3, 0.35, -1.7], accent: false, scale: 0.7 },
  { pos: [-0.75, 1.65, -0.35], accent: true, scale: 1.45, calloutIdx: 1 },
  { pos: [0.45, 0.25, 1.55], accent: true, scale: 1.4, calloutIdx: 2 },
  { pos: [1.15, 1.25, -1.45], accent: true, scale: 1.35 },
  { pos: [0.05, -1.45, -0.65], accent: false, scale: 0.85 },
  { pos: [-1.05, -0.5, 1.85], accent: false, scale: 0.75 },
  { pos: [0.65, 2.05, 1.15], accent: false, scale: 0.7 },
  { pos: [3.05, 0.9, 0.55], accent: true, scale: 1.3, calloutIdx: 3 },
  { pos: [3.35, -0.95, -0.9], accent: false, scale: 0.9 },
  { pos: [2.75, 1.75, -1.2], accent: false, scale: 0.75 },
  { pos: [2.55, -1.35, 1.35], accent: false, scale: 0.7 },
];

const GRAPH_EDGES: Array<[number, number, boolean]> = [
  [0, 4, true],
  [4, 5, true],
  [5, 6, true],
  [6, 4, true],
  [5, 10, true],
  [1, 4, false],
  [1, 8, false],
  [2, 8, false],
  [3, 4, false],
  [3, 7, false],
  [7, 5, false],
  [8, 5, false],
  [9, 4, false],
  [9, 6, false],
  [6, 12, false],
  [5, 11, false],
  [7, 13, false],
  [10, 11, false],
];

export default function SpatialScrollSection() {
  const { isDark } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);

  const [activeStage, setActiveStage] = useState<number>(0);
  const [scrollRatio, setScrollRatio] = useState<number>(0);
  const [mouseOffset, setMouseOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [webglFallback, setWebglFallback] = useState<boolean>(false);

  const targetStateRef = useRef({
    yaw: STAGES[0].targetYaw,
    pitch: STAGES[0].targetPitch,
    zoom: STAGES[0].targetZoom,
    accentHex: STAGES[0].accentHex,
    scroll: 0,
    mouseX: 0,
    mouseY: 0,
    isDark,
  });

  useEffect(() => {
    targetStateRef.current.isDark = isDark;
  }, [isDark]);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      setScrollRatio(raw);
      const idx = raw < 0.34 ? 0 : raw < 0.68 ? 1 : 2;
      setActiveStage(idx);
      targetStateRef.current.scroll = raw;
      targetStateRef.current.yaw = STAGES[idx].targetYaw;
      targetStateRef.current.pitch = STAGES[idx].targetPitch;
      targetStateRef.current.zoom = STAGES[idx].targetZoom;
      targetStateRef.current.accentHex = STAGES[idx].accentHex;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      const width = Math.max(300, host.clientWidth);
      const height = Math.max(380, host.clientHeight);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      host.innerHTML = "";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

      const root = new THREE.Group();
      root.position.y = 0.88; // Keep 3D lattice framed cleanly above the bottom HUD plate
      scene.add(root);

      // Subtle architectural wireframe core shell around central hub
      const coreGeo = new THREE.IcosahedronGeometry(0.95, 0);
      const coreMat = new THREE.MeshBasicMaterial({
        color: STAGES[0].accentHex,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      });
      const coreShell = new THREE.Mesh(coreGeo, coreMat);
      coreShell.position.set(0, 0.4, 0.1);
      root.add(coreShell);

      // Concentric ground rings + grid floor
      const ringGeo = new THREE.RingGeometry(2.65, 2.68, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xf2efea : 0x111113,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      });
      const ring1 = new THREE.Mesh(ringGeo, ringMat);
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = -1.9;
      root.add(ring1);

      const outerGeo = new THREE.RingGeometry(4.15, 4.18, 96);
      const outerMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xf2efea : 0x111113,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
      });
      const ring2 = new THREE.Mesh(outerGeo, outerMat);
      ring2.rotation.x = Math.PI / 2;
      ring2.position.y = -1.9;
      root.add(ring2);

      const gridHelper = new THREE.GridHelper(11, 22, 0x8e8a84, 0x8e8a84);
      gridHelper.position.y = -1.92;
      const gridMat = gridHelper.material as THREE.Material;
      gridMat.transparent = true;
      gridMat.opacity = 0.15;
      root.add(gridHelper);

      const nodeGeo = new THREE.OctahedronGeometry(0.17, 0);
      const alertNodeMat = new THREE.MeshBasicMaterial({ color: STAGES[0].accentHex });
      const normalNodeMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xf2efea : 0x111113,
        transparent: true,
        opacity: 0.72,
      });

      const nodeMeshes: THREE.Mesh[] = [];
      const calloutMeshes: Array<{ idx: number; mesh: THREE.Mesh }> = [];
      const stemMat = new THREE.LineBasicMaterial({
        color: isDark ? 0x8e8a84 : 0x6e6a63,
        transparent: true,
        opacity: 0.22,
      });

      GRAPH_NODES.forEach((n) => {
        const m = new THREE.Mesh(nodeGeo, n.accent ? alertNodeMat : normalNodeMat);
        m.position.set(n.pos[0], n.pos[1], n.pos[2]);
        m.scale.setScalar(n.scale);
        root.add(m);
        nodeMeshes.push(m);

        if (typeof n.calloutIdx === "number") {
          calloutMeshes.push({ idx: n.calloutIdx, mesh: m });
          // Vertical altitude stem dropping from node down to reference grid
          const stemGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(n.pos[0], n.pos[1], n.pos[2]),
            new THREE.Vector3(n.pos[0], -1.91, n.pos[2]),
          ]);
          root.add(new THREE.Line(stemGeo, stemMat));
        }
      });

      const haloGeo = new THREE.RingGeometry(0.25, 0.29, 28);
      const haloMat = new THREE.MeshBasicMaterial({
        color: STAGES[0].accentHex,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      });
      const halos: THREE.Mesh[] = [];
      GRAPH_NODES.forEach((n) => {
        if (!n.accent) return;
        const h = new THREE.Mesh(haloGeo, haloMat);
        h.position.set(n.pos[0], n.pos[1], n.pos[2]);
        root.add(h);
        halos.push(h);
      });

      const alertLineMat = new THREE.LineBasicMaterial({
        color: STAGES[0].accentHex,
        transparent: true,
        opacity: 0.85,
      });
      const normalLineMat = new THREE.LineBasicMaterial({
        color: isDark ? 0x8e8a84 : 0x6e6a63,
        transparent: true,
        opacity: 0.3,
      });

      GRAPH_EDGES.forEach(([a, b, isAccent]) => {
        const p1 = new THREE.Vector3(...GRAPH_NODES[a].pos);
        const p2 = new THREE.Vector3(...GRAPH_NODES[b].pos);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        mid.y += isAccent ? 0.35 : -0.15;
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(22));
        root.add(new THREE.Line(lineGeo, isAccent ? alertLineMat : normalLineMat));
      });

      const packetGeo = new THREE.SphereGeometry(0.07, 10, 10);
      const packetMat = new THREE.MeshBasicMaterial({ color: STAGES[0].accentHex });
      const alertCurves = GRAPH_EDGES.filter((e) => e[2]).map(([a, b]) => {
        const p1 = new THREE.Vector3(...GRAPH_NODES[a].pos);
        const p2 = new THREE.Vector3(...GRAPH_NODES[b].pos);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        mid.y += 0.35;
        return new THREE.QuadraticBezierCurve3(p1, mid, p2);
      });
      const packets = alertCurves.map(() => {
        const mesh = new THREE.Mesh(packetGeo, packetMat);
        root.add(mesh);
        return mesh;
      });

      const curColor = new THREE.Color(STAGES[0].accentHex);
      const desiredColor = new THREE.Color(STAGES[0].accentHex);

      let curYaw = STAGES[0].targetYaw;
      let curPitch = STAGES[0].targetPitch;
      let curZoom = STAGES[0].targetZoom;

      let canvasW = width;
      let canvasH = height;

      const onResize = () => {
        if (!host || !renderer) return;
        canvasW = Math.max(300, host.clientWidth);
        canvasH = Math.max(380, host.clientHeight);
        camera.aspect = canvasW / canvasH;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasW, canvasH);
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(host);

      const projVec = new THREE.Vector3();
      const start = performance.now();

      const renderLoop = (now: number) => {
        const t = (now - start) * 0.001;
        const target = targetStateRef.current;

        const themeFg = target.isDark ? 0xf2efea : 0x111113;
        const themeLine = target.isDark ? 0x8e8a84 : 0x6e6a63;
        normalNodeMat.color.setHex(themeFg);
        ringMat.color.setHex(themeFg);
        outerMat.color.setHex(themeFg);
        normalLineMat.color.setHex(themeLine);
        stemMat.color.setHex(themeLine);

        desiredColor.setHex(target.accentHex);
        curColor.lerp(desiredColor, 0.16);
        alertNodeMat.color.copy(curColor);
        haloMat.color.copy(curColor);
        alertLineMat.color.copy(curColor);
        packetMat.color.copy(curColor);
        coreMat.color.copy(curColor);

        const desiredYaw = target.yaw + target.scroll * 1.1 + target.mouseX * 0.25;
        const desiredPitch = target.pitch + target.mouseY * 0.16;
        curYaw += (desiredYaw - curYaw) * 0.06;
        curPitch += (desiredPitch - curPitch) * 0.06;
        curZoom += (target.zoom - curZoom) * 0.06;

        camera.position.x = Math.sin(curYaw) * Math.cos(curPitch) * curZoom;
        camera.position.y = Math.sin(curPitch) * curZoom + 0.45;
        camera.position.z = Math.cos(curYaw) * Math.cos(curPitch) * curZoom;
        camera.lookAt(0, 0.1, 0);

        if (!prefersReduced) {
          root.rotation.y = Math.sin(t * 0.18) * 0.06;
          coreShell.rotation.y = t * 0.2;
          coreShell.rotation.x = Math.sin(t * 0.15) * 0.15;
          halos.forEach((h) => h.lookAt(camera.position));
          nodeMeshes.forEach((m, idx) => {
            m.rotation.y = t * 0.35 + idx;
          });
          alertCurves.forEach((curve, i) => {
            const u = (t * 0.38 + i * 0.21) % 1;
            const pt = curve.getPointAt(u);
            packets[i].position.copy(pt);
          });
        } else {
          halos.forEach((h) => h.lookAt(camera.position));
        }

        renderer?.render(scene, camera);

        // Update 3D->2D projected semantic callout labels without triggering React re-renders
        root.updateMatrixWorld();
        camera.updateMatrixWorld();
        calloutMeshes.forEach(({ idx, mesh }) => {
          const domEl = calloutRefs.current[idx];
          if (!domEl) return;
          mesh.getWorldPosition(projVec);
          projVec.y += 0.34;
          projVec.project(camera);
          if (projVec.z > 1) {
            domEl.style.opacity = "0";
            return;
          }
          const x = Math.max(64, Math.min(canvasW - 64, (projVec.x * 0.5 + 0.5) * canvasW));
          const maxBottomY = x < 515 ? canvasH - 275 : canvasH - 80;
          const y = Math.max(78, Math.min(maxBottomY, (-projVec.y * 0.5 + 0.5) * canvasH));
          domEl.style.opacity = "1";
          domEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        });

        rafId = requestAnimationFrame(renderLoop);
      };

      rafId = requestAnimationFrame(renderLoop);

      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        renderer?.dispose();
      };
    } catch {
      setWebglFallback(true);
    }
  }, []);

  const stage = STAGES[activeStage] || STAGES[0];
  const pctDisplay = Math.round(scrollRatio * 100);

  const handleStageSelect = (idx: number) => {
    setActiveStage(idx);
    targetStateRef.current.yaw = STAGES[idx].targetYaw;
    targetStateRef.current.pitch = STAGES[idx].targetPitch;
    targetStateRef.current.zoom = STAGES[idx].targetZoom;
    targetStateRef.current.accentHex = STAGES[idx].accentHex;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    targetStateRef.current.mouseX = nx;
    targetStateRef.current.mouseY = ny;
    setMouseOffset({ x: nx, y: ny });
  };

  const handleMouseLeave = () => {
    targetStateRef.current.mouseX = 0;
    targetStateRef.current.mouseY = 0;
    setMouseOffset({ x: 0, y: 0 });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive 3D architectural trace"
      className="relative border-b border-[var(--rule)] bg-[var(--background)] lg:min-h-[165vh]"
    >
      <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] flex items-center py-14 lg:py-0">
        <div className="w-full px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 5 Cols: Rich Pipeline Controls + Stage Telemetry Metrics */}
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span style={{ color: stage.accentCss }} className="font-medium">
                    System pipeline · {pctDisplay}%
                  </span>
                  <span className="text-[var(--foreground-muted)]">
                    Ingest → ML → Graph → Seal
                  </span>
                </div>

                {/* Live pipeline scroll progress indicator */}
                <div className="h-1 w-full rounded-full bg-[var(--rule)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${Math.max(8, pctDisplay)}%`,
                      background: `linear-gradient(90deg, var(--accent-primary), ${stage.accentCss})`,
                    }}
                  />
                </div>

                <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)] pt-1">
                  Three spatial planes from ingest to seal
                </h2>
              </div>

              <div className="rounded-2xl surface-elevated divide-y divide-[var(--rule)] overflow-hidden">
                {STAGES.map((st, idx) => {
                  const isActive = idx === activeStage;
                  return (
                    <div
                      key={st.id}
                      className={`transition-colors ${
                        isActive ? "bg-[var(--background-tertiary)]/90" : "hover:bg-[var(--surface-hover)]"
                      }`}
                      style={
                        isActive ? { boxShadow: `inset 3px 0 0 ${st.accentCss}` } : undefined
                      }
                    >
                      <button
                        type="button"
                        onClick={() => handleStageSelect(idx)}
                        className="w-full px-5 py-4 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="font-mono text-sm font-medium"
                              style={{ color: st.accentCss }}
                            >
                              {st.step}
                            </span>
                            <span className="text-base font-medium text-[var(--foreground)]">
                              {st.title}
                            </span>
                          </div>
                          <span
                            className="font-mono text-xs px-2.5 py-0.5 rounded-full border border-[var(--rule)] bg-[var(--background)] tabular-nums"
                            style={
                              isActive
                                ? { color: st.accentCss, borderColor: `${st.accentCss}55` }
                                : { color: "var(--foreground-muted)" }
                            }
                          >
                            {st.metric}
                          </span>
                        </div>
                      </button>

                      {isActive && (
                        <div className="px-5 pb-5 pl-11 space-y-3.5">
                          <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">
                            {st.summary}
                          </p>

                          {/* Pipeline Flow Chip */}
                          <div className="rounded-lg border border-[var(--rule)] bg-[var(--background)]/80 px-3 py-2 font-mono text-xs text-[var(--foreground)] flex items-center gap-2">
                            <Layers className="w-3.5 h-3.5 shrink-0" style={{ color: st.accentCss }} />
                            <span>{st.pipelineFlow}</span>
                          </div>

                          {/* 3-Column Architectural KPIs */}
                          <div className="grid grid-cols-3 gap-2.5">
                            {st.metrics.map((m) => (
                              <div
                                key={m.label}
                                className="rounded-lg border border-[var(--rule)] bg-[var(--background)] px-3 py-2"
                              >
                                <div className="text-[11px] text-[var(--foreground-muted)]">
                                  {m.label}
                                </div>
                                <div
                                  className="font-mono text-sm font-medium mt-0.5 tabular-nums"
                                  style={{ color: st.accentCss }}
                                >
                                  {m.value}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--verdigris-text)]" />
                              <span>{st.guarantee}</span>
                            </span>

                            <Link
                              href={st.href}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-primary)] transition-colors"
                            >
                              <span>{st.cta}</span>
                              <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 7 Cols: Interactive 3D Viewport + Live Semantic Node Callouts + Telemetry Plate */}
            <div className="lg:col-span-7">
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative h-[500px] sm:h-[580px] rounded-2xl surface-elevated overflow-hidden"
              >
                {/* Ambient stage-tinted spotlight behind 3D canvas */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: `radial-gradient(circle at 55% 42%, ${stage.accentCss}28 0%, transparent 65%)`,
                  }}
                />

                {!webglFallback ? (
                  <div
                    ref={canvasHostRef}
                    className="relative z-[1] w-full h-full"
                    aria-hidden="true"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-[var(--foreground-muted)]">
                    3D Architecture Preview ({stage.title})
                  </div>
                )}

                {/* Projected 3D Architectural Callouts */}
                <div className="pointer-events-none absolute inset-0 z-[5]">
                  {stage.nodeLabels.map((label, idx) => (
                    <div
                      key={idx}
                      ref={(el) => {
                        calloutRefs.current[idx] = el;
                      }}
                      className="absolute top-0 left-0 px-2.5 py-1 rounded-md border border-[var(--card-border-hover)] bg-[var(--background)]/88 backdrop-blur-sm font-mono text-[10px] tracking-wide text-[var(--foreground)] shadow-md whitespace-nowrap transition-opacity duration-200"
                      style={{ opacity: 0 }}
                    >
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full mr-1.5 align-middle"
                        style={{ backgroundColor: stage.accentCss }}
                      />
                      {label}
                    </div>
                  ))}
                </div>

                {/* Top Viewport Status Header */}
                <div className="absolute top-0 left-0 right-0 z-10 px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)]/85 backdrop-blur-md flex flex-wrap items-center justify-between gap-2 text-sm font-mono">
                  <span className="inline-flex items-center gap-2 text-[var(--foreground)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: stage.accentCss,
                        boxShadow: `0 0 10px ${stage.accentCss}`,
                      }}
                    />
                    <span>
                      Stage {stage.step} · {stage.title}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    {STAGES.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleStageSelect(idx)}
                        className={`px-2 py-0.5 rounded text-xs cursor-pointer transition-colors ${
                          idx === activeStage
                            ? "bg-[var(--background-tertiary)] text-[var(--foreground)] border border-[var(--card-border-hover)]"
                            : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {st.step}
                      </button>
                    ))}
                    <span className="hidden sm:inline text-xs text-[var(--foreground-muted)] ml-2">
                      3D Spatial · Interactive
                    </span>
                  </div>
                </div>

                {/* Bottom Informative Floating 3D-Tilt Telemetry HUD (Zero truncation) */}
                <div
                  className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[465px] z-10 rounded-xl border border-[var(--card-border-hover)] bg-[var(--background)]/92 backdrop-blur-md p-4 space-y-2.5 transition-transform duration-300 pointer-events-none"
                  style={{
                    boxShadow: "var(--card-shadow-hover)",
                    transform: `perspective(1200px) rotateX(${(
                      stage.plateTiltX -
                      mouseOffset.y * 3.5
                    ).toFixed(2)}deg) rotateY(${(stage.plateTiltY + mouseOffset.x * 4.5).toFixed(
                      2
                    )}deg)`,
                  }}
                >
                  <div className="flex items-baseline justify-between gap-3 border-b border-[var(--rule)] pb-2.5">
                    <span className="font-display text-3xl font-medium text-[var(--foreground)] tabular-nums">
                      {stage.metric}
                    </span>
                    <span
                      className="font-mono text-xs font-medium"
                      style={{ color: stage.accentCss }}
                    >
                      {stage.metricLabel}
                    </span>
                  </div>

                  {/* Layer Breakdown Bars */}
                  <div className="space-y-2">
                    {stage.telemetryBars.map((bar) => (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-[var(--foreground)]">{bar.label}</span>
                          <span className="text-[var(--foreground-muted)] tabular-nums">
                            {bar.value}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[var(--rule)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${bar.pct}%`,
                              backgroundColor: stage.accentCss,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Clear unwrapped architectural specification lines */}
                  <ul className="space-y-1 text-xs text-[var(--foreground-muted)] font-mono pt-1 border-t border-[var(--rule)]">
                    {stage.details.map((d) => (
                      <li key={d} className="leading-relaxed">
                        • {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
