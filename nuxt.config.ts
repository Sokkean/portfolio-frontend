import tailwindcss from '@tailwindcss/vite';

const isProd = process.env.NODE_ENV === 'production';
const apiTarget = process.env.NUXT_API_PROXY_TARGET ?? 'http://localhost:3001';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },

  modules: ['@nuxt/icon', '@pinia/nuxt', '@vueuse/nuxt'],

  css: ['@fontsource-variable/inter', '~/assets/css/main.css'],

  // components/sections/SectionHero.vue → <SectionHero> (not <SectionsSectionHero>)
  components: [{ path: '~/components/sections', pathPrefix: false }, '~/components'],

  vite: { plugins: [tailwindcss()] },

  hooks: {
    // Nuxt (≤4.7.1) still sets the deprecated `css.devSourcemap`, which makes Vite 8 warn on every
    // start. Move the value to its replacement, `dev.sourcemap.css`. Remove once Nuxt stops setting it.
    'vite:extendConfig'(config) {
      const devSourcemap = config.css?.devSourcemap;
      if (devSourcemap === undefined) return;
      delete config.css!.devSourcemap;
      const current = config.dev?.sourcemap;
      const sourcemap = typeof current === 'boolean' ? { js: current } : current;
      // `config.dev` is typed read-only in the hook, so replace it via Object.assign.
      Object.assign(config, { dev: { ...config.dev, sourcemap: { ...sourcemap, css: devSourcemap } } });
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  runtimeConfig: {
    // Server-side calls go straight to the API (no proxy hop).
    apiBase: `${apiTarget}/api`,
    // Shared with the backend's PROXY_SECRET (server/utils/backend-headers.ts). Secret: NUXT_API_PROXY_SECRET.
    apiProxySecret: '',
    revalidateSecret: '',
    public: {
      apiBase: '/api',
      siteUrl: 'http://localhost:3002',
      turnstileSiteKey: '',
      umamiId: '',
      umamiHost: '',
    },
  },

  routeRules: {
    // Browser → /api/** is proxied to the backend by server/routes/api/[...path].ts (same domain,
    // cookies stay first-party), which also passes on the visitor's IP for the backend's rate limits.
    '/admin/**': { ssr: false, headers: { 'x-robots-tag': 'noindex, nofollow' } },
    // Edge cache in production, cleared by the backend on publish (server/routes/_revalidate.post.ts).
    ...(isProd && {
      '/': { swr: 3600 },
      '/projects/**': { swr: 3600 },
      '/contact': { swr: 3600 },
    }),
  },

  icon: {
    // Production: icon data is fetched from jsDelivr on demand instead of bundled (the full
    // collections are ~14 MB; Workers Free allows 3 MB gzipped). Icons are picked dynamically in admin.
    serverBundle: { collections: ['lucide', 'logos', 'simple-icons'], ...(isProd && { remote: 'jsdelivr' as const }) },
    // Default is /api/_nuxt_icon, but /api belongs to the NestJS backend.
    localApiEndpoint: '/_nuxt_icon',
  },

  experimental: {
    viewTransition: true,
  },

  // Production runs on Cloudflare Workers Free (frontend/wrangler.jsonc, docs/architecture/deployment.md).
  // SSR page cache (swr route rules) lives in the KV namespace bound as CACHE.
  ...(isProd && {
    nitro: {
      preset: 'cloudflare_module',
      cloudflare: { deployConfig: false, nodeCompat: true },
      storage: { cache: { driver: 'cloudflare-kv-binding', binding: 'CACHE' } },
    },
  }),

  typescript: { strict: true },
});
