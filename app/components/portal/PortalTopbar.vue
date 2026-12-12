<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Minimal layout navigation: a full-width solid top bar with a hairline below, numbered links and
 * an accent underline on the active one. Phones get a Menu button that opens PortalMenuOverlay.
 */
const props = defineProps<{ portal: Portal }>();
const { isActive } = useActiveNav(() => props.portal.navbar);
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);
const menuOpen = ref(false);
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-40 border-b border-border bg-bg">
    <nav class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6" aria-label="Main">
      <NuxtLink to="/" class="text-lg font-bold tracking-tight text-text">{{ siteBrand(portal) }}</NuxtLink>

      <ol class="hidden items-center gap-8 md:flex">
        <li v-for="(item, i) in portal.navbar" :key="item.id">
          <NuxtLink
            :to="item.href"
            :target="item.targetBlank ? '_blank' : undefined"
            class="group relative flex items-baseline gap-1.5 py-5 text-sm font-medium transition-colors"
            :class="isActive(item.href) ? 'text-text' : 'text-muted hover:text-text'"
          >
            <span class="font-mono text-[10px] text-primary">{{ String(i + 1).padStart(2, '0') }}</span>{{ item.label }}
            <span
              class="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary transition-transform duration-300"
              :class="isActive(item.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'"
              aria-hidden="true"
            />
          </NuxtLink>
        </li>
      </ol>

      <div class="flex items-center gap-1">
        <UiThemeToggle v-if="allowToggle" />
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-text hover:bg-text/8 md:hidden" :aria-expanded="menuOpen" @click="menuOpen = true">
          Menu <Icon name="lucide:menu" class="size-4" />
        </button>
      </div>
    </nav>
    <PortalMenuOverlay v-model="menuOpen" :portal="portal" />
  </header>
</template>
