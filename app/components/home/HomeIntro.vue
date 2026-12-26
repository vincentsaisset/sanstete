<script setup lang="ts">
import type { SiteContent } from '~/types/content'
import { createLineSpread } from '~/utils/line-spread'
import { createWindowTrail } from '~/utils/window-trail'

const { content } = defineProps<{ content: SiteContent['home']['intro'] }>()
const slow = useTemplateRef<HTMLElement>('slow')
const track = useTemplateRef<HTMLElement>('track')
const photo = useTemplateRef('photo')

let windows: ReturnType<typeof createWindowTrail> | undefined
useFloatingImages((images) => {
  const { back, front, left, right } = content.images
  windows = createWindowTrail(images, {
    back,
    front,
    backZ: 10,
    others: [
      { src: left, z: 20, rotateY: -Math.PI / 24 },
      // Un cheveu derrière la fenêtre d'arrivée, puis derrière la suivante
      { src: left, z: 9.99, rotateY: -Math.PI / 12 },
      { src: left, z: 0, rotateY: -Math.PI / 16 },
      { src: right, z: -0.01, rotateY: Math.PI / 24 },
    ],
    boxes: small => small
      ? {
          back: [1000, 450, 312, 450],
          others: [[335, 600, 312, 450], [185, 590, 312, 450], [285, 740, 312, 450], [1150, 650, 312, 450]],
        }
      : {
          back: [1150, 350, 260, 375],
          others: [[635, 500, 260, 375], [535, 490, 234, 337.5], [585, 640, 234, 300], [1300, 550, 260, 356.25]],
        },
    from: (to, { width }) => ({ left: width + to.width, top: to.top - (width + to.width - to.left) }),
    exits: [1, 1, 1, 1.1],
  })
})

useStage(() => {
  let trackHeight = 0
  let slowHeight = 0
  const spread = createLineSpread(slow.value!)
  return {
    resize (metrics) {
      spread.resize(metrics.small)
      trackHeight = track.value!.offsetHeight
      slowHeight = slow.value!.offsetHeight
      windows?.resize(metrics)
    },
    render (frame) {
      const { y, width, height, small } = frame
      const sectionHeight = frame.size.intro
      const start = y - frame.top.intro
      if (small) {
        gsap.set(slow.value, { y: -gsap.utils.clamp(0, height + slowHeight, start + height / 2) })
        photo.value!.scroll(frame, height - gsap.utils.clamp(0, height + width, start + height / 8))
        windows?.render(clamp01((start + width / 2) / (sectionHeight + width / 2 - height / 2)))
        return
      }
      const textY = clamp01(start / trackHeight) * (-1.25 * height - slowHeight)
      gsap.set(slow.value, { y: textY })
      spread.render(textY, height)
      photo.value!.slide(frame, start / (height / 2), (y - sectionHeight + height) / height)
      windows?.render(clamp01((y - 1.5 * height) / (sectionHeight - 1.5 * height)))
    },
  }
})
</script>

<template>
  <HomePhoto ref="photo" class="photo--intro" :src="content.background" />
  <section class="section intro" data-section="intro" :aria-label="content.label">
    <div ref="track" class="section__track">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div ref="slow" class="slow" v-html="content.html" />
    </div>
  </section>
</template>

<style>
.photo--intro {
  right: 0;
}

.slow {
  padding-top: .5em;
  will-change: transform;
}

.intro {
  height: calc(var(--vh) * 550);
  padding: calc(var(--vh) * 125) 0 0 11.90476vw;
}

.intro p {
  max-width: 26.19048vw;
}

@media (max-width: 768px) {
  .intro {
    height: calc(100vw + var(--vh) * 160);
    padding-top: calc(var(--vh) * 100);
  }

  .intro p {
    max-width: 53.33333vw;
  }

  .intro br {
    display: none;
  }

  .intro strong {
    display: block;
    max-width: 48vw;
  }

  .intro .section__track {
    height: calc(var(--vh) * 100);
  }
}

@media (max-width: 600px) {
  .intro {
    padding-left: 20px;
  }
}
</style>
