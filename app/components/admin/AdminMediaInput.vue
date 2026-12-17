<script setup lang="ts">
import type { Media } from '~/types/api';

/**
 * Upload or replace one file (image or PDF) and keep its media id
 * (docs/features/media.md: features store media ids, never URLs).
 */
const id = defineModel<number | null>({ default: null });
const props = withDefaults(defineProps<{
  label?: string;
  accept?: string;
  preview?: Media | null;
  hint?: string;
  /** Offer "Remove solid background" (on by default): clears a flat white / black background before upload (logos). */
  removeBackground?: boolean;
}>(), {
  accept: 'image/jpeg,image/png,image/webp,image/gif',
});
const emit = defineEmits<{ uploaded: [media: Media] }>();

const api = useApi();
const toast = useToast();
const current = ref<Media | null>(props.preview ?? null);
const uploading = ref(false);
const input = shallowRef<HTMLInputElement | null>(null);
const stripBackground = ref(true);

watch(() => props.preview, (p) => (current.value = p ?? null));

async function onFile(event: Event) {
  let file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return toast.error('File is larger than 5 MB');
  const body = new FormData();
  uploading.value = true;
  try {
    if (props.removeBackground && stripBackground.value && file.type.startsWith('image/') && file.type !== 'image/gif') file = await removeSolidBackground(file);
    body.append('files', file);
    const [media] = await api.post<Media[]>('/admin/media', body);
    if (media) {
      current.value = media;
      id.value = media.id;
      emit('uploaded', media);
    }
  } catch (error) {
    toast.error(apiErrorMessage(error));
  } finally {
    uploading.value = false;
    if (input.value) input.value.value = '';
  }
}

function clear() {
  current.value = null;
  id.value = null;
}
</script>

<template>
  <UiField :label="label" :hint="hint">
    <div class="flex items-center gap-4 rounded-xl border border-dashed border-border p-3">
      <div class="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-text/5">
        <img v-if="current && current.mimeType.startsWith('image/')" :src="current.thumbnailUrl ?? current.url" alt="" class="size-full" :class="removeBackground ? 'object-contain p-1' : 'object-cover'" />
        <Icon v-else-if="current" name="lucide:file-text" class="size-8 text-primary" />
        <Icon v-else name="lucide:image" class="size-8 text-muted/50" />
      </div>
      <div class="min-w-0 flex-1 space-y-2">
        <p class="truncate text-sm text-text">{{ current ? current.originalName : 'No file' }}</p>
        <div class="flex flex-wrap gap-2">
          <UiButton size="sm" variant="secondary" icon="lucide:upload" :loading="uploading" @click="input?.click()">
            {{ current ? 'Replace' : 'Upload' }}
          </UiButton>
          <UiButton v-if="current" size="sm" variant="ghost" icon="lucide:x" @click="clear">Remove</UiButton>
          <UiButton v-if="current" size="sm" variant="ghost" icon="lucide:external-link" :href="current.url" external>Open</UiButton>
        </div>
        <UiSwitch v-if="removeBackground" v-model="stripBackground" label="Remove solid background" hint="Clears a white or black box around the image on upload" />
      </div>
      <input ref="input" type="file" class="hidden" :accept="accept" @change="onFile" />
    </div>
  </UiField>
</template>
