import { motion, useReducedMotion } from 'framer-motion';
import { profile } from '../data/profile';

// Opening titles: the name racks into focus, a line of light crosses the
// screen, the frame splits open on it, then the letterbox bars pull away.
const cut = [0.76, 0, 0.24, 1] as const;

export default function Loader() {
  const reduce = useReducedMotion();
  if (reduce) return <motion.div className="fixed inset-0 z-[100] bg-ink-950" exit={{ opacity: 0 }} />;

  return (
    <motion.div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" initial="hidden" animate="show" exit="exit">
      <motion.div
        className="absolute inset-x-0 top-0 h-[50.1%] bg-ink-950"
        variants={{ hidden: { y: 0 }, show: { y: 0 }, exit: { y: '-101%', transition: { duration: 1, ease: cut, delay: 0.15 } } }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[50.1%] bg-ink-950"
        variants={{ hidden: { y: 0 }, show: { y: 0 }, exit: { y: '101%', transition: { duration: 1, ease: cut, delay: 0.15 } } }}
      />

      <motion.div
        className="absolute inset-x-0 bottom-1/2 px-6 pb-7 text-center font-display text-4xl font-semibold text-sand-50 sm:text-6xl"
        variants={{
          hidden: { opacity: 0, filter: 'blur(16px)', letterSpacing: '0.35em' },
          show: { opacity: 1, filter: 'blur(0px)', letterSpacing: '0.04em', transition: { duration: 1.3, ease: [0.22, 1, 0.36, 1] } },
          exit: { opacity: 0, transition: { duration: 0.2 } },
        }}
      >
        {profile.name}
      </motion.div>
      <motion.div
        className="absolute inset-x-0 top-1/2 px-6 pt-7 text-center text-base text-sand-200 sm:text-lg"
        variants={{
          hidden: { opacity: 0, y: 8 },
          show: { opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.7 } },
          exit: { opacity: 0, transition: { duration: 0.2 } },
        }}
      >
        {profile.roles[0]}
      </motion.div>
      <motion.div
        className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-sand-300 to-transparent"
        variants={{
          hidden: { scaleX: 0 },
          show: { scaleX: 0.45, transition: { duration: 1.6, ease: 'easeInOut' } },
          exit: { scaleX: 1.6, opacity: [1, 1, 0], transition: { duration: 0.6, ease: 'easeOut' } },
        }}
      />

      {['top-0 origin-top', 'bottom-0 origin-bottom'].map((side) => (
        <motion.div
          key={side}
          className={`absolute inset-x-0 h-[11vh] bg-black ${side}`}
          variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 0.7, ease: cut } }, exit: { scaleY: 0, transition: { delay: 1.1, duration: 0.9, ease: cut } } }}
        />
      ))}
    </motion.div>
  );
}
