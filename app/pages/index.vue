<script setup lang="ts">
const { data: portal } = await usePortal();
await usePageSeo('home');
</script>

<template>
  <!-- The background (same as the hero) is drawn once for every page by the default layout. -->
  <div v-if="portal" class="relative">
    <SectionRenderer :portal="portal" />
  </div>
</template>
