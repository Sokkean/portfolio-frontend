<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Fullscreen layout navigation: only the brand and a round Menu button stay on screen;
 * the button opens PortalMenuOverlay with giant numbered links (all screen sizes).
 */
defineProps<{ portal: Portal }>();
const menuOpen = ref(false);
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 top-0 z-40">
    <div class="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
      <NuxtLink to="/" class="glass-solid pointer-events-auto rounded-full px-4 py-2 text-base font-bold tracking-tight text-text">{{ siteBrand(portal) }}</NuxtLink>
      <button
        type="button"
        class="group pointer-events-auto inline-flex h-11 items-center gap-2.5 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-hover"
        :aria-expanded="menuOpen"
        @click="menuOpen = true"
      >
        Menu
        <span class="flex w-4 flex-col gap-1" aria-hidden="true">
          <span class="h-0.5 w-full rounded-full bg-current" />
          <span class="h-0.5 w-2/3 rounded-full bg-current transition-transform duration-300 group-hover:scale-x-150" style="transform-origin: left" />
        </span>
      </button>
    </div>
    <PortalMenuOverlay v-model="menuOpen" :portal="portal" />
  </header>
</template>
