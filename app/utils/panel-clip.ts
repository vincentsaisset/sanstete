import type { StageFrame } from '~/composables/useStage'

/** Découpe la version claire d'un élément à l'intérieur du panneau noir, et sa version sombre à l'extérieur. */
export function clipToPanel ([light, dark]: HTMLElement[], { panel, height }: StageFrame) {
  light!.style.clipPath = `inset(${Math.max(0, panel)}px 0 ${Math.max(0, -panel)}px)`
  dark!.style.clipPath = panel >= 0 ? `inset(0 0 ${height - panel}px)` : `inset(${height + panel}px 0 0)`
}
