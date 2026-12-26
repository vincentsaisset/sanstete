<script setup lang="ts">
import type { StageFrame } from '~/composables/useStage'
import { between, risingEdge } from '~/utils/panel-clip'
import type { Edge } from '~/utils/panel-clip'
import { createPhoto } from '~/utils/photo'

/**
 * Grande photo de fond. Ses canaux rouge et bleu se recalent pendant qu'elle monte, jusqu'à ce que
 * son haut atteigne le centre de l'écran. Sans WebGL, l'image seule.
 */
defineProps<{ src: string }>()
const root = useTemplateRef<HTMLElement>('root')
const image = useTemplateRef<HTMLImageElement>('image')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')

/** Décalage des canaux au départ, en part de la hauteur de la photo */
const SPLIT = 0.07
const ease = gsap.parseEase('power1.out')
let photo: ReturnType<typeof createPhoto> | undefined
const ready = ref(false)
let still = false
const onLost = () => { ready.value = false }

onMounted(async () => {
  still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    const created = createPhoto(canvas.value!, image.value!)
    canvas.value!.addEventListener('webglcontextlost', onLost)
    photo = created
    await image.value!.decode()
    if (photo !== created) { return }
    created.load()
    // Envoie la texture dès maintenant, pour ne pas saccader à l'arrivée de la photo
    created.draw(root.value!.offsetWidth, root.value!.offsetHeight, 1, 1, 0)
    ready.value = true
  }
  catch { /* L'image reste affichée à la place du canvas */ }
})

onBeforeUnmount(() => {
  canvas.value?.removeEventListener('webglcontextlost', onLost)
  photo?.destroy()
  photo = undefined
})

/** Place la photo entre ses deux bords et la signale au grand titre, qui s'assombrit au-dessus d'elle. */
function place (frame: StageFrame, y: number, top: Edge, bottom: Edge, scaleX = 1, scaleY = 1) {
  const { offsetLeft: left, offsetWidth: width, offsetHeight: height } = root.value!
  gsap.set(root.value, { y })
  gsap.set(image.value, { scaleX, scaleY })
  if (y >= frame.height || y <= -height) { return }
  root.value!.style.clipPath = between([top[0] - y, top[1] - y], [bottom[0] - y, bottom[1] - y])
  // De 1 quand la photo entre par le bas, à 0 quand son haut est au centre
  const split = still ? 0 : clamp01(2 * y / frame.height - 1)
  if (ready.value) { photo!.draw(width, height, scaleX, scaleY, split * SPLIT) }
  frame.photo = { left, width, top, bottom }
}

defineExpose({
  /**
   * Grand écran : la photo monte en se détendant sur `enter` (0 à 1), puis sort par le haut sur `leave`.
   * Elle suit le bout le plus avancé de son bord, qui penche, pour toujours remplir la découpe.
   */
  slide (frame: StageFrame, enter: number, leave: number) {
    const { height, slope } = frame
    const edge = (progress: number) => risingEdge(progress, slope, root.value!.offsetWidth, height)
    if (leave > 0) {
      const bottom = edge(ease(clamp01(leave)))
      place(frame, Math.min(0, Math.max(...bottom) - height), [0, 0], bottom)
      return
    }
    const arrival = ease(clamp01(enter))
    const rest = 1 - arrival
    const top = edge(arrival)
    place(frame, Math.max(0, Math.min(...top)), top, [height, height], 1 + 0.2 * rest, 1 + 0.6 * rest)
  },
  /** Mobile : la photo traverse l'écran avec le défilement. */
  scroll (frame: StageFrame, y: number) {
    const bottom = y + root.value!.offsetHeight
    place(frame, y, [y, y], [bottom, bottom])
  },
})
</script>

<template>
  <div ref="root" class="photo">
    <img ref="image" :src="src" alt="" crossorigin="anonymous" fetchpriority="low">
    <canvas ref="canvas" class="photo__canvas" :class="{ 'is-ready': ready }" aria-hidden="true" />
  </div>
</template>

<style>
.photo {
  position: absolute;
  top: 0;
  z-index: 4;
  width: 71.42857vw;
  height: calc(var(--vh) * 100);
  overflow: hidden;
  transform: translateY(100%);
  will-change: transform;
}

.photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: 50% 100%;
}

.photo__canvas {
  position: absolute;
  inset: 0;
  visibility: hidden;
}

.photo__canvas.is-ready {
  visibility: visible;
}

@media (max-width: 600px) {
  .photo {
    width: 100vw;
    height: 100vw;
  }
}
</style>
