<script setup lang="ts">
import type { SectionId } from '~/composables/useStage'
import { between } from '~/utils/panel-clip'

/** Grands titres de toutes les sections, à la suite, qui traversent le fond pendant tout le parcours */
const { titles } = defineProps<{ titles: string[] }>()
const IDS: SectionId[] = ['intro', 'success', 'role', 'projects', 'contact']

const measure = useTemplateRef<HTMLElement>('measure')
const layers = useTemplateRef<HTMLElement[]>('layers')
const moving = useTemplateRef<HTMLElement[]>('moving')
/** Le dernier titre porte sa propre ponctuation */
const texts = titles.map((title, i) => i < titles.length - 1 ? `${title}\u00A0.\u00A0` : `${title}\u00A0`)
const repeats = ref(texts.map(() => 1))

useStage(() => {
  let distance = 0
  return {
    resize ({ size, height }) {
      const widths = Array.from(measure.value!.children, el => (el as HTMLElement).offsetWidth)
      repeats.value = IDS.map((id, i) => Math.max(1, Math.ceil((size[id] - height) / widths[i]!)))
      distance = widths.reduce((total, width, i) => total + width * repeats.value[i]!, 0)
    },
    render ({ y, max, speed, panel, photo, width, height }) {
      gsap.set(moving.value, { x: -y / max * distance, skewX: -7.5 * speed })
      const [, black, hover] = layers.value!
      black!.style.clipPath = between(panel.top, [height, height])
      hover!.style.clipPath = photo
        ? `inset(${Math.max(0, photo.top)}px ${width - photo.left - photo.width}px ${Math.max(0, height - photo.top - photo.height)}px ${photo.left}px)`
        : 'inset(100% 0 0)'
    },
  }
})
</script>

<template>
  <div aria-hidden="true">
    <!-- Blanc sur le panneau noir, noir au-dessus du reste, plus soutenu sur les photos -->
    <div v-for="tone in ['white', 'black', 'hover']" :key="tone" ref="layers" class="big-title" :class="`big-title--${tone}`">
      <div ref="moving" class="big-title__text">
        <template v-for="(text, i) in texts" :key="i">
          <span v-for="n in repeats[i]" :key="n">{{ text }}</span>
        </template>
      </div>
    </div>
    <div ref="measure" class="big-title__text big-title__measure">
      <span v-for="text in texts" :key="text">{{ text }}</span>
    </div>
  </div>
</template>

<style>
.big-title {
  position: absolute;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  color: var(--black);
  opacity: .1;
  pointer-events: none;
}

.big-title--white {
  z-index: 2;
  color: var(--white);
}

.big-title--black,
.big-title--hover {
  clip-path: inset(100% 0 0);
}

.big-title--hover {
  opacity: .7;
}

.big-title__text {
  position: absolute;
  top: calc(var(--vh) * 40);
  left: 100vw;
  font: 500 calc(var(--vh) * 32.01042) / 2 var(--serif);
  text-transform: uppercase;
  white-space: nowrap;
  transform: translateY(-50%);
  will-change: transform;
}

.big-title__text span {
  display: inline-block;
}

.big-title__measure {
  visibility: hidden;
}

@media (max-width: 768px) {
  .big-title__text {
    font-size: calc(var(--vh) * 18.74063);
  }
}
</style>
