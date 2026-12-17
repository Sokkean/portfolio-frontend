<script setup lang="ts">
import type { PostDetail } from '~/types/api';

definePageMeta({ feature: 'blog' });

const route = useRoute();
const slug = computed(() => String(route.params.slug));
const { data, error } = await usePublicData<PostDetail | { redirectTo: string }>(`post-${slug.value}`, () => `/public/posts/${encodeURIComponent(slug.value)}`);

if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true });
if ('redirectTo' in data.value) await navigateTo(`/blog/${data.value.redirectTo}`, { redirectCode: 301 });

const post = computed(() => data.value as PostDetail);
await usePageSeo('blog', {
  title: () => post.value?.seoTitle || post.value?.title,
  description: () => post.value?.seoDescription || post.value?.excerpt,
  image: () => post.value?.cover?.url,
});
</script>

<template>
  <article v-if="post && !('redirectTo' in post)" class="relative mx-auto max-w-3xl px-4 pt-36 pb-12 sm:px-6">
    <NuxtLink to="/blog" class="enter mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
      <Icon name="lucide:arrow-left" class="size-4" /> All articles
    </NuxtLink>
    <header class="enter space-y-4" style="animation-delay: 100ms">
      <p class="text-sm text-muted">{{ formatDate(post.publishedAt, { dateStyle: 'long' }) }} · {{ post.readingTime }} min read</p>
      <h1 class="text-3xl font-bold tracking-tight text-text sm:text-5xl">{{ post.title }}</h1>
      <p class="text-lg text-muted">{{ post.excerpt }}</p>
      <ul class="flex flex-wrap gap-2">
        <li v-for="tag in post.tags" :key="tag.id"><NuxtLink :to="`/blog?tag=${tag.slug}`" class="glass rounded-full px-3 py-1 text-sm text-muted hover:text-primary">#{{ tag.name }}</NuxtLink></li>
      </ul>
    </header>
    <img v-if="post.cover" :src="post.cover.url" :alt="post.title" class="enter mt-10 w-full rounded-2xl" style="animation-delay: 200ms" fetchpriority="high" />
    <!-- contentHtml is sanitized on the server (renderMarkdown) -->
    <div v-reveal class="prose-content glass mt-10 rounded-2xl p-6 text-[17px] sm:p-10" v-html="post.contentHtml" />
    <PortalShareButtons class="mt-8" :title="post.title" />
    <section v-if="post.related.length" class="mt-16">
      <h2 class="mb-6 text-xl font-semibold text-text">Related articles</h2>
      <div class="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        <PortalPostCard v-for="(r, i) in post.related" :key="r.id" :post="r" :index="i" />
      </div>
    </section>
  </article>
</template>
