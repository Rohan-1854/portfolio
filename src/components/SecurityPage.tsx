import { useEffect, useState } from 'react';
import { profile } from '../data/profile';
import PageShell, { H2, List, PageTitle, Pairs } from './PageShell';

const RISKS = [
  { term: 'Someone injects a script into a page', text: 'A Content-Security-Policy lets only this site’s own script files run. Inline scripts are blocked, and chatbot answers are drawn as text, never as HTML.' },
  { term: 'Another site frames this one to trick clicks', text: 'Browsers are told never to show these pages inside a frame.' },
  { term: 'Someone feeds the chatbot false history', text: 'The server accepts only the visitor’s own questions. Earlier replies sent by a browser are never read.' },
  { term: 'Someone tries to talk the chatbot into misbehaving', text: 'It has no tools, no private data and no memory between visitors. The worst outcome is a silly answer.' },
  { term: 'Someone runs up the AI bill', text: 'Requests are limited per visitor and per day, capped in size, stopped if they take too long and refused if they come from other websites.' },
  { term: 'A secret key leaks', text: 'The AI key exists only on the server. It is never part of the code or of anything sent to the browser.' },
];

const HEADERS: [string, string][] = [
  ['content-security-policy', 'Limits where scripts, styles, images and connections may come from'],
  ['strict-transport-security', 'Always use an encrypted connection'],
  ['x-frame-options', 'Never show the site inside a frame'],
  ['x-content-type-options', 'Do not guess file types'],
  ['referrer-policy', 'Share less about where visitors came from'],
  ['permissions-policy', 'No camera, microphone or location access'],
  ['cross-origin-opener-policy', 'Keep other windows separate from this one'],
];

export default function SecurityPage() {
  const [got, setGot] = useState<Record<string, string | null> | 'failed' | null>(null);
  useEffect(() => {
    fetch('/', { method: 'HEAD', cache: 'no-store' })
      .then((r) => setGot(Object.fromEntries(HEADERS.map(([h]) => [h, r.headers.get(h)]))))
      .catch(() => setGot('failed'));
  }, []);

  return (
    <PageShell>
      <PageTitle title="How this site is secured" sub="A portfolio is a small target, but it is a fair place to show the habits I would bring to a bigger one. This page covers what could go wrong, what stops it and what is still open." />
      <div className="mt-16 max-w-3xl space-y-16 text-base leading-relaxed text-sand-200 sm:text-lg">
        <section>
          <H2>Threat model</H2>
          <p className="mt-5">There are no accounts, no database of visitors and no payments. What needs protecting is the content, the visitor’s browser and the paid AI service behind the chatbot.</p>
          <Pairs rows={RISKS} />
        </section>
        <section>
          <H2>Headers, checked live</H2>
          <p className="mt-5" aria-live="polite">
            {got === null ? 'Asking the server for its headers…' : got === 'failed' ? 'The check could not reach the server. Reload to try again.' : 'Your browser just asked this server for these headers. This is what came back.'}
          </p>
          {got && got !== 'failed' && (
            <Pairs rows={HEADERS.map(([h, why]) => ({
              term: why,
              text: <><span className="font-mono text-sm text-sand-50">{h}</span><br /><span className="font-mono text-xs leading-relaxed">{got[h] ?? 'Not sent by this server'}</span></>,
            }))} />
          )}
        </section>
        <section>
          <H2>Still open</H2>
          <List items={[
            'The policy still allows inline styles, because the animations set them.',
            'Fonts load from Google, so Google can see that a page was opened.',
            'Chatbot limits are counted per server unless a shared store is connected.',
            'Prompt injection cannot be fully prevented, so the chatbot is kept away from anything that matters.',
          ]} />
        </section>
        <section>
          <H2>Found a problem?</H2>
          <p className="mt-5">Please email <a className="text-sand-50 underline underline-offset-4" href={`mailto:${profile.email}?subject=Security%20report`}>{profile.email}</a> with the steps to reproduce it. Contact details are also in <a className="text-sand-50 underline underline-offset-4" href="/.well-known/security.txt" target="_blank" rel="noreferrer">security.txt</a>. Please don’t run automated scans or load tests.</p>
          <p className="mt-5">Want something to break on purpose? <a className="text-sand-50 underline underline-offset-4" href="/challenge">Try the challenge</a>.</p>
        </section>
      </div>
    </PageShell>
  );
}
