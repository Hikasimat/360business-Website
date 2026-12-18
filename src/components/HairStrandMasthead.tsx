'use client';

import { useEffect, useRef, useState } from 'react';

interface HairStrandMastheadProps {
  text?: string;
  density?: number;
  chaos?: number;
  windSpeed?: number;
  className?: string;
}

interface LiveStrand {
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
 * Procedural Hair-Strand Typography Canvas Engine.
 * Renders organic combed hair-strand letterforms in three passes:
 *   1. Silky combed core hair strands (ash cream & dark charcoal depth)
 *   2. Fine silky sheen highlights
 *   3. Live wind-blown bleeding hair strands animated in sync with the cotton breeze
 */
export function HairStrandMasthead({
  text = '360 Business',
  density = 1.0,
  chaos = 0.35,
  windSpeed = 2.0,
  className = '',
}: HairStrandMastheadProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [seed, setSeed] = useState(42);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const staticLayer = document.createElement('canvas');
    const sCtx = staticLayer.getContext('2d');
    if (!sCtx) return;

    let liveStrands: LiveStrand[] = [];
    let windAnimId = 0;
    let canvasW = 0;
    let canvasH = 0;
    let canvasDpr = 1;
    let hairTime = 0;
    let lastHairTs = performance.now();

    const resolveFontFamily = () => {
      const rootStyle = getComputedStyle(document.documentElement);
      const bodoni = rootStyle.getPropertyValue('--font-bodoni').trim();
      const cormorant = rootStyle.getPropertyValue('--font-cormorant').trim();
      const parts = [bodoni, cormorant, "'Bodoni Moda'", "'Cormorant Garamond'", 'Georgia', 'serif'].filter(
        Boolean
      );
      return parts.join(', ');
    };

    const buildHairTypography = () => {
      const rect = wrap.getBoundingClientRect();
      const width = Math.max(Math.floor(rect.width), 320);
      const height = Math.max(Math.floor(rect.height), 120);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvasW = width;
      canvasH = height;
      canvasDpr = dpr;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      staticLayer.width = width * dpr;
      staticLayer.height = height * dpr;
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sCtx.clearRect(0, 0, width, height);

      const cleanText = text.trim() || '360 Business';
      const rand = mulberry32(seed);
      const fontFamily = resolveFontFamily();

      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = width;
      maskCanvas.height = height;
      const mCtx = maskCanvas.getContext('2d');
      if (!mCtx) return;

      let fontSize = Math.min(
        height * 0.72,
        (width * 0.86) / Math.max(cleanText.length * 0.48, 3)
      );
      fontSize = Math.max(fontSize, 36);

      const fontSpec = `italic 500 ${fontSize}px ${fontFamily}`;

      mCtx.fillStyle = '#000000';
      mCtx.textAlign = 'center';
      mCtx.textBaseline = 'middle';
      mCtx.font = fontSpec;
      mCtx.fillText(cleanText, width / 2, height / 2 + fontSize * 0.04);

      const imgData = mCtx.getImageData(0, 0, width, height).data;

      const sampleAlpha = (x: number, y: number): number => {
        const ix = Math.floor(x);
        const iy = Math.floor(y);
        if (ix < 0 || ix >= width || iy < 0 || iy >= height) return 0;
        return imgData[(iy * width + ix) * 4 + 3];
      };

      // Subtle embossed fabric indentation + raised contact shadow under embroidery
      sCtx.save();
      sCtx.font = fontSpec;
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillStyle = 'rgba(28, 26, 24, 0.34)';
      sCtx.fillText(cleanText, width / 2 + 1.2, height / 2 + fontSize * 0.04 + 1.6);
      sCtx.fillStyle = 'rgba(236, 229, 214, 0.32)';
      sCtx.fillText(cleanText, width / 2, height / 2 + fontSize * 0.04);
      sCtx.restore();

      // Collect interior glyph points for seeding hair strands
      const seedPoints: Array<{ x: number; y: number }> = [];
      const step = width > 700 ? 2 : 3;
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          if (sampleAlpha(x, y) > 95) {
            seedPoints.push({ x, y });
          }
        }
      }

      if (seedPoints.length === 0) return;

      const getTangentAngle = (x: number, y: number): number => {
        const d = 3;
        const gx = sampleAlpha(x + d, y) - sampleAlpha(x - d, y);
        const gy = sampleAlpha(x, y + d) - sampleAlpha(x, y - d);
        if (gx === 0 && gy === 0) return -0.25;
        return Math.atan2(gy, gx) + Math.PI / 2;
      };

      sCtx.lineCap = 'round';
      sCtx.lineJoin = 'round';

      // PASS 1: Silky Combed Core Hair Strands
      const coreCount = Math.min(Math.floor(seedPoints.length * 0.58 * density), 5600);
      for (let i = 0; i < coreCount; i++) {
        const pt = seedPoints[Math.floor(rand() * seedPoints.length)];
        let cx = pt.x + (rand() - 0.5) * 0.9;
        let cy = pt.y + (rand() - 0.5) * 0.9;
        let angle = getTangentAngle(pt.x, pt.y) + (rand() - 0.5) * 0.08;
        const segLen = 4 + rand() * 8;
        const steps = 3 + Math.floor(rand() * 3);

        sCtx.beginPath();
        sCtx.moveTo(cx, cy);

        for (let s = 0; s < steps; s++) {
          const nextAngle = getTangentAngle(cx, cy);
          if (sampleAlpha(cx, cy) > 45) {
            angle = angle * 0.28 + nextAngle * 0.72 + (rand() - 0.5) * 0.07;
          } else {
            break;
          }
          const cpX = cx + Math.cos(angle) * segLen * 0.5;
          const cpY = cy + Math.sin(angle) * segLen * 0.5;
          const endX = cx + Math.cos(angle) * segLen;
          const endY = cy + Math.sin(angle) * segLen;
          sCtx.quadraticCurveTo(cpX, cpY, endX, endY);
          cx = endX;
          cy = endY;
        }

        const shade = Math.floor(rand() * 20);
        const alpha = 0.32 + rand() * 0.38;
        const isBlackShade = rand() < 0.34;
        sCtx.strokeStyle = isBlackShade
          ? `rgba(${20 + Math.floor(rand() * 34)}, ${20 + Math.floor(rand() * 32)}, ${22 + Math.floor(rand() * 30)}, ${(0.28 + rand() * 0.42).toFixed(3)})`
          : `rgba(${226 + shade}, ${220 + shade}, ${206 + shade}, ${alpha.toFixed(3)})`;
        sCtx.lineWidth = isBlackShade ? 0.32 + rand() * 0.46 : 0.28 + rand() * 0.42;
        sCtx.stroke();
      }

      // PASS 2: Fine Silky Sheen Highlights
      const lockCount = Math.min(Math.floor(seedPoints.length * 0.24 * density), 2400);
      for (let i = 0; i < lockCount; i++) {
        const pt = seedPoints[Math.floor(rand() * seedPoints.length)];
        let cx = pt.x;
        let cy = pt.y;
        let angle = getTangentAngle(cx, cy) + (rand() - 0.5) * 0.1;
        const steps = 3 + Math.floor(rand() * 4);
        const segLen = 5 + rand() * 8;

        sCtx.beginPath();
        sCtx.moveTo(cx, cy);

        for (let s = 0; s < steps; s++) {
          if (sampleAlpha(cx, cy) <= 30) break;
          const cAngle = getTangentAngle(cx, cy);
          angle = angle * 0.25 + cAngle * 0.75 + (rand() - 0.5) * (0.1 * chaos);
          const cpX = cx + Math.cos(angle) * segLen * 0.5;
          const cpY = cy + Math.sin(angle) * segLen * 0.5;
          const nx = cx + Math.cos(angle) * segLen;
          const ny = cy + Math.sin(angle) * segLen;
          sCtx.quadraticCurveTo(cpX, cpY, nx, ny);
          cx = nx;
          cy = ny;
        }

        const alpha = 0.16 + rand() * 0.22;
        sCtx.strokeStyle = `rgba(248, 244, 236, ${alpha.toFixed(3)})`;
        sCtx.lineWidth = 0.2 + rand() * 0.28;
        sCtx.stroke();
      }

      // PASS 3: Live Wind-Blown Silky Bleeding Hair Strands
      const edgePoints = seedPoints.filter((p) => {
        const a = sampleAlpha(p.x, p.y);
        return a > 80 && a < 235;
      });
      const strandPool = edgePoints.length > 0 ? edgePoints : seedPoints;
      const liveCount = Math.min(
        Math.floor(strandPool.length * 0.62 * density * (0.65 + chaos * 0.95)),
        980
      );

      liveStrands = [];
      for (let i = 0; i < liveCount; i++) {
        const pt = strandPool[Math.floor(rand() * strandPool.length)];
        const isHighlight = rand() < 0.32;
        const isDarkAccent = !isHighlight && rand() < 0.46;
        const shade = Math.floor(rand() * 20);
        const darkBase = 16 + Math.floor(rand() * 44);
        liveStrands.push({
          x: pt.x,
          y: pt.y,
          baseAngle: getTangentAngle(pt.x, pt.y) * 0.32 + (rand() - 0.5) * 0.55,
          len: (16 + rand() * 34) * (0.7 + chaos * 0.75),
          phase: rand() * Math.PI * 2,
          speed: 0.8 + rand() * 1.35,
          amp: 4 + rand() * 9 * (0.5 + chaos),
          curl: (rand() - 0.5) * 0.65,
          width: isHighlight ? 0.32 + rand() * 0.24 : 0.38 + rand() * 0.42,
          color: isDarkAccent
            ? `rgba(${darkBase}, ${darkBase}, ${darkBase + 3}, ${(0.34 + rand() * 0.38).toFixed(3)})`
            : isHighlight
              ? `rgba(255, 253, 246, ${(0.38 + rand() * 0.32).toFixed(3)})`
              : `rgba(${228 + shade}, ${222 + shade}, ${210 + shade}, ${(0.34 + rand() * 0.34).toFixed(3)})`,
        });
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastHairTs) / 1000, 0.05);
      lastHairTs = now;

      if (!prefersReducedMotion) {
        hairTime += dt * (0.9 + windSpeed * 1.45);
      }

      ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(staticLayer, 0, 0, canvasW, canvasH);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const drift = 0.55 + windSpeed * 0.72;

      for (let i = 0; i < liveStrands.length; i++) {
        const s = liveStrands[i];
        const spatial = s.x * 0.011 + s.y * 0.008;
        const gust =
          Math.sin(hairTime * 1.15 - spatial + s.phase) * 0.65 +
          Math.sin(hairTime * 2.1 - spatial * 1.6 + s.phase) * 0.35;

        const x0 = s.x;
        const y0 = s.y;
        const dx = Math.cos(s.baseAngle) * 0.32 + 0.88 * drift;
        const dy = Math.sin(s.baseAngle) * 0.25 - 0.12;

        const c1x = x0 + dx * s.len * 0.42;
        const c1y = y0 + dy * s.len * 0.42 + Math.sin(hairTime * s.speed + s.phase) * s.amp * 0.35;

        const c2x = x0 + dx * s.len * 0.78 + gust * 4.2;
        const c2y = y0 + dy * s.len * 0.78 + gust * s.amp * 0.8 + s.curl * 9;

        const x3 = x0 + dx * s.len + gust * 7.5;
        const y3 = y0 + dy * s.len + gust * s.amp * 1.25 + s.curl * 14;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x3, y3);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        windAnimId = window.requestAnimationFrame(drawFrame);
      }
    };

    const start = () => {
      buildHairTypography();
      if (windAnimId) window.cancelAnimationFrame(windAnimId);
      lastHairTs = performance.now();
      windAnimId = window.requestAnimationFrame(drawFrame);
    };

    const handleResize = () => {
      buildHairTypography();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(windAnimId);
        windAnimId = 0;
      } else if (!prefersReducedMotion && !windAnimId) {
        lastHairTs = performance.now();
        windAnimId = window.requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    start();
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        buildHairTypography();
      });
    }

    return () => {
      window.cancelAnimationFrame(windAnimId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [text, density, chaos, windSpeed, seed]);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={`${text} rendered in organic hair-strand typography`}
      title="Click to re-comb the hair strands"
      onClick={(e) => {
        e.stopPropagation();
        setSeed(Math.floor(Math.random() * 100000));
      }}
      className={`w-[min(96vw,1180px)] h-[clamp(120px,24vw,245px)] mx-auto mb-2 sm:mb-3.5 relative flex items-center justify-center cursor-pointer ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ filter: 'drop-shadow(0 6px 14px rgba(55, 38, 12, 0.14))' }}
      />
    </div>
  );
}
