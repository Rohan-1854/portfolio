import { useEffect, useState, type FormEvent } from 'react';
import { Check, Flag } from 'lucide-react';
import { profile } from '../data/profile';
import PageShell, { H2, List, PageTitle } from './PageShell';

const CHALLENGES = [
  { id: 'terminal', name: 'Read the secrets', level: 'Easy', clue: 'The terminal on the home page has a hidden file.', hint: 'Open it with the ~ key. List all files, including hidden ones, then read the one that looks interesting.' },
  { id: 'source', name: 'Look underneath', level: 'Easy', clue: 'Browsers show the page. What did the server actually send?', hint: 'View the page source and read the comments near the top.' },
  { id: 'headers', name: 'Before the page', level: 'Easy', clue: 'Every response says something before the content starts.', hint: 'Open the Network tab, or run curl -I on this site. One header does not belong.' },
  { id: 'robots', name: 'Please don’t look here', level: 'Medium', clue: 'Search engines are politely asked to stay out of one folder.', hint: 'Read /robots.txt, then open notes.txt in the folder it names. What you find there still needs decoding.' },
  { id: 'idor', name: 'Someone else’s note', level: 'Medium', clue: 'Your note is at /api/notes?id=4. The API never asks who you are.', hint: 'If yours is number 4, whose is number 1? This bug is called IDOR.' },
];
const KEY = 'flags';
type Saved = Record<string, string>;

function read(): Saved {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; }
}
const post = async (body: unknown) => {
  const res = await fetch('/api/flag', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { ok: res.ok, data: await res.json() };
};
type Entry = { name: string; at: number };

export default function ChallengePage() {
  const [found, setFound] = useState<Saved>(read);
  const [flag, setFlag] = useState('');
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [board, setBoard] = useState<Entry[] | null>(null);
  const [name, setName] = useState('');
  const count = CHALLENGES.filter((c) => found[c.id]).length;
  const done = count === CHALLENGES.length;

  useEffect(() => { fetch('/api/flag').then((r) => r.json()).then((d) => setBoard(d.board ?? null)).catch(() => {}); }, []);

  const send = async (e: FormEvent, body: unknown, then: (data: { solved?: string | null; board?: Entry[] }) => void) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const { ok, data } = await post(body);
      if (ok) then(data);
      else setNote({ text: data.error ?? 'That did not work. Try again.', good: false });
    } catch {
      setNote({ text: 'Could not reach the server. Try again.', good: false });
    } finally {
      setBusy(false);
    }
  };

  const check = (e: FormEvent) => send(e, { flag }, ({ solved }) => {
    const c = CHALLENGES.find((x) => x.id === solved);
    if (!c) return setNote({ text: 'Not a flag. Copy the whole thing, including FLAG{ and }.', good: false });
    if (found[c.id]) return setNote({ text: `You already have “${c.name}”.`, good: true });
    const next = { ...found, [c.id]: flag.trim() };
    setFound(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setFlag('');
    setNote({ text: `Correct: “${c.name}” solved.`, good: true });
  });

  const join = (e: FormEvent) => send(e, { flags: Object.values(found), name }, (d) => {
    if (d.board) setBoard(d.board);
    setNote({ text: 'You are on the board.', good: true });
  });

  const field = 'min-w-0 flex-1 rounded-full border border-sand-200/25 bg-ink-950/60 px-5 py-3 font-mono text-sm text-sand-50 placeholder:text-sand-200/70';
  return (
    <PageShell>
      <PageTitle title="Hack this site" sub="Five flags are hidden around this portfolio. Each one looks like FLAG{something} and teaches a habit that real security testing uses." />
      <div className="mt-14 grid gap-14 text-sand-200 lg:grid-cols-[1.5fr_1fr]">
        <ol className="divide-y divide-sand-200/15 border-y border-sand-200/15">
          {CHALLENGES.map((c) => (
            <li key={c.id} className="flex gap-5 py-6">
              <span className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${found[c.id] ? 'border-ok bg-ok/15 text-ok' : 'border-sand-200/30 text-sand-200'}`}>
                {found[c.id] ? <Check size={15} aria-label="Solved" /> : <Flag size={13} aria-label="Not solved yet" />}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-2xl text-sand-50">{c.name}</h2>
                <p className="mt-1 text-sm">{c.level}</p>
                <p className="mt-2 leading-relaxed">{c.clue}</p>
                <details className="mt-3"><summary className="cursor-pointer text-sm font-medium text-sand-50">Show a hint</summary><p className="mt-2 text-sm leading-relaxed">{c.hint}</p></details>
                {found[c.id] && <p className="mt-3 break-all font-mono text-sm text-ok">{found[c.id]}</p>}
              </div>
            </li>
          ))}
        </ol>

        <div>
          <div className="glass rounded-3xl p-6 lg:sticky lg:top-28">
            <p className="font-display text-4xl font-semibold text-sand-50">{count} of {CHALLENGES.length}</p>
            <p className="mt-1 text-sm">flags found on this device</p>
            {!done && (
              <form onSubmit={check} className="mt-6 flex flex-wrap gap-2">
                <label htmlFor="flag" className="w-full text-sm font-medium text-sand-50">Enter a flag</label>
                <input id="flag" value={flag} onChange={(e) => setFlag(e.target.value)} placeholder="FLAG{...}" maxLength={100} autoComplete="off" spellCheck={false} className={field} />
                <button disabled={busy || !flag.trim()} className="btn-primary disabled:opacity-50">Check</button>
              </form>
            )}
            {done && (
              <div className="mt-6">
                <p className="leading-relaxed text-sand-50">You found them all. If you enjoyed this, tell me how you did it.</p>
                <a href={`mailto:${profile.email}?subject=I%20found%20all%20five%20flags`} className="btn-primary mt-4">Email Rohan</a>
              </div>
            )}
            {done && board && (
              <form onSubmit={join} className="mt-6 flex flex-wrap gap-2">
                <label htmlFor="name" className="w-full text-sm font-medium text-sand-50">Add three initials to the public board</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3))} placeholder="ABC" autoComplete="off" className={field} />
                <button disabled={busy || name.length !== 3} className="btn-primary disabled:opacity-50">Join</button>
              </form>
            )}
            <p role="status" className={`mt-4 min-h-6 text-sm ${note?.good ? 'text-ok' : 'text-clay-400'}`}>{note?.text}</p>
          </div>

          {board && (
            <section className="mt-10">
              <H2>First to finish</H2>
              {board.length ? (
                <ol className="mt-5 space-y-2">{board.map((b, i) => <li key={b.name} className="flex justify-between gap-4"><span className="font-mono text-sand-50">{i + 1}. {b.name}</span><span>{new Date(b.at).toLocaleDateString()}</span></li>)}</ol>
              ) : <p className="mt-4">Nobody yet. The first place is open.</p>}
            </section>
          )}
        </div>
      </div>
      <section className="mt-16 max-w-3xl text-sand-200">
        <H2>Rules</H2>
        <List items={[
          'Only look for these five flags. Everything you need is in a browser or one curl command.',
          'No automated scanners, brute force or load tests.',
          'The notes API is broken on purpose and holds nothing real.',
          'This site’s code is public. Reading it counts as research, but it is more fun without.',
        ]} />
        <p className="mt-6">Found a bug that isn’t part of the game? <a href="/security" className="text-sand-50 underline underline-offset-4">Here is how to report it</a>.</p>
      </section>
    </PageShell>
  );
}
