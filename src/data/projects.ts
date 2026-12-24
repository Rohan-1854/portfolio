export type Project = {
  title: string;
  blurb: string;
  points: string[];
  stack: string[];
  tags: ('AI' | 'Full-Stack' | 'Security' | 'Backend' | 'Frontend' | 'Python')[];
  date: string;
  github?: string;
  live?: string;
  featured?: boolean;
  accent: string; // gradient for the card cover
};

const gh = (repo: string) => `https://github.com/Rohan-1854/${repo}`;

export const projects: Project[] = [
  {
    title: 'Aegis',
    blurb: 'A security app for families and small businesses: scam checks, an end-to-end encrypted vault, site scanning and alerts.',
    points: [
      'Zero-knowledge vault: the server stores only encrypted data and never holds a key that can open it.',
      'Passkey-only sign-in, a hash-chained audit log and an isolated scanner hardened against SSRF.',
      'STRIDE threat model, plus secret, code, container and dependency scanning on every pull request.',
      'In development with a teammate and AI coding agents; not publicly released yet.',
    ],
    stack: ['Python', 'FastAPI', 'Next.js', 'TypeScript', 'PostgreSQL', 'Redis', 'WebAuthn', 'Docker'],
    tags: ['Security', 'Full-Stack', 'Python'],
    date: 'Dec 2026',
    github: gh('aegis'),
    featured: true,
    accent: 'from-sand-300/40 via-clay-400/20 to-transparent',
  },
  {
    title: 'Ledger: AI Investment Research Agent',
    blurb: 'A 7-node multi-agent pipeline that researches a company and writes a grounded investment report.',
    points: [
      'Built a 7-node LangGraph.js pipeline covering research, data retrieval, analysis and reporting.',
      'Grounds an LLM on Groq (gpt-oss-120b) in live Tavily, Financial Modeling Prep and SEC EDGAR data.',
      'Next.js UI with React Flow showing the agents working live; Prisma + SQLite storage; deployed on Vercel.',
    ],
    stack: ['Next.js', 'LangGraph.js', 'Groq', 'Tavily', 'Prisma', 'SQLite', 'React Flow'],
    tags: ['AI', 'Full-Stack'],
    date: 'Dec 2026',
    github: gh('Ledger'),
    live: 'https://ledger-rho-opal.vercel.app',
    featured: true,
    accent: 'from-sand-400/40 via-clay-500/20 to-transparent',
  },
  {
    title: 'Campus Lost & Found',
    blurb: 'A secure lost-and-found platform for a 600-acre campus with 73 locations and 2 security offices.',
    points: [
      'Tamper-evident chain of custody using SHA-256 hash-chained records and AES-256-GCM encryption.',
      'Fixed 13 audit findings (OTP brute-force races, CSRF, IDOR) and added rate limiting, CSP/HSTS and revocable sessions, verified by 129 tests.',
      'Matching engine (text, colour, place, time, Hindi/Hinglish synonyms) found the right item in all 20 seeded test pairs, with live SSE updates.',
    ],
    stack: ['Next.js', 'TypeScript', 'Express', 'MongoDB', 'JWT', 'Vitest', 'Tailwind'],
    tags: ['Full-Stack', 'Security'],
    date: 'Dec 2026',
    featured: true,
    accent: 'from-clay-400/40 via-sand-500/20 to-transparent',
  },
  {
    title: 'OSINT Toolkit',
    blurb: 'A Flask security platform that brings 16+ OSINT tools together behind one authenticated interface.',
    points: [
      'Integrated 16+ OSINT tools through third-party REST APIs.',
      'Secured with JWT, bcrypt, AES-encrypted API-key storage, rate limiting and SSRF protection.',
      'Streams tool output live with Server-Sent Events.',
    ],
    stack: ['Python', 'Flask', 'JavaScript', 'JWT', 'AES', 'SSE'],
    tags: ['Security', 'Python', 'Backend'],
    date: 'Jul 2026',
    github: gh('osint-toolkit'),
    featured: true,
    accent: 'from-sand-300/40 via-ink-600/30 to-transparent',
  },
  {
    title: 'PolicyFlow',
    blurb: 'A fault-tolerant travel-insurance issuance and reconciliation engine built for the TrippersShield challenge.',
    points: [
      'Validates, prices and submits policies to an unreliable insurer without ever issuing twice.',
      'Handles duplicate intake, timeout-after-success, duplicate callbacks and retries, each covered by tests.',
      'Reconciliation command for stale requests, signed callbacks and a parallel-intake load script.',
    ],
    stack: ['PHP 8.2', 'Laravel 12', 'MySQL', 'PHPUnit'],
    tags: ['Backend'],
    date: '2026',
    github: gh('policyflow-12325337'),
    accent: 'from-sand-500/40 via-clay-400/15 to-transparent',
  },
  {
    title: 'The Daily Challenge Bot',
    blurb: 'A chatbot that suggests personalised daily challenges across coding, fitness, learning, productivity and mindfulness.',
    points: ['Chat-style interface with challenges grouped by category.', 'Built with reusable React components and deployed on Netlify.'],
    stack: ['React', 'TypeScript', 'Vite', 'CSS'],
    tags: ['Frontend'],
    date: '2025',
    github: gh('The-Daily-Challenge-Bot'),
    live: 'https://daily-challenge-bot.netlify.app/',
    accent: 'from-clay-500/35 via-sand-300/15 to-transparent',
  },
  {
    title: 'Real-Time Process Monitor',
    blurb: 'A Python dashboard that tracks processes, CPU and memory, with alerts and process controls.',
    points: [
      'Live process table with CPU and memory per process, using psutil.',
      'Terminate or re-prioritise processes from the GUI.',
      'Live usage graphs and threshold alerts.',
    ],
    stack: ['Python', 'psutil', 'Tkinter', 'Matplotlib'],
    tags: ['Python'],
    date: '2025',
    github: gh('Real-Time-Process-Monitoring-Dashboard'),
    accent: 'from-sand-200/35 via-ink-500/30 to-transparent',
  },
];
