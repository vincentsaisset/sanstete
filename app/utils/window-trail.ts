import type { StageMetrics } from '~/composables/useStage'
import type { FloatingImage, FloatingImages } from '~/utils/floating-images'
import { clamp01, gsap } from '~/utils/gsap'

/** Position et taille sur la maquette de 1680 × 960 */
type Box = [left: number, top: number, width: number, height: number]

interface WindowTrailOptions {
  /** Fenêtre qui reçoit l'image */
  back: string
  /** Image qui traverse l'écran en laissant un sillage */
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

/** Copies posées entre l'entrée dans l'écran et l'arrivée, en plus de l'image de tête */
const COPIES = 120
/**
 * Étapes, en part du progrès. La fenêtre d'arrivée monte sans s'arrêter à partir de `RISE`. L'image arrive
 * plus haut à `ARRIVED` et l'attend pendant que le sillage s'efface. Elles se rejoignent à `MET`, puis sortent ensemble.
 */
const RISE = 0.1
const ARRIVED = 0.3
const MET = 0.5

/** Fenêtres flottantes d'une section, animées par un progrès de 0 à 1. */
export function createWindowTrail (images: FloatingImages, options: WindowTrailOptions) {
  // Dans l'ordre de dessin : à profondeur égale, la dernière créée passe devant
  const back = images.create({ src: options.back, z: options.backZ })
  const others = options.others.map(other => images.create(other))
  const copies = Array.from({ length: COPIES }, () => images.create({ src: options.front, z: 30 }))
  const head = images.create({ src: options.front, z: 30 })
  /** Progrès entre lesquels chaque copie est visible */
  let spans: { from: number, to: number }[] = []
  let timeline: gsap.core.Timeline | undefined

  const place = (image: FloatingImage, [left, top, width, height]: Box, metrics: StageMetrics) => {
    const unit = metrics.width / 1680
    image.bounds = { left: left * unit, top: top * metrics.height / 960, width: width * unit, height: height * unit }
  }

  function resize (metrics: StageMetrics) {
    timeline?.kill()
    const { height } = metrics
    const boxes = options.boxes(metrics.small)
    place(back, boxes.back, metrics)
    others.forEach((image, i) => place(image, boxes.others[i]!, metrics))
    for (const image of [...copies, head]) { place(image, boxes.back, metrics) }

    const start = back.bounds.top + 0.2 * height
    const end = -back.bounds.height - 0.05 * height
    const to = { ...back.bounds, top: start + (end - start) * (MET - RISE) / (1 - RISE) }
    const from = options.from(to, metrics)
    // Part du trajet déjà faite quand l'image entre dans l'écran, par un côté ou par le haut
    const reach = (start: number, end: number, edge: number) => start === end ? 0 : clamp01((edge - start) / (end - start))
    const entry = Math.max(
      from.left > to.left ? reach(from.left, to.left, metrics.width) : reach(from.left, to.left, -to.width),
      reach(from.top, to.top, -to.height),
    )
    spans = copies.map(({ bounds }, i) => {
      const path = entry + (1 - entry) * i / COPIES
      bounds.left = from.left + (to.left - from.left) * path
      bounds.top = from.top + (to.top - from.top) * path
      return { from: ARRIVED * path, to: ARRIVED + (MET - ARRIVED) * (i + 1) / COPIES }
    })

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    tl.fromTo(head.bounds, from, { left: to.left, top: to.top, duration: ARRIVED }, 0)
    tl.fromTo(head.bounds, { top: to.top }, { top: end, duration: 1 - MET, immediateRender: false }, MET)
    tl.fromTo(back, { reveal: 0 }, { reveal: 1, duration: 0.2 }, RISE)
    tl.fromTo(back.bounds, { top: start }, { top: end, duration: 1 - RISE }, RISE)
    others.forEach((image, i) => {
      const start = 0.3 + i * 0.05
      const { top, height: imageHeight } = image.bounds
      tl.fromTo(image, { reveal: 0 }, { reveal: 1, duration: 0.1 }, start)
      tl.fromTo(image.bounds, { top: top + 60 * height / 960 }, { top: top - options.exits[i]! * height - imageHeight, duration: Math.max(0.5, 0.9 - start) }, start)
    })
    tl.set({}, {}, 1)
    timeline = tl
  }

  function render (progress: number) {
    timeline?.progress(progress)
    // Le sillage se construit derrière l'image, puis s'efface depuis l'entrée une fois l'image en place
    spans.forEach(({ from, to }, i) => { copies[i]!.reveal = progress > from && progress < to ? 1 : 0 })
  }

  return { resize, render }
}
