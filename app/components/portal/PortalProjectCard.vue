<script setup lang="ts">
import type { ProjectCard } from '~/types/api';

/**
 * Version 2 project card, for hairline grids (`gap-px bg-line`): a mono header row (number,
 * category), the image under a hairline, a wide title, summary, tag chips and a "View" link.
 * Hover: an accent bar grows along the top edge and the image zooms slightly.
 */
const props = defineProps<{ project: ProjectCard; index?: number; number?: number }>();
const label = computed(() => (props.number !== undefined ? String(props.number).padStart(2, '0') : null));
</script>

<template>
  <article v-reveal="index" class="group relative flex flex-col bg-bg">
    <span class="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />

    <div class="flex items-center justify-between gap-4 border-b border-line px-5 py-3 md:px-6">
      <span class="flex items-center gap-2">
        <span v-if="label" class="hud-label bg-primary px-2 py-0.5 font-bold text-on-primary">{{ label }}</span>
        <span v-if="project.category" class="hud-label truncate text-faint">{{ project.category.name }}</span>
      </span>
      <!-- above the card-wide title link -->
      <span class="relative z-20 flex gap-1">
        <a v-if="project.repoUrl" :href="project.repoUrl" target="_blank" rel="noopener noreferrer" class="p-1 text-muted hover:text-text" aria-label="Source code">
          <Icon name="simple-icons:github" class="size-4" />
        </a>
        <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener noreferrer" class="p-1 text-muted hover:text-text" aria-label="Live demo">
          <Icon name="lucide:external-link" class="size-4" />
        </a>
      </span>
    </div>

    <NuxtLink :to="`/projects/${project.slug}`" class="relative block aspect-[16/10] overflow-hidden border-b border-line bg-sunken" :aria-label="project.title" tabindex="-1">
      <img
        v-if="project.thumbnail"
        :src="project.thumbnail.thumbnailUrl ?? project.thumbnail.url"
        :alt="project.title"
        loading="lazy"
        class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div v-else class="grid size-full place-items-center">
        <Icon name="lucide:code-xml" class="size-12 text-faint" />
      </div>
    </NuxtLink>

    <div class="flex flex-1 flex-col px-5 pt-5 pb-6 md:px-6">
      <h3 class="font-display text-2xl text-text">
        <NuxtLink :to="`/projects/${project.slug}`" class="after:absolute after:inset-0 after:content-['']">{{ project.title }}</NuxtLink>
      </h3>
      <p class="mt-3 line-clamp-3 leading-relaxed text-muted">{{ project.summary }}</p>
      <ul v-if="project.tags.length" class="mt-5 flex flex-wrap gap-1.5">
        <li v-for="tag in project.tags" :key="tag.id" class="chip text-muted">
          <Icon v-if="tag.icon" :name="tag.icon" class="size-3" />{{ tag.name }}
        </li>
      </ul>
      <span class="hud-label mt-auto flex items-center gap-1.5 pt-6 text-muted group-hover:text-text">
        View project <Icon name="lucide:arrow-up-right" class="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </div>
  </article>
</template>
