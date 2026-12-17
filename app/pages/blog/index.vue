<script setup lang="ts">
import type { PostCard } from '~/types/api';

definePageMeta({ feature: 'blog' });

const { data: posts } = await usePublicData<PostCard[]>('posts-all', '/public/posts', { query: { limit: 100 } });
const { query, tag, filtered, tags, clear } = useListFilter(posts, (p) => [p.title, p.excerpt, ...p.tags.map((t) => t.name)]);
await usePageSeo('blog', { title: () => 'Blog' });
</script>

<template>
  <section id="all-posts" class="page-top relative pb-24">
    <PortalSectionHeading label="Blog" heading="Articles" subheading="Notes on backend development, databases and architecture." />
    <PortalFilterBar v-if="(posts?.length ?? 0) > 3" v-model:query="query" v-model:tag="tag" :tags="tags" placeholder="Search articles…" />
    <div v-if="filtered.length" class="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      <PortalPostCard v-for="(post, i) in filtered" :key="post.id" :post="post" :index="i % 6" />
    </div>
    <UiEmpty v-else icon="lucide:notebook-pen" :title="posts?.length ? 'No matching articles' : 'No articles yet'">
      <UiButton v-if="posts?.length" variant="secondary" size="sm" @click="clear">Clear filters</UiButton>
    </UiEmpty>
  </section>
</template>
