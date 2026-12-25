import type { StageMetrics } from '~/composables/useStage'
import type { FloatingImage, FloatingImages } from '~/utils/floating-images'
import { gsap } from '~/utils/gsap'

/** Position et taille sur la maquette de 1680 × 960 */
type Box = [left: number, top: number, width: number, height: number]

interface WindowTrailOptions {
  /** Fenêtre d'arrivée du sillage */
  back: string
  /** Fenêtre qui traverse l'écran en laissant un sillage */
  front: string
  /** Fenêtres qui apparaissent ensuite, l'une après l'autre */
  others: { src: string, z: number, rotateY: number }[]
  backZ: number
  boxes: (small: boolean) => { back: Box, others: Box[] }
  /** Départ du sillage, en px, d'après son arrivée */
  from: (to: { left: number, top: number, width: number }, metrics: StageMetrics) => { left: number, top: number }
  /** Sortie de chaque fenêtre, en hauteurs d'écran */
  exits: number[]
}

const TRAIL_LENGTH = 10

/** Fenêtres flottantes d'une section, animées par un progrès de 0 à 1. */
export function createWindowTrail (images: FloatingImages, options: WindowTrailOptions) {
  // Dans l'ordre de dessin : à profondeur égale, la dernière créée passe devant
  const back = images.create({ src: options.back, z: options.backZ })
  const others = options.others.map(other => images.create(other))
  const trail = Array.from({ length: TRAIL_LENGTH }, () => images.create({ src: options.front, z: 30 }))
  const head = trail.at(-1)!
  let timeline: gsap.core.Timeline | undefined

  const place = (image: FloatingImage, [left, top, width, height]: Box, metrics: StageMetrics) => {
    const unit = metrics.width / 1680
    image.bounds = { left: left * unit, top: top * metrics.height / 960, width: width * unit, height: height * unit }
    image.shift = 0
  }

  function resize (metrics: StageMetrics) {
    timeline?.kill()
    const { height } = metrics
    const boxes = options.boxes(metrics.small)
    place(back, boxes.back, metrics)
    others.forEach((image, i) => place(image, boxes.others[i]!, metrics))
    trail.forEach(image => place(image, boxes.back, metrics))

    const to = { ...back.bounds }
    const from = options.from(to, metrics)
    for (const { bounds } of trail) { Object.assign(bounds, from) }

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    tl.fromTo(head.bounds, from, { left: to.left, top: to.top, duration: 0.3 }, 0)
    tl.fromTo(back, { reveal: 0 }, { reveal: 1, duration: 0.2 }, 0.1)
    tl.fromTo(back.bounds, { top: to.top + 120 * height / 960 }, { top: to.top, duration: 0.2 }, 0.1)
    tl.fromTo([back, ...trail], { shift: 0 }, { shift: -height - to.height, duration: 0.7 }, 0.3)
    others.forEach((image, i) => {
      const start = 0.3 + i * 0.05
      const { top, height: imageHeight } = image.bounds
      tl.fromTo(image, { reveal: 0 }, { reveal: 1, duration: 0.1 }, start)
      tl.fromTo(image.bounds, { top: top + 60 * height / 960 }, { top: top - options.exits[i]! * height - imageHeight, duration: Math.max(0.5, 0.9 - start) }, start)
    })
    tl.set({}, {}, 1)
    timeline = tl
  }

  function render (progress: number, steps: number) {
    timeline?.progress(progress)
    for (let step = 0; step < steps; step++) {
      for (let i = 0; i < trail.length - 1; i++) {
        const next = trail[i + 1]!.bounds
        trail[i]!.bounds.left = next.left
        trail[i]!.bounds.top = next.top
      }
    }
  }

  return { resize, render }
}
