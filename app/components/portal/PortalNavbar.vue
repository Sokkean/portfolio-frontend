<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Version 2 navbar: a 48px bar across the screen whose content lines up with the 1280px frame
 * (hairline sides, "+" ticks on its bottom corners), split into cells by hairlines:
 * brand · (links) · availability · theme toggle · inverted "Contact" button.
 * A 1px accent line along the bottom edge fills with the scroll progress (CSS scroll timeline).
 * Always visible (the numbered section bars stick right under it).
 *
 * Links on large screens move with the scroll:
 *   at the top of the home page  a full-height strip on the left edge (beside the left ruler):
 *     logo on top, the links written vertically and reading upward from "01" at the bottom,
 *     socials (up to 2) and the theme toggle at the foot; the bar hides its own logo / toggle
 *   after scrolling (inner pages: always)  a compact row of numbered cells at the right end of
 *     the bar; the active one shows its label, the others show theirs on hover / focus
 * Only one of the two is interactive at a time (the other is inert and hidden).
 * Phones and tablets keep the Menu button.
 */
const props = defineProps<{ portal: Portal }>();

const route = useRoute();
const menuOpen = ref(false);
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);

/** Highlights the page / the section in view on the home page (shared with the sidebar layout). */
const { isActive } = useActiveNav(() => props.portal.navbar);
/** The contact link becomes the button on the right, the rest are text links. */
const contact = computed(() => props.portal.navbar.find((n) => /contact/i.test(n.href)));
const links = computed(() => props.portal.navbar.filter((n) => n !== contact.value));
const number = (i: number) => String(i + 1).padStart(2, '0');
/** Strip foot: the first two social links (GitHub first when there is one). */
const railSocials = computed(() =>
  [...props.portal.profile.socialLinks].sort((a, b) => Number(/github/i.test(b.platform)) - Number(/github/i.test(a.platform))).slice(0, 2),
);

/** Rail (left) while at the top of the home page; the top-right row once scrolled past 80px. */
const { y } = useWindowScroll();
const docked = computed(() => route.path === '/' && y.value < 80);
/** The strip only exists on large screens; there the bar's own logo / toggle step aside. */
const largeScreen = useMediaQuery('(min-width: 64rem)');
const stripShown = computed(() => docked.value && largeScreen.value);

watch(() => route.fullPath, () => (menuOpen.value = false));
watch(menuOpen, (open) => (document.body.style.overflow = open ? 'hidden' : ''));
onKeyStroke('Escape', () => (menuOpen.value = false));
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
    <nav class="relative mx-auto flex h-12 max-w-[80rem] items-stretch justify-between min-[80rem]:border-x min-[80rem]:border-line" aria-label="Main">
      <span class="tick -bottom-[6px] -left-[6px] z-10 hidden min-[80rem]:block" aria-hidden="true" />
      <span class="tick -right-[6px] -bottom-[6px] z-10 hidden min-[80rem]:block" aria-hidden="true" />
      <div class="flex items-stretch">
        <NuxtLink to="/" class="nav-bar-brand flex items-center border-r border-line px-4 text-base font-display text-text sm:px-6" :class="stripShown && 'is-docked'" :inert="stripShown">
          <span class="nav-bar-brand-inner"><PortalBrand :portal="portal" :height="30" /></span>
        </NuxtLink>
      </div>

      <div class="flex items-stretch">
        <!-- Scrolled: compact numbered cells at the right end of the bar -->
        <ul class="nav-row hidden items-stretch lg:flex" :class="!docked && 'is-shown'" :inert="docked" :aria-hidden="docked">
          <li v-for="(item, i) in links" :key="item.id" class="flex border-l border-line" :style="{ '--i': i }">
            <NuxtLink
              :to="item.href"
              :target="item.targetBlank ? '_blank' : undefined"
              class="nav-row-link group hud-label relative flex items-center px-3 transition-colors"
              :class="isActive(item.href) ? 'is-active bg-sunken text-text' : 'text-muted hover:bg-text hover:text-bg focus-visible:bg-text focus-visible:text-bg'"
            >
              <span class="text-[10px]" :class="!isActive(item.href) && 'opacity-60'">{{ number(i) }}</span>
              <span class="nav-row-label">{{ item.label }}</span>
              <span class="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary transition-transform duration-300" :class="isActive(item.href) ? 'scale-x-100' : 'scale-x-0'" aria-hidden="true" />
            </NuxtLink>
          </li>
        </ul>
        <span v-if="portal.profile.availableForHire" class="hud-label hidden items-center gap-2 border-l border-line px-4 text-success xl:flex">
          <span class="size-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" /> Available
        </span>
        <div v-if="allowToggle" class="nav-cell nav-bar-toggle flex items-center border-l border-line px-1" :class="stripShown && 'is-docked'" :inert="stripShown">
          <UiThemeToggle />
        </div>
        <NuxtLink
          v-if="contact"
          :to="contact.href"
          class="hud-label hidden items-center gap-2 border-l border-line bg-text px-5 font-bold text-bg transition-opacity hover:opacity-80 sm:flex"
        >
          {{ contact.label }} <Icon name="lucide:arrow-up-right" class="size-3.5" />
        </NuxtLink>
        <button
          type="button"
          class="grid w-12 place-items-center border-l border-line text-text hover:bg-text hover:text-bg lg:hidden"
          :aria-expanded="menuOpen"
          aria-label="Menu"
          @click="menuOpen = !menuOpen"
        >
          <Icon :name="menuOpen ? 'lucide:x' : 'lucide:menu'" class="size-5" />
        </button>
      </div>
    </nav>
    <!-- scroll progress along the bottom edge -->
    <span class="nav-progress pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left bg-primary" aria-hidden="true" />

    <!-- Mobile menu: numbered rows with hairlines -->
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div v-if="menuOpen" class="h-[calc(100svh-3rem)] overflow-y-auto border-t border-line bg-bg lg:hidden">
        <NuxtLink
          v-for="(item, i) in portal.navbar"
          :key="item.id"
          :to="item.href"
          class="enter flex items-baseline gap-4 border-b border-line px-6 py-5 text-text hover:bg-text hover:text-bg"
          :style="{ animationDelay: `${i * 40}ms` }"
        >
          <span class="hud-label text-faint">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="font-display text-3xl">{{ item.label }}</span>
        </NuxtLink>
      </div>
    </Transition>
  </header>

  <!-- At the top of the home page: a full-height strip on the left edge (large screens) -->
  <nav class="nav-rail fixed z-40 hidden flex-col items-center lg:flex" :class="docked && 'is-shown'" :inert="!docked" :aria-hidden="!docked" aria-label="Sections">
    <NuxtLink to="/" class="nav-rail-piece grid place-items-center py-5" style="--i: 0" aria-label="Home">
      <PortalBrand :portal="portal" :height="28" />
    </NuxtLink>
    <!-- links bottom → top: 01 nearest the foot; the strip's center hairline runs between them -->
    <ul class="nav-rail-line flex flex-1 flex-col-reverse items-center justify-start gap-2 py-4">
      <li v-for="(item, i) in links" :key="item.id" class="nav-rail-piece" :style="{ '--i': i + 1 }">
        <NuxtLink
          :to="item.href"
          :target="item.targetBlank ? '_blank' : undefined"
          class="nav-rail-link hud-label flex items-center gap-2.5 bg-bg py-3 transition-colors"
          :class="isActive(item.href) ? 'font-bold text-text' : 'text-muted hover:text-text'"
        >
          <span :class="isActive(item.href) ? 'text-primary' : 'text-faint'">{{ number(i) }}</span>{{ item.label }}
        </NuxtLink>
      </li>
    </ul>
    <div class="nav-rail-piece flex flex-col items-center gap-1 bg-bg pt-3 pb-4" :style="{ '--i': links.length + 1 }">
      <a
        v-for="link in railSocials"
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
/* ── Strip (top of the home page): beside the left ruler, from under the bar to the bottom ── */
.nav-rail {
  top: 3rem;
  bottom: 0;
  left: 20px;
  width: 56px;
  pointer-events: none;
}
.nav-rail.is-shown {
  pointer-events: auto;
}
/* the center hairline the links sit on (each link's bg cuts it) */
.nav-rail-line {
  position: relative;
}
.nav-rail-line::before {
  content: '';
  position: absolute;
  inset-block: 0;
  left: 50%;
  width: 1px;
  background: var(--line);
}
.nav-rail-line > li {
  position: relative;
}
/* vertical text reading bottom → top */
.nav-rail-link {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
}
.nav-rail-piece {
  opacity: 0;
  transform: translate3d(-24px, 0, 0);
  transition:
    opacity 0.25s ease,
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: calc(var(--i, 0) * 25ms);
}
.nav-rail.is-shown .nav-rail-piece {
  opacity: 1;
  transform: none;
  transition-delay: calc(150ms + var(--i, 0) * 40ms);
}
.nav-rail-line::before {
  transform-origin: 50% 100%;
  transform: scaleY(0);
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.nav-rail.is-shown .nav-rail-line::before {
  transform: scaleY(1);
  transition-delay: 100ms;
}
/* the bar's own logo and toggle step aside while the strip shows them (large screens) */
@media (width >= 64rem) {
  .nav-bar-brand-inner,
  .nav-bar-toggle {
    transition: opacity 0.25s ease;
  }
  .nav-bar-brand.is-docked .nav-bar-brand-inner,
  .nav-bar-toggle.is-docked {
    opacity: 0;
  }
}

/* ── Row (scrolled): cells drop in from the top, right to left ── */
.nav-row > li {
  opacity: 0;
  transform: translate3d(0, -100%, 0);
  transition:
    opacity 0.2s ease,
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.nav-row.is-shown > li {
  opacity: 1;
  transform: none;
  transition-delay: calc(120ms + var(--i, 0) * 40ms);
}
.nav-row:not(.is-shown) {
  pointer-events: none;
}
/* labels: shown on the active cell, slide open on hover / keyboard focus */
.nav-row-label {
  display: inline-block;
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  transition:
    max-width 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    margin 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.nav-row-link.is-active .nav-row-label,
.nav-row-link:hover .nav-row-label,
.nav-row-link:focus-visible .nav-row-label {
  max-width: 10rem;
  margin-left: 0.5rem;
}

.nav-progress {
  transform: scaleX(0);
}
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .nav-progress {
      animation: nav-progress linear both;
      animation-timeline: scroll(root);
    }
  }
}
@keyframes nav-progress {
  to { transform: scaleX(1); }
}
.nav-cell :deep(button) {
  border-radius: 0;
}
</style>
