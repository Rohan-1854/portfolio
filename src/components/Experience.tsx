import { useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { experience } from '../data/profile';
import { Reveal, SectionHeading } from './ui';

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });

  return (
    <section id="experience" className="section">
      <SectionHeading eyebrow="03 · Experience" title="Where I've worked" sub="Internships and training where I applied security and AI skills to real tasks." />

      <div ref={ref} className="relative pl-8 md:pl-12">
        {/* timeline track + animated fill */}
        <div className="absolute left-[7px] top-2 h-full w-px bg-sand-200/10 md:left-[11px]" />
        <motion.div
          className="absolute left-[7px] top-2 h-full w-px origin-top bg-gradient-to-b from-sand-300 via-sand-400 to-clay-400 md:left-[11px]"
          style={{ scaleY: scrollYProgress }}
        />

        <div className="space-y-8">
          {experience.map((e, i) => (
            <Reveal key={e.role} delay={i * 0.05} className="relative">
              <span className="absolute -left-8 top-7 flex h-4 w-4 items-center justify-center md:-left-12 md:h-6 md:w-6">
                <span className="absolute h-full w-full animate-ping rounded-full bg-sand-300/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-sand-300 shadow-[0_0_20px_rgb(var(--sand-300)/0.8)] md:h-3 md:w-3" />
              </span>

              <article className="glass group rounded-3xl p-6 transition duration-500 hover:-translate-y-1 hover:border-sand-300/30 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl text-sand-50">{e.role}</h3>
                    <p className="mt-1 text-sand-300">{e.org} <span className="text-sand-400/60">· {e.type}</span></p>
                  </div>
                  <span className="chip">{e.period}</span>
                </div>
                <ul className="mt-5 space-y-2.5 text-sand-200/75">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-sand-400/70" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {e.stack.map((s) => <span key={s} className="chip">{s}</span>)}
                  {e.link && (
                    <a href={e.link} target="_blank" rel="noreferrer" className="tap ml-auto inline-flex items-center gap-1 text-sm text-sand-300 hover:text-sand-50">
                      Certificate <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
