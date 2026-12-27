import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { profile } from '../data/profile';
import Modal from './Modal';

const EVENT = 'open-email';
const mailto = (query = '') => `mailto:${profile.email}${query && `?${query}`}`;

/** Ask how to email Rohan, optionally with the subject and message already written. */
export const openEmail = (fields: { subject?: string; body?: string } = {}) =>
  window.dispatchEvent(new CustomEvent(EVENT, {
    detail: Object.entries(fields).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'),
  }));

// Phones hand a mailto link to the mail app (often Gmail). Gmail's website cannot
// open a filled-in message there, so the Gmail button is only for computers.
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Mounted once. Catches every email link on the site, so those stay plain mailto links that also work on their own. */
export default function EmailDialog() {
  const [query, setQuery] = useState<string | null>(null);
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const from = useRef<HTMLElement | null>(null);
  const first = useRef<HTMLAnchorElement>(null);
  const last = useRef('');
  if (query !== null) last.current = query; // keeps the links steady while the dialog fades out

  const close = useCallback(() => {
    setQuery(null);
    from.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const show = (q: string) => { from.current = document.activeElement as HTMLElement | null; setCopied(null); setQuery(q); };
    const onEvent = (e: Event) => show((e as CustomEvent<string>).detail);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="mailto:"]');
      if (!a || a.hasAttribute('data-direct') || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      show(a.getAttribute('href')!.split('?')[1] ?? '');
    };
    window.addEventListener(EVENT, onEvent);
    document.addEventListener('click', onClick, true);
    return () => { window.removeEventListener(EVENT, onEvent); document.removeEventListener('click', onClick, true); };
  }, []);

  const open = query !== null;
  useEffect(() => { if (open) first.current?.focus({ preventScroll: true }); }, [open]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied('yes'); } catch { setCopied('failed'); }
  };

  const q = last.current;
  const phone = isPhone();
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}${q && `&${q}`.replace('&subject=', '&su=')}`;

  return (
    <Modal open={open} onClose={close} narrow label="Email Rohan">
      <div className="p-6 sm:p-8">
        <h2 className="pr-12 font-display text-2xl font-semibold text-sand-50">Email Rohan</h2>
        <p className="mt-2 select-all break-all text-sand-200">{profile.email}</p>
        <div className="mt-6 grid gap-3">
          {phone
            ? <a ref={first} data-direct href={mailto(q)} onClick={close} className="btn-primary w-full justify-center"><Send size={16} /> Send email</a>
            : <a ref={first} href={gmail} target="_blank" rel="noreferrer" onClick={close} className="btn-primary w-full justify-center"><Send size={16} /> Send with Gmail</a>}
          <button type="button" onClick={copy} className="btn-ghost w-full justify-center">
            {copied === 'yes' ? <Check size={16} className="text-ok" /> : <Copy size={16} />} {copied === 'yes' ? 'Email address copied' : 'Copy email address'}
          </button>
          {!phone && <a data-direct href={mailto(q)} onClick={close} className="tap mx-auto flex items-center gap-2 py-1 text-sm text-sand-300 underline-offset-4 hover:underline"><Mail size={14} /> Use another email app</a>}
        </div>
        <p role="status" className={copied === 'failed' ? 'mt-3 text-sm text-clay-400' : 'sr-only'}>
          {copied === 'yes' ? 'Email address copied' : copied === 'failed' ? 'Your browser blocked copying. Select the address above instead.' : ''}
        </p>
      </div>
    </Modal>
  );
}
