import type { H3Event } from 'h3';

/**
 * Headers for requests from this server to the backend API. Seen from the backend, every request
 * proxied by this Worker comes from Cloudflare's own address, so all visitors would share one rate
 * limit; this passes on the visitor's IP (`x-client-ip`), which the backend trusts only together
 * with the shared secret (NUXT_API_PROXY_SECRET = the backend's PROXY_SECRET). Empty when unset.
 */
export function backendHeaders(event: H3Event): Record<string, string> {
  const secret = useRuntimeConfig(event).apiProxySecret;
  const ip = getRequestHeader(event, 'cf-connecting-ip') ?? getRequestIP(event, { xForwardedFor: true });
  return secret && ip ? { 'x-client-ip': ip, 'x-proxy-secret': secret } : {};
}
