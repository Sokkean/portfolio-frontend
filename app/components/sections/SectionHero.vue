<script setup lang="ts">
import type { Portal, PortalSection } from '~/types/api';
import type { HeroContent } from '~/utils/hero';

/**
 * Hero in the layout's section style (useSectionStyle); name, title, photo come from Profile, texts from Portal Content.
 *   cards     name + typing line + buttons beside a tilted glass photo tile with floating badges
 *   editorial giant name across the width, small round photo inline, a bottom row under a hairline
 *   compact   short intro: "Hi, I'm …" beside a round photo, typing line, small buttons
 */
const props = defineProps<{
  section: PortalSection<HeroContent>;
  portal: Portal;
}>();

const style = useSectionStyle();
const profile = computed(() => props.portal.profile);
const firstName = computed(() => profile.value.fullName.trim().split(/\s+/)[0]);
const words = computed(() => (props.section.content.typingWords?.length ? props.section.content.typingWords : [profile.value.title]));
const animations = computed(() => props.portal.settings.animations?.enabled !== false && props.portal.activeFeatures.includes('portal_animations'));
const typing = computed(() => animations.value && props.portal.settings.animations?.typingEffect !== false);
/**
 * Entrance: while the intro screen covers the hero, its entrance animations are held on their
 * first frame (paused); the intro bumps this counter on click, which releases them. No re-mount,
 * so nothing is rebuilt or re-decoded at the moment the animation starts.
 */
const replay = useState<number>('hero-replay', () => 0);
/** While the intro screen covers the hero, its particle network is paused (one canvas at a time). */
const introDone = useState<boolean>('intro-done', () => false);
const introCovering = computed(() => props.portal.activeFeatures.includes('portal_intro') && !introDone.value && replay.value === 0);
const hero = shallowRef<HTMLElement | null>(null);
watch(replay, async () => {
  await nextTick();
  const rect = hero.value?.getBoundingClientRect();
  if (rect) window.dispatchEvent(new CustomEvent('particle-burst', { detail: { x: rect.width / 2, y: rect.top + rect.height / 2 } }));
});

/** Mouse depth: name/text, photo and badges move at different depths; the photo tilts. */
usePointerParallax(hero, () => animations.value);

/** First name on one line, the rest on the next, for the big two-line title. */
const nameLines = computed(() => {
  const [first, ...rest] = profile.value.fullName.trim().split(/\s+/);
  return rest.length ? [first, rest.join(' ')] : [first];
});
</script>

<template>
  <section
    id="home"
    ref="hero"
    class="relative flex items-center overflow-hidden"
    :class="[style === 'compact' ? 'pt-32 pb-8 sm:pt-40' : 'min-h-svh pt-28 pb-16', introCovering && 'hero-hold']"
  >
    <!-- The animated background lives in the hero only; it drifts and fades out as the page scrolls (scroll-bg-exit). -->
    <div class="absolute inset-0" :class="animations && 'scroll-bg-exit'">
      <PortalHeroBackground :theme="portal.settings.theme" :animate="animations" :paused="introCovering" fade-bottom />
    </div>

    <!-- Light wave from the center (replays with the entrance) -->
    <div class="hero-wave pointer-events-none absolute top-1/2 left-1/2 size-40 rounded-full" aria-hidden="true" />

    <!-- Compact: short intro beside a round photo -->
    <div v-if="style === 'compact'" class="relative mx-auto w-full max-w-3xl px-4 sm:px-6">
      <div class="flex items-center justify-between gap-6">
        <div class="min-w-0">
          <h1 class="text-4xl font-extrabold tracking-tight text-text sm:text-6xl">
            <span class="block overflow-hidden pb-[0.08em]">
              <span class="h-line block" style="animation-delay: 150ms">Hi, I'm <span class="hero-name">{{ firstName }}</span></span>
            </span>
          </h1>
          <p class="h-rise mt-3 max-w-xl text-base text-muted sm:text-xl" style="animation-delay: 300ms">{{ section.content.description || profile.title }}</p>
        </div>
        <div class="h-pop shrink-0" style="animation-delay: 250ms">
          <img v-if="profile.avatar" :src="profile.avatar.url" :alt="profile.fullName" width="128" height="128" fetchpriority="high" decoding="async" class="size-24 rounded-full border border-border object-cover sm:size-32" />
          <span v-else class="grid size-24 place-items-center rounded-full border border-border bg-surface text-4xl font-extrabold text-primary sm:size-32">{{ profile.fullName.slice(0, 1) }}</span>
        </div>
      </div>
      <p class="h-wipe mt-6 min-h-[1.6em] font-mono text-primary" style="animation-delay: 450ms"><span class="text-muted">&gt;_</span> <PortalTypingText :words="words" :enabled="typing" /></p>
      <div class="mt-6 flex flex-wrap items-center gap-2">
        <PortalHeroButtons :content="section.content" size="sm" :delay="600" />
        <span v-if="profile.availableForHire" class="h-pop ml-1 inline-flex items-center gap-1.5 text-sm text-success" style="animation-delay: 850ms">
          <span class="size-2 animate-pulse rounded-full bg-success" /> Open for work
        </span>
      </div>
    </div>

    <!-- Editorial: typographic hero -->
    <div v-else-if="style === 'editorial'" class="scroll-hero-exit relative mx-auto flex w-full max-w-6xl flex-col px-4 sm:px-6">
      <div class="h-rise flex flex-wrap items-center justify-between gap-3 font-mono text-xs tracking-[0.25em] text-muted uppercase" style="animation-delay: 100ms">
        <span class="flex items-center gap-3 text-primary"><span class="h-px w-10 bg-primary" aria-hidden="true" />{{ section.content.greeting }}</span>
        <span v-if="profile.location">{{ profile.location }}</span>
      </div>
      <h1 class="mt-8 text-[clamp(3.5rem,12vw,10.5rem)] leading-[0.88] font-extrabold tracking-tighter text-text">
        <span v-for="(line, i) in nameLines" :key="i" class="flex items-end gap-[0.15em] overflow-hidden pb-[0.06em]" :class="i === 1 && 'sm:justify-end'">
          <span class="h-line block" :style="{ animationDelay: `${150 + i * 140}ms` }"><span :class="i === nameLines.length - 1 && 'hero-name'">{{ line }}</span></span>
          <!-- a small pill-shaped photo sits inline after the first line -->
          <span v-if="i === 0 && profile.avatar" class="h-pop mb-[0.12em] hidden h-[0.62em] w-[1.1em] shrink-0 overflow-hidden rounded-full border border-primary/50 sm:block" style="animation-delay: 500ms">
            <img :src="profile.avatar.url" :alt="profile.fullName" fetchpriority="high" decoding="async" class="size-full object-cover" />
          </span>
        </span>
      </h1>
      <div class="mt-10 grid gap-8 border-t border-border pt-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p class="h-wipe min-h-[1.6em] font-mono text-lg text-primary" style="animation-delay: 450ms"><span class="text-muted">&gt;_</span> <PortalTypingText :words="words" :enabled="typing" /></p>
          <p class="h-rise mt-3 max-w-xl leading-relaxed text-muted" style="animation-delay: 600ms">{{ section.content.description || profile.bio }}</p>
        </div>
        <div class="flex flex-col gap-4 md:items-end">
          <span v-if="profile.availableForHire" class="h-rise inline-flex items-center gap-2 font-mono text-xs tracking-wider text-success uppercase" style="animation-delay: 700ms">
            <span class="size-2 animate-pulse rounded-full bg-success" /> Open for work
          </span>
          <div class="flex flex-wrap gap-3">
            <PortalHeroButtons :content="section.content" />
          </div>
        </div>
      </div>
    </div>

    <!-- Cards: text beside a tilted glass photo tile -->
    <div v-else class="scroll-hero-exit relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.35fr_1fr]">
      <div class="parallax order-2 lg:order-1" style="--depth: -10">
        <span class="h-slide glass-solid inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-muted">
          <span class="size-2 animate-pulse rounded-full bg-primary" />
          {{ section.content.greeting }}
        </span>

        <h1 class="mt-6 text-6xl leading-[0.95] font-extrabold tracking-tighter text-text sm:text-7xl lg:text-8xl">
          <!-- each line slides up from behind a mask and comes into focus -->
          <span v-for="(line, i) in nameLines" :key="i" class="block overflow-hidden pb-[0.08em]">
            <span class="h-line block" :style="{ animationDelay: `${150 + i * 140}ms` }"><span :class="i === nameLines.length - 1 && 'hero-name'">{{ line }}</span></span>
          </span>
        </h1>

        <p class="h-wipe mt-6 min-h-[1.6em] font-mono text-lg text-primary sm:text-xl" style="animation-delay: 450ms">
          <span class="text-muted">&gt;_</span> <PortalTypingText :words="words" :enabled="typing" />
        </p>

        <p class="h-rise mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg" style="animation-delay: 600ms">
          {{ section.content.description || profile.bio }}
        </p>

        <div class="mt-8 flex flex-wrap gap-3">
          <PortalHeroButtons :content="section.content" />
        </div>
      </div>

      <!-- Photo tile with floating info badges -->
      <div class="order-1 flex justify-center lg:order-2 lg:justify-end">
        <div class="h-flip relative" style="animation-delay: 300ms">
          <div class="glow absolute -inset-24" style="--glow-strength: 35%" aria-hidden="true" />
          <div class="parallax" style="--depth: 16"><div class="tilt">
          <div class="glass-solid glass-highlight relative rotate-2 rounded-[2rem] p-2.5 transition duration-500 hover:rotate-0" :class="animations && 'animate-float'">
            <img
              v-if="profile.avatar"
              :src="profile.avatar.url"
              :alt="profile.fullName"
              width="400"
              height="480"
              fetchpriority="high"
              decoding="async"
              class="aspect-[5/6] w-64 rounded-[1.6rem] object-cover sm:w-72 lg:w-80"
            />
            <div v-else class="grid aspect-[5/6] w-64 place-items-center rounded-[1.6rem] bg-gradient-to-br from-primary/30 to-transparent sm:w-72 lg:w-80">
              <span class="text-8xl font-extrabold text-primary/80">{{ profile.fullName.slice(0, 1) }}</span>
            </div>
          </div>
          </div></div>

          <div v-if="profile.yearsExperience" class="parallax absolute -bottom-5 -left-6 z-10 sm:-left-10" style="--depth: 30"><div class="h-badge glass-solid rounded-2xl px-4 py-3 shadow-xl" style="animation-delay: 1000ms">
            <p class="text-2xl leading-none font-extrabold text-text">{{ profile.yearsExperience }}+</p>
            <p class="mt-1 text-xs text-muted">years of experience</p>
          </div></div>
          <div v-if="profile.availableForHire" class="parallax absolute -top-4 -right-3 z-10 sm:-right-6" style="--depth: 36"><div style="animation-delay: 1150ms" class="h-badge glass-solid flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-success shadow-xl">
            <span class="size-2 animate-pulse rounded-full bg-success" /> Open for work
          </div></div>
        </div>
      </div>
    </div>

    <a v-if="style !== 'compact'" href="#about" class="hero-scroll-hint absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-muted hover:text-text sm:block" aria-label="Scroll down">
      <Icon name="lucide:mouse" class="animate-bounce-soft size-6" />
    </a>
  </section>
</template>

<!-- Not scoped: the h-* entrance classes are also used by PortalHeroButtons. -->
<style>
/* Last name line in the accent gradient (theme tokens only). */
/* ── Hero entrance (plays on load, or when the intro screen is clicked) ── */
.hero-hold :is(.h-line, .h-slide, .h-wipe, .h-rise, .h-pop, .h-flip, .h-badge, .hero-wave, .hero-name) {
  animation-play-state: paused;
}
.h-line { animation: h-line 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
.h-slide { animation: h-slide 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
.h-wipe { animation: h-wipe 0.9s cubic-bezier(0.65, 0, 0.35, 1) both; }
.h-rise { animation: h-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
.h-pop { animation: h-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.h-flip { animation: h-flip 1.1s cubic-bezier(0.22, 1, 0.36, 1) both; transform-style: preserve-3d; }
.h-badge { animation: h-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.hero-wave {
  translate: -50% -50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--color-primary) 45%, transparent) 0%, transparent 70%);
  animation: h-wave 1.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: transform, opacity;
}
@keyframes h-line {
  from { transform: translateY(105%) skewY(6deg); opacity: 0; }
  to { transform: none; opacity: 1; }
}
@keyframes h-slide { from { opacity: 0; transform: translateX(-24px); } to { opacity: 1; transform: none; } }
@keyframes h-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes h-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes h-pop { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: none; } }
@keyframes h-flip {
  from { opacity: 0; transform: perspective(900px) rotateY(-40deg) rotateZ(8deg) scale(0.8); }
  to { opacity: 1; transform: none; }
}
@keyframes h-wave { from { opacity: 0.9; transform: scale(0); } to { opacity: 0; transform: scale(9); } }

.hero-name {
  background: linear-gradient(90deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, var(--color-text)), var(--color-primary));
  background-size: 200% auto;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  /* one sweep only: an endless background animation repaints the huge text every frame */
  animation: shimmer 2.4s ease-out 1 1.2s both;
}
</style>
