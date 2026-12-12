<script setup lang="ts">
import type { PortalSection, Testimonial } from '~/types/api';

/** Carousel: auto-slides every 5 s, pauses on hover, swipe/arrows to move (docs/features/testimonials.md). */
defineProps<{ section: PortalSection<{ label?: string }> }>();
const { data: items } = await usePublicData<Testimonial[]>('testimonials', '/public/testimonials');

const index = ref(0);
const paused = ref(false);
const count = computed(() => items.value?.length ?? 0);
const go = (delta: number) => (index.value = (index.value + delta + count.value) % Math.max(count.value, 1));

useIntervalFn(() => {
  if (!paused.value && count.value > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) go(1);
}, 5000);

const initials = (name: string) => name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
let touchX = 0;
</script>

<template>
  <section id="testimonials" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />
    <div
      v-if="count"
      v-reveal:zoom
      class="glass glass-highlight relative overflow-hidden rounded-3xl p-8 sm:p-10"
      @mouseenter="paused = true"
      @mouseleave="paused = false"
      @touchstart.passive="touchX = $event.touches[0]?.clientX ?? 0"
      @touchend="(e) => Math.abs((e.changedTouches[0]?.clientX ?? 0) - touchX) > 40 && go((e.changedTouches[0]?.clientX ?? 0) < touchX ? 1 : -1)"
    >
      <Icon name="lucide:quote" class="absolute top-6 right-8 size-16 text-primary/15" />
      <Transition mode="out-in" enter-active-class="transition duration-500" enter-from-class="opacity-0 translate-x-6" leave-active-class="transition duration-300" leave-to-class="opacity-0 -translate-x-6">
        <figure v-if="items?.[index]" :key="items[index]!.id" class="space-y-6">
          <div class="flex gap-1 text-primary" :aria-label="`${items[index]!.rating} of 5 stars`">
            <Icon v-for="n in 5" :key="n" :name="n <= items[index]!.rating ? 'lucide:star' : 'lucide:star-off'" class="size-5" />
          </div>
          <blockquote class="text-lg leading-relaxed text-text sm:text-xl">“{{ items[index]!.content }}”</blockquote>
          <figcaption class="flex items-center gap-3">
            <img v-if="items[index]!.avatar" :src="items[index]!.avatar!.thumbnailUrl ?? items[index]!.avatar!.url" :alt="items[index]!.name" class="size-12 rounded-full object-cover" />
            <span v-else class="grid size-12 place-items-center rounded-full bg-primary/15 font-semibold text-primary">{{ initials(items[index]!.name) }}</span>
            <span>
              <span class="block font-semibold text-text">{{ items[index]!.name }}</span>
              <span class="block text-sm text-muted">{{ [items[index]!.position, items[index]!.company].filter(Boolean).join(' · ') }}</span>
            </span>
          </figcaption>
        </figure>
      </Transition>
      <div v-if="count > 1" class="mt-8 flex items-center justify-between">
        <div class="flex gap-2">
          <button v-for="(t, i) in items" :key="t.id" class="h-2 rounded-full transition-all" :class="i === index ? 'w-6 bg-primary' : 'w-2 bg-text/20'" :aria-label="`Show testimonial ${i + 1}`" @click="index = i" />
        </div>
        <div class="flex gap-2">
          <button class="glass-solid grid size-10 place-items-center rounded-full text-text hover:text-primary" aria-label="Previous" @click="go(-1)"><Icon name="lucide:chevron-left" class="size-5" /></button>
          <button class="glass-solid grid size-10 place-items-center rounded-full text-text hover:text-primary" aria-label="Next" @click="go(1)"><Icon name="lucide:chevron-right" class="size-5" /></button>
        </div>
      </div>
    </div>
  </section>
</template>
