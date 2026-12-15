"use client";

import React, { useEffect, useRef } from "react";

export interface InkTransitionTrigger {
  id: number;
  targetTheme: "dark" | "light";
  originX: number;
  originY: number;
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
uniform float u_phase; // 0 = fill, 1 = reveal
uniform float u_time;
uniform vec3 u_inkColor;
uniform vec3 u_edgeTint;

// Hash & 2D value noise for FBM ink tendrils
vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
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
  float a = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.05 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 fragPx = vec2(v_uv.x, 1.0 - v_uv.y) * u_resolution;
  vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * aspect;
  vec2 o = u_origin * aspect;

  // Max corner distance so wash guarantees full viewport coverage
  float d0 = distance(o, vec2(0.0, 0.0) * aspect);
  float d1 = distance(o, vec2(1.0, 0.0) * aspect);
  float d2 = distance(o, vec2(0.0, 1.0) * aspect);
  float d3 = distance(o, vec2(1.0, 1.0) * aspect);
  float maxDist = max(max(d0, d1), max(d2, d3)) * 1.18;

  // Organic domain-warped FBM tendrils matching high-contrast ink bleed
  vec2 q = p * 2.5 + vec2(u_time * 0.14, -u_time * 0.1);
  float n1 = fbm(q);
  float n2 = fbm(q * 2.3 + vec2(n1 * 1.15));
  float angle = atan(p.y - o.y, p.x - o.x);
  float angularTendril = sin(angle * 5.0 + n1 * 4.5) * 0.055 + cos(angle * 3.0 - n2 * 3.5) * 0.04;

  float dist = distance(p, o);
  float warpedDist = dist + n1 * 0.24 + n2 * 0.13 + angularTendril;

  float edgePx = 1.6 / max(1.0, u_resolution.y);
  float threshold = u_progress * (maxDist + 0.42) - 0.18;

  float mask;
  if (u_phase < 0.5) {
    // Expanding ink fill from origin
    mask = 1.0 - smoothstep(threshold - edgePx * 2.5, threshold + edgePx * 2.5, warpedDist);
  } else {
    // Clearing ink from origin to reveal freshly committed DOM theme
    mask = smoothstep(threshold - edgePx * 3.0, threshold + edgePx * 3.0, warpedDist);
  }

  // Faint coral-vermilion bleed trace along active boundary
  float rim = smoothstep(0.025, 0.0, abs(warpedDist - threshold)) * 0.14;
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
      onCommitTheme(trigger.targetTheme);
      onComplete();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      onCommitTheme(trigger.targetTheme);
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
      onCommitTheme(trigger.targetTheme);
      onComplete();
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      onCommitTheme(trigger.targetTheme);
      onComplete();
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      onCommitTheme(trigger.targetTheme);
      onComplete();
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      onCommitTheme(trigger.targetTheme);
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
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uInkColor = gl.getUniformLocation(prog, "u_inkColor");
    const uEdgeTint = gl.getUniformLocation(prog, "u_edgeTint");

    // Destination paper/ink RGB (0..1)
    const inkRgb: [number, number, number] =
      trigger.targetTheme === "light"
        ? [243 / 255, 240 / 255, 234 / 255] // #F3F0EA warm stone paper
        : [13 / 255, 13 / 255, 15 / 255]; // #0D0D0F void charcoal ink
    const coralTint: [number, number, number] = [232 / 255, 93 / 255, 63 / 255];

    const originNormX = Math.max(0, Math.min(1, trigger.originX / Math.max(1, w)));
    const originNormY = Math.max(0, Math.min(1, trigger.originY / Math.max(1, h)));

    const FILL_MS = 460;
    const REVEAL_MS = 520;
    const TOTAL_MS = FILL_MS + REVEAL_MS;

    let committed = false;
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
      gl.uniform3f(uInkColor, inkRgb[0], inkRgb[1], inkRgb[2]);
      gl.uniform3f(uEdgeTint, coralTint[0], coralTint[1], coralTint[2]);

      if (elapsed < FILL_MS) {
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
