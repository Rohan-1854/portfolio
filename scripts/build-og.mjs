// Draws the 1200x630 link-preview images in public/og (npm run og).
// Run it again after changing a case study's name or headline.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { caseStudies } = await vite.ssrLoadModule('/src/data/caseStudies.ts');
const { profile } = await vite.ssrLoadModule('/src/data/profile.ts');
await vite.close();

const W = 1200, H = 630, R = 270, CX = 985, CY = 330;
const pixels = async (f) => {
  const img = await loadImage(fs.readFileSync(`public/earth/${f}`));
  const c = createCanvas(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  return { w: img.width, h: img.height, d: x.getImageData(0, 0, img.width, img.height).data };
};
const [day, night, clouds] = await Promise.all(['day-2k.webp', 'night-2k.webp', 'clouds-2k.webp'].map(pixels));
const at = (t, u, v, ch) => t.d[((Math.min(t.h - 1, v * t.h | 0)) * t.w + (((u % 1 + 1) % 1) * t.w | 0)) * 4 + ch] / 255;
const step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// software version of the shader in src/lib/earth.ts, with 2x2 supersampling
function earth(ctx) {
  const glow = ctx.createRadialGradient(CX, CY, R * 0.97, CX, CY, R * 1.16);
  glow.addColorStop(0, 'rgba(120,175,255,0.55)'); glow.addColorStop(1, 'rgba(120,175,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const size = R * 2 + 4, layer = createCanvas(size, size), lx = layer.getContext('2d'), out = lx.createImageData(size, size);
  const lon = 75 * Math.PI / 180, lat = 18 * Math.PI / 180, L = [-0.6, 0.48, 0.64];
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let rgb = [0, 0, 0], a = 0;
    for (const [ox, oy] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
      const x = (i + ox - size / 2) / R, y = -(j + oy - size / 2) / R, r2 = x * x + y * y;
      if (r2 > 1) continue;
      const z = Math.sqrt(1 - r2), y1 = y * Math.cos(lat) + z * Math.sin(lat), z1 = z * Math.cos(lat) - y * Math.sin(lat);
      const u = (Math.atan2(x, z1) + lon) / (2 * Math.PI) + 0.5, v = 0.5 - Math.asin(y1) / Math.PI;
      const sun = x * L[0] + y * L[1] + z * L[2], lit = Math.max(sun, 0), d = step(-0.08, 0.22, sun);
      const cl = step(0.06, 0.8, at(clouds, u, v, 0)) * 0.9, city = step(0.16, 0.85, at(night, u, v, 0)), f = (1 - z) ** 3.2 * d;
      [[1, 0.42], [0.72, 0.66], [0.4, 1]].forEach(([lamp, air], c) => {
        const land = at(day, u, v, c) ** 2.2 * 2.6 * lit;
        const s = land * (1 - cl) + lit * 1.05 * cl + city * lamp * 1.6 * (1 - d) + air * f * 0.85 + 0.006;
        rgb[c] += Math.min(1, (s * (2.51 * s + 0.03)) / (s * (2.43 * s + 0.59) + 0.14)) ** (1 / 2.2);
      });
      a++;
    }
    if (!a) continue;
    const k = (j * size + i) * 4;
    for (let c = 0; c < 3; c++) out.data[k + c] = (rgb[c] / a) * 255;
    out.data[k + 3] = (a / 4) * 255;
  }
  lx.putImageData(out, 0, 0);
  ctx.drawImage(layer, CX - size / 2, CY - size / 2);
}

const base = createCanvas(W, H), bx = base.getContext('2d');
bx.fillStyle = '#f5efe4'; bx.fillRect(0, 0, W, H);
const wash = bx.createRadialGradient(250, 260, 0, 250, 260, 700);
wash.addColorStop(0, 'rgba(200,170,126,0.28)'); wash.addColorStop(1, 'rgba(200,170,126,0)');
bx.fillStyle = wash; bx.fillRect(0, 0, W, H);
earth(bx);

// Text is set by headless Chrome (temporary profile), so it uses the site's own font.
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
fs.writeFileSync(path.join(tmp, 'base.png'), await base.encode('png'));
fs.mkdirSync('public/og', { recursive: true });
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cards = [
  { id: 'home', small: 'Portfolio', big: profile.name, foot: 'Security, AI agents and full-stack', size: 116 },
  ...caseStudies.map((c) => ({ id: c.slug, small: `${c.name} case study`, big: c.headline, foot: profile.name, size: 60 })),
];
for (const c of cards) {
  const html = path.join(tmp, `${c.id}.html`), png = path.join(tmp, `${c.id}.png`);
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@500&display=block">
<style>body{margin:0;width:1200px;height:630px;background:url(base.png);display:flex;flex-direction:column;justify-content:center;font:500 28px Inter,sans-serif;color:#3c352c}
div{width:600px;margin-left:72px}h1{font:600 ${c.size}px/1.08 Fraunces,Georgia,serif;letter-spacing:-.02em;color:#1a1815;margin:18px 0 26px;text-wrap:balance}</style>
<div><span style="color:#7a5a34">${esc(c.small)}</span><h1>${esc(c.big)}</h1>${esc(c.foot)}</div>`);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--no-first-run', `--user-data-dir=${path.join(tmp, 'profile')}`, '--window-size=1200,630', '--virtual-time-budget=8000', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60_000 });
  const cv = createCanvas(W, H);
  cv.getContext('2d').drawImage(await loadImage(fs.readFileSync(png)), 0, 0);
  fs.writeFileSync(`public/og/${c.id}.jpg`, await cv.encode('jpeg', 86));
  console.log(`public/og/${c.id}.jpg`);
}
try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome may still hold its temp profile */ }
