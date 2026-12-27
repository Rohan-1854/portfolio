import { Fragment, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { achievements, education, experience, profile, skills } from '../data/profile';
import { projects } from '../data/projects';
import { certificates } from '../data/certificates';
import { askRohan, type ChatMsg } from '../lib/askRohan';
import RichText from './RichText';
import { navigate } from '../lib/router';
import { lockScroll, scrollToId } from '../lib/scroll';
import { THEMES, setTheme, themeColor, type ThemeId } from '../lib/theme';

type Line = { id: number; node: ReactNode; tag?: string };

const PROMPT = (
  <span className="shrink-0">
    <span className="text-ok">visitor</span>
    <span className="text-sand-400">@</span>
    <span className="text-sand-200">rohan.dev</span>
    <span className="text-sand-400">:~$</span>
  </span>
);

const FILES = ['about.txt', 'skills.txt', 'experience.txt', 'education.txt', 'achievements.txt', 'contact.txt', 'resume.pdf', '.secrets'];
const DIRS = ['projects/', 'certs/'];
const SECTIONS = ['about', 'experience', 'projects', 'skills', 'certifications', 'achievements', 'contact'];
const COMMANDS = [
  'help', 'whoami', 'about', 'ls', 'cat', 'cd', 'projects', 'project', 'certs', 'skills', 'experience', 'education',
  'contact', 'resume', 'github', 'linkedin', 'leetcode', 'email', 'ask', 'nmap', 'whois', 'ping', 'sudo', 'hack', 'matrix',
  'history', 'date', 'echo', 'clear', 'exit', 'theme', 'recruiter', 'writeups', 'challenge', 'security',
];

const Dim = ({ children }: { children: ReactNode }) => <span className="text-sand-400/70">{children}</span>;
const Hi = ({ children }: { children: ReactNode }) => <span className="text-sand-50">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <span className="text-ok">{children}</span>;
const Err = ({ children }: { children: ReactNode }) => <span className="text-clay-400">{children}</span>;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Matrix({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    c.width = c.clientWidth; c.height = c.clientHeight;
    const cols = Math.floor(c.width / 14);
    const drops = Array(cols).fill(0).map(() => Math.random() * -40);
    const chars = 'アイウエオカキクケコ01ROHANRAJ<>/{}#$%&SECURE';
    let raf = 0;
    const bg = themeColor('ink-950', 0.12), hi = themeColor('sand-100'), base = themeColor('sand-400');
    const draw = () => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.font = '14px JetBrains Mono, monospace';
      drops.forEach((y, i) => {
        ctx.fillStyle = Math.random() > 0.95 ? hi : base;
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * 14, y * 14);
        drops[i] = y * 14 > c.height && Math.random() > 0.975 ? 0 : y + 1;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const t = setTimeout(onDone, 5000);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [onDone]);
  return <canvas ref={ref} className="absolute inset-0 z-10 h-full w-full cursor-pointer" onClick={onDone} />;
}

export default function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [pwPrompt, setPwPrompt] = useState(false);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const chat = useRef<ChatMsg[]>([]);
  const booted = useRef(false);

  const print = useCallback((node: ReactNode) => setLines((l) => [...l, { id: idRef.current++, node }]), []);

  // open with ~ or ` (when not typing in a field), or from other components
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
      if ((e.key === '`' || e.key === '~') && !typing) { e.preventDefault(); setOpen((o) => !o); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-terminal', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('open-terminal', onOpen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    setTimeout(() => inputRef.current?.focus(), 200);
    if (!booted.current) {
      booted.current = true;
      (async () => {
        setBusy(true);
        const boot = [
          <Dim>[ 0.000] booting rohan-os v2.0.26 ...</Dim>,
          <Dim>[ 0.142] loading modules: security, ai-agents, full-stack <Ok>[OK]</Ok></Dim>,
          <Dim>[ 0.318] mounting /projects ({projects.length}) /certs ({certificates.length}) <Ok>[OK]</Ok></Dim>,
          <Dim>[ 0.421] firewall: <Ok>active</Ok> · intrusion detection: <Ok>active</Ok></Dim>,
          <span>&nbsp;</span>,
          <pre className="text-[10px] leading-tight text-sand-300 sm:text-xs">{String.raw`  ____       _                    ____        _
 |  _ \ ___ | |__   __ _ _ __    |  _ \ __ _ (_)
 | |_) / _ \| '_ \ / _' | '_ \   | |_) / _' || |
 |  _ < (_) | | | | (_| | | | |  |  _ < (_| || |
 |_| \_\___/|_| |_|\__,_|_| |_|  |_| \_\__,_|/ |
                                           |__/ `}</pre>,
          <span>Welcome! I'm <Hi>{profile.name}</Hi>, a <Hi>{profile.roles[0]}</Hi>.</span>,
          <span>Type <Ok>help</Ok> to see commands, or <Ok>ask</Ok> &lt;question&gt; to ask my AI anything.</span>,
          <span>&nbsp;</span>,
        ];
        for (const b of boot) { print(b); await sleep(90); }
        setBusy(false);
      })();
    }
    return () => lockScroll(false);
  }, [open, print]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const goTo = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), 250);
  };

  const run = async (raw: string) => {
    const cmdline = raw.trim();
    print(<span className="flex gap-2">{PROMPT}<span className="break-all text-sand-50">{cmdline}</span></span>);
    if (!cmdline) return;
    setHistory((h) => [cmdline, ...h].slice(0, 50));
    setHIdx(-1);
    const [cmd, ...args] = cmdline.split(/\s+/);
    const arg = args.join(' ');

    switch (cmd.toLowerCase()) {
      case 'help':
        print(
          <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-0.5">
            {[
              ['whoami', 'who am I'], ['about', 'short bio'], ['ls [dir]', 'list files'], ['cat <file>', 'read a file'],
              ['projects', 'list projects'], ['project <n>', 'project details'], ['certs', 'list certifications'],
              ['skills', 'tech stack'], ['experience', 'work history'], ['education', 'education'],
              ['ask <question>', 'ask my AI assistant anything'], ['nmap rohan.dev', 'scan me 👀'], ['whois rohan', 'domain info'],
              ['cd <section>', 'jump to a section of the site'], ['resume', 'open my resume'], ['github · linkedin · leetcode · email', 'profile links'],
              ['sudo hire-rohan', 'you know you want to'], ['theme [name]', 'switch theme: ' + THEMES.map((t) => t.id).join(', ')], ['challenge', 'five flags to find 🚩'], ['recruiter · writeups · security', 'other pages'], ['matrix · hack', 'fun'], ['history · clear · exit', 'shell stuff'],
            ].map(([c, d]) => (
              <Fragment key={c}><Ok>{c}</Ok><Dim>{d}</Dim></Fragment>
            ))}
          </div>,
        );
        break;
      case 'whoami':
        print(<span><Hi>{profile.name}</Hi>: {profile.roles.join(' · ')}<br /><Dim>{profile.tagline}</Dim></span>);
        break;
      case 'about':
        print(<div className="space-y-1">{profile.about.map((p) => <p key={p}>{p}</p>)}</div>);
        break;
      case 'ls': {
        const dir = arg.replace(/\/$/, '');
        if (dir === 'projects') print(<div className="flex flex-wrap gap-x-6">{projects.map((p, i) => <span key={p.title} className="text-sand-200">{i + 1}_{p.title.split(':')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>)}</div>);
        else if (dir === 'certs') print(<span>{certificates.length} files. Run <Ok>certs</Ok> to list them.</span>);
        else if (dir === '' || dir === '~' || dir === '.' || dir === '-la' || dir === '-a')
          print(<div className="flex flex-wrap gap-x-6">{DIRS.map((d) => <span key={d} className="text-sand-300">{d}</span>)}{FILES.filter((f) => dir.includes('a') || !f.startsWith('.')).map((f) => <span key={f}>{f}</span>)}</div>);
        else print(<Err>ls: cannot access '{arg}': No such file or directory</Err>);
        break;
      }
      case 'cat':
        switch (arg) {
          case 'about.txt': return run('about');
          case 'skills.txt': return run('skills');
          case 'experience.txt': return run('experience');
          case 'education.txt': return run('education');
          case 'contact.txt': return run('contact');
          case 'achievements.txt':
            print(<div>{achievements.map((a) => <div key={a.title}>🏆 <Hi>{a.title}</Hi> <Dim>({a.date})</Dim></div>)}</div>);
            break;
          case 'resume.pdf': print(<Dim>binary file. Try <Ok>resume</Ok> instead.</Dim>); break;
          case '.secrets':
            setBusy(true);
            print(<Err>cat: .secrets: Permission denied</Err>);
            await sleep(700);
            print(<Dim>...bypassing with CTF skills...</Dim>);
            await sleep(900);
            print(<span>🚩 <Ok>FLAG{'{'}y0u_f0und_m3_n0w_h1r3_m3{'}'}</Ok> <Dim>(submit it on the <Ok>challenge</Ok> page, or try <Ok>sudo hire-rohan</Ok>)</Dim></span>);
            setBusy(false);
            break;
          case '': print(<Err>cat: missing file operand</Err>); break;
          default: print(<Err>cat: {arg}: No such file or directory</Err>);
        }
        break;
      case 'projects':
        print(
          <div>
            {projects.map((p, i) => (
              <div key={p.title}><Ok>[{i + 1}]</Ok> <Hi>{p.title}</Hi> <Dim>· {p.tags.join(', ')}</Dim></div>
            ))}
            <Dim>Run <Ok>project &lt;n&gt;</Ok> for details.</Dim>
          </div>,
        );
        break;
      case 'project': {
        const p = projects[Number(arg) - 1];
        if (!p) { print(<Err>usage: project &lt;1-{projects.length}&gt;</Err>); break; }
        print(
          <div>
            <Hi>{p.title}</Hi> <Dim>({p.date})</Dim>
            <p>{p.blurb}</p>
            {p.points.map((pt) => <div key={pt}><Dim>›</Dim> {pt}</div>)}
            <div><Dim>stack:</Dim> {p.stack.join(', ')}</div>
            {p.github && <div><Dim>code:</Dim> <a className="text-sand-300 underline" href={p.github} target="_blank" rel="noreferrer">{p.github}</a></div>}
            {p.live && <div><Dim>live:</Dim> <a className="text-sand-300 underline" href={p.live} target="_blank" rel="noreferrer">{p.live}</a></div>}
          </div>,
        );
        break;
      }
      case 'certs':
        print(<div>{certificates.map((c) => <div key={c.id}><Ok>✓</Ok> {c.title} <Dim>· {c.issuer} · {c.date}</Dim></div>)}</div>);
        break;
      case 'skills':
        print(<div>{skills.map((s) => <div key={s.group}><span className="inline-block w-28 text-sand-300">{s.group}</span>{s.items.join(', ')}</div>)}</div>);
        break;
      case 'experience':
        print(<div className="space-y-1">{experience.map((e) => <div key={e.role}><Hi>{e.role}</Hi> @ {e.org} <Dim>({e.period})</Dim><br /><Dim>› {e.points[0]}</Dim></div>)}</div>);
        break;
      case 'education':
        print(<div>{education.map((e) => <div key={e.degree}><Hi>{e.degree}</Hi> · {e.school} <Dim>({e.period}, {e.detail})</Dim></div>)}</div>);
        break;
      case 'contact':
        print(<div><div><Dim>email </Dim>{profile.email}</div><div><Dim>github </Dim>{profile.socials.github}</div><div><Dim>linkedin </Dim>{profile.socials.linkedin}</div><div><Dim>leetcode </Dim>{profile.socials.leetcode}</div></div>);
        break;
      case 'resume': window.open(profile.resume, '_blank'); print(<Ok>opening resume.pdf ...</Ok>); break;
      case 'github': window.open(profile.socials.github, '_blank'); print(<Ok>opening github ...</Ok>); break;
      case 'linkedin': window.open(profile.socials.linkedin, '_blank'); print(<Ok>opening linkedin ...</Ok>); break;
      case 'leetcode': window.open(profile.socials.leetcode, '_blank'); print(<Ok>opening leetcode ...</Ok>); break;
      case 'email': window.location.href = `mailto:${profile.email}`; print(<Ok>opening mail client ...</Ok>); break;
      case 'cd': {
        const s = arg.toLowerCase().replace(/\/$/, '');
        const target = SECTIONS.find((x) => x.startsWith(s) && s);
        if (target) { print(<Ok>→ {target}</Ok>); goTo(target); }
        else if (!s || s === '~') print(<Dim>you're already home.</Dim>);
        else print(<Err>cd: {arg}: No such section. Try: {SECTIONS.join(', ')}</Err>);
        break;
      }
      case 'ask': {
        if (!arg) { print(<Err>usage: ask &lt;question&gt;  e.g. ask what security tools does rohan use?</Err>); break; }
        setBusy(true);
        chat.current = [...chat.current, { role: 'user' as const, content: arg }].slice(-10);
        const id = idRef.current++;
        let acc = '';
        setLines((l) => [...l, { id, node: <Dim>thinking...</Dim> }]);
        try {
          await askRohan(chat.current, (tok) => {
            acc += tok;
            const snapshot = acc;
            setLines((l) => l.map((x) => (x.id === id ? { id, node: <div className="text-sand-200"><span className="text-sand-400">ai › </span><RichText text={snapshot} /></div> } : x)));
          });
          chat.current = [...chat.current, { role: 'assistant' as const, content: acc }];
        } finally {
          setBusy(false);
        }
        break;
      }
      case 'nmap': {
        if (!/rohan/i.test(arg)) { print(<Dim>usage: nmap rohan.dev</Dim>); break; }
        setBusy(true);
        print(<Dim>Starting Nmap 7.95 ( https://nmap.org ) at {new Date().toLocaleString()}</Dim>);
        await sleep(600);
        print(<Dim>Nmap scan report for rohan.dev (127.0.0.1) · Host is up (0.0013s latency).</Dim>);
        await sleep(400);
        const ports = [
          ['22/tcp', 'open', 'ssh', 'Linux · Bash · Git'],
          ['80/tcp', 'open', 'http', 'React · Tailwind CSS · HTML/CSS'],
          ['443/tcp', 'open', 'https', 'Next.js · TypeScript · TLS/HSTS'],
          ['3000/tcp', 'open', 'node', 'Node.js · Express · JWT · SSE'],
          ['5000/tcp', 'open', 'flask', 'Python · Flask · bcrypt · AES'],
          ['8000/tcp', 'open', 'laravel', 'PHP 8.2 · Laravel 12'],
          ['8080/tcp', 'open', 'burp-proxy', 'Burp Suite · Nmap · Wireshark'],
          ['11434/tcp', 'open', 'llm-agent', 'LangGraph.js · RAG · Groq · Claude'],
          ['27017/tcp', 'open', 'mongodb', 'MongoDB · MySQL · SQLite · Prisma'],
          ['31337/tcp', 'filtered', 'elite', 'CTF player · 2nd runner-up'],
        ];
        print(<div className="grid grid-cols-[5.5rem_4.5rem_6.5rem_1fr] text-sand-300"><span>PORT</span><span>STATE</span><span>SERVICE</span><span>VERSION</span></div>);
        for (const [port, state, svc, ver] of ports) {
          await sleep(140);
          print(<div className="grid grid-cols-[5.5rem_4.5rem_6.5rem_1fr]"><span>{port}</span>{state === 'open' ? <Ok>{state}</Ok> : <Err>{state}</Err>}<span>{svc}</span><Dim>{ver}</Dim></div>);
        }
        await sleep(300);
        print(<span><Dim>OS detection:</Dim> Cybersecurity Engineer (100% match) · <Dim>Vulnerabilities found:</Dim> <Ok>0</Ok></span>);
        print(<Dim>Nmap done: 1 IP address (1 host up) scanned in 2.71 seconds</Dim>);
        setBusy(false);
        break;
      }
      case 'whois':
        print(
          <div>
            <div><Dim>Registrant:</Dim> {profile.name}</div>
            <div><Dim>Role:</Dim> {profile.roles[0]}</div>
            <div><Dim>Organization:</Dim> Lovely Professional University (B.Tech CSE)</div>
            <div><Dim>Location:</Dim> {profile.location}</div>
            <div><Dim>Status:</Dim> <Ok>clientHireProhibited: false</Ok> · <Ok>available</Ok></div>
          </div>,
        );
        break;
      case 'ping': {
        setBusy(true);
        const host = arg || 'rohan';
        for (let i = 0; i < 3; i++) {
          await sleep(350);
          print(<span>64 bytes from {host}: icmp_seq={i + 1} ttl=64 time={(Math.random() * 3 + 0.5).toFixed(2)} ms <Dim>· {['ready to work', 'replies fast', 'open to roles'][i]}</Dim></span>);
        }
        setBusy(false);
        break;
      }
      case 'sudo':
        if (/hire/i.test(arg)) { setPwPrompt(true); print(<span>[sudo] password for visitor: </span>); }
        else if (/rm/.test(arg)) print(<Err>Nice try. This system is hardened. 🛡️</Err>);
        else print(<Err>visitor is not in the sudoers file. This incident will be reported.</Err>);
        break;
      case 'rm':
        print(<Err>rm: permission denied. Nice try though. 🛡️</Err>);
        break;
      case 'hack': {
        setBusy(true);
        const steps = ['scanning target', 'enumerating services', 'bypassing firewall', 'escalating privileges', 'exfiltrating data'];
        for (const s of steps) {
          for (let p = 0; p <= 100; p += 25) {
            await sleep(70);
            const bar = '█'.repeat(p / 10) + '░'.repeat(10 - p / 10);
            setLines((l) => {
              const last = l[l.length - 1];
              const node = <span><Dim>{s.padEnd(24, '.')}</Dim> <span className="text-sand-300">{bar}</span> {p}%</span>;
              return last?.tag === s ? [...l.slice(0, -1), { id: last.id, node, tag: s }] : [...l, { id: idRef.current++, node, tag: s }];
            });
          }
        }
        await sleep(300);
        print(<span><Ok>ACCESS GRANTED.</Ok> Just kidding. I only do <Hi>ethical</Hi> hacking. 😄</span>);
        setBusy(false);
        break;
      }
      case 'recruiter': case 'writeups': case 'challenge': case 'security': navigate(`/${cmd.toLowerCase()}`); break;
      case 'matrix': setMatrix(true); break;
      case 'theme': {
        const t = THEMES.find((x) => x.id === arg.toLowerCase());
        if (t) { setTheme(t.id as ThemeId); print(<Ok>theme set to {t.name} ({t.tagline})</Ok>); }
        else print(<div><Dim>usage: theme &lt;name&gt;</Dim>{THEMES.map((x) => <div key={x.id}><Ok>{x.id.padEnd(10)}</Ok> <Dim>{x.tagline}</Dim></div>)}</div>);
        break;
      }
      case 'history': print(<div>{[...history].reverse().map((h, i) => <div key={i}><Dim>{String(i + 1).padStart(3)}</Dim>  {h}</div>)}</div>); break;
      case 'date': print(<span>{new Date().toString()}</span>); break;
      case 'echo': print(<span>{arg}</span>); break;
      case 'clear': setLines([]); break;
      case 'exit': case 'quit': setOpen(false); break;
      default:
        print(<span><Err>command not found: {cmd}</Err> <Dim>· type <Ok>help</Ok>, or try <Ok>ask {cmdline}</Ok></Dim></span>);
    }
  };

  const onKeyDown = async (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]); return; }
    if (busy) { if (e.key === 'Enter') e.preventDefault(); return; }
    if (e.key === 'Enter') {
      const v = input;
      setInput('');
      if (pwPrompt) {
        setPwPrompt(false);
        print(<span>{'*'.repeat(Math.max(v.length, 8))}</span>);
        setBusy(true);
        await sleep(600);
        print(<Ok>✔ Access granted. Excellent decision.</Ok>);
        await sleep(500);
        print(<Dim>Redirecting you to the contact section ...</Dim>);
        await sleep(800);
        setBusy(false);
        goTo('contact');
        return;
      }
      await run(v);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const i = Math.min(hIdx + 1, history.length - 1);
      if (history[i] !== undefined) { setHIdx(i); setInput(history[i]); }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const i = hIdx - 1;
      setHIdx(Math.max(i, -1));
      setInput(i >= 0 ? history[i] : '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.split(' ');
      if (parts.length === 1) {
        const m = COMMANDS.filter((c) => c.startsWith(parts[0]));
        if (m.length === 1) setInput(m[0] + ' ');
        else if (m.length > 1) print(<Dim>{m.join('  ')}</Dim>);
      } else {
        const pool = parts[0] === 'theme' ? THEMES.map((t) => t.id) : parts[0] === 'cd' ? SECTIONS : parts[0] === 'nmap' ? ['rohan.dev'] : parts[0] === 'sudo' ? ['hire-rohan'] : [...FILES, ...DIRS];
        const m = pool.filter((f) => f.startsWith(parts[parts.length - 1]));
        if (m.length === 1) setInput([...parts.slice(0, -1), m[0]].join(' '));
        else if (m.length > 1) print(<Dim>{m.join('  ')}</Dim>);
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-ink-950/70 p-3 backdrop-blur-md sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-label="Interactive terminal"
            initial={{ scale: 0.92, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => { e.stopPropagation(); inputRef.current?.focus(); }}
            className="glass-strong relative flex h-[min(640px,88svh)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl shadow-black/60"
          >
            {matrix && <Matrix onDone={() => setMatrix(false)} />}
            <div className="flex items-center gap-2 border-b border-sand-200/10 bg-ink-900/60 px-4 py-3">
              <button onClick={() => setOpen(false)} aria-label="Close terminal" className="relative h-3 w-3 rounded-full bg-[#ff5f57] before:absolute before:-inset-4 hover:brightness-125" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="flex-1 text-center font-mono text-xs text-sand-400">visitor@rohan.dev: ~ (zsh)</span>
              <span className="hidden font-mono text-[10px] text-sand-400/60 sm:block">ESC to close</span>
            </div>
            <div ref={bodyRef} data-lenis-prevent className="flex-1 space-y-1 overflow-y-auto p-4 font-mono text-[12.5px] leading-relaxed text-sand-200 sm:p-5 sm:text-[13px]">
              {lines.map((l) => <div key={l.id}>{l.node}</div>)}
              <div className="flex items-center gap-2">
                {!pwPrompt && PROMPT}
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  type={pwPrompt ? 'password' : 'text'}
                  aria-label="Terminal input"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent text-sand-50 caret-ok outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
            </div>
            {/* scanline overlay */}
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 3px)' }} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
