import { gsap } from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { SplitText } from 'gsap/SplitText'

if (import.meta.client) {
  gsap.registerPlugin(DrawSVGPlugin, SplitText)
}

export { gsap, SplitText }

export const clamp01 = gsap.utils.clamp(0, 1)
