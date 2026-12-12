<script setup lang="ts">
import type { Portal, PortalSection } from '~/types/api';

/**
 * Contact in the layout's section style (useSectionStyle):
 *   cards     glass info card (email, phone, location, socials) beside the form
 *   editorial availability + big email link and hairline detail rows beside the form
 *   compact   centered: availability, email button and socials, then the form
 */
const props = defineProps<{
  section: PortalSection<{ label?: string; availability?: string; successMessage?: string }>;
  portal: Portal;
}>();
const style = useSectionStyle();
const profile = computed(() => props.portal.profile);
const formActive = computed(() => props.portal.activeFeatures.includes('contact_form'));
const iconBox = 'grid size-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary transition group-hover:scale-110';
</script>

<template>
  <section id="contact" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <!-- Compact: centered -->
    <div v-if="style === 'compact'" class="mx-auto max-w-xl">
      <div v-reveal class="flex flex-col items-center gap-4 text-center">
        <UiBadge v-if="section.content.availability" color="success"><span class="size-2 animate-pulse rounded-full bg-success" /> {{ section.content.availability }}</UiBadge>
        <UiButton :href="`mailto:${profile.email}`" variant="secondary" icon="lucide:mail">{{ profile.email }}</UiButton>
        <PortalSocialLinks :links="profile.socialLinks" size="sm" />
      </div>
      <div v-reveal="1" class="mt-10">
        <PortalContactForm v-if="formActive" :success-message="section.content.successMessage" />
      </div>
    </div>

    <div v-else class="grid" :class="style === 'cards' ? 'gap-6 lg:grid-cols-[1fr_1.5fr]' : 'gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16'">
      <!-- Cards: glass info card -->
      <div v-if="style === 'cards'" v-reveal:left class="glass glass-highlight space-y-6 rounded-2xl p-6 sm:p-8">
        <UiBadge v-if="section.content.availability" color="success"><span class="size-2 animate-pulse rounded-full bg-success" /> {{ section.content.availability }}</UiBadge>
        <ul class="space-y-4 text-sm">
          <li>
            <a :href="`mailto:${profile.email}`" class="group flex items-center gap-3 text-text"><span :class="iconBox"><Icon name="lucide:mail" class="size-5" /></span>{{ profile.email }}</a>
          </li>
          <li v-if="profile.phone">
            <a :href="`tel:${profile.phone}`" class="group flex items-center gap-3 text-text"><span :class="iconBox"><Icon name="lucide:phone" class="size-5" /></span>{{ profile.phone }}</a>
          </li>
          <li v-if="profile.location" class="flex items-center gap-3 text-text">
            <span :class="iconBox"><Icon name="lucide:map-pin" class="size-5" /></span>{{ profile.location }}
          </li>
        </ul>
        <PortalSocialLinks :links="profile.socialLinks" />
      </div>

      <!-- Editorial: big email + detail rows -->
      <div v-else v-reveal:left class="flex flex-col">
        <p v-if="section.content.availability" class="flex items-center gap-2.5 font-mono text-xs tracking-wider text-success uppercase">
          <span class="size-2 animate-pulse rounded-full bg-success" aria-hidden="true" />{{ section.content.availability }}
        </p>
        <a :href="`mailto:${profile.email}`" class="group mt-6 inline-block self-start text-2xl font-bold tracking-tight break-all text-text sm:text-3xl">
          <span class="relative">
            {{ profile.email }}
            <span class="absolute -bottom-1 left-0 h-0.5 w-full origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
          </span>
          <Icon name="lucide:arrow-up-right" class="ml-1 inline-block size-7 align-[-0.15em] text-primary transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
        </a>
        <dl class="mt-10 border-b border-border text-sm">
          <div v-if="profile.phone" class="flex items-center justify-between gap-6 border-t border-border py-5">
            <dt class="font-mono text-xs tracking-wider text-muted uppercase">Phone</dt>
            <dd><a :href="`tel:${profile.phone}`" class="text-text transition-colors hover:text-primary">{{ profile.phone }}</a></dd>
          </div>
          <div v-if="profile.location" class="flex items-center justify-between gap-6 border-t border-border py-5">
            <dt class="font-mono text-xs tracking-wider text-muted uppercase">Location</dt>
            <dd class="text-right text-text">{{ profile.location }}</dd>
          </div>
          <div v-if="profile.socialLinks.length" class="flex items-center justify-between gap-6 border-t border-border py-5">
            <dt class="font-mono text-xs tracking-wider text-muted uppercase">Elsewhere</dt>
            <dd><PortalSocialLinks :links="profile.socialLinks" size="sm" /></dd>
          </div>
        </dl>
      </div>

      <div v-reveal:right="1">
        <PortalContactForm v-if="formActive" :success-message="section.content.successMessage" />
        <UiEmpty v-else icon="lucide:mail" title="Email me directly" :text="profile.email" />
      </div>
    </div>
  </section>
</template>
