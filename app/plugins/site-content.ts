import { SITE_CONTENT_KEY } from '~/composables/useSiteContent'
import { toSiteContent } from '~/utils/prismic-content'

/** Charge les contenus avant l'affichage. Dans le navigateur, ils viennent de la page générée, sans appel à Prismic. */
export default defineNuxtPlugin({
  name: 'site-content',
  dependsOn: ['prismic:setup'],
  async setup () {
    const { error } = await useAsyncData(SITE_CONTENT_KEY, async () => {
      if (useRuntimeConfig().public.contentSource === 'local') {
        return (await import('~/content/local')).localContent
      }
      const { client } = usePrismic()
      const [settings, home] = await Promise.all([client.getSingle('settings'), client.getSingle('home')])
      return toSiteContent(settings.data, home.data)
    })
    if (error.value) { throw error.value }
  },
})
