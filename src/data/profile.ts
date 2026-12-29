// ─────────────────────────────────────────────────────────────
//  Edit this file to update the text on the site.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Rohan Raj',
  title: 'Cybersecurity Engineer',
  tagline:
    'I find weaknesses before attackers do and respond fast when they strike: penetration testing, malware analysis, incident response and OSINT tooling, plus hardened, audited web platforms.',
  location: 'Phagwara, Punjab, India',
  email: 'rohanraj1854@gmail.com',
  resume: '/resume.pdf',
  socials: {
    github: 'https://github.com/Rohan-1854',
    linkedin: 'https://www.linkedin.com/in/rohan-raj-4b8438291',
    leetcode: 'https://leetcode.com/u/f1LT2E5GiX/',
  },
  about: [
    "I'm a Computer Science undergraduate at Lovely Professional University who likes building things end to end, from the data model and API to the UI people actually touch.",
    'Lately I have been working on multi-agent LLM systems with LangGraph and RAG, and on security-first web apps: hash-chained audit trails, encryption at rest, rate limiting and audited fixes backed by automated tests.',
    "My security focus is penetration testing, malware analysis and incident response. Outside of projects I solve algorithm problems, play CTFs and collect certificates in networking, cloud and AI.",
  ],
  /** the results strip under the name: each one is backed by the page it links to */
  results: [
    { value: '13', label: 'security findings fixed in one audit', href: '/work/campus-lost-found' },
    { value: '129', label: 'automated tests in one project', href: '/work/campus-lost-found' },
    { value: '16+', label: 'security tools in one toolkit', href: '#projects' },
    { value: '2nd', label: 'runner-up in a college CTF', href: '#achievements' },
  ],
  stats: [
    { value: 300, suffix: '+', label: 'LeetCode problems' },
    { value: 8, suffix: '', label: 'Projects built' },
    { value: 26, suffix: '', label: 'Certificates' },
    { value: 31, suffix: '', label: 'Detection rules in SafeOwl' },
  ],
};

export type Experience = {
  role: string;
  org: string;
  type: string;
  period: string;
  points: string[];
  stack: string[];
  link?: string;
};

export const experience: Experience[] = [
  {
    role: 'Cybersecurity Job Simulation',
    org: 'Deloitte (via Forage)',
    type: 'Virtual job simulation',
    period: 'Oct 2025 – Nov 2025',
    points: [
      'Performed cyber threat analysis and vulnerability assessment on simulated enterprise systems to identify security risks.',
      'Investigated simulated security incidents and alerts using SOC-style methods to analyse threats.',
    ],
    stack: ['Threat Analysis', 'Vulnerability Assessment', 'Risk Assessment', 'Incident Response', 'SecOps'],
    link: '/certificates/deloitte-internship-certification.pdf',
  },
  {
    role: 'AI Trainer',
    org: 'Outlier',
    type: 'Freelance · occasional',
    period: 'Mar 2025 – Sep 2025',
    points: [
      'Evaluated and improved LLM responses with structured feedback to raise accuracy and reasoning quality.',
      'Annotated datasets and ranked prompt–response pairs used to train models.',
      'Ran guideline-based quality checks: error detection and response optimisation.',
    ],
    stack: ['LLMs', 'Prompt Engineering', 'RLHF', 'NLP', 'Data Annotation', 'Python'],
  },
  {
    role: 'Summer Training: Data Structures using C++',
    org: 'LPU Centre for Professional Enhancement',
    type: 'Training · Grade A',
    period: 'Jun 2025 – Jul 2025',
    points: ['Completed an intensive skill-development course on data structures and algorithms in C++ with grade A.'],
    stack: ['C++', 'DSA', 'Problem Solving'],
    link: '/certificates/summer-internship-certificate-cpp-dsa.pdf',
  },
];

export const education = [
  { school: 'Lovely Professional University', degree: 'B.Tech, Computer Science & Engineering', detail: 'CGPA 7.6', period: '2023 – Present', place: 'Phagwara, Punjab' },
  { school: 'Primus Public School', degree: 'Intermediate (Class XII)', detail: '81.2%', period: '2020 – 2022', place: 'Muzaffarpur, Bihar' },
  { school: 'Primus Public School', degree: 'Matriculation (Class X)', detail: '92.8% · AWES All-India Merit Scholarship', period: '2019 – 2020', place: 'Muzaffarpur, Bihar' },
];

export const achievements: { title: string; detail: string; date: string; link?: string }[] = [
  { title: '300+ problems on LeetCode', detail: '60+ Hard, 150+ Medium · 90-day streak', date: 'Dec 2026', link: 'https://leetcode.com/u/f1LT2E5GiX/' },
  { title: '50+ challenges on HackerRank', detail: 'Programming challenges', date: 'Feb 2026' },
  { title: '2nd Runner-Up, college CTF', detail: 'Capture the Flag competition', date: 'Nov 2024' },
  { title: 'Code-A-Haunt 24h Hackathon', detail: 'CodingBlocks LPU, participant', date: 'Mar 2024' },
  { title: 'AWES Merit Scholarship', detail: 'All-India merit, Class X', date: '2020' },
];

export const skills: { group: string; icon: string; items: string[] }[] = [
  { group: 'Languages', icon: 'code', items: ['Python', 'JavaScript', 'TypeScript', 'C++', 'Rust', 'Java', 'PHP', 'SQL'] },
  { group: 'Frontend', icon: 'layout', items: ['React', 'Next.js', 'Tailwind CSS', 'HTML/CSS', 'Vite', 'React Flow'] },
  { group: 'Backend', icon: 'server', items: ['Node.js', 'Express', 'FastAPI', 'Flask', 'Laravel', 'REST APIs', 'SSE', 'JWT'] },
  { group: 'AI / LLM', icon: 'brain', items: ['LangGraph.js', 'RAG', 'AI Agents', 'Groq / Llama', 'Claude API', 'Prompt Engineering'] },
  { group: 'Data', icon: 'database', items: ['MongoDB', 'MySQL', 'SQLite', 'Prisma', 'PostgreSQL'] },
  { group: 'Security', icon: 'shield', items: ['Burp Suite', 'Nmap', 'Wireshark', 'OSINT', 'AES / bcrypt', 'CSP / HSTS'] },
  { group: 'Tools', icon: 'wrench', items: ['Git', 'GitHub', 'Docker', 'Linux', 'Vercel', 'Netlify', 'Vitest', 'PHPUnit'] },
  { group: 'Soft skills', icon: 'users', items: ['Communication', 'Problem-solving', 'Teamwork', 'Leadership', 'Adaptability'] },
];
