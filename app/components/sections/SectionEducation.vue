<script setup lang="ts">
import type { Education, PortalSection } from '~/types/api';

/**
 * Education in the layout's section style (useSectionStyle):
 *   cards     glass cards, two columns
 *   editorial hairline rows: years on the left, title and school on the right
 *   compact   résumé list: icon, school, title, years
 */
defineProps<{ section: PortalSection<{ label?: string }> }>();
const style = useSectionStyle();
const { data: items } = await usePublicData<Education[]>('educations', '/public/educations');

const icons = { DEGREE: 'lucide:graduation-cap', CERTIFICATE: 'lucide:award', COURSE: 'lucide:book-open' } as const;

function dates(e: Education) {
  if (e.type === 'CERTIFICATE') return [e.issueDate && `Issued ${formatMonthYear(e.issueDate)}`, e.expiryDate && `Expires ${formatMonthYear(e.expiryDate)}`].filter(Boolean).join(' · ');
  // Study periods are shown by year ("2019 – 2023"), as on a CV.
  const year = (d: string | null) => formatDate(d, { year: 'numeric' });
  return [year(e.startDate), e.endDate ? year(e.endDate) : e.startDate ? 'Present' : ''].filter(Boolean).join(' – ');
}
const expired = (e: Education) => !!e.expiryDate && new Date(e.expiryDate) < new Date();
</script>

<template>
  <section id="education" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <!-- Cards -->
    <div v-if="style === 'cards'" class="grid gap-5 md:grid-cols-2">
      <article v-for="(e, i) in items ?? []" :key="e.id" v-reveal:left="i" class="glass glass-highlight flex gap-4 rounded-2xl p-6">
        <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><Icon :name="icons[e.type]" class="size-6" /></span>
        <div class="min-w-0 space-y-1">
          <h3 class="font-semibold text-text">{{ e.title }}</h3>
          <p class="text-sm text-primary">{{ e.institution }}<span v-if="e.field" class="text-muted"> · {{ e.field }}</span></p>
          <p class="text-xs text-muted">{{ dates(e) }} <UiBadge v-if="expired(e)" color="warning" class="ml-1">Expired</UiBadge></p>
          <p v-if="e.description" class="pt-1 text-sm text-muted">{{ e.description }}</p>
          <PortalEducationLinks :item="e" class="pt-2" />
        </div>
      </article>
    </div>

    <!-- Compact -->
    <ul v-else-if="style === 'compact'" class="mx-auto max-w-3xl space-y-1">
      <PortalCompactItem v-for="(e, i) in items ?? []" :key="e.id" :index="i" :icon="icons[e.type]" :title="e.institution" :subtitle="e.title" :meta="dates(e)">
        <template v-if="e.description || e.credentialUrl || e.attachment" #default>
          <p v-if="e.description">{{ e.description }}</p>
          <PortalEducationLinks :item="e" class="mt-2" />
        </template>
      </PortalCompactItem>
    </ul>

    <!-- Editorial -->
    <ol v-else class="border-b border-border">
      <PortalListRow v-for="(e, i) in items ?? []" :key="e.id" :index="i">
        <template #aside>
          <span class="block">{{ dates(e) }}</span>
          <UiBadge v-if="expired(e)" color="warning" class="mt-2">Expired</UiBadge>
        </template>
        <h3 class="flex items-start gap-3 text-2xl font-bold tracking-tight text-text">
          <Icon :name="icons[e.type]" class="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />{{ e.title }}
        </h3>
        <p class="mt-1 text-primary">{{ e.institution }}<span v-if="e.field" class="text-muted"> · {{ e.field }}</span></p>
        <p v-if="e.description" class="mt-3 max-w-3xl text-muted">{{ e.description }}</p>
        <PortalEducationLinks :item="e" class="mt-4" />
      </PortalListRow>
    </ol>
  </section>
</template>
