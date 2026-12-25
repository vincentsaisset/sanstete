<script setup lang="ts">
const { home, settings } = useSiteContent()
usePageSeo({ title: home.metaTitle, description: home.metaDescription, image: home.ogImage })
</script>

<template>
  <HomeStage :home="home" :settings="settings" />
</template>
