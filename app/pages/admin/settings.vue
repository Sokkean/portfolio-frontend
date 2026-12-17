<script setup lang="ts">
import type { HeroBackground, LogoColor, Media, ThemeTokens, Translatable } from '~/types/api';

/** Site settings + theme + effects (docs/features/settings.md, theme.md). */
definePageMeta({ layout: 'admin' });

interface Preset { key: string; name: string; description: string; defaultMode: 'dark' | 'light'; dark: ThemeTokens; light: ThemeTokens }

const api = useApi();
const toast = useToast();
const tab = ref<'theme' | 'effects' | 'general'>('theme');
const presets = ref<Preset[]>([]);
const saving = ref('');

const general = ref({ siteName: '', logoId: null as number | null, logoColor: 'text' as LogoColor });
/** Logo color choices (PortalBrand). */
const logoColors: { key: LogoColor; name: string; description: string }[] = [
  { key: 'text', name: 'Text color', description: 'Dark in light mode, light in dark mode' },
  { key: 'primary', name: 'Accent color', description: "The theme's primary color" },
  { key: 'original', name: 'Original', description: "The file's own colors" },
];
/** The current logo file, for the upload field's preview (the API sends it as `general.logo`). */
const logoPreview = ref<Media | null>(null);
const seo = ref({ defaultTitle: { en: '' } as Translatable, titleTemplate: '%s · ', defaultDescription: { en: '' } as Translatable });
const theme = ref({
  preset: 'midnight-blue',
  primaryColor: null as string | null,
  defaultMode: 'dark' as 'dark' | 'light',
  allowToggle: true,
  background: 'particles' as HeroBackground,
  layout: 'classic' as 'classic' | 'sidebar' | 'dock' | 'topbar' | 'fullscreen',
  particles: { density: 'medium' as 'low' | 'medium' | 'high', linkDistance: 140, speed: 0.3, interactive: true, clickAddsDots: true, depthLayers: true },
});
const animations = ref({ enabled: true, typingEffect: true, scrollReveal: true, clickEffect: { type: 'ripple' as 'ripple' | 'connect' | 'none' } });
const glass = ref({ enabled: true });

/** Portal layouts (docs/features/portal/navigation-layout.md). */
const layouts = [
  { key: 'classic', name: 'Classic', description: 'Floating navbar, big hero, sections stacked', icon: 'lucide:layout-template' },
  { key: 'sidebar', name: 'Sidebar', description: 'Sticky left column with your info and menu; content scrolls on the right (large screens)', icon: 'lucide:panel-left' },
  { key: 'dock', name: 'Dock', description: 'Floating icon dock at the bottom (on phones too), content in one focused column', icon: 'lucide:panel-bottom' },
  { key: 'topbar', name: 'Minimal', description: 'Full-width top bar with numbered links and a hairline, editorial look', icon: 'lucide:panel-top' },
  { key: 'fullscreen', name: 'Fullscreen menu', description: 'Only your name and a Menu button; the menu opens full screen with giant links', icon: 'lucide:maximize' },
] as const;

/** Hero / intro background styles (docs/features/theme.md). */
const backgrounds: { key: HeroBackground; name: string; description: string; icon: string }[] = [
  { key: 'particles', name: 'Particle network', description: 'Dots linked by lines, reacts to the mouse', icon: 'lucide:share-2' },
  { key: 'stars', name: 'Starfield', description: 'Drifting dots without lines', icon: 'lucide:sparkles' },
  { key: 'aurora', name: 'Aurora', description: 'Slow-moving color glows', icon: 'lucide:cloud-sun' },
  { key: 'grid', name: 'Grid', description: 'Moving grid lines with light beams', icon: 'lucide:grid-3x3' },
  { key: 'dots', name: 'Dot matrix', description: 'Moving dots with spreading pulse rings', icon: 'lucide:grip' },
  { key: 'gradient', name: 'Soft gradient', description: 'Slowly breathing color glows, calmest', icon: 'lucide:sunrise' },
  { key: 'none', name: 'None', description: 'Plain background color', icon: 'lucide:square' },
];
const usesParticles = computed(() => theme.value.background === 'particles' || theme.value.background === 'stars');

onMounted(async () => {
  try {
    const [all, p] = await Promise.all([api.get<Record<string, Record<string, never>>>('/admin/settings'), api.get<Preset[]>('/admin/theme-presets')]);
    presets.value = p;
    if (all.general) {
      const { logo, ...rest } = all.general as { logo?: Media | null } & Partial<typeof general.value>;
      general.value = { ...general.value, ...rest };
      logoPreview.value = logo ?? null;
    }
    if (all.seo) seo.value = { ...seo.value, ...all.seo };
    if (all.theme) theme.value = { ...theme.value, ...all.theme, particles: { ...theme.value.particles, ...(all.theme.particles ?? {}) } };
    if (all.animations) animations.value = { ...animations.value, ...all.animations };
    if (all.glass) glass.value = { ...glass.value, ...all.glass };
  } catch (error) {
    toast.error(apiErrorMessage(error));
  }
});

async function save(key: string, value: unknown) {
  saving.value = key;
  try {
    await api.put(`/admin/settings/${key}`, value);
    toast.success('Saved. Refresh your site to see it.');
  } catch (error) {
    toast.error(apiErrorMessage(error));
  } finally {
    saving.value = '';
  }
}

/** WCAG contrast ratio of white text on a color (warning only). */
function contrastOnWhite(hex: string) {
  const ch = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
  return 1.05 / (l + 0.05);
}
const current = computed(() => presets.value.find((p) => p.key === theme.value.preset));

/** Preset + the mode visitors see first, picked together on the preset card. */
const modes = ['dark', 'light'] as const;
const isSelected = (key: string, mode: 'dark' | 'light') => theme.value.preset === key && theme.value.defaultMode === mode;
function pickPreset(key: string, mode: 'dark' | 'light') {
  if (theme.value.preset !== key) theme.value.primaryColor = null; // a new preset starts with its own accent
  theme.value.preset = key;
  theme.value.defaultMode = mode;
}
const customColor = computed({
  get: () => theme.value.primaryColor ?? current.value?.dark.primary ?? '#4f7cff',
  set: (v: string) => (theme.value.primaryColor = v),
});
</script>

<template>
  <div class="space-y-6">
    <AdminPageHeader title="Settings" description="Look and feel of your portfolio.">
      <UiButton variant="secondary" icon="lucide:external-link" href="/" external>View site</UiButton>
    </AdminPageHeader>

    <div class="flex gap-2 border-b border-border">
      <button
        v-for="t in [{ k: 'theme', l: 'Theme' }, { k: 'effects', l: 'Effects' }, { k: 'general', l: 'Site & SEO' }] as const"
        :key="t.k"
        class="-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition"
        :class="tab === t.k ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text'"
        @click="tab = t.k"
      >
        {{ t.l }}
      </button>
    </div>

    <!-- Theme -->
    <template v-if="tab === 'theme'">
      <AdminCard title="Preset" description="Click the Dark or Light side of a preset to use it in that mode (the mode visitors see first).">
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="p in presets"
            :key="p.key"
            class="overflow-hidden rounded-xl border-2 transition"
            :class="theme.preset === p.key ? 'border-primary' : 'border-border hover:border-muted'"
          >
            <div class="flex h-24">
              <button
                v-for="m in modes"
                :key="m"
                type="button"
                class="relative flex flex-1 flex-col justify-center gap-1.5 p-3 text-left outline-offset-[-3px] transition"
                :class="isSelected(p.key, m) && 'ring-3 ring-inset ring-primary'"
                :style="{ background: p[m].bg }"
                :aria-pressed="isSelected(p.key, m)"
                :aria-label="`${p.name}, ${m} mode`"
                @click="pickPreset(p.key, m)"
              >
                <span class="flex items-center gap-1 text-[11px] font-semibold tracking-wide uppercase" :style="{ color: p[m].muted }">
                  <Icon :name="m === 'dark' ? 'lucide:moon' : 'lucide:sun'" class="size-3" />
                  {{ m }}
                  <Icon v-if="isSelected(p.key, m)" name="lucide:check" class="ml-auto size-3.5" :style="{ color: p[m].primary }" />
                </span>
                <span class="h-2 w-3/4 rounded" :style="{ background: p[m].text }" />
                <span class="h-2 w-1/2 rounded" :style="{ background: p[m].primary }" />
              </button>
            </div>
            <div class="p-3">
              <p class="text-sm font-medium text-text">{{ p.name }}</p>
              <p class="text-xs text-muted">{{ p.description }}</p>
            </div>
          </div>
        </div>
      </AdminCard>
      <AdminCard title="Colors & mode">
        <div class="space-y-4">
          <UiField label="Accent color" :hint="theme.primaryColor ? 'Custom color' : 'From the preset'">
            <div class="flex items-center gap-3">
              <input v-model="customColor" type="color" class="h-11 w-16 cursor-pointer rounded-lg border border-border bg-transparent" />
              <UiButton v-if="theme.primaryColor" size="sm" variant="ghost" @click="theme.primaryColor = null">Use preset color</UiButton>
              <UiBadge v-if="contrastOnWhite(customColor) < 3" color="warning">Low contrast with white button text</UiBadge>
            </div>
          </UiField>
          <UiSwitch v-model="theme.allowToggle" label="Visitors can switch Dark / Light" />
        </div>
      </AdminCard>
      <AdminCard title="Layout" description="How the portal pages are arranged. On phones, Sidebar falls back to Classic; the other layouts keep their own navigation (Minimal and Fullscreen open a full-screen menu).">
        <div class="grid gap-3 sm:grid-cols-2">
          <button
            v-for="l in layouts"
            :key="l.key"
            type="button"
            class="flex items-start gap-3 rounded-xl border-2 p-3 text-left transition"
            :class="theme.layout === l.key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted'"
            :aria-pressed="theme.layout === l.key"
            @click="theme.layout = l.key"
          >
            <span class="grid size-10 shrink-0 place-items-center rounded-lg" :class="theme.layout === l.key ? 'bg-primary text-on-primary' : 'bg-text/5 text-muted'">
              <Icon :name="l.icon" class="size-5" />
            </span>
            <span>
              <span class="block text-sm font-medium text-text">{{ l.name }}</span>
              <span class="block text-xs text-muted">{{ l.description }}</span>
            </span>
          </button>
        </div>
      </AdminCard>
      <AdminCard title="Background" description="Animated background of the hero section (also behind the intro screen).">
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            v-for="b in backgrounds"
            :key="b.key"
            type="button"
            class="flex items-start gap-3 rounded-xl border-2 p-3 text-left transition"
            :class="theme.background === b.key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted'"
            :aria-pressed="theme.background === b.key"
            @click="theme.background = b.key"
          >
            <span class="grid size-10 shrink-0 place-items-center rounded-lg" :class="theme.background === b.key ? 'bg-primary text-on-primary' : 'bg-text/5 text-muted'">
              <Icon :name="b.icon" class="size-5" />
            </span>
            <span>
              <span class="block text-sm font-medium text-text">{{ b.name }}</span>
              <span class="block text-xs text-muted">{{ b.description }}</span>
            </span>
          </button>
        </div>
      </AdminCard>
      <AdminCard v-if="usesParticles" :title="theme.background === 'stars' ? 'Starfield' : 'Particle network'">
        <div class="grid gap-4 sm:grid-cols-2">
          <UiInput v-model="theme.particles.density" label="Density" :options="[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]" />
          <UiField v-if="theme.background === 'particles'" :label="`Line length: ${theme.particles.linkDistance}px`">
            <input v-model.number="theme.particles.linkDistance" type="range" min="80" max="220" step="10" class="w-full accent-primary" />
          </UiField>
          <UiField :label="`Speed: ${theme.particles.speed}`">
            <input v-model.number="theme.particles.speed" type="range" min="0.05" max="1" step="0.05" class="w-full accent-primary" />
          </UiField>
          <div class="space-y-3">
            <UiSwitch v-model="theme.particles.interactive" label="React to the mouse" />
            <UiSwitch v-model="theme.particles.clickAddsDots" label="Clicks add dots" />
            <UiSwitch v-model="theme.particles.depthLayers" label="Depth layers" />
          </div>
        </div>
      </AdminCard>
      <UiButton icon="lucide:save" :loading="saving === 'theme'" @click="save('theme', theme)">Save theme</UiButton>
    </template>

    <!-- Effects -->
    <template v-if="tab === 'effects'">
      <AdminCard title="Animations" description="Visitors who prefer reduced motion never see animations.">
        <div class="space-y-4">
          <UiSwitch v-model="animations.enabled" label="Animations" hint="Off = the site is completely static" />
          <UiSwitch v-model="animations.typingEffect" label="Typing effect in the hero" />
          <UiSwitch v-model="animations.scrollReveal" label="Fade in sections while scrolling" />
          <UiInput
            v-model="animations.clickEffect.type"
            label="Click effect"
            hint="Also needs 'Click effect' on in Features"
            :options="[{ value: 'ripple', label: 'Ripple' }, { value: 'connect', label: 'Connect (pull the hero dots)' }, { value: 'none', label: 'None' }]"
          />
          <UiButton icon="lucide:save" :loading="saving === 'animations'" @click="save('animations', animations)">Save</UiButton>
        </div>
      </AdminCard>
      <AdminCard title="Glass design">
        <div class="space-y-4">
          <UiSwitch v-model="glass.enabled" label="Frosted glass panels" hint="Off = solid panels" />
          <UiButton icon="lucide:save" :loading="saving === 'glass'" @click="save('glass', glass)">Save</UiButton>
        </div>
      </AdminCard>
    </template>

    <!-- General + SEO -->
    <template v-if="tab === 'general'">
      <AdminCard title="Site">
        <div class="space-y-4">
          <UiInput v-model="general.siteName" label="Site name" hint="Shown in the navbar when there is no logo; also the logo's alt text" />
          <AdminMediaInput
            v-model="general.logoId"
            :preview="logoPreview"
            label="Logo (optional)"
            accept="image/png,image/webp,image/jpeg"
            remove-background
            hint="Replaces the site name in the navbar. A transparent PNG or WebP, at least 64px tall, works best."
          />
          <UiField v-if="general.logoId" label="Logo color" hint="Text or accent color repaints a one-color logo so it stays clear in both dark and light mode.">
            <div class="grid gap-3 sm:grid-cols-3">
              <button
                v-for="c in logoColors"
                :key="c.key"
                type="button"
                class="rounded-xl border-2 p-3 text-left transition"
                :class="general.logoColor === c.key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted'"
                :aria-pressed="general.logoColor === c.key"
                @click="general.logoColor = c.key"
              >
                <span class="block text-sm font-medium text-text">{{ c.name }}</span>
                <span class="block text-xs text-muted">{{ c.description }}</span>
              </button>
            </div>
          </UiField>
          <UiButton icon="lucide:save" :loading="saving === 'general'" @click="save('general', general)">Save</UiButton>
        </div>
      </AdminCard>
      <AdminCard title="Default SEO" description="Used when a page has no SEO of its own (Portal content → Page SEO).">
        <div class="space-y-4">
          <UiInput v-model="seo.defaultTitle.en" label="Default title" :maxlength="70" />
          <UiInput v-model="seo.titleTemplate" label="Title template" hint="%s is replaced by the page title, e.g. %s · Sokkean" />
          <UiInput v-model="seo.defaultDescription.en" label="Default description" textarea :rows="2" :maxlength="160" />
          <UiButton icon="lucide:save" :loading="saving === 'seo'" @click="save('seo', seo)">Save</UiButton>
        </div>
      </AdminCard>
    </template>
  </div>
</template>
