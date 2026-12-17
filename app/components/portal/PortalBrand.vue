<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * The site brand in the navbar, top bar and menus: the logo uploaded in Settings → Site & SEO,
 * else the site name as text (siteBrand). The name stays the logo's alt text for screen readers.
 * Logo color `text` / `primary` uses the logo as a mask filled with that theme color, so a
 * one-color logo stays readable in both dark and light mode; `original` shows the file as is.
 */
/** `height`: logo height in px (56 in the floating bars, smaller in the v2 navbar). */
const props = withDefaults(defineProps<{ portal: Portal; height?: number }>(), { height: 56 });
const name = computed(() => siteBrand(props.portal));
const logo = computed(() => props.portal.settings.general?.logo ?? null);
const color = computed(() => props.portal.settings.general?.logoColor ?? 'text');
/** The mask needs a size: `height` px tall, width from the file's aspect ratio (max 256px). */
const maskStyle = computed(() => {
  const l = logo.value;
  if (!l?.width || !l.height) return null;
  return {
    width: `${Math.min(256, Math.round((props.height * l.width) / l.height))}px`,
    height: `${props.height}px`,
    maskImage: `url("${l.url}")`,
    WebkitMaskImage: `url("${l.url}")`,
  };
});
</script>

<template>
  <span
    v-if="logo && color !== 'original' && maskStyle"
    role="img"
    :aria-label="name"
    class="brand-logo brand-mask block"
    :class="color === 'primary' ? 'bg-primary' : 'bg-text'"
    :style="maskStyle"
  />
  <img v-else-if="logo" :src="logo.url" :alt="name" :width="logo.width ?? undefined" :height="logo.height ?? undefined" decoding="async" class="brand-logo block w-auto max-w-64 object-contain" :style="{ height: `${height}px` }" />
  <template v-else>{{ name }}</template>
</template>

<style scoped>
.brand-mask {
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: left center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: left center;
}
/* hover zoom from the left edge, so it never pushes into the menu links */
.brand-logo {
  transform-origin: left center;
  transition: transform 0.3s ease-out;
}
.brand-logo:hover {
  transform: scale(1.1);
}
</style>
