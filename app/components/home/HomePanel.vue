<script setup lang="ts">
import { between } from '~/utils/panel-clip'

/** Panneau noir derrière les sections, du hero au contact */
const root = useTemplateRef<HTMLElement>('root')
useStage(() => ({ render: ({ panel }) => { root.value!.style.clipPath = between(panel.top, panel.bottom) } }))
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
  clip-path: inset(100% 0 0);
}
</style>
