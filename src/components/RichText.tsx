import { Fragment, type ReactNode } from 'react';

// Tiny, safe renderer for chatbot answers: **bold**, "- " bullets and links.
// Builds React elements (never innerHTML), so model output can't inject markup.
function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+|\/(?:certificates|work|writeups)\/[^\s)]+)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} className="font-semibold text-sand-50">{p.slice(2, -2)}</strong>;
    if (/^(https?:\/\/|\/certificates\/|\/work\/|\/writeups\/)/.test(p)) {
      const clean = p.replace(/[.,]+$/, '');
      return (
        <Fragment key={i}>
          <a href={clean} target="_blank" rel="noreferrer noopener" className="break-all text-sand-300 underline underline-offset-2 hover:text-sand-50">{clean}</a>
          {p.slice(clean.length)}
        </Fragment>
      );
    }
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export default function RichText({ text }: { text: string }) {
  const lines = text.split('\n');
  const out: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    out.push(
      <ul key={`ul${out.length}`} className="my-1.5 space-y-1">
        {bullets.map((b, i) => (
          <li key={i} className="flex gap-2"><span className="mt-[0.6em] h-1 w-1.5 shrink-0 rounded-full bg-sand-400" /><span>{inline(b)}</span></li>
        ))}
      </ul>,
    );
    bullets = [];
  };
  lines.forEach((l, i) => {
    const m = l.match(/^\s*[-*•]\s+(.*)/);
    if (m) bullets.push(m[1]);
    else {
      flush();
      if (l.trim()) out.push(<p key={i} className="my-1">{inline(l)}</p>);
    }
  });
  flush();
  return <>{out}</>;
}
