<script setup lang="ts">
import type { Experience, PortalSection } from '~/types/api';

/**
 * Experience in the layout's section style (useSectionStyle):
 *   cards     alternating timeline: glass cards left / right of a center line that fills as you scroll
 *   editorial hairline rows: dates on the left, role and details on the right
 *   compact   résumé list: company initial, role, dates; click to expand the details
 */
defineProps<{ section: PortalSection<{ label?: string }> }>();
const style = useSectionStyle();
const { data: experiences } = await usePublicData<Experience[]>('experiences', '/public/experiences');
/** Cards slide in from their own side of the line. */
const side = (i: number) => (i % 2 ? 'right' : 'left');
const period = (job: Experience) => `${formatMonthYear(job.startDate)} – ${job.isCurrent ? 'Present' : formatMonthYear(job.endDate)}`;
</script>

<template>
  <section id="experience" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <!-- Cards: alternating timeline (center line on md+, cards left / right, dates on the opposite side; one column on mobile) -->
    <ol v-if="style === 'cards'" class="relative space-y-6 md:space-y-10">
      <span class="pointer-events-none absolute top-0 left-2.5 h-full w-px bg-border md:left-1/2" aria-hidden="true" />
      <!-- the line fills with the accent color as you scroll -->
      <span class="scroll-grow-y pointer-events-none absolute top-0 left-2.5 h-full w-px bg-primary md:left-1/2" aria-hidden="true" />
      <li v-for="(job, i) in experiences ?? []" :key="job.id" class="relative pl-10 md:grid md:grid-cols-2 md:gap-x-16 md:pl-0">
        <span class="absolute top-6 left-0 grid size-5 place-items-center rounded-full border-2 border-primary bg-bg md:left-1/2 md:-translate-x-1/2" aria-hidden="true">
          <span v-if="job.isCurrent" class="size-2 animate-pulse rounded-full bg-primary" />
        </span>

        <div v-reveal:[side(i)]="i" class="md:row-start-1" :class="i % 2 ? 'md:col-start-2' : 'md:col-start-1'">
          <div class="glass glass-highlight card-hover rounded-2xl p-6">
            <h3 class="text-lg font-semibold text-text">{{ job.position }}</h3>
            <p class="text-sm text-primary">
              <a v-if="job.companyUrl" :href="job.companyUrl" target="_blank" rel="noopener noreferrer" class="hover:underline">{{ job.company }}</a>
              <span v-else>{{ job.company }}</span>
              <span v-if="job.location" class="text-muted"> · {{ job.location }}</span>
            </p>
            <!-- mobile: dates inside the card (on md+ they sit across the line) -->
            <p class="mt-2 text-xs text-muted md:hidden">
              {{ period(job) }} · {{ formatDuration(job.startDate, job.endDate) }}<span v-if="job.employmentType"> · {{ job.employmentType }}</span>
            </p>
            <p v-if="job.description" class="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted">{{ job.description }}</p>
          </div>
        </div>

        <!-- md+: dates on the other side of the line, next to the dot -->
        <div v-reveal="i" class="hidden pt-5 md:row-start-1 md:block" :class="i % 2 ? 'md:col-start-1 md:text-right' : 'md:col-start-2'">
          <p class="font-mono text-sm font-semibold text-text">{{ period(job) }}</p>
          <p class="mt-1 text-xs text-muted">{{ formatDuration(job.startDate, job.endDate) }}<span v-if="job.employmentType"> · {{ job.employmentType }}</span></p>
          <p v-if="job.isCurrent" class="mt-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider text-primary uppercase">
            <span class="size-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" /> Now
          </p>
        </div>
      </li>
    </ol>

    <!-- Compact: résumé list -->
    <ul v-else-if="style === 'compact'" class="mx-auto max-w-3xl space-y-1">
      <PortalCompactItem
        v-for="(job, i) in experiences ?? []"
        :key="job.id"
        :index="i"
        :title="job.company"
        :subtitle="job.position"
        :meta="period(job)"
      >
        <template v-if="job.description" #default>
          <p class="whitespace-pre-line">{{ job.description }}</p>
        </template>
      </PortalCompactItem>
    </ul>

    <!-- Editorial: hairline rows -->
    <ol v-else class="border-b border-border">
      <PortalListRow v-for="(job, i) in experiences ?? []" :key="job.id" :index="i">
        <template #aside>
          <span class="block">{{ period(job) }}</span>
          <span class="block opacity-70">{{ formatDuration(job.startDate, job.endDate) }}</span>
          <span v-if="job.isCurrent" class="mt-3 inline-flex items-center gap-2 tracking-wider text-primary">
            <span class="size-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" /> Now
          </span>
        </template>
        <h3 class="text-2xl font-bold tracking-tight text-text">{{ job.position }}</h3>
        <p class="mt-1 text-primary">
          <a v-if="job.companyUrl" :href="job.companyUrl" target="_blank" rel="noopener noreferrer" class="hover:underline">{{ job.company }}</a>
          <span v-else>{{ job.company }}</span>
          <span class="text-muted">
            <span v-if="job.location"> · {{ job.location }}</span>
            <span v-if="job.employmentType"> · {{ job.employmentType }}</span>
          </span>
        </p>
        <p v-if="job.description" class="mt-4 max-w-3xl leading-relaxed whitespace-pre-line text-muted">{{ job.description }}</p>
      </PortalListRow>
    </ol>
  </section>
</template>
