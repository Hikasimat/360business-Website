'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import {
  UAE_EMIRATES_MAP,
  UAE_HIGHWAY_PATHS,
  UAE_INFRASTRUCTURE_POINTS,
  UAE_MAP_BOUNDS,
  UAE_OFFSHORE_ISLANDS,
  UAE_SCALE_50KM,
  UAE_TOTAL_AREA_KM2,
  UAE_WATER_LABELS,
  type UaeInfraPoint,
  type UaeInfraType,
} from '@/data/uaeMapPaths';

type MapLevel = 'country' | 'states' | 'cities';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ScreenMarker extends UaeInfraPoint {
  sx: number;
  sy: number;
  label?: Rect;
}

const INFRA_COLORS: Record<UaeInfraType, string> = {
  airport: '#274f91',
  port: '#007672',
  free: '#9a502b',
};

function rectsIntersect(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function UaeMapBanner() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [level, setLevel] = useState<MapLevel>('country');
  const [selectedEmirateId, setSelectedEmirateId] = useState<string | null>(null);
  const [selectedCityName, setSelectedCityName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredInfra, setHoveredInfra] = useState<{
    point: UaeInfraPoint;
    x: number;
    y: number;
  } | null>(null);

  const selectedEmirate = useMemo(
    () =>
      selectedEmirateId
        ? UAE_EMIRATES_MAP.find((e) => e.id === selectedEmirateId) ?? null
        : null,
    [selectedEmirateId]
  );

  const selectedCity = useMemo(
    () =>
      selectedEmirate && selectedCityName
        ? selectedEmirate.cities.find((c) => c.name === selectedCityName) ?? null
        : null,
    [selectedEmirate, selectedCityName]
  );

  // Pan offset in screen pixels (resets cleanly whenever view level/selection changes)
  const panOffsetRef = useRef<[number, number]>([0, 0]);
  const markersRef = useRef<ScreenMarker[]>([]);
  const viewTransformRef = useRef<{ scale: number; ox: number; oy: number }>({
    scale: 1,
    ox: 0,
    oy: 0,
  });
  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    ox: number;
    oy: number;
    moved: boolean;
  } | null>(null);

  // Pre-build Path2D objects once on the client
  const pathCacheRef = useRef<{
    emirates: Map<string, { mainland: Path2D; islands: Path2D | null; combined: Path2D }>;
    cities: Map<string, Path2D>;
    roads: Path2D;
  } | null>(null);

  const ensurePathCache = useCallback(() => {
    if (pathCacheRef.current || typeof Path2D === 'undefined') return pathCacheRef.current;

    const emirates = new Map<
      string,
      { mainland: Path2D; islands: Path2D | null; combined: Path2D }
    >();
    const cities = new Map<string, Path2D>();

    for (const em of UAE_EMIRATES_MAP) {
      const mainland = new Path2D(em.mainlandPath);
      const islands = em.islandsPath ? new Path2D(em.islandsPath) : null;
      const combined = new Path2D(`${em.mainlandPath} ${em.islandsPath}`);
      emirates.set(em.id, { mainland, islands, combined });

      for (const city of em.cities) {
        if (city.outlinePath) {
          cities.set(`${em.id}:${city.name}`, new Path2D(city.outlinePath));
        }
      }
    }

    const roads = new Path2D(UAE_HIGHWAY_PATHS.join(' '));
    pathCacheRef.current = { emirates, cities, roads };
    return pathCacheRef.current;
  }, []);

  // Reset pan offset when drilling into a new level/emirate/city
  useEffect(() => {
    panOffsetRef.current = [0, 0];
    setHoveredInfra(null);
  }, [level, selectedEmirateId, selectedCityName]);

  const activeBounds: [number, number, number, number] = useMemo(() => {
    if (level === 'cities' && selectedCity) return selectedCity.bounds;
    if (level === 'cities' && selectedEmirate) return selectedEmirate.bounds;
    return UAE_MAP_BOUNDS;
  }, [level, selectedEmirate, selectedCity]);

  const visibleInfraPoints = useMemo(() => {
    if (level === 'cities' && selectedEmirate) {
      return UAE_INFRASTRUCTURE_POINTS.filter((p) => p.emirateId === selectedEmirate.id);
    }
    return UAE_INFRASTRUCTURE_POINTS;
  }, [level, selectedEmirate]);

  const drawAtlas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const cache = ensurePathCache();
    if (!canvas || !container || !cache) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const box = container.getBoundingClientRect();
    const width = Math.max(Math.round(box.width), 300);
    const height = Math.max(Math.round(box.height), 260);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const [x1, y1, x2, y2] = activeBounds;
    const padX = width < 640 ? 20 : 48;
    const padY = width < 640 ? 28 : 40;
    const scale = Math.min((width - padX) / Math.max(x2 - x1, 1), (height - padY) / Math.max(y2 - y1, 1));
    const baseOx = (width - (x2 + x1) * scale) / 2;
    const baseOy = (height - (y2 + y1) * scale) / 2;
    const ox = baseOx + panOffsetRef.current[0];
    const oy = baseOy + panOffsetRef.current[1];

    viewTransformRef.current = { scale, ox, oy };
    const toScreen = (x: number, y: number): [number, number] => [ox + x * scale, oy + y * scale];

    const trace = (ax: number, ay: number, bx: number, by: number) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    const drawText = (label: string, x: number, y: number, ink: string, halo?: string) => {
      if (halo) {
        ctx.lineWidth = 3.5;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = halo;
        ctx.strokeText(label, x, y);
      }
      ctx.fillStyle = ink;
      ctx.fillText(label, x, y);
    };

    // 1. Coastal sea gradient (exact reference palette)
    const sea = ctx.createLinearGradient(0, 0, 0, height);
    sea.addColorStop(0, '#c2dddd');
    sea.addColorStop(1, '#e6e9da');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    // 2. Cartographic dashed graticule grid
    ctx.lineWidth = 0.9 / scale;
    ctx.strokeStyle = '#87a79c50';
    ctx.setLineDash([2 / scale, 5 / scale]);
    for (let gx = 0; gx <= 820; gx += 164) trace(gx, 0, gx, 650);
    for (let gy = 0; gy <= 650; gy += 130) trace(0, gy, 820, gy);
    ctx.setLineDash([]);

    // 3. Soft coastal shadow + filled Emirates & offshore islands
    for (const em of UAE_EMIRATES_MAP) {
      const shapes = cache.emirates.get(em.id);
      if (!shapes) continue;

      const isSelected = selectedEmirateId === em.id;
      const isDimmed = level === 'cities' && !isSelected;

      ctx.save();
      if (!isDimmed) {
        ctx.shadowColor = '#32574a26';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 1 / scale;
      }
      ctx.fillStyle =
        level === 'country'
          ? '#ecedcf'
          : isDimmed
            ? '#e7ebd8'
            : em.fillColor;
      ctx.fill(shapes.combined, 'evenodd');
      ctx.restore();
    }

    // 4. Major UAE highway corridors (cream casing + warm ochre centerline)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.1 / scale;
    ctx.strokeStyle = '#fff9d9';
    ctx.stroke(cache.roads);
    ctx.lineWidth = 0.78 / scale;
    ctx.strokeStyle = '#ba9960';
    ctx.stroke(cache.roads);
    ctx.restore();

    // 5. Internal dashed Emirate / municipal boundaries
    if (level !== 'country') {
      ctx.save();
      ctx.setLineDash([4 / scale, 4 / scale]);
      ctx.strokeStyle = '#617b64';
      ctx.lineWidth = 1.05 / scale;
      for (const em of UAE_EMIRATES_MAP) {
        const shapes = cache.emirates.get(em.id);
        if (shapes) ctx.stroke(shapes.mainland);
      }
      ctx.restore();
    }

    // 6. Outer coastline & offshore island crisp strokes
    ctx.save();
    for (const em of UAE_EMIRATES_MAP) {
      const shapes = cache.emirates.get(em.id);
      if (!shapes) continue;
      const isSelected = selectedEmirateId === em.id;
      const isDimmed = level === 'cities' && !isSelected;
      ctx.strokeStyle = isDimmed ? '#89a396' : '#416d58';
      ctx.lineWidth = (isSelected ? 1.75 : 1.3) / scale;
      ctx.stroke(shapes.combined);
    }
    ctx.restore();

    // 7. Verified City Boundary Outlines (when viewing an Emirate or zoomed into a City)
    if (level === 'cities' && selectedEmirate) {
      for (const city of selectedEmirate.cities) {
        const cityPath = cache.cities.get(`${selectedEmirate.id}:${city.name}`);
        if (!cityPath) continue;
        const isActiveCity = selectedCityName === city.name;

        ctx.save();
        ctx.fillStyle = isActiveCity ? 'rgba(39, 79, 145, 0.16)' : 'rgba(255, 252, 238, 0.25)';
        ctx.fill(cityPath, 'evenodd');
        ctx.strokeStyle = isActiveCity ? '#274f91' : '#597b6c';
        ctx.lineWidth = (isActiveCity ? 2.1 : 1.05) / scale;
        if (!isActiveCity) ctx.setLineDash([3.5 / scale, 3 / scale]);
        ctx.stroke(cityPath);
        ctx.restore();
      }
    }

    ctx.restore();

    // 8. Build HUD blocked zones so labels never collide with overlay cards
    const containerBox = container.getBoundingClientRect();
    const blocked: Rect[] = [];
    container.querySelectorAll<HTMLElement>('[data-atlas-hud]').forEach((el) => {
      const r = el.getBoundingClientRect();
      blocked.push({
        x: r.left - containerBox.left - 6,
        y: r.top - containerBox.top - 6,
        w: r.width + 12,
        h: r.height + 12,
      });
    });

    // 9. Project infrastructure markers to screen coordinates
    const screenMarkers: ScreenMarker[] = visibleInfraPoints
      .map((pt) => {
        const [sx, sy] = toScreen(pt.x, pt.y);
        return { ...pt, sx, sy };
      })
      .filter((m) => m.sx >= 6 && m.sy >= 6 && m.sx <= width - 6 && m.sy <= height - 6);

    const occupied: Rect[] = [
      ...blocked,
      ...screenMarkers.map((m) => ({ x: m.sx - 8, y: m.sy - 8, w: 16, h: 16 })),
    ];

    // 10. Water body & offshore island geographic labels
    ctx.textAlign = 'center';
    for (const water of UAE_WATER_LABELS) {
      const [sx, sy] = toScreen(water.x, water.y);
      ctx.font = 'italic 600 13px Georgia, serif';
      const w = ctx.measureText(water.name).width;
      const b: Rect = { x: sx - w / 2 - 4, y: sy - 13, w: w + 8, h: 17 };
      if (sx < 20 || sx > width - 20 || sy < 14 || sy > height - 24 || occupied.some((o) => rectsIntersect(o, b))) {
        continue;
      }
      drawText(water.name, sx, sy, '#4b756d', '#eef2e2');
      occupied.push(b);
    }

    if (level !== 'cities') {
      for (const isl of UAE_OFFSHORE_ISLANDS) {
        const [sx, sy] = toScreen(isl.x, isl.y);
        ctx.font = 'italic 500 11.5px Georgia, serif';
        const w = ctx.measureText(isl.name).width;
        const b: Rect = { x: sx - w / 2 - 3, y: sy - 12, w: w + 6, h: 15 };
        if (sx < 18 || sx > width - 18 || sy < 14 || sy > height - 24 || occupied.some((o) => rectsIntersect(o, b))) {
          continue;
        }
        drawText(isl.name, sx, sy - 5, '#4b6b62', '#eef2e2');
        occupied.push(b);
      }
    }

    // 11. Emirate labels (States view) or City markers & labels (Cities view)
    if (level === 'states') {
      for (const em of UAE_EMIRATES_MAP) {
        const [sx, sy] = toScreen(em.labelX, em.labelY);
        ctx.font = width < 580 ? '600 11.5px system-ui' : '650 13.5px system-ui';
        ctx.textAlign = 'center';
        const tw = Math.max(ctx.measureText(em.name).width, 72);
        const b: Rect = { x: sx - tw / 2, y: sy - 14, w: tw, h: 30 };
        if (sx < 30 || sx > width - 30 || sy < 16 || sy > height - 24 || occupied.some((o) => rectsIntersect(o, b))) {
          continue;
        }
        occupied.push(b);
        drawText(em.name, sx, sy, '#355a48', '#edf0d2');
        ctx.font = '11px system-ui';
        drawText(`${em.areaKm2} km²`, sx, sy + 14, '#3c6251', '#edf0d2');
      }
    }

    if (level === 'cities' && selectedEmirate) {
      for (const city of selectedEmirate.cities) {
        const [sx, sy] = toScreen(city.x, city.y);
        if (sx < 8 || sx > width - 8 || sy < 8 || sy > height - 8) continue;
        const isActive = selectedCityName === city.name;

        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, isActive || city.isCapital ? 4.8 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#274f91' : '#1b3937';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#fcfae9';
        ctx.stroke();
        ctx.restore();

        ctx.font = isActive || city.isCapital ? '700 13px Georgia, serif' : '600 12px Georgia, serif';
        ctx.textAlign = 'left';
        const tw = ctx.measureText(city.name).width;
        const b: Rect = { x: sx + 7, y: sy - 10, w: tw + 6, h: 16 };
        if (!occupied.some((o) => rectsIntersect(o, b))) {
          drawText(city.name, sx + 9, sy + 4, isActive ? '#274f91' : '#1b3937', '#f5f4e4');
          occupied.push(b);
        }
      }
    }

    // 12. Collision-avoiding infrastructure labels + leader lines
    const rank = (pt: UaeInfraPoint) =>
      pt.name.includes('International') ||
      pt.name === 'Khalifa Port' ||
      pt.name === 'Jebel Ali Port' ||
      pt.name.startsWith('ADGM') ||
      pt.name === 'DIFC'
        ? 0
        : 1;

    for (const m of [...screenMarkers].sort((a, b) => rank(a) - rank(b))) {
      ctx.font = width < 650 ? '600 11.5px system-ui' : '600 12.5px system-ui';
      ctx.textAlign = 'left';
      const w = Math.ceil(ctx.measureText(m.name).width);
      let placed: { tx: number; ty: number; r: Rect } | null = null;

      for (const radius of [12, 22, 36, 52]) {
        for (const [rx, ry] of [
          [1, -0.25],
          [-1, -0.25],
          [1, 1],
          [-1, -1],
          [1, -1],
          [-1, 1],
          [0, -1],
          [0, 1],
        ]) {
          const tx = m.sx + rx * radius - (rx < 0 ? w : rx === 0 ? w / 2 : 0);
          const ty = m.sy + ry * radius;
          const r: Rect = { x: tx - 4, y: ty - 13, w: w + 8, h: 17 };
          if (
            r.x < 6 ||
            r.y < 4 ||
            r.x + r.w > width - 6 ||
            r.y + r.h > height - 10 ||
            occupied.some((o) => rectsIntersect(o, r))
          ) {
            continue;
          }
          placed = { tx, ty, r };
          break;
        }
        if (placed) break;
      }

      if (!placed) continue;
      ctx.strokeStyle = `${INFRA_COLORS[m.type]}80`;
      ctx.lineWidth = 0.85;
      trace(m.sx, m.sy, Math.min(placed.tx + w, Math.max(placed.tx, m.sx)), placed.ty - 4);
      drawText(m.name, placed.tx, placed.ty, INFRA_COLORS[m.type], '#f5f4e4');
      occupied.push(placed.r);
      m.label = placed.r;
    }

    // 13. Infrastructure marker shapes (Airport circle, Seaport rounded square, Free-zone diamond)
    for (const m of screenMarkers) {
      ctx.save();
      ctx.translate(m.sx, m.sy);
      if (m.type === 'free') ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      if (m.type === 'airport') {
        ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      } else if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-4.5, -4.5, 9, 9, m.type === 'port' ? 2 : 0);
      } else {
        ctx.rect(-4.5, -4.5, 9, 9);
      }
      ctx.fillStyle = INFRA_COLORS[m.type];
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#fcfae9';
      ctx.stroke();
      ctx.restore();
    }

    markersRef.current = screenMarkers;

    // 14. Dynamic cartographic scale bar (bottom-left)
    const kmChoices = [50, 25, 10, 5];
    let chosenKm = 50;
    let barPx = UAE_SCALE_50KM * scale;
    for (const km of kmChoices) {
      const candidate = (UAE_SCALE_50KM * (km / 50)) * scale;
      if (candidate >= 42 && candidate <= 150) {
        chosenKm = km;
        barPx = candidate;
        break;
      }
    }
    const sy = height - 20;
    ctx.font = '600 11.5px system-ui';
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#254a42';
    ctx.lineWidth = 1.3;
    trace(18, sy, 18 + barPx, sy);
    trace(18, sy - 4, 18, sy + 4);
    trace(18 + barPx, sy - 4, 18 + barPx, sy + 4);
    drawText(`${chosenKm} km`, 18, sy - 7, '#254a42', '#eef1dc');
  }, [activeBounds, ensurePathCache, level, selectedCityName, selectedEmirate, selectedEmirateId, visibleInfraPoints]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    drawAtlas();
    const ro = new ResizeObserver(() => drawAtlas());
    ro.observe(container);
    return () => ro.disconnect();
  }, [drawAtlas]);

  const findMarkerAt = (x: number, y: number): ScreenMarker | undefined => {
    return [...markersRef.current]
      .sort((a, b) => Math.hypot(x - a.sx, y - a.sy) - Math.hypot(x - b.sx, y - b.sy))
      .find(
        (m) =>
          Math.hypot(x - m.sx, y - m.sy) < 11 ||
          (m.label && rectsIntersect({ x, y, w: 1, h: 1 }, m.label))
      );
  };

  const handleCanvasClick = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const cache = ensurePathCache();
    if (!canvas || !cache) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    // Check if user tapped an infrastructure point first
    const hitMarker = findMarkerAt(sx, sy);
    if (hitMarker) {
      setHoveredInfra({ point: hitMarker, x: sx, y: sy });
      return;
    }

    // Convert screen click to map SVG coordinates
    const { scale, ox, oy } = viewTransformRef.current;
    const mx = (sx - ox) / scale;
    const my = (sy - oy) / scale;

    // Country -> States drill-down on click
    if (level === 'country') {
      setLevel('states');
      return;
    }

    // Cities level: check if user clicked a city pin or city boundary outline
    if (level === 'cities' && selectedEmirate) {
      for (const city of selectedEmirate.cities) {
        const cx = ox + city.x * scale;
        const cy = oy + city.y * scale;
        if (Math.hypot(sx - cx, sy - cy) < 16) {
          setSelectedCityName((prev) => (prev === city.name ? null : city.name));
          return;
        }
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (const city of selectedEmirate.cities) {
        const cityPath = cache.cities.get(`${selectedEmirate.id}:${city.name}`);
        if (cityPath && ctx.isPointInPath(cityPath, mx, my, 'evenodd')) {
          ctx.restore();
          setSelectedCityName((prev) => (prev === city.name ? null : city.name));
          return;
        }
      }
      ctx.restore();
    }

    // Check if user clicked any Emirate polygon (switches into that Emirate's cities view)
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const em of UAE_EMIRATES_MAP) {
      const shapes = cache.emirates.get(em.id);
      if (shapes && ctx.isPointInPath(shapes.combined, mx, my, 'evenodd')) {
        ctx.restore();
        setSelectedEmirateId(em.id);
        setSelectedCityName(null);
        setLevel('cities');
        return;
      }
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      ox: panOffsetRef.current[0],
      oy: panOffsetRef.current[1],
      moved: false,
    };
    setIsDragging(true);
    setHoveredInfra(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) {
      if (e.pointerType === 'mouse') {
        const rect = e.currentTarget.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const hit = findMarkerAt(sx, sy);
        setHoveredInfra(hit ? { point: hit, x: sx, y: sy } : null);
      }
      return;
    }
    if (drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    panOffsetRef.current = [drag.ox + dx, drag.oy + dy];
    drawAtlas();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const moved = drag.moved;
    dragRef.current = null;
    setIsDragging(false);
    if (!moved) {
      handleCanvasClick(e.clientX, e.clientY);
    }
  };

  const headingTitle = selectedCity
    ? selectedCity.name
    : selectedEmirate
      ? selectedEmirate.name
      : 'United Arab Emirates';

  const headingArea = selectedEmirate ? selectedEmirate.areaKm2 : UAE_TOTAL_AREA_KM2;

  return (
    <div
      data-testid="uae-verified-map"
      className="mt-5 border border-[#a9bfaf] bg-[#c9e0e0] shadow-[0_8px_28px_rgba(35,71,66,0.12)]"
    >
      {/* Full-Bleed Editorial Cartographic Atlas Canvas */}
      <div
        ref={containerRef}
        className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] overflow-hidden isolate select-none"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Interactive land and infrastructure atlas of the United Arab Emirates showing emirates, offshore islands, cities, airports, seaports and free zones"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => setHoveredInfra(null)}
          className={`block w-full h-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        />

        {/* Top-Left Floating Atlas Heading Card (matches reference style) */}
        <header
          data-atlas-hud
          className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 max-w-[270px] sm:max-w-[300px] bg-[#f9fbf4]/94 border border-[#a9bfaf] rounded-[4px] px-4 py-3.5 shadow-[0_5px_22px_rgba(35,71,66,0.10)] text-[#1b3937]"
        >
          <h2 className="font-serif font-normal text-[1.75rem] sm:text-[2.2rem] tracking-[-0.04em] leading-none text-[#1b3937]">
            {headingTitle}
          </h2>
          <p className="text-[13px] mt-1 mb-2.5 text-[#536b62]">
            {selectedCity
              ? `${selectedEmirate?.name ?? 'UAE'} · Municipal city outline`
              : 'Land & infrastructure'}
          </p>
          <strong className="block text-[19px] leading-tight tabular-figures text-[#1b3937]">
            {headingArea} <span className="text-[13px] font-semibold">km²</span>
          </strong>
          <small className="block mt-0.5 text-[11.5px] text-[#52695f]">
            {selectedCity
              ? `${selectedEmirate?.name} emirate area · verified outline`
              : 'Federal land area · islands included'}
          </small>

          {/* Compact Country -> States -> Cities Breadcrumb inside Atlas Card */}
          <div className="mt-3 pt-2.5 border-t border-[#c4d4c9] flex flex-wrap items-center gap-1 text-[11.5px]">
            <button
              type="button"
              onClick={() => {
                setLevel('country');
                setSelectedEmirateId(null);
                setSelectedCityName(null);
              }}
              className={`cursor-pointer font-semibold ${
                level === 'country'
                  ? 'text-[#274f91]'
                  : 'text-[#355d54] underline underline-offset-2 hover:text-[#1b3937]'
              }`}
            >
              UAE
            </button>

            {level === 'country' ? (
              <button
                type="button"
                onClick={() => setLevel('states')}
                className="ml-auto px-2 py-0.5 bg-[#1b3937] text-[#f9fbf4] rounded-[3px] font-medium hover:bg-[#274f91] transition-colors cursor-pointer"
              >
                Explore 7 States →
              </button>
            ) : (
              <>
                <ChevronRight size={12} className="text-[#52695f]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => {
                    setLevel('states');
                    setSelectedEmirateId(null);
                    setSelectedCityName(null);
                  }}
                  className={`cursor-pointer font-semibold ${
                    level === 'states'
                      ? 'text-[#274f91]'
                      : 'text-[#355d54] underline underline-offset-2 hover:text-[#1b3937]'
                  }`}
                >
                  States
                </button>
              </>
            )}

            {level === 'cities' && selectedEmirate && (
              <>
                <ChevronRight size={12} className="text-[#52695f]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setSelectedCityName(null)}
                  className={`cursor-pointer font-semibold ${
                    !selectedCity
                      ? 'text-[#274f91]'
                      : 'text-[#355d54] underline underline-offset-2 hover:text-[#1b3937]'
                  }`}
                >
                  {selectedEmirate.name}
                </button>
              </>
            )}

            {selectedCity && (
              <>
                <ChevronRight size={12} className="text-[#52695f]" aria-hidden="true" />
                <span className="font-semibold text-[#274f91]">{selectedCity.name}</span>
              </>
            )}
          </div>
        </header>

        {/* Top-Right Compass Rose (exact reference design) */}
        <div
          data-atlas-hud
          aria-label="North"
          className="pointer-events-none absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-[49px] h-[61px] rounded-full bg-[#f9fbf4]/94 border border-[#a9bfaf] shadow-[0_5px_22px_rgba(35,71,66,0.10)] grid content-center justify-items-center gap-0.5 text-[12px] font-bold text-[#1b3937]"
        >
          <span>N</span>
          <svg viewBox="0 0 22 25" width="20" height="23" aria-hidden="true">
            <path d="M11 2 19 23 11 17 3 23Z" fill="#243c39" />
            <path d="M11 2v15l-8 6Z" fill="#728681" />
          </svg>
        </div>

        {/* Bottom-Right Map Key / Legend (matches reference style) */}
        <aside
          data-atlas-hud
          aria-label="Map legend"
          className="pointer-events-none absolute right-3.5 bottom-10 sm:right-5 sm:bottom-9 bg-[#f9fbf4]/94 border border-[#a9bfaf] rounded-[4px] px-3.5 py-2.5 shadow-[0_5px_22px_rgba(35,71,66,0.10)] text-[12.5px] text-[#1b3937] grid gap-1.5"
        >
          <div className="flex items-center gap-2">
            <i className="block w-2.5 h-2.5 rounded-full bg-[#274f91] shrink-0" />
            <span>Airport</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="block w-2.5 h-2.5 rounded-[2px] bg-[#007672] shrink-0" />
            <span>Seaport</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="block w-2.5 h-2.5 rotate-45 bg-[#9a502b] shrink-0" />
            <span>Free-zone location</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="block w-3.5 h-0 border-t-2 border-dashed border-[#597b6c] shrink-0" />
            <span>Municipal boundary</span>
          </div>
          <p className="hidden sm:block border-t border-[#b7c8c0] mt-0.5 pt-1.5 text-[11.5px] text-[#52695f]">
            Drag to move · Click to drill down
          </p>
        </aside>

        {/* Floating Hover / Tap Infrastructure Tooltip */}
        {hoveredInfra && (
          <section
            aria-live="polite"
            className="pointer-events-none absolute z-10 max-w-[270px] bg-[#f9fbf4]/96 border border-[#a9bfaf] rounded-[4px] px-3 py-2.5 shadow-[0_6px_22px_rgba(35,71,66,0.16)] text-[13px] leading-snug text-[#1b3937]"
            style={{
              left: Math.max(10, Math.min(hoveredInfra.x + 14, (containerRef.current?.clientWidth ?? 600) - 280)),
              top: Math.max(10, Math.min(hoveredInfra.y + 12, (containerRef.current?.clientHeight ?? 480) - 96)),
            }}
          >
            <b className="block font-semibold text-[#1b3937]">{hoveredInfra.point.name}</b>
            <span className="block text-[#456257] text-[12px]">{hoveredInfra.point.kind}</span>
            <span className="block text-[#52695f] text-[12px] mt-0.5">
              {hoveredInfra.point.measure}
            </span>
          </section>
        )}

        {/* Bottom-Right Sources Credit */}
        <aside
          data-atlas-hud
          aria-label="Map sources"
          className="absolute bottom-1.5 right-2 flex flex-wrap justify-end gap-x-3 gap-y-0.5 px-2 py-0.5 bg-[#f9fbf4]/92 border border-[#a9bfaf] rounded-[3px] text-[11px] text-[#355d54]"
        >
          <span>FCSC Land Statistics</span>
          <span>geoBoundaries ADM1</span>
          <span>OpenStreetMap</span>
        </aside>
      </div>

      {/* Clean Interactive Drill-Down Strip Below Atlas: Country -> States -> Cities */}
      <div className="bg-[#f9fbf4] border-t border-[#a9bfaf] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-[#1b3937]">
        {level === 'country' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52695f]">
              Step 1 · Country:
            </span>
            <button
              type="button"
              onClick={() => setLevel('states')}
              className="px-3 py-1.5 text-xs font-semibold bg-[#1b3937] text-[#f9fbf4] rounded-[3px] hover:bg-[#274f91] transition-colors cursor-pointer"
            >
              Click United Arab Emirates to show 7 States (Emirates) →
            </button>
          </div>
        )}

        {level === 'states' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52695f] mr-1">
              States (Emirates):
            </span>
            {UAE_EMIRATES_MAP.map((em) => (
              <button
                key={em.id}
                type="button"
                onClick={() => {
                  setSelectedEmirateId(em.id);
                  setSelectedCityName(null);
                  setLevel('cities');
                }}
                className="px-2.5 py-1 text-xs font-medium bg-[#edf2e4] text-[#1b3937] border border-[#a9bfaf] rounded-[3px] hover:bg-[#1b3937] hover:text-[#f9fbf4] transition-colors cursor-pointer"
              >
                {em.name}
              </button>
            ))}
          </div>
        )}

        {level === 'cities' && selectedEmirate && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52695f] mr-1">
              {selectedEmirate.name} Cities:
            </span>
            {selectedEmirate.cities.map((city) => {
              const isActive = selectedCityName === city.name;
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() =>
                    setSelectedCityName((prev) => (prev === city.name ? null : city.name))
                  }
                  className={`px-2.5 py-1 text-xs font-medium border rounded-[3px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#274f91] text-white border-[#274f91]'
                      : 'bg-[#edf2e4] text-[#1b3937] border-[#a9bfaf] hover:bg-[#1b3937] hover:text-[#f9fbf4]'
                  }`}
                >
                  {city.name}
                </button>
              );
            })}
          </div>
        )}

        {level !== 'country' && (
          <button
            type="button"
            onClick={() => {
              panOffsetRef.current = [0, 0];
              setLevel('country');
              setSelectedEmirateId(null);
              setSelectedCityName(null);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#355d54] border border-[#a9bfaf] rounded-[3px] hover:bg-[#1b3937] hover:text-[#f9fbf4] transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Reset View</span>
          </button>
        )}
      </div>
    </div>
  );
}
