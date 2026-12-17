<script setup lang="ts">
withDefaults(defineProps<{ color?: 'primary' | 'success' | 'danger' | 'muted' | 'warning' }>(), { color: 'muted' });
</script>

<template>
  <span
    class="ui-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="{
      primary: 'bg-primary/15 text-primary',
      success: 'bg-success/15 text-success',
      danger: 'bg-danger/15 text-danger',
      warning: 'bg-warning/15 text-warning',
      muted: 'bg-text/8 text-muted',
    }[color]"
  >
    <slot />
  </span>
</template>
