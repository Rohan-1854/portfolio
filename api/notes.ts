// Part of the "Hack this site" challenge (/challenge): this endpoint is
// vulnerable ON PURPOSE. It never checks who is asking for a note (IDOR).
// The notes are fixed text in this file; nothing real is reachable from here.
import { json, overLimit } from '../server/guard.js';

const NOTES: Record<string, { owner: string; private: boolean; text: string }> = {
  '1': { owner: 'admin', private: true, text: 'Remember to add an ownership check to this API. FLAG{wh0_4sk3d_f0r_th1s_n0t3}' },
  '2': { owner: 'guest', private: false, text: 'Welcome to the notes API.' },
  '3': { owner: 'guest', private: false, text: 'Notes are numbered in the order they were written.' },
  '4': { owner: 'guest', private: false, text: 'This one is yours. Other notes belong to other people.' },
};

export async function GET(request: Request): Promise<Response> {
  if (await overLimit(request, [{ name: 'notes:m', max: 60, seconds: 60 }])) return json(429, { error: 'Slow down a little.' });
  const id = new URL(request.url).searchParams.get('id') ?? '';
  const note = Object.hasOwn(NOTES, id) ? NOTES[id] : null;
  return note ? json(200, { id: Number(id), ...note }) : json(404, { error: 'No such note.' });
}
