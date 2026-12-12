<script setup lang="ts">
const query = defineModel<string>('query', { required: true });
const tag = defineModel<string>('tag', { required: true });
defineProps<{ tags: { slug: string; name: string; icon?: string | null; count: number }[]; placeholder?: string }>();
</script>

<template>
  <div v-reveal class="mb-10 space-y-4">
    <label class="glass flex items-center gap-3 rounded-xl px-4 py-3">
      <Icon name="lucide:search" class="size-5 text-muted" />
      <input v-model="query" type="search" :placeholder="placeholder ?? 'Search…'" class="w-full bg-transparent text-text outline-none placeholder:text-muted/70" />
    </label>
    <PortalFilterChips v-model="tag" :options="tags" />
  </div>
</template>
