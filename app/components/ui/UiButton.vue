<script setup lang="ts">
/**
 * The only button component (docs: "always use UiButton"). Renders <NuxtLink>, <a> or <button>,
 * with optional icon, loading state and the shared press ripple.
 */
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    to?: string;
    href?: string;
    type?: 'button' | 'submit';
    icon?: string;
    iconPosition?: 'left' | 'right';
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    external?: boolean;
  }>(),
  { variant: 'primary', size: 'md', type: 'button', iconPosition: 'left' },
);

const { onPointerDown, ripples } = useRipple();

const classes = computed(() => [
  'ui-btn group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-lg font-medium',
  'transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
  'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
  {
    sm: 'h-9 px-3 text-sm',
    md: 'h-11 px-5 text-[15px]',
    lg: 'h-12 px-6 text-base',
  }[props.size],
  {
    primary: 'bg-primary text-on-primary shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-primary/40',
    secondary: 'glass-solid text-text hover:-translate-y-0.5 hover:border-text/40',
    ghost: 'text-muted hover:bg-text/5 hover:text-text',
    danger: 'bg-danger/90 text-white hover:bg-danger',
  }[props.variant],
  props.block && 'w-full',
]);

const tag = computed(() => (props.to ? resolveComponent('NuxtLink') : props.href ? 'a' : 'button'));
const isExternalHref = computed(() => props.external || (props.href ? isExternal(props.href) : false));
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :type="!to && !href ? type : undefined"
    :disabled="!to && !href ? disabled || loading : undefined"
    :target="isExternalHref ? '_blank' : undefined"
    :rel="isExternalHref ? 'noopener noreferrer' : undefined"
    :class="classes"
    :data-variant="variant"
    @pointerdown="onPointerDown"
  >
    <span
      v-for="r in ripples"
      :key="r.id"
      class="pointer-events-none absolute rounded-full bg-current opacity-30"
      :style="{ left: `${r.x}px`, top: `${r.y}px`, width: `${r.size}px`, height: `${r.size}px`, animation: 'ripple 0.6s ease-out forwards' }"
    />
    <Icon v-if="loading" name="lucide:loader-circle" class="size-4 animate-spin" />
    <Icon
      v-else-if="icon && iconPosition === 'left'"
      :name="icon"
      class="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
    />
    <slot />
    <Icon
      v-if="icon && iconPosition === 'right' && !loading"
      :name="icon"
      class="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
    />
  </component>
</template>
