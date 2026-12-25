<script setup lang="ts">
/** Lien réduit à quelques lettres, qui s'écartent au survol pour écrire le nom entier */
const { label, letters } = defineProps<{ href: string, label: string, letters: number[] }>()
const root = useTemplateRef<HTMLElement>('root')
const short = useTemplateRef<HTMLElement>('short')
let timeline: gsap.core.Timeline | undefined

function createTimeline () {
  const tl = gsap.timeline({ defaults: { duration: 0.5, ease: 'power3.out' } })
  const select = gsap.utils.selector(root.value!)
  const shortLetters = select('.social__short-letter')
  select('.social__full .is-kept').forEach((letter, i) => {
    const from = shortLetters[i]!.getBoundingClientRect().left - letter.getBoundingClientRect().left
    tl.set(letter, { opacity: 1 }, 0.01)
    tl.set(shortLetters[i]!, { opacity: 0 }, 0.01)
    tl.fromTo(letter, { x: from }, { x: 0 }, 0)
  })
  tl.fromTo(select('.social__full > span:not(.is-kept)').reverse(), { opacity: 0 }, { opacity: 1, stagger: { amount: 0.3 } }, 0)
  return tl
}

function enter () {
  if (!window.matchMedia('(hover: hover)').matches) { return }
  if (timeline) { timeline.play() }
  else { timeline = createTimeline() }
}

onBeforeUnmount(() => timeline?.kill())
defineExpose({ reveal: (progress: number) => gsap.set(short.value, { y: `${100 * (1 - gsap.parseEase('power3.out')(clamp01(progress / 0.3)))}%` }) })
</script>

<template>
  <a ref="root" class="social" :href="href" target="_blank" rel="noreferrer noopener" :aria-label="label" @mouseenter="enter" @mouseleave="timeline?.reverse()">
    <span class="social__short" aria-hidden="true">
      <span ref="short"><span v-for="i in letters" :key="i" class="social__short-letter">{{ label[i] }}</span></span>
    </span>
    <span class="social__full" aria-hidden="true">
      <span v-for="(letter, i) in label" :key="i" :class="{ 'is-kept': letters.includes(i) }">{{ letter }}</span>
    </span>
  </a>
</template>

<style>
.social {
  text-decoration: none;
  pointer-events: auto;
}

.social::before {
  content: "";
  position: absolute;
  inset: -1.19048vw 0 -.71429vw;
}

.social:hover::before {
  left: -5em;
}

.social span {
  display: inline-block;
}

.social .social__short {
  display: block;
  overflow: hidden;
}

.social__full {
  position: absolute;
  top: 0;
  right: 0;
  white-space: nowrap;
  pointer-events: none;
}

.social__full > span {
  opacity: 0;
}
</style>
