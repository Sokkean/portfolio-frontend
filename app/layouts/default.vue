<script setup lang="ts">
import type { ThemeTokens } from '~/types/api';

/** Public portal: floating navbar, glass background, footer, click effect, back to top. */
const { data: portal, error } = await usePortal();
const { defaultMode } = useTheme();

watchEffect(() => {
  const mode = portal.value?.settings.theme?.defaultMode;
  if (mode === 'dark' || mode === 'light') defaultMode.value = mode;
});

const isOn = (key: string) => portal.value?.activeFeatures.includes(key) ?? false;
const animations = computed(() => isOn('portal_animations') && portal.value?.settings.animations?.enabled !== false);
const glass = computed(() => isOn('portal_glass') && portal.value?.settings.glass?.enabled !== false);
/** Page layout (Settings → Theme → Layout). Sidebar applies on large screens only (CSS `lg:`). */
const sidebar = computed(() => portal.value?.settings.theme?.layout === 'sidebar');
/** Dock layout: a floating icon dock at the bottom replaces the navbar on every screen size. */
const dock = computed(() => portal.value?.settings.theme?.layout === 'dock');
/** Minimal layout: full-width top bar. Fullscreen layout: brand + Menu button opening a full-screen menu. */
const topbar = computed(() => portal.value?.settings.theme?.layout === 'topbar');
const fullscreen = computed(() => portal.value?.settings.theme?.layout === 'fullscreen');
const clickEffect = computed(() =>
  isOn('portal_click_effect') && animations.value ? (portal.value?.settings.animations?.clickEffect?.type ?? 'ripple') : 'none',
);

/** Theme preset + primary color from Settings → Theme, as CSS variables (overrides main.css defaults). */
const themeCss = computed(() => {
  const tokens = portal.value?.settings.theme?.tokens;
  if (!tokens) return '';
  const vars = (t: ThemeTokens) =>
    `--color-bg:${t.bg};--color-surface:${t.surface};--color-border:${t.border};--color-text:${t.text};--color-muted:${t.muted};--color-primary:${t.primary};--color-primary-hover:${t.primaryHover};--color-on-primary:${t.onPrimary};`;
  return `:root{${vars(tokens.light)}}html.dark{${vars(tokens.dark)}}`;
});

useHead({
  htmlAttrs: {
    class: computed(() =>
      ['site-v2', !glass.value && 'no-glass', !animations.value && 'no-anim', sidebar.value && 'layout-sidebar', dock.value && 'layout-dock', topbar.value && 'layout-topbar', portal.value?.settings.animations?.scrollReveal === false && 'no-reveal']
        .filter(Boolean)
        .join(' '),
    ),
  },
  style: [{ key: 'theme-tokens', innerHTML: themeCss }],
});

if (error.value) throw createError({ statusCode: 503, statusMessage: 'The site is temporarily unavailable', fatal: true });

/**
 * Intro screen: shown every time the home page is loaded (each refresh). Within one page load,
 * navigating back to Home from another page doesn't show it again.
 */
const route = useRoute();
const introDone = useState<boolean>('intro-done', () => false);
const showIntro = computed(() => route.path === '/' && isOn('portal_intro') && !introDone.value);
const finishIntro = () => (introDone.value = true);
// Arriving on another page first (e.g. a shared /projects link) counts as "entered".
if (route.path !== '/') introDone.value = true;

/**
 * Site background: the hero's background style, fixed behind every section and page.
 * Paused while the intro screen covers it (the intro draws its own; one canvas at a time);
 * the intro bumps `hero-replay` as it leaves, which resumes it together with the hero entrance.
 */
const heroReplay = useState<number>('hero-replay', () => 0);
const backgroundPaused = computed(() => showIntro.value && heroReplay.value === 0);
</script>

<template>
  <div v-if="portal" class="relative isolate min-h-screen overflow-x-clip" :class="sidebar && 'lg:grid lg:grid-cols-[minmax(22rem,28rem)_minmax(0,1fr)]'">
    <!-- One background for the whole site (the hero's style), fixed behind every section and page. -->
    <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10">
      <PortalHeroBackground :theme="portal.settings.theme" :animate="animations" :paused="backgroundPaused" />
    </div>
    <!-- Page ruler on the right viewport edge, also the scrollbar (PortalRulers). Hidden beside the sidebar. -->
    <PortalRulers v-if="!sidebar" :animate="animations" />
    <PortalIntro v-if="showIntro" :portal="portal" @done="finishIntro" />
    <!-- Sidebar layout: the sidebar replaces the navbar (and the hero) on large screens -->
    <PortalDock v-if="dock" :portal="portal" />
    <PortalTopbar v-else-if="topbar" :portal="portal" />
    <PortalFullscreenNav v-else-if="fullscreen" :portal="portal" />
    <div v-else :class="sidebar && 'lg:hidden'"><PortalNavbar :portal="portal" /></div>
    <PortalSidebar v-if="sidebar" :portal="portal" class="hidden lg:flex" />
    <!-- Version 2 frame: one 1280px column with hairline sides; sections are numbered bands inside it (main.css). -->
    <div class="site-frame min-w-0">
      <main id="main" class="relative isolate">
        <slot />
      </main>
      <PortalFooter :portal="portal" />
    </div>
    <!-- the dock has its own Home link, so no extra back-to-top button there -->
    <PortalBackToTop v-if="isOn('portal_back_to_top') && !dock" />
    <ClientOnly><PortalClickEffect :type="clickEffect" /></ClientOnly>
  </div>
</template>
