<script setup lang="ts">
import { LOGO_CHEVRONS, LOGO_LETTERS } from '~/utils/logo'

const root = useTemplateRef<HTMLElement>('root')
const trail = useTemplateRef<HTMLElement>('trail')
const intro = ref(true)
/** Copies du logo que le hero laisse derrière lui en montant */
const copies = ref(0)

useStage(() => {
  let gap = 0
  return {
    resize ({ height }) {
      gap = 0.3 * trail.value!.offsetHeight
      copies.value = Math.ceil(height / gap)
    },
    render ({ y, height }) {
      const position = Math.min(y, height)
      gsap.set(root.value, { y: -position })
      gsap.set(trail.value, { visibility: position < height ? 'inherit' : 'hidden' })
      const progress = position / height
      Array.from(trail.value!.children).forEach((copy, i) => gsap.set(copy, { y: -i * gap * progress }))
    },
  }
})

/** Dessine le logo. La promesse est tenue à la fin de l'intro. */
async function play () {
  const select = gsap.utils.selector(root.value!)
  const strokes = (letter: number) => select(`.logo__mask-${letter} path`)
  const tl = gsap.timeline({ delay: 1 })
  /** Trace les traits d'une lettre, puis montre sa version finie */
  const draw = (letter: number, at: number, steps: { to: string, start: number, duration: number, ease: string }[], end: number) => {
    steps.forEach(({ to, start, duration, ease }, i) => {
      tl.fromTo(strokes(letter)[i]!, { drawSVG: '0% 0%' }, { drawSVG: to, duration, ease }, at + start)
    })
    tl.set(select(`.logo__letter-${letter} path`)[0]!, { opacity: 0 }, at + end)
    tl.set(select(`.logo__letter-${letter} path`)[1]!, { opacity: 1 }, at + end)
  }
  const [s, stem, finish] = ['power3.inOut', 'power3.in', 'power3.out']

  tl.set(root.value, { opacity: 1 }, 0)
  tl.fromTo(select('.logo__word-1 .logo__letter'), { y: 60 }, { y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0)
  draw(0, 0, [{ to: '25.8% 100%', start: 0, duration: 0.9, ease: s! }], 0.9)
  draw(1, 0, [{ to: '31.577% 100%', start: 0.1, duration: 0.4, ease: stem! }, { to: '0% 100%', start: 0.5, duration: 0.5, ease: finish! }], 1)
  draw(2, 0, [{ to: '30% 100%', start: 0.2, duration: 0.4, ease: stem! }, { to: '0% 100%', start: 0.6, duration: 0.5, ease: finish! }], 1.2)
  draw(3, 0, [{ to: '25.8% 100%', start: 0.3, duration: 0.9, ease: s! }], 1.4)

  const word2 = 0.7
  // L'accent compte comme une lettre entre les deux T
  tl.fromTo(select('.logo__letter-4'), { y: -60 }, { y: 0, duration: 0.9, ease: 'power3.out' }, word2)
  tl.fromTo(select('.logo__letter-5, .logo__letter-6'), { y: -60 }, { y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, word2 + 0.2)
  draw(4, word2, [{ to: '54.75% 100%', start: 0, duration: 0.6, ease: s! }, { to: '0% 100%', start: 0.3, duration: 0.6, ease: s! }], 0.9)
  draw(5, word2, [{ to: '54.75% 100%', start: 0.2, duration: 0.6, ease: s! }, { to: '0% 100%', start: 0.5, duration: 0.6, ease: s! }], 1.1)
  draw(6, word2, [{ to: '54% 100%', start: 0.3, duration: 0.5, ease: stem! }, { to: '0% 100%', start: 0.8, duration: 0.4, ease: finish! }], 1.2)
  tl.fromTo(select('.logo__chevron-mask polygon'), { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, word2 + 1.2)
  tl.set({}, {}, '+=0.6')
  tl.timeScale(1.25)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { tl.progress(1) }

  onScopeDispose(() => tl.kill())
  await tl
  intro.value = false
}

const scope = getCurrentScope()!
defineExpose({ play: () => scope.run(play)! })
</script>

<template>
  <div ref="trail" class="hero-trail" :class="{ 'is-hidden': intro }" aria-hidden="true">
    <svg v-for="i in copies" :key="i" viewBox="0 0 2000 750">
      <path v-for="({ final }, j) in LOGO_LETTERS" :key="j" :d="final" />
      <polygon v-for="points in LOGO_CHEVRONS" :key="points" :points="points" />
    </svg>
  </div>
  <section ref="root" class="section hero" data-section="hero">
    <svg class="logo" viewBox="0 0 2000 750" aria-hidden="true">
      <defs>
        <mask v-for="({ mask }, i) in LOGO_LETTERS" :id="`logo-letter-${i}`" :key="i" :class="`logo__mask-${i}`">
          <path v-for="{ d, width } in mask" :key="d" :d="d" fill="none" stroke="#fff" :stroke-width="width" />
        </mask>
        <mask v-for="(points, i) in LOGO_CHEVRONS" :id="`logo-chevron-${i}`" :key="points" class="logo__chevron-mask" maskUnits="userSpaceOnUse" x="1300" y="140" width="130" height="310">
          <polygon :points="points" fill="#fff" />
        </mask>
        <linearGradient id="logo-gradient-0" gradientUnits="userSpaceOnUse" x1="1410.7804" y1="148.319" x2="1320.1196" y2="310.2129">
          <stop offset="0" stop-color="#0024FF" />
          <stop offset="0.3331" stop-color="#5E17D8" />
          <stop offset="0.6606" stop-color="#B50AB5" />
          <stop offset="0.8892" stop-color="#EA039F" />
          <stop offset="1" stop-color="#FF0096" />
        </linearGradient>
        <linearGradient id="logo-gradient-1" gradientUnits="userSpaceOnUse" x1="1410.9891" y1="281.1859" x2="1319.9109" y2="443.8254">
          <stop offset="0" stop-color="#0024FF" />
          <stop offset="0.0556" stop-color="#2A1EEE" />
          <stop offset="0.1296" stop-color="#5C17D9" />
          <stop offset="0.2074" stop-color="#8711C7" />
          <stop offset="0.2878" stop-color="#AC0CB8" />
          <stop offset="0.3713" stop-color="#CA07AC" />
          <stop offset="0.4591" stop-color="#E204A2" />
          <stop offset="0.5528" stop-color="#F2029B" />
          <stop offset="0.6567" stop-color="#FC0097" />
          <stop offset="0.7914" stop-color="#FF0096" />
        </linearGradient>
      </defs>
      <g v-for="word in 2" :key="word" :class="`logo__word-${word}`">
        <template v-for="({ drawn, final }, i) in LOGO_LETTERS" :key="i">
          <g v-if="(i < 4) === (word === 1)" class="logo__letter" :class="`logo__letter-${i}`">
            <path :d="drawn" :mask="`url(#logo-letter-${i})`" />
            <path :d="final" opacity="0" />
          </g>
        </template>
      </g>
      <rect x="1310.6" y="153.6" width="109.7" height="151.2" fill="url(#logo-gradient-0)" mask="url(#logo-chevron-0)" />
      <rect x="1310.6" y="286.4" width="109.7" height="152.2" fill="url(#logo-gradient-1)" mask="url(#logo-chevron-1)" />
    </svg>
  </section>
</template>

<style>
.hero {
  height: calc(var(--vh) * 100);
  overflow: hidden;
  opacity: 0;
  will-change: transform;
}

.logo,
.hero-trail {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 65.47619vw;
  aspect-ratio: 2000 / 750;
  margin-top: -.29762vw;
  transform: translate(-50%, -50%);
  fill: var(--black);
}

.hero-trail {
  opacity: .1;
}

.hero-trail.is-hidden {
  opacity: 0;
}

.hero-trail svg {
  position: absolute;
  inset: 0;
}

@media (max-width: 768px) {
  .logo,
  .hero-trail {
    width: 90vw;
  }
}
</style>
