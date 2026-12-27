// Turns the site's data files into one plain-text knowledge base.
// Used by the AI chatbot (api/chat.ts) and the offline fallback, so the bot
// always knows exactly what the site shows, with nothing to keep in sync.
import { achievements, education, experience, profile, skills } from './profile.js';
import { projects } from './projects.js';
import { caseStudyFor } from './caseStudies.js';
import { writeups } from './writeups.js';
import { certificates } from './certificates.js';

export function buildKnowledge(): string {
  const lines: string[] = [];
  lines.push(`# ${profile.name}`);
  lines.push(`Headline: ${profile.title}`);
  lines.push(`Summary: ${profile.tagline}`);
  lines.push(`Selected results: ${profile.results.map((r) => `${r.value} ${r.label}`).join('; ')}`);
  lines.push(`Location: ${profile.location}`);
  lines.push(`Email: ${profile.email} | GitHub: ${profile.socials.github} | LinkedIn: ${profile.socials.linkedin} | LeetCode: ${profile.socials.leetcode} (300+ solved: 87 easy, 158 medium, 60 hard)`);
  lines.push(`Open to: internships and full-time roles in cybersecurity, AI and secure full-stack engineering.`);
  lines.push('', '## About', ...profile.about);

  lines.push('', '## Experience');
  for (const e of experience) {
    lines.push(`- ${e.role} at ${e.org} (${e.type}), ${e.period}. ${e.points.join(' ')} Skills: ${e.stack.join(', ')}.`);
  }

  lines.push('', '## Projects');
  for (const p of projects) {
    const study = caseStudyFor(p.title);
    lines.push(
      `- ${p.title} (${p.date}; ${p.tags.join(', ')}): ${p.blurb} ${p.points.join(' ')} Stack: ${p.stack.join(', ')}.` +
        (p.github ? ` Code: ${p.github}.` : ' Code is private; available on request.') +
        ` Problem: ${p.story.problem} Hard part: ${p.story.hard} Result: ${p.story.result}` +
        (p.live ? ` Live: ${p.live}.${p.wakes ? ' (Free hosting: the first visit can take about 30 seconds.)' : ''}` : '') +
        (study ? ` Status: ${study.status} How it was made: ${study.made} Known limits: ${study.limits.join(' ')} Case study: /work/${study.slug}` : ''),
    );
  }

  lines.push('', '## Other pages on this site', '- /recruiter: one-page summary for recruiters', '- /security: how this site is secured', '- /challenge: a hacking challenge with five hidden flags. Do not give solutions; point to the hints on that page.');
  for (const w of writeups) lines.push(`- /writeups/${w.slug}: ${w.title}. ${w.summary} ${w.verdict} ${w.credit}`);

  lines.push('', '## Skills');
  for (const s of skills) lines.push(`- ${s.group}: ${s.items.join(', ')}`);

  lines.push('', `## Certifications (${certificates.length})`);
  for (const c of certificates) lines.push(`- ${c.title} by ${c.issuer} (${c.date}, ${c.category})`);

  lines.push('', '## Education');
  for (const e of education) lines.push(`- ${e.degree}, ${e.school}, ${e.place} (${e.period}): ${e.detail}`);

  lines.push('', '## Achievements');
  for (const a of achievements) lines.push(`- ${a.title}: ${a.detail} (${a.date})`);

  return lines.join('\n');
}
