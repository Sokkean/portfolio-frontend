<script setup lang="ts">
import type { PortalSection, Service } from '~/types/api';

/**
 * Services in the layout's section style (useSectionStyle):
 *   cards     (version 2) numbered cells in a hairline grid with icon, features and a quote button
 *   editorial numbered hairline rows
 *   compact   résumé list: icon, title, description; expands to features + quote button
 */
defineProps<{ section: PortalSection<{ label?: string; ctaLabel?: string }> }>();
const style = useSectionStyle();
const { data: services } = await usePublicData<Service[]>('services', '/public/services');
const quoteLink = (s: Service) => `/contact?subject=${encodeURIComponent(s.title)}`;
</script>

<template>
  <section id="services" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <!-- Cards (version 2): numbered cells in a hairline grid, icon in a hairline square -->
    <div v-if="style === 'cards'" class="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="(s, i) in services ?? []" :key="s.id" v-reveal="i" class="group relative flex flex-col bg-bg p-6 md:p-8">
        <span class="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
        <div class="flex items-center justify-between gap-4">
          <span class="grid size-10 place-items-center border border-line text-primary">
            <Icon :name="s.icon || 'lucide:sparkles'" class="size-5" />
          </span>
          <span class="hud-label text-faint">{{ String(i + 1).padStart(2, '0') }}</span>
        </div>
        <h3 class="mt-6 font-display text-2xl text-text">{{ s.title }}</h3>
        <p class="mt-2 leading-relaxed text-muted">{{ s.description }}</p>
        <PortalServiceFeatures :features="s.features" class="mt-5 flex-col" />
        <div class="mt-auto pt-7" />
        <UiButton class="self-start" size="sm" variant="secondary" :to="quoteLink(s)" icon="lucide:arrow-right" icon-position="right">
          {{ section.content.ctaLabel || 'Get a quote' }}
        </UiButton>
      </article>
    </div>

    <!-- Compact -->
    <ul v-else-if="style === 'compact'" class="mx-auto max-w-3xl space-y-1">
      <PortalCompactItem v-for="(s, i) in services ?? []" :key="s.id" :index="i" :icon="s.icon || 'lucide:sparkles'" :title="s.title" :subtitle="s.description">
        <PortalServiceFeatures :features="s.features" />
        <UiButton class="mt-3" size="sm" variant="secondary" :to="quoteLink(s)" icon="lucide:arrow-right" icon-position="right">
          {{ section.content.ctaLabel || 'Get a quote' }}
        </UiButton>
      </PortalCompactItem>
    </ul>

    <!-- Editorial -->
    <ol v-else class="border-b border-border">
      <PortalListRow v-for="(s, i) in services ?? []" :key="s.id" :index="i">
        <template #aside>
          <span class="font-mono text-5xl font-extrabold tracking-tight text-primary/30 transition-colors duration-300 group-hover:text-primary">{{ String(i + 1).padStart(2, '0') }}</span>
        </template>
        <div class="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h3 class="flex items-center gap-3 text-2xl font-bold tracking-tight text-text">
              <Icon :name="s.icon || 'lucide:sparkles'" class="size-6 text-primary" aria-hidden="true" />{{ s.title }}
            </h3>
            <p class="mt-2 max-w-2xl text-muted">{{ s.description }}</p>
            <PortalServiceFeatures :features="s.features" class="mt-4 text-text" />
          </div>
          <UiButton class="self-start lg:self-center" size="sm" variant="secondary" :to="quoteLink(s)" icon="lucide:arrow-up-right" icon-position="right">
            {{ section.content.ctaLabel || 'Get a quote' }}
          </UiButton>
        </div>
      </PortalListRow>
    </ol>
  </section>
</template>
