import { resolveSiteOrigin } from '../utils/site-url';

/** Crawler directives (docs/features/portal/seo-sharing.md): allow portal, block /admin and /api. */
export default defineEventHandler((event) => {
  const origin = resolveSiteOrigin(event);
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
});
