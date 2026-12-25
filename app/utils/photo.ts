import type { StageFrame } from '~/composables/useStage'
import { gsap, clamp01 } from '~/utils/gsap'

const ease = gsap.parseEase('power1.out')

/** Place une photo de fond et la signale au grand titre, qui s'assombrit au-dessus d'elle. */
export function placePhoto (photo: HTMLElement, frame: StageFrame, y: number, scaleX = 1, scaleY = 1) {
  const { offsetLeft: left, offsetWidth: width, offsetHeight: height } = photo
  gsap.set(photo, { y })
  gsap.set(photo.firstElementChild, { scaleX, scaleY })
  if (y < frame.height && y > -height) { frame.photo = { left, top: y, width, height } }
}

/** Grand écran : la photo monte en se détendant sur `enter` (0 à 1), puis sort par le haut sur `leave`. */
export function slidePhoto (photo: HTMLElement, frame: StageFrame, enter: number, leave: number) {
  if (leave > 0) {
    placePhoto(photo, frame, -frame.height * ease(clamp01(leave)))
    return
  }
  const progress = ease(clamp01(enter))
  placePhoto(photo, frame, frame.height * (1 - progress), 1.2 - 0.2 * progress, 1.6 - 0.6 * progress)
}
