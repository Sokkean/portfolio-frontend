import { $fetch } from 'ofetch';
import { resolveSiteOrigin } from '../utils/site-url';

interface ApiEnvelope<T> {
  data: T;
}

interface PaginatedEnvelope<T> extends ApiEnvelope<T[]> {
  meta?: { page: number; totalPages: number };
}

interface SitemapEntry {
  slug: string;
  publishedAt?: string | null;
}

interface SitemapUrl {
  loc: string;
  lastmod?: string;
}

const PAGE_LIMIT = 100;
const MAX_PAGES = 50;

const XML_ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => XML_ENTITIES[ch] ?? ch);
}

function formatLastmod(value?: string | null): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

async function fetchAllEntries(apiBase: string, path: string): Promise<SitemapEntry[]> {
  const items: SitemapEntry[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await $fetch<PaginatedEnvelope<SitemapEntry>>(path, {
      baseURL: apiBase,
      query: { locale: 'en', page, limit: PAGE_LIMIT },
    });
    items.push(...(res.data ?? []));
    const totalPages = res.meta?.totalPages ?? 1;
    if (page >= totalPages) break;
  }
  return items;
}

/**
 * Dynamic XML sitemap (docs/features/portal/seo-sharing.md):
 * includes only active features and published items, cached 1h via routeRules in production.
 */
export default defineEventHandler(async (event) => {
  const apiBase = useRuntimeConfig(event).apiBase;
  const origin = resolveSiteOrigin(event);

  let active: Set<string>;
  try {
    const featuresRes = await $fetch<ApiEnvelope<string[]>>('/public/features', { baseURL: apiBase });
    active = new Set(featuresRes.data ?? []);
  } catch {
    setResponseHeader(event, 'cache-control', 'no-store');
    throw createError({ statusCode: 503, statusMessage: 'Unable to generate sitemap' });
  }

  const urls: SitemapUrl[] = [
    { loc: `${origin}/` },
    { loc: `${origin}/contact` },
  ];

  const collections: { feature: string; apiPath: string; routePrefix: string }[] = [
    { feature: 'projects', apiPath: '/public/projects', routePrefix: '/projects' },
    { feature: 'blog', apiPath: '/public/posts', routePrefix: '/blog' },
  ];

  for (const col of collections) {
    if (!active.has(col.feature)) continue;
    try {
      const entries = await fetchAllEntries(apiBase, col.apiPath);
      urls.push({ loc: `${origin}${col.routePrefix}` });
      for (const entry of entries) {
        urls.push({
          loc: `${origin}${col.routePrefix}/${encodeURIComponent(entry.slug)}`,
          lastmod: formatLastmod(entry.publishedAt),
        });
      }
    } catch (error) {
      const status = (error as { statusCode?: number; status?: number }).statusCode ?? (error as { status?: number }).status;
      if (status === 404) continue;
      setResponseHeader(event, 'cache-control', 'no-store');
      throw createError({ statusCode: 503, statusMessage: 'Unable to generate sitemap' });
    }
  }

  const body = urls
    .map((u) => {
      const lastmodTag = u.lastmod ? `<lastmod>${escapeXml(u.lastmod)}</lastmod>` : '';
      return `  <url><loc>${escapeXml(u.loc)}</loc>${lastmodTag}</url>`;
    })
    .join('\n');

  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
});
