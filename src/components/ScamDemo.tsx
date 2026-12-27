import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, RotateCcw, ShieldAlert, ShieldQuestion } from 'lucide-react';
import { CHECKS, POINTS, SCAM_AT, samples, type Sample } from '../data/scamDemo';
import { Reveal } from './ui';

const DONE = CHECKS.length + 1; // step 0: the message arrives, 1..5: one check each, 6: the verdict
const STEP_MS = 850;

/** Splits the message into runs of text, each tagged with the check that flags it. */
function marked(s: Sample) {
  const owner = new Array<number>(s.message.length).fill(-1);
  for (const x of s.signals) {
    const at = s.message.indexOf(x.evidence), step = CHECKS.findIndex((c) => c.id === x.check);
    for (let i = at; at >= 0 && i < at + x.evidence.length; i++) if (owner[i] < 0) owner[i] = step;
  }
  const runs: { text: string; step: number }[] = [];
  owner.forEach((step, i) => {
    const last = runs[runs.length - 1];
    if (last && last.step === step) last.text += s.message[i];
    else runs.push({ text: s.message[i], step });
  });
  return runs;
}

function Score({ to }: { to: number }) {
  const [n, setN] = useState(to);
  const shown = useRef(to);
  useEffect(() => {
    const c = animate(shown.current, to, { duration: 0.6, onUpdate: (v) => { shown.current = v; setN(Math.round(v)); } });
    return () => c.stop();
  }, [to]);
  return <>{n}</>;
}

function Phone({ s, step }: { s: Sample; step: number }) {
  const runs = useMemo(() => marked(s), [s]);
  const checking = step > 0 && step < DONE;
  return (
    <div className="mx-auto w-full max-w-[19rem] rounded-[2.6rem] border border-sand-200/20 bg-ink-950 p-2.5 shadow-2xl shadow-black/25">
      <div className="relative flex min-h-[20rem] flex-col overflow-hidden rounded-[2.1rem] bg-ink-800 px-4 pb-5 pt-4 sm:min-h-[22rem]">
        <span aria-hidden className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-sand-200/25" />
        <p className="text-center text-sm font-medium text-sand-50">{s.from}</p>
        <p className="mt-0.5 text-center text-xs text-sand-300">Text message</p>
        <AnimatePresence mode="wait">
          <motion.p
            key={s.id}
            initial={{ opacity: 0, y: 26, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="mt-6 origin-bottom-left break-words rounded-3xl rounded-bl-md bg-ink-700 px-4 py-3.5 text-[15px] leading-relaxed text-sand-50"
          >
            {runs.map((r, i) => (
              <span key={i} className={`rounded transition-colors duration-500 ${r.step >= 0 && step > r.step ? 'bg-clay-400/35 [box-shadow:0_0_0_2px_rgb(var(--clay-400)/0.35)]' : ''}`}>{r.text}</span>
            ))}
          </motion.p>
        </AnimatePresence>
        {checking && (
          <motion.span
            aria-hidden
            className="absolute inset-x-0 top-0 h-16 border-b-2 border-clay-400 bg-gradient-to-b from-transparent to-clay-400/20"
            initial={{ y: 60 }}
            animate={{ y: [60, 260, 60] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        <p className="mt-auto pt-6 text-center text-xs text-sand-300">{step === 0 ? 'New message' : checking ? 'Checking…' : 'Checked'}</p>
      </div>
    </div>
  );
}

export default function ScamDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-25% 0px' });
  const reduce = useReducedMotion();
  const [s, setS] = useState(samples[0]);
  const [step, setStep] = useState(0);
  const at = reduce ? DONE : step;

  // plays while it is on screen, one check at a time, and stops on the verdict
  useEffect(() => {
    if (!inView || step >= DONE) return;
    const t = setTimeout(() => setStep((n) => n + 1), step === 0 ? 1100 : STEP_MS);
    return () => clearTimeout(t);
  }, [inView, step, s]);

  const play = (next: Sample) => { setS(next); setStep(0); };
  const found = s.signals.filter((x) => CHECKS.findIndex((c) => c.id === x.check) < at);
  const score = at >= DONE ? s.score : Math.min(100, found.reduce((n, x) => n + POINTS[x.severity], 0));
  const scam = s.verdict === 'likely_scam';

  return (
    <section id="demo" className="section">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="heading">Watch Aegis catch a <span className="text-gradient italic">scam</span></h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-sand-200">
            A text arrives. My scam checker reads it, explains what is wrong, and gives a verdict in plain English.
          </p>
        </div>
        <div role="group" aria-label="Pick a message" className="flex flex-wrap gap-2">
          {samples.map((x) => (
            <button key={x.id} onClick={() => play(x)} aria-pressed={s.id === x.id}
              className={`tap justify-center rounded-full px-4 py-2 text-sm transition ${s.id === x.id ? 'bg-sand-200 text-ink-900' : 'glass text-sand-200 hover:text-sand-50'}`}>
              {x.tab}
            </button>
          ))}
        </div>
      </Reveal>

      <div ref={ref} className="grid gap-x-14 gap-y-8 lg:grid-cols-[20rem_1fr] lg:grid-rows-[auto_1fr]">
        <Phone s={s} step={at} />

        <div className="lg:row-span-2">
          <ol className="divide-y divide-sand-200/15 border-y border-sand-200/15">
            {CHECKS.map((c, i) => {
              const hits = s.signals.filter((x) => x.check === c.id);
              const done = at > i + 1 || at >= DONE, running = at === i + 1;
              return (
                <li key={c.id} className={`flex min-h-[3.75rem] gap-4 py-2.5 transition-opacity duration-300 ${done || running ? '' : 'opacity-50'}`}>
                  <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                    done && hits.length ? 'border-clay-400 bg-clay-400 text-ink-900' : done ? 'border-sand-300/50 text-sand-300' : running ? 'animate-pulse border-sand-300' : 'border-sand-200/25'}`}>
                    {done && (hits.length ? hits.length : <Check size={13} />)}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium text-sand-50">{c.label}</span>
                    <span className="block text-sm leading-relaxed text-sand-200">
                      {done ? (hits.length ? hits.map((h) => h.title).join(' · ') : 'Nothing found') : running ? 'Checking…' : 'Waiting'}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-4">
            <div className="flex items-baseline justify-between text-sm text-sand-200">
              <span>Risk score <span className="text-sand-300">({SCAM_AT} or more is called a scam)</span></span>
              <span className="font-display text-2xl font-semibold tabular-nums text-sand-50"><Score to={score} /><span className="text-base text-sand-300"> / 100</span></span>
            </div>
            <div className="relative mt-2 h-2 rounded-full bg-sand-200/15">
              <motion.div className="h-full origin-left rounded-full bg-clay-400" initial={false} animate={{ scaleX: score / 100 }} transition={{ duration: 0.6 }} />
              <span aria-hidden className="absolute -top-1 h-4 w-px bg-sand-100" style={{ left: `${SCAM_AT}%` }} />
            </div>
          </div>

          <div aria-live="polite" className="mt-5 min-h-[8.5rem] sm:min-h-[7rem]">
            {at >= DONE && (
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 1.12, rotate: -1.5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className={`flex gap-4 rounded-2xl p-5 ${scam ? 'bg-clay-400/15 ring-2 ring-clay-400' : 'ring-1 ring-sand-300/40'}`}
              >
                {scam ? <ShieldAlert className="mt-1 shrink-0 text-clay-400" size={28} /> : <ShieldQuestion className="mt-1 shrink-0 text-sand-300" size={28} />}
                <div>
                  <p className="font-display text-2xl font-semibold text-sand-50">{s.headline}</p>
                  <p className="mt-1 text-sm leading-relaxed text-sand-200">{s.summary} {s.advice}</p>
                </div>
              </motion.div>
            )}
          </div>

        </div>

        <div className="lg:text-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm lg:justify-center">
            <a href="/work/aegis" className="tap inline-flex items-center gap-1.5 font-medium text-sand-50 underline underline-offset-4">How Aegis works <ArrowRight size={15} /></a>
            {!reduce && <button onClick={() => play(s)} className="tap inline-flex items-center gap-1.5 text-sand-200 transition hover:text-sand-50"><RotateCcw size={14} /> Play again</button>}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-sand-300">The messages are made up. The results are recorded from the real Aegis engine, so nothing is sent anywhere.</p>
        </div>
      </div>
    </section>
  );
}
