<script setup lang="ts">
/**
 * Section heading in the current section style (useSectionStyle):
 *   cards     (version 2) sticky "01 / Label" bar, big wide title left, subtitle right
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
  <!--
    Cards (version 2): a sticky bar across the frame, "01 / Label" (number from the section counter
    in main.css), then a big wide heading. Rendered as siblings of the section's content so the bar
    sticks for the whole section, not only while the heading is on screen.
  -->
  <template v-if="style === 'cards'">
    <div class="section-bar sticky z-30 -mx-6 mb-14 flex items-center justify-between gap-4 border-b border-line bg-bg/80 px-6 py-3 backdrop-blur-md md:-mx-10 md:px-10">
      <p class="hud-label text-muted">
        <span class="section-number text-text" /><span class="mx-2 text-faint">/</span>{{ label || heading }}
      </p>
      <p v-if="label && heading" class="hud-label hidden truncate text-faint sm:block">{{ heading }}</p>
    </div>
    <div v-reveal class="mb-14 grid gap-6 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-end">
      <h2 class="font-display text-4xl leading-[1.02] text-text sm:text-6xl" :aria-label="heading ?? undefined">
        <template v-for="(word, i) in words" :key="i"><span class="reveal-mask" aria-hidden="true"><span class="reveal-word" :style="{ '--i': i }">{{ word }}</span></span>{{ ' ' }}</template>
      </h2>
      <p v-if="subheading" class="max-w-md leading-relaxed text-muted lg:justify-self-end">{{ subheading }}</p>
    </div>
  </template>

  <div
    v-else
    v-reveal
    class="flex flex-col"
    :class="[
      style === 'editorial' ? 'mb-12 gap-4' : 'mb-10 gap-3',
      centered ? 'items-center text-center' : style === 'editorial' ? 'md:flex-row md:items-end md:justify-between' : 'sm:flex-row sm:items-end sm:justify-between',
    ]"
  >
    <div>
      <template v-if="label">
        <p v-if="style === 'editorial'" class="mb-4 flex items-center gap-3 font-mono text-xs font-medium tracking-[0.25em] text-primary uppercase" :class="centered && 'justify-center'">
          <span class="h-px w-10 bg-primary" aria-hidden="true" />{{ label }}
        </p>
        <span v-else class="mb-3 inline-block rounded-lg bg-text px-3 py-1 text-sm font-medium text-bg">{{ label }}</span>
      </template>
      <!-- each word rises out of a mask when the heading scrolls into view -->
      <h2
        class="font-extrabold tracking-tight text-text"
        :class="style === 'editorial' ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-4xl'"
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
