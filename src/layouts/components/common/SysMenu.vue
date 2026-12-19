<template>
  <ElMenu
    ref="menuRef"
    :default-active="value"
    :mode="mode"
    :collapse="mode === 'vertical' && collapsed"
    :class="{ 'app-layout-inverted': inverted }"
    :popper-class="inverted ? 'app-layout-inverted' : ''"
    class="app-menu w-full"
    @select="handleSelect"
  >
    <SysMenuItem v-for="item in data" :key="item.path" :item="item" :flat="childrenField !== 'children'" />
  </ElMenu>
</template>

<script setup lang="ts">
import type { MenuRoute } from '@/router/utils'
import type { MenuInstance } from 'element-plus'
import SysMenuItem from './SysMenuItem.vue'

const {
  childrenField = 'children',
  mode = 'vertical',
  data,
  collapsed = false,
  inverted = false,
} = defineProps<{
  mode?: 'horizontal' | 'vertical'
  data: MenuRoute[]
  collapsed?: boolean
  childrenField?: string
  inverted?: boolean
}>()
const value = defineModel<string>('active')
const emit = defineEmits<{ change: [val: string] }>()
const router = useRouter()
const menuRef = useTemplateRef<MenuInstance>('menuRef')

function findMenu(items: MenuRoute[], path: string): MenuRoute | undefined {
  for (const item of items) {
    if (item.path === path) return item
    const child = item.children && findMenu(item.children, path)
    if (child) return child
  }
}

function handleSelect(path: string) {
  const item = findMenu(data, path)
  if (!item) return
  if (item.meta.href) {
    window.open(item.meta.href, '_blank', 'noopener,noreferrer')
    menuRef.value?.updateActiveIndex(value.value || '')
  } else if (childrenField !== 'children' && item.children?.length) {
    value.value = path
  } else {
    router.push(path)
  }
  emit('change', path)
}
</script>
