<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Floating rounded glass navbar (reference design). Over the animated hero it uses
 * opaque glass (no live blur); real backdrop blur only over static sections.
 */
const props = defineProps<{ portal: Portal }>();

const route = useRoute();
const { y } = useWindowScroll();
const { height } = useWindowSize();
const menuOpen = ref(false);

const overHero = computed(() => y.value < height.value * 0.75);

/**
 * Hide on scroll down, show again on scroll up (more room for content). Always visible near the
 * top, while the mobile menu is open, and when it gets keyboard focus.
 */
const hidden = ref(false);
let lastY = 0;
watch(y, (now) => {
  const delta = now - lastY;
  if (Math.abs(delta) < 8) return; // ignore tiny jitter (trackpads, mobile address bar)
  hidden.value = delta > 0 && now > 120 && !menuOpen.value;
  lastY = now;
});
const brand = computed(() => siteBrand(props.portal));
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);

/** Highlights the page / the section in view on the home page (shared with the sidebar layout). */
const { isActive } = useActiveNav(() => props.portal.navbar);

watch(() => route.fullPath, () => (menuOpen.value = false));
watch(menuOpen, (open) => (document.body.style.overflow = open ? 'hidden' : ''));
onKeyStroke('Escape', () => (menuOpen.value = false));
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-40 px-4 pt-4 transition-transform duration-300 ease-out motion-reduce:transition-none sm:pt-5"
    :class="hidden && '-translate-y-[calc(100%+1rem)]'"
    @focusin="hidden = false"
  >
    <nav
      class="enter mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 transition-all duration-300 sm:px-5"
      :class="overHero ? 'glass-solid' : 'glass shadow-xl'"
      aria-label="Main"
    >
      <NuxtLink to="/" class="text-lg font-bold tracking-tight text-text">{{ brand }}</NuxtLink>

      <ul class="hidden items-center gap-1 md:flex">
        <li v-for="item in portal.navbar" :key="item.id">
          <NuxtLink
            :to="item.href"
            :target="item.targetBlank ? '_blank' : undefined"
            class="group relative rounded-full px-3.5 py-2 text-[15px] font-medium transition"
            :class="isActive(item.href) ? 'text-text' : 'text-muted hover:text-text'"
          >
            {{ item.label }}
            <span
              class="absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-center rounded-full bg-primary transition-transform duration-300"
              :class="isActive(item.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'"
            />
          </NuxtLink>
        </li>
      </ul>

      <div class="flex items-center gap-1">
        <UiThemeToggle v-if="allowToggle" />
        <button
          class="grid size-10 place-items-center rounded-full text-text hover:bg-text/8 md:hidden"
          :aria-expanded="menuOpen"
          aria-label="Menu"
          @click="menuOpen = !menuOpen"
        >
          <Icon :name="menuOpen ? 'lucide:x' : 'lucide:menu'" class="size-5" />
        </button>
      </div>
    </nav>

    <!-- Mobile menu -->
    <Transition
      enter-active-class="transition duration-300"
      enter-from-class="opacity-0 -translate-y-2"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="menuOpen" class="glass-strong mx-auto mt-3 max-w-6xl rounded-2xl p-3 md:hidden">
        <NuxtLink
          v-for="(item, i) in portal.navbar"
          :key="item.id"
          :to="item.href"
          class="enter block rounded-xl px-4 py-3 text-base font-medium text-text hover:bg-text/5"
          :style="{ animationDelay: `${i * 50}ms` }"
        >
          {{ item.label }}
        </NuxtLink>
      </div>
    </Transition>
  </header>
</template>
