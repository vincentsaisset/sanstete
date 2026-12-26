<script setup lang="ts">
import type { SiteContent } from '~/types/content'
import { createLineSpread } from '~/utils/line-spread'

const { content } = defineProps<{ content: SiteContent['home']['success'] }>()
const root = useTemplateRef<HTMLElement>('root')
const slow = useTemplateRef<HTMLElement>('slow')
const track = useTemplateRef<HTMLElement>('track')
const items = useTemplateRef<HTMLElement[]>('items')

/** Les chiffres se remplacent au fil du défilement */
function createTimeline () {
  const tl = gsap.timeline({ paused: true, defaults: { duration: 0.2, ease: 'power1.out' } })
  const words = (item: HTMLElement, part: string) => item.querySelectorAll(`${part} .word > span`)
  items.value!.forEach((item, i, all) => {
    const start = i * 0.75
    const end = (i + 1) * 0.75
    tl.fromTo(words(item, '.figure__value'), { y: '100%' }, { y: '0%' }, start)
    tl.fromTo(words(item, '.figure__lines'), { y: '100%' }, { y: '0%' }, start + (i ? 0.075 : 0))
    tl.to(item.querySelectorAll('.word > span'), { y: '-100%' }, end)
    if (i === all.length - 1) { tl.set({}, {}, end + 0.2) }
  })
  return tl
}

useStage(() => {
  let timeline: gsap.core.Timeline | undefined
  let trackHeight = 0
  let slowHeight = 0
  const spread = createLineSpread(slow.value!)
  return {
    resize ({ small }) {
      timeline?.revert()
      timeline = small ? undefined : createTimeline()
      spread.resize(small)
      trackHeight = track.value!.offsetHeight
      slowHeight = slow.value!.offsetHeight
    },
    render ({ y, top, size, height, small }) {
      const start = y - top.success + height
      if (small) {
        gsap.set(slow.value, { y: 0 })
        gsap.set(root.value, { y: height - gsap.utils.clamp(0, size.success + height, start) })
        return
      }
      gsap.set(root.value, { y: 0 })
      const textY = clamp01(start / (trackHeight + height)) * (-height - slowHeight)
      gsap.set(slow.value, { y: textY })
      spread.render(textY, height)
      timeline?.progress(clamp01((start - height) / (trackHeight - height)))
    },
  }
})
</script>

<template>
  <section ref="root" class="section success" data-section="success" :aria-label="content.label">
    <div ref="track" class="section__track">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div ref="slow" class="slow" v-html="content.html" />
    </div>
    <div class="figures">
      <ul class="figures__list">
        <li v-for="({ value, lines }, i) in content.figures" :key="i" ref="items" class="figure">
          <span class="figure__value" :class="{ 'figure__value--plus': value === '+' }"><span class="word"><span>{{ value }}</span></span></span>
          <span class="figure__lines">
            <template v-for="(line, j) in lines" :key="j">
              <span class="word"><span>{{ line }}</span></span><br v-if="j < lines.length - 1">
            </template>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style>
.success {
  height: calc(var(--vh) * 650);
  padding: calc(var(--vh) * 100) 0 0 11.90476vw;
}

.success p {
  max-width: 26.19048vw;
}

.figures {
  position: absolute;
  top: calc(var(--vh) * 50);
  left: 0;
  width: 100%;
  padding-left: 38.09524vw;
  transform: translateY(-50%);
}

.figures__list {
  position: relative;
}

.figure {
  position: absolute;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: flex-end;
  width: 100%;
  margin-bottom: -.47619vw;
  padding-left: 3.57143vw;
  font: 800 4.7619vw/1 var(--sans);
  letter-spacing: .35714vw;
  text-transform: uppercase;
}

.figure:first-child {
  position: relative;
}

.figure__value {
  width: 11.19048vw;
  margin: 0 2.67857vw -4.7619vw 0;
  font-size: 17.85714vw;
  text-align: center;
}

.figure__value--plus {
  margin-bottom: -6.36905vw;
}

.figure__lines .word {
  margin: -.25em 0;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .success {
    height: auto;
    padding: 0 0 20vw 11.90476vw;
  }

  .success p {
    max-width: 53.33333vw;
  }

  .success .slow {
    padding: 20vw 0 40vw;
  }

  .success .section__track {
    height: auto;
  }

  .figures {
    position: relative;
    top: 0;
    padding: 0;
    transform: none;
  }

  .figure {
    position: relative;
    margin: 0 0 40vw;
    padding: 0;
    font-size: 7.46667vw;
  }

  .figure__value {
    width: 19.2vw;
    margin-left: -.05em;
    font-size: 27.73333vw;
  }

  .figure__lines {
    margin-bottom: .3em;
  }
}

@media (max-width: 600px) {
  .success {
    padding-left: 20px;
  }
}
</style>
