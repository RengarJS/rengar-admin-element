<template>
  <ElTooltip v-if="appStore.isPc" placement="bottom">
    <div class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="jumpToGithub">
      <IMdiGithub></IMdiGithub>
    </div>

    <template #content>
      <span>github</span>
    </template>
  </ElTooltip>
  <div v-else class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="jumpToGithub">
    <IMdiGithub></IMdiGithub>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'
const appStore = useAppStore()

function jumpToGithub() {
  window.open('https://github.com/RengarJS/rengar-admin')
}
</script>

<style scoped></style>
