// Long-form project pages, served at /work/<slug>. Every claim here comes from
// the project's own README, security docs, tests or commits: keep it that way.
export type CaseStudy = {
  slug: string;
  /** must match a title in projects.ts */
  project: string;
  name: string;
  headline: string;
  summary: string;
  status: string;
  made: string;
  facts: { value: string; label: string }[];
  problem: string[];
  flow: { step: string; note: string }[];
  risksTitle: string;
  risks: { risk: string; control: string }[];
  decisions: { title: string; why: string; cost: string }[];
  broke: { title: string; text: string }[];
  results: string[];
  limits: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'aegis',
    project: 'Aegis',
    name: 'Aegis',
    headline: "A family security app built so its server can't read your vault",
    summary:
      'Aegis brings scam checking, an encrypted vault, website scanning and alerts into one app for families and small businesses. It is designed so that a leaked database gives an attacker only encrypted data.',
    status: 'In development. The code is public; there is no public release yet.',
    made: 'Built by Rohan and a teammate working with two AI agents, Claude and ChatGPT, that plan, write and review changes. Their full working log is public in the repository.',
    facts: [
      { value: '0', label: 'passwords: sign-in is passkeys only' },
      { value: '8.0 s', label: 'worst-case regex found by the test harness, now linear' },
      { value: '9', label: 'release gates tracked in the open' },
    ],
    problem: [
      'Families deal with scam messages, reused passwords and scattered ID documents, but the tools that help are separate products aimed at technical people.',
      'Putting everything in one app creates a new problem: that app becomes the most valuable thing to attack. So the main design question was how little the server could be trusted with.',
    ],
    flow: [
      { step: 'Unlock', note: 'Passkey, recovery key or optional passphrase' },
      { step: 'User key', note: 'Random 256-bit key, wrapped by each unlock method' },
      { step: 'Vault key', note: "One per vault, shared through each member's public key" },
      { step: 'Item key', note: 'One per item or file, encrypted with AES-256-GCM' },
      { step: 'Server', note: 'Stores ciphertext it has no key for' },
    ],
    risksTitle: 'Threat model highlights',
    risks: [
      { risk: 'A scanned link points into the internal network (SSRF)', control: 'A separate scanner accepts public IPs only, pins the connection to the checked address and re-checks every redirect. It has no database access.' },
      { risk: "The server swaps in its own key when a family member joins", control: "The invite secret stays after the # in the link, which browsers never send. The owner's browser verifies the new key before sharing." },
      { risk: 'Files are reordered, cut short or swapped', control: 'Files are encrypted in chunks, and each chunk is bound to its vault, file, position and whether it is the last one.' },
      { risk: 'A stolen database exposes sessions', control: 'Only a SHA-256 hash of each session token is stored, and sessions can be revoked.' },
      { risk: 'Someone edits the audit history', control: 'Each audit row includes the hash of the one before it, so a change breaks the chain.' },
    ],
    decisions: [
      { title: 'Passkeys only', why: 'There is no password to phish, reuse or leak.', cost: 'Losing every passkey needs a recovery code, and that code cannot decrypt the vault.' },
      { title: 'All outbound requests leave through isolated services', why: 'The parts that touch the internet hold no user data, and the parts that hold data have no internet access.', cost: 'More services to run, plus internal certificates between them.' },
      { title: 'Several unlock methods, one user key', why: 'Adding a phone re-wraps one small key and leaves everything else alone.', cost: 'If every method is lost, nobody can recover the contents.' },
    ],
    broke: [
      { title: 'A scam-checking pattern could hang the server', text: 'A test harness that feeds oversized input to every rule found an HTML pattern that took 8 seconds. It was rewritten to run in linear time, and the harness now runs as a regression test.' },
      { title: 'Signing out left the vault open in other tabs', text: 'A second tab could stay unlocked for up to 15 minutes. Signing out now locks the other tabs too, and cancels any unlock still in progress.' },
      { title: 'The docs claimed too much', text: 'They overstated the protection against a hacked server that sends malicious code. The claim was corrected and left as an open release gate.' },
    ],
    results: [
      'Scam Check, Vault, Site Scan, Alerts and Code Guard are built and merged.',
      'Every pull request runs the tests along with secret, code, container and dependency scanning.',
      'The threat model covers each component using STRIDE and is revisited at each phase.',
    ],
    limits: [
      'Passkeys and account recovery have not been verified on a range of real devices.',
      'A dishonest server could substitute a wrapped vault key. A fix is designed and waiting for independent cryptographic review.',
      'Like any web app with end-to-end encryption, it cannot fully protect against a server that sends malicious code.',
    ],
  },
  {
    slug: 'campus-lost-found',
    project: 'Campus Lost & Found',
    name: 'Campus Lost & Found',
    headline: 'Returning lost property without telling thieves what to say',
    summary:
      'A lost-and-found platform modelled on a real campus. Owners prove an item is theirs by answering questions about details that were never shown in public, and every step is recorded.',
    status: 'Working app with demo data. The code is private and available on request.',
    made: 'Built by Rohan with help from AI coding tools.',
    facts: [
      { value: '129', label: 'automated tests, run against a real MongoDB' },
      { value: '13', label: 'security audit findings fixed' },
      { value: '73', label: 'real campus locations mapped' },
    ],
    problem: [
      'A public list of found items helps the owner, but it also helps anyone who wants a free laptop. The more detail you publish, the easier a false claim becomes.',
      'The system had to be open enough for owners to recognise an item, private enough that a stranger could not describe it, and traceable if something went missing.',
    ],
    flow: [
      { step: 'Report', note: 'Finder adds photos and hidden details' },
      { step: 'Receive', note: 'A security officer logs and stores the item' },
      { step: 'Match', note: 'Words, colour, place, time and image are compared' },
      { step: 'Verify', note: 'ID check, plus questions on the hidden details' },
      { step: 'Hand over', note: 'One-time code, live photo and a custody record' },
    ],
    risksTitle: 'Threat model highlights',
    risks: [
      { risk: 'Guessing a 6-digit sign-in code', control: 'Attempts are counted in one atomic step before checking, so simultaneous tries cannot slip past the limit.' },
      { risk: "Opening someone else's record by changing an ID", control: "Officers see full details only for their own office's items, and lost-report photos are limited to the owner and security staff." },
      { risk: 'An insider approves their own claim', control: 'An officer cannot log in an item they reported, or verify or hand over one they claimed.' },
      { risk: 'Another website submits actions for you (CSRF)', control: 'SameSite cookies, plus an API check that refuses changes coming from other sites.' },
      { risk: 'Records are altered in the database', control: 'Custody, disposal and audit records are chained with SHA-256, and an admin check shows any break.' },
    ],
    decisions: [
      { title: 'Build the public board from an allow-list', why: 'A new private field stays private by default, even if someone forgets about it.', cost: 'Each new public field has to be added on purpose.' },
      { title: 'Hide photos of wallets and ID cards', why: 'The photo would give away the details used to check the owner.', cost: 'Owners have less to recognise the item by.' },
      { title: 'Run image matching on our own server', why: 'Photos are not sent to an outside AI service, and it costs nothing per search.', cost: 'A model of about 150 MB to download, with a simpler fallback when it is missing.' },
    ],
    broke: [
      { title: 'The limit on guesses could be raced', text: 'Many code attempts sent at the same moment could get past the counter. Counting before checking, in a single database step, closed the gap.' },
      { title: 'People describe things in Hinglish', text: 'Batua, chabi and kala are everyday words for wallet, key and black. The matcher now treats them as equal to their English versions.' },
    ],
    results: [
      'On 20 seeded lost-and-found pairs, matching found every correct item, with 2.6% false suggestions.',
      'Screens update live from report to handover without refreshing.',
      'Students can use it in English or Hindi, and install it on their phone.',
    ],
    limits: [
      'The matching results come from test data, not from real campus use.',
      'The Hindi wording still needs review by a native speaker.',
      'Officer and admin screens are only partly translated.',
    ],
  },
  {
    slug: 'ledger',
    project: 'Ledger: AI Investment Research Agent',
    name: 'Ledger',
    headline: 'An AI research team that has to show its evidence',
    summary:
      'Give Ledger a company name and seven agents research it, argue both sides and reach a verdict with citations. Financial figures are calculated in code, so the language model never writes them.',
    status: 'Live demo and public code. It is a demonstration, not financial advice.',
    made: 'Built by Rohan in close collaboration with Claude, as the README states.',
    facts: [
      { value: '7', label: 'agents in one LangGraph pipeline' },
      { value: '3', label: 'sources: web news, financial data and SEC filings' },
      { value: '2', label: 'research retries at most when data is thin' },
    ],
    problem: [
      'Ask a chatbot whether a company is a good investment and you get a confident answer with numbers you cannot trace.',
      'The goal was a system where each claim points to a fact, each fact points to a source, and the confidence score means something specific.',
    ],
    flow: [
      { step: 'Collect', note: 'News, fundamentals and SEC filings' },
      { step: 'Fact sheet', note: 'Numbered facts that later claims must cite' },
      { step: 'Bull and bear', note: 'Two analysts argue without seeing each other' },
      { step: 'Risk officer', note: 'Checks citations; can send research back' },
      { step: 'Verdict', note: 'Sector context, then a final decision' },
    ],
    risksTitle: 'What could go wrong, and what stops it',
    risks: [
      { risk: 'The model invents a number', control: 'Ratios and growth rates are calculated in code from the financial data API and never pass through the model.' },
      { risk: 'The model cites a fact that does not exist', control: 'The Risk Officer flags any citation that is not on the fact sheet.' },
      { risk: 'The model grades its own work', control: 'Citation coverage is counted by ordinary code, not by another AI call.' },
      { risk: 'Confidence is just a feeling', control: 'The score is calculated from how complete the data is, minus a penalty for each risk flag.' },
      { risk: 'A visitor drains the API quota', control: 'Research, challenges and search are rate limited per network address.' },
    ],
    decisions: [
      { title: 'Keep the two analysts apart', why: 'Neither can soften its case to suit the other.', cost: "They do not directly answer each other's points." },
      { title: 'Stream each step as it finishes', why: 'People can watch the pipeline work instead of staring at a spinner.', cost: 'More state to keep in step between server and browser.' },
      { title: 'Let people challenge the verdict', why: 'The final agent must reconsider the objection against the same fact sheet.', cost: 'The revised verdict arrives all at once instead of streaming.' },
    ],
    broke: [
      { title: 'A retired model broke every run', text: 'The AI provider withdrew the model Ledger relied on. It now falls back to another model automatically.' },
      { title: 'Saved verdicts would not survive hosting', text: 'SQLite files do not persist on serverless hosts, so production uses a hosted database. If that is unreachable, research still works.' },
    ],
    results: [
      'Anyone can run it from the live demo without knowing a ticker symbol.',
      'Verdicts can be shared by link, exported to PDF and reviewed later in a track record.',
      'Unit, integration and browser tests are included in the repository.',
    ],
    limits: [
      'The rate limiter lives in memory, so limits are not shared between server instances.',
      'The verdicts have not been measured against real market outcomes.',
      'Citations show where a claim came from. They do not prove the conclusion is right.',
    ],
  },
];

export const caseStudyFor = (projectTitle: string) => caseStudies.find((c) => c.project === projectTitle);
