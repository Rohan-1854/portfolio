import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

// Soft glowing cursor follower, only on devices with a fine pointer.
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 300, damping: 30 });
  const sy = useSpring(y, { stiffness: 300, damping: 30 });

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    setEnabled(true);
    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHovering(!!t.closest('a,button,[data-hover]'));
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div
        aria-hidden
        className={`pointer-events-none fixed left-0 top-0 z-[80] -translate-x-1/2 -translate-y-1/2 rounded-full border border-sand-200/60 transition-colors duration-200 ${hovering ? 'bg-sand-200/30 backdrop-blur-[1px]' : 'bg-transparent'}`}
        style={{ x: sx, y: sy }}
        animate={{ width: hovering ? 56 : 28, height: hovering ? 56 : 28, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 -z-[5] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sand-300/[0.07] blur-3xl"
        style={{ x: sx, y: sy }}
      />
    </>
  );
}
