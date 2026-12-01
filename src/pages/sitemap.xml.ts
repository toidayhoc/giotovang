import type { APIRoute } from 'astro';
import { SITE_URL } from '../../shared/config.js';
import { getContent } from '../lib/content';
import { activeSections } from '../lib/posts';

export const GET: APIRoute = async () => {
  const { posts } = await getContent();
  const urls = [{ loc: `${SITE_URL}/` }, { loc: `${SITE_URL}/gui-noi-tho/` }, { loc: `${SITE_URL}/tu-lieu/` }, { loc: `${SITE_URL}/dong-gop-anh/` }, { loc: `${SITE_URL}/bai-viet/` }, ...activeSections(posts).map((x) => ({ loc: `${SITE_URL}/${x.slug}/` })), ...posts.map((p) => ({ loc: `${SITE_URL}/${p.path}/`, lastmod: p._updatedAt }))];
  const body = urls
    .map((u: { loc: string; lastmod?: string }) => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
