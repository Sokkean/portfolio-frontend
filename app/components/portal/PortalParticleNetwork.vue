<script setup lang="ts">
import type { ThemeSettings } from '~/types/api';

/**
 * Hero background: animated network of dots and lines (reference design).
 * Client-only canvas; pauses off-screen / in hidden tabs; static for reduced motion.
 */
const props = withDefaults(defineProps<{
  settings?: ThemeSettings['particles'];
  animate?: boolean;
  /** Stop animating (e.g. while the intro screen covers the hero), resume when false. */
  paused?: boolean;
  /** Fade the bottom edge into the page background (hero). */
  fadeBottom?: boolean;
  /** Draw the connecting lines (false = a drifting starfield). */
  links?: boolean;
}>(), { links: true });

const canvas = shallowRef<HTMLCanvasElement | null>(null);
const { isDark } = useTheme();
let network: ParticleNetwork | null = null;

function themeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    color: styles.getPropertyValue('--color-primary').trim() || '#4f7cff',
    dot: Number(styles.getPropertyValue('--particle-alpha')) || 0.6,
    line: props.links ? Number(styles.getPropertyValue('--line-alpha')) || 0.25 : 0,
  };
}

onMounted(() => {
  if (!canvas.value) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s = props.settings ?? {};
  const colors = themeColors();
  network = new ParticleNetwork(canvas.value, {
    density: s.density ?? 'medium',
    linkDistance: props.links ? (s.linkDistance ?? 140) : 80,
    speed: s.speed ?? 0.3,
    interactive: (s.interactive ?? true) && window.matchMedia('(hover: hover)').matches,
    clickAddsDots: s.clickAddsDots ?? true,
    depthLayers: s.depthLayers ?? true,
    color: colors.color,
    dotAlpha: colors.dot,
    lineAlpha: colors.line,
  });

  const still = reduced || props.animate === false;
  if (still) {
    network.drawStatic();
    useResizeObserver(canvas, useDebounceFn(() => (network?.resize(), network?.drawStatic()), 150));
    return;
  }

  // Runs only when on screen, the tab is visible and nothing covers it (paused).
  let onScreen = false;
  const sync = () => (onScreen && document.visibilityState === 'visible' && !props.paused ? network?.start() : network?.stop());
  const { stop: stopVisible } = useIntersectionObserver(canvas, ([entry]) => {
    onScreen = !!entry?.isIntersecting;
    sync();
  });
  useEventListener(document, 'visibilitychange', sync);
  watch(() => props.paused, sync);
  // Size changes (window resize, or a client-only page laying out after mount).
  useResizeObserver(canvas, useDebounceFn(() => network?.resize(), 150));
  useEventListener(window, 'pointermove', (e: PointerEvent) => {
    const rect = canvas.value?.getBoundingClientRect();
    if (!rect) return;
    const inside = e.clientY >= rect.top && e.clientY <= rect.bottom;
    network?.setPointer(inside ? e.clientX - rect.left : null, e.clientY - rect.top);
  });
  useEventListener(window, 'particle-burst', ((e: CustomEvent<{ x: number; y: number }>) => {
    const rect = canvas.value?.getBoundingClientRect();
    if (rect && e.detail.y >= rect.top && e.detail.y <= rect.bottom) network?.burst(e.detail.x - rect.left, e.detail.y - rect.top);
  }) as EventListener);
  onBeforeUnmount(stopVisible);
});

watch(isDark, async () => {
  await nextTick();
  if (!network) return;
  const colors = themeColors();
  network.setColor(colors.color);
  network.setAlpha(colors.dot, colors.line);
  network.drawStatic();
});

onBeforeUnmount(() => network?.destroy());
</script>

<template>
  <!-- Rendered on the server as an empty canvas, drawn only on the client (onMounted). -->
  <canvas ref="canvas" aria-hidden="true" class="pointer-events-none absolute inset-0 size-full" />
  <!-- A plain gradient over the bottom edge: much cheaper than a CSS mask on an animated canvas. -->
  <div v-if="fadeBottom" aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />
</template>
