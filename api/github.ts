// Serverless function (Vercel: /api/github). Live GitHub activity for the site:
// the contribution calendar (read from the public profile page, no token or
// rate limit) and repository stats (public repositories page; the GitHub API,
// with an optional GITHUB_TOKEN, is the fallback).
// The CDN caches the response for an hour.
const USER = 'Rohan-1854';
const UA = { 'user-agent': 'Mozilla/5.0 (portfolio stats)' };

type Day = { date: string; count: number; level: number };
type Repo = { name: string; language: string | null; stars: number; forks: number; pushedAt: string | null; url: string };

async function contributions(): Promise<Day[]> {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: UA })).text();
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)/g)) {
    const n = m[2].match(/^(\d+) contribution/);
    counts.set(m[1], n ? Number(n[1]) : 0);
  }
  const days: Day[] = [];
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"[^>]*data-level="(\d)"/g)) {
    days.push({ date: m[1], count: counts.get(m[2]) ?? 0, level: Number(m[3]) });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

async function reposFromApi(): Promise<Repo[]> {
  const headers: Record<string, string> = { ...UA, accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, { headers });
  if (!res.ok) throw new Error(String(res.status));
  const data = (await res.json()) as Array<Record<string, unknown>>;
  return data
    .filter((r) => !r.fork)
    .map((r) => ({
      name: r.name as string,
      language: (r.language as string) ?? null,
      stars: r.stargazers_count as number,
      forks: r.forks_count as number,
      pushedAt: r.pushed_at as string,
      url: r.html_url as string,
    }));
}

// The number shown inside the <a href=".../stargazers"> link, whatever markup surrounds it.
function countAfter(block: string, marker: string): number {
  const i = block.indexOf(marker);
  if (i < 0) return 0;
  const end = block.indexOf('</a>', i);
  const text = block.slice(i, end < 0 ? i + 2000 : end).replace(/<[^>]*>/g, ' ');
  const n = text.match(/(\d[\d,]*)\s*$/)?.[1] ?? text.match(/>\s*(\d[\d,]*)/)?.[1];
  return n ? Number(n.replace(/,/g, '')) : 0;
}

async function reposFromPage(): Promise<Repo[]> {
  const html = await (await fetch(`https://github.com/${USER}?tab=repositories`, { headers: UA })).text();
  const blocks = html.split('itemprop="owns"').slice(1);
  return blocks.map((b) => {
    const name = b.match(/href="\/[^/]+\/([^"]+)"[^>]*itemprop="name codeRepository"/)?.[1] ?? '';
    const language = b.match(/itemprop="programmingLanguage">([^<]+)/)?.[1]?.trim() ?? null;
    const stars = countAfter(b, '/stargazers"');
    const forks = countAfter(b, '/forks"');
    const pushedAt = b.match(/<relative-time[^>]*datetime="([^"]+)"/)?.[1] ?? null;
    return { name, language, stars, forks, pushedAt, url: `https://github.com/${USER}/${name}` };
  }).filter((r) => r.name);
}

export async function GET(): Promise<Response> {
  try {
    const [days, repos] = await Promise.all([
      contributions().catch(() => [] as Day[]),
      reposFromPage().then((r) => (r.length ? r : Promise.reject())).catch(() => reposFromApi()).catch(() => [] as Repo[]),
    ]);
    if (!days.length && !repos.length) throw new Error('empty');

    const languages: Record<string, number> = {};
    for (const r of repos) if (r.language) languages[r.language] = (languages[r.language] ?? 0) + 1;

    // current and longest streaks of days with at least one contribution
    let longest = 0, run = 0;
    for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
    let current = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) current++;
      else if (i === days.length - 1) continue; // today may not have activity yet
      else break;
    }

    return new Response(
      JSON.stringify({
        user: USER,
        days,
        totalContributions: days.reduce((s, d) => s + d.count, 0),
        activeDays: days.filter((d) => d.count > 0).length,
        streak: { current, longest },
        repos: repos.sort((a, b) => (b.pushedAt ?? '').localeCompare(a.pushedAt ?? '')),
        totalStars: repos.reduce((s, r) => s + r.stars, 0),
        languages,
        fetchedAt: new Date().toISOString(),
      }),
      { headers: { 'content-type': 'application/json', 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
    );
  } catch {
    return new Response(JSON.stringify({ error: 'unavailable' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
}
