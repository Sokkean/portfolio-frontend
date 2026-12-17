/**
 * Page view counting (shown on the admin dashboard): after the first page loads and after every
 * page change, reports the path to the backend (POST /api/public/views). Skips admin pages,
 * automated browsers, prerendering and a repeat of the same path (hash links on one page).
 * The referrer is sent only on the first view and only when it is another site.
 * Fire-and-forget: `keepalive` lets it finish while leaving the page, errors are ignored.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  const apiBase = useRuntimeConfig().public.apiBase;
  let last = '';
  let first = true;

  function report(path: string) {
    if (path === last || path.startsWith('/admin') || navigator.webdriver) return;
    last = path;
    let referrer: string | undefined;
    if (first && document.referrer) {
      try {
        if (new URL(document.referrer).hostname !== location.hostname) referrer = document.referrer;
      } catch {
        // not a URL: leave it out
      }
    }
    first = false;
    fetch(`${apiBase}/public/views`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path, referrer }),
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {});
  }

  nuxtApp.hook('app:mounted', () => report(router.currentRoute.value.path));
  router.afterEach((to, from, failure) => {
    if (!failure && nuxtApp.isHydrating !== true) report(to.path);
  });
});
