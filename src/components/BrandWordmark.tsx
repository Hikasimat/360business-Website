'use client';

import { useEffect, useRef } from 'react';

interface BrandWordmarkProps {
  size?: 'header' | 'footer';
  className?: string;
}

interface MiniStrand {
  x: number;
  y: number;
  baseAngle: number;
  len: number;
  phase: number;
  speed: number;
  amp: number;
  curl: number;
  width: number;
  color: string;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Renders the transparent 360 hair-strand logo mark with live wind-blown silky
 * hair-strand animation (matching the landing page 360) directly followed by "Business".
 */
export function BrandWordmark({ size = 'header', className = '' }: BrandWordmarkProps) {
  const isFooter = size === 'footer';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = isFooter ? 92 : 82;
    const height = isFooter ? 42 : 36;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const rand = mulberry32(360);
    const windSpeed = 2.0;

    // Seed delicate hair strands anchored across the 360 silhouette (3, 6, 0 regions)
    const strands: MiniStrand[] = [];
    const totalStrands = isFooter ? 42 : 36;
    for (let i = 0; i < totalStrands; i++) {
      // Cluster roots along the three numeral zones inside the left ~76% of the canvas
      const digitZone = i % 3;
      const baseX =
        digitZone === 0
          ? width * (0.12 + rand() * 0.16)
          : digitZone === 1
            ? width * (0.34 + rand() * 0.18)
            : width * (0.56 + rand() * 0.18);
      const baseY = height * (0.18 + rand() * 0.64);

      const isHighlight = rand() < 0.44;
      const isDark = !isHighlight && rand() < 0.34;
      const shade = Math.floor(rand() * 20);
      const darkBase = 16 + Math.floor(rand() * 32);

      strands.push({
        x: baseX,
        y: baseY,
        baseAngle: (rand() - 0.5) * 0.45,
        len: 8 + rand() * 14,
        phase: rand() * Math.PI * 2,
        speed: 0.9 + rand() * 1.4,
        amp: 1.6 + rand() * 3.4,
        curl: (rand() - 0.5) * 0.45,
        width: isHighlight ? 0.55 + rand() * 0.35 : 0.45 + rand() * 0.35,
        color: isDark
          ? `rgba(${darkBase}, ${darkBase}, ${darkBase + 3}, ${(0.32 + rand() * 0.32).toFixed(3)})`
          : isHighlight
            ? `rgba(255, 253, 246, ${(0.45 + rand() * 0.38).toFixed(3)})`
            : `rgba(${232 + shade}, ${226 + shade}, ${214 + shade}, ${(0.38 + rand() * 0.34).toFixed(3)})`,
      });
    }

    let rafId = 0;
    let hairTime = 0;
    let lastTs = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (!prefersReducedMotion) {
        hairTime += dt * (0.9 + windSpeed * 1.45);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const drift = 0.55 + windSpeed * 0.42;

      for (let i = 0; i < strands.length; i++) {
        const s = strands[i];
        const spatial = s.x * 0.045 + s.y * 0.03;
        const gust =
          Math.sin(hairTime * 1.15 - spatial + s.phase) * 0.65 +
          Math.sin(hairTime * 2.1 - spatial * 1.6 + s.phase) * 0.35;

        const x0 = s.x;
        const y0 = s.y;
        const dx = Math.cos(s.baseAngle) * 0.28 + 0.88 * drift;
        const dy = Math.sin(s.baseAngle) * 0.2 - 0.08;

        const c1x = x0 + dx * s.len * 0.42;
        const c1y = y0 + dy * s.len * 0.42 + Math.sin(hairTime * s.speed + s.phase) * s.amp * 0.35;

        const c2x = x0 + dx * s.len * 0.78 + gust * 1.6;
        const c2y = y0 + dy * s.len * 0.78 + gust * s.amp * 0.8 + s.curl * 3.2;

        const x3 = x0 + dx * s.len + gust * 2.8;
        const y3 = y0 + dy * s.len + gust * s.amp * 1.2 + s.curl * 4.5;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x3, y3);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!prefersReducedMotion && !rafId) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isFooter]);

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${className}`}>
      <span
        className={`relative inline-flex items-center shrink-0 ${
          isFooter ? 'h-9 sm:h-10' : 'h-8 sm:h-9'
        }`}
      >
        <img
          src="/images/logo-360-transparent.png"
          alt="360"
          width={isFooter ? 74 : 66}
          height={isFooter ? 38 : 34}
          className={`${
            isFooter ? 'h-9 sm:h-10' : 'h-8 sm:h-9'
          } w-auto object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)]`}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-0.5 h-full w-[118%]"
        />
      </span>
      <span>Business</span>
    </span>
  );
}
