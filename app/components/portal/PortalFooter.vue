<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Version 2 footer: a hairline grid of four cells (who · navigate · connect · contact), a mono
 * bottom bar, and the name as a huge faded wordmark. All text comes from Profile / Portal Content.
 */
const props = defineProps<{ portal: Portal }>();
const year = new Date().getFullYear();
const profile = computed(() => props.portal.profile);
</script>

<template>
  <footer class="relative border-t border-line">
    <span class="tick -top-[6px] -left-[6px]" aria-hidden="true" /><span class="tick -top-[6px] -right-[6px]" aria-hidden="true" />

    <div class="grid gap-px bg-line md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
      <!-- Who -->
      <div class="bg-bg p-6 md:p-10">
        <p class="font-display text-3xl text-text uppercase">{{ profile.fullName }}</p>
        <p class="hud-label mt-2 text-primary">{{ profile.title }}</p>
        <p v-if="portal.footer.text" class="mt-5 max-w-sm leading-relaxed text-muted">{{ portal.footer.text }}</p>
        <p v-if="profile.availableForHire" class="hud-label mt-6 inline-flex items-center gap-2 text-success">
          <span class="size-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" /> Open for work
        </p>
      </div>

      <!-- Navigate -->
      <nav class="bg-bg p-6 md:p-10" aria-label="Footer">
        <p class="hud-label text-faint">Navigate</p>
        <ul class="mt-5 flex flex-col gap-2.5">
          <li v-for="item in portal.navbar" :key="item.id">
            <NuxtLink :to="item.href" class="group inline-flex items-center gap-2 text-muted transition-colors hover:text-text">
              {{ item.label }}
              <Icon name="lucide:arrow-up-right" class="size-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <!-- Connect -->
      <div class="bg-bg p-6 md:p-10">
        <p class="hud-label text-faint">Connect</p>
        <div class="mt-5">
          <PortalSocialLinks :links="profile.socialLinks" size="sm" />
        </div>
        <p v-if="profile.location" class="mt-5 flex items-center gap-2 text-sm text-muted">
          <Icon name="lucide:map-pin" class="size-4" /> {{ profile.location }}
        </p>
      </div>

      <!-- Contact -->
      <div class="flex flex-col gap-3 bg-bg p-6 md:p-10">
        <p class="hud-label text-faint">Contact</p>
        <a :href="`mailto:${profile.email}`" class="mt-2 break-all text-text underline decoration-line underline-offset-4 hover:decoration-text">{{ profile.email }}</a>
        <div class="mt-auto flex flex-wrap gap-2 pt-4">
          <UiButton :href="`mailto:${profile.email}`" size="sm" icon="lucide:mail">Email me</UiButton>
          <UiButton v-if="profile.cv" href="/api/public/profile/cv" size="sm" variant="secondary" icon="lucide:download">CV</UiButton>
        </div>
      </div>
    </div>

    <div class="hud-label flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4 text-faint md:px-10">
      <span>© {{ year }} {{ profile.fullName }}<template v-if="portal.footer.copyright"> · {{ portal.footer.copyright }}</template></span>
      <a href="#" class="inline-flex items-center gap-1.5 hover:text-text">Back to top <Icon name="lucide:arrow-up" class="size-3.5" /></a>
    </div>

    <!-- Huge faded wordmark -->
    <div class="overflow-hidden border-t border-line" aria-hidden="true">
      <p class="footer-name pointer-events-none text-center whitespace-nowrap uppercase select-none">{{ profile.fullName }}</p>
    </div>
  </footer>
</template>

<style scoped>
.footer-name {
  font-weight: 760;
  font-stretch: 125%;
  font-size: clamp(3rem, 10vw, 8.5rem);
  line-height: 0.85;
  letter-spacing: -0.04em;
  margin-bottom: -0.1em;
  padding-top: 0.15em;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--color-text) 16%, transparent), transparent 90%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}
</style>
