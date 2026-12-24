import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { sitePages } from './scripts/site-pages';

// Runs the functions in api/ during `npm run dev`, so they work locally the
// same way they do on Vercel (/api/chat -> api/chat.ts, exported GET/POST).
// Put secrets such as GROQ_API_KEY in a .env.local file.
const ROUTES = ['chat', 'leetcode', 'github', 'flag', 'notes'];

function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const name = (req.url ?? '').split('?')[0].replace(/^\/+|\/+$/g, '');
        if (!ROUTES.includes(name)) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${name}.ts`);
          const handler = mod[req.method ?? 'GET'];
          if (!handler) {
            res.statusCode = 405;
            return res.end();
          }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const request = new Request(new URL(req.originalUrl ?? '/', 'http://localhost'), {
            method: req.method,
            headers: Object.entries(req.headers).filter((h): h is [string, string] => typeof h[1] === 'string'),
            body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
          });
          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          if (response.body) {
            const reader = response.body.getReader();
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(value);
            }
          }
          res.end();
        } catch (e) {
          console.error(e);
          res.statusCode = 500;
          res.end('{"error":"dev api failed"}');
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GROQ_API_KEY) process.env.GROQ_API_KEY = env.GROQ_API_KEY;
  return { plugins: [react(), devApi(), sitePages()] };
});
