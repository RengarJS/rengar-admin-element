<template>
  <div class="h-full flex-center text-xl text-primary">
    <SvgIcon v-if="showLogo" local-icon="i-local-logo" class="text-4xl"></SvgIcon>
    <div
      class="logo-title"
      :class="{ 'logo-title-visible': showTitle, 'logo-title-with-icon': showLogo }"
      :aria-hidden="!showTitle"
    >
      <span>{{ title }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const title = import.meta.env.VITE_APP_TITLE

const { showLogo = true, showTitle = true } = defineProps<{
  showTitle?: boolean
  showLogo?: boolean
}>()
</script>

<style scoped>
.logo-title {
  max-width: 0;
  overflow: hidden;
  opacity: 0;
  white-space: nowrap;
  transition:
    max-width 0.25s ease,
    margin-left 0.25s ease,
    opacity 0.15s ease;
}

.logo-title-visible {
  max-width: 200px;
  opacity: 1;
}

.logo-title-visible.logo-title-with-icon {
  margin-left: 16px;
}

@media (prefers-reduced-motion: reduce) {
  .logo-title {
    transition: none;
  }
}
</style>
