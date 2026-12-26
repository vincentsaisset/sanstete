import type { Edge, StageFrame } from '~/composables/useStage'

/** Zone de l'écran entre deux bords, qui peuvent pencher */
export const between = (top: Edge, bottom: Edge) =>
  `polygon(0 ${top[0]}px, 100% ${top[1]}px, 100% ${bottom[1]}px, 0 ${bottom[0]}px)`

/** Découpe la version claire d'un élément à l'intérieur du panneau noir, et sa version sombre à l'extérieur. */
export function clipToPanel ([light, dark]: HTMLElement[], { panel: { top, bottom }, height }: StageFrame) {
  const entering = Math.max(...top) > 0
  light!.style.clipPath = between(top, bottom)
  dark!.style.clipPath = entering ? between([0, 0], top) : between(bottom, [height, height])
}
