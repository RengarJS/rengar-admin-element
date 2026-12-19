<template>
  <div>
    <div class="flex flex-col gap-2 p-2">
      <ElTooltip
        v-for="item in data"
        :key="item.path"
        placement="right"
        :disabled="!appStore.systemConfig.asideCollapse"
      >
        <div
          class="aspect-ratio-square flex flex-col cursor-pointer items-center justify-center gap-2 rounded"
          :class="[getClass(item), { 'menu-item-collapsed': appStore.systemConfig.asideCollapse }]"
          @click="handleClick(item)"
        >
          <MenuIcon :options="item.meta" class="menu-item-icon text-2xl"></MenuIcon>

          <div class="menu-item-title truncate">{{ item.meta?.title }}</div>
        </div>

        <template #content>{{ item.meta?.title }}</template>
      </ElTooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMenuStore, useAppStore } from '@/stores'
import type { MenuRoute } from '@/router/utils'
const menuStore = useMenuStore()
const value = defineModel<string>('active')

const appStore = useAppStore()

const { data } = defineProps<{
  data: MenuRoute[]
}>()

const emit = defineEmits<{
  change: [show: boolean]
}>()

const router = useRouter()

function getClass(item: MenuRoute) {
  const darkAside = (appStore.theme === 'dark') !== appStore.userConfig.invertedAside
  if (darkAside) {
    return item.path === menuStore.topActiveName ? 'text-white bg-primary' : 'text-zinc-200 hover:bg-zinc-800'
  }
  return item.path === menuStore.topActiveName ? 'text-primary bg-primary-100' : 'text-zinc-700 hover:bg-zinc-100'
}
function handleClick(item: MenuRoute) {
  if (item.meta.href) {
    window.open(item.meta.href, '_blank', 'noopener,noreferrer')
    emit('change', false)
    return
  }
  value.value = item.path
  if (!item.children) {
    router.push(item.path)
    emit('change', false)
    return
  }
  emit('change', true)
}
</script>

<style scoped>
.menu-item-icon {
  transition: transform 0.25s ease;
}

.menu-item-title {
  max-height: 24px;
  opacity: 1;
  transition:
    max-height 0.25s ease,
    opacity 0.15s ease;
}

.menu-item-collapsed .menu-item-icon {
  transform: scale(1.15);
}

.menu-item-collapsed .menu-item-title {
  max-height: 0;
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .menu-item-icon,
  .menu-item-title {
    transition: none;
  }
}
</style>
