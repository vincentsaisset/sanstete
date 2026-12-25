const SITE_URL = 'https://sanstete.com'

interface PageSeo {
  title: string
  description?: string
  image?: string
}

export function usePageSeo ({ title, description, image }: PageSeo) {
  const { settings } = useSiteContent()
  const url = SITE_URL + useRoute().path
  useSeoMeta({
    title,
    description,
    ogType: 'website',
    ogSiteName: settings.siteName,
    ogLocale: 'fr_FR',
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogImage: image ? new URL(image, SITE_URL).href : undefined,
    twitterCard: 'summary_large_image',
  })
  useHead({ link: [{ rel: 'canonical', href: url }] })
}
