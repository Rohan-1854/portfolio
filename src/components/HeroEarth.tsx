import { useEffect, useRef } from 'react';
import { animateWhileVisible, fitCanvas } from '../lib/frame';
import { createEarth, toView } from '../lib/earth';
import { currentTheme, type ThemeId } from '../lib/theme';

// Hero centrepiece: a sunlit Earth with arcs of light between cities
// (decorative, not real traffic). Scrolling pushes the camera into it.
type V3 = [number, number, number];
const RAD = Math.PI / 180;
const at = (lat: number, lon: number): V3 => [
  Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD),
];
const CITIES: V3[] = [
  [31.2, 75.8], [28.6, 77.2], [19.1, 72.9], [13, 77.6], [1.35, 103.8], [35.7, 139.7], [22.3, 114.2], [37.6, 127], [-33.9, 151.2],
  [25.2, 55.3], [51.5, -0.1], [52.5, 13.4], [59.3, 18.1], [41, 29], [30, 31.2], [-1.3, 36.8], [-26.2, 28], [6.5, 3.4],
  [40.7, -74], [37.8, -122.4], [43.7, -79.4], [19.4, -99.1], [-23.5, -46.6], [-34.6, -58.4],
].map(([a, b]) => at(a, b));

// how strongly each theme colors the planet; the rest keep it natural
const GRADE: Partial<Record<ThemeId, number>> = { matrix: 0.75, synthwave: 0.45, aurora: 0.4, dracula: 0.35, catppuccin: 0.3, tokyo: 0.3, gruvbox: 0.35 };
const LIGHT: ThemeId[] = ['cream', 'nord', 'brutal'];

type Arc = { a: V3; b: V3; start: number; life: number };
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);

function newArc(t: number): Arc {
  const a = CITIES[Math.floor(Math.random() * CITIES.length)];
  let b = a;
  for (let i = 0; i < 40; i++) {
    b = CITIES[Math.floor(Math.random() * CITIES.length)];
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    if (dot < 0.95 && dot > -0.3) break;
  }
  return { a, b, start: t + Math.random() * 3, life: 2.4 + Math.random() * 1.6 };
}

/** Point on the great circle from a to b, lifted off the surface mid-way. */
function onArc({ a, b }: Arc, k: number): V3 {
  const om = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) || 0.001;
  const s = Math.sin(om), p = Math.sin((1 - k) * om) / s, q = Math.sin(k * om) / s;
  const lift = 1.003 + Math.sin(k * Math.PI) * 0.13 * om;
  return [(a[0] * p + b[0] * q) * lift, (a[1] * p + b[1] * q) * lift, (a[2] * p + b[2] * q) * lift];
}

export default function HeroEarth({ ready }: { ready: boolean }) {
  const globe = useRef<HTMLCanvasElement>(null);
  const lines = useRef<HTMLCanvasElement>(null);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useEffect(() => {
    const earth = createEarth(globe.current!, { big: window.innerWidth >= 1024 });
    if (!earth) return;
    const ctx = lines.current!.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
    const arcs = Array.from({ length: 8 }, () => newArc(0));
    let intro = -1;
    let tint: V3 = [1, 1, 1], amount = 0, shadow = 0;
    const readTheme = () => {
      const id = currentTheme();
      const v = getComputedStyle(document.documentElement).getPropertyValue('--sand-300').trim().split(/\s+/).map((n) => +n / 255);
      if (v.length === 3) tint = v as V3;
      amount = GRADE[id] ?? 0;
      shadow = LIGHT.includes(id) ? 0.34 : 0;
    };
    readTheme();
    window.addEventListener('themechange', readTheme);

    const draw = (t: number) => {
      const { w, h } = fitCanvas(lines.current!, ctx);
      ctx.clearRect(0, 0, w, h);
      if (!earth.ready || (!readyRef.current && !reduce)) return;
      if (intro < 0) intro = t;
      const enter = reduce ? 1 : easeOut(clamp((t - intro) / 2.8));
      const push = reduce ? 0 : clamp(window.scrollY / Math.max(h, 1));
      const wide = w >= 1024;
      const base = wide ? Math.min(w * 0.215, h * 0.39) : Math.min(w * 0.3, h * 0.145);
      const r = base * (1.35 - 0.35 * enter) * (1 + push * push * 1.6);
      const homeX = wide ? w * 0.775 : w * 0.8;
      const cx = homeX + (w / 2 - homeX) * push;
      const cy = (wide ? h * 0.5 : h * 0.2) + push * h * 0.3;
      const alpha = enter * (1 - clamp((push - 0.6) / 0.4));

      tilt.x += (mouse.x - tilt.x) * 0.04;
      tilt.y += (mouse.y - tilt.y) * 0.04;
      // opens on South Asia, then turns eastward like the real planet
      const lon = 78 * RAD - (t - intro) * 0.035 - tilt.x * 0.2 - push * 0.7 + (1 - enter) * 0.9;
      const lat = 16 * RAD + tilt.y * 0.12;
      earth.render({ cx, cy, r, lon, lat, sun: [-0.62 + tilt.x * 0.12, 0.5, 0.62], time: t, alpha, tint, tintAmount: amount, shadow });

      ctx.lineCap = 'round';
      const project = (v: V3) => {
        const [x, y, z] = toView(v, lon, lat);
        return { x: cx + x * r, y: cy - y * r, seen: z > 0 || Math.hypot(x, y) > 1.0, z };
      };
      arcs.forEach((arc, i) => {
        const k = (t - arc.start) / arc.life;
        if (k > 1.35 || k < -3) { arcs[i] = newArc(t); return; }
        if (k < 0) return;
        const head = easeOut(clamp(k)), tail = clamp((k - 0.35) / 0.9);
        const fade = alpha * (1 - clamp((k - 1) / 0.35));
        const steps = 32;
        let prev = project(onArc(arc, tail));
        for (let s = 1; s <= steps; s++) {
          const q = project(onArc(arc, tail + ((head - tail) * s) / steps));
          if (q.seen && prev.seen) {
            const glow = fade * (s / steps);
            for (const [width, color] of [[5, `rgb(255 170 90 / ${glow * 0.22})`], [1.5, `rgb(255 226 184 / ${glow * 0.95})`]] as const) {
              ctx.lineWidth = width; ctx.strokeStyle = color;
              ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
          prev = q;
        }
        const land = clamp((k - 0.85) / 0.5), end = project(arc.b);
        if (land > 0 && end.z > 0.1) {
          ctx.strokeStyle = `rgb(255 214 160 / ${alpha * (1 - land)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.ellipse(end.x, end.y, 2 + land * 14, (2 + land * 14) * Math.max(end.z, 0.3), 0, 0, Math.PI * 2); ctx.stroke();
        }
      });
    };

    const onMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reduce) window.addEventListener('mousemove', onMove, { passive: true });
    const stop = animateWhileVisible(globe.current!, draw, () => earth.sharp);
    return () => {
      stop();
      earth.dispose();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('themechange', readTheme);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(black_72%,transparent)]">
      <canvas ref={globe} className="absolute inset-0 h-full w-full" />
      <canvas ref={lines} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
