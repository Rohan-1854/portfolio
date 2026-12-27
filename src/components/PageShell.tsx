import { useEffect, type ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { initSmoothScroll } from '../lib/scroll';
import Background from './Background';
import Cursor from './Cursor';
import SiteLinks from './SiteLinks';
import ThemeSwitcher from './ThemeSwitcher';

/** Frame shared by every page except the home page. */
export default function PageShell({ back = { href: '/', label: 'Home' }, plain = false, children }: { back?: { href: string; label: string }; plain?: boolean; children: ReactNode }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  useEffect(() => initSmoothScroll(), []);

  return (
    <div id="top" className={plain ? 'relative' : 'grain relative overflow-x-clip'}>
      {!plain && (
        <>
          <motion.div className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-sand-300 to-clay-400" style={{ scaleX: progress }} />
          <Background />
          <div aria-hidden className="vignette" />
          <Cursor />
        </>
      )}
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 print:hidden">
        <nav className="glass-strong relative mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2.5 sm:px-5" aria-label="Main">
          <a href={back.href} className="tap flex items-center gap-2 text-sm text-sand-100 hover:text-sand-50"><ArrowLeft size={16} /> {back.label}</a>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <a href="/#contact" className="tap rounded-full bg-sand-200 px-4 py-2 text-sm font-medium text-ink-900 transition hover:bg-sand-100">Hire me</a>
          </div>
        </nav>
      </header>
      <main tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pb-24 pt-32 outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:px-6 md:pt-40 print:pt-0">{children}</main>
      <footer className="border-t border-sand-200/10 px-4 py-8 text-sm text-sand-200 print:hidden"><SiteLinks className="mx-auto max-w-6xl sm:px-2" /></footer>
    </div>
  );
}

export const PageTitle = ({ title, sub }: { title: string; sub: string }) => (
  <div className="max-w-3xl">
    <h1 className="text-balance font-display text-4xl font-semibold leading-tight text-sand-50 md:text-6xl">{title}</h1>
    <p className="mt-6 text-lg leading-relaxed text-sand-200">{sub}</p>
  </div>
);

export const H2 = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h2 id={id} className="scroll-mt-28 font-display text-3xl font-semibold text-sand-50 md:text-4xl">{children}</h2>
);

export const List = ({ items }: { items: string[] }) => (
  <ul className="mt-5 space-y-3">
    {items.map((t) => (
      <li key={t} className="flex gap-3"><span aria-hidden className="mt-3 h-1 w-3 shrink-0 rounded-full bg-sand-400" />{t}</li>
    ))}
  </ul>
);

/** Two-column list of risk and answer, name and value, and so on. */
export const Pairs = ({ rows }: { rows: { term: string; text: ReactNode }[] }) => (
  <dl className="mt-7 divide-y divide-sand-200/15 border-y border-sand-200/15">
    {rows.map((r) => (
      <div key={r.term} className="grid gap-2 py-5 sm:grid-cols-[1fr_1.4fr] sm:gap-8">
        <dt className="font-medium text-sand-50">{r.term}</dt>
        <dd className="min-w-0 break-words">{r.text}</dd>
      </div>
    ))}
  </dl>
);
