<script setup lang="ts">
import type { SiteContent } from '~/types/content'
import { createLineSpread } from '~/utils/line-spread'

const { content } = defineProps<{ content: SiteContent['home']['projects'] }>()
const root = useTemplateRef<HTMLElement>('root')
const slow = useTemplateRef<HTMLElement>('slow')
const track = useTemplateRef<HTMLElement>('track')
const line = useTemplateRef<HTMLElement>('line')
const items = useTemplateRef<HTMLElement[]>('items')

/** Entrée du premier projet, puis écart entre deux projets, en secondes de la timeline */
const FIRST = 1
const STEP = 0.75

function createTimeline () {
  const tl = gsap.timeline({ paused: true, defaults: { duration: 0.2, ease: 'power1.out' } })
  tl.fromTo(line.value, { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.6 }, 0.4)
  items.value!.forEach((item, i) => {
    const start = FIRST + i * STEP
    const words = item.querySelectorAll('.word > span')
    const tags = item.querySelector('.tags')
    // Les projets sont superposés : seul celui affiché reçoit les clics
    tl.fromTo(item, { '--events': 'none' }, { '--events': 'auto', duration: 0.001 }, start)
    tl.fromTo(words, { y: '100%' }, { y: '0%' }, start + (i ? 0.075 : 0))
    tl.fromTo(tags, { opacity: 0 }, { opacity: 0.3 }, start + (i ? 0.175 : 0.1))
    tl.to(words, { y: '-100%' }, start + STEP)
    tl.to(tags, { opacity: 0 }, start + STEP)
    tl.set(item, { '--events': 'none' }, start + STEP + 0.2)
  })
  tl.to(line.value, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6 })
  tl.set({}, {}, '+=0.4')
  return tl
}

let focusItem = (_index: number) => {}

const stage = useStage(() => {
  let timeline: gsap.core.Timeline | undefined
  let trackHeight = 0
  let slowHeight = 0
  const spread = createLineSpread(slow.value!)
  return {
    resize ({ small, top, height }) {
      timeline?.revert()
      timeline = small ? undefined : createTimeline()
      spread.resize(small)
      trackHeight = track.value!.offsetHeight
      slowHeight = slow.value!.offsetHeight
      const from = top.projects - height
      focusItem = (index) => {
        stage.scrollTo(timeline
          ? from + (FIRST + index * STEP + 0.45) / timeline.duration() * (trackHeight + height)
          : from + items.value![index]!.getBoundingClientRect().top - root.value!.getBoundingClientRect().top - height / 2)
      }
    },
    render ({ y, top, size, height, small }) {
      const start = y - top.projects + height
      if (small) {
        gsap.set(slow.value, { y: 0 })
        gsap.set(root.value, { y: height - gsap.utils.clamp(0, size.projects + height, start + height) })
        return
      }
      const progress = clamp01(start / (trackHeight + height))
      gsap.set(root.value, { y: 0 })
      const textY = progress * (-height - slowHeight)
      gsap.set(slow.value, { y: textY })
      spread.render(textY, height)
      timeline?.progress(progress)
    },
  }
})

/** Au clavier, amène à l'écran le projet qui reçoit le focus */
function onFocus (event: FocusEvent, index: number) {
  if ((event.target as HTMLElement).matches(':focus-visible')) { focusItem(index) }
}
</script>

<template>
  <section ref="root" class="section projects" data-section="projects" :aria-label="content.label">
    <div ref="track" class="section__track">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div ref="slow" class="slow" v-html="content.html" />
    </div>
    <div class="projects__wrapper">
      <div class="projects__container">
        <div ref="line" class="projects__line" />
        <ul class="projects__list">
          <li v-for="({ lines, url, tags }, i) in content.items" :key="i" ref="items" class="project">
            <h2>
              <GlitchLink :href="url" @focus="onFocus($event, i)">
                <template #default="{ part }">
                  <span v-for="text in lines" :key="text" class="word"><component :is="part" :text="text" /></span>
                </template>
              </GlitchLink>
            </h2>
            <HomeTags :tags="tags" />
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style>
.projects {
  height: calc(var(--vh) * 750);
  padding: calc(var(--vh) * 100) 0 0 11.90476vw;
}

.projects p {
  max-width: 26.19048vw;
}

.projects__wrapper {
  position: absolute;
  top: calc(var(--vh) * 50);
  left: 0;
  width: 100%;
  padding-left: 40.47619vw;
  transform: translateY(-50%);
}

.projects__container,
.projects__list {
  position: relative;
}

.projects__line {
  position: absolute;
  top: .29762vw;
  bottom: .29762vw;
  left: -1px;
  width: 1px;
  background: var(--white);
  opacity: .3;
}

.project {
  --events: auto;

  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: .71429vw 0;
  overflow: hidden;
}

.project:first-child {
  position: relative;
}

.project h2 {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  height: 10.41667vw;
  margin-bottom: -.29762vw;
  padding-left: 1.19048vw;
  font: 800 4.17857vw/1 var(--sans);
  letter-spacing: .35714vw;
  text-transform: uppercase;
}

.project a {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  color: var(--white);
  text-decoration: none;
  pointer-events: var(--events);
}

.project .word {
  display: block;
  margin: -.0875em 0;
  line-height: 1.35;
}

@media (max-width: 768px) {
  .projects {
    height: auto;
    padding: calc(var(--vh) * 200) 11.90476vw 0;
  }

  .projects p {
    max-width: 53.33333vw;
  }

  .projects .slow {
    margin-bottom: 30vw;
  }

  .projects .section__track {
    height: auto;
  }

  .projects__line {
    display: none;
  }

  .projects__wrapper {
    position: relative;
    top: 0;
    padding: 0;
    transform: none;
  }

  .project {
    position: relative;
    margin-bottom: 30vw;
    overflow: visible;
  }

  .project:last-child {
    margin-bottom: 5vw;
  }

  .project h2 {
    height: auto;
    margin: 0;
    padding: 0;
    font-size: 7.46667vw;
  }

  .project .word {
    margin: 0;
  }
}

@media (max-width: 600px) {
  .projects {
    padding-inline: 20px;
  }
}
</style>
