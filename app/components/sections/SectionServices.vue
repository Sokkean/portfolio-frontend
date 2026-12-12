<script setup lang="ts">
import type { PortalSection, Service } from '~/types/api';

/**
 * Services in the layout's section style (useSectionStyle):
 *   cards     glass cards with icon, features and a quote button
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

    <!-- Cards -->
    <div v-if="style === 'cards'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="(s, i) in services ?? []" :key="s.id" v-reveal:flip="i" class="group glass glass-highlight card-hover flex flex-col gap-4 rounded-2xl p-6">
        <span class="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary transition group-hover:scale-110">
          <Icon :name="s.icon || 'lucide:sparkles'" class="size-6" />
        </span>
        <h3 class="text-lg font-semibold text-text">{{ s.title }}</h3>
        <p class="text-sm text-muted">{{ s.description }}</p>
        <PortalServiceFeatures :features="s.features" class="flex-col" />
        <UiButton class="mt-auto self-start" size="sm" variant="secondary" :to="quoteLink(s)" icon="lucide:arrow-right" icon-position="right">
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
