import { motion } from 'framer-motion';

export default function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950"
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="flex flex-col items-center gap-6">
        <svg viewBox="0 0 120 120" className="h-24 w-24">
          <motion.circle
            cx="60" cy="60" r="54" fill="none" className="stroke-sand-300" strokeWidth="1.5" strokeDasharray="340"
            initial={{ strokeDashoffset: 340 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 1.4, ease: 'easeInOut' }}
          />
          <motion.text
            x="60" y="70" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="34" className="fill-sand-100"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }}
          >
            RR
          </motion.text>
        </svg>
        <div className="h-px w-40 overflow-hidden bg-ink-700">
          <motion.div
            className="h-full bg-gradient-to-r from-sand-300 to-clay-400"
            initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 1.6, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </motion.div>
  );
}
