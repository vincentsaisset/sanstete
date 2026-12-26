import type { StageFrame } from '~/composables/useStage'

/** Hauteur d'un bord à ses deux bouts, en px */
export type Edge = [left: number, right: number]

/** Pente des bords du panneau noir et des photos quand la souris touche un côté de l'écran */
export const MAX_SLOPE = Math.tan(3 * Math.PI / 180)

/**
 * Bord de largeur `width` qui monte du bas au haut de l'écran, prolongé de `margin` de chaque côté :
 * même penché, il est entièrement dehors à 0 et à 1.
 */
export function risingEdge (progress: number, slope: number, width: number, height: number, margin = Math.abs(slope * width / 2)): Edge {
  const rise = slope * width / 2
  const middle = height + margin - progress * (height + 2 * margin)
  return [middle + rise, middle - rise]
}

/** Zone entre deux bords, sur toute la largeur ou entre deux abscisses */
export const between = (top: Edge, bottom: Edge, left = '0px', right = '100%') =>
  `polygon(${left} ${top[0]}px, ${right} ${top[1]}px, ${right} ${bottom[1]}px, ${left} ${bottom[0]}px)`

/** Découpe la version claire d'un élément à l'intérieur du panneau noir, et sa version sombre à l'extérieur. */
export function clipToPanel ([light, dark]: HTMLElement[], { panel: { top, bottom }, height }: StageFrame) {
  const entering = Math.max(...top) > 0
  light!.style.clipPath = between(top, bottom)
  dark!.style.clipPath = entering ? between([0, 0], top) : between(bottom, [height, height])
}
