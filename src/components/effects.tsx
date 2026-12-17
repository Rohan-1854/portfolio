import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';

const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEFX$%&';
const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Returns `text` "decrypting": random glyphs that lock into the real letters left to right. */
export function useScramble(text: string, run: boolean, { speed = 28, stagger = 2.2 } = {}) {
  const [out, setOut] = useState(run ? '' : text.replace(/\S/g, ' '));
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (reduced()) { setOut(text); return; }
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      const done = Math.floor(frame / stagger);
      setOut(text.split('').map((c, i) => (c === ' ' ? ' ' : i < done ? c : rand())).join(''));
      if (done >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, run, speed, stagger, nonce]);
  return { text: out, replay: () => setNonce((n) => n + 1) };
}

/** Text that decrypts when it scrolls into view, and again on hover. */
export function ScrambleText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const { text: shown, replay } = useScramble(text, inView, { speed: 32, stagger: 1.6 });
  return (
    <span ref={ref} className={className} onMouseEnter={replay} aria-label={text}>
      <span aria-hidden>{shown || ' '}</span>
    </span>
  );
}

/** Pulls its child toward the cursor while hovered. */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.4 });
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className}`}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        if (reduced()) return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}
