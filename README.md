# Rohan Raj — Portfolio

React + Vite + TypeScript + Tailwind + Framer Motion. Beige / dark-grey glass design.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Update your content

| What | File |
|---|---|
| Name, bio, stats, socials, experience, education, achievements, skills | `src/data/profile.ts` |
| Projects | `src/data/projects.ts` |
| Certificates | `src/data/certificates.ts` |
| Resume | replace `public/resume.pdf` |

### Adding a certificate
1. Put the PDF in your certificates folder.
2. Run `npm run certs -- "C:/path/to/Certificates"`. This copies the PDFs into `public/certificates/` and makes `.webp` thumbnails.
3. Add an entry in `src/data/certificates.ts` (`id` = file name in lowercase with dashes).

## Background video
Put an MP4 at `public/hero.mp4` and it plays behind the hero automatically (muted, looped, 40% opacity).
Keep it short (10–20 s) and small (under 5 MB, 1080p, no audio). Without it, the animated particle network is shown.

## AI chatbot ("Ask Rohan")
The bot answers from your data files (`src/data/knowledge.ts` builds its knowledge base automatically).
1. Get a free key at https://console.groq.com/keys
2. Locally: create `.env.local` with `GROQ_API_KEY=your_key`, then restart `npm run dev`.
3. On Vercel: Project → Settings → Environment Variables → add `GROQ_API_KEY`.

Without a key the bot still works in "quick answers" mode (keyword-based, offline).
The key stays on the server (`api/chat.ts`) and is never sent to the browser. Requests are rate-limited.

## Live stats
- `api/leetcode.ts`: LeetCode stats for `f1LT2E5GiX` (no key needed).
- `api/github.ts`: contribution calendar, repos, languages and stars for `Rohan-1854` (no key needed; an optional `GITHUB_TOKEN` env var is used only as a fallback).
- Both are cached by Vercel for 1 hour. To hide the contribution calendar, set `SHOW_CONTRIBUTION_CALENDAR = false` in `src/components/GitHubActivity.tsx`.

## Terminal
Press `~` (or the "terminal" button) to open it. Commands live in `src/components/Terminal.tsx`; type `help` to list them.

## Deploy (free)
Push to GitHub, then import the repo on vercel.com or netlify.com. Build command `npm run build`, output folder `dist`.

## Shortcuts
- `Ctrl + K` opens the command palette.
- On certificates, use `←` / `→` to browse.
