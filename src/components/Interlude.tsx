import { useEffect, useRef } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { animateWhileVisible } from '../lib/frame';
import { createEarth } from '../lib/earth';

// Pinned "film" scene between the hero and About: a frame opens to full screen
// on Earth from orbit, and scrolling takes it from night, through sunrise, to day.
const SHOTS = [
  { line: 'Find the weakness.', sub: 'Penetration testing, malware analysis and OSINT' },
  { line: 'Respond when it strikes.', sub: 'Incident response and threat analysis' },
  { line: 'Build it to hold.', sub: 'Hardened, audited web platforms and AI agents' },
];

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, Math.max(0, k));

function Orbit({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let earth: ReturnType<typeof createEarth> = null;
    let stop = () => {};
    // the imagery is only fetched once the visitor is on the way here
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      earth = createEarth(canvas, { big: true });
      if (!earth) return;
      stop = animateWhileVisible(canvas, (t) => {
        const w = canvas.clientWidth, h = canvas.clientHeight, p = progress.get();
        // night over South Asia -> sunrise on the horizon -> daylight
        const day = p < 0.6 ? mix(-1.7, -0.85, p / 0.6) : mix(-0.85, 0.9, (p - 0.6) / 0.3);
        const r = Math.max(w * 0.62, h * 0.75) * mix(1.12, 0.94, p);
        const top = h * mix(0.61, 0.64, p / 0.5);
        const cx = w * 0.5, cy = top + r;
        const rise = mix(-0.1, 0.13, (p - 0.3) / 0.36);
        const ang = 0.34; // where on the limb the sun comes up
        const reach = r + rise * h;
        earth!.render({
          cx, cy, r, time: t, space: true,
          lon: (80 - p * 34) * (Math.PI / 180) - t * 0.004, lat: -0.42,
          sun: [Math.sin(ang) * 0.9, mix(0.4, 0.8, p / 0.6), day],
          flare: { x: cx + Math.sin(ang) * reach, y: cy - Math.cos(ang) * reach, power: mix(0, 1, (p - 0.3) / 0.14) * mix(1, 0.45, (p - 0.7) / 0.2) },
        });
      }, () => earth!.sharp);
    }, { rootMargin: '100% 0px' });
    io.observe(canvas);
    return () => { io.disconnect(); stop(); earth?.dispose(); };
  }, [progress]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}

function Shot({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const { line, sub } = SHOTS[i];
  const n = SHOTS.length;
  const last = i === n - 1;
  const from = i / n, to = (i + 1) / n;
  const keys = [from, from + 0.07, to - 0.05, to];
  const opacity = useTransform(progress, keys, [0, 1, 1, last ? 1 : 0]);
  // no blur, and exactly full size while it is being read, so the text stays sharp
  const scale = useTransform(progress, keys, [0.9, 1, 1, last ? 1 : 1.08]);
  return (
    <motion.div style={{ opacity, scale }} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-[11vw] font-semibold leading-[1.02] tracking-tight text-[#f8f1e4] [text-shadow:0_2px_40px_rgb(0_0_0/0.55)] md:text-[7vw]">{line}</p>
      <p className="mt-6 max-w-xl text-base text-[#f8f1e4] [text-shadow:0_1px_14px_rgb(0_0_0/0.9)] sm:text-xl">{sub}</p>
    </motion.div>
  );
}

export default function Interlude() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });
  // the scene starts as a framed screen on the page and opens to full bleed
  const frame = useTransform(progress, [0, 0.07, 0.95, 1], ['inset(12% 9% 12% 9% round 32px)', 'inset(0% 0% 0% 0% round 0px)', 'inset(0% 0% 0% 0% round 0px)', 'inset(12% 9% 12% 9% round 32px)']);
  const bars = useTransform(progress, [0, 0.08, 0.94, 1], [0, 1, 1, 0]);

  // the navbar steps aside while the letterbox is closed (see .cinema in index.css)
  useMotionValueEvent(progress, 'change', (p) => {
    document.documentElement.classList.toggle('cinema', !reduce && p > 0.04 && p < 0.97);
  });
  useEffect(() => () => document.documentElement.classList.remove('cinema'), []);

  if (reduce) {
    return (
      <section ref={ref} aria-label="What I do" className="section space-y-14 text-center">
        {SHOTS.map((s) => (
          <div key={s.line}>
            <p className="heading">{s.line}</p>
            <p className="mt-4 text-sand-200">{s.sub}</p>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} aria-label="What I do" className="relative h-[340vh]">
      <motion.div style={{ clipPath: frame }} className="sticky top-0 h-[100svh] overflow-hidden bg-[#020306]">
        <Orbit progress={progress} />
        {SHOTS.map((s, i) => <Shot key={s.line} i={i} progress={progress} />)}
        <motion.div aria-hidden style={{ scaleY: bars }} className="absolute inset-x-0 top-0 h-[10vh] origin-top bg-black" />
        <motion.div aria-hidden style={{ scaleY: bars }} className="absolute inset-x-0 bottom-0 h-[10vh] origin-bottom bg-black" />
      </motion.div>
    </section>
  );
}
