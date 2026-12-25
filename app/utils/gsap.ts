import { gsap } from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

if (import.meta.client) {
  gsap.registerPlugin(DrawSVGPlugin)
}

export { gsap }

export const clamp01 = gsap.utils.clamp(0, 1)
