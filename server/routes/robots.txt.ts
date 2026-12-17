/** /robots.txt: keeps crawlers out of the admin and points them at the sitemap. */
export default defineEventHandler((event) => {
  const site = (useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin).replace(/\/$/, '');
  setResponseHeaders(event, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' });
  return `User-agent: *\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`;
});
