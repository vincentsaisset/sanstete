import { cookie } from '@prismicio/client'
import { SITE_CONTENT_KEY } from '~/composables/useSiteContent'
import { toSiteContent } from '~/utils/prismic-content'

/** Charge les contenus avant l'affichage. Dans le navigateur, ils viennent de la page générée, sans appel à Prismic. */
export default defineNuxtPlugin({
  name: 'site-content',
  dependsOn: ['prismic:setup'],
  async setup () {
    const { client } = usePrismic()
    const previewing = import.meta.client && !!useCookie(cookie.preview).value

    const { error, refresh } = await useAsyncData(SITE_CONTENT_KEY, async () => {
      const [settings, home] = await Promise.all([client.getSingle('settings'), client.getSingle('home')])
      return toSiteContent(settings.data, home.data)
    })
    if (error.value) { throw error.value }

    if (previewing) {
      // Site statique : la page générée contient les contenus publiés, pas ceux de la prévisualisation
      await refresh()
      window.addEventListener('prismicPreviewUpdate', () => window.location.reload())
    }
  },
})
