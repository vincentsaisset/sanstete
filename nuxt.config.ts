export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxtjs/prismic'],
  ssr: true,
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      viewport: 'width=device-width, initial-scale=1',
      meta: [{ name: 'theme-color', content: '#ffffff' }],
      link: [
        // Benton Sans et Benton Modern Display, kit Adobe Fonts de l'ancien site
        { rel: 'preconnect', href: 'https://use.typekit.net', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://use.typekit.net/bma0fcg.css' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icons/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/icons/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/icons/apple-touch-icon.png' },
        { rel: 'mask-icon', href: '/icons/safari-pinned-tab.svg', color: '#ed039d' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // `local` : contenus de `app/content/local.ts`. `prismic` : contenus publiés du dépôt de `prismic.config.json`.
      contentSource: 'local', // NUXT_PUBLIC_CONTENT_SOURCE
    },
  },
  compatibilityDate: '2026-12-01',
  nitro: { prerender: { crawlLinks: true, failOnError: true, routes: ['/'] } },
})
