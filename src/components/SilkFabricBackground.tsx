'use client';

import { useEffect, useRef } from 'react';

interface SilkFabricBackgroundProps {
  variant?: 'landing' | 'ambient';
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

/**
 * Soft, refined "100% pure cotton" wind-rippling fabric shader.
 * Uses smooth, low-frequency flowing waves, matte powdery diffuse shading
 * (no harsh plastic gloss), subtle fine cotton weave, and gentle breeze motion
 * in a warm creamy turmeric-gold milk palette.
 */
const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_pointerStrength;
uniform float u_intensity;

// 2D hash returning smooth gradient vector
vec2 hash22(vec2 p) {
  p = vec2(
    dot(p, vec2(127.1, 311.7)),
    dot(p, vec2(269.5, 183.3))
  );
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

// Quintic-interpolated 2D Perlin gradient noise (silky smooth C2 continuity)
float gradNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = dot(hash22(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

// Smooth, unhurried cotton cloth height field gently rippling in a breeze
float cottonClothHeight(vec2 p, float t) {
  // Natural, gentle breeze traveling smoothly across the fabric
  float breeze = t * 0.68;
  float gust = 0.88 + 0.12 * sin(t * 0.45) + 0.06 * sin(t * 0.88 + 1.1);

  // Soft organic drape warp so the wind waves curve naturally like loose pure cotton
  vec2 drape = vec2(
    sin(p.y * 2.35 - breeze * 0.55 + p.x * 0.75) * 0.18 +
    gradNoise(p * 1.85 + vec2(-breeze * 0.18, breeze * 0.09)) * 0.22,
    cos(p.x * 2.10 - breeze * 0.45 - p.y * 0.60) * 0.16 +
    gradNoise((ROT * p) * 2.05 + vec2(breeze * 0.14, -breeze * 0.11)) * 0.20
  );
  vec2 q = p + drape;

  // Graceful medium-density cotton wind waves rolling across the fabric
  float wave1 = sin(q.x * 4.35 + q.y * 2.05 - breeze * 1.15) * 0.48;
  // Secondary flowing wind ripple for natural cloth motion
  float wave2 = sin(q.x * 6.75 - q.y * 2.55 - breeze * 1.55 + 0.9) * 0.28;
  // Cross-breeze soft cotton billow
  float wave3 = sin(q.x * 2.85 + q.y * 3.40 - breeze * 0.78 + 2.1) * 0.24;

  // Soft interactive breeze ripple on pointer / touch
  vec2 dp = v_uv - u_pointer;
  dp.x *= u_resolution.x / max(u_resolution.y, 1.0);
  float dist = length(dp);
  float touchRipple = sin(dist * 12.0 - t * 3.6) * exp(-dist * 3.4) * u_pointerStrength * 0.24;

  return (wave1 + wave2 + wave3) * gust + touchRipple;
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  vec2 p = v_uv * aspect;

  // Smooth normal sampling for clean, billowy 100% pure-cotton curves
  float eps = 0.012;
  float hC = cottonClothHeight(p, u_time);
  float hX = cottonClothHeight(p + vec2(eps, 0.0), u_time);
  float hY = cottonClothHeight(p + vec2(0.0, eps), u_time);

  float relief = mix(0.45, 0.82, u_intensity);
  vec3 normal = normalize(vec3(
    (hC - hX) / eps * relief,
    (hC - hY) / eps * relief,
    1.0
  ));

  // Soft raking daylight (matte pure cotton — clear smooth billows, zero plastic glare)
  vec2 lightDir = normalize(vec2(-0.74, 0.67));
  float slopeShade = dot(normal.xy, lightDir);

  // Subtle matte cotton grazing softness (no sharp specular shine)
  float cottonSoftRim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 1.8) * 0.14;

  // Centered, well-balanced tonal range so every gentle cotton wave is clearly visible
  float tone = clamp(0.50 + slopeShade * 0.56 + hC * 0.22 + cottonSoftRim, 0.0, 1.0);

  // Refined warm turmeric-gold milk cotton palette (matte, airy, zero harsh dark blotches)
  vec3 softGoldShadow = vec3(0.845, 0.695, 0.345); // #D7B158 gentle warm golden-cotton shadow
  vec3 turmericMilk   = vec3(0.945, 0.845, 0.545); // #F1D78B creamy turmeric-milk midtone
  vec3 warmCream      = vec3(0.985, 0.945, 0.805); // #FBF1CD sunlit soft cream cotton
  vec3 pureCottonLift = vec3(0.998, 0.988, 0.942); // #FFFDF0 powdery daylight highlight

  vec3 color = mix(softGoldShadow, turmericMilk, smoothstep(0.08, 0.48, tone));
  color = mix(color, warmCream, smoothstep(0.42, 0.80, tone));
  color = mix(color, pureCottonLift, smoothstep(0.72, 1.0, tone) * 0.65);

  // Very fine, subtle woven pure-cotton texture
  vec2 weaveCoord = v_uv * u_resolution * 0.5;
  float warpThread = sin(weaveCoord.x * 1.9) * 0.5 + 0.5;
  float weftThread = sin(weaveCoord.y * 1.9) * 0.5 + 0.5;
  float cottonWeave = (warpThread * 0.5 + weftThread * 0.5 - 0.5) * 0.012;
  color += vec3(cottonWeave);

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
  variant = 'landing',
  className = '',
}: SilkFabricBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLanding = variant === 'landing';

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      canvas.style.background =
        'linear-gradient(155deg, #FAF0CA 0%, #F4D884 48%, #E6BD54 100%)';
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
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

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const pointerLoc = gl.getUniformLocation(program, 'u_pointer');
    const pointerStrengthLoc = gl.getUniformLocation(program, 'u_pointerStrength');
    const intensityLoc = gl.getUniformLocation(program, 'u_intensity');

    let pointerX = 0.5;
    let pointerY = 0.5;
    let pointerStrength = 0;

    const triggerBreeze = (clientX: number, clientY: number, amount: number) => {
      pointerX = clientX / Math.max(window.innerWidth, 1);
      pointerY = 1.0 - clientY / Math.max(window.innerHeight, 1);
      pointerStrength = Math.min(1.0, pointerStrength + amount);
    };

    const handlePointerMove = (e: PointerEvent) => {
      triggerBreeze(e.clientX, e.clientY, isLanding ? 0.22 : 0.12);
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        triggerBreeze(touch.clientX, touch.clientY, isLanding ? 0.5 : 0.25);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let lastNow = performance.now();
    let simTime = 4.0;

    const render = (now: number) => {
      const dt = Math.min((now - lastNow) * 0.001, 0.05);
      lastNow = now;

      if (!prefersReducedMotion) {
        simTime += dt * (isLanding ? 0.65 : 0.42);
      }

      pointerStrength *= 0.955;

      gl.uniform1f(timeLoc, simTime);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform2f(pointerLoc, pointerX, pointerY);
      gl.uniform1f(pointerStrengthLoc, pointerStrength);
      gl.uniform1f(intensityLoc, isLanding ? 1.0 : 0.35);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!prefersReducedMotion) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('visibilitychange', handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
