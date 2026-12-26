<script setup lang="ts">
import type { StageFrame } from '~/composables/useStage'
import { createPhoto } from '~/utils/photo'

/** Grande photo de fond, dont les canaux rouge et bleu se recalent à l'arrivée. Sans WebGL, l'image seule. */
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

/** Place la photo et la signale au grand titre, qui s'assombrit au-dessus d'elle. `split` va de 1 à 0 (canaux alignés). */
function place (frame: StageFrame, y: number, split: number, scaleX = 1, scaleY = 1) {
  const { offsetLeft: left, offsetWidth: width, offsetHeight: height } = root.value!
  gsap.set(root.value, { y })
  gsap.set(image.value, { scaleX, scaleY })
  if (y >= frame.height || y <= -height) { return }
  if (ready.value) { photo!.draw(width, height, scaleX, scaleY, still ? 0 : split * SPLIT) }
  frame.photo = { left, top: y, width, height }
}

defineExpose({
  /** Grand écran : la photo monte en se détendant sur `enter` (0 à 1), puis sort par le haut sur `leave`. */
  slide (frame: StageFrame, enter: number, leave: number) {
    if (leave > 0) {
      place(frame, -frame.height * ease(clamp01(leave)), 0)
      return
    }
    const rest = 1 - ease(clamp01(enter))
    place(frame, frame.height * rest, rest, 1 + 0.2 * rest, 1 + 0.6 * rest)
  },
  /** Mobile : la photo traverse l'écran avec le défilement, ses canaux s'alignent quand elle arrive au centre. */
  scroll (frame: StageFrame, y: number) {
    const center = (frame.height - root.value!.offsetHeight) / 2
    place(frame, y, clamp01((y - center) / (frame.height - center)))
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
