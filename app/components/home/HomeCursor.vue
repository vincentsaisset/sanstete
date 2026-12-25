<script setup lang="ts">
import { clipToPanel } from '~/utils/panel-clip'

/** Curseur en coin, suivi d'un sillage coloré. Noir sur blanc, blanc sur le panneau noir. */
const COLORS = ['#ff0098', '#d000b7', '#9e00cc', '#4600f0', '#2900fe', '#1800ff', 'currentColor']
const tones = useTemplateRef<HTMLElement[]>('tones')
const visible = ref(false)
const hovering = ref(false)
const pointer = { x: 0, y: 0 }

function onMove (event: PointerEvent) {
  if (event.pointerType !== 'mouse') { return }
  pointer.x = event.clientX
  pointer.y = event.clientY
  if (!visible.value) { trail.fill({ ...pointer }) }
  visible.value = true
  hovering.value = !!(event.target as Element).closest?.('a')
}
const onLeave = () => { visible.value = false }

let trail = COLORS.map(() => ({ x: 0, y: 0 }))

useStage(() => ({
  render (frame) {
    if (!visible.value) { return }
    clipToPanel(tones.value!, frame)
    // Chaque coin prend la place du suivant, le dernier suit la souris
    for (let step = 0; step < frame.steps; step++) { trail = [...trail.slice(1), { ...pointer }] }
    trail[trail.length - 1] = { ...pointer }
    for (const layer of tones.value!) {
      trail.forEach((position, i) => gsap.set(layer.children[i]!, position))
    }
  },
}))

onMounted(() => {
  document.addEventListener('pointermove', onMove)
  document.documentElement.addEventListener('pointerleave', onLeave)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointermove', onMove)
  document.documentElement.removeEventListener('pointerleave', onLeave)
})
</script>

<template>
  <div v-for="tone in ['light', 'dark']" :key="tone" ref="tones" class="cursor" :class="[`cursor--${tone}`, { 'is-visible': visible, 'is-hovering': hovering }]" aria-hidden="true">
    <div v-for="color in COLORS" :key="color" class="cursor__item" :style="{ color }">
      <svg viewBox="0 0 60 60"><path d="M60 0H0v60h25.9V25.9H60z" /></svg>
    </div>
  </div>
</template>

<style>
.cursor {
  position: absolute;
  inset: 0;
  z-index: 10;
  opacity: 0;
  pointer-events: none;
  transition: opacity 1.2s cubic-bezier(.165, .84, .44, 1);
}

.cursor.is-visible {
  opacity: 1;
}

.cursor__item {
  position: absolute;
  top: 0;
  left: 0;
  width: 1.54762vw;
  opacity: .3;
}

.cursor__item:last-child {
  opacity: 1;
}

.cursor--light .cursor__item:last-child {
  color: var(--white) !important;
}

.cursor--dark .cursor__item:last-child {
  color: var(--black) !important;
}

.cursor svg {
  fill: currentcolor;
  transform-origin: 0 0;
  transition: transform .3s cubic-bezier(.165, .84, .44, 1);
}

.cursor.is-hovering svg {
  transform: rotate(90deg);
}

@media (hover: hover) and (pointer: fine) {
  .stage,
  .stage * {
    cursor: none;
  }
}
</style>
