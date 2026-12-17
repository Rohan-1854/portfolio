import { motion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { Brain, Code2, Database, LayoutTemplate, Server, Shield, Users, Wrench } from 'lucide-react';
import { skills } from '../data/profile';
import { Reveal, SectionHeading } from './ui';

const icons: Record<string, JSX.Element> = {
  code: <Code2 size={20} />, layout: <LayoutTemplate size={20} />, server: <Server size={20} />, brain: <Brain size={20} />,
  database: <Database size={20} />, shield: <Shield size={20} />, wrench: <Wrench size={20} />, users: <Users size={20} />,
};

const marquee = skills.filter((s) => s.group !== 'Soft skills').flatMap((s) => s.items);

export default function Skills() {
  // the ticker leans and stretches with scroll speed
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const skew = useTransform(velocity, [-2500, 0, 2500], [12, 0, -12], { clamp: true });
  const scaleY = useTransform(velocity, [-2500, 0, 2500], [1.15, 1, 1.15], { clamp: true });

  return (
    <section id="skills" className="relative">
      <div className="section pb-10">
        <SectionHeading eyebrow="04 · Skills" title={<>My <span className="text-gradient italic">toolkit</span></>} sub="Languages, frameworks and tools I use to take ideas from prototype to production." />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((g, i) => (
            <Reveal key={g.group} delay={i * 0.06}>
              <motion.div
                whileHover={{ y: -6 }}
                className="glass group relative h-full overflow-hidden rounded-3xl p-6"
                data-hover
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sand-300/0 blur-2xl transition duration-500 group-hover:bg-sand-300/20" />
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-sand-200/10 text-sand-300 transition duration-500 group-hover:rotate-[10deg] group-hover:bg-sand-200 group-hover:text-ink-900">
                  {icons[g.icon]}
                </div>
                <h3 className="mb-4 font-display text-lg text-sand-50">{g.group}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <span key={s} className="rounded-lg bg-ink-800/60 px-2.5 py-1 text-xs text-sand-200/85 transition hover:bg-sand-200 hover:text-ink-900">{s}</span>
                  ))}
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* infinite tech ticker */}
      <div className="relative overflow-hidden border-y border-sand-200/10 py-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <motion.div style={{ skewX: skew, scaleY }} className="flex w-max origin-center">
        <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
          {[...marquee, ...marquee].map((s, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-2xl text-sand-200/40 transition hover:text-sand-100 md:text-3xl">
              {s} <span className="text-sand-500/50">✦</span>
            </span>
          ))}
        </div>
        </motion.div>
      </div>
    </section>
  );
}
