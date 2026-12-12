<script setup lang="ts">
import type { Media, Paginated, Translatable } from '~/types/api';

/** docs/features/media.md: every uploaded image and file in one place. */
definePageMeta({ layout: 'admin' });

const api = useApi();
const toast = useToast();
const { confirm } = useConfirm();
const type = ref<'' | 'image' | 'file'>('');
const q = ref('');
const page = ref(1);
const result = ref<Paginated<Media> | null>(null);
const uploading = ref(false);
const input = shallowRef<HTMLInputElement | null>(null);
const selected = ref<Media | null>(null);
const alt = ref('');

async function load() {
  try {
    result.value = await api.list<Media>('/admin/media', { page: page.value, limit: 24, type: type.value || undefined, q: q.value || undefined });
  } catch (error) {
    toast.error(apiErrorMessage(error));
  }
}
const reload = useDebounceFn(() => ((page.value = 1), load()), 300);
watch([type, q], reload);
watch(page, load, { immediate: true });

async function upload(files: FileList | null) {
  if (!files?.length) return;
  const body = new FormData();
  for (const f of Array.from(files).slice(0, 10)) body.append('files', f);
  uploading.value = true;
  try {
    const added = await api.post<Media[]>('/admin/media', body);
    toast.success(`${added.length} file(s) uploaded`);
    page.value = 1;
    await load();
  } catch (error) {
    toast.error(apiErrorMessage(error));
  } finally {
    uploading.value = false;
    if (input.value) input.value.value = '';
  }
}

function open(m: Media) {
  selected.value = m;
  alt.value = (m.alt as Translatable | null)?.en ?? '';
}

async function saveAlt() {
  if (!selected.value) return;
  try {
    selected.value = await api.patch<Media>(`/admin/media/${selected.value.id}`, { alt: { en: alt.value || selected.value.originalName } });
    toast.success('Alt text saved');
    await load();
  } catch (error) {
    toast.error(apiErrorMessage(error));
  }
}

async function remove() {
  const m = selected.value;
  if (!m || !(await confirm({ title: 'Delete this file?', message: m.originalName, confirmLabel: 'Delete', danger: true }))) return;
  try {
    await api.delete(`/admin/media/${m.id}`);
    selected.value = null;
    toast.success('Deleted');
    await load();
  } catch (error) {
    toast.error(apiErrorMessage(error)); // e.g. "File is still used in: Profile"
  }
}

async function copyUrl(m: Media) {
  await navigator.clipboard.writeText(new URL(m.url, window.location.origin).href);
  toast.success('URL copied');
}

const dragOver = ref(false);
</script>

<template>
  <div class="space-y-6">
    <AdminPageHeader title="Media library" description="Images are resized and converted to WebP automatically. Files still in use can't be deleted.">
      <UiInput v-model="q" placeholder="Search file name" />
      <UiInput v-model="type" :options="[{ value: '', label: 'All' }, { value: 'image', label: 'Images' }, { value: 'file', label: 'Files' }]" />
      <UiButton icon="lucide:upload" :loading="uploading" @click="input?.click()">Upload</UiButton>
      <input ref="input" type="file" multiple class="hidden" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" @change="upload(($event.target as HTMLInputElement).files)" />
    </AdminPageHeader>

    <div
      class="rounded-2xl border-2 border-dashed p-4 transition"
      :class="dragOver ? 'border-primary bg-primary/5' : 'border-border'"
      @dragover.prevent="dragOver = true"
      @dragleave="dragOver = false"
      @drop.prevent="(dragOver = false), upload($event.dataTransfer?.files ?? null)"
    >
      <p class="mb-4 text-center text-sm text-muted">Drop files here (JPG, PNG, WEBP, GIF, PDF · max 5 MB · up to 10 at once)</p>
      <UiEmpty v-if="result && !result.data.length" icon="lucide:images" title="No files yet" />
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <button
          v-for="m in result?.data"
          :key="m.id"
          class="group relative aspect-square overflow-hidden rounded-xl border border-border bg-surface text-left transition hover:border-primary"
          @click="open(m)"
        >
          <img v-if="m.mimeType.startsWith('image/')" :src="m.thumbnailUrl ?? m.url" :alt="m.originalName" loading="lazy" class="size-full object-cover" />
          <span v-else class="grid size-full place-items-center"><Icon name="lucide:file-text" class="size-10 text-primary" /></span>
          <span class="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-[11px] text-white opacity-0 transition group-hover:opacity-100">{{ m.originalName }}</span>
        </button>
      </div>
      <UiPagination v-model="page" :meta="result?.meta" class="mt-4" />
    </div>

    <UiModal :model-value="!!selected" :title="selected?.originalName" size="lg" @update:model-value="selected = null">
      <div v-if="selected" class="space-y-4">
        <img v-if="selected.mimeType.startsWith('image/')" :src="selected.url" :alt="alt" class="max-h-96 w-full rounded-xl object-contain" />
        <p class="text-sm text-muted">
          {{ selected.mimeType }} · {{ formatBytes(selected.size) }}<span v-if="selected.width"> · {{ selected.width }}×{{ selected.height }}</span> · {{ formatDate(selected.createdAt) }}
        </p>
        <form v-if="selected.mimeType.startsWith('image/')" class="flex items-end gap-2" @submit.prevent="saveAlt">
          <UiInput v-model="alt" class="flex-1" label="Alt text" hint="Describe the image (accessibility and SEO)" />
          <UiButton type="submit" variant="secondary">Save</UiButton>
        </form>
      </div>
      <template #footer>
        <UiButton variant="ghost" icon="lucide:trash-2" @click="remove">Delete</UiButton>
        <UiButton variant="secondary" icon="lucide:copy" @click="selected && copyUrl(selected)">Copy URL</UiButton>
        <UiButton icon="lucide:external-link" :href="selected?.url" external>Open</UiButton>
      </template>
    </UiModal>
  </div>
</template>
