<template>
  <div v-if="appStore.userConfig.showWaterMark" class="pointer-events-none fixed inset-0 z-9999">
    <ElWatermark
      :content="content"
      :font="{ fontSize: 16, color: 'rgba(128, 128, 128, 0.2)' }"
      :width="320"
      :height="200"
      :gap="[12, 60]"
      :rotate="-15"
      class="size-full"
    />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'
const content = import.meta.env.VITE_APP_TITLE
const appStore = useAppStore()
</script>
