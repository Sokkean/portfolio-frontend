<script setup lang="ts">
/** Pill filter row ("All" + one chip per option). Shared by PortalFilterBar and the Skills section. */
const selected = defineModel<string>({ required: true });
defineProps<{ options: { slug: string; name: string; icon?: string | null; count: number }[]; label?: string }>();
</script>

<template>
  <div class="flex flex-wrap gap-2" role="group" :aria-label="label">
    <button
      type="button"
      class="rounded-full border px-3 py-1.5 text-sm transition"
      :class="!selected ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted hover:text-text'"
      :aria-pressed="!selected"
      @click="selected = ''"
    >
      All
    </button>
    <button
      v-for="o in options"
      :key="o.slug"
      type="button"
      class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition"
      :class="selected === o.slug ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted hover:text-text'"
      :aria-pressed="selected === o.slug"
      @click="selected = selected === o.slug ? '' : o.slug"
    >
      <Icon v-if="o.icon" :name="o.icon" class="size-4" />{{ o.name }}
      <span class="text-xs opacity-60">{{ o.count }}</span>
    </button>
  </div>
</template>
