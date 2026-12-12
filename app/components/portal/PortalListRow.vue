<script setup lang="ts">
/**
 * Editorial list row: a narrow meta column (dates, number, category) beside the content,
 * with a hairline above that draws in the accent color on hover. Use inside <ol>/<ul class="border-b border-border">.
 */
defineProps<{ index?: number }>();
</script>

<template>
  <li v-reveal="index" class="group relative grid gap-x-10 gap-y-3 border-t border-border py-8 md:grid-cols-[11rem_1fr]">
    <span class="pointer-events-none absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
    <div class="font-mono text-xs leading-relaxed tracking-wider text-muted uppercase md:pt-1.5"><slot name="aside" /></div>
    <div class="min-w-0"><slot /></div>
  </li>
</template>
