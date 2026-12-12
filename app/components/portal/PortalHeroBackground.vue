<script setup lang="ts">
import type { HeroBackground, ThemeSettings } from '~/types/api';

/**
 * Hero / intro background in the style the admin picked (Settings → Theme → Hero background,
 * docs/features/theme.md). Canvas styles reuse PortalParticleNetwork; the CSS styles animate
 * only transform (no blur, no mask) and pause with the hero. Grid / dots get a soft spotlight
 * that follows the mouse through the hero's --mx / --my (usePointerParallax).
 */
const props = defineProps<{
  theme?: ThemeSettings;
  animate?: boolean;
  paused?: boolean;
  fadeBottom?: boolean;
}>();

const style = computed<HeroBackground>(() => props.theme?.background ?? 'particles');
const moving = computed(() => props.animate !== false);

/** Dot matrix pulses: where each ring starts and when (staggered so one is always spreading). */
const pulses = [
  { top: '35%', left: '30%', delay: 0 },
  { top: '60%', left: '70%', delay: 3 },
  { top: '25%', left: '75%', delay: 6 },
];

/**
 * Grid beams: which grid line (index × cell size), how long one run takes and when it starts.
 * Fixed values (no Math.random) so the server and client render the same markup.
 */
const beams = {
  x: [
    { line: 3, duration: 7, delay: 0 },
    { line: 7, duration: 9, delay: 3.5 },
    { line: 11, duration: 8, delay: 1.5 },
    { line: 15, duration: 10, delay: 5 },
  ],
  y: [
    { line: 4, duration: 8, delay: 2 },
    { line: 10, duration: 10, delay: 6 },
    { line: 17, duration: 7, delay: 0.8 },
    { line: 25, duration: 9, delay: 4.2 },
    { line: 31, duration: 8, delay: 7 },
  ],
};
</script>

<template>
  <PortalParticleNetwork
    v-if="style === 'particles' || style === 'stars'"
    :settings="theme?.particles"
    :animate="animate"
    :paused="paused"
    :fade-bottom="fadeBottom"
    :links="style === 'particles'"
  />

  <div
    v-else-if="style !== 'none'"
    aria-hidden="true"
    class="hero-bg pointer-events-none absolute inset-0 overflow-hidden"
    :class="[!moving && 'is-still', paused && 'is-paused']"
  >
    <!-- Aurora: large accent glows drifting slowly -->
    <template v-if="style === 'aurora'">
      <div class="glow aurora absolute -top-1/4 -left-1/4 size-[60rem]" style="--glow-strength: 34%; animation-duration: 18s" />
      <div class="glow aurora absolute top-1/4 -right-1/4 size-[54rem]" style="--glow: color-mix(in srgb, var(--color-primary) 50%, var(--color-success)); --glow-strength: 22%; animation-duration: 24s; animation-direction: reverse" />
      <div class="glow aurora absolute -bottom-1/3 left-1/4 size-[50rem]" style="--glow: color-mix(in srgb, var(--color-primary) 60%, var(--color-text)); --glow-strength: 20%; animation-duration: 30s" />
    </template>

    <!-- Soft gradient: calm glows that slowly breathe (grow / shrink) and sway -->
    <template v-else-if="style === 'gradient'">
      <div class="absolute -top-1/3 left-1/2 size-[64rem] -translate-x-1/2">
        <div class="glow breathe size-full" style="--glow-strength: 30%; animation-duration: 14s" />
      </div>
      <div class="absolute -right-1/4 -bottom-1/2 size-[48rem]">
        <div class="glow breathe size-full" style="--glow: color-mix(in srgb, var(--color-primary) 55%, var(--color-text)); --glow-strength: 16%; animation-duration: 18s; animation-delay: -7s" />
      </div>
    </template>

    <!-- Grid lines / dot matrix: a slowly moving pattern, edges faded, mouse spotlight -->
    <template v-else>
      <div class="glow spotlight absolute top-1/2 left-1/2 size-[44rem]" style="--glow-strength: 26%" />
      <div class="pattern absolute -inset-16" :class="style === 'grid' ? 'pattern-grid' : 'pattern-dots'">
        <!-- Grid: light beams running along the lines (inside the pattern, so they move with it) -->
        <template v-if="style === 'grid'">
          <span v-for="b in beams.x" :key="`x${b.line}`" class="beam-track beam-x" :style="{ top: `calc(var(--cell) * ${b.line})` }">
            <span class="beam" :style="{ animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }" />
          </span>
          <span v-for="b in beams.y" :key="`y${b.line}`" class="beam-track beam-y" :style="{ left: `calc(var(--cell) * ${b.line})` }">
            <span class="beam" :style="{ animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }" />
          </span>
        </template>
        <!-- Dots: soft pulse rings spreading over the dots, one after another -->
        <template v-else>
          <span v-for="r in pulses" :key="r.delay" class="pulse" :style="{ top: r.top, left: r.left, animationDelay: `${r.delay}s` }" />
        </template>
      </div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,var(--color-bg)_78%)]" />
    </template>
  </div>

  <div v-if="fadeBottom && style !== 'particles' && style !== 'stars'" aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />
</template>

<style scoped>
.aurora {
  animation: aurora ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes aurora {
  0% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
  50% { transform: translate3d(8%, 6%, 0) scale(1.12) rotate(12deg); }
  100% { transform: translate3d(-6%, 10%, 0) scale(0.94) rotate(-8deg); }
}

.pattern {
  --cell: 56px;
  animation: pattern-pan 24s linear infinite;
  will-change: transform;
}
.pattern-grid {
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--color-primary) 16%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--color-primary) 16%, transparent) 1px, transparent 1px);
  background-size: var(--cell) var(--cell);
}
.pattern-dots {
  --cell: 28px;
  background-image: radial-gradient(color-mix(in srgb, var(--color-primary) 55%, transparent) 1.3px, transparent 1.8px);
  background-size: var(--cell) var(--cell);
  animation-duration: 18s;
}
/* moves exactly one cell, so the loop is seamless */
@keyframes pattern-pan {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(var(--cell), var(--cell), 0); }
}

.spotlight {
  transform: translate3d(calc(-50% + var(--mx, 0) * 28vw), calc(-50% + var(--my, 0) * 26vh), 0);
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Beams: a short bright segment (20% of the track) sliding along one grid line, transform only. */
.beam-track {
  position: absolute;
  overflow: hidden;
}
.beam-x {
  left: 0;
  right: 0;
  height: 1px;
}
.beam-y {
  top: 0;
  bottom: 0;
  width: 1px;
}
.beam {
  position: absolute;
  inset: 0;
  will-change: transform;
  animation: ease-in-out infinite;
}
.beam-x .beam {
  width: 20%;
  background: linear-gradient(90deg, transparent, var(--color-primary) 70%, color-mix(in srgb, var(--color-primary) 40%, white));
  animation-name: beam-x;
  transform: translate3d(-100%, 0, 0);
}
.beam-y .beam {
  height: 20%;
  background: linear-gradient(180deg, transparent, var(--color-primary) 70%, color-mix(in srgb, var(--color-primary) 40%, white));
  animation-name: beam-y;
  transform: translate3d(0, -100%, 0);
}
/* -100% → 500%: the segment is 20% of the track, so it crosses the whole line, then rests off-screen. */
@keyframes beam-x {
  0% { transform: translate3d(-100%, 0, 0); }
  60%, 100% { transform: translate3d(500%, 0, 0); }
}
@keyframes beam-y {
  0% { transform: translate3d(0, -100%, 0); }
  60%, 100% { transform: translate3d(0, 500%, 0); }
}

/* Soft gradient: slow breathing, transform only */
.breathe {
  animation: breathe ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes breathe {
  0% { transform: translate3d(0, 0, 0) scale(0.9); }
  100% { transform: translate3d(4%, 5%, 0) scale(1.15); }
}

/* Dot matrix: a ring that grows from a point and fades out (transform + opacity only) */
.pulse {
  position: absolute;
  width: 40rem;
  height: 40rem;
  margin: -20rem 0 0 -20rem;
  border-radius: 9999px;
  border: 2px solid color-mix(in srgb, var(--color-primary) 55%, transparent);
  box-shadow: 0 0 40px color-mix(in srgb, var(--color-primary) 25%, transparent), inset 0 0 40px color-mix(in srgb, var(--color-primary) 15%, transparent);
  opacity: 0;
  transform: scale(0);
  animation: pulse 9s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  will-change: transform, opacity;
}
@keyframes pulse {
  0% { transform: scale(0); opacity: 0; }
  10% { opacity: 1; }
  70%, 100% { transform: scale(1); opacity: 0; }
}

.is-paused .aurora,
.is-paused .pattern,
.is-paused .beam,
.is-paused .breathe,
.is-paused .pulse {
  animation-play-state: paused;
}
.is-still .aurora,
.is-still .pattern,
.is-still .beam,
.is-still .breathe,
.is-still .pulse {
  animation: none;
}
.is-still .beam-track,
.is-still .pulse {
  display: none;
}
</style>
