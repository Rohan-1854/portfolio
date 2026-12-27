import { ArrowUp } from 'lucide-react';
import { profile } from '../data/profile';
import SiteLinks from './SiteLinks';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-sand-200/10">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
        <p className="select-none font-display text-[18vw] font-semibold leading-none text-sand-50/[0.04] md:text-[11rem]" aria-hidden>
          Rohan Raj
        </p>
        <SiteLinks className="mt-6 text-sm text-sand-200" />
        <div className="mt-6 flex flex-col items-start justify-between gap-4 text-sm text-sand-300/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {profile.name}. Designed & built with care.</p>
          <a href="#top" className="tap inline-flex items-center gap-2 text-sand-300 transition hover:text-sand-50">
            Back to top <ArrowUp size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
