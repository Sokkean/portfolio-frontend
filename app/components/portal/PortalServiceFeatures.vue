<script setup lang="ts">
/** A service's feature list with check marks (shared by every section style). Wraps in a row unless given `flex-col`. */
defineProps<{ features: string[] }>();
</script>

<template>
  <ul v-if="features.length" class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
    <li v-for="f in features" :key="f" class="flex items-center gap-2"><Icon name="lucide:check" class="size-4 text-primary" />{{ f }}</li>
  </ul>
</template>
