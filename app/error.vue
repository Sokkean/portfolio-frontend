<script setup lang="ts">
import type { NuxtError } from '#app';

/** 404 / 500 pages (docs/features/portal/error-pages.md). Never shows stack traces. */
const props = defineProps<{ error: NuxtError }>();
const is404 = computed(() => props.error.statusCode === 404);
useHead({ title: is404.value ? 'Page not found' : 'Something went wrong' });
</script>

<template>
  <div class="relative grid min-h-screen place-items-center overflow-hidden px-4">
    <PortalParticleNetwork />
    <div class="glass-strong glass-highlight enter relative max-w-md rounded-3xl p-10 text-center">
      <p class="bg-gradient-to-r from-primary to-text bg-clip-text text-7xl font-bold text-transparent">{{ error.statusCode }}</p>
      <h1 class="mt-4 text-2xl font-bold text-text">{{ is404 ? 'Page not found' : 'Something went wrong' }}</h1>
      <p class="mt-2 text-muted">
        {{ is404 ? "The page you're looking for doesn't exist or was moved." : 'Please try again in a moment.' }}
      </p>
      <div class="mt-8 flex justify-center gap-3">
        <UiButton icon="lucide:house" @click="clearError({ redirect: '/' })">Home</UiButton>
        <UiButton v-if="is404" variant="secondary" @click="clearError({ redirect: '/projects' })">Projects</UiButton>
        <UiButton v-else variant="secondary" icon="lucide:rotate-cw" @click="clearError()">Try again</UiButton>
      </div>
    </div>
  </div>
</template>
