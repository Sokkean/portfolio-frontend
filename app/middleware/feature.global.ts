/** Pages of inactive features answer 404 (docs/features/feature-toggles.md). */
export default defineNuxtRouteMiddleware(async (to) => {
  const feature = to.meta.feature as string | undefined;
  if (!feature) return;
  const active = useState<string[] | null>('active-features', () => null);
  if (!active.value) {
    const res = await usePublicFetch()<{ data: string[] }>('/public/features', { baseURL: usePublicBase() }).catch(() => null);
    active.value = res?.data ?? [];
  }
  if (!active.value.includes(feature)) {
    return abortNavigation(createError({ statusCode: 404, statusMessage: 'Page not found' }));
  }
});
