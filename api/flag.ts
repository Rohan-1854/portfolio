// Checks flags for the "Hack this site" challenge (/challenge) and keeps the
// optional leaderboard. Only hashes of the flags are stored here. The board
// needs the Upstash store; without it, progress stays in the visitor's browser.
import { hasStore, json, overLimit, readBody, redis, sameSite, sha256 } from '../server/guard.js';

const FLAGS: Record<string, string> = {
  terminal: 'e648a748fca769de1b9cd944bc5f42f8099bfd1264d531c96f94ef14f31c06dd',
  source: '4547113e03e80569618b0d97114cd7332520a6973e13b364ccc5285cdf48c22d',
  headers: 'd8e9111cf3c31213dd69d0e3ba3a012d723114269de103293a41ea182737fb0d',
  robots: '45db2d58e55c69ea5e9b05a886309ed6d7e0dc9742df6fb9289bee42ff4f55a6',
  idor: '82f9a878d331fde7c99d33e5fafbcd87eb3d60320000f8219aa9ce00587dad48',
};
const BOARD = 'challenge:board';
const BLOCKED = new Set(['ASS', 'CUM', 'FAG', 'FUC', 'FUK', 'KKK', 'KYS', 'NIG', 'SEX', 'TIT', 'WTF', 'XXX', 'BC1', 'MC1', '666', 'GAY', 'JEW', 'NAZ']);

const solved = (flag: unknown) => {
  if (typeof flag !== 'string' || flag.length > 100) return undefined;
  const hash = sha256(flag.trim());
  return Object.keys(FLAGS).find((id) => FLAGS[id] === hash);
};

async function board() {
  const [rows] = await redis([['ZRANGE', BOARD, 0, 19, 'WITHSCORES']]);
  const list = (rows as string[] | undefined) ?? [];
  return Array.from({ length: list.length / 2 }, (_, i) => ({ name: list[i * 2], at: Number(list[i * 2 + 1]) }));
}

export async function GET(request: Request): Promise<Response> {
  if (!hasStore()) return json(200, { board: null });
  if (await overLimit(request, [{ name: 'board:m', max: 30, seconds: 60 }])) return json(429, { error: 'Slow down a little.' });
  try {
    return json(200, { board: await board() });
  } catch {
    return json(200, { board: null });
  }
}

/** { flag } checks one flag. { flags, name } adds a finisher to the board. */
export async function POST(request: Request): Promise<Response> {
  if (!sameSite(request)) return json(403, { error: 'Requests from other sites are not allowed.' });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json(415, { error: 'Send JSON.' });
  if (await overLimit(request, [{ name: 'flag:m', max: 20, seconds: 60 }])) return json(429, { error: 'Too many tries. Wait a minute.' });

  let body: { flag?: unknown; flags?: unknown; name?: unknown };
  try {
    const raw = await readBody(request, 2000);
    if (raw === null) return json(413, { error: 'Too long.' });
    body = JSON.parse(raw);
    if (!body || typeof body !== 'object') throw new Error('bad shape');
  } catch {
    return json(400, { error: 'Bad request' });
  }

  if (!Array.isArray(body.flags)) return json(200, { solved: solved(body.flag) ?? null });

  const found = new Set(body.flags.slice(0, 10).map(solved).filter(Boolean));
  if (found.size !== Object.keys(FLAGS).length) return json(403, { error: 'Find every flag first.' });
  if (!hasStore()) return json(503, { error: 'The leaderboard is not switched on.' });
  const name = typeof body.name === 'string' ? body.name.toUpperCase() : '';
  if (!/^[A-Z0-9]{3}$/.test(name) || BLOCKED.has(name)) return json(400, { error: 'Pick three other letters or numbers.' });
  if (await overLimit(request, [{ name: 'join:d', max: 3, seconds: 86400 }])) return json(429, { error: 'You have already joined today.' });
  try {
    const [added] = await redis([['ZADD', BOARD, 'NX', Date.now(), name]]);
    if (!added) return json(409, { error: 'Those initials are taken.' });
    return json(200, { board: await board() });
  } catch {
    return json(502, { error: 'The leaderboard is unavailable right now.' });
  }
}
