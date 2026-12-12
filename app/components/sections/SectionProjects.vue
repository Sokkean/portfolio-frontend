<script setup lang="ts">
import type { PortalSection, ProjectCard } from '~/types/api';

/**
 * Featured projects in the layout's section style (useSectionStyle):
 *   cards     large glass showcase cards (image beside the text when the project has one)
 *   editorial numbered hairline rows, thumbnail on the right when there is one
 *   compact   two-column grid of small cards with stack badges
 */
defineProps<{ section: PortalSection<{ label?: string; viewAllLabel?: string }> }>();
const style = useSectionStyle();
/** Showcase cards slide in from alternating sides. */
const side = (i: number) => (i % 2 ? 'right' : 'left');
const { data: projects } = await usePublicData<ProjectCard[]>('featured-projects', '/public/projects', {
  query: { featured: 'true', limit: 6 },
});
const number = (i: number) => String(i + 1).padStart(2, '0');
</script>

<template>
  <section id="projects" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <template v-if="projects?.length">
      <!-- Cards: showcase -->
      <div v-if="style === 'cards'" class="space-y-6">
        <article
          v-for="(project, i) in projects"
          :key="project.id"
          v-reveal:[side(i)]
          class="group glass glass-highlight grid items-center gap-6 overflow-hidden rounded-3xl p-6 transition duration-300 hover:border-primary/40 sm:p-8"
          :class="project.thumbnail && 'lg:grid-cols-2 lg:gap-10'"
        >
          <NuxtLink
            v-if="project.thumbnail"
            :to="`/projects/${project.slug}`"
            class="relative block aspect-16/10 overflow-hidden rounded-2xl"
            :class="i % 2 === 1 && 'lg:order-2'"
            :aria-label="project.title"
          >
            <img :src="project.thumbnail.url" :alt="project.title" loading="lazy" class="scroll-parallax size-full object-cover transition duration-700 group-hover:scale-105" />
          </NuxtLink>
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <span class="font-mono text-5xl font-extrabold text-primary/25">{{ number(i) }}</span>
              <span v-if="project.category" class="glass rounded-full px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">{{ project.category.name }}</span>
            </div>
            <h3 class="text-3xl font-extrabold tracking-tight text-text">
              <NuxtLink :to="`/projects/${project.slug}`" class="hover:text-primary">{{ project.title }}</NuxtLink>
            </h3>
            <p class="max-w-3xl text-muted">{{ project.summary }}</p>
            <ul class="flex flex-wrap gap-2">
              <li v-for="tag in project.tags" :key="tag.id" class="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm text-muted">
                <Icon v-if="tag.icon" :name="tag.icon" class="size-4" />{{ tag.name }}
              </li>
            </ul>
            <PortalProjectLinks :project="project" class="pt-2" />
          </div>
        </article>
      </div>

      <!-- Compact: two-column grid -->
      <div v-else-if="style === 'compact'" class="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        <article
          v-for="(project, i) in projects"
          :key="project.id"
          v-reveal="i"
          class="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:border-primary/50"
        >
          <NuxtLink v-if="project.thumbnail" :to="`/projects/${project.slug}`" class="block aspect-16/9 overflow-hidden" :aria-label="project.title" tabindex="-1">
            <img :src="project.thumbnail.thumbnailUrl ?? project.thumbnail.url" :alt="project.title" loading="lazy" class="size-full object-cover transition duration-500 group-hover:scale-105" />
          </NuxtLink>
          <div class="flex flex-1 flex-col gap-2 p-4">
            <p v-if="project.category" class="text-xs text-muted">{{ project.category.name }}</p>
            <h3 class="font-semibold text-text">
              <NuxtLink :to="`/projects/${project.slug}`" class="hover:text-primary">{{ project.title }}</NuxtLink>
            </h3>
            <p class="line-clamp-3 text-sm text-muted">{{ project.summary }}</p>
            <ul v-if="project.tags.length" class="mt-auto flex flex-wrap gap-1 pt-2">
              <li v-for="tag in project.tags" :key="tag.id" class="rounded-md bg-text/8 px-1.5 py-0.5 text-[11px] font-medium text-text">{{ tag.name }}</li>
            </ul>
            <PortalProjectLinks :project="project" compact class="pt-2" />
          </div>
        </article>
      </div>

      <!-- Editorial: numbered rows -->
      <ol v-else class="border-b border-border">
        <PortalListRow v-for="(project, i) in projects" :key="project.id" :index="i">
          <template #aside>
            <span class="block font-mono text-5xl font-extrabold tracking-tight text-primary/30 transition-colors duration-300 group-hover:text-primary">{{ number(i) }}</span>
            <span v-if="project.category" class="mt-2 block text-primary">{{ project.category.name }}</span>
          </template>
          <div class="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div class="min-w-0">
              <h3 class="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
                <NuxtLink :to="`/projects/${project.slug}`" class="transition-colors hover:text-primary">
                  {{ project.title }}
                  <Icon name="lucide:arrow-up-right" class="ml-2 inline-block size-7 align-[-0.1em] text-primary transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                </NuxtLink>
              </h3>
              <p class="mt-3 max-w-2xl text-lg text-muted">{{ project.summary }}</p>
              <ul v-if="project.tags.length" class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-text">
                <li v-for="tag in project.tags" :key="tag.id" class="inline-flex items-center gap-2">
                  <Icon :name="tag.icon || 'lucide:hash'" class="size-4" aria-hidden="true" />{{ tag.name }}
                </li>
              </ul>
              <PortalProjectLinks :project="project" class="mt-6" />
            </div>
            <NuxtLink
              v-if="project.thumbnail"
              :to="`/projects/${project.slug}`"
              class="block aspect-16/10 w-full overflow-hidden rounded-2xl border border-border lg:w-80"
              :aria-label="project.title"
              tabindex="-1"
            >
              <img :src="project.thumbnail.thumbnailUrl ?? project.thumbnail.url" :alt="project.title" loading="lazy" class="size-full object-cover transition duration-700 group-hover:scale-105" />
            </NuxtLink>
          </div>
        </PortalListRow>
      </ol>
    </template>
    <UiEmpty v-else icon="lucide:folder-open" title="Projects coming soon" />

    <div v-reveal class="mt-12 flex justify-center">
      <UiButton to="/projects" variant="secondary" :size="style === 'compact' ? 'md' : 'lg'" icon="lucide:arrow-right" icon-position="right">
        {{ section.content.viewAllLabel || 'View all projects' }}
      </UiButton>
    </div>
  </section>
</template>
