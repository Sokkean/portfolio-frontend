<script setup lang="ts">
import type { PortalSection, SkillCategory } from '~/types/api';

/**
 * Skills in the layout's section style (useSectionStyle):
 *   cards     bento tiles, the first category is the big tile, skills as logo chips
 *   editorial one hairline row per category, logos + names on the right
 *   compact   one cloud of small badges, grouped by category
 */
defineProps<{ section: PortalSection<{ label?: string }> }>();
const style = useSectionStyle();
const { data: categories } = await usePublicData<SkillCategory[]>('skills', '/public/skills');

/** Bento tile sizes by position (desktop, 4 columns). */
const spans = ['lg:col-span-2 lg:row-span-2', 'lg:col-span-2', 'lg:col-span-1', 'lg:col-span-1', 'lg:col-span-2', 'lg:col-span-2'];
const count = (n: number) => `${String(n).padStart(2, '0')} ${n === 1 ? 'tool' : 'tools'}`;
</script>

<template>
  <section id="skills" class="mx-auto max-w-6xl px-4 py-24 sm:px-6">
    <PortalSectionHeading :label="section.content.label" :heading="section.heading" :subheading="section.subheading" />

    <!-- Cards: bento tiles -->
    <div v-if="style === 'cards'" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <article
        v-for="(category, ci) in categories ?? []"
        :key="category.id"
        v-reveal:flip="ci"
        class="glass glass-highlight flex flex-col gap-5 rounded-3xl p-6 transition duration-300 hover:border-primary/40"
        :class="spans[ci % spans.length]"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-text">{{ category.name }}</h3>
          <span class="font-mono text-xs text-muted">{{ String(category.skills.length).padStart(2, '0') }}</span>
        </div>
        <ul class="flex flex-wrap" :class="ci === 0 ? 'gap-3' : 'gap-2'">
          <li
            v-for="(skill, si) in category.skills"
            :key="skill.id"
            class="reveal-child group flex items-center gap-2 rounded-2xl border border-border bg-surface/50 font-medium text-text transition hover:-translate-y-0.5 hover:border-primary/50"
            :style="{ '--i': si }"
            :class="ci === 0 ? 'px-4 py-3 text-base' : 'px-3 py-2 text-sm'"
            :title="`${skill.name} · ${skill.level}%`"
          >
            <Icon :name="skill.icon || 'lucide:code-xml'" :class="ci === 0 ? 'size-6' : 'size-4'" class="transition group-hover:scale-110" aria-hidden="true" />
            {{ skill.name }}
          </li>
        </ul>
      </article>
    </div>

    <!-- Compact: badge cloud -->
    <div v-else-if="style === 'compact'" class="mx-auto max-w-3xl space-y-6">
      <div v-for="(category, ci) in categories ?? []" :key="category.id" v-reveal="ci">
        <h3 class="mb-2.5 text-xs font-semibold tracking-wider text-muted uppercase">{{ category.name }}</h3>
        <ul class="flex flex-wrap gap-2">
          <li
            v-for="(skill, si) in category.skills"
            :key="skill.id"
            class="reveal-child inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-sm font-medium text-text transition hover:-translate-y-0.5 hover:border-primary/60"
            :style="{ '--i': si }"
            :title="`${skill.name} · ${skill.level}%`"
          >
            <Icon :name="skill.icon || 'lucide:code-xml'" class="size-4" aria-hidden="true" />{{ skill.name }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Editorial: hairline rows -->
    <ol v-else class="border-b border-border">
      <PortalListRow v-for="(category, ci) in categories ?? []" :key="category.id" :index="ci">
        <template #aside>
          <span class="block text-sm font-semibold tracking-normal text-text normal-case">{{ category.name }}</span>
          {{ count(category.skills.length) }}
        </template>
        <ul class="flex flex-wrap gap-x-8 gap-y-4">
          <li
            v-for="(skill, si) in category.skills"
            :key="skill.id"
            class="reveal-child group/skill flex items-center gap-2.5 text-lg font-medium text-text transition-colors hover:text-primary"
            :style="{ '--i': si }"
            :title="`${skill.name} · ${skill.level}%`"
          >
            <Icon :name="skill.icon || 'lucide:code-xml'" class="size-6 transition-transform duration-300 group-hover/skill:-translate-y-0.5 group-hover/skill:scale-110" aria-hidden="true" />
            {{ skill.name }}
          </li>
        </ul>
      </PortalListRow>
    </ol>
  </section>
</template>
