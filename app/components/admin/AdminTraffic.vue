<script setup lang="ts">
/**
 * Dashboard "Visitors" panel from the built-in page view counter (backend analytics module):
 * stat tiles (online now, page views and visitors with the change against the span before,
 * today), a daily page views bar chart with a hover tooltip and a table view, top pages,
 * referrers and devices. Visitors are daily unique (the visitor id changes every day).
 */
export interface Traffic {
  online: number;
  views: number;
  visitors: number;
  today: { views: number; visitors: number };
  previous: { views: number; visitors: number };
  series: { date: string; views: number; visitors: number }[];
  pages: { path: string; views: number }[];
  referrers: { host: string; views: number }[];
  devices: { device: string; views: number }[];
  timeZone: string;
}

const props = defineProps<{ traffic: Traffic; rangeLabel: string }>();

const nf = new Intl.NumberFormat();
const fmt = (n: number) => nf.format(n);
/** Change against the span before, as a whole percent; null when there is nothing to compare. */
function change(now: number, before: number) {
  if (!before) return null;
  return Math.round(((now - before) / before) * 100);
}
const tiles = computed(() => {
  const t = props.traffic;
  return [
    { label: 'Online now', value: t.online, hint: 'last 5 minutes', live: true, delta: null },
    { label: 'Page views', value: t.views, hint: props.rangeLabel.toLowerCase(), delta: change(t.views, t.previous.views) },
    { label: 'Visitors', value: t.visitors, hint: 'daily unique', delta: change(t.visitors, t.previous.visitors) },
    { label: 'Today', value: t.today.views, hint: `${fmt(t.today.visitors)} visitor${t.today.visitors === 1 ? '' : 's'}`, delta: null },
  ];
});

/* ── Daily bar chart ── */
const max = computed(() => Math.max(1, ...props.traffic.series.map((d) => d.views)));
/** A rounded axis top (1, 2, 5 × 10ⁿ) so the gridlines land on readable values. */
const axisTop = computed(() => {
  const m = max.value;
  const p = 10 ** Math.floor(Math.log10(m));
  return ([1, 2, 5, 10].map((f) => f * p).find((v) => v >= m) ?? m);
});
const gridValues = computed(() => [axisTop.value, axisTop.value / 2, 0]);
const dayLabel = (date: string, long = false) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });
/** x-axis: first, middle and last day only. */
const xLabels = computed(() => {
  const s = props.traffic.series;
  if (!s.length) return [];
  const idx = [...new Set([0, Math.floor((s.length - 1) / 2), s.length - 1])];
  return idx.map((i) => ({ i, label: dayLabel(s[i]!.date), pct: s.length > 1 ? (i / (s.length - 1)) * 100 : 50 }));
});
const hovered = ref<number | null>(null);
const hoverDay = computed(() => (hovered.value === null ? null : props.traffic.series[hovered.value]));
const showTable = ref(false);
const chartSummary = computed(() => `Page views per day, ${props.rangeLabel.toLowerCase()}: ${fmt(props.traffic.views)} in total, peak ${fmt(max.value)} in one day.`);

/* ── Lists ── */
const topPages = computed(() => props.traffic.pages);
const pageMax = computed(() => Math.max(1, ...topPages.value.map((p) => p.views)));
const refMax = computed(() => Math.max(1, ...props.traffic.referrers.map((r) => r.views)));
const deviceTotal = computed(() => props.traffic.devices.reduce((s, d) => s + d.views, 0) || 1);
const DEVICE_ICON: Record<string, string> = { desktop: 'lucide:monitor', mobile: 'lucide:smartphone', tablet: 'lucide:tablet' };
const pageName = (path: string) => (path === '/' ? 'Home' : path);
</script>

<template>
  <AdminCard title="Visitors" :description="`Counted on your site, no cookies. Days in ${traffic.timeZone}.`">
    <!-- Stat tiles -->
    <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="t in tiles" :key="t.label" class="rounded-xl border border-border p-4">
        <p class="flex items-center gap-2 text-sm text-muted">
          <span v-if="t.live" class="size-2 rounded-full" :class="traffic.online ? 'animate-pulse bg-success' : 'bg-border'" aria-hidden="true" />
          {{ t.label }}
        </p>
        <p class="mt-2 text-2xl font-bold text-text tabular-nums">{{ fmt(t.value) }}</p>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <span
            v-if="t.delta !== null"
            class="inline-flex items-center gap-0.5 font-medium"
            :class="t.delta >= 0 ? 'text-success' : 'text-danger'"
            :aria-label="`${t.delta >= 0 ? 'Up' : 'Down'} ${Math.abs(t.delta)}% from the span before`"
          >
            <Icon :name="t.delta >= 0 ? 'lucide:trending-up' : 'lucide:trending-down'" class="size-3.5" aria-hidden="true" />{{ Math.abs(t.delta) }}%
          </span>
          {{ t.hint }}
        </p>
      </div>
    </div>

    <!-- Daily page views -->
    <div class="mt-6">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h3 class="text-sm font-medium text-text">Page views per day</h3>
        <button type="button" class="text-xs text-muted underline-offset-2 hover:text-text hover:underline" :aria-pressed="showTable" @click="showTable = !showTable">
          {{ showTable ? 'Show chart' : 'Show as table' }}
        </button>
      </div>

      <div v-if="!showTable" class="relative">
        <!-- tooltip -->
        <div
          v-if="hoverDay && hovered !== null"
          class="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-surface px-3 py-2 text-xs whitespace-nowrap shadow-lg"
          :style="{ left: `calc(2.5rem + (100% - 2.5rem) * ${(hovered + 0.5) / traffic.series.length})` }"
        >
          <p class="font-medium text-text">{{ dayLabel(hoverDay.date, true) }}</p>
          <p class="mt-0.5 text-muted"><span class="font-semibold text-text tabular-nums">{{ fmt(hoverDay.views) }}</span> views · <span class="tabular-nums">{{ fmt(hoverDay.visitors) }}</span> visitors</p>
        </div>

        <div class="flex gap-2" role="img" :aria-label="chartSummary">
          <!-- y axis -->
          <div class="relative h-48 w-8 shrink-0 text-right text-[11px] text-muted tabular-nums" aria-hidden="true">
            <span v-for="(v, i) in gridValues" :key="v" class="absolute right-0 -translate-y-1/2" :style="{ top: `${(i / (gridValues.length - 1)) * 100}%` }">{{ fmt(v) }}</span>
          </div>
          <div class="relative h-48 flex-1">
            <!-- recessive gridlines -->
            <div v-for="(v, i) in gridValues" :key="v" class="absolute inset-x-0 border-t" :class="i === gridValues.length - 1 ? 'border-border' : 'border-border/50 border-dashed'" :style="{ top: `${(i / (gridValues.length - 1)) * 100}%` }" aria-hidden="true" />
            <!-- bars: hit area is the full column, the mark is the bar inside it -->
            <div class="absolute inset-0 flex items-end" @pointerleave="hovered = null">
              <div
                v-for="(d, i) in traffic.series"
                :key="d.date"
                class="flex h-full flex-1 items-end justify-center px-px"
                @pointerenter="hovered = i"
              >
                <div
                  class="w-full max-w-6 rounded-t-[4px] transition-colors"
                  :class="hovered === i ? 'bg-primary-hover' : 'bg-primary'"
                  :style="{ height: d.views ? `max(2px, ${(d.views / axisTop) * 100}%)` : '0' }"
                />
              </div>
            </div>
          </div>
        </div>
        <!-- x axis -->
        <div class="relative mt-2 ml-10 h-4 text-[11px] text-muted" aria-hidden="true">
          <span
            v-for="l in xLabels"
            :key="l.i"
            class="absolute whitespace-nowrap"
            :class="l.pct === 0 ? '' : l.pct === 100 ? '-translate-x-full' : '-translate-x-1/2'"
            :style="{ left: `${l.pct}%` }"
          >{{ l.label }}</span>
        </div>
      </div>

      <!-- table view -->
      <div v-else class="max-h-72 overflow-y-auto rounded-xl border border-border">
        <table class="w-full text-sm">
          <thead class="sticky top-0 bg-surface text-left text-xs text-muted">
            <tr><th class="px-3 py-2 font-medium">Day</th><th class="px-3 py-2 text-right font-medium">Page views</th><th class="px-3 py-2 text-right font-medium">Visitors</th></tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="d in [...traffic.series].reverse()" :key="d.date">
              <td class="px-3 py-1.5 text-text">{{ dayLabel(d.date, true) }}</td>
              <td class="px-3 py-1.5 text-right text-text tabular-nums">{{ fmt(d.views) }}</td>
              <td class="px-3 py-1.5 text-right text-muted tabular-nums">{{ fmt(d.visitors) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Top pages · referrers · devices -->
    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div>
        <h3 class="mb-2 text-sm font-medium text-text">Top pages</h3>
        <ul v-if="topPages.length" class="space-y-1">
          <li v-for="p in topPages" :key="p.path" class="relative flex items-center justify-between gap-3 overflow-hidden rounded-md px-2 py-1.5 text-sm">
            <span class="absolute inset-y-0 left-0 rounded-md bg-primary/10" :style="{ width: `${(p.views / pageMax) * 100}%` }" aria-hidden="true" />
            <a :href="p.path" target="_blank" rel="noopener" class="relative truncate text-text hover:text-primary">{{ pageName(p.path) }}</a>
            <span class="relative shrink-0 text-muted tabular-nums">{{ fmt(p.views) }}</span>
          </li>
        </ul>
        <p v-else class="text-sm text-muted">No views yet.</p>
      </div>
      <div>
        <h3 class="mb-2 text-sm font-medium text-text">Came from</h3>
        <ul v-if="traffic.referrers.length" class="space-y-1">
          <li v-for="r in traffic.referrers" :key="r.host" class="relative flex items-center justify-between gap-3 overflow-hidden rounded-md px-2 py-1.5 text-sm">
            <span class="absolute inset-y-0 left-0 rounded-md bg-primary/10" :style="{ width: `${(r.views / refMax) * 100}%` }" aria-hidden="true" />
            <span class="relative truncate text-text">{{ r.host }}</span>
            <span class="relative shrink-0 text-muted tabular-nums">{{ fmt(r.views) }}</span>
          </li>
        </ul>
        <p v-else class="text-sm text-muted">No other sites yet; direct visits aren't listed.</p>
      </div>
      <div>
        <h3 class="mb-2 text-sm font-medium text-text">Devices</h3>
        <ul v-if="traffic.devices.length" class="space-y-2">
          <li v-for="d in traffic.devices" :key="d.device" class="text-sm">
            <div class="flex items-center justify-between gap-3">
              <span class="flex items-center gap-2 text-text capitalize"><Icon :name="DEVICE_ICON[d.device] ?? 'lucide:monitor'" class="size-4 text-muted" />{{ d.device }}</span>
              <span class="text-muted tabular-nums">{{ Math.round((d.views / deviceTotal) * 100) }}% · {{ fmt(d.views) }}</span>
            </div>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-text/8" aria-hidden="true">
              <div class="h-full rounded-full bg-primary" :style="{ width: `${(d.views / deviceTotal) * 100}%` }" />
            </div>
          </li>
        </ul>
        <p v-else class="text-sm text-muted">No views yet.</p>
      </div>
    </div>
  </AdminCard>
</template>
