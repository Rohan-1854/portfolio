import { localAnswer } from './localAnswer';

export type ChatMsg = { role: 'user' | 'assistant'; content: string };

/** Asks the AI endpoint and streams the answer through onToken.
 *  Falls back to offline answers if the endpoint isn't configured or fails. */
export async function askRohan(history: ChatMsg[], onToken: (t: string) => void, signal?: AbortSignal): Promise<'ai' | 'offline'> {
  const question = history[history.length - 1].content;
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // only the visitor's questions: the server doesn't accept earlier answers from a browser
      body: JSON.stringify({ questions: history.filter((m) => m.role === 'user').slice(-6).map((m) => m.content) }),
      signal,
    });
    if (res.status === 429 || res.status === 413) {
      const { error } = await res.json();
      onToken(error);
      return 'ai';
    }
    if (!res.ok || !res.body) throw new Error(String(res.status));
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      onToken(dec.decode(value, { stream: true }));
    }
    return 'ai';
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    // simulate typing for the offline answer
    const text = localAnswer(question);
    for (const word of text.split(/(?<=\s)/)) {
      onToken(word);
      await new Promise((r) => setTimeout(r, 12));
    }
    return 'offline';
  }
}
