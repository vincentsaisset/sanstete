import type { SiteContent } from '~/types/content'

/** Contenus repris de l'ancien site, utilisés tant que le dépôt Prismic n'est pas branché. */
export const localContent: SiteContent = {
  settings: {
    siteName: 'Sans Tête',
    email: 'hello@sanstete.com',
    linkedin: 'https://www.linkedin.com/company/sans-tête',
  },
  home: {
    metaTitle: 'Sans Tête | Agence Crowdfunding',
    metaDescription: 'Nous réunissons, activons et animons des communautés pour celles et ceux qui sortent des sentiers battus.',
    ogImage: '/images/share.png',
    intro: {
      title: 'Ouvrir la voie',
      label: 'Ouvrir la voie',
      html: '<p><strong>Toutes les idées <br>n’empruntent pas le même <br>chemin.</strong></p><p>Nous réunissons, activons et animons des communautés pour celles et ceux qui sortent des sentiers battus.</p>',
      background: '/images/home/intro-background.webp',
      images: {
        back: '/images/home/intro-back.webp',
        front: '/images/home/intro-front.webp',
        left: '/images/home/intro-left.webp',
        right: '/images/home/intro-right.webp',
      },
    },
    success: {
      title: 'Films . Medias',
      label: 'Films & Médias',
      html: '<p>Depuis 2017, <br>nous accompagnons la promotion <br>et le financement participatif <br>de films et de médias.</p>',
      figures: [
        { value: '1', lines: ['film sur', 'Netflix'] },
        { value: '6', lines: ['films', 'produits'] },
        { value: '1', lines: ['média', 'sauvé'] },
        { value: '2', lines: ['médias', 'créés'] },
        { value: '+', lines: ['de 800\u202F000\u202F€', 'récoltés'] },
      ],
    },
    role: {
      title: 'Notre rôle',
      label: 'Notre rôle',
      items: [
        { title: 'Recommandation stratégique', text: 'Stratégie de contenu, ciblage publicitaire, retargeting, influenceurs, calendrier de publication...' },
        { title: 'Conception rédaction', text: 'Wording, storytelling, brand content, formats réseaux sociaux.' },
        { title: 'Conception graphique', text: 'Création de visuels, vidéos, gifs...' },
        { title: 'Community management', text: 'Animation, modération, stratégie de fidélisation, growth hacking.' },
      ],
      background: '/images/home/role-background.webp',
      images: {
        back: '/images/home/role-back.webp',
        front: '/images/home/role-front.webp',
        window: '/images/home/role-window.webp',
      },
    },
    projects: {
      title: 'Financement',
      label: 'Financement',
      html: '<p>Sur une plateforme de crowdfunding <br>ou directement sur votre site web...</p>',
      items: [
        { lines: ['Paris', 'est à Nous'], url: 'https://www.kickstarter.com/projects/1335564388/paris-est-une-fete', tags: ['Film', 'Netflix', 'Kickstarter'] },
        { lines: ['La (très)', 'grande évasion'], url: 'https://www.kisskissbankbank.com/fr/projects/la-tres-grande-evasion', tags: ['Documentaire', 'Cinéma', 'KissKissBankBank'] },
        { lines: ['Datagueule'], url: 'https://www.kisskissbankbank.com/fr/projects/dtg-utopies', tags: ['Documentaire', 'Youtube', 'KissKissBankBank'] },
        { lines: ['StreetPress'], url: 'https://www.streetpress.com/soutenir', tags: ['Média', 'Membership', 'Sans Plateforme'] },
        { lines: ['Disclose'], url: 'https://www.kisskissbankbank.com/fr/projects/disclose-devenez-lanceur-d-enquetes', tags: ['Média', 'Web', 'KissKissBankBank'] },
      ],
    },
    contact: {
      title: 'Nous contacter.',
      heading: ['Vous voulez nous', 'rencontrer ?'],
    },
  },
}
