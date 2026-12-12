<script setup lang="ts">
import type { Portal, PortalSection } from '~/types/api';

/**
 * About in the layout's section style (useSectionStyle):
 *   cards     bento grid: [ bio 2×2 ][ stat ][ stat ] / [ bio ][ stat ][ open ] / [ socials ][ CV ]
 *   editorial big portrait with an offset frame, lead statement, stats split by hairlines
 *   compact   short intro: round photo + name, bio, stat badges, CV button and socials
 */
const props = defineProps<{
  section: PortalSection<{ label?: string; stats?: { value: string; label: string }[] }>;
  portal: Portal;
}>();
const style = useSectionStyle();
const profile = computed(() => props.portal.profile);
const canDownloadCv = computed(() => !!profile.value.cv && props.portal.activeFeatures.includes('cv_download'));
const stats = computed(() => (props.section.content.stats ?? []).slice(0, 3));
const availability = computed(() => (profile.value.availableForHire ? 'Available for work' : 'Not available now'));
/** The first sentence of the bio is the big lead; the rest reads as normal body text. */
const bio = computed(() => {
  const text = profile.value.bio.trim();
  const m = text.match(/^(.+?[.!?])\s+(.+)$/s);
  return m ? { lead: m[1]!, rest: m[2]! } : { lead: text, rest: '' };
});
const tile = 'glass glass-highlight card-hover rounded-3xl p-6';
</script>

<template>
  <section id="about" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <!-- Cards: bento grid -->
    <div v-if="style === 'cards'" class="grid auto-rows-[minmax(150px,auto)] grid-cols-2 gap-4 lg:grid-cols-4">
      <article v-reveal:zoom :class="[tile, 'col-span-2 flex flex-col gap-5 lg:row-span-2 lg:p-8']">
        <div class="flex items-center gap-3">
          <img v-if="profile.avatar" :src="profile.avatar.url" :alt="profile.fullName" width="48" height="48" loading="lazy" class="size-12 rounded-2xl object-cover ring-2 ring-primary/30" />
          <span v-else class="grid size-12 place-items-center rounded-2xl bg-primary/15 text-lg font-bold text-primary">{{ profile.fullName.slice(0, 1) }}</span>
          <div class="min-w-0">
            <p class="font-bold text-text">{{ profile.fullName }}</p>
            <p class="truncate text-sm text-primary">{{ profile.title }}</p>
          </div>
        </div>
        <div class="space-y-3">
          <p class="text-lg leading-snug font-semibold text-pretty text-text sm:text-xl">{{ bio.lead }}</p>
          <p v-if="bio.rest" class="leading-relaxed text-pretty text-muted">{{ bio.rest }}</p>
        </div>
        <p class="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm text-muted">
          <span v-if="profile.location" class="inline-flex items-center gap-1.5"><Icon name="lucide:map-pin" class="size-4 text-primary" />{{ profile.location }}</span>
          <a :href="`mailto:${profile.email}`" class="inline-flex items-center gap-1.5 hover:text-primary"><Icon name="lucide:mail" class="size-4 text-primary" />{{ profile.email }}</a>
        </p>
      </article>
      <article v-for="(stat, i) in stats" :key="i" v-reveal:zoom="i + 1" :class="[tile, 'flex flex-col justify-end']">
        <p class="text-5xl font-extrabold tracking-tight text-primary"><PortalCounter :value="stat.value" /></p>
        <p class="mt-2 text-sm text-muted">{{ stat.label }}</p>
      </article>
      <article v-reveal:zoom="4" :class="[tile, 'flex flex-col justify-between']">
        <span class="grid size-11 place-items-center rounded-2xl" :class="profile.availableForHire ? 'bg-success/15 text-success' : 'bg-text/8 text-muted'">
          <Icon :name="profile.availableForHire ? 'lucide:circle-check' : 'lucide:circle-pause'" class="size-6" />
        </span>
        <div>
          <p class="font-semibold text-text">{{ availability }}</p>
          <p class="text-sm text-muted">{{ profile.title }}</p>
        </div>
      </article>
      <article v-reveal:zoom="5" :class="[tile, 'col-span-2 flex flex-col justify-between gap-4']">
        <p class="text-sm font-semibold tracking-wider text-muted uppercase">Find me online</p>
        <PortalSocialLinks :links="profile.socialLinks" />
      </article>
      <a v-if="canDownloadCv" v-reveal:zoom="6" href="/api/public/profile/cv" :class="[tile, 'group col-span-2 flex items-center justify-between gap-4 bg-primary/10']">
        <div>
          <p class="text-2xl font-extrabold text-text">Download CV</p>
          <p class="text-sm text-muted">{{ profile.cv?.originalName }}</p>
        </div>
        <span class="grid size-14 place-items-center rounded-2xl bg-primary text-on-primary transition group-hover:translate-y-1"><Icon name="lucide:download" class="size-6" /></span>
      </a>
      <article v-else v-reveal:zoom="6" :class="[tile, 'col-span-2 flex items-center gap-4']">
        <Icon name="lucide:send" class="size-8 text-primary" />
        <p class="text-text">Have a project in mind? <a href="#contact" class="text-primary hover:underline">Let's talk</a></p>
      </article>
    </div>

    <!-- Compact: short intro -->
    <div v-else-if="style === 'compact'" v-reveal class="mx-auto max-w-3xl">
      <div class="flex items-center gap-4">
        <img v-if="profile.avatar" :src="profile.avatar.url" :alt="profile.fullName" width="64" height="64" loading="lazy" class="size-16 rounded-full border border-border object-cover" />
        <span v-else class="grid size-16 place-items-center rounded-full border border-border bg-surface text-2xl font-bold text-primary">{{ profile.fullName.slice(0, 1) }}</span>
        <div class="min-w-0">
          <p class="text-lg font-bold text-text">{{ profile.fullName }}</p>
          <p class="text-sm text-muted">{{ profile.title }}</p>
        </div>
      </div>
      <p class="mt-6 leading-relaxed text-pretty text-muted">
        <span class="text-text">{{ bio.lead }}</span> {{ bio.rest }}
      </p>
      <ul class="mt-6 flex flex-wrap gap-2 text-sm">
        <li v-for="(stat, i) in stats" :key="i" class="rounded-md border border-border bg-surface px-2.5 py-1 text-muted">
          <span class="font-bold text-primary"><PortalCounter :value="stat.value" /></span> {{ stat.label }}
        </li>
        <li class="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-muted">
          <span class="size-1.5 rounded-full" :class="profile.availableForHire ? 'bg-success' : 'bg-muted'" aria-hidden="true" />{{ availability }}
        </li>
      </ul>
      <div class="mt-6 flex flex-wrap items-center gap-3">
        <UiButton v-if="canDownloadCv" href="/api/public/profile/cv" size="sm" icon="lucide:download">Download CV</UiButton>
        <PortalSocialLinks :links="profile.socialLinks" size="sm" />
      </div>
    </div>

    <!-- Editorial: portrait + statement -->
    <div v-else class="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <figure v-reveal:left class="mx-auto w-full max-w-sm lg:max-w-none">
        <div class="group relative mr-4 mb-4">
          <span class="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl border border-primary/50 transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-2" aria-hidden="true" />
          <img v-if="profile.avatar" :src="profile.avatar.url" :alt="profile.fullName" width="480" height="600" loading="lazy" class="relative aspect-4/5 w-full rounded-3xl border border-border object-cover" />
          <span v-else class="relative grid aspect-4/5 w-full place-items-center rounded-3xl border border-border bg-surface text-8xl font-extrabold text-primary">{{ profile.fullName.slice(0, 1) }}</span>
        </div>
        <figcaption class="mt-6 border-t border-border pt-5">
          <p class="text-xl font-bold text-text">{{ profile.fullName }}</p>
          <p class="mt-1 font-mono text-xs tracking-wider text-primary uppercase">{{ profile.title }}</p>
        </figcaption>
      </figure>
      <div v-reveal:right class="flex flex-col">
        <p class="text-2xl leading-snug font-semibold text-pretty text-text sm:text-3xl">{{ bio.lead }}</p>
        <p v-if="bio.rest" class="mt-6 text-lg leading-relaxed text-pretty text-muted">{{ bio.rest }}</p>
        <dl v-if="stats.length" class="mt-10 grid grid-cols-3 divide-x divide-border border-y border-border">
          <div v-for="(stat, i) in stats" :key="i" class="flex flex-col-reverse justify-end gap-1 px-3 py-6 first:pl-0 sm:px-4">
            <dt class="text-xs text-muted sm:text-sm">{{ stat.label }}</dt>
            <dd class="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl"><PortalCounter :value="stat.value" /></dd>
          </div>
        </dl>
        <ul class="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
          <li class="inline-flex items-center gap-2">
            <span class="size-2 rounded-full" :class="profile.availableForHire ? 'animate-pulse bg-success' : 'bg-muted'" aria-hidden="true" />
            <span :class="profile.availableForHire && 'text-success'">{{ availability }}</span>
          </li>
          <li v-if="profile.location" class="inline-flex items-center gap-2"><Icon name="lucide:map-pin" class="size-4 text-primary" />{{ profile.location }}</li>
          <li>
            <a :href="`mailto:${profile.email}`" class="inline-flex items-center gap-2 hover:text-primary"><Icon name="lucide:mail" class="size-4 text-primary" />{{ profile.email }}</a>
          </li>
        </ul>
        <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-auto lg:pt-10">
          <UiButton v-if="canDownloadCv" href="/api/public/profile/cv" size="lg" icon="lucide:download">Download CV</UiButton>
          <UiButton v-else href="#contact" size="lg" icon="lucide:send">Let's talk</UiButton>
          <PortalSocialLinks :links="profile.socialLinks" />
        </div>
      </div>
    </div>
  </section>
</template>
