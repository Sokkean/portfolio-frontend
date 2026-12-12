<script setup lang="ts">
import type { Education } from '~/types/api';

/** Credential and attachment links of an education entry (shared by every section style). */
defineProps<{ item: Education }>();
</script>

<template>
  <div v-if="item.credentialUrl || item.attachment" class="flex flex-wrap gap-5 text-sm">
    <a v-if="item.credentialUrl" :href="item.credentialUrl" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-primary hover:underline">
      <Icon name="lucide:badge-check" class="size-4" /> Credential
    </a>
    <a v-if="item.attachment" :href="item.attachment.url" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-primary hover:underline">
      <Icon name="lucide:file-text" class="size-4" /> View file
    </a>
  </div>
</template>
