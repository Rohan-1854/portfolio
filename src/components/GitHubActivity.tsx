import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookMarked, GitCommitHorizontal, Github, Star } from 'lucide-react';
import { profile } from '../data/profile';
import { Reveal } from './ui';

/** Set to false to hide the contribution calendar (the rest still shows). */
const SHOW_CONTRIBUTION_CALENDAR = true;

type Day = { date: string; count: number; level: number };
type Repo = { name: string; language: string | null; stars: number; pushedAt: string | null; url: string };
type Data = {
  days: Day[];
  totalContributions: number;
  activeDays: number;
  repos: Repo[];
  totalStars: number;
  languages: Record<string, number>;
};

const LANG_COLORS: Record<string, string> = {
  TypeScript: 'rgb(var(--sand-300))', JavaScript: 'rgb(var(--sand-200))', Python: 'rgb(var(--easy))', PHP: 'rgb(var(--sand-500))',
  CSS: 'rgb(var(--clay-400))', HTML: 'rgb(var(--clay-500))', Java: 'rgb(var(--sand-400))', 'C++': 'rgb(var(--sand-600))',
};
const LEVELS = ['rgb(var(--sand-200) / 0.07)', 'rgb(var(--sand-400) / 0.35)', 'rgb(var(--sand-400) / 0.6)', 'rgb(var(--sand-300) / 0.85)', 'rgb(var(--sand-100))'];

function ago(iso: string | null) {
  if (!iso) return '';
  const d = (Date.now() - new Date(iso).getTime()) / 86400000;
  if (d < 1) return 'today';
  if (d < 2) return 'yesterday';
  if (d < 30) return `${Math.floor(d)} days ago`;
  if (d < 365) return `${Math.floor(d / 30)} mo ago`;
  return `${Math.floor(d / 365)} yr ago`;
}

export default function GitHubActivity() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState<Day | null>(null);
  const calRef = useRef<HTMLDivElement>(null);

  // on narrow screens, start the calendar at the most recent weeks
  useEffect(() => {
    if (calRef.current) calRef.current.scrollLeft = calRef.current.scrollWidth;
  }, [data]);

  useEffect(() => {
    fetch('/api/github')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <Reveal className="mt-10 text-center">
        <a href={profile.socials.github} target="_blank" rel="noreferrer" className="btn-ghost"><Github size={16} /> See everything on GitHub</a>
      </Reveal>
    );
  }

  const weeks: Day[][] = [];
  if (data) for (let i = 0; i < data.days.length; i += 7) weeks.push(data.days.slice(i, i + 7));
  const langTotal = data ? Object.values(data.languages).reduce((a, b) => a + b, 0) : 0;
  const langs = data ? Object.entries(data.languages).sort((a, b) => b[1] - a[1]) : [];

  return (
    <Reveal className="mt-14">
      <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sand-400/10 blur-3xl" />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand-200 text-ink-900"><Github size={20} /></span>
            <div>
              <h3 className="font-display text-2xl text-sand-50">GitHub activity</h3>
              <p className="flex items-center gap-1.5 font-mono text-[11px] text-sand-400">
                <span className={`h-1.5 w-1.5 rounded-full ${data ? 'animate-pulse bg-ok' : 'bg-sand-400'}`} />
                {data ? 'live from github.com' : 'loading…'}
              </p>
            </div>
          </div>
          <a href={profile.socials.github} target="_blank" rel="noreferrer" className="btn-ghost !py-2 text-sm">
            @Rohan-1854 <ArrowUpRight size={15} />
          </a>
        </div>

        {!data ? (
          <div className="h-48 animate-pulse rounded-2xl bg-sand-100/[0.04]" />
        ) : (
          <>
            <div className="mb-8 grid grid-cols-3 gap-3">
              {[
                { icon: <BookMarked size={15} />, value: data.repos.length, label: 'Public repos' },
                { icon: <GitCommitHorizontal size={15} />, value: data.totalContributions, label: 'Contributions' },
                { icon: <Star size={15} />, value: data.totalStars, label: 'Stars' },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-sand-200/10 bg-ink-800/40 px-4 py-3">
                  <span className="flex items-center gap-1.5 text-[11px] text-sand-400 sm:text-xs"><span className="hidden sm:inline">{s.icon}</span>{s.label}</span>
                  <span className="mt-1 block font-display text-2xl text-sand-50">{s.value}</span>
                </div>
              ))}
            </div>

            {SHOW_CONTRIBUTION_CALENDAR && data.days.length > 0 && (
              <div className="mb-8">
                <div ref={calRef} className="overflow-x-auto pb-2" data-lenis-prevent>
                  <div
                    className="grid min-w-[620px] grid-flow-col grid-rows-7 gap-[3px]"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {data.days.map((d, i) => (
                      <motion.span
                        key={d.date}
                        initial={{ opacity: 0, scale: 0.4 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: Math.floor(i / 7) * 0.012 + (i % 7) * 0.01, duration: 0.3 }}
                        onMouseEnter={() => setHover(d)}
                        onMouseLeave={() => setHover(null)}
                        className="aspect-square w-full rounded-[3px]"
                        style={{ backgroundColor: LEVELS[d.level] }}
                        title={`${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-sand-400">
                  <span>{hover ? `${hover.count} contribution${hover.count === 1 ? '' : 's'} on ${new Date(hover.date).toDateString()}` : `${data.activeDays} active days in the last year`}</span>
                  <span className="flex items-center gap-1">less {LEVELS.map((c) => <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: c }} />)} more</span>
                </div>
              </div>
            )}

            <div className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="mb-3 text-sm text-sand-300">Languages</p>
                <div className="flex h-2.5 overflow-hidden rounded-full">
                  {langs.map(([l, n], i) => (
                    <motion.span
                      key={l}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(n / langTotal) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.2 + i * 0.1 }}
                      style={{ backgroundColor: LANG_COLORS[l] ?? 'rgb(var(--ink-500))' }}
                    />
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-sand-200/80">
                  {langs.map(([l, n]) => (
                    <span key={l} className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: LANG_COLORS[l] ?? 'rgb(var(--ink-500))' }} />
                      {l} <span className="text-sand-400/70">{Math.round((n / langTotal) * 100)}%</span>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm text-sand-300">Recently updated</p>
                <ul className="space-y-2">
                  {data.repos.slice(0, 4).map((r) => (
                    <li key={r.name}>
                      <a href={r.url} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-xl border border-sand-200/10 bg-ink-800/40 px-4 py-2.5 transition hover:border-sand-300/30">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: LANG_COLORS[r.language ?? ''] ?? 'rgb(var(--ink-500))' }} />
                        <span className="flex-1 truncate font-mono text-sm text-sand-100 group-hover:text-sand-50">{r.name}</span>
                        {r.stars > 0 && <span className="flex items-center gap-1 text-xs text-sand-300"><Star size={11} />{r.stars}</span>}
                        <span className="shrink-0 font-mono text-[11px] text-sand-400">{ago(r.pushedAt)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </Reveal>
  );
}
