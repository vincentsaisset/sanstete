<script setup lang="ts">
import type { SiteContent } from '~/types/content'
import { createFloatingImages, type FloatingImages } from '~/utils/floating-images'

const { home } = defineProps<SiteContent>()

const root = useTemplateRef<HTMLElement>('root')
const spacer = useTemplateRef<HTMLElement>('spacer')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const hero = useTemplateRef('hero')

// Une page rechargée reprend au début, comme l'intro
useHead({ noscript: [{ innerHTML: '<div class="notice">Veuillez activer JavaScript pour voir ce site</div>', tagPosition: 'bodyClose' }] })
if (import.meta.server) { useHead({ htmlAttrs: { class: 'is-intro' } }) }

const stage = createStage(root, spacer)
/** Disponible avant le montage des sections, qui y créent leurs fenêtres */
const images = shallowRef<FloatingImages>()
provide(floatingImagesKey, images)

const scrollTabTitle = createTabTitle(home.metaTitle)
const scrollHint = ref(false)
let destroyed = false

const fontsReady = () => Promise.race([
  Promise.all(['200 1em benton-sans', '800 1em benton-sans', '500 1em benton-modern-display-extra'].map(font => document.fonts.load(font))),
  // Adobe Fonts injoignable ou bloqué : la page s'affiche avec les polices de secours
  new Promise(resolve => setTimeout(resolve, 4000)),
])

onMounted(async () => {
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  document.documentElement.classList.add('is-intro')
  try {
    images.value = createFloatingImages(canvas.value!)
  }
  catch {
    // Sans WebGL, les photos restent, sans les fenêtres flottantes
    canvas.value!.remove()
  }
  // Laisse les sections créer leurs fenêtres (watch sur `images`)
  await nextTick()
  // Après les sections, qui viennent de placer les fenêtres
  stage.add({
    resize: ({ width, height }) => images.value?.resize(width, height),
    render: (frame) => {
      images.value?.render()
      scrollTabTitle(frame)
    },
  })
  await Promise.all([fontsReady(), images.value?.ready()])
  if (destroyed) { return }
  stage.start()
  await hero.value!.play()
  if (destroyed) { return }
  document.documentElement.classList.remove('is-intro')
  scrollHint.value = true
})

onBeforeUnmount(() => {
  destroyed = true
  document.documentElement.classList.remove('is-intro')
  history.scrollRestoration = 'auto'
  images.value?.destroy()
})
</script>

<template>
  <main>
    <h1 class="visually-hidden">
      {{ settings.siteName }}
    </h1>
    <div ref="root" class="stage">
      <HomePanel />
      <HomeIntro :content="home.intro" />
      <HomeRole :content="home.role" />
      <canvas ref="canvas" class="stage__canvas" aria-hidden="true" />
      <HomeSuccess :content="home.success" />
      <HomeProjects :content="home.projects" />
      <HomeContact :content="home.contact" :settings="settings" />
      <HomeHero ref="hero" />
      <HomeBigTitle :titles="[home.intro.title, home.success.title, home.role.title, home.projects.title, home.contact.title]" />
      <HomeHud :labels="[home.intro.label, home.success.label, home.role.label, home.projects.label]" :scroll-hint="scrollHint" />
      <HomeCursor />
    </div>
    <div ref="spacer" aria-hidden="true" />
  </main>
</template>

<style>
.stage {
  position: fixed;
  inset: 0 0 auto;
  height: calc(var(--vh) * 100);
  overflow: clip;
  background: var(--white);
}

.stage__canvas {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
}

/* Sections superposées : leur hauteur donne la durée de leur passage */
.section {
  position: absolute;
  inset: 0 0 auto;
  z-index: 7;
  color: var(--white);
  pointer-events: none;
}

.section__track {
  height: 100%;
}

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

.word {
  position: relative;
  display: inline-block;
  overflow: hidden;
}

.word > span {
  position: relative;
  display: inline-block;
}

.notice {
  position: fixed;
  inset: 0;
  z-index: 12;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--black);
  color: var(--white);
  font: 800 20px/1 var(--sans);
  text-transform: uppercase;
}

@media (max-width: 600px) {
  .photo {
    width: 100vw;
    height: 100vw;
  }
}

@media (orientation: landscape) and (max-width: 1024px) and (max-height: 600px) and (pointer: coarse) {
  body::before {
    content: "Veuillez tourner votre appareil";
    position: fixed;
    inset: 0;
    z-index: 12;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--black);
    color: var(--white);
    font: 800 calc(var(--vh) * 4.26667) / 1 var(--sans);
    letter-spacing: -.025em;
    text-transform: uppercase;
  }
}
</style>
