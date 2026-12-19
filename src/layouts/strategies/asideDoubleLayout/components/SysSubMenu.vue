<template>
  <SysMenu
    v-model:active="value"
    :data="data"
    :collapsed="collapsed"
    :inverted="appStore.userConfig.invertedAside"
    @change="emit('change', $event)"
  />
</template>

<script setup lang="ts">
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import type { MenuRoute } from '@/router/utils'
import { useAppStore } from '@/stores'
const appStore = useAppStore()
defineProps<{ data: MenuRoute[]; collapsed?: boolean }>()
const value = defineModel<string>('active')
const emit = defineEmits<{ change: [val: string] }>()
</script>
