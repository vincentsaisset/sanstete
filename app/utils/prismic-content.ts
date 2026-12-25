import { asHTML, asImageSrc, asLink } from '@prismicio/client'
import type { Content, ImageField, RichTextField } from '@prismicio/client'
import type { SiteContent } from '~/types/content'

/** Sans image dans Prismic, celle de l'ancien site, gardée dans `public/images/` */
const src = (field: ImageField, w: number, fallback: string) => asImageSrc(field, { w, fit: 'max' }) ?? `/images/${fallback}`
/** L'espace avant `<br>` sépare les mots là où le retour à la ligne est masqué, sur mobile */
const html = (field: RichTextField) => (asHTML(field) ?? '').replace(/<br\s*\/?>/g, ' <br>')
const lines = (...fields: (string | null)[]) => fields.filter(line => !!line) as string[]

/** Assemble les documents Prismic en contenus du site. */
export function toSiteContent (settings: Content.SettingsDocument['data'], home: Content.HomeDocument['data']): SiteContent {
  return {
    settings: {
      siteName: settings.site_name ?? '',
      email: settings.email ?? '',
      linkedin: asLink(settings.linkedin) ?? '',
    },
    home: {
      metaTitle: home.meta_title ?? '',
      metaDescription: home.meta_description ?? '',
      ogImage: src(home.meta_image, 1200, 'share.png'),
      intro: {
        title: home.intro_title ?? '',
        label: home.intro_label ?? '',
        html: html(home.intro_text),
        background: src(home.intro_background, 2000, 'home/intro-background.webp'),
        images: {
          back: src(home.intro_window_back, 600, 'home/intro-back.webp'),
          front: src(home.intro_window_front, 600, 'home/intro-front.webp'),
          left: src(home.intro_window_left, 600, 'home/intro-left.webp'),
          right: src(home.intro_window_right, 600, 'home/intro-right.webp'),
        },
      },
      success: {
        title: home.success_title ?? '',
        label: home.success_label ?? '',
        html: html(home.success_text),
        figures: home.figures.map(({ value, line_1, line_2 }) => ({ value: value ?? '', lines: lines(line_1, line_2) })),
      },
      role: {
        title: home.role_title ?? '',
        label: home.role_label ?? '',
        items: home.role_items.map(({ title, text }) => ({ title: title ?? '', text: text ?? '' })),
        background: src(home.role_background, 2000, 'home/role-background.webp'),
        images: {
          back: src(home.role_window_back, 600, 'home/role-back.webp'),
          front: src(home.role_window_front, 600, 'home/role-front.webp'),
          window: src(home.role_window, 600, 'home/role-window.webp'),
        },
      },
      projects: {
        title: home.projects_title ?? '',
        label: home.projects_label ?? '',
        html: html(home.projects_text),
        items: home.projects.map(({ line_1, line_2, link, tags }) => ({
          lines: lines(line_1, line_2),
          url: asLink(link) ?? '',
          tags: (tags ?? '').split(',').map(tag => tag.trim()).filter(Boolean),
        })),
      },
      contact: {
        title: home.contact_title ?? '',
        heading: lines(home.contact_heading_1, home.contact_heading_2),
      },
    },
  }
}
