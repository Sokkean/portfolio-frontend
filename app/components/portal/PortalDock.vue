<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Dock layout navigation: a floating icon bar at the bottom of the screen (all screen sizes).
 * Icons lift and grow on hover with a label above; the page or section in view is highlighted.
 * Opaque glass (no backdrop blur), because it can sit over the animated background.
 */
const props = defineProps<{ portal: Portal }>();
const { isActive } = useActiveNav(() => props.portal.navbar);
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);
const canDownloadCv = computed(() => !!props.portal.profile.cv && props.portal.activeFeatures.includes('cv_download'));

/** Label above an icon on hover / keyboard focus (scaled down to cancel the icon's hover scale). */
const tip =
  'pointer-events-none absolute -top-9 translate-y-1 scale-[0.8] rounded-md bg-surface px-2 py-1 text-xs whitespace-nowrap text-text opacity-0 shadow-lg ring-1 ring-border transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100';
const item = 'group relative grid size-10 place-items-center rounded-full transition duration-200 hover:-translate-y-1.5 hover:scale-125 sm:size-11';
</script>

<template>
  <nav class="enter fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6" aria-label="Main">
    <ul class="glass-solid flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full px-2 py-1.5 shadow-2xl sm:gap-1 sm:overflow-visible">
      <li v-for="link in portal.navbar" :key="link.id">
        <NuxtLink
          :to="link.href"
          :target="link.targetBlank ? '_blank' : undefined"
          :aria-label="link.label"
          :class="[item, isActive(link.href) ? 'text-primary' : 'text-muted hover:text-text']"
        >
          <Icon :name="navIcon(link)" class="size-5" aria-hidden="true" />
          <span class="absolute bottom-0.5 size-1 rounded-full bg-primary transition-opacity" :class="isActive(link.href) ? 'opacity-100' : 'opacity-0'" aria-hidden="true" />
          <span :class="tip" aria-hidden="true">{{ link.label }}</span>
        </NuxtLink>
      </li>
      <li class="mx-1 h-6 w-px shrink-0 bg-border" aria-hidden="true" />
      <li v-if="canDownloadCv">
        <a href="/api/public/profile/cv" aria-label="Download CV" :class="[item, 'text-muted hover:text-text']">
          <Icon name="lucide:file-down" class="size-5" aria-hidden="true" />
          <span :class="tip" aria-hidden="true">Download CV</span>
        </a>
      </li>
      <li v-if="allowToggle"><UiThemeToggle /></li>
    </ul>
  </nav>
</template>
