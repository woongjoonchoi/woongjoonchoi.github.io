import { site } from '../site.config';
import { localize } from '../i18n';
import { getPosts, isoDate, postUrl } from '../lib/writing';

// Kept at /sitemap.xml, the path already registered with search engines.
export async function GET() {
  const posts = await getPosts();
  const series = Object.keys(site.series).filter((s) => posts.some((p) => p.data.series === s));
  // Pages that exist in both languages; the Korean copy lives under /ko/.
  const bilingual = [
    '/',
    '/research/',
    '/about/',
    '/writing/',
    ...['learning-notes', 'research-maps', 'paper-notes', 'ideas-essays'].map((a) => `/writing/${a}/`),
  ];
  const urls = [
    ...bilingual.flatMap((loc) => [{ loc }, { loc: localize('ko', loc) }]),
    ...series.map((s) => ({ loc: `/series/${s}/` })),
    ...posts.map((p) => ({ loc: postUrl(p), lastmod: isoDate(p.data.updatedAt ?? p.data.publishedAt) })),
  ];
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${new URL(u.loc, site.url).href}</loc>${'lastmod' in u && u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
    )
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
