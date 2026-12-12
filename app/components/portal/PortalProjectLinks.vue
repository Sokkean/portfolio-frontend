<script setup lang="ts">
import type { ProjectCard } from '~/types/api';

/** A project's View / Live demo / Code buttons (shared by every section style). `compact` shows small icon links instead. */
defineProps<{ project: ProjectCard; compact?: boolean }>();
</script>

<template>
  <div v-if="compact" class="-ml-3 flex flex-wrap gap-1.5">
    <UiButton :to="`/projects/${project.slug}`" size="sm" variant="ghost" icon="lucide:arrow-right" icon-position="right">View</UiButton>
    <UiButton v-if="project.demoUrl" :href="project.demoUrl" size="sm" variant="ghost" icon="lucide:globe">Website</UiButton>
    <UiButton v-if="project.repoUrl" :href="project.repoUrl" size="sm" variant="ghost" icon="simple-icons:github">Source</UiButton>
  </div>
  <div v-else class="flex flex-wrap gap-2">
    <UiButton :to="`/projects/${project.slug}`" size="sm" icon="lucide:arrow-right" icon-position="right">View project</UiButton>
    <UiButton v-if="project.demoUrl" :href="project.demoUrl" size="sm" variant="secondary" icon="lucide:external-link">Live demo</UiButton>
    <UiButton v-if="project.repoUrl" :href="project.repoUrl" size="sm" variant="ghost" icon="simple-icons:github">Code</UiButton>
  </div>
</template>
