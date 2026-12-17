<script setup lang="ts">
import type { Portal, PortalSection } from '~/types/api';
import type { HeroContent } from '~/utils/hero';

/**
 * Hero in the layout's section style (useSectionStyle); name, title, photo come from Profile, texts from Portal Content.
 *   cards     (version 2) huge wide uppercase wordmark, centered, in a hairline box with corner readouts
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
const year = new Date().getFullYear();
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
    <!-- The animated background is drawn by the default layout, fixed behind every section and page. -->

    <!-- Light wave from the center (replays with the entrance) -->
    <div class="hero-wave pointer-events-none absolute top-1/2 left-1/2 size-40 rounded-full" aria-hidden="true" />

    <!-- Compact: short intro beside a round photo -->
    <div v-if="style === 'compact'" class="relative mx-auto w-full max-w-3xl px-4 sm:px-6">
      <div class="flex items-center justify-between gap-6">
        <div class="min-w-0">
          <h1 class="text-4xl font-extrabold tracking-tight text-text sm:text-6xl">
            <span class="block overflow-hidden pb-[0.08em]">
              <span class="h-line block" style="animation-delay: 150ms">Hi, I'm <span class="hero-name uppercase">{{ firstName }}</span></span>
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
      <h1 class="mt-8 text-[clamp(3.5rem,12vw,10.5rem)] leading-[0.88] font-extrabold tracking-tighter text-text uppercase">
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

    <!--
      Cards (version 2): a hairline box with corner ticks and mono readouts at its corners; inside,
      centered, the name as a huge wide uppercase wordmark, the typing line, text, buttons and a meta row.
    -->
    <template v-else>
      <div class="pointer-events-none absolute inset-x-4 top-16 bottom-6 border border-line sm:inset-x-6 sm:top-20 md:inset-x-10" aria-hidden="true">
        <span class="tick -top-[6px] -left-[6px]" /><span class="tick -top-[6px] -right-[6px]" />
        <span class="tick -bottom-[6px] -left-[6px]" /><span class="tick -right-[6px] -bottom-[6px]" />
        <span class="h-rise hud-label absolute top-3 left-4 text-faint" style="animation-delay: 700ms">{{ firstName }} / Portfolio</span>
        <span class="h-rise hud-label absolute top-3 right-4 hidden text-faint sm:block" style="animation-delay: 760ms">{{ profile.location || profile.title }}</span>
        <span class="h-rise hud-label absolute right-4 bottom-3 hidden text-faint sm:block" style="animation-delay: 820ms">© {{ year }}</span>
      </div>

      <div class="scroll-hero-exit relative mx-auto flex w-full max-w-5xl flex-col items-center px-2 text-center">
        <span class="h-slide chip text-muted">
          <span class="size-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
          {{ section.content.greeting }}
        </span>

        <div class="parallax mt-8 w-full" style="--depth: -8">
          <h1 class="hero-wordmark text-text uppercase">
            <!-- each line slides up from behind a mask and comes into focus -->
            <span v-for="(line, i) in nameLines" :key="i" class="block overflow-hidden pb-[0.04em]">
              <span class="h-line block" :style="{ animationDelay: `${150 + i * 140}ms` }"><span :class="i === nameLines.length - 1 && 'hero-name'">{{ line }}</span></span>
            </span>
          </h1>
        </div>

        <p class="h-wipe mt-8 min-h-[1.6em] font-mono text-base text-primary sm:text-lg" style="animation-delay: 450ms">
          <span class="text-faint">&gt;_</span> <PortalTypingText :words="words" :enabled="typing" />
        </p>

        <p class="h-rise mt-4 max-w-xl leading-relaxed text-muted sm:text-lg" style="animation-delay: 600ms">
          {{ section.content.description || profile.bio }}
        </p>

        <div class="mt-9 flex flex-wrap justify-center gap-3">
          <PortalHeroButtons :content="section.content" />
        </div>

        <!-- meta row: photo · experience · availability -->
        <div class="h-rise mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 hud-label text-muted" style="animation-delay: 900ms">
          <img v-if="profile.avatar" :src="profile.avatar.url" :alt="profile.fullName" width="40" height="40" fetchpriority="high" decoding="async" class="size-10 border border-line object-cover" />
          <span v-if="profile.yearsExperience">{{ profile.yearsExperience }}+ years experience</span>
          <span v-if="profile.yearsExperience && profile.availableForHire" class="text-faint" aria-hidden="true">·</span>
          <span v-if="profile.availableForHire" class="inline-flex items-center gap-2 text-success"><span class="size-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" /> Open for work</span>
        </div>
      </div>

      <a href="#about" class="hero-scroll-hint hud-label absolute bottom-9 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-muted hover:text-text sm:flex md:left-14 md:translate-x-0" aria-label="Scroll down">
        <Icon name="lucide:arrow-down" class="animate-bounce-soft size-3.5" /> Scroll
      </a>
    </template>

    <a v-if="style === 'editorial'" href="#about" class="hero-scroll-hint absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-muted hover:text-text sm:block" aria-label="Scroll down">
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

/* Version 2 wordmark: Archivo at its widest, sized to the frame. */
.hero-wordmark {
  font-weight: 760;
  font-stretch: 125%;
  font-size: clamp(3rem, 11.5vw, 9.5rem);
  line-height: 0.9;
  letter-spacing: -0.035em;
}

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
