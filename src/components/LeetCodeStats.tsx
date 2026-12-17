import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Flame, Trophy } from 'lucide-react';
import { profile } from '../data/profile';
import { LeetCodeIcon } from './icons';
import { Reveal } from './ui';

type Stats = {
  solved: { all: number; easy: number; medium: number; hard: number };
  total: { all: number; easy: number; medium: number; hard: number };
  ranking: number;
  streak: number;
  activeDays: number;
};

// Shown until the live request returns, or if LeetCode is unreachable.
const SNAPSHOT: Stats = {
  solved: { all: 305, easy: 87, medium: 158, hard: 60 },
  total: { all: 4143, easy: 980, medium: 2162, hard: 1001 },
  ranking: 517664,
  streak: 90,
  activeDays: 170,
};

function useCount(target: number, run: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const c = animate(0, target, { duration: 1.6, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [target, run]);
  return n;
}

export default function LeetCodeStats() {
  const [s, setS] = useState<Stats>(SNAPSHOT);
  const [live, setLive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    fetch('/api/leetcode')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Stats) => { if (d?.solved?.all) { setS(d); setLive(true); } })
      .catch(() => {});
  }, []);

  const solved = useCount(s.solved.all, inView);
  const R = 70;
  const C = 2 * Math.PI * R;
  // ring split into easy/medium/hard arcs, proportional to problems solved
  const parts = [
    { key: 'easy', label: 'Easy', color: 'rgb(var(--easy))', n: s.solved.easy, of: s.total.easy },
    { key: 'medium', label: 'Medium', color: 'rgb(var(--sand-300))', n: s.solved.medium, of: s.total.medium },
    { key: 'hard', label: 'Hard', color: 'rgb(var(--clay-400))', n: s.solved.hard, of: s.total.hard },
  ];
  let offset = 0;

  return (
    <Reveal className="mb-6">
      <div ref={ref} className="glass relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sand-400/10 blur-3xl" />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand-200 text-ink-900"><LeetCodeIcon size={20} /></span>
            <div>
              <h3 className="font-display text-2xl text-sand-50">LeetCode</h3>
              <p className="flex items-center gap-1.5 font-mono text-[11px] text-sand-400">
                <span className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-ok' : 'bg-sand-400'}`} />
                {live ? 'live from leetcode.com' : 'latest snapshot'}
              </p>
            </div>
          </div>
          <a href={profile.socials.leetcode} target="_blank" rel="noreferrer" className="btn-ghost !py-2 text-sm">
            View profile <ArrowUpRight size={15} />
          </a>
        </div>

        <div className="grid items-center gap-8 md:grid-cols-[auto_1fr_auto] md:gap-12">
          {/* ring */}
          <div className="relative mx-auto h-44 w-44">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle cx="80" cy="80" r={R} fill="none" style={{ stroke: 'rgb(var(--sand-200) / 0.08)' }} strokeWidth="10" />
              {parts.map((p) => {
                const len = (p.n / s.solved.all) * C;
                const el = (
                  <motion.circle
                    key={p.key}
                    cx="80" cy="80" r={R} fill="none" strokeWidth="10" strokeLinecap="butt"
                    strokeDasharray={`${Math.max(len - 3, 0)} ${C}`}
                    style={{ strokeDashoffset: -offset, stroke: p.color }}
                    initial={{ opacity: 0 }}
                    animate={inView ? { opacity: 1 } : {}}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                );
                offset += len;
                return el;
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-5xl font-semibold text-sand-50">{solved}</span>
              <span className="text-xs text-sand-400">problems solved</span>
            </div>
          </div>

          {/* difficulty bars */}
          <div className="space-y-5">
            {parts.map((p, i) => (
              <div key={p.key}>
                <div className="mb-2 flex items-baseline justify-between text-sm">
                  <span style={{ color: p.color }} className="font-medium">{p.label}</span>
                  <span className="font-mono text-sand-200">
                    {p.n}<span className="text-sand-400/60"> / {p.of}</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand-100/[0.06]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: p.color }}
                    initial={{ width: 0 }}
                    animate={inView ? { width: `${(p.n / s.solved.all) * 100}%` } : {}}
                    transition={{ duration: 1.2, delay: 0.3 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            ))}
            <p className="font-mono text-[10px] text-sand-400/50">bar = share of all problems solved</p>
          </div>

          {/* side stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-1">
            {[
              { icon: <Trophy size={16} />, value: `#${s.ranking.toLocaleString('en-US')}`, label: 'Global rank' },
              { icon: <CalendarDays size={16} />, value: s.activeDays, label: 'Active days' },
              { icon: <Flame size={16} />, value: `${s.streak} days`, label: 'Best streak' },
            ].map((x) => (
              <div key={x.label} className="rounded-2xl border border-sand-200/10 bg-ink-800/40 px-4 py-3">
                <span className="flex items-center gap-1.5 text-xs text-sand-400">{x.icon}{x.label}</span>
                <span className="mt-1 block font-display text-lg text-sand-50 sm:text-xl">{x.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
