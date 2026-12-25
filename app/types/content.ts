/** Contenus du site, indépendants de Prismic (voir `utils/prismic-content.ts`). */
export interface HomeSection {
  /** Grand titre qui défile en fond */
  title: string
  /** Libellé vertical à gauche de l'écran */
  label: string
}

export interface Project {
  /** Une ou deux lignes */
  lines: string[]
  url: string
  tags: string[]
}

export interface SiteContent {
  settings: { siteName: string, email: string, linkedin: string }
  home: {
    metaTitle: string
    metaDescription: string
    ogImage: string
    intro: HomeSection & {
      html: string
      background: string
      /** Fenêtres : la première et la dernière du sillage, puis celles de gauche et de droite */
      images: { back: string, front: string, left: string, right: string }
    }
    success: HomeSection & { html: string, figures: { value: string, lines: string[] }[] }
    role: HomeSection & {
      items: { title: string, text: string }[]
      background: string
      images: { back: string, front: string, window: string }
    }
    projects: HomeSection & { html: string, items: Project[] }
    contact: { title: string, heading: string[] }
  }
}
