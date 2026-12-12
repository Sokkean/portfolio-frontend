<script setup lang="ts">
/**
 * Admin topbar profile menu (docs/features/auth.md): click the name to open account details
 * and quick links (account & password, profile, settings, view site, sign out).
 * Closes on outside click, Escape and page change.
 */
const auth = useAuthStore();
const route = useRoute();
const open = ref(false);
const root = shallowRef<HTMLElement | null>(null);
const trigger = shallowRef<HTMLButtonElement | null>(null);

const initials = computed(() =>
  (auth.user?.name ?? 'A')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
);
const lastLogin = computed(() => (auth.user?.lastLoginAt ? formatDate(auth.user.lastLoginAt, { dateStyle: 'medium', timeStyle: 'short' }) : null));

const links = [
  { to: '/admin/account', label: 'Account & password', icon: 'lucide:shield-check' },
  { to: '/admin/profile', label: 'Edit profile', icon: 'lucide:user-round-pen' },
  { to: '/admin/settings', label: 'Site settings', icon: 'lucide:palette' },
];

function close(focusTrigger = false) {
  open.value = false;
  if (focusTrigger) trigger.value?.focus();
}
onClickOutside(root, () => close());
onKeyStroke('Escape', () => open.value && close(true));
watch(() => route.fullPath, () => close());
</script>

<template>
  <div ref="root" class="relative">
    <button
      ref="trigger"
      type="button"
      class="flex items-center gap-3 rounded-xl py-1.5 pr-2 pl-1.5 text-left transition hover:bg-text/5"
      :class="open && 'bg-text/5'"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-on-primary">{{ initials }}</span>
      <span class="hidden text-sm leading-tight sm:block">
        <span class="block font-medium text-text">{{ auth.user?.name }}</span>
        <span class="block text-xs text-muted">{{ auth.user?.email }}</span>
      </span>
      <Icon name="lucide:chevron-down" class="size-4 text-muted transition duration-200" :class="open && 'rotate-180'" />
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      leave-active-class="transition duration-100 ease-in"
      leave-to-class="opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="open"
        role="menu"
        class="absolute right-0 mt-2 w-72 origin-top-right overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
      >
        <!-- who -->
        <div class="flex items-center gap-3 border-b border-border p-4">
          <span class="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-bold text-on-primary">{{ initials }}</span>
          <div class="min-w-0">
            <p class="truncate font-semibold text-text">{{ auth.user?.name }}</p>
            <p class="truncate text-sm text-muted">{{ auth.user?.email }}</p>
          </div>
        </div>
        <p v-if="lastLogin" class="flex items-center gap-2 border-b border-border px-4 py-2.5 text-xs text-muted">
          <Icon name="lucide:clock" class="size-3.5" /> Last sign-in: {{ lastLogin }}
        </p>

        <!-- links -->
        <div class="p-1.5">
          <NuxtLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            role="menuitem"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text transition hover:bg-text/5"
            :class="route.path === l.to && 'bg-primary/10 text-primary'"
          >
            <Icon :name="l.icon" class="size-4 text-muted" :class="route.path === l.to && 'text-primary'" />{{ l.label }}
          </NuxtLink>
          <a href="/" target="_blank" rel="noopener" role="menuitem" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text transition hover:bg-text/5" @click="close()">
            <Icon name="lucide:external-link" class="size-4 text-muted" />View site
          </a>
        </div>

        <div class="border-t border-border p-1.5">
          <button
            type="button"
            role="menuitem"
            class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-danger transition hover:bg-danger/10"
            @click="auth.logout()"
          >
            <Icon name="lucide:log-out" class="size-4" />Sign out
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
