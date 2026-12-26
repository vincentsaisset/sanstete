import { clamp01, gsap, SplitText } from '~/utils/gsap'

/** Écart ajouté avant chaque ligne quand elle entre par le bas de l'écran, en interlignes */
const SPREAD = 1.33

interface Line {
  el: HTMLElement
  /** Haut de la ligne une fois en place, depuis le haut de sa section */
  top: number
  /** Écart maximal avant cette ligne, en px. Nul pour la première d'un bloc. */
  gap: number
}

/**
 * Interlignage lié au défilement, repris du site Make Me Pulse. Les textes de `root` sont découpés en lignes,
 * espacées en bas de l'écran et resserrées une à une, chacune à sa place quand elle atteint le milieu.
 * Seules les lignes bougent, par `transform` : la mise en page ne change pas. Grand écran seulement.
 */
export function createLineSpread (root: HTMLElement) {
  const texts = Array.from(root.querySelectorAll<HTMLElement>('h2, p'))
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let split: SplitText | undefined
  let lines: Line[] = []

  /** À appeler avant de mesurer la section */
  function resize (small: boolean) {
    split?.revert()
    split = undefined
    lines = []
    if (small || still) { return }

    split = SplitText.create(texts, { type: 'lines', tag: 'span', aria: 'none', linesClass: 'line' })
    const origin = root.getBoundingClientRect().top - root.offsetTop
    let block: Element | null | undefined
    for (const el of split.lines as HTMLElement[]) {
      const text = el.closest('h2, p')!
      const first = text.parentElement !== block
      block = text.parentElement
      lines.push({
        el,
        top: el.getBoundingClientRect().top - origin,
        gap: first ? 0 : SPREAD * parseFloat(getComputedStyle(text).lineHeight),
      })
    }
  }

  /** `y` est le déplacement de la section et du texte à l'écran */
  function render (y: number, height: number) {
    let offset = 0
    for (const { el, top, gap } of lines) {
      if (!gap) { offset = 0 }
      // De 0 en bas de l'écran à 1 au milieu
      const progress = clamp01(2 * (1 - (y + top) / height))
      // Chaque ligne porte aussi les écarts des précédentes
      offset += gap * (1 - progress) ** 2
      gsap.set(el, { y: offset })
    }
  }

  return { resize, render }
}
