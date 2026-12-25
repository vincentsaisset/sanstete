<script setup lang="ts">
import type { SiteContent } from '~/types/content'

const { settings } = defineProps<{ content: SiteContent['home']['contact'], settings: SiteContent['settings'] }>()
const inner = useTemplateRef<HTMLElement>('inner')
const email = useTemplateRef<HTMLElement>('email')
const trail = useTemplateRef<HTMLElement>('trail')
const arrow = useTemplateRef<SVGRectElement>('arrow')
const social = useTemplateRef('social')
/** Copies de l'adresse, déroulées jusqu'au bas de l'écran */
const copies = ref(0)

/** Au survol, le dégradé revient à son point de départ */
const gradient = { hover: 1 }
const hoverEmail = (hovered: boolean) => gsap.to(gradient, { hover: hovered ? 0 : 1, duration: 0.6, ease: hovered ? 'power3.out' : 'power3.in' })

const stage = useStage(() => {
  let gap = 0
  return {
    resize ({ width, height, small }) {
      gap = 0.72 * email.value!.offsetHeight
      const top = email.value!.getBoundingClientRect().top - inner.value!.getBoundingClientRect().top + 3 * width / 1680
      copies.value = Math.max(0, Math.ceil((height - top - (small ? 20 : 60 * height / 960)) / gap) - 1)
    },
    render ({ y, top, size, height }) {
      const start = y - top.contact + height
      const end = clamp01((start - height) / (size.contact - height))
      gsap.set(inner.value, { y: -clamp01(start / height) * height })

      const shift = clamp01((start - height / 2) / (size.contact - height / 2)) * gradient.hover
      email.value!.style.setProperty('--gradient', `${shift * 100}%`)
      gsap.set(arrow.value, { x: -(652 - 15) * shift / 2 })

      gsap.set(trail.value, { opacity: 0.1 * end })
      Array.from(trail.value!.children).forEach((copy, i) => gsap.set(copy, { y: (i + 1) * gap * end }))
      social.value!.reveal(end)
    },
  }
})

/** Au clavier, amène la section à l'écran */
function onFocus (event: FocusEvent) {
  if ((event.target as HTMLElement).matches(':focus-visible')) { stage.scrollTo(Number.MAX_SAFE_INTEGER) }
}
</script>

<template>
  <section class="section contact" data-section="contact" aria-labelledby="contact-title" @focusin="onFocus">
    <div ref="inner" class="contact__inner">
      <h2 id="contact-title" class="contact__title">
        <template v-for="(line, i) in content.heading" :key="i">{{ line }} <br v-if="i < content.heading.length - 1"></template>
      </h2>
      <div class="contact__email">
        <div ref="trail" class="contact__trail" aria-hidden="true">
          <span v-for="i in copies" :key="i">{{ settings.email }}</span>
        </div>
        <div ref="email" class="contact__link">
          <GlitchLink :href="`mailto:${settings.email}`" @mouseenter="hoverEmail(true)" @mouseleave="hoverEmail(false)">
            <template #default="{ part }">
              <svg viewBox="0 0 15 21" aria-hidden="true">
                <defs>
                  <linearGradient id="email-gradient">
                    <stop offset="0" stop-color="#1800ff" />
                    <stop offset=".45" stop-color="#ff0098" />
                    <stop offset=".55" stop-color="#ff0098" />
                    <stop offset="1" stop-color="#1800ff" />
                  </linearGradient>
                  <clipPath id="email-arrow"><path d="M5.9 10.4L0 16.5 4.5 21 15 10.4 4.5 0 0 4.5l5.9 5.9z" /></clipPath>
                </defs>
                <g clip-path="url(#email-arrow)"><rect ref="arrow" width="652" height="21" fill="url(#email-gradient)" /></g>
              </svg>
              <component :is="part" :text="settings.email" />
            </template>
          </GlitchLink>
        </div>
      </div>
      <SocialLink ref="social" class="contact__social" :href="settings.linkedin" label="linkedin" :letters="[0, 3]" />
      <div class="contact__line" />
    </div>
  </section>
</template>

<style>
.contact {
  height: calc(var(--vh) * 200);
}

.contact__inner {
  position: absolute;
  top: calc(var(--vh) * 100);
  left: 0;
  width: 100%;
  height: calc(var(--vh) * 100);
  padding: calc(var(--vh) * 33.75) 0 0 11.90476vw;
}

.contact__title {
  margin-bottom: calc(var(--vh) * 4.89583);
  color: var(--black);
  font: 200 5.95238vw/1.2 var(--sans);
  letter-spacing: -.017em;
}

.contact__email {
  position: relative;
  font: 800 3.57143vw/1 var(--sans);
  letter-spacing: -.01em;
}

.contact__trail {
  position: absolute;
  top: 0;
  left: 3.5119vw;
  color: var(--black);
}

.contact__trail span {
  position: absolute;
  top: 0;
  left: 0;
}

.contact__link {
  width: fit-content;
}

.contact__link a {
  position: relative;
  display: flex;
  align-items: center;
  color: transparent;
  text-decoration: none;
  pointer-events: auto;
}

.contact__link svg {
  width: .89286vw;
  height: 1.25vw;
  margin: 0 1.78571vw 0 .83333vw;
  transition: transform .6s cubic-bezier(.895, .03, .685, .22);
}

.contact__link .glitch__base {
  background: linear-gradient(90deg, var(--blue), var(--pink) 45%, var(--pink) 55%, var(--blue)) var(--gradient, 0%) 0 / 200% 100%;
  background-clip: text;
  -webkit-background-clip: text;
}

.contact__link .glitch__fx {
  background: rgb(255 255 255 / 70%);
}

@media (hover: hover) {
  .contact__link a:hover svg {
    transform: translateX(50%);
    transition-timing-function: cubic-bezier(.165, .84, .44, 1);
  }
}

.contact__social {
  position: absolute;
  right: 3.57143vw;
  bottom: calc(1.4881vw + var(--vh) * 6.25 + .71429vw);
  color: var(--black);
  font: 800 1.4881vw/1 var(--sans);
}

.contact__line {
  position: absolute;
  right: 7.14286vw;
  bottom: 0;
  left: 15.53571vw;
  height: calc(var(--vh) * 6.25);
  border-top: 1px solid rgb(34 33 35 / 10%);
  background: var(--white);
}

@media (max-width: 768px) {
  .contact__inner {
    padding: calc(var(--vh) * 43) 20px 0;
  }

  .contact__title {
    font-size: 9.6vw;
  }

  .contact__email {
    font-size: 6.93333vw;
  }

  .contact__trail {
    left: 4.48571vw;
  }

  .contact__link svg {
    width: 1.86667vw;
    height: 2.66667vw;
  }

  .contact__social {
    right: 20px;
    bottom: calc(30px + .71429vw);
    font-size: 12px;
  }

  .contact__line {
    right: 50px;
    left: 20px;
    height: 20px;
  }
}
</style>
