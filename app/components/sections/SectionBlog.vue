<script setup lang="ts">
import type { PortalSection, PostCard } from '~/types/api';

defineProps<{ section: PortalSection<{ label?: string; viewAllLabel?: string }> }>();
const { data: posts } = await usePublicData<PostCard[]>('latest-posts', '/public/posts', { query: { limit: 3 } });
</script>

<template>
  <section id="blog" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />
    <div v-if="posts?.length" class="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      <PortalPostCard v-for="(post, i) in posts" :key="post.id" :post="post" :index="i" />
    </div>
    <UiEmpty v-else icon="lucide:notebook-pen" title="Articles coming soon" />
    <div v-reveal class="mt-10 text-center">
      <UiButton to="/blog" variant="secondary" icon="lucide:arrow-right" icon-position="right">{{ section.content.viewAllLabel || 'Read the blog' }}</UiButton>
    </div>
  </section>
</template>
