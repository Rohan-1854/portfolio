// Serverless function (Vercel: /api/leetcode). Fetches live public LeetCode
// stats for the profile username. Browsers can't call LeetCode directly (CORS),
// so this proxies it and lets the CDN cache the result for an hour.
const USERNAME = 'f1LT2E5GiX';

const QUERY = `query($u: String!) {
  matchedUser(username: $u) {
    profile { ranking }
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    userCalendar { streak totalActiveDays }
  }
  allQuestionsCount { difficulty count }
}`;

type Count = { difficulty: string; count: number };

export async function GET(): Promise<Response> {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json', referer: 'https://leetcode.com', 'user-agent': 'Mozilla/5.0 (portfolio stats)' },
      body: JSON.stringify({ query: QUERY, variables: { u: USERNAME } }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const { data } = await res.json();
    const user = data?.matchedUser;
    if (!user) throw new Error('user not found');

    const solved = Object.fromEntries((user.submitStatsGlobal.acSubmissionNum as Count[]).map((c) => [c.difficulty, c.count]));
    const total = Object.fromEntries((data.allQuestionsCount as Count[]).map((c) => [c.difficulty, c.count]));

    return new Response(
      JSON.stringify({
        solved: { all: solved.All, easy: solved.Easy, medium: solved.Medium, hard: solved.Hard },
        total: { all: total.All, easy: total.Easy, medium: total.Medium, hard: total.Hard },
        ranking: user.profile.ranking,
        streak: user.userCalendar?.streak ?? 0,
        activeDays: user.userCalendar?.totalActiveDays ?? 0,
        fetchedAt: new Date().toISOString(),
      }),
      { headers: { 'content-type': 'application/json', 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
    );
  } catch {
    return new Response(JSON.stringify({ error: 'unavailable' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
}
