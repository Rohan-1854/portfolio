import { Trophy } from 'lucide-react';
import { achievements } from '../data/profile';
import { Reveal, SectionHeading } from './ui';
import LeetCodeStats from './LeetCodeStats';

export default function Achievements() {
  return (
    <section id="achievements" className="section">
      <SectionHeading eyebrow="06 · Achievements" title="Milestones" />
      <LeetCodeStats />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {achievements.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.07} className="glass group rounded-3xl p-6 transition duration-500 hover:-translate-y-1.5 hover:border-sand-300/30">
            <Trophy size={22} className="text-sand-400 transition duration-500 group-hover:scale-110 group-hover:text-sand-200" />
            <h3 className="mt-5 font-display text-lg leading-snug text-sand-50">{a.title}</h3>
            <p className="mt-2 text-sm text-sand-300/70">{a.detail}</p>
            <p className="mt-4 font-mono text-xs text-sand-400">{a.date}</p>
            {a.link && <a href={a.link} target="_blank" rel="noreferrer" className="tap mt-3 inline-block text-sm text-sand-300 underline-offset-4 hover:text-sand-50 hover:underline">View profile ↗</a>}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
