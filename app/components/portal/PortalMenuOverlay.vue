<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Full-screen menu: giant numbered links, email and socials on an opaque layer.
 * Used by the Fullscreen layout (all screens) and the Minimal layout (phones).
 */
const props = defineProps<{ portal: Portal }>();
const open = defineModel<boolean>({ required: true });

const route = useRoute();
const { isActive } = useActiveNav(() => props.portal.navbar);
const allowToggle = computed(() => props.portal.settings.theme?.allowToggle !== false);

watch(() => route.fullPath, () => (open.value = false));
watch(open, (o) => (document.body.style.overflow = o ? 'hidden' : ''));
onKeyStroke('Escape', () => (open.value = false));
onBeforeUnmount(() => (document.body.style.overflow = ''));
</script>

<template>
  <Teleport to="body">
    <Transition enter-active-class="transition duration-500 ease-out" enter-from-class="opacity-0" leave-active-class="transition duration-300" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="mx-auto flex h-20 w-full max-w-6xl shrink-0 items-center justify-between px-4 sm:px-6">
          <NuxtLink to="/" class="text-lg font-bold tracking-tight text-text">{{ siteBrand(portal) }}</NuxtLink>
          <div class="flex items-center gap-2">
            <UiThemeToggle v-if="allowToggle" />
            <button type="button" class="glass-solid inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-text hover:text-primary" @click="open = false">
              Close <Icon name="lucide:x" class="size-4" />
            </button>
          </div>
        </div>

        <nav class="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-10 sm:px-6" aria-label="Main">
          <ol>
            <li v-for="(item, i) in portal.navbar" :key="item.id" class="enter border-b border-border first:border-t" :style="{ animationDelay: `${100 + i * 70}ms` }">
              <NuxtLink
                :to="item.href"
                :target="item.targetBlank ? '_blank' : undefined"
                class="group flex items-baseline gap-5 py-4 transition-colors sm:gap-8 sm:py-5"
                :class="isActive(item.href) ? 'text-primary' : 'text-text hover:text-primary'"
                @click="open = false"
              >
                <span class="w-8 font-mono text-sm text-muted">{{ String(i + 1).padStart(2, '0') }}</span>
                <span class="text-4xl font-extrabold tracking-tight transition-transform duration-300 group-hover:translate-x-3 sm:text-6xl lg:text-7xl">{{ item.label }}</span>
                <Icon name="lucide:arrow-up-right" class="ml-auto size-8 self-center opacity-0 transition duration-300 group-hover:opacity-100" aria-hidden="true" />
              </NuxtLink>
            </li>
          </ol>
        </nav>

        <div class="enter mx-auto flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-between gap-4 px-4 pb-8 sm:px-6" style="animation-delay: 450ms">
          <a :href="`mailto:${portal.profile.email}`" class="text-muted transition-colors hover:text-primary">{{ portal.profile.email }}</a>
          <PortalSocialLinks :links="portal.profile.socialLinks" size="sm" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
