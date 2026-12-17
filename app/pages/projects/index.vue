<script setup lang="ts">
import type { ProjectCard } from '~/types/api';

definePageMeta({ feature: 'projects' });

const { data: projects } = await usePublicData<ProjectCard[]>('projects-all', '/public/projects', { query: { limit: 100 } });
const { query, tag, filtered, tags, clear } = useListFilter(projects, (p) => [p.title, p.summary, ...p.tags.map((t) => t.name)]);
await usePageSeo('projects');
</script>

<template>
  <div class="relative mx-auto max-w-6xl px-4 pt-36 pb-12 sm:px-6">
    <PortalSectionHeading label="Portfolio" heading="All Projects" subheading="Things I have designed, built and shipped." />
    <PortalFilterBar v-if="(projects?.length ?? 0) > 3" v-model:query="query" v-model:tag="tag" :tags="tags" placeholder="Search projects…" />
    <TransitionGroup v-if="filtered.length" tag="div" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" move-class="transition duration-300" enter-active-class="transition duration-300" enter-from-class="opacity-0 scale-95">
      <PortalProjectCard v-for="(project, i) in filtered" :key="project.id" :project="project" :index="i % 6" />
    </TransitionGroup>
    <UiEmpty v-else icon="lucide:folder-open" :title="projects?.length ? 'No matching projects' : 'No projects yet'">
      <UiButton v-if="projects?.length" variant="secondary" size="sm" @click="clear">Clear filters</UiButton>
    </UiEmpty>
  </div>
</template>
