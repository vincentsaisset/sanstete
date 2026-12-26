import type { StageFrame } from '~/composables/useStage'
import { gsap, clamp01 } from '~/utils/gsap'

const ease = gsap.parseEase('power1.out')

/** Décalage des canaux rouge et bleu au départ, en part de la largeur de la photo */
const SPLIT = 0.07

/**
 * Place une photo de fond et la signale au grand titre, qui s'assombrit au-dessus d'elle.
 * `split` écarte le rouge vers la gauche et le bleu vers la droite, de 1 à 0 (canaux alignés).
 */
function placePhoto (photo: HTMLElement, frame: StageFrame, y: number, split: number, scaleX: number, scaleY: number) {
  const { offsetLeft: left, offsetWidth: width, offsetHeight: height } = photo
  const [image, channels] = Array.from(photo.children) as [HTMLElement, HTMLElement]
  const visible = y < frame.height && y > -height
  const shift = split * SPLIT * width
  const isSplit = visible && shift > 0
  gsap.set(photo, { y })
  gsap.set(image, { scaleX, scaleY })
  channels.style.visibility = isSplit ? 'visible' : ''
  if (isSplit) { gsap.set(channels.children, { x: i => (i - 1) * shift, scaleX, scaleY }) }
  if (visible) { frame.photo = { left, top: y, width, height } }
}

/** Grand écran : la photo monte en se détendant sur `enter` (0 à 1), puis sort par le haut sur `leave`. */
export function slidePhoto (photo: HTMLElement, frame: StageFrame, enter: number, leave: number) {
  if (leave > 0) {
    placePhoto(photo, frame, -frame.height * ease(clamp01(leave)), 0, 1, 1)
    return
  }
  const rest = 1 - ease(clamp01(enter))
  placePhoto(photo, frame, frame.height * rest, rest, 1 + 0.2 * rest, 1 + 0.6 * rest)
}

/** Mobile : la photo traverse l'écran avec le défilement, ses canaux s'alignent quand elle arrive au centre. */
export function scrollPhoto (photo: HTMLElement, frame: StageFrame, y: number) {
  const center = (frame.height - photo.offsetHeight) / 2
  const split = clamp01((y - center) / (frame.height - center))
  // Agrandie d'autant que les canaux s'écartent, pour qu'ils couvrent toujours les bords
  const scale = 1 + 2 * SPLIT * split
  placePhoto(photo, frame, y, split, scale, scale)
}
