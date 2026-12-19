<template>
  <ElTooltip v-if="appStore.isPc" placement="bottom">
    <div class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="appStore.openSearchModal">
      <IRiSearchLine></IRiSearchLine>
    </div>

    <template #content>
      <span>搜索</span>
    </template>
  </ElTooltip>
  <div v-else class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="appStore.openSearchModal">
    <IRiSearchLine></IRiSearchLine>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'
const appStore = useAppStore()
</script>

<style scoped></style>
