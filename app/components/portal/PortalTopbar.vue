<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Minimal layout navigation (version 2.1).
 *   md and up  a fixed full-height strip on the left edge (64px, hairline right edge): logo on top,
 *              the links written vertically, reading upward (Home lowest), sliding down a center
 *              hairline as the page scrolls (top of the page: top of the strip; end: bottom), socials (up to 2) and the theme toggle at the foot. The page is shifted
 *              right by the strip (html.layout-topbar in main.css).
 *              Along the top, right of the strip: a fixed 40px info bar of hairline cells —
 *              name · title, the section in view, location, the visitor's local time, availability
 *              and an email link.
 *   phones     the solid top bar with a Menu button that opens PortalMenuOverlay.
 */
const props = defineProps<{ portal: Portal }>();
const { isActive } = useActiveNav(() => props.portal.navbar);
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);
const menuOpen = ref(false);
const profile = computed(() => props.portal.profile);
/** Info bar: the link in view ("About"), the visitor's local time (client only, ticks each second). */
const current = computed(() => props.portal.navbar.find((n) => isActive(n.href))?.label ?? null);
const now = useNow({ scheduler: (cb) => useIntervalFn(cb, 1000) });
const time = computed(() => now.value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
/**
 * Strip links travel with the scroll: the group of links sits at the top of the strip at the top
 * of the page and slides down to the bottom as the page scrolls to its end (and back up when
 * scrolling up). `--travel` (0 … 1, the page's scroll progress) positions it (see the styles).
 */
const track = shallowRef<HTMLElement | null>(null);
onMounted(() => {
  let frame = 0;
  const apply = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    track.value?.style.setProperty('--travel', progress.toFixed(4));
  };
  const schedule = () => (frame ||= requestAnimationFrame(apply));
  useEventListener(window, 'scroll', schedule, { passive: true });
  useEventListener(window, 'resize', schedule, { passive: true });
  useResizeObserver(document.body, schedule);
  apply();
  onBeforeUnmount(() => cancelAnimationFrame(frame));
});
/** Strip foot: the first two social links (GitHub first when there is one). */
const socials = computed(() =>
  [...props.portal.profile.socialLinks].sort((a, b) => Number(/github/i.test(b.platform)) - Number(/github/i.test(a.platform))).slice(0, 2),
);
</script>

<template>
  <!-- Phones: top bar -->
  <header class="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg md:hidden">
    <nav class="flex h-16 items-center justify-between gap-6 px-4 sm:px-6" aria-label="Main">
      <NuxtLink to="/" class="text-lg font-bold tracking-tight text-text"><PortalBrand :portal="portal" :height="48" /></NuxtLink>
      <div class="flex items-center gap-1">
        <UiThemeToggle v-if="allowToggle" />
        <button type="button" class="hud-label inline-flex h-10 items-center gap-2 border border-line px-3 text-text hover:bg-text hover:text-bg" :aria-expanded="menuOpen" @click="menuOpen = true">
          Menu <Icon name="lucide:menu" class="size-4" />
        </button>
      </div>
    </nav>
    <PortalMenuOverlay v-model="menuOpen" :portal="portal" />
  </header>

  <!-- md and up: info bar along the top, right of the strip -->
  <div class="top-info hud-label fixed top-0 right-0 left-16 z-30 hidden h-10 items-stretch border-b border-line bg-bg/90 text-muted backdrop-blur-md md:flex">
    <span class="flex min-w-0 items-center gap-2 border-r border-line px-4">
      <span class="truncate text-text">{{ profile.fullName }}</span><span class="hidden text-faint lg:inline">/</span><span class="hidden truncate lg:inline">{{ profile.title }}</span>
    </span>
    <span v-if="current" class="flex items-center gap-2 border-r border-line px-4">
      <span class="text-faint">Viewing</span><span class="text-primary">{{ current }}</span>
    </span>
    <span class="flex-1" />
    <span v-if="profile.location" class="hidden items-center gap-2 border-l border-line px-4 xl:flex">
      <Icon name="lucide:map-pin" class="size-3" />{{ profile.location }}
    </span>
    <span class="hidden items-center gap-2 border-l border-line px-4 tabular-nums lg:flex">
      <span class="text-faint">Local</span><ClientOnly><span class="text-text">{{ time }}</span><template #fallback><span>--:--:--</span></template></ClientOnly>
    </span>
    <span v-if="profile.availableForHire" class="flex items-center gap-2 border-l border-line px-4 text-success">
      <span class="size-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" /> Available
    </span>
    <a v-if="profile.email" :href="`mailto:${profile.email}`" class="flex items-center gap-2 border-l border-line bg-text px-4 font-bold text-bg transition-opacity hover:opacity-80">
      Email <Icon name="lucide:arrow-up-right" class="size-3.5" />
    </a>
  </div>

  <!-- md and up: vertical strip on the left edge -->
  <nav class="side-strip fixed inset-y-0 left-0 z-40 hidden w-16 flex-col items-center overflow-hidden border-r border-line bg-bg md:flex" aria-label="Main">
    <NuxtLink to="/" class="grid min-h-10 w-full place-items-center border-b border-line py-5" aria-label="Home">
      <span class="strip-logo"><PortalBrand :portal="portal" :height="48" :max-width="52" /></span>
    </NuxtLink>

    <!-- the track: the strip's center hairline; the group of links slides along it with the scroll -->
    <div ref="track" class="side-strip-track relative w-full flex-1">
    <ul class="side-strip-line flex w-full flex-col-reverse items-center gap-2 py-4">
      <li v-for="item in portal.navbar" :key="item.id" class="relative flex w-full justify-center">
        <NuxtLink
          :to="item.href"
          :target="item.targetBlank ? '_blank' : undefined"
          class="side-strip-link hud-label relative flex items-center bg-bg py-3 transition-colors"
          :class="isActive(item.href) ? 'font-bold text-primary' : 'text-muted hover:text-text'"
          :aria-current="isActive(item.href) ? 'page' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
      </li>
    </ul>
    </div>

    <div class="flex w-full flex-col items-center gap-1 border-t border-line pt-3 pb-4">
      <a
        v-for="link in socials"
        :key="link.id"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="link.platform"
        class="grid size-9 place-items-center text-muted transition-colors hover:text-text"
      >
        <Icon :name="link.icon || 'lucide:link'" class="size-4.5" />
      </a>
      <UiThemeToggle v-if="allowToggle" />
    </div>
  </nav>
</template>

<style scoped>
/* the strip's logo zooms from its center (PortalBrand's hover zooms from the left) */
.strip-logo :deep(.brand-logo) {
  transform-origin: center;
}
/* the track: a center hairline from the logo to the foot */
.side-strip-track::before {
  content: '';
  position: absolute;
  inset-block: 0;
  left: 50%;
  width: 1px;
  background: var(--line);
}
/*
 * The group of links: top at --travel × the track's height, pulled up by the same share of its
 * own height, so 0 = flush with the top and 1 = flush with the bottom.
 */
.side-strip-line {
  position: absolute;
  top: calc(var(--travel, 0) * 100%);
  left: 0;
  transform: translate3d(0, calc(var(--travel, 0) * -100%), 0);
}
/* vertical text reading bottom → top (Home is the lowest link) */
.side-strip-link {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
}
</style>
