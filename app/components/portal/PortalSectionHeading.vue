<script setup lang="ts">
/**
 * Section heading in the current section style (useSectionStyle):
 *   cards     glass label pill, big title left, subtitle right
 *   editorial accent line + mono label, very big title, subtitle right
 *   compact   centered: solid label badge, title, subtitle below
 */
const props = withDefaults(defineProps<{ label?: string; heading?: string | null; subheading?: string | null; align?: 'left' | 'center' }>(), {
  align: 'left',
});
const style = useSectionStyle();
const words = computed(() => (props.heading ?? '').split(/\s+/).filter(Boolean));
const centered = computed(() => props.align === 'center' || style.value === 'compact');
</script>

<template>
  <div
    v-reveal
    class="flex flex-col"
    :class="[
      style === 'editorial' ? 'mb-12 gap-4' : style === 'compact' ? 'mb-10 gap-3' : 'mb-10 gap-3',
      centered ? 'items-center text-center' : style === 'editorial' ? 'md:flex-row md:items-end md:justify-between' : 'sm:flex-row sm:items-end sm:justify-between',
    ]"
  >
    <div :class="style === 'cards' && 'space-y-3'">
      <template v-if="label">
        <p v-if="style === 'editorial'" class="mb-4 flex items-center gap-3 font-mono text-xs font-medium tracking-[0.25em] text-primary uppercase" :class="centered && 'justify-center'">
          <span class="h-px w-10 bg-primary" aria-hidden="true" />{{ label }}
        </p>
        <span v-else-if="style === 'compact'" class="mb-3 inline-block rounded-lg bg-text px-3 py-1 text-sm font-medium text-bg">{{ label }}</span>
        <span v-else class="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
          <Icon name="lucide:sparkle" class="size-3.5" />{{ label }}
        </span>
      </template>
      <!-- each word rises out of a mask when the heading scrolls into view -->
      <h2
        class="font-extrabold tracking-tight text-text"
        :class="style === 'editorial' ? 'text-4xl sm:text-6xl' : style === 'compact' ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'"
        :aria-label="heading ?? undefined"
      >
        <template v-for="(word, i) in words" :key="i"><span class="reveal-mask" aria-hidden="true"><span class="reveal-word" :style="{ '--i': i }">{{ word }}</span></span>{{ ' ' }}</template>
      </h2>
    </div>
    <p v-if="subheading" class="text-muted" :class="centered ? 'max-w-xl' : style === 'editorial' ? 'max-w-sm md:shrink-0 md:text-right' : 'max-w-md sm:text-right'">
      {{ subheading }}
    </p>
  </div>
</template>
