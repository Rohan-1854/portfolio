// Every page on the site, with its title and description. Used by the router,
// the sitemap and the link-preview tags.
import { caseStudies } from './caseStudies';
import { profile } from './profile';
import { writeups } from './writeups';

export type PageMeta = { path: string; title: string; description: string; image?: string; article?: boolean };

export const HOME_TITLE = `${profile.name} | ${profile.roles[0]}`;

export const pages: PageMeta[] = [
  { path: '/recruiter', title: `Recruiter view | ${profile.name}`, description: `${profile.name} on one page: top projects, skills, experience, resume and contact details.` },
  { path: '/security', title: `How this site is secured | ${profile.name}`, description: 'The threat model, security headers and chatbot defences behind this portfolio, with a live check of the headers.' },
  { path: '/challenge', title: `Hack this site | ${profile.name}`, description: 'Five hidden flags in the terminal, page source, headers and a deliberately vulnerable API. Can you find them all?' },
  { path: '/writeups', title: `Security write-ups | ${profile.name}`, description: 'Short reports on real findings: how each one was found, what it could do, and how it was fixed.' },
  ...caseStudies.map((c) => ({ path: `/work/${c.slug}`, title: `${c.name} case study | ${profile.name}`, description: c.summary, image: c.slug, article: true })),
  ...writeups.map((w) => ({ path: `/writeups/${w.slug}`, title: `${w.title} | ${profile.name}`, description: w.summary, article: true })),
];

/** "/security/" and "/security" are the same page. */
export const cleanPath = (p: string) => p.replace(/\/+$/, '') || '/';
export const isPage = (p: string) => p === '/' || pages.some((x) => x.path === p);
export const titleFor = (p: string) => pages.find((x) => x.path === p)?.title ?? HOME_TITLE;
