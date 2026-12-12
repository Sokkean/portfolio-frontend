import type { PortalButton } from '~/types/api';

export interface HeroContent {
  greeting?: string;
  description?: string;
  typingWords?: string[];
  primaryButton?: PortalButton;
  secondaryButton?: PortalButton;
}

/** The hero's call-to-action buttons (Portal Content → Hero), used by the hero and the sidebar layout. */
export function heroButtons(content: HeroContent | undefined) {
  return [
    content?.primaryButton && { ...content.primaryButton, variant: 'primary' as const },
    content?.secondaryButton && { ...content.secondaryButton, variant: 'secondary' as const },
  ].filter(Boolean) as (PortalButton & { variant: 'primary' | 'secondary' })[];
}
