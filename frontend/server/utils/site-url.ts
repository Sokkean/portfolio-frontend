import type { H3Event } from 'h3';

/** Resolves the public origin for sitemap and robots URLs, falling back to the request origin when unconfigured. */
export function resolveSiteOrigin(event: H3Event): string {
  const configured = useRuntimeConfig(event).public.siteUrl?.trim().replace(/\/+$/, '');
  if (configured && !configured.includes('<')) return configured;
  return getRequestURL(event).origin;
}
