"use client";

import React, { useEffect, useRef } from "react";

export type ShredStyle = "ink-shred" | "paper-strips" | "diagonal-tear";

export interface InkTransitionTrigger {
  id: number;
  targetTheme: "dark" | "light";
  targetPalette?: string;
  shredStyle?: ShredStyle;
  originX: number;
  originY: number;
  mode?: "overlay-rim" | "full-fallback";
  durationMs?: number;
}

interface InkThemeTransitionProps {
  trigger: InkTransitionTrigger | null;
  onCommitTheme: (targetTheme: "dark" | "light") => void;
  onComplete: () => void;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform vec2 u_origin;
uniform float u_progress;
uniform float u_phase; // 0 = fill fallback, 1 = reveal fallback, 2 = live-view-transition rim splatter
uniform float u_style; // 0 = ink-shred, 1 = paper-strips, 2 = diagonal-tear
uniform float u_time;
uniform vec3 u_inkColor;
uniform vec3 u_edgeTint;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float hash1(float n) {
  return fract(sin(n) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.08 + vec2(2.3, 7.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
  vec2 uvTop = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 p = uvTop * aspect;
  vec2 o = u_origin * aspect;

  float d0 = distance(o, vec2(0.0, 0.0) * aspect);
  float d1 = distance(o, vec2(1.0, 0.0) * aspect);
  float d2 = distance(o, vec2(0.0, 1.0) * aspect);
  float d3 = distance(o, vec2(1.0, 1.0) * aspect);
  float maxDist = max(max(d0, d1), max(d2, d3)) * 1.15;

  vec2 q = p * 3.1 + vec2(u_time * 0.16, -u_time * 0.12);
  float n1 = fbm(q);
  float n2 = fbm(q * 2.6 + vec2(n1 * 1.3));

  float edgePx = 2.0 / max(1.0, u_resolution.y);

  if (u_phase > 1.5) {
    // Live View-Transition synchronized torn ink & splatter halo around the active tear front
    float frontDist = 0.0;
    if (u_style > 0.5 && u_style < 1.5) {
      // Paper strips horizontal comb front
      float colIdx = floor(uvTop.x * 18.0);
      float stagger = mix(0.0, 0.28, hash1(colIdx * 13.7 + 1.1)) + (mod(colIdx, 2.0) * 0.09);
      float stripY = clamp((u_progress * 1.38 - stagger) / 1.0, 0.0, 1.25);
      frontDist = abs(uvTop.y - stripY) + abs(n1) * 0.025;
      float toothEdge = smoothstep(0.055, 0.0, frontDist) * step(0.01, u_progress) * step(u_progress, 0.99);
      vec3 col = mix(u_inkColor, u_edgeTint, 0.65);
      outColor = vec4(col, clamp(toothEdge * 0.85, 0.0, 0.9));
      return;
    }

    float angle = atan(p.y - o.y, p.x - o.x);
    float spikes = sin(angle * 16.0 + n1 * 5.2) * 0.065 + cos(angle * 7.0 - n2 * 4.0) * 0.055;
    float radialPos = distance(p, o);
    float diagPos = (uvTop.x * 0.68 + uvTop.y * 0.32) * aspect.x;
    float baseCoord = u_style > 1.5 ? diagPos : radialPos;
    float front = u_style > 1.5
      ? u_progress * (aspect.x * 1.18) - 0.05
      : u_progress * (maxDist + 0.35) - 0.12;

    float warped = baseCoord + n1 * 0.19 + n2 * 0.11 + spikes;
    float band = abs(warped - front);

    // Organic torn ink fibers + trailing droplets along the tear front
    float maskBand = smoothstep(0.115, 0.005, band);
    float droplets = smoothstep(0.22, 0.02, band) * step(0.28, n2 + 0.14) * 0.82;
    float activeWindow = smoothstep(0.01, 0.07, u_progress) * (1.0 - smoothstep(0.88, 0.99, u_progress));
    float alpha = clamp((maskBand * 0.95 + droplets) * activeWindow, 0.0, 0.96);

    float emberLine = smoothstep(0.028, 0.0, band);
    vec3 col = mix(u_inkColor, u_edgeTint, clamp(emberLine * 0.85 + 0.12, 0.0, 1.0));
    outColor = vec4(col, alpha);
    return;
  }

  // Fallback opaque 2-phase WebGL sweep for browsers without View Transitions
  float angle = atan(p.y - o.y, p.x - o.x);
  float angularTendril = sin(angle * 6.0 + n1 * 4.8) * 0.06 + cos(angle * 11.0 - n2 * 3.8) * 0.04;
  float warpedDist = distance(p, o) + n1 * 0.24 + n2 * 0.13 + angularTendril;
  float threshold = u_progress * (maxDist + 0.42) - 0.18;

  float mask = u_phase < 0.5
    ? 1.0 - smoothstep(threshold - edgePx * 2.5, threshold + edgePx * 2.5, warpedDist)
    : smoothstep(threshold - edgePx * 3.0, threshold + edgePx * 3.0, warpedDist);

  float rim = smoothstep(0.03, 0.0, abs(warpedDist - threshold)) * 0.45;
  vec3 col = mix(u_inkColor, u_edgeTint, rim);
  outColor = vec4(col, clamp(mask, 0.0, 1.0));
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/**
 * Generates GPU-friendly jagged CSS polygon keyframes for ::view-transition-new(root).
 * Gives true single-pass old->new visual shredding across the screen.
 */
export function buildShredClipKeyframes(
  style: ShredStyle,
  originXNorm: number,
  originYNorm: number
): string[] {
  const steps = 18;
  const frames: string[] = [];

  if (style === "paper-strips") {
    const cols = 18;
    const offsets = Array.from({ length: cols }, (_, i) => {
      const seed = Math.abs(Math.sin(i * 19.37 + 0.7));
      return (i % 2 === 0 ? 0.03 : 0.14) + seed * 0.2;
    });

    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const pts: string[] = ["0% 0%"];
      for (let i = 0; i < cols; i++) {
        const x0 = ((i / cols) * 100).toFixed(2);
        const xMid = (((i + 0.5) / cols) * 100).toFixed(2);
        const x1 = (((i + 1) / cols) * 100).toFixed(2);
        const raw = Math.max(0, Math.min(1.06, (p * 1.38 - offsets[i]) * 105));
        const tip = Math.min(106, raw + (i % 2 === 0 ? 4.5 : -2.5));
        pts.push(`${x0}% ${raw.toFixed(2)}%`);
        pts.push(`${xMid}% ${Math.max(0, tip).toFixed(2)}%`);
        pts.push(`${x1}% ${raw.toFixed(2)}%`);
      }
      pts.push("100% 0%");
      frames.push(`polygon(${pts.join(", ")})`);
    }
    return frames;
  }

  if (style === "diagonal-tear") {
    const teeth = 28;
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const sweep = -15 + p * 235; // covers diagonal sum x+y from 0% to 200%
      const pts: string[] = ["0% 0%"];
      for (let i = 0; i <= teeth; i++) {
        const t = i / teeth;
        const n = Math.sin(t * 36 + p * 7) * 5.2 + Math.cos(t * 17) * 3.8;
        const pos = sweep + n;
        const x = Math.max(-5, Math.min(105, pos * t));
        const y = Math.max(-5, Math.min(105, pos * (1 - t)));
        pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
      }
      pts.push("100% 0%");
      // When sweep covers past corner, snap to clean full box at last step
      if (s === steps) {
        frames.push("polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)");
      } else {
        frames.push(`polygon(${pts.join(", ")})`);
      }
    }
    return frames;
  }

  // Default: "ink-shred" organic asymmetric fractal ink & torn paper wave from origin
  const rays = 96;
  const ox = originXNorm * 100;
  const oy = originYNorm * 100;
  const maxCornerDist = Math.max(
    Math.hypot(ox, oy),
    Math.hypot(100 - ox, oy),
    Math.hypot(ox, 100 - oy),
    Math.hypot(100 - ox, 100 - oy)
  );

  for (let s = 0; s <= steps; s++) {
    const p = s / steps;
    if (s === steps) {
      frames.push(
        `polygon(${Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          return `${(ox + Math.cos(a) * 168).toFixed(2)}% ${(oy + Math.sin(a) * 168).toFixed(2)}%`;
        }).join(", ")})`
      );
      break;
    }

    const baseR = p * (maxCornerDist + 36);
    const pts = Array.from({ length: rays }, (_, i) => {
      const a = (i / rays) * Math.PI * 2;
      const harmonic =
        Math.sin(a * 3.0 + p * 2.2) * 11.0 +
        Math.cos(a * 7.0 - p * 3.1) * 7.5 +
        Math.sin(a * 15.0 + 1.4) * 4.5 +
        Math.cos(a * 29.0 - p * 5.0) * 2.4;
      const r = Math.max(0.5, baseR + harmonic * (1 - p * 0.4));
      const x = ox + Math.cos(a) * r;
      const y = oy + Math.sin(a) * r * 1.15;
      return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
    });
    frames.push(`polygon(${pts.join(", ")})`);
  }

  return frames;
}

function getPaletteRgb(palette?: string): [number, number, number] {
  switch (palette) {
    case "sapphire":
      return [56 / 255, 189 / 255, 248 / 255];
    case "emerald":
      return [52 / 255, 211 / 255, 153 / 255];
    case "sovereign":
      return [245 / 255, 158 / 255, 11 / 255];
    default:
      return [232 / 255, 93 / 255, 63 / 255];
  }
}

export const InkThemeTransition: React.FC<InkThemeTransitionProps> = ({
  trigger,
  onCommitTheme,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!trigger) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      if (trigger.mode !== "overlay-rim") {
        onCommitTheme(trigger.targetTheme);
      }
      onComplete();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      if (trigger.mode !== "overlay-rim") {
        onCommitTheme(trigger.targetTheme);
      }
      onComplete();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });

    if (!gl) {
      if (trigger.mode !== "overlay-rim") {
        onCommitTheme(trigger.targetTheme);
      }
      onComplete();
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (trigger.mode !== "overlay-rim") {
        onCommitTheme(trigger.targetTheme);
      }
      onComplete();
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      if (trigger.mode !== "overlay-rim") {
        onCommitTheme(trigger.targetTheme);
      }
      onComplete();
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (trigger.mode !== "overlay-rim") {
        onCommitTheme(trigger.targetTheme);
      }
      onComplete();
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, "a_pos");
    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uOrigin = gl.getUniformLocation(prog, "u_origin");
    const uProgress = gl.getUniformLocation(prog, "u_progress");
    const uPhase = gl.getUniformLocation(prog, "u_phase");
    const uStyle = gl.getUniformLocation(prog, "u_style");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uInkColor = gl.getUniformLocation(prog, "u_inkColor");
    const uEdgeTint = gl.getUniformLocation(prog, "u_edgeTint");

    const inkRgb: [number, number, number] =
      trigger.targetTheme === "light"
        ? [244 / 255, 242 / 255, 236 / 255]
        : [10 / 255, 12 / 255, 18 / 255];
    const edgeRgb = getPaletteRgb(trigger.targetPalette);

    const originNormX = Math.max(0, Math.min(1, trigger.originX / Math.max(1, w)));
    const originNormY = Math.max(0, Math.min(1, trigger.originY / Math.max(1, h)));
    const styleCode =
      trigger.shredStyle === "paper-strips"
        ? 1.0
        : trigger.shredStyle === "diagonal-tear"
          ? 2.0
          : 0.0;

    const isRimOverlay = trigger.mode === "overlay-rim";
    const RIM_MS = trigger.durationMs ?? 720;
    const FILL_MS = 440;
    const REVEAL_MS = 500;
    const TOTAL_MS = isRimOverlay ? RIM_MS : FILL_MS + REVEAL_MS;

    let committed = isRimOverlay;
    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uOrigin, originNormX, originNormY);
      gl.uniform1f(uTime, elapsed * 0.001);
      gl.uniform1f(uStyle, styleCode);
      gl.uniform3f(uInkColor, inkRgb[0], inkRgb[1], inkRgb[2]);
      gl.uniform3f(uEdgeTint, edgeRgb[0], edgeRgb[1], edgeRgb[2]);

      if (isRimOverlay) {
        const t = Math.min(1, elapsed / RIM_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        gl.uniform1f(uPhase, 2.0);
        gl.uniform1f(uProgress, eased);
      } else if (elapsed < FILL_MS) {
        const t = elapsed / FILL_MS;
        const eased = 1 - Math.pow(1 - t, 2.6);
        gl.uniform1f(uPhase, 0.0);
        gl.uniform1f(uProgress, eased);
      } else {
        if (!committed) {
          committed = true;
          onCommitTheme(trigger.targetTheme);
        }
        const t = Math.min(1, (elapsed - FILL_MS) / REVEAL_MS);
        const eased = 1 - Math.pow(1 - t, 2.2);
        gl.uniform1f(uPhase, 1.0);
        gl.uniform1f(uProgress, eased);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (elapsed < TOTAL_MS) {
        rafId = requestAnimationFrame(frame);
      } else {
        if (!committed) {
          committed = true;
          onCommitTheme(trigger.targetTheme);
        }
        gl.deleteBuffer(buf);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(prog);
        onComplete();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [trigger, onCommitTheme, onComplete]);

  if (!trigger) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none w-screen h-screen"
    />
  );
};
