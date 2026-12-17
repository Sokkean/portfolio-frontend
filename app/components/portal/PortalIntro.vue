<script setup lang="ts">
import type { Portal } from '~/types/api';

/**
 * Intro screen (docs/features/portal/intro.md): only the name over the particle network;
 * clicking it reveals the portal. Shown once per browser session on the home page.
 * The portal is server-rendered underneath (SEO) and the intro is skipped without JavaScript.
 */
const props = defineProps<{ portal: Portal }>();
const emit = defineEmits<{ done: [] }>();

const leaving = ref(false);
/** Tells the hero to replay its entrance as soon as the intro starts leaving. */
const heroReplay = useState<number>('hero-replay', () => 0);
const animate = computed(() => props.portal.settings.animations?.enabled !== false && props.portal.activeFeatures.includes('portal_animations'));
const nameLines = computed(() => {
  const [first, ...rest] = props.portal.profile.fullName.trim().split(/\s+/);
  return rest.length ? [first, rest.join(' ')] : [first];
});

function enter() {
  if (leaving.value) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  leaving.value = true;
  showHero();
  // Start the hero entrance once the intro is mostly gone, so the visitor actually sees it.
  setTimeout(() => heroReplay.value++, reduced || !animate.value ? 0 : 280);
  setTimeout(() => emit('done'), reduced || !animate.value ? 0 : 550);
}

/**
 * Entering always lands on the hero: the browser would otherwise restore the old scroll
 * position of a refresh (or jump to a #section) behind the intro.
 */
function showHero() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
}

onMounted(() => {
  document.body.style.overflow = 'hidden';
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  showHero();
});
onBeforeUnmount(() => (document.body.style.overflow = ''));
useHead({ noscript: [{ innerHTML: '<style>.portal-intro{display:none!important}</style>' }] });
</script>

<template>
  <div class="portal-intro fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-bg transition-opacity duration-500" :class="leaving && 'pointer-events-none opacity-0'">
    <PortalHeroBackground :theme="portal.settings.theme" :animate="animate" />
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--color-bg)_75%)]" aria-hidden="true" />

    <button
      type="button"
      class="group relative flex flex-col items-center gap-8 px-6 text-center outline-none"
      :aria-label="`Enter ${portal.profile.fullName}'s portfolio`"
      @click="enter"
    >
      <span class="glow absolute -inset-40 opacity-70 transition-opacity duration-700 group-hover:opacity-100" style="--glow-strength: 30%" aria-hidden="true" />
      <span
        style="will-change: transform, opacity" class="intro-name relative text-6xl leading-[0.9] font-extrabold tracking-tighter text-text uppercase transition duration-700 sm:text-8xl lg:text-9xl"
        :class="leaving ? 'scale-150 opacity-0' : 'group-hover:scale-[1.03] group-focus-visible:scale-[1.03]'"
      >
        <span v-for="(line, i) in nameLines" :key="i" class="enter block" :style="{ animationDelay: `${150 + i * 150}ms` }"><span :class="i === nameLines.length - 1 && 'hero-name'">{{ line }}</span></span>
      </span>
      <span class="enter relative flex flex-col items-center gap-3 text-sm text-muted transition duration-500" :class="leaving && 'opacity-0'" style="animation-delay: 600ms">
        <span class="font-mono tracking-[0.3em] uppercase">{{ portal.profile.title }}</span>
        <span class="glass-solid inline-flex items-center gap-2 rounded-full px-4 py-2 text-text">
          <Icon name="lucide:mouse-pointer-click" class="animate-bounce-soft size-4 text-primary" /> Click to enter
        </span>
      </span>
    </button>
  </div>
</template>

<style scoped>
.hero-name {
  background: linear-gradient(90deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, var(--color-text)), var(--color-primary));
  background-size: 200% auto;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: shimmer 2.4s ease-out 1 0.4s both;
}
.group:focus-visible .intro-name {
  outline: 2px solid var(--color-primary);
  outline-offset: 12px;
  border-radius: 1rem;
}
</style>
