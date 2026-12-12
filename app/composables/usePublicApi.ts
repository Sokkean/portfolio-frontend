import type { Portal, Seo } from '~/types/api';

/** Base URL for public API calls: direct to the API on the server, `/api` in the browser. */
export function usePublicBase(): string {
  const config = useRuntimeConfig();
  return import.meta.server ? config.apiBase : config.public.apiBase;
}

/**
 * On the server: the visitor's IP and the shared proxy secret for the backend's rate limits
 * (same headers as server/utils/backend-headers.ts). In the browser, the /api proxy adds them.
 */
function useBackendHeaders(): Record<string, string> {
  if (!import.meta.server) return {};
  const secret = useRuntimeConfig().apiProxySecret;
  const headers = useRequestHeaders(['cf-connecting-ip', 'x-forwarded-for']);
  const ip = headers['cf-connecting-ip'] ?? headers['x-forwarded-for']?.split(',')[0]?.trim();
  return secret && ip ? { 'x-client-ip': ip, 'x-proxy-secret': secret } : {};
}

/**
 * SSR-friendly GET of a public endpoint. Unwraps the `{ data }` envelope.
 * `key` dedupes requests between components and between server and client.
 */
export function usePublicData<T>(key: string, path: string | (() => string), options: { query?: Record<string, unknown> } = {}) {
  const base = usePublicBase();
  const headers = useBackendHeaders();
  return useAsyncData<T>(key, async () => {
    const url = typeof path === 'function' ? path() : path;
    const res = await $fetch<{ data: T }>(url, { baseURL: base, headers, query: { locale: 'en', ...options.query } });
    return res.data;
  });
}

/** Navbar, footer, profile, sections, settings: loaded once per page view (docs/features/portal-content.md). */
export function usePortal() {
  return usePublicData<Portal>('portal', '/public/portal');
}

export function useFeature() {
  const { data } = usePortal();
  return (key: string) => data.value?.activeFeatures.includes(key) ?? false;
}

/** Page SEO with fallback to the default SEO, applied with useSeoMeta. */
export async function usePageSeo(pageKey: string, overrides: { title?: () => string | undefined; description?: () => string | undefined; image?: () => string | undefined } = {}) {
  // Every composable runs before the await: after it, the Nuxt context is gone.
  const siteUrl = useRuntimeConfig().public.siteUrl;
  const route = useRoute();
  const request = usePublicData<Seo>(`seo-${pageKey}`, `/public/seo/${pageKey}`);
  const { data } = request;
  const title = computed(() => overrides.title?.() ?? data.value?.title ?? '');
  const description = computed(() => overrides.description?.() ?? data.value?.description ?? '');
  // The home title is already complete ("Name · Job title"); other pages get "%s · Name".
  useHead({
    titleTemplate: (t) => (!t ? (data.value?.title ?? '') : pageKey === 'home' ? t : (data.value?.titleTemplate ?? '%s').replace('%s', t)),
  });
  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: () => overrides.image?.() ?? data.value?.ogImage ?? undefined,
    ogUrl: () => `${siteUrl}${route.path}`,
    twitterCard: 'summary_large_image',
  });
  await request;
}
