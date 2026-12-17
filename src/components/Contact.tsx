import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import { profile } from '../data/profile';
import { Reveal } from './ui';
import { LeetCodeIcon } from './icons';
import { ScrambleText } from './effects';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const valid = form.name.trim() && emailOk && form.message.trim().length >= 10;

  // No backend needed: opens the visitor's email app with the message filled in.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const subject = encodeURIComponent(`Portfolio enquiry from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const field = 'w-full rounded-2xl border border-sand-200/10 bg-ink-900/50 px-4 py-3.5 text-sand-50 placeholder:text-sand-300/35 transition focus:border-sand-300/50 focus:bg-ink-900/70 focus:outline-none';

  return (
    <section id="contact" className="section">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="eyebrow"><ScrambleText text="07 · Contact" /></p>
          <h2 className="heading">Let's build something <span className="text-gradient italic">together</span>.</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-sand-200/70">
            I'm looking for internships and full-time roles in full-stack, AI and security engineering. My inbox is always open.
          </p>

          <button onClick={copy} className="glass mt-10 flex w-full max-w-md items-center gap-4 rounded-2xl p-4 text-left transition hover:border-sand-300/30">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sand-200 text-ink-900"><Mail size={18} /></span>
            <span className="flex-1">
              <span className="block text-xs text-sand-400">Email</span>
              <span className="text-sand-50">{profile.email}</span>
            </span>
            {copied ? <Check size={16} className="text-ok" /> : <Copy size={16} className="text-sand-400" />}
          </button>

          <div className="mt-4 flex flex-wrap gap-3">
            <a href={profile.socials.github} target="_blank" rel="noreferrer" className="btn-ghost"><Github size={16} /> GitHub</a>
            <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" className="btn-ghost"><Linkedin size={16} /> LinkedIn</a>
            <a href={profile.socials.leetcode} target="_blank" rel="noreferrer" className="btn-ghost"><LeetCodeIcon size={15} /> LeetCode</a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={submit} className="glass relative overflow-hidden rounded-3xl p-7 sm:p-9" noValidate>
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[360px] flex-col items-center justify-center text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-sand-200 text-ink-900">
                    <Check size={28} />
                  </motion.div>
                  <h3 className="mt-6 font-display text-2xl text-sand-50">Your email app should be open</h3>
                  <p className="mt-2 text-sand-300/70">Press send there and I'll get back to you soon.</p>
                  <button type="button" onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }} className="mt-6 text-sm text-sand-300 underline-offset-4 hover:underline">
                    Write another message
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form" exit={{ opacity: 0 }} className="space-y-4">
                  <div>
                    <label htmlFor="c-name" className="mb-2 block text-sm text-sand-300">Name</label>
                    <input id="c-name" className={field} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="mb-2 block text-sm text-sand-300">Email</label>
                    <input id="c-email" type="email" className={field} placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    {form.email && !emailOk && <p className="mt-1.5 text-xs text-clay-400">Please enter a valid email address.</p>}
                  </div>
                  <div>
                    <label htmlFor="c-msg" className="mb-2 block text-sm text-sand-300">Message</label>
                    <textarea id="c-msg" rows={5} className={`${field} resize-none`} placeholder="Tell me about the role or project…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </div>
                  <button type="submit" disabled={!valid} className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
                    <Send size={16} /> Send message
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
