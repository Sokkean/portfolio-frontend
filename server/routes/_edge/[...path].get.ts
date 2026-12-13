/**
 * Cached read-only proxy for the backend's public endpoints: /_edge/public/<path>?<query> → <apiBase>/public/<path>?<query>.
 * Only /public/** is served: anything else (admin data) must never land in a shared cache.
 * Used by usePublicData (SSR and browser) so a page view doesn't wait on ~10 backend round trips.
 *
 * On Cloudflare the responses live in the edge cache of the data center (Cache API, no binding needed;
 * it works on the custom domain, not on *.workers.dev):
 *   - younger than FRESH_MS: served from the cache;
 *   - older: served from the cache at once while a fresh copy is fetched in the background;
 *   - not cached yet: fetched (a backend 503 is retried once) and cached if it succeeded.
 * So content edits show up within about a minute. Elsewhere (local dev) it just proxies.
 */
const FRESH_MS = 60_000;
/** How long a stale copy may still be served (while refreshing, or when the backend is down). */
const KEEP_SECONDS = 7 * 24 * 3600;

type EdgeCache = { match(key: Request): Promise<Response | undefined>; put(key: Request, res: Response): Promise<void> };

async function fetchBackend(url: string, headers: Record<string, string>): Promise<Response> {
  const res = await fetch(url, { headers: { accept: 'application/json', ...headers } });
  if (res.status !== 503) return res;
  await new Promise((resolve) => setTimeout(resolve, 300));
  return fetch(url, { headers: { accept: 'application/json', ...headers } });
}

function reply(body: string, status: number, cache: string): Response {
  return new Response(body, { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-edge-cache': cache } });
}

export default defineEventHandler(async (event) => {
  const rest = event.path.slice('/_edge'.length);
  if (!rest.startsWith('/public/') || decodeURIComponent(rest).includes('..')) throw createError({ statusCode: 404 });
  const upstream = `${useRuntimeConfig(event).apiBase.replace(/\/$/, '')}${rest}`;
  const headers = backendHeaders(event);
  const cache = (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;
  const key = new Request(`${getRequestURL(event).origin}/__edge-cache${rest}`);

  /** Fetches from the backend and, if it succeeded, stores the copy. */
  async function refresh(): Promise<Response> {
    const res = await fetchBackend(upstream, headers);
    const body = await res.text();
    if (res.ok && cache) {
      const copy = new Response(body, {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `max-age=${KEEP_SECONDS}`, 'x-fetched-at': String(Date.now()) },
      });
      await cache.put(key, copy).catch(() => {});
    }
    return reply(body, res.status, 'MISS');
  }

  const hit = cache ? await cache.match(key).catch(() => undefined) : undefined;
  if (!hit) return refresh();

  const age = Date.now() - Number(hit.headers.get('x-fetched-at') ?? 0);
  const stale = age > FRESH_MS;
  if (stale) event.waitUntil(refresh().catch(() => {}));
  return reply(await hit.text(), 200, stale ? 'STALE' : 'HIT');
});
