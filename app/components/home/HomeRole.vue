<script setup lang="ts">
import type { SiteContent } from '~/types/content'
import { createLineSpread } from '~/utils/line-spread'
import { createWindowTrail } from '~/utils/window-trail'

const { content } = defineProps<{ content: SiteContent['home']['role'] }>()
const root = useTemplateRef<HTMLElement>('root')
const slow = useTemplateRef<HTMLElement>('slow')
const track = useTemplateRef<HTMLElement>('track')
const photo = useTemplateRef('photo')

let windows: ReturnType<typeof createWindowTrail> | undefined
useFloatingImages((images) => {
  const { back, front, window: src } = content.images
  windows = createWindowTrail(images, {
    back,
    front,
    backZ: 25,
    others: [
      { src, z: 25, rotateY: Math.PI / 16 },
      { src, z: 15, rotateY: -Math.PI / 48 },
      { src, z: 15, rotateY: Math.PI / 32 },
      { src, z: 5, rotateY: Math.PI / 48 },
    ],
    boxes: small => small
      ? {
          back: [280, 640, 360, 241.2],
          others: [[1190, 690, 342, 229.14], [120, 720, 342, 229.14], [930, 930, 331.2, 221.9], [480, 670, 324, 217.08]],
        }
      : {
          back: [180, 640, 300, 201],
          others: [[990, 690, 285, 190.95], [120, 720, 285, 190.95], [630, 750, 276, 184.92], [330, 670, 270, 180.9]],
        },
    from: to => ({ left: -to.width, top: to.top - 1.06 * (to.left + to.width) }),
    exits: [1, 1, 1.1, 1.1],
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
      const sectionHeight = frame.size.role
      const start = y - frame.top.role
      if (small) {
        gsap.set(slow.value, { y: 0 })
        gsap.set(root.value, { y: height - gsap.utils.clamp(0, sectionHeight + height, start + height) })
        photo.value!.scroll(frame, height - gsap.utils.clamp(0, height + width, start - sectionHeight + height + width))
        windows?.render(clamp01((start - sectionHeight + 1.2 * height + width) / (1.2 * height + width)))
        return
      }
      gsap.set(root.value, { y: 0 })
      const textY = clamp01(start / trackHeight) * (-1.25 * height - slowHeight)
      gsap.set(slow.value, { y: textY })
      spread.render(textY, height)
      photo.value!.slide(frame, (start + height) / height, (start + height - sectionHeight) / height)
      windows?.render(clamp01(start / sectionHeight))
    },
  }
})
</script>

<template>
  <HomePhoto ref="photo" class="photo--role" :src="content.background" flip />
  <section ref="root" class="section role" data-section="role" :aria-label="content.label">
    <div ref="track" class="section__track">
      <div ref="slow" class="slow">
        <div v-for="{ title, text } in content.items" :key="title" class="role__item">
          <h2>{{ title }}</h2>
          <p>{{ text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
.photo--role {
  left: 0;
}

.role {
  height: calc(var(--vh) * 500);
  padding: calc(var(--vh) * 100) 0 0 67.85714vw;
}

.role__item {
  max-width: 21.42857vw;
  margin-bottom: calc(var(--vh) * 50);
}

.role__item:last-child {
  margin-bottom: 0;
}

.role__item h2 {
  margin-bottom: 1.2em;
  font: 800 1.42857vw/1.2 var(--sans);
}

.role__item p {
  margin: 0;
}

@media (max-width: 768px) {
  .role {
    height: auto;
    padding: calc(var(--vh) * 50) 11.90476vw 100vw;
  }

  .role .slow {
    padding: 0 0 20vw;
  }

  .role__item,
  .role__item:last-child {
    max-width: 53.33333vw;
    margin-bottom: 20vw;
  }

  .role__item:nth-child(odd) {
    margin-left: auto;
  }

  .role__item h2 {
    font-size: 2.66667vw;
  }
}

@media (max-width: 600px) {
  .role {
    padding-inline: 20px;
  }
}
</style>
