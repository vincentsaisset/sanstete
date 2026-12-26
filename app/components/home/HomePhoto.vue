<script setup lang="ts">
/** Grande photo de fond. Ses canaux, superposés à l'image, ne s'affichent que décalés (`placePhoto`). */
defineProps<{ src: string }>()
</script>

<template>
  <div class="photo">
    <img class="photo__image" :src="src" alt="" fetchpriority="low">
    <div class="photo__channels" aria-hidden="true">
      <div v-for="channel in ['red', 'green', 'blue']" :key="channel" :class="`photo__channel photo__channel--${channel}`">
        <img :src="src" alt="" fetchpriority="low">
      </div>
    </div>
  </div>
</template>

<style>
.photo {
  position: absolute;
  top: 0;
  z-index: 4;
  width: 71.42857vw;
  height: calc(var(--vh) * 100);
  overflow: hidden;
  transform: translateY(100%);
  will-change: transform;
}

.photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo__image,
.photo__channel {
  transform-origin: 50% 100%;
}

.photo__channels {
  position: absolute;
  inset: 0;
  isolation: isolate;
  background: #000;
  visibility: hidden;
}

/* Chaque calque ne garde qu'un canal (multiply), et `screen` les additionne : alignés, ils redonnent l'image exacte */
.photo__channel {
  position: absolute;
  inset: 0;
  isolation: isolate;
  mix-blend-mode: screen;
}

.photo__channel::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--channel);
  mix-blend-mode: multiply;
}

.photo__channel--red {
  --channel: #f00;
}

.photo__channel--green {
  --channel: #0f0;
}

.photo__channel--blue {
  --channel: #00f;
}

@media (max-width: 600px) {
  .photo {
    width: 100vw;
    height: 100vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .photo__channels {
    display: none;
  }
}
</style>
