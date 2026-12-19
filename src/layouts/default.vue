<template>
  <Transition name="layout" mode="out-in">
    <component :is="layoutComponent" />
  </Transition>
</template>

<script setup lang="ts">
import { getLayout } from './strategies'
import { useAppStore } from '@/stores'

const appStore = useAppStore()
const layoutComponent = computed(() => getLayout(appStore.userConfig.layoutMode))
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .layout-enter-active,
  .layout-leave-active {
    transition: transform 0.25s ease;
  }

  .layout-enter-active :deep(.app-layout-aside),
  .layout-leave-active :deep(.app-layout-aside) {
    overflow: hidden;
    transition:
      width 0.25s ease,
      max-width 0.25s ease;
  }

  .layout-enter-from :deep(.app-layout-aside),
  .layout-leave-to :deep(.app-layout-aside) {
    width: 0 !important;
    max-width: 0 !important;
  }
}
</style>
