import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { ScrambleText } from './effects';

export const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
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
      <h2 className="heading">{title}</h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-sand-200/70">{sub}</p>}
    </Reveal>
  );
}
