<script setup lang="ts">
import type { ProjectDetail } from '~/types/api';

definePageMeta({ feature: 'projects' });

const route = useRoute();
const slug = computed(() => String(route.params.slug));
const { data: project, error } = await usePublicData<ProjectDetail | { redirectTo: string }>(
  `project-${slug.value}`,
  () => `/public/projects/${encodeURIComponent(slug.value)}`,
);

if (error.value || !project.value) throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true });
if ('redirectTo' in project.value) await navigateTo(`/projects/${project.value.redirectTo}`, { redirectCode: 301 });

const p = computed(() => project.value as ProjectDetail);
const lightbox = ref<number | null>(null);

await usePageSeo('projects', {
  title: () => p.value?.title,
  description: () => p.value?.summary,
  image: () => p.value?.thumbnail?.url,
});
</script>

<template>
  <article v-if="p && !('redirectTo' in p)" class="relative mx-auto max-w-4xl px-4 pt-36 pb-12 sm:px-6">
    <NuxtLink to="/projects" class="enter mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
      <Icon name="lucide:arrow-left" class="size-4" /> All projects
    </NuxtLink>

    <header class="enter space-y-4" style="animation-delay: 100ms">
      <span v-if="p.category" class="text-xs font-semibold tracking-wide text-primary uppercase">{{ p.category.name }}</span>
      <h1 class="text-3xl font-bold tracking-tight text-text sm:text-5xl">{{ p.title }}</h1>
      <p class="text-lg text-muted">{{ p.summary }}</p>
      <ul class="flex flex-wrap gap-2">
        <li v-for="tag in p.tags" :key="tag.id" class="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm text-muted">
          <Icon v-if="tag.icon" :name="tag.icon" class="size-4" />{{ tag.name }}
        </li>
      </ul>
      <div class="flex flex-wrap gap-3 pt-2">
        <UiButton v-if="p.demoUrl" :href="p.demoUrl" icon="lucide:external-link" icon-position="right">Live demo</UiButton>
        <UiButton v-if="p.repoUrl" :href="p.repoUrl" variant="secondary" icon="simple-icons:github">Source code</UiButton>
      </div>
    </header>

    <div v-if="p.thumbnail" class="enter glass mt-10 overflow-hidden rounded-2xl p-1.5" style="animation-delay: 200ms">
      <img :src="p.thumbnail.url" :alt="p.title" class="w-full rounded-xl" fetchpriority="high" />
    </div>

    <!-- contentHtml is sanitized on the server (renderMarkdown) -->
    <div v-if="p.contentHtml" v-reveal class="prose-content glass mt-10 rounded-2xl p-6 sm:p-8" v-html="p.contentHtml" />

    <PortalShareButtons class="mt-8" :title="p.title" />

    <section v-if="p.images.length" class="mt-10">
      <h2 class="mb-4 text-xl font-semibold text-text">Gallery</h2>
      <div class="grid gap-3 sm:grid-cols-2">
        <button v-for="(img, i) in p.images" :key="img.id" v-reveal="i" class="glass overflow-hidden rounded-xl p-1" @click="lightbox = i">
          <img :src="img.thumbnailUrl ?? img.url" :alt="`${p.title} screenshot ${i + 1}`" loading="lazy" class="aspect-video w-full rounded-lg object-cover transition duration-500 hover:scale-105" />
        </button>
      </div>
    </section>

    <section v-if="p.related.length" class="mt-16">
      <h2 class="mb-6 text-xl font-semibold text-text">Related projects</h2>
      <div class="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        <PortalProjectCard v-for="(r, i) in p.related" :key="r.id" :project="r" :index="i" />
      </div>
    </section>

    <UiModal :model-value="lightbox !== null" size="lg" :title="p.title" @update:model-value="lightbox = null">
      <img v-if="lightbox !== null && p.images[lightbox]" :src="p.images[lightbox]!.url" :alt="p.title" class="w-full rounded-xl" />
      <template #footer>
        <UiButton variant="secondary" icon="lucide:chevron-left" :disabled="!lightbox" @click="lightbox = (lightbox ?? 1) - 1">Prev</UiButton>
        <UiButton variant="secondary" icon="lucide:chevron-right" icon-position="right" :disabled="lightbox === p.images.length - 1" @click="lightbox = (lightbox ?? 0) + 1">Next</UiButton>
      </template>
    </UiModal>
  </article>
</template>
