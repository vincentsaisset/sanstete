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

/** Copies qui suivent l'image de tête, chacune avec un peu plus de retard. Moitié moins sur mobile, où le trajet est bien plus court. */
const COPIES = 240
const COPIES_SMALL = 120
/** En part du progrès : la fenêtre apparaît à `RISE` et monte sans s'arrêter, l'image la rejoint à `ARRIVED` */
const RISE = 0.1
const ARRIVED = 0.3

/** Fenêtres flottantes d'une section, animées par un progrès de 0 à 1. */
export function createWindowTrail (images: FloatingImages, options: WindowTrailOptions) {
  // Dans l'ordre de dessin : à profondeur égale, la dernière créée passe devant
  const back = images.create({ src: options.back, z: options.backZ })
  const others = options.others.map(other => images.create(other))
  const copies = Array.from({ length: COPIES }, () => images.create({ src: options.front, z: 30 }))
  const head = images.create({ src: options.front, z: 30 })
  let from = { left: 0, top: 0 }
  let to = { left: 0, top: 0 }
  /** Montée de la fenêtre, en px pour un progrès de 1 */
  let speed = 0
  let count = COPIES
  /** Part du trajet déjà faite quand l'image entre dans l'écran */
  let entry = 0
  let timeline: gsap.core.Timeline | undefined

  const place = (image: FloatingImage, [left, top, width, height]: Box, metrics: StageMetrics) => {
    const unit = metrics.width / 1680
    image.bounds = { left: left * unit, top: top * metrics.height / 960, width: width * unit, height: height * unit }
  }

  function resize (metrics: StageMetrics) {
    timeline?.kill()
    const { height } = metrics
    const boxes = options.boxes(metrics.small)
    count = metrics.small ? COPIES_SMALL : COPIES
    place(back, boxes.back, metrics)
    others.forEach((image, i) => place(image, boxes.others[i]!, metrics))
    for (const image of [...copies, head]) { place(image, boxes.back, metrics) }

    const { left, top, width: backWidth, height: backHeight } = back.bounds
    to = { left, top }
    from = options.from(back.bounds, metrics)
    speed = (top + backHeight + 0.05 * height) / (1 - ARRIVED)
    // L'image entre par un côté ou par le haut
    const reach = (start: number, end: number, edge: number) => start === end ? 0 : clamp01((edge - start) / (end - start))
    entry = Math.max(
      from.left > to.left ? reach(from.left, to.left, metrics.width) : reach(from.left, to.left, -backWidth),
      reach(from.top, to.top, -backHeight),
    )

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    tl.fromTo(back, { reveal: 0 }, { reveal: 1, duration: 0.2 }, RISE)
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
    back.bounds.top = to.top + speed * (ARRIVED - progress)

    const rise = speed * Math.max(0, progress - ARRIVED)
    const follow = ({ bounds }: FloatingImage, late: number) => {
      const path = clamp01((progress - late) / ARRIVED)
      // La montée se transmet peu à peu : nulle à l'entrée dans l'écran, qui reste fixe, entière à l'arrivée.
      // La ligne des copies se courbe ainsi vers l'image, qu'elles rattrapent une à une.
      const climb = clamp01((path - entry) / (1 - entry)) ** 2
      bounds.left = from.left + (to.left - from.left) * path
      bounds.top = from.top + (to.top - from.top) * path - rise * climb
      return path
    }
    follow(head, 0)
    // À l'arrivée de l'image, la dernière copie entre tout juste dans l'écran
    const delay = ARRIVED * (1 - entry)
    copies.forEach((copy, i) => {
      // Masquée une fois arrivée : superposées, les copies durciraient les contours de l'image
      copy.reveal = i < count && follow(copy, delay * (1 - i / count)) < 1 ? 1 : 0
    })
  }

  return { resize, render }
}
