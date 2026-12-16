# Portal Feature: SEO & Sharing

**Phase:** MVP (meta + sitemap), Phase 2 (generated OG images, share buttons)
**Toggle keys:** `portal_share_buttons` (SEO itself is always on)
**Admin pages:** `/admin/portal/seo` (per page), `/admin/settings` (default SEO)

## Overview

Makes the portfolio easy to find on Google and look good when shared on Facebook, LinkedIn, Telegram and X.

## What Visitors (and search engines) Get

| Item | Details |
|---|---|
| **Meta tags** | Title, description, canonical URL on every page (SSR) |
| **Open Graph / Twitter cards** | Title, description, image; project and post pages use their own cover image |
| **Generated OG image** | If a project/post has no image, an image is generated with the title on the theme background |
| **Sitemap** | `/sitemap.xml` with all published pages of active features, updated automatically |
| **robots.txt** | Allows the portal, blocks `/admin` |
| **Structured data** | JSON-LD: `Person` on home, `CreativeWork` on projects, `BlogPosting` on posts |
| **Share buttons** | On project and post pages: Facebook, LinkedIn, Telegram, X, copy link |

## Business Flow

```
Admin sets SEO per page (Portal Content) and default SEO (Site Settings)
Visitor/crawler opens /projects/my-api
  → SSR useSeoMeta: project SEO → else page SEO → else default SEO
  → JSON-LD injected → OG image: project cover → else generated image
Admin publishes a project → sitemap includes it on next request (cached 1 hour)
```

## Business Rules

- Title format follows `titleTemplate` from Site Settings (e.g. `%s · Sokkean`).
- Meta description 50–160 characters (admin form warns outside this range).
- Pages of inactive features and draft content are never in the sitemap.
- `/admin/**` is `noindex` and disallowed in robots.txt.
- Changed slugs return 301 redirects to keep search ranking.

## Frontend

- Server routes: `server/routes/sitemap.xml.ts`, `server/routes/robots.txt.ts` (Workers-safe Nitro routes, cached 1 hour via `routeRules` `swr` and cleared on publish; avoids heavy `@nuxtjs/seo` bundle size on Workers Free)
- Optional Phase 2+ modules: `nuxt-schema-org`, `nuxt-og-image`
- Components: `PortalShareButtons`
- Composables: `usePageSeo.ts` (merges item, page and default SEO)
