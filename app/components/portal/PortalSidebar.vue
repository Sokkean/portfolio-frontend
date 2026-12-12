<script setup lang="ts">
import type { Portal } from '~/types/api';
import type { HeroContent } from '~/utils/hero';

/**
 * Sidebar layout (Settings → Theme → Layout: Sidebar), large screens only: a sticky left column
 * with who you are, the menu (section in view highlighted) and links; the content scrolls on the
 * right. Everything comes from Profile and Portal Content (single source of truth).
 */
const props = defineProps<{ portal: Portal }>();

const profile = computed(() => props.portal.profile);
const hero = computed(() => props.portal.sections.find((s) => s.key === 'hero')?.content as HeroContent | undefined);
const buttons = computed(() => heroButtons(hero.value));
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);
const { isActive } = useActiveNav(() => props.portal.navbar);
</script>

<template>
  <aside class="sticky top-0 h-screen flex-col justify-between overflow-y-auto py-14 pr-6 pl-10 xl:pl-16">
    <div class="enter">
      <!-- Who -->
      <NuxtLink to="/" class="inline-flex items-center gap-4">
        <img
          v-if="profile.avatar"
          :src="profile.avatar.thumbnailUrl ?? profile.avatar.url"
          :alt="profile.fullName"
          width="64"
          height="64"
          class="size-16 rounded-2xl object-cover ring-2 ring-primary/40"
        />
        <span v-if="profile.availableForHire" class="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
          <span class="size-2 animate-pulse rounded-full bg-success" /> Open for work
        </span>
      </NuxtLink>
      <p class="mt-6 text-4xl leading-tight font-extrabold tracking-tight text-text xl:text-5xl">{{ profile.fullName }}</p>
      <p class="mt-3 font-mono text-base text-primary">{{ profile.title }}</p>
      <p class="mt-4 max-w-sm leading-relaxed text-muted">{{ hero?.description || profile.bio }}</p>

      <!-- Menu: the active line grows -->
      <nav class="mt-10" aria-label="Main">
        <ul class="space-y-1">
          <li v-for="item in portal.navbar" :key="item.id">
            <NuxtLink
              :to="item.href"
              :target="item.targetBlank ? '_blank' : undefined"
              class="group flex items-center gap-4 py-2 text-sm font-semibold tracking-widest uppercase transition"
              :class="isActive(item.href) ? 'text-text' : 'text-muted hover:text-text'"
            >
              <span
                class="h-px bg-current transition-all duration-300 motion-reduce:transition-none"
                :class="isActive(item.href) ? 'w-16 bg-primary' : 'w-8 group-hover:w-16'"
              />
              {{ item.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div v-if="buttons.length" class="mt-10 flex flex-wrap gap-3">
        <UiButton
          v-for="b in buttons"
          :key="b.href"
          :to="isExternal(b.href) ? undefined : b.href"
          :href="isExternal(b.href) ? b.href : undefined"
          :variant="b.variant"
          :icon="b.icon"
          :icon-position="b.iconPosition"
        >
          {{ b.label }}
        </UiButton>
      </div>
    </div>

    <div class="mt-10 flex items-center gap-3">
      <PortalSocialLinks :links="profile.socialLinks" size="sm" />
      <UiThemeToggle v-if="allowToggle" class="ml-auto" />
    </div>
  </aside>
</template>
