<script setup lang="ts">
import type { PostCard } from '~/types/api';

/**
 * Version 2 article card, for hairline grids (`gap-px bg-line`): mono date row, cover under a
 * hairline, wide title, excerpt, tag chips. Hover: accent bar along the top, slight cover zoom.
 */
defineProps<{ post: PostCard; index?: number }>();
</script>

<template>
  <article v-reveal="index" class="group relative flex flex-col bg-bg">
    <span class="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
    <div class="hud-label flex items-center justify-between gap-4 border-b border-line px-5 py-3 text-faint md:px-6">
      <span>{{ formatDate(post.publishedAt) }}</span>
      <span>{{ post.readingTime }} min read</span>
    </div>
    <NuxtLink :to="`/blog/${post.slug}`" class="relative block aspect-[16/9] overflow-hidden border-b border-line bg-sunken" :aria-label="post.title" tabindex="-1">
      <img v-if="post.cover" :src="post.cover.thumbnailUrl ?? post.cover.url" :alt="post.title" loading="lazy" class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      <div v-else class="grid size-full place-items-center">
        <Icon name="lucide:notebook-pen" class="size-10 text-faint" />
      </div>
    </NuxtLink>
    <div class="flex flex-1 flex-col px-5 pt-5 pb-6 md:px-6">
      <h3 class="font-display text-xl text-text">
        <NuxtLink :to="`/blog/${post.slug}`" class="after:absolute after:inset-0 after:content-['']">{{ post.title }}</NuxtLink>
      </h3>
      <p class="mt-3 line-clamp-3 leading-relaxed text-muted">{{ post.excerpt }}</p>
      <ul v-if="post.tags.length" class="mt-5 flex flex-wrap gap-1.5">
        <li v-for="tag in post.tags" :key="tag.id" class="chip text-muted">#{{ tag.name }}</li>
      </ul>
      <span class="hud-label mt-auto flex items-center gap-1.5 pt-6 text-muted group-hover:text-text">
        Read article <Icon name="lucide:arrow-up-right" class="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </div>
  </article>
</template>
