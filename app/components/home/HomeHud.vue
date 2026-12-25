<script setup lang="ts">
import { SECTIONS } from '~/composables/useStage'
import { clipToPanel } from '~/utils/panel-clip'

/** Repères fixes : libellé de la section, pagination et invitation à défiler */
const { labels, scrollHint } = defineProps<{ labels: string[], scrollHint: boolean }>()
const tones = useTemplateRef<HTMLElement[]>('tones')
const hint = useTemplateRef<HTMLElement>('hint')
const current = ref(0)
const atTop = ref(true)
const last = SECTIONS.length - 1

useStage(() => ({
  render (frame) {
    const { y, top, width, height } = frame
    clipToPanel(tones.value!, frame)
    // Une section devient active quand son début approche du bas de l'écran
    current.value = Math.max(0, SECTIONS.findLastIndex(id => top[id] + 72.5 * width / 1680 - height <= y))
    atTop.value = y < 1
  },
}))

/** Les deux chevrons descendent en boucle tant que la page n'a pas défilé */
watch(() => scrollHint && atTop.value, (visible, _, onCleanup) => {
  gsap.to(hint.value, { opacity: visible ? 1 : 0, duration: 0.6, ease: 'power3.out', overwrite: true })
  if (!visible) { return }
  const chevrons = Array.from(hint.value!.children).reverse()
  const offset = 15 * window.innerWidth / 1680
  const settings = { duration: 0.6, stagger: 0.1, ease: 'power3.out' }
  const tl = gsap.timeline({ repeat: -1 })
    .fromTo(chevrons, { y: -offset, opacity: 0 }, { y: 0, opacity: 1, ...settings }, 0)
    .to(chevrons, { y: offset, opacity: 0, ...settings }, 2.2)
    .timeScale(1.25)
  onCleanup(() => tl.kill())
})
</script>

<template>
  <div ref="hint" class="scroll-hint" aria-hidden="true">
    <svg v-for="i in 2" :key="i" viewBox="0 0 21 15"><path d="M10.6 5.9L4.5 0 0 4.5 10.6 15 21 4.5 16.5 0z" /></svg>
  </div>
  <div v-for="tone in ['light', 'dark']" :key="tone" ref="tones" class="hud" :class="`hud--${tone}`" aria-hidden="true">
    <div class="pagination" :class="{ 'is-visible': current > 0 }">
      <span class="pagination__digits"><span :style="{ transform: `translateY(${-100 * current / SECTIONS.length}%)` }">
        <span v-for="(_, i) in SECTIONS" :key="i">{{ i }}</span>
      </span></span>
      <span>.</span>
      <span>{{ last }}</span>
    </div>
  </div>
  <div class="labels" aria-hidden="true">
    <div v-for="(label, i) in labels" :key="label" class="label" :class="{ 'is-before': i + 1 > current, 'is-after': i + 1 < current }">
      <span v-for="(letter, j) in label" :key="j"><span>{{ letter === ' ' ? '\u00A0' : letter }}</span></span>
    </div>
  </div>
</template>

<style>
.hud {
  position: absolute;
  inset: 0;
  z-index: 8;
  color: var(--white);
  pointer-events: none;
}

.hud--light {
  clip-path: inset(100% 0 0);
}

.hud--dark {
  color: rgb(34 33 35 / 10%);
}

.pagination {
  position: absolute;
  right: 3.57143vw;
  /* Reste au-dessus de la barre d'adresse mobile */
  bottom: calc(100lvh - 100dvh + var(--vh) * 5.72917);
  display: flex;
  gap: 2px;
  font: 800 1.4881vw/1 var(--sans);
  opacity: 0;
  transition: opacity .6s cubic-bezier(.165, .84, .44, 1);
}

.pagination.is-visible {
  opacity: 1;
}

.pagination__digits {
  width: 1.19048vw;
  height: 1em;
  overflow: hidden;
  text-align: right;
}

.pagination__digits span {
  display: block;
}

.pagination__digits > span {
  transition: transform .6s cubic-bezier(.165, .84, .44, 1);
}

.pagination__digits > span > span:first-child {
  opacity: 0;
}

.scroll-hint {
  position: absolute;
  bottom: calc(100lvh - 100dvh);
  left: 50%;
  z-index: 9;
  padding: 3.57143vw;
  opacity: 0;
  pointer-events: none;
  transform: translateX(-50%);
}

.scroll-hint svg {
  width: 1.25vw;
  height: .89286vw;
  margin-top: .65476vw;
  fill: var(--black);
}

.labels {
  position: absolute;
  inset: 0 auto 0 3.57143vw;
  z-index: 8;
  color: var(--white);
  font: 800 1.4881vw/1 var(--sans);
  pointer-events: none;
  text-transform: uppercase;
}

.label {
  position: absolute;
  top: 50%;
  white-space: nowrap;
  transform: translate(-50%, -50%) rotate(-90deg) translateY(43%);
}

.label > span {
  display: inline-block;
  overflow: hidden;
}

.label > span > span {
  display: inline-block;
  padding: .5em 0;
  transition: transform .6s .4s cubic-bezier(.165, .84, .44, 1);
}

.label.is-before > span > span {
  transform: translateX(-105%);
  transition-delay: 0s;
}

.label.is-after > span > span {
  transform: translateX(105%);
  transition-delay: 0s;
}

@media (max-width: 768px) {
  .pagination {
    right: 20px;
    bottom: calc(100lvh - 100dvh + 17px);
    font-size: 12px;
  }

  .pagination__digits {
    width: 11px;
  }

  .scroll-hint {
    padding: 20px;
  }

  .scroll-hint svg {
    width: 15px;
    height: 11px;
    margin-top: 9px;
  }

  .labels {
    left: 20px;
    font-size: 12px;
  }

  .label {
    top: auto;
    bottom: calc(100lvh - 100dvh + 13px);
    transform: none;
  }

  .label > span > span {
    padding: .2em 0;
    transition-delay: 0s;
  }

  .label.is-before > span > span {
    transform: translateY(105%);
  }

  .label.is-after > span > span {
    transform: translateY(-105%);
  }
}
</style>
