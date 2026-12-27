import { useEffect, useRef } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { animateWhileVisible } from '../lib/frame';
import { createEarth } from '../lib/earth';

// Pinned "film" scene between the hero and the scam demo: a frame opens to full screen
// on Earth from orbit, scrolling takes it from night, through sunrise, to day, and
// the camera then dives towards Punjab and dissolves into the demo, where a text arrives on a phone.
const SHOTS = [
  { line: 'Find the weakness.', sub: 'Penetration testing, malware analysis and OSINT' },
  { line: 'Respond when it strikes.', sub: 'Incident response and threat analysis' },
  { line: 'Build it to hold.', sub: 'Hardened, audited web platforms and AI agents' },
];

// the section is 290vh tall: 102vh of story, 32vh of dive, 22vh over Punjab, then 34vh for the hand-over (the next section starts 12vh early, hidden by its own top padding)
const STORY = 102 / 190, ARRIVE = 134 / 190, DIVE = 156 / 190;
const RAD = Math.PI / 180;
const HOME = { lon: 75.8, lat: 31.2 }; // Phagwara, Punjab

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
        const w = canvas.clientWidth, h = canvas.clientHeight, at = progress.get();
        const p = Math.min(1, at / STORY);
        const k = Math.min(1, Math.max(0, (at - STORY) / (ARRIVE - STORY))), dive = k * k * (3 - 2 * k);
        // night over South Asia -> sunrise on the horizon -> daylight
        const day = p < 0.6 ? mix(-1.7, -0.85, p / 0.6) : mix(-0.85, 0.9, (p - 0.6) / 0.3);
        const r0 = Math.max(w * 0.62, h * 0.75) * mix(1.12, 0.94, p);
        const top = h * mix(0.61, 0.64, p / 0.5);
        const r = mix(r0, Math.max(h * 1.15, w * 0.6), dive);
        const cx = w * 0.5, cy = mix(top + r0, h * 0.5, dive);
        const rise = mix(-0.1, 0.13, (p - 0.3) / 0.36);
        const ang = 0.34; // where on the limb the sun comes up
        const reach = r + rise * h;
        const lon = (80 - p * 34) * RAD - t * 0.004;
        const turn = Math.atan2(Math.sin(HOME.lon * RAD - lon), Math.cos(HOME.lon * RAD - lon)); // the short way round
        earth!.render({
          cx, cy, r, time: t, space: true,
          lon: lon + turn * dive, lat: mix(-0.42, HOME.lat * RAD, dive),
          sun: [mix(Math.sin(ang) * 0.9, -0.35, dive), mix(mix(0.4, 0.8, p / 0.6), 0.45, dive), day],
          flare: { x: cx + Math.sin(ang) * reach, y: cy - Math.cos(ang) * reach, power: mix(0, 1, (p - 0.3) / 0.14) * mix(1, 0.45, (p - 0.7) / 0.2) * (1 - dive) },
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
  const from = (i / n) * STORY, to = ((i + 1) / n) * STORY;
  const keys = [from, from + 0.05, to - 0.035, to];
  const opacity = useTransform(progress, keys, [0, 1, 1, 0]);
  // no blur, and exactly full size while it is being read, so the text stays sharp
  const scale = useTransform(progress, keys, [0.9, 1, 1, 1.08]);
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
  // the scene starts as a framed screen on the page, opens to full bleed, and dissolves at the end
  const frame = useTransform(progress, [0, 0.07], ['inset(12% 9% 12% 9% round 32px)', 'inset(0% 0% 0% 0% round 0px)']);
  const bars = useTransform(progress, [0, 0.08, STORY, STORY + 0.07], [0, 1, 1, 0]);
  const fade = useTransform(progress, [DIVE - 0.022, DIVE + 0.025], [1, 0]);
  const pin = useTransform(progress, [ARRIVE - 0.004, ARRIVE + 0.012], [0, 1]);

  // the navbar steps aside while the letterbox is closed (see .cinema in index.css)
  useMotionValueEvent(progress, 'change', (p) => {
    document.documentElement.classList.toggle('cinema', !reduce && p > 0.03 && p < DIVE);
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
    <section ref={ref} aria-label="What I do" className="pointer-events-none relative -mb-[52vh] h-[290vh]">
      <motion.div style={{ clipPath: frame, opacity: fade }} className="sticky top-0 h-[100lvh] overflow-hidden bg-[#020306]">
        <Orbit progress={progress} />
        {SHOTS.map((s, i) => <Shot key={s.line} i={i} progress={progress} />)}
        <motion.div style={{ opacity: pin }} className="absolute left-1/2 top-1/2">
          <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-[#ffb36b] shadow-[0_0_0_5px_rgb(255_179_107/0.35),0_0_24px_6px_rgb(255_179_107/0.6)]" />
          <p className="absolute left-0 top-5 w-max -translate-x-1/2 rounded-full md:left-6 md:top-0 md:-translate-y-1/2 md:translate-x-0 bg-black/70 px-4 py-2 text-base font-medium text-[#f8f1e4]">Phagwara, Punjab</p>
        </motion.div>
        <motion.div aria-hidden style={{ scaleY: bars }} className="absolute inset-x-0 top-0 h-[10vh] origin-top bg-black" />
        <motion.div aria-hidden style={{ scaleY: bars }} className="absolute inset-x-0 bottom-0 h-[10vh] origin-bottom bg-black" />
      </motion.div>
    </section>
  );
}
