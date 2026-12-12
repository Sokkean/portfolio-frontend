<script setup lang="ts">
import type { HeroContent } from '~/utils/hero';

/**
 * The hero's call-to-action buttons (Portal Content → Hero), popping in one after another.
 * Shared by every hero style; they follow the pointer slightly (v-magnetic).
 */
const props = withDefaults(defineProps<{ content: HeroContent | undefined; size?: 'sm' | 'md' | 'lg'; delay?: number }>(), {
  size: 'lg',
  delay: 750,
});
const buttons = computed(() => heroButtons(props.content));
</script>

<template>
  <span v-for="(b, i) in buttons" :key="b.href" v-magnetic="0.25" class="inline-flex">
    <UiButton
      class="h-pop"
      :style="{ animationDelay: `${delay + i * 120}ms` }"
      :to="isExternal(b.href) ? undefined : b.href"
      :href="isExternal(b.href) ? b.href : undefined"
      :variant="b.variant"
      :size="size"
      :icon="b.icon"
      :icon-position="b.iconPosition"
    >
      {{ b.label }}
    </UiButton>
  </span>
</template>
