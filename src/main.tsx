import './lib/quality';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import EmailDialog from './components/EmailDialog';
import { caseStudies } from './data/caseStudies';
import { writeups } from './data/writeups';
import { initRouter, usePath } from './lib/router';
import './index.css';

// Each page is its own download, fetched before it is shown. That way a page
// is complete on its first frame, which the expanding project covers rely on.
const load = {
  work: () => import('./components/CasePage'),
  writeups: () => import('./components/WriteupPage'),
  recruiter: () => import('./components/RecruiterPage'),
  security: () => import('./components/SecurityPage'),
  challenge: () => import('./components/ChallengePage'),
};
type Kind = keyof typeof load;
const ready: { [K in Kind]?: Awaited<ReturnType<(typeof load)[K]>> } = {};
async function fetchPage(path: string) {
  const kind = path.split('/')[1] as Kind;
  if (load[kind] && !ready[kind]) Object.assign(ready, { [kind]: await load[kind]() });
}
initRouter(fetchPage);

function Page() {
  const path = usePath();
  const [, kind, slug] = path.split('/');
  const { work, writeups: reports, recruiter, security, challenge } = ready;
  if (kind === 'work' && work) {
    const study = caseStudies.find((c) => c.slug === slug);
    if (study) return <work.default key={path} study={study} />;
  }
  if (kind === 'writeups' && reports) {
    const writeup = writeups.find((w) => w.slug === slug);
    return writeup ? <reports.default key={path} writeup={writeup} /> : <reports.WriteupIndex />;
  }
  if (kind === 'recruiter' && recruiter) return <recruiter.default />;
  if (kind === 'security' && security) return <security.default />;
  if (kind === 'challenge' && challenge) return <challenge.default />;
  return <App />;
}

fetchPage(location.pathname).catch(console.error).finally(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Page /><EmailDialog /></React.StrictMode>);
});
