import { useState } from 'react';
import { ChevronDown, Trophy } from 'lucide-react';
import { achievements } from '../data/profile';
import { Reveal, SectionHeading } from './ui';
import GitHubActivity from './GitHubActivity';
import LeetCodeStats from './LeetCodeStats';

export default function Achievements() {
  const [stats, setStats] = useState(false);
  return (
    <section id="achievements" className="section">
      <SectionHeading eyebrow="06 · Achievements" title="Milestones" />
      <Reveal>
        <ul className="divide-y divide-sand-200/15 border-y border-sand-200/15">
          {achievements.map((a) => (
            <li key={a.title} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
              <Trophy size={16} className="shrink-0 self-center text-sand-400" />
              <h3 className="font-display text-lg text-sand-50">{a.title}</h3>
              <p className="text-sm text-sand-200">{a.detail}</p>
              <span className="flex items-baseline gap-4 text-sm text-sand-300 sm:ml-auto">
                {a.link && <a href={a.link} target="_blank" rel="noreferrer" className="tap underline underline-offset-4 hover:text-sand-50">View profile</a>}
                {a.date}
              </span>
            </li>
          ))}
        </ul>
        <button onClick={() => setStats((v) => !v)} aria-expanded={stats} className="btn-ghost mt-8">
          {stats ? 'Hide' : 'Show'} live GitHub and LeetCode stats <ChevronDown size={16} className={`transition-transform ${stats ? 'rotate-180' : ''}`} />
        </button>
      </Reveal>
      {stats && <div className="mt-8"><LeetCodeStats /><GitHubActivity /></div>}
    </section>
  );
}
