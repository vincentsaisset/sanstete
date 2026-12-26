import type { InjectionKey, Ref } from 'vue'
import { gsap, clamp01 } from '~/utils/gsap'

/**
 * Scène de l'accueil. Tout y est fixe : le défilement natif fait seulement avancer `y`,
 * à partir duquel chaque élément enregistré calcule sa position.
 */
export const SECTIONS = ['hero', 'intro', 'success', 'role', 'projects', 'contact'] as const
export type SectionId = typeof SECTIONS[number]

export interface StageMetrics {
  width: number
  height: number
  /** Mise en page mobile, jusqu'à 768 px */
  small: boolean
  /** Hauteur de chaque section, et position de son début dans le parcours */
  size: Record<SectionId, number>
  top: Record<SectionId, number>
  /** Fin du parcours */
  max: number
}

export type Edge = [left: number, right: number]

export interface StageFrame extends StageMetrics {
  /** Position lissée dans le parcours, en px */
  y: number
  /** Déplacement ramené à une image à 60 Hz, limité à ±40 px, de -1 à 1 */
  speed: number
  /** Pas de 1/60 s à avancer pour les sillages, quelle que soit la fréquence de l'écran */
  steps: number
  /**
   * Bords du panneau noir, en px, à gauche et à droite de l'écran. Il monte depuis le bas après le hero,
   * puis sort par le haut avant le contact. Le bord qui traverse l'écran penche selon la souris.
   */
  panel: { top: Edge, bottom: Edge }
  /** Photo affichée, qui découpe le grand titre */
  photo: { left: number, top: number, width: number, height: number } | null
}

interface StageLayer {
  resize?: (metrics: StageMetrics) => void
  render: (frame: StageFrame) => void
}

interface Stage {
  add: (layer: StageLayer) => void
  scrollTo: (y: number) => void
}

const stageKey: InjectionKey<Stage> = Symbol('stage')

/** L'ancien site multipliait la molette et le doigt : un parcours raccourci d'autant garde le même rythme. */
const SCROLL_SPEED = 2
const EASE = 0.1
/** Pente du bord du panneau noir quand la souris touche un côté de l'écran */
const MAX_TILT = Math.tan(12 * Math.PI / 180)

export function createStage (root: Ref<HTMLElement | null>, spacer: Ref<HTMLElement | null>) {
  const layers: StageLayer[] = []
  let metrics: StageMetrics | undefined
  let y = 0
  let clock = 0
  let instant = false
  /** Position horizontale de la souris, de -1 à gauche à 1 à droite, et sa version lissée */
  let mouse = 0
  let tilt = 0

  function resize () {
    const el = root.value!
    // Sur mobile, la barre d'adresse qui se replie ne change ni l'un ni l'autre (`lvh`)
    const width = el.clientWidth
    const height = el.clientHeight
    if (metrics && metrics.width === width && metrics.height === height) { return }

    const progress = metrics ? y / metrics.max : 0
    const size = {} as StageMetrics['size']
    const top = {} as StageMetrics['top']
    let total = 0
    for (const id of SECTIONS) {
      size[id] = el.querySelector<HTMLElement>(`[data-section="${id}"]`)!.offsetHeight
      top[id] = total
      total += size[id]
    }
    metrics = { width, height, small: window.matchMedia('(max-width: 768px)').matches, size, top, max: total - height }
    spacer.value!.style.height = `${metrics.max / SCROLL_SPEED + window.innerHeight}px`
    y = progress * metrics.max
    if (progress) { window.scrollTo(0, y / SCROLL_SPEED) }
    for (const layer of layers) { layer.resize?.(metrics) }
  }

  function onMove (event: PointerEvent) {
    if (event.pointerType === 'mouse') { mouse = clamp01(event.clientX / window.innerWidth) * 2 - 1 }
  }

  /** Bord qui monte du bas au haut de l'écran, relevé du côté de la souris. Il est entièrement dehors à 0 et à 1. */
  function edge (progress: number, { width, height, small }: StageMetrics): Edge {
    const rise = small || instant ? 0 : tilt * MAX_TILT * width / 2
    const margin = Math.abs(rise)
    const middle = height + margin - progress * (height + 2 * margin)
    return [middle + rise, middle - rise]
  }

  function render () {
    if (!metrics) { return }
    // Borné : au réveil du ticker, `deltaRatio` peut valoir plusieurs centaines
    const ratio = Math.min(gsap.ticker.deltaRatio(60), 6)
    clock += ratio
    const steps = Math.floor(clock)
    clock -= steps

    const target = Math.min(metrics.max, Math.max(0, window.scrollY * SCROLL_SPEED))
    const previous = y
    y += (target - y) * (instant ? 1 : 1 - (1 - EASE) ** ratio)
    if (Math.abs(target - y) < 0.05) { y = target }

    tilt += (mouse - tilt) * (1 - (1 - EASE) ** ratio)

    const { height, top } = metrics
    const frame: StageFrame = {
      ...metrics,
      y,
      speed: instant ? 0 : gsap.utils.clamp(-40, 40, (y - previous) / ratio) / 40,
      steps,
      panel: {
        top: y < height ? edge(y / height, metrics) : [0, 0],
        bottom: y > top.contact - height ? edge(clamp01((y - top.contact + height) / height), metrics) : [height, height],
      },
      photo: null,
    }
    for (const layer of layers) { layer.render(frame) }
  }

  const stage: Stage = {
    add: layer => layers.push(layer),
    scrollTo: position => window.scrollTo(0, position / SCROLL_SPEED),
  }
  provide(stageKey, stage)

  /** À appeler quand les polices sont chargées : les mesures en dépendent. */
  function start () {
    instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    resize()
    render()
    gsap.ticker.add(render)
    window.addEventListener('resize', resize)
    document.addEventListener('pointermove', onMove)
  }

  onBeforeUnmount(() => {
    gsap.ticker.remove(render)
    window.removeEventListener('resize', resize)
    document.removeEventListener('pointermove', onMove)
  })

  return { ...stage, start }
}

/** Enregistre un élément de la scène. Les éléments sont rendus dans l'ordre où leurs composants sont montés. */
export function useStage (setup: () => StageLayer) {
  const stage = inject(stageKey)!
  onMounted(() => stage.add(setup()))
  return stage
}
