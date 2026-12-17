<script setup lang="ts">
import type { Traffic } from '~/components/admin/AdminTraffic.vue';
import type { ContentStatus, MessageStatus } from '~/types/api';

definePageMeta({ layout: 'admin' });

interface Dashboard {
  totals: { projectsPublished: number; projectsDraft: number; unreadMessages: number; totalMessages: number; cvDownloads: number };
  latestMessages: { id: number; name: string; subject: string | null; status: MessageStatus; createdAt: string }[];
  recentProjects: { id: number; title: { en: string }; status: ContentStatus; updatedAt: string }[];
  traffic: Traffic;
}

const api = useApi();
const range = ref<'7d' | '30d' | '90d'>('30d');
const RANGE_LABELS = { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days' } as const;
/** Days on the chart are counted in the admin's own time zone. */
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const { data, status } = useAsyncData('dashboard', () => api.get<Dashboard>('/admin/dashboard', { range: range.value, tz }), { watch: [range] });
const cards = computed(() => {
  const t = data.value?.totals;
  if (!t) return [];
  return [
    { label: 'Published projects', value: t.projectsPublished, icon: 'lucide:folder-check', to: '/admin/projects' },
    { label: 'Drafts', value: t.projectsDraft, icon: 'lucide:file-pen', to: '/admin/projects' },
    { label: 'Unread messages', value: t.unreadMessages, icon: 'lucide:mail', to: '/admin/messages' },
    { label: 'CV downloads', value: t.cvDownloads, icon: 'lucide:download', to: '/admin/profile' },
  ];
});
</script>

<template>
  <div class="space-y-6">
    <AdminPageHeader title="Dashboard" description="An overview of your portfolio.">
      <UiInput
        v-model="range"
        :options="[
          { value: '7d', label: 'Last 7 days' },
          { value: '30d', label: 'Last 30 days' },
          { value: '90d', label: 'Last 90 days' },
        ]"
      />
    </AdminPageHeader>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <template v-if="status === 'pending' && !data">
        <div v-for="i in 4" :key="i" class="skeleton h-28 rounded-2xl" />
      </template>
      <NuxtLink v-for="c in cards" :key="c.label" :to="c.to" class="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/50">
        <div class="flex items-center justify-between text-muted">
          <span class="text-sm">{{ c.label }}</span><Icon :name="c.icon" class="size-5" />
        </div>
        <p class="mt-3 text-3xl font-bold text-text">{{ c.value }}</p>
      </NuxtLink>
    </div>

    <AdminTraffic v-if="data?.traffic" :traffic="data.traffic" :range-label="RANGE_LABELS[range]" />

    <div v-if="data" class="grid gap-6 lg:grid-cols-2">
      <AdminCard title="Latest messages">
        <template #actions><UiButton to="/admin/messages" size="sm" variant="ghost">View all</UiButton></template>
        <ul v-if="data.latestMessages.length" class="divide-y divide-border">
          <li v-for="m in data.latestMessages" :key="m.id">
            <NuxtLink :to="`/admin/messages/${m.id}`" class="flex items-center justify-between gap-3 py-3 hover:text-primary">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-text">{{ m.name }}</p>
                <p class="truncate text-xs text-muted">{{ m.subject || 'No subject' }}</p>
              </div>
              <div class="shrink-0 text-right">
                <UiBadge :color="m.status === 'NEW' ? 'primary' : 'muted'">{{ m.status }}</UiBadge>
                <p class="mt-1 text-xs text-muted">{{ formatDate(m.createdAt) }}</p>
              </div>
            </NuxtLink>
          </li>
        </ul>
        <UiEmpty v-else title="No messages yet" />
      </AdminCard>
      <AdminCard title="Recently edited projects">
        <template #actions><UiButton to="/admin/projects/new" size="sm" variant="ghost" icon="lucide:plus">New</UiButton></template>
        <ul class="divide-y divide-border">
          <li v-for="p in data.recentProjects" :key="p.id">
            <NuxtLink :to="`/admin/projects/${p.id}`" class="flex items-center justify-between gap-3 py-3 hover:text-primary">
              <span class="truncate text-sm font-medium text-text">{{ p.title.en }}</span>
              <UiBadge :color="p.status === 'PUBLISHED' ? 'success' : 'muted'">{{ p.status }}</UiBadge>
            </NuxtLink>
          </li>
        </ul>
      </AdminCard>
    </div>
  </div>
</template>
