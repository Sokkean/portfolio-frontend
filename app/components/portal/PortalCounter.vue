<script setup lang="ts">
/** Counts up to `value` ("20+" → 0…20, then "+") when it scrolls into view. */
const props = defineProps<{ value: string }>();

const el = shallowRef<HTMLElement | null>(null);
const match = computed(() => props.value.match(/^(\D*)(\d+)(.*)$/));
const shown = ref(props.value);

onMounted(() => {
  const m = match.value;
  if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [, prefix, digits, suffix] = m;
  const target = Number(digits);
  shown.value = `${prefix}0${suffix}`;
  const { stop } = useIntersectionObserver(el, ([entry]) => {
    if (!entry?.isIntersecting) return;
    stop();
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / 1200);
      shown.value = `${prefix}${Math.round(target * (1 - Math.pow(1 - t, 3)))}${suffix}`;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
});
</script>

<template>
  <span ref="el">{{ shown }}</span>
</template>
