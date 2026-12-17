/** API response types (backend: docs/features/*.md). Public endpoints return plain strings for texts. */

export type Translatable = { en: string; km?: string };

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface Media {
  id: number;
  url: string;
  thumbnailUrl: string | null;
  mimeType: string;
  originalName: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: Translatable | string | null;
  createdAt: string;
}

export interface SocialLink {
  id: number;
  platform: string;
  url: string;
  icon: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface PublicProfile {
  fullName: string;
  title: string;
  bio: string;
  email: string;
  phone: string | null;
  location: string | null;
  yearsExperience: number | null;
  availableForHire: boolean;
  avatar: Media | null;
  cv: Media | null;
  socialLinks: SocialLink[];
}

export interface PortalButton {
  label: string;
  href: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
}

export interface PortalSection<C = Record<string, unknown>> {
  key: string;
  type: string;
  heading: string | null;
  subheading: string | null;
  content: C;
}

export type HeroBackground = 'particles' | 'stars' | 'aurora' | 'grid' | 'dots' | 'gradient' | 'none';

export interface ThemeSettings {
  tokens?: { preset: string; dark: ThemeTokens; light: ThemeTokens };
  preset?: string;
  defaultMode?: 'dark' | 'light' | 'system';
  allowToggle?: boolean;
  primaryColor?: string;
  /** Hero / intro background style (docs/features/theme.md). */
  background?: HeroBackground;
  /** Page layout: floating navbar + hero (classic), a sticky left sidebar on large screens, a bottom icon dock with a focused column (dock), a full-width top bar (topbar) or a full-screen menu (fullscreen). */
  layout?: 'classic' | 'sidebar' | 'dock' | 'topbar' | 'fullscreen';
  particles?: {
    density?: 'low' | 'medium' | 'high';
    linkDistance?: number;
    speed?: number;
    interactive?: boolean;
    clickAddsDots?: boolean;
    depthLayers?: boolean;
  };
}

/** Navbar logo color (Settings → Site & SEO): the file's own colors, or filled with a theme color. */
export type LogoColor = 'original' | 'text' | 'primary';

export interface Portal {
  activeFeatures: string[];
  settings: {
    general?: { siteName?: string; logoId?: number | null; logo?: Media | null; logoColor?: LogoColor };
    seo?: { defaultTitle?: string; titleTemplate?: string; defaultDescription?: string };
    theme?: ThemeSettings;
    animations?: { enabled?: boolean; typingEffect?: boolean; scrollReveal?: boolean; clickEffect?: { type?: string } };
    glass?: { enabled?: boolean };
  };
  profile: PublicProfile;
  navbar: { id: number; label: string; href: string; icon: string | null; targetBlank: boolean }[];
  footer: { text?: string; copyright?: string };
  sections: PortalSection[];
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
}

export interface ProjectCard {
  id: number;
  slug: string;
  title: string;
  summary: string;
  category: { id: number; name: string; slug: string } | null;
  tags: Tag[];
  thumbnail: Media | null;
  demoUrl: string | null;
  repoUrl: string | null;
  isFeatured: boolean;
  publishedAt: string | null;
}

export interface ProjectDetail extends ProjectCard {
  contentHtml: string;
  images: Media[];
  related: ProjectCard[];
}

export interface SkillCategory {
  id: number;
  name: string;
  skills: { id: number; name: string; level: number; icon: string | null }[];
}

export interface Experience {
  id: number;
  company: string;
  companyUrl: string | null;
  position: string;
  location: string | null;
  employmentType: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
}

export interface Seo {
  title: string | null;
  description: string | null;
  titleTemplate: string;
  ogImage: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  lastLoginAt: string | null;
}

export type MessageStatus = 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED' | 'SPAM';
export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: MessageStatus;
  ip: string | null;
  createdAt: string;
  readAt: string | null;
  repliedAt: string | null;
}

export interface Education {
  id: number;
  type: 'DEGREE' | 'CERTIFICATE' | 'COURSE';
  institution: string;
  title: string;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  credentialUrl: string | null;
  description: string | null;
  attachment: Media | null;
}

export interface Service {
  id: number;
  title: string;
  description: string;
  icon: string | null;
  features: string[];
}

export interface Testimonial {
  id: number;
  name: string;
  position: string | null;
  company: string | null;
  avatar: Media | null;
  content: string;
  rating: number;
}

export interface PostCard {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  cover: Media | null;
  tags: Tag[];
  readingTime: number;
  publishedAt: string | null;
}

export interface PostDetail extends PostCard {
  contentHtml: string;
  seoTitle: string | null;
  seoDescription: string | null;
  related: PostCard[];
}

export interface ThemeTokens {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  primaryHover: string;
  onPrimary: string;
}
