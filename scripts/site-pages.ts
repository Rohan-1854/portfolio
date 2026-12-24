// Vite plugin: search and link-preview tags. Fills <!--seo--> in index.html and,
// on build, writes a file for every page in src/data/pages.ts (so
// crawlers that don't run JavaScript still get the right title, description and
// image), plus sitemap.xml and robots.txt.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { caseStudies } from '../src/data/caseStudies';
import { pages } from '../src/data/pages';
import { profile } from '../src/data/profile';

const SITE = 'https://rohan-raj.vercel.app';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

type Page = { url: string; title: string; description: string; image: string; type: string; data: object };

function tags(p: Page) {
  const meta = (attr: string, name: string, value: string) => `<meta ${attr}="${name}" content="${esc(value)}" />`;
  return [
    `<link rel="canonical" href="${p.url}" />`,
    meta('property', 'og:type', p.type), meta('property', 'og:site_name', profile.name), meta('property', 'og:url', p.url),
    meta('property', 'og:title', p.title), meta('property', 'og:description', p.description),
    meta('property', 'og:image', p.image), meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', p.title),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...p.data }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

const person = {
  '@type': 'Person', name: profile.name, url: SITE, jobTitle: profile.roles[0],
  sameAs: Object.values(profile.socials),
};

export function sitePages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'site-pages',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    transformIndexHtml(html) {
      const title = html.match(/<title>(.*?)<\/title>/)![1];
      const description = html.match(/name="description" content="(.*?)"/)![1];
      return html.replace('<!--seo-->', () => `<!--seo-->${tags({ url: `${SITE}/`, title, description, image: `${SITE}/og/home.jpg`, type: 'website', data: person })}<!--/seo-->`);
    },
    closeBundle() {
      const file = path.join(outDir, 'index.html');
      if (!fs.existsSync(file)) return;
      const html = fs.readFileSync(file, 'utf8');
      for (const p of pages) {
        const url = SITE + p.path;
        const headline = caseStudies.find((c) => p.path === `/work/${c.slug}`)?.headline ?? p.title;
        const seo = tags({
          url, title: p.title, description: p.description, image: `${SITE}/og/${p.image ?? 'home'}.jpg`, type: p.article ? 'article' : 'website',
          data: { '@type': p.article ? 'TechArticle' : 'WebPage', headline, description: p.description, url, author: person },
        });
        const page = html
          .replace(/<title>.*?<\/title>/, () => `<title>${esc(p.title)}</title>`)
          .replace(/(name="description" content=").*?"/, (_, a) => `${a}${esc(p.description)}"`)
          .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => seo);
        const dir = path.join(outDir, p.path);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), page);
      }
      const urls = [`${SITE}/`, ...pages.map((p) => SITE + p.path)];
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /backup/\n\nSitemap: ${SITE}/sitemap.xml\n`);
    },
  };
}
