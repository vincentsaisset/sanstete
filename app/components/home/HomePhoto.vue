<script setup lang="ts">
import type { StageFrame } from '~/composables/useStage'
import { between, MAX_SLOPE, risingEdge } from '~/utils/panel-clip'
import type { Edge } from '~/utils/panel-clip'
import { createPhoto } from '~/utils/photo'

/**
 * Grande photo de fond. Ses canaux rouge et bleu se recalent pendant qu'elle monte, jusqu'à ce que
 * son haut atteigne le centre de l'écran. Sans WebGL, l'image seule.
 */
const { src, flip = false } = defineProps<{
  src: string
  /** Penche les deux bords dans l'autre sens */
  flip?: boolean
}>()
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
    created.draw(root.value!.offsetWidth, root.value!.offsetHeight, 0)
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
function place (frame: StageFrame, y: number, top: Edge, bottom: Edge) {
  const { offsetLeft: left, offsetTop, offsetWidth: width, offsetHeight: height } = root.value!
  gsap.set(root.value, { y })
  const origin = offsetTop + y
  root.value!.style.clipPath = between([top[0] - origin, top[1] - origin], [bottom[0] - origin, bottom[1] - origin])
  if (Math.min(...top) >= frame.height || Math.max(...bottom) <= 0) { return }
  // De 1 quand la photo entre par le bas, à 0 quand son haut est au centre
  const split = still ? 0 : clamp01(2 * y / frame.height - 1)
  if (ready.value) { photo!.draw(width, height, split * SPLIT) }
  frame.photo = { left, width, top, bottom }
}

defineExpose({
  /**
   * Grand écran : la photo monte en se détendant sur `enter` (0 à 1), puis sort par le haut sur `leave`.
   * Elle suit le milieu de son bord, et celui du bas penche à l'inverse de celui du haut. Sa marge en haut
   * et en bas couvre la pente maximale : seul le masque suit la souris, l'image garde la même échelle.
   */
  slide (frame: StageFrame, enter: number, leave: number) {
    const { height } = frame
    const slope = flip ? -frame.slope : frame.slope
    const { offsetWidth } = root.value!
    const edge = (progress: number, slope: number) => risingEdge(ease(clamp01(progress)), slope, offsetWidth, height)
    const middle = ([left, right]: Edge) => (left + right) / 2
    if (leave > 0) {
      const bottom = edge(leave, -slope)
      place(frame, Math.min(0, middle(bottom) - height), [0, 0], bottom)
      return
    }
    const top = edge(enter, slope)
    place(frame, Math.max(0, middle(top)), top, [height, height])
  },
  /** Mobile : la photo traverse l'écran avec le défilement. */
  scroll (frame: StageFrame, y: number) {
    const bottom = y + root.value!.offsetHeight
    place(frame, y, [y, y], [bottom, bottom])
  },
})
</script>

<template>
  <div ref="root" class="photo" :style="{ '--slope': MAX_SLOPE }">
    <img ref="image" :src="src" alt="" crossorigin="anonymous" fetchpriority="low">
    <canvas ref="canvas" class="photo__canvas" :class="{ 'is-ready': ready }" aria-hidden="true" />
  </div>
</template>

<style>
.photo {
  /* Dépasse de l'écran en haut et en bas, de quoi pencher ses bords */
  --margin: calc(71.42857vw * var(--slope) / 2);

  position: absolute;
  top: calc(var(--margin) * -1);
  z-index: 4;
  width: 71.42857vw;
  height: calc(var(--vh) * 100 + var(--margin) * 2);
  overflow: hidden;
  transform: translateY(100%);
  will-change: transform;
}

.photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo__canvas {
  position: absolute;
  inset: 0;
  visibility: hidden;
}

.photo__canvas.is-ready {
  visibility: visible;
}

@media (max-width: 768px) {
  .photo {
    --margin: 0px;
  }
}

@media (max-width: 600px) {
  .photo {
    width: 100vw;
    height: 100vw;
  }
}
</style>
