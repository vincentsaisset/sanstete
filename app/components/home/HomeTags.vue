<script setup lang="ts">
/** Mots-clés d'un projet, en boucle, entraînés par le défilement */
defineProps<{ tags: string[] }>()
const root = useTemplateRef<HTMLElement>('root')
const copies = ref(2)

useStage(() => {
  let loop = 0
  return {
    resize () {
      loop = (root.value!.firstElementChild as HTMLElement).offsetWidth
      copies.value = Math.max(2, Math.ceil(root.value!.offsetWidth / loop) + 1)
    },
    render ({ y, speed }) {
      if (loop) { gsap.set(root.value, { x: -(y % loop), skewX: -15 * speed }) }
    },
  }
})
</script>

<template>
  <div ref="root" class="tags">
    <ul v-for="i in copies" :key="i" :aria-hidden="i > 1 || undefined">
      <li v-for="tag in tags" :key="tag">{{ tag }}&nbsp;.&nbsp;</li>
    </ul>
  </div>
</template>

<style>
.tags,
.tags ul {
  display: flex;
  flex: none;
}

.tags {
  font: 500 2.38095vw/1 var(--serif);
  opacity: .3;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .tags {
    position: absolute;
    top: 100%;
    right: -11.90476vw;
    left: -11.90476vw;
    font-size: 2.66667vw;
  }
}

@media (max-width: 600px) {
  .tags {
    right: -20px;
    left: -20px;
  }
}
</style>
