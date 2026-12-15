"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { ArrowRight } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface StageSpec {
  id: string;
  step: string;
  title: string;
  metric: string;
  metricLabel: string;
  summary: string;
  details: string[];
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
    metricLabel: "p95 inference across 38 features",
    summary:
      "LightGBM, HistGB, ExtraTrees, and IsolationForest evaluate real-time events against calibrated behavioral distributions.",
    details: [
      "38 normalized temporal & velocity features",
      "Inline TreeSHAP attribution weights computed per call",
    ],
    targetYaw: -0.45,
    targetPitch: 0.28,
    targetZoom: 11.2,
    plateTiltX: 4,
    plateTiltY: -6,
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
      "Multi-entity graph resolution links accounts, payment channels, and hardware sessions in three-dimensional cluster space.",
    details: [
      "Louvain modularity & Tarjan cycle detection",
      "Temporal decay weighting across multi-rail edges",
    ],
    targetYaw: 0.55,
    targetPitch: 0.42,
    targetZoom: 9.4,
    plateTiltX: -3,
    plateTiltY: 5,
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
    details: [
      "RBAC Maker-Checker workflow state machine",
      "BFIU STR & FATF Rec. 10/16 compliant exports",
    ],
    targetYaw: 1.35,
    targetPitch: 0.18,
    targetZoom: 10.4,
    plateTiltX: 2,
    plateTiltY: -3,
    href: "/demo",
    cta: "Request institutional demo",
  },
];

// Deterministic architectural 3D topology nodes (abstract infrastructure model)
const GRAPH_NODES: Array<{ pos: [number, number, number]; accent: boolean; scale: number }> = [
  { pos: [-3.2, 1.3, 0.8], accent: true, scale: 1.3 },
  { pos: [-3.6, -0.4, -1.1], accent: false, scale: 0.8 },
  { pos: [-2.7, -1.2, 1.4], accent: false, scale: 0.75 },
  { pos: [-2.4, 0.3, -1.8], accent: false, scale: 0.7 },
  { pos: [-0.8, 1.6, -0.4], accent: true, scale: 1.4 },
  { pos: [0.4, -0.2, 1.6], accent: true, scale: 1.4 },
  { pos: [1.1, 1.2, -1.5], accent: true, scale: 1.35 },
  { pos: [0.0, -1.7, -0.7], accent: false, scale: 0.85 },
  { pos: [-1.1, -0.6, 1.9], accent: false, scale: 0.75 },
  { pos: [0.6, 2.0, 1.2], accent: false, scale: 0.7 },
  { pos: [3.1, 0.8, 0.6], accent: true, scale: 1.25 },
  { pos: [3.4, -1.0, -0.9], accent: false, scale: 0.9 },
  { pos: [2.8, 1.7, -1.2], accent: false, scale: 0.75 },
  { pos: [2.6, -1.5, 1.4], accent: false, scale: 0.7 },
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

  const [activeStage, setActiveStage] = useState<number>(0);
  const [scrollRatio, setScrollRatio] = useState<number>(0);
  const [mouseOffset, setMouseOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [webglFallback, setWebglFallback] = useState<boolean>(false);

  const targetStateRef = useRef({
    yaw: STAGES[0].targetYaw,
    pitch: STAGES[0].targetPitch,
    zoom: STAGES[0].targetZoom,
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
      const height = Math.max(360, host.clientHeight);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      host.innerHTML = "";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

      const root = new THREE.Group();
      scene.add(root);

      const ringGeo = new THREE.RingGeometry(2.65, 2.68, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xf2efea : 0x111113,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
      });
      const ring1 = new THREE.Mesh(ringGeo, ringMat);
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = -1.9;
      root.add(ring1);

      const outerGeo = new THREE.RingGeometry(4.15, 4.17, 96);
      const outerMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xf2efea : 0x111113,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
      });
      const ring2 = new THREE.Mesh(outerGeo, outerMat);
      ring2.rotation.x = Math.PI / 2;
      ring2.position.y = -1.9;
      root.add(ring2);

      const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);
      const alertNodeMat = new THREE.MeshBasicMaterial({ color: 0xe85d3f });
      const normalNodeMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0xf2efea : 0x111113,
        transparent: true,
        opacity: 0.72,
      });

      const nodeMeshes: THREE.Mesh[] = [];
      GRAPH_NODES.forEach((n) => {
        const m = new THREE.Mesh(nodeGeo, n.accent ? alertNodeMat : normalNodeMat);
        m.position.set(n.pos[0], n.pos[1], n.pos[2]);
        m.scale.setScalar(n.scale);
        root.add(m);
        nodeMeshes.push(m);
      });

      const haloGeo = new THREE.RingGeometry(0.24, 0.27, 24);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xe85d3f,
        transparent: true,
        opacity: 0.45,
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
        color: 0xe85d3f,
        transparent: true,
        opacity: 0.82,
      });
      const normalLineMat = new THREE.LineBasicMaterial({
        color: isDark ? 0x8e8a84 : 0x6e6a63,
        transparent: true,
        opacity: 0.28,
      });

      GRAPH_EDGES.forEach(([a, b, isAccent]) => {
        const p1 = new THREE.Vector3(...GRAPH_NODES[a].pos);
        const p2 = new THREE.Vector3(...GRAPH_NODES[b].pos);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        mid.y += isAccent ? 0.35 : -0.15;
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(20));
        root.add(new THREE.Line(lineGeo, isAccent ? alertLineMat : normalLineMat));
      });

      const packetGeo = new THREE.SphereGeometry(0.065, 10, 10);
      const packetMat = new THREE.MeshBasicMaterial({ color: 0xe85d3f });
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

      let curYaw = STAGES[0].targetYaw;
      let curPitch = STAGES[0].targetPitch;
      let curZoom = STAGES[0].targetZoom;

      const onResize = () => {
        if (!host || !renderer) return;
        const w = Math.max(300, host.clientWidth);
        const h = Math.max(360, host.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(host);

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

        const desiredYaw = target.yaw + target.scroll * 1.1 + target.mouseX * 0.25;
        const desiredPitch = target.pitch + target.mouseY * 0.16;
        curYaw += (desiredYaw - curYaw) * 0.06;
        curPitch += (desiredPitch - curPitch) * 0.06;
        curZoom += (target.zoom - curZoom) * 0.06;

        camera.position.x = Math.sin(curYaw) * Math.cos(curPitch) * curZoom;
        camera.position.y = Math.sin(curPitch) * curZoom + 0.4;
        camera.position.z = Math.cos(curYaw) * Math.cos(curPitch) * curZoom;
        camera.lookAt(0, 0.1, 0);

        if (!prefersReduced) {
          root.rotation.y = Math.sin(t * 0.18) * 0.06;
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

  const handleStageSelect = (idx: number) => {
    setActiveStage(idx);
    targetStateRef.current.yaw = STAGES[idx].targetYaw;
    targetStateRef.current.pitch = STAGES[idx].targetPitch;
    targetStateRef.current.zoom = STAGES[idx].targetZoom;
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
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <span className="font-mono text-xs text-[var(--accent-primary)]">
                  System pipeline · {Math.round(scrollRatio * 100)}%
                </span>
                <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[var(--foreground)]">
                  Three spatial planes from ingest to seal
                </h2>
              </div>

              <div className="rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] divide-y divide-[var(--rule)] overflow-hidden">
                {STAGES.map((st, idx) => {
                  const isActive = idx === activeStage;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleStageSelect(idx)}
                      className={`w-full px-5 py-4 text-left transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[var(--background-tertiary)] shadow-[inset_2px_0_0_var(--accent-primary)]"
                          : "hover:bg-[var(--surface-hover)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-[var(--accent-primary)]">
                            {st.step}
                          </span>
                          <span className="text-sm font-medium text-[var(--foreground)]">
                            {st.title}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                          {st.metric}
                        </span>
                      </div>

                      {isActive && (
                        <div className="mt-2.5 pl-7 space-y-2">
                          <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                            {st.summary}
                          </p>
                          <Link
                            href={st.href}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--foreground)] hover:text-[var(--accent-primary)] transition-colors"
                          >
                            <span>{st.cta}</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </Link>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative h-[440px] sm:h-[520px] rounded-xl border border-[var(--rule)] bg-[var(--card-bg)] overflow-hidden"
              >
                {!webglFallback ? (
                  <div
                    ref={canvasHostRef}
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-[var(--foreground-muted)]">
                    3D Architecture Preview ({stage.title})
                  </div>
                )}

                <div className="relative z-10 px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--background)]/80 backdrop-blur-xs flex items-center justify-between text-xs font-mono pointer-events-none">
                  <span className="text-[var(--foreground)]">
                    Stage {stage.step} · {stage.title}
                  </span>
                  <span className="text-[var(--foreground-muted)]">
                    Scroll &amp; cursor interactive
                  </span>
                </div>

                <div
                  className="absolute bottom-5 left-5 right-5 sm:right-auto sm:w-[390px] z-10 rounded-xl border border-[var(--rule)] bg-[var(--background)]/92 backdrop-blur-sm p-4 space-y-2.5 transition-transform duration-300 pointer-events-none"
                  style={{
                    transform: `perspective(1200px) rotateX(${(
                      stage.plateTiltX -
                      mouseOffset.y * 4
                    ).toFixed(2)}deg) rotateY(${(stage.plateTiltY + mouseOffset.x * 5).toFixed(
                      2
                    )}deg)`,
                  }}
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2">
                    <span className="font-display text-2xl font-medium text-[var(--foreground)] tabular-nums">
                      {stage.metric}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                      {stage.metricLabel}
                    </span>
                  </div>
                  <ul className="space-y-1 text-xs text-[var(--foreground-muted)] font-mono">
                    {stage.details.map((d) => (
                      <li key={d} className="truncate">
                        {d}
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
