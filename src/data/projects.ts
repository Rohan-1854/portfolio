/** Told in the same order on every card: problem, what I built, the hard part, the result. */
export type Story = { problem: string; built: string; hard: string; result: string };

export type Project = {
  title: string;
  blurb: string;
  story: Story;
  points: string[];
  stack: string[];
  tags: ('AI' | 'Full-Stack' | 'Security' | 'Backend' | 'Frontend' | 'Python')[];
  date: string;
  github?: string;
  live?: string;
  /** the demo is on free hosting that sleeps, so the first visit can take about 30 seconds */
  wakes?: boolean;
  /** the real app, in public/shots: <name>.mp4 and <name>-0.webp, then -1, -2... for a case study; alt describes each picture */
  shots?: { name: string; alt: string[]; /** a picture only, no recording */ still?: boolean };
  featured?: boolean;
  accent: string; // gradient for the card cover
};

const gh = (repo: string) => `https://github.com/Rohan-1854/${repo}`;

export const projects: Project[] = [
  {
    title: 'Aegis',
    blurb: 'A security app for families and small businesses: scam checks, an end-to-end encrypted vault, site scanning and alerts.',
    story: {
      problem: "Families get scam texts and reuse passwords, but most security tools are made for experts.",
      built: "One app that checks messages for scams, locks documents in an encrypted vault and scans websites.",
      hard: "Designing the vault so that the server never holds a key that can open it.",
      result: "Five modules built and merged. In development with a teammate and AI agents, not yet released.",
    },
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
    shots: { name: 'aegis', alt: ['Aegis scam checker with a red verdict: This looks like a scam', 'The Aegis checker reading a suspicious bank message', 'The list of reasons Aegis gives for its verdict'] },
    featured: true,
    accent: 'from-sand-300/40 via-clay-400/20 to-transparent',
  },
  {
    title: 'SentryStream',
    blurb: 'A drone video monitoring system that tracks people and vehicles and raises an alert when one enters or stays in a restricted zone.',
    story: {
      problem: "Nobody can watch several drone feeds at once and notice every person or vehicle that enters a restricted area.",
      built: "A system that detects and tracks people and vehicles, scores what they do near a zone and alerts a web dashboard and an Android app.",
      hard: "Not losing or repeating an alert when the vision worker crashes halfway through a video.",
      result: "Killing the worker twice in a test gave the same alerts as an undisturbed run. The live demo replays drawn clips in your browser; the AI model runs only in the full version.",
    },
    points: [
      'Fine-tuned YOLO26n for drone views, and cut the median time per frame from 31-34 ms to 16-19 ms by moving from PyTorch to TensorRT.',
      'Kafka checkpoints, duplicate checks and a transactional outbox keep alerts correct after a crash.',
      'NestJS services with REST, GraphQL and Socket.IO, a React dashboard and a React Native app that saves acknowledgements while offline.',
      'Feeds are recorded clips played as live, with simulated drone positions. The public demo has no AI model, Kafka or database.',
    ],
    stack: ['Python', 'PyTorch', 'TensorRT', 'Kafka', 'NestJS', 'PostgreSQL', 'React', 'React Native', 'Docker'],
    tags: ['AI', 'Full-Stack', 'Backend', 'Python'],
    date: 'Dec 2026',
    github: gh('sentrystream'),
    live: 'https://rohan-1854.github.io/sentrystream/',
    shots: { name: 'sentrystream', alt: ['The SentryStream demo: four people inside a restricted zone on a drawn clip, a map and a list of alerts'], still: true },
    featured: true,
    accent: 'from-clay-400/40 via-sand-300/20 to-transparent',
  },
  {
    title: 'SafeOwl',
    blurb: 'A free Windows app that shows what is running on a PC, who made it, and warns about suspicious activity in plain language.',
    story: {
      problem: "Windows records signs of an attack, but in logs that most people will never open or understand.",
      built: "A Windows app and background service that turn those logs into plain-language warnings.",
      hard: "Catching attacks without crying wolf: weak signals stay quiet until several happen together.",
      result: "Caught 40% of attack simulations after tuning and 11% of new ones. It works beside Defender, not instead of it.",
    },
    points: [
      '31 rules in the Sigma format, mapped to MITRE ATT&CK, each tested with a matching and a non-matching event.',
      'The service reads Sysmon events under its own limited account, is read-only and sends nothing over the network.',
      'Measured with 146 Atomic Red Team simulations in a separate Windows 11 virtual machine, with the misses published too.',
      '58 automated tests. Version 0.5.1 is a beta, and false alarms in everyday use have not been measured yet.',
    ],
    stack: ['Rust', 'TypeScript', 'React', 'Tauri', 'SQLite', 'Sysmon', 'Sigma', 'PowerShell'],
    tags: ['Security'],
    date: 'Dec 2026',
    github: gh('safeowl'),
    shots: { name: 'safeowl', alt: ['SafeOwl listing running apps, with one serious warning to check'], still: true },
    featured: true,
    accent: 'from-sand-200/35 via-ink-500/30 to-transparent',
  },
  {
    title: 'Ledger: AI Investment Research Agent',
    blurb: 'A 7-node multi-agent pipeline that researches a company and writes a grounded investment report.',
    story: {
      problem: "Researching a company means reading news, filings and numbers from many places.",
      built: "Seven AI agents that gather the facts, argue for and against, and write one report.",
      hard: "Stopping the AI from making things up: claims must cite a numbered fact from a real source.",
      result: "Live and public. Every past verdict can be opened with its sources, and says when the data was thin.",
    },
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
    shots: { name: 'ledger', alt: ['A Ledger case file on Microsoft with the verdict Watch', 'Ledger asking which company to research', 'The case for caution, risk flags and events to watch in a Ledger report'] },
    featured: true,
    accent: 'from-sand-400/40 via-clay-500/20 to-transparent',
  },
  {
    title: 'Campus Lost & Found',
    blurb: 'A secure lost-and-found platform for a 600-acre campus with 73 locations and 2 security offices.',
    story: {
      problem: "On a 600-acre campus, lost things sit in a security office and the owner never hears about it.",
      built: "A site that matches lost and found reports, proves who the owner is and books a pickup.",
      hard: "Handing items only to the real owner, with a record of every handover that can't be quietly edited.",
      result: "13 security findings fixed, 129 automated tests, and all 20 seeded pairs matched correctly.",
    },
    points: [
      'Tamper-evident chain of custody using SHA-256 hash-chained records and AES-256-GCM encryption.',
      'Fixed 13 audit findings (OTP brute-force races, CSRF, IDOR) and added rate limiting, CSP/HSTS and revocable sessions, verified by 129 tests.',
      'Matching engine (text, colour, place, time, Hindi/Hinglish synonyms) found the right item in all 20 seeded test pairs, with live SSE updates.',
    ],
    stack: ['Next.js', 'TypeScript', 'Express', 'MongoDB', 'JWT', 'Vitest', 'Tailwind'],
    tags: ['Full-Stack', 'Security'],
    date: 'Dec 2026',
    live: 'https://campus-lf-web.onrender.com',
    wakes: true,
    shots: { name: 'campus', alt: ['Found items on the Campus Lost & Found board', 'The Campus Lost & Found home page', 'One found item, with where and when it was handed in'] },
    featured: true,
    accent: 'from-clay-400/40 via-sand-500/20 to-transparent',
  },
  {
    title: 'OSINT Toolkit',
    blurb: 'A Flask security platform that brings 16+ OSINT tools together behind one authenticated interface.',
    story: {
      problem: "Checking a suspicious link, domain or username usually means juggling a dozen different sites.",
      built: "16+ tools in one workspace. Paste anything and it picks the right one.",
      hard: "Scanning addresses that strangers type in, without letting them reach the server's own network (SSRF).",
      result: "Live online. The phishing check works without an account.",
    },
    points: [
      'Integrated 16+ OSINT tools through third-party REST APIs.',
      'Secured with JWT, bcrypt, AES-encrypted API-key storage, rate limiting and SSRF protection.',
      'Streams tool output live with Server-Sent Events.',
    ],
    stack: ['Python', 'Flask', 'JavaScript', 'JWT', 'AES', 'SSE'],
    tags: ['Security', 'Python', 'Backend'],
    date: 'Jul 2026',
    github: gh('osint-toolkit'),
    live: 'https://osint-toolkit-e5q9.onrender.com',
    wakes: true,
    shots: { name: 'osint', alt: ['OSINT Toolkit calling a fake PayPal link suspicious, with a risk of 65'] },
    featured: true,
    accent: 'from-sand-300/40 via-ink-600/30 to-transparent',
  },
  {
    title: 'Delivery',
    blurb: 'An agent that rescues failed cash-on-delivery parcels: it messages the customer, agrees a fix and books it exactly once.',
    story: {
      problem: "A cash-on-delivery parcel that can't be delivered goes back, and the seller pays for the trip both ways.",
      built: "An agent that messages the customer in their language, agrees a new time and books it.",
      hard: "Booking exactly once, even when the delivery system saves the change but its reply gets lost.",
      result: "26 of 26 test conversations booked correctly with replies being lost, and no duplicates.",
    },
    points: [
      'Plain rules read each message first. AI only labels what the rules miss, from a fixed list, and never writes to the customer.',
      'Each agreed fix is saved with an idempotency key before it is sent, so a timeout, error or restart retries safely.',
      'An operations desk over a 3D town of live data: each road is a failure reason and each house is a customer.',
      '44 automated tests pass. The AI fallback has only been tested with stand-ins so far, and the public demo uses made-up customers.',
    ],
    stack: ['TypeScript', 'Node.js', 'Fastify', 'React', 'SQLite', 'three.js'],
    tags: ['AI', 'Full-Stack', 'Backend'],
    date: 'Dec 2026',
    github: gh('Delivery'),
    live: 'https://dellivery-ndr-rescue-tx2y.onrender.com',
    wakes: true,
    shots: { name: 'delivery', alt: ['The Delivery desk: a 3D town at night, with a chat about a rebooked parcel'] },
    featured: true,
    accent: 'from-clay-500/40 via-sand-400/20 to-transparent',
  },
  {
    title: 'PolicyFlow',
    blurb: 'A fault-tolerant travel-insurance issuance and reconciliation engine built for the TrippersShield challenge.',
    story: {
      problem: "An insurer's system can time out after it has already issued the policy, so a retry could issue it twice.",
      built: "An engine that prices, submits and tracks each request to one final answer.",
      hard: "Telling \"it failed\" apart from \"it worked, but the reply was lost\".",
      result: "All four failure cases from the brief are handled, each with automated tests.",
    },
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
    story: {
      problem: "Good habits are easy to plan and hard to start.",
      built: "A chat that hands you one small challenge in the area you pick.",
      hard: "Coping with a slow or failed reply: it shows progress and a clear message, and never just hangs.",
      result: "Live on Netlify, as one of my first React and TypeScript projects.",
    },
    points: ['Chat-style interface with challenges grouped by category.', 'Built with reusable React components and deployed on Netlify.'],
    stack: ['React', 'TypeScript', 'Vite', 'CSS'],
    tags: ['Frontend'],
    date: '2025',
    github: gh('The-Daily-Challenge-Bot'),
    live: 'https://daily-challenge-bot.netlify.app/',
    accent: 'from-clay-500/35 via-sand-300/15 to-transparent',
  },
];
