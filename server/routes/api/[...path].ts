/**
 * Browser → /api/** is the backend, proxied on the same domain (cookies stay first-party, no CORS).
 * Target: the runtime `apiBase` (NUXT_API_BASE, e.g. https://api.portfolio.sokkean.site/api).
 * Adds the visitor's IP for the backend's rate limits (server/utils/backend-headers.ts).
 */
export default defineEventHandler((event) => {
  const origin = useRuntimeConfig(event).apiBase.replace(/\/api\/?$/, '');
  return proxyRequest(event, `${origin}${event.path}`, { headers: backendHeaders(event) });
});
