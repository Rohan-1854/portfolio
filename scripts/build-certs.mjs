// Renders page 1 of every certificate PDF to a PNG thumbnail and copies the
// originals into public/certificates. Also dumps the extracted text so the
// metadata in src/data/certificates.ts can be checked.
// Usage: npm run certs -- "<path to certificates folder>"
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

const src = process.argv[2];
if (!src) throw new Error('Pass the certificates folder path');
const outDir = path.resolve('public/certificates');
fs.mkdirSync(outDir, { recursive: true });

const slug = (s) => s.toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const texts = {};

for (const file of fs.readdirSync(src)) {
  const full = path.join(src, file);
  const id = slug(file);
  if (/\.(jpe?g|png)$/i.test(file)) {
    fs.copyFileSync(full, path.join(outDir, `${id}${path.extname(file).toLowerCase()}`));
    texts[id] = '(image)';
    continue;
  }
  if (!/\.pdf$/i.test(file)) continue;
  fs.copyFileSync(full, path.join(outDir, `${id}.pdf`));
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(full)), disableFontFace: true, standardFontDataUrl: path.resolve('node_modules/pdfjs-dist/standard_fonts') + '/', cMapUrl: path.resolve('node_modules/pdfjs-dist/cmaps') + '/', cMapPacked: true }).promise;
  const page = await doc.getPage(1);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: 900 / base.width });
  const { canvas, context } = doc.canvasFactory.create(Math.round(viewport.width), Math.round(viewport.height));
  await page.render({ canvasContext: context, viewport }).promise;
  const img = await loadImage(canvas.toBuffer('image/png'));
  const out = createCanvas(img.width, img.height);
  out.getContext('2d').drawImage(img, 0, 0);
  fs.writeFileSync(path.join(outDir, `${id}.webp`), await out.encode('webp', 80));
  const tc = await page.getTextContent();
  texts[id] = tc.items.map((i) => i.str).join(' ').replace(/\s+/g, ' ').slice(0, 400);
  console.log('ok', id);
}
fs.writeFileSync('scripts/cert-text.json', JSON.stringify(texts, null, 2));
