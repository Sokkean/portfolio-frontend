<script setup lang="ts">
/**
 * Page rulers (version 2): measuring scales fixed on the left and right edges of the viewport,
 * from under the 48px navbar to the bottom (medium screens and up).
 *
 * The right ruler is the page's scrollbar (the native one is hidden while it is shown,
 * html.ruler-on): an accent marker shows the scroll position with a rolling-digit % readout,
 * and clicking or dragging anywhere on it scrolls the page there. Wheel, keyboard and touch
 * scrolling are unchanged. The left ruler is the mirrored scale with its own marker.
 *
 * On scroll the ticks slide at half the page speed (looping every 80px, one long-tick period).
 * One passive, rAF-throttled scroll listener; everything moves with transform only.
 * `animate` false (or reduced motion): the ticks stay still and the digits switch without rolling.
 */
const props = defineProps<{ animate?: boolean }>();

const root = shallowRef<HTMLElement | null>(null);
const rail = shallowRef<HTMLElement | null>(null);
/** Scroll position in percent, 0 … 100, split into three digits for the rolling readout. */
const percent = ref(0);
const digits = computed(() => String(percent.value).padStart(3, '0').split('').map(Number));
const dragging = ref(false);

let frame = 0;
let moving = false;
function apply() {
  frame = 0;
  const el = root.value;
  if (!el) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  el.style.setProperty('--ruler-progress', progress.toFixed(4));
  if (moving) el.style.setProperty('--ruler-shift', `${(-(window.scrollY * 0.5) % 80).toFixed(1)}px`);
  const next = Math.round(progress * 100);
  if (next !== percent.value) percent.value = next;
}
const schedule = () => (frame ||= requestAnimationFrame(apply));

/** Click or drag on the right ruler: scroll so the marker lands under the pointer. */
function scrollToPointer(e: PointerEvent) {
  const rect = rail.value?.getBoundingClientRect();
  if (!rect) return;
  const ratio = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
  window.scrollTo({ top: ratio * (document.documentElement.scrollHeight - window.innerHeight), behavior: 'instant' });
}
function onPointerDown(e: PointerEvent) {
  if (e.button !== 0) return;
  e.preventDefault();
  dragging.value = true;
  rail.value?.setPointerCapture(e.pointerId);
  scrollToPointer(e);
}
function onPointerMove(e: PointerEvent) {
  if (dragging.value) scrollToPointer(e);
}
function onPointerUp(e: PointerEvent) {
  dragging.value = false;
  rail.value?.releasePointerCapture(e.pointerId);
}

onMounted(() => {
  moving = props.animate !== false && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('ruler-on');
  useEventListener(window, 'scroll', schedule, { passive: true });
  useEventListener(window, 'resize', schedule, { passive: true });
  // page height changes (images loading, client-only content) move the marker too
  useResizeObserver(document.body, schedule);
  apply();
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  document.documentElement.classList.remove('ruler-on');
});
</script>

<template>
  <div ref="root" class="page-rulers hidden md:block" :class="[animate === false && 'is-still', dragging && 'is-dragging']">
    <div class="page-ruler page-ruler-left" aria-hidden="true">
      <div class="page-ruler-ticks" />
      <div class="page-ruler-marker" />
    </div>
    <div
      ref="rail"
      class="page-ruler page-ruler-right"
      role="scrollbar"
      aria-label="Page scroll position"
      aria-orientation="vertical"
      aria-controls="main"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <div class="page-ruler-ticks" />
      <div class="page-ruler-marker" />
    </div>
    <!-- rolling-digit readout next to the right marker -->
    <span class="page-ruler-readout" aria-hidden="true">
      <span v-for="(d, i) in digits" :key="i" class="ruler-digits">
        <span class="ruler-digit-col" :style="{ transform: `translate3d(0, ${-d}em, 0)` }">
          <span v-for="n in 10" :key="n">{{ n - 1 }}</span>
        </span>
      </span>
      <span>%</span>
    </span>
  </div>
</template>
