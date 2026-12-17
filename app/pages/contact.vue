<script setup lang="ts">
const { data: portal } = await usePortal();
const section = computed(() => portal.value?.sections.find((s) => s.key === 'contact'));
await usePageSeo('contact');
</script>

<template>
  <div class="relative pt-12">
    <SectionContact v-if="section && portal" :section="section" :portal="portal" />
  </div>
</template>
