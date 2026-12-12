<script setup lang="ts">
/**
 * Compact (résumé-style) list item: round icon / initial, title + subtitle, meta on the right.
 * With body content it is a native <details> that expands on click (works without JS).
 * Used by the Compact section style (Experience, Education, Services).
 */
const props = defineProps<{ title: string; subtitle?: string | null; meta?: string | null; icon?: string; initial?: string; index?: number }>();
const slots = useSlots();
const expandable = computed(() => !!slots.default);
const mark = computed(() => props.initial ?? props.title.slice(0, 1));
</script>

<template>
  <li v-reveal="index">
    <component :is="expandable ? 'details' : 'div'" class="group rounded-xl transition-colors" :class="expandable && 'hover:bg-text/4'">
      <component :is="expandable ? 'summary' : 'div'" class="flex items-center gap-4 p-3" :class="expandable && 'cursor-pointer list-none [&::-webkit-details-marker]:hidden'">
        <span class="grid size-12 shrink-0 place-items-center rounded-full border border-border bg-surface text-base font-bold text-primary">
          <Icon v-if="icon" :name="icon" class="size-5" aria-hidden="true" /><template v-else>{{ mark }}</template>
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5 font-semibold text-text">
            {{ title }}
            <Icon v-if="expandable" name="lucide:chevron-right" class="size-4 shrink-0 text-muted transition-transform duration-300 group-open:rotate-90" aria-hidden="true" />
          </span>
          <span v-if="subtitle" class="block truncate text-sm text-muted">{{ subtitle }}</span>
        </span>
        <span v-if="meta" class="shrink-0 text-right text-xs text-muted tabular-nums">{{ meta }}</span>
      </component>
      <div v-if="expandable" class="px-3 pb-4 text-sm leading-relaxed text-muted sm:pl-19"><slot /></div>
    </component>
  </li>
</template>
