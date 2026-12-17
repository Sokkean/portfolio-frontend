/**
 * /sitemap.xml for search engines: the public pages plus every published project and post,
 * read from the backend's public lists. Built on each request, cached by browsers and crawlers
 * for an hour. If the backend can't be reached the static pages are still listed.
 */
type Entry = { slug: string; publishedAt: string | null };

const STATIC_PAGES = ['/', '/projects', '/blog', '/contact'];
const PAGE_SIZE = 100;
const MAX_PAGES = 10;

/** All published items of a list, or null when the list (feature) is unavailable. */
async function listAll(apiBase: string, path: string, headers: Record<string, string>): Promise<Entry[] | null> {
  const all: Entry[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetch(`${apiBase}${path}?limit=${PAGE_SIZE}&page=${page}`, { headers: { accept: 'application/json', ...headers } });
    if (res.status === 404 && page === 1) return null;
    if (!res.ok) return all;
    const body = (await res.json()) as { data?: Entry[] };
    const items = Array.isArray(body.data) ? body.data : [];
    all.push(...items);
    if (items.length < PAGE_SIZE) break;
  }
  return all;
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);
}

function urlEntry(loc: string, lastmod?: string | null): string {
  const date = lastmod ? new Date(lastmod) : null;
  const mod = date && !Number.isNaN(date.getTime()) ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>` : '';
  return `<url><loc>${escapeXml(loc)}</loc>${mod}</url>`;
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const site = (config.public.siteUrl || getRequestURL(event).origin).replace(/\/$/, '');
  const apiBase = config.apiBase.replace(/\/$/, '');
  const headers = backendHeaders(event);

  const [projects, posts] = await Promise.all([
    listAll(apiBase, '/public/projects', headers).catch((): Entry[] => []),
    listAll(apiBase, '/public/posts', headers).catch((): Entry[] => []),
  ]);

  // A switched-off feature (404) drops its index page too; a backend outage only drops the items.
  const pages = STATIC_PAGES.filter((path) => (path !== '/projects' || projects) && (path !== '/blog' || posts));
  const urls = [
    ...pages.map((path) => urlEntry(`${site}${path}`)),
    ...(projects ?? []).map((p) => urlEntry(`${site}/projects/${encodeURIComponent(p.slug)}`, p.publishedAt)),
    ...(posts ?? []).map((p) => urlEntry(`${site}/blog/${encodeURIComponent(p.slug)}`, p.publishedAt)),
  ];

  setResponseHeaders(event, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
});
