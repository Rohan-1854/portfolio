# Rohan Raj — Portfolio

### 🔗 Live: **[rohan-raj.vercel.app](https://rohan-raj.vercel.app)**

[![Live site](https://img.shields.io/badge/Live-rohan--raj.vercel.app-d9c6a5?style=for-the-badge&logo=vercel&logoColor=161616&labelColor=f3ebdd)](https://rohan-raj.vercel.app)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-rohan--raj-2a2a2a?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/rohan-raj-4b8438291)
[![LeetCode](https://img.shields.io/badge/LeetCode-300%2B%20solved-2a2a2a?style=for-the-badge&logo=leetcode)](https://leetcode.com/u/f1LT2E5GiX/)

[![Portfolio preview](docs/preview.jpg)](https://rohan-raj.vercel.app)

Personal portfolio of **Rohan Raj**, cybersecurity engineer.
Glass UI in beige and dark grey, with animations throughout.

## Features

- **"Watch Aegis catch a scam"**: a message arrives, each check runs and a verdict appears. The results are recorded from the real Aegis engine (`src/data/scamDemo.ts`).
- **Projects told as a story** (problem, what I built, hard part, result), each main one with a short recording of the real app that only downloads when you press play.
- **"Ask Rohan" AI assistant**: a chatbot (Groq, GPT-OSS 120B) that answers questions about my work, grounded only in this site's data. It refuses off-topic requests, accepts only the visitor's own questions, blocks other sites and is rate limited on the server. If the AI is unavailable, it falls back to offline keyword answers.
- **Interactive hacker terminal**: press <kbd>~</kbd>, or use the tools button in the navigation bar. Try `help`, `nmap rohan.dev`, `cat .secrets`, `ask <question>`, `sudo hire-rohan`.
- **Live stats**: LeetCode (solved by difficulty, rank, streak) and GitHub (contribution calendar, languages, recent repos), fetched by serverless functions and cached for an hour.
- **26 certifications** with real thumbnails, category filters and a viewer that opens the original PDF and verify links.
- An experience timeline that draws itself as you scroll, and animated counters.
- Smooth scrolling (Lenis), a Ctrl+K command palette, a custom cursor, a scroll progress bar and a loading screen.
- Responsive, keyboard accessible, and respects `prefers-reduced-motion`.

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion · Lenis · Vercel Serverless Functions · Groq API

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

For the AI assistant, create `.env.local` with `GROQ_API_KEY=your_key` (free key at https://console.groq.com/keys).
Without it the chatbot runs in offline "quick answers" mode.

**Shared rate limit and challenge leaderboard (optional):** set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel. Without them each server instance counts separately.

**Security headers** are in `vercel.json`. If you load something from a new domain, add it to the Content-Security-Policy there. The dev server doesn't send these headers.

## Update the content

| What | File |
|---|---|
| Name, bio, stats, socials, experience, education, achievements, skills | `src/data/profile.ts` |
| Projects | `src/data/projects.ts` |
| Project recordings and screenshots | `public/shots/`, named in the `shots` field of `projects.ts` |
| Results under the name | `results` in `src/data/profile.ts` |
| Case studies (`/work/<slug>`) | `src/data/caseStudies.ts`, then `npm run og` for the link-preview images |
| Security write-ups (`/writeups/<slug>`) | `src/data/writeups.ts` |
| Certificates | `src/data/certificates.ts` |
| Resume | `public/resume.pdf` |

The chatbot's knowledge is built from these files automatically (`src/data/knowledge.ts`).

**Adding a certificate:** put the PDF in your certificates folder, run `npm run certs -- "C:/path/to/Certificates"` (copies PDFs to `public/certificates/` and makes `.webp` thumbnails), then add an entry in `src/data/certificates.ts`.

**Background video:** add `public/hero.mp4` (short, muted, under 5 MB) and it plays behind the hero. Otherwise only the animated particle network and the Earth are shown.

**Earth imagery:** `public/earth` holds resized NASA Blue Marble and city-lights images, taken from the MIT-licensed [three-globe](https://github.com/vasturiano/three-globe) package.

**Quality levels:** effects and resolution drop automatically on slow devices (`src/lib/quality.ts`). Add `?quality=0` to `?quality=3` to the address to test a level.

**GitHub calendar:** set `SHOW_CONTRIBUTION_CALENDAR = false` in `src/components/GitHubActivity.tsx` to hide it.

## Deployment

Hosted on Vercel and connected to this repo: every push to `main` deploys automatically.
Environment variable: `GROQ_API_KEY` (required for AI answers). `GITHUB_TOKEN` is optional and only used as a fallback for repo stats.

## Server functions (`api/`)

| Route | Purpose |
|---|---|
| `POST /api/chat` | Streams AI answers. The key stays on the server; only the visitor's last 6 questions are accepted; 10 requests per minute and 80 per day per visitor. |
| `POST /api/flag` | Checks flags for `/challenge`. With Upstash connected it also keeps the leaderboard. |
| `GET /api/notes` | Part of the challenge: **vulnerable on purpose**, fixed text only. |
| `GET /api/leetcode` | Public LeetCode stats (cached 1 h) |
| `GET /api/github` | Contribution calendar and repository stats (cached 1 h) |
