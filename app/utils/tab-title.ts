import type { StageFrame } from '~/composables/useStage'

/** Fait défiler le titre de l'onglet avec la page. */
export function createTabTitle (title: string) {
  const text = `${title} - `
  let previous = 0
  return ({ y, max }: StageFrame) => {
    const offset = Math.round(Math.round(y / max * 100) / 100 * text.length * 2) % text.length
    if (offset === previous) { return }
    previous = offset
    document.title = (text.slice(offset) + text.slice(0, offset)).slice(0, title.length)
  }
}
