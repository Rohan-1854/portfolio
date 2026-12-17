import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Download, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../data/profile';
import { LeetCodeIcon } from './icons';

/** Drop a video at public/hero.mp4 (and optionally public/hero-poster.jpg) and it
 *  plays behind the hero. Without it, an animated particle network is shown. */
const HERO_VIDEO = '/hero.mp4';

function useTypewriter(words: string[], run: boolean) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!run) return;
    let w = 0, c = 0, deleting = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[w];
      c += deleting ? -1 : 1;
      setText(word.slice(0, c));
      let delay = deleting ? 40 : 85;
      if (!deleting && c === word.length) { deleting = true; delay = 1600; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, 400);
    return () => clearTimeout(t);
  }, [words, run]);
  return text;
}

function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let pts: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(110, Math.floor((w * h) / 14000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.6 + 0.4,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(217,198,165,${(1 - d / 130) * 0.22})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = 'rgba(243,235,221,0.75)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    resize(); draw();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMove); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}

export default function Hero({ ready }: { ready: boolean }) {
  const [hasVideo, setHasVideo] = useState(true);
  const role = useTypewriter(profile.roles, ready);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 160]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);
  const scale = useTransform(scrollY, [0, 600], [1, 1.15]);

  const letters = profile.name.split('');

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden">
      {/* Background media */}
      <motion.div className="absolute inset-0" style={{ scale }}>
        {hasVideo && (
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-40"
            autoPlay muted loop playsInline preload="metadata"
            onError={() => setHasVideo(false)}
          >
            <source src={HERO_VIDEO} type="video/mp4" onError={() => setHasVideo(false)} />
          </video>
        )}
        <ParticleField />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-900/30 via-ink-900/50 to-ink-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(200,170,126,0.18),transparent_60%)]" />
      </motion.div>

      <motion.div style={{ y, opacity }} className="relative mx-auto w-full max-w-6xl px-4 pt-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="glass mb-8 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-sand-200"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Open to internships & full-time roles
        </motion.div>

        <h1 className="font-display text-[15vw] font-semibold leading-[0.9] tracking-tight text-sand-50 sm:text-[11vw] lg:text-[9rem]" aria-label={profile.name}>
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden
              className={`inline-block ${i >= 6 ? 'text-gradient -mb-[0.15em] pb-[0.15em] pr-[0.04em]' : ''}`}
              initial={{ y: '110%', opacity: 0, rotate: 8 }}
              animate={ready ? { y: 0, opacity: 1, rotate: 0 } : {}}
              transition={{ delay: 0.15 + i * 0.05, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-6 font-mono text-lg text-sand-300 sm:text-2xl"
        >
          <span className="text-sand-500">&gt; </span>
          {role}
          <span className="ml-0.5 inline-block h-6 w-[2px] translate-y-1 animate-pulse bg-sand-300" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.05, duration: 0.8 }}
          className="mt-6 max-w-xl text-base leading-relaxed text-sand-200/75 sm:text-lg"
        >
          {profile.tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-10 flex flex-wrap items-center gap-3"
        >
          <a href="#projects" className="btn-primary">View my work</a>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="btn-ghost">
            <Download size={16} /> Resume
          </a>
          <div className="ml-1 flex gap-2">
            {[
              { href: profile.socials.github, icon: <Github size={18} />, label: 'GitHub' },
              { href: profile.socials.linkedin, icon: <Linkedin size={18} />, label: 'LinkedIn' },
              { href: profile.socials.leetcode, icon: <LeetCodeIcon size={17} />, label: 'LeetCode' },
              { href: `mailto:${profile.email}`, icon: <Mail size={18} />, label: 'Email' },
            ].map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                className="glass flex h-11 w-11 items-center justify-center rounded-full text-sand-200 transition hover:-translate-y-1 hover:text-sand-50">
                {s.icon}
              </a>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.button
        onClick={() => window.dispatchEvent(new Event('open-terminal'))}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.8 }}
        className="absolute bottom-8 left-6 hidden items-center gap-2 rounded-lg border border-sand-200/10 bg-ink-900/40 px-3 py-2 font-mono text-xs text-sand-300 backdrop-blur transition hover:border-emerald-400/40 hover:text-emerald-300 md:flex"
      >
        press <kbd className="rounded border border-sand-200/20 px-1.5 text-sand-100">~</kbd> to open the terminal
      </motion.button>

      <motion.a
        href="#about"
        aria-label="Scroll to About"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.6 }}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-sand-400"
      >
        Scroll
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
          <ArrowDown size={14} />
        </motion.span>
      </motion.a>
    </section>
  );
}
