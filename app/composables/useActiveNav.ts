/**
 * Which menu link is active: the page path, or on the home page the section in view
 * (scroll spy). Shared by the navbar and the sidebar layout (docs/features/portal/navigation-layout.md).
 */
export function useActiveNav(items: () => { href: string }[]) {
  const route = useRoute();
  const { y } = useWindowScroll();
  const activeHash = ref('');

  onMounted(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) activeHash.value = e.target.id;
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    const observe = () => {
      observer.disconnect();
      for (const id of items().map((n) => n.href.split('#')[1]).filter(Boolean) as string[]) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    };
    observe();
    watch(() => route.path, () => nextTick(observe));
    onBeforeUnmount(() => observer.disconnect());
  });

  function isActive(href: string) {
    const [path, hash] = href.split('#');
    if (hash) return route.path === (path || '/') && y.value >= 200 && activeHash.value === hash;
    if (href === '/') return route.path === '/' && (!activeHash.value || y.value < 200);
    return route.path.startsWith(href);
  }

  return { isActive };
}
