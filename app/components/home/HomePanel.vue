<script setup lang="ts">
/** Panneau noir derrière les sections, du hero au contact */
const root = useTemplateRef<HTMLElement>('root')
useStage(() => ({ render: ({ panel }) => gsap.set(root.value, { y: panel }) }))
</script>

<template>
  <div ref="root" class="panel" />
</template>

<style>
.panel {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: var(--black);
  transform: translateY(100%);
  will-change: transform;
}
</style>
