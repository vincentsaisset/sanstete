<script setup lang="ts">
import { h } from 'vue'

/** Lien externe dont le texte se brouille au survol. Le texte à brouiller s'affiche avec `Part`, fourni par le slot. */
const root = useTemplateRef<HTMLElement>('root')
let timeline: gsap.core.Timeline | undefined

const Part = ({ text }: { text: string }) => h('span', { class: 'glitch' }, [
  h('span', { class: 'glitch__base' }, text),
  ...[1, 2, 3].map(i => h('span', { 'class': `glitch__fx glitch__fx-${i}`, 'aria-hidden': 'true' }, h('span', text))),
])
Part.props = ['text']

function createTimeline () {
  const tl = gsap.timeline({ repeat: 1, repeatDelay: 7, paused: true, defaults: { ease: 'power1.out' } })
  root.value!.querySelectorAll('.glitch').forEach((part, i) => {
    const [first, second, third] = Array.from(part.querySelectorAll('.glitch__fx'))
    const flash = (fx: Element, at: number, fromClip: string, toClip: string, from: gsap.TweenVars, to: gsap.TweenVars) => {
      tl.set(fx, { opacity: 1 }, at)
      tl.fromTo(fx, { clipPath: fromClip }, { clipPath: toClip, duration: 0.3 }, at)
      tl.fromTo(fx.firstElementChild, from, { duration: 0.1, ...to }, at)
      tl.set(fx, { opacity: 0 }, at + 0.3)
    }
    // Pas à 0 : au retour à 0, GSAP laisserait affiché un calque dont le `set` est à cet instant
    const start = 0.01 + i * 0.1
    flash(first!, start, 'inset(0% 0px 35% -5px)', 'inset(0% 0px 55% -5px)', { x: -5, y: 0 }, { x: 0, y: 1 })
    flash(second!, start + 0.4, 'inset(65% -20px 25% 0px)', 'inset(65% -20px 0% 0px)', { x: 10, y: 0 }, { x: 5, y: 0 })
    flash(third!, start + 0.8, 'inset(70% 0px 30% -10px)', 'inset(45% 0px 35% -10px)', { x: -5, y: -1 }, { x: 0, y: -1, duration: 0.2 })
  })
  return tl.timeScale(2)
}

function enter () {
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) { return }
  timeline ??= createTimeline()
  timeline.restart()
}
const leave = () => timeline?.pause(0)

onBeforeUnmount(() => timeline?.kill())
</script>

<template>
  <a ref="root" target="_blank" rel="noreferrer noopener" @mouseenter="enter" @mouseleave="leave">
    <slot :part="Part" />
  </a>
</template>

<style>
.glitch {
  position: relative;
}

.glitch__fx,
.glitch__fx > span {
  position: absolute;
  inset: 0;
  display: block;
}

.glitch__fx {
  --shadow: var(--pink);

  left: 1px;
  background: rgb(34 33 35 / 70%);
  opacity: 0;
  pointer-events: none;
  text-shadow: -1px 0 var(--shadow);
}

.glitch__fx-2 {
  --shadow: var(--blue);

  left: -1px;
  text-shadow: 1px 0 var(--shadow);
}
</style>
