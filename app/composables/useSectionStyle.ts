/**
 * How home sections are drawn, picked by the page layout (Settings → Theme → Layout),
 * so every layout has its own look (docs/features/portal/navigation-layout.md, "Section styles"):
 *   cards     glass cards, bento grid, logo chips   (Classic, Sidebar)
 *   editorial hairline rows, big type               (Minimal, Fullscreen menu)
 *   compact   résumé-style list, badges, small logos (Dock)
 */
export type SectionStyle = 'cards' | 'editorial' | 'compact';

const STYLE_BY_LAYOUT: Record<string, SectionStyle> = {
  classic: 'cards',
  sidebar: 'cards',
  dock: 'compact',
  topbar: 'editorial',
  fullscreen: 'editorial',
};

export function useSectionStyle() {
  const { data: portal } = usePortal();
  return computed<SectionStyle>(() => STYLE_BY_LAYOUT[portal.value?.settings.theme?.layout ?? 'classic'] ?? 'cards');
}
