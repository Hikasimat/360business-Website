'use client';

import { useEffect, useRef } from 'react';

interface SilkFabricBackgroundProps {
  foldDepth?: number;
  weaveStrength?: number;
  windSpeed?: number;
  className?: string;
}

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_foldDepth;
uniform float u_weaveStrength;

// Hash & smooth value noise for organic cotton slub and wind turbulence
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.03;
    amp *= 0.5;
  }
  return v;
}

// Macroscopic 100% Cotton Cloth Heightfield in Gentle Wind
float clothHeight(vec2 p, float t, vec2 mouseP) {
  // Organic domain warp so folds curve naturally like draped 100% cotton
  vec2 warp = vec2(
    fbm(p * 1.10 + vec2(t * 0.13, -t * 0.07)),
    fbm(p * 1.10 + vec2(-t * 0.09, t * 0.11) + 4.2)
  ) - 0.5;

  vec2 q = p + warp * 0.46;

  // Primary broad diagonal wind billow with sculpted, unmistakable cotton ridges
  float phase1 = q.x * 3.35 + q.y * 1.85 - t * 0.82;
  float w1 = sin(phase1) + 0.30 * sin(2.0 * phase1 - 0.35);

  // Secondary cross-breeze fold (creates clear intersecting drapery creases)
  float phase2 = q.x * 5.8 - q.y * 3.4 - t * 1.08 + 1.4;
  float w2 = (sin(phase2) + 0.20 * sin(2.0 * phase2)) * 0.48;

  // Tertiary fine tension creases along the wind-blown drape
  float w3 = sin(q.x * 10.4 + q.y * 6.2 - t * 1.45) * 0.19;

  // Soft rolling coastal wind gust traveling across the fabric
  float gust = (fbm(q * 2.1 - vec2(t * 0.32, t * 0.10)) - 0.5) * 0.62;

  // Subtle interactive pointer wind ripple
  float distMouse = length(p - mouseP);
  float mouseRipple = sin(distMouse * 10.5 - t * 3.0) * exp(-distMouse * 2.6) * 0.26;

  return (w1 * 0.58 + w2 + w3 + gust + mouseRipple) * u_foldDepth;
}

// Crisp 100% Cotton Plain-Weave Micro-Texture (Warp, Weft & Organic Slub)
vec2 cottonWeave(vec2 uv) {
  vec2 threadUV = uv * vec2(215.0, 215.0);

  float warpSlub = noise(vec2(threadUV.x * 0.24, threadUV.y * 0.018));
  float weftSlub = noise(vec2(threadUV.x * 0.018, threadUV.y * 0.24));

  vec2 cell = floor(threadUV);
  vec2 f = fract(threadUV);
  float checker = mod(cell.x + cell.y, 2.0);

  float warpThread = pow(sin(f.x * 3.14159265), 0.72);
  float weftThread = pow(sin(f.y * 3.14159265), 0.72);

  float overUnder = mix(
    max(warpThread * (0.80 + 0.32 * warpSlub), weftThread * 0.38),
    max(weftThread * (0.80 + 0.32 * weftSlub), warpThread * 0.38),
    checker
  );

  float microGrain = (noise(uv * 520.0) - 0.5) * 0.16;
  float fiberFuzz = hash(floor(uv * 920.0)) * 0.10;

  return vec2(overUnder + microGrain - fiberFuzz, (warpSlub + weftSlub) * 0.5);
}

void main() {
  vec2 aspect = vec2(
    u_resolution.x / min(u_resolution.x, u_resolution.y),
    u_resolution.y / min(u_resolution.x, u_resolution.y)
  );
  vec2 p = (v_uv - 0.5) * aspect;
  vec2 mouseP = (u_mouse - 0.5) * aspect;

  float t = u_time;

  // Compute height and analytical finite-difference normal of cloth folds
  float eps = 0.007;
  float hC = clothHeight(p, t, mouseP);
  float hR = clothHeight(p + vec2(eps, 0.0), t, mouseP);
  float hU = clothHeight(p + vec2(0.0, eps), t, mouseP);

  float dHx = (hR - hC) / eps;
  float dHy = (hU - hC) / eps;

  // Strong macroscopic fold normal so drapery creases catch raking light clearly
  vec3 N_macro = normalize(vec3(-dHx * 0.56, -dHy * 0.56, 1.0));

  // Displace fabric UV coordinates using fold slope so cotton threads bend over folds
  vec2 warpedUV = p + N_macro.xy * 0.085;

  // Evaluate 100% cotton weave micro-relief & micro-normal
  float wEps = 0.0014;
  vec2 wC = cottonWeave(warpedUV);
  vec2 wR = cottonWeave(warpedUV + vec2(wEps, 0.0));
  vec2 wU = cottonWeave(warpedUV + vec2(0.0, wEps));

  vec3 N_weave = normalize(vec3(
    (wC.x - wR.x) * 3.4 * u_weaveStrength,
    (wC.x - wU.x) * 3.4 * u_weaveStrength,
    1.0
  ));

  // Combine macroscopic fold normal with microscopic woven thread normal
  vec3 N = normalize(vec3(
    N_macro.xy + N_weave.xy * 0.42,
    N_macro.z
  ));

  // Low-angle raking coastal sunlight reveals deep folds & crisp woven cotton relief
  vec3 L1 = normalize(vec3(-0.78, 0.46, 0.42));
  vec3 L2 = normalize(vec3(0.58, -0.34, 0.74));
  vec3 V  = vec3(0.0, 0.0, 1.0);

  float NdotL2 = max(dot(N, L2), 0.0);
  float NdotV  = max(dot(N, V), 0.001);

  float diff1 = pow(clamp((dot(N, L1) + 0.14) / 1.14, 0.0, 1.0), 1.28);
  float diff2 = NdotL2 * 0.28;

  // Deep Fold Valley Ambient Occlusion
  float valleyAO = smoothstep(-1.45, 1.05, hC);
  valleyAO = mix(0.42, 1.05, valleyAO);

  // Soft grazing cotton peach-fuzz rim scatter along fold crests
  float sheen = pow(1.0 - NdotV, 2.8) * 0.16 * (0.35 + 0.65 * diff1);

  // Warm backlit sunlit translucency on elevated wind-blown ridges
  float translucency = smoothstep(0.30, 1.35, hC) * 0.13;

  // 100% Warm Natural Unbleached / Sunlit Gold-Sand Cotton Palette
  vec3 deepFoldColor  = vec3(0.58, 0.43, 0.20);
  vec3 midCottonColor = vec3(0.87, 0.75, 0.49);
  vec3 sunlitCotton   = vec3(0.99, 0.96, 0.87);

  float threadTone = mix(0.90, 1.06, wC.x) * mix(0.94, 1.05, wC.y);
  vec3 albedo = mix(midCottonColor, sunlitCotton, smoothstep(0.12, 0.88, diff1));
  albedo *= mix(1.0, threadTone, clamp(u_weaveStrength, 0.0, 1.3));

  vec3 color = mix(deepFoldColor, albedo, valleyAO);
  color *= (0.50 + 0.62 * diff1 + diff2);
  color += vec3(1.0, 0.96, 0.86) * (sheen + translucency);

  float threadCrevice = mix(1.0, 0.86 + 0.14 * wC.x, clamp(u_weaveStrength, 0.0, 1.3));
  color *= threadCrevice;

  color = clamp(color, 0.0, 1.0);
  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function SilkFabricBackground({
  foldDepth = 2.2,
  weaveStrength = 0.2,
  windSpeed = 2.0,
  className = '',
}: SilkFabricBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      canvas.style.background =
        'linear-gradient(125deg, #f3e4bf 0%, #d4b26f 35%, #f7ebd0 65%, #c9a259 100%)';
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const foldLoc = gl.getUniformLocation(program, 'u_foldDepth');
    const weaveLoc = gl.getUniformLocation(program, 'u_weaveStrength');

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let simTime = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (!prefersReducedMotion) {
        simTime += dt * windSpeed;
      }

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.045;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.045;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, simTime);
      gl.uniform2f(mouseLoc, currentMouse.x, currentMouse.y);
      gl.uniform1f(foldLoc, foldDepth);
      gl.uniform1f(weaveLoc, weaveStrength);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!prefersReducedMotion) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [foldDepth, weaveStrength, windSpeed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
