import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { ScrambleText } from './effects';

export const fadeUp = {
  hidden: { opacity: 0, y: 50, rotateX: 14, transformPerspective: 1000 },
  show: { opacity: 1, y: 0, rotateX: 0, transformPerspective: 1000, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }, transitionEnd: { transformPerspective: 0 } }, // back to a flat layer, so text stays crisp
};

export function Reveal({ children, delay = 0, ...rest }: { children: ReactNode; delay?: number } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      variants={{ hidden: fadeUp.hidden, show: { ...fadeUp.show, transition: { ...fadeUp.show.transition, delay } } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal className="mb-14 max-w-2xl">
      <p className="eyebrow"><ScrambleText text={eyebrow} /></p>
      {/* the title starts small and moves in; no blur, so it can always be read */}
      <motion.h2
        className="heading origin-left"
        initial={{ scale: 0.92 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {title}
      </motion.h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-sand-200/70">{sub}</p>}
    </Reveal>
  );
}
