// Shared request checks for the functions in api/.
import { createHash } from 'node:crypto';

export type Limit = { name: string; max: number; seconds: number; /** counts all visitors together */ site?: boolean };
type Rule = { key: string; max: number; seconds: number };

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** Browsers always send Origin on a POST; it has to be this site. */
export function sameSite(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads the body, giving up as soon as it passes the cap. */
export async function readBody(request: Request, max: number): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > max) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export const hasStore = () => !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

/** Runs commands on the optional Upstash Redis store. */
export async function redis(commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${process.env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(2000),
  });
  if (!res.ok) throw new Error(`store replied ${res.status}`);
  return ((await res.json()) as { result?: unknown }[]).map((r) => r.result);
}

const memory = new Map<string, { count: number; resetAt: number }>();
function overInMemory(rules: Rule[]) {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
  let over = false;
  for (const r of rules) {
    const hit = memory.get(r.key);
    const cur = hit && hit.resetAt > now ? hit : { count: 0, resetAt: now + r.seconds * 1000 };
    cur.count++;
    memory.set(r.key, cur);
    if (cur.count > r.max) over = true;
  }
  return over;
}

/** Counts this request against every limit and says whether any is used up. */
export async function overLimit(request: Request, limits: Limit[]): Promise<boolean> {
  // x-real-ip is set by Vercel's proxy, which overwrites anything the visitor sends
  const ip = (request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  // hashed so raw addresses are never stored
  const who = sha256(`ask-rohan:${ip}`).slice(0, 24);
  const now = Math.floor(Date.now() / 1000);
  const rules = limits.map((l) => ({ key: `${l.name}:${l.site ? 'all' : who}:${Math.floor(now / l.seconds)}`, max: l.max, seconds: l.seconds }));
  // always counted here too, so a store outage never means "no limit"
  const local = overInMemory(rules);
  if (local || !hasStore()) return local;
  try {
    const out = await redis(rules.flatMap((r) => [['INCR', r.key], ['EXPIRE', r.key, r.seconds]]));
    return rules.some((r, i) => Number(out[i * 2] ?? 0) > r.max);
  } catch (e) {
    console.error('Shared rate limit unavailable:', (e as Error).message);
    return local;
  }
}
