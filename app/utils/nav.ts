/** Default icons for menu links without one, keyed by section id or page path (Home is `home`). */
const NAV_ICONS: Record<string, string> = {
  home: 'lucide:house',
  about: 'lucide:user-round',
  skills: 'lucide:layers',
  projects: 'lucide:folder-kanban',
  experience: 'lucide:briefcase-business',
  education: 'lucide:graduation-cap',
  services: 'lucide:sparkles',
  testimonials: 'lucide:message-square-quote',
  blog: 'lucide:notebook-pen',
  contact: 'lucide:mail',
};

/** The icon for a menu link: the one set in admin, else a default from its target (`/#about`, `/projects`, `/`). */
export function navIcon(item: { href: string; icon?: string | null }) {
  if (item.icon) return item.icon;
  const key = item.href.split('#')[1] || item.href.split('/').filter(Boolean)[0] || 'home';
  return NAV_ICONS[key] ?? 'lucide:circle-dot';
}

/** The brand shown in the navbar, top bar and menu: the site name from Settings, else the owner's name. */
export function siteBrand(portal: { settings: { general?: { siteName?: string } }; profile: { fullName: string } }) {
  return portal.settings.general?.siteName ?? portal.profile.fullName;
}
