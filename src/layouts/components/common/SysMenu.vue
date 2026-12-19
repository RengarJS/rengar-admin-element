<template>
  <ElMenu
    ref="menuRef"
    :default-active="value"
    :mode="mode"
    :collapse="mode === 'vertical' && menuCollapsed"
    :class="{ 'app-layout-inverted': inverted, 'app-menu-collapsing': mode === 'vertical' && collapsed }"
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
const menuCollapsed = ref(collapsed)
let collapseTimer: ReturnType<typeof setTimeout> | undefined

watch(
  () => collapsed,
  (value) => {
    clearTimeout(collapseTimer)
    if (value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      collapseTimer = setTimeout(() => (menuCollapsed.value = true), 160)
    } else {
      menuCollapsed.value = value
    }
  },
)

onUnmounted(() => clearTimeout(collapseTimer))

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

<style scoped>
.app-menu :deep(.el-menu-item .el-icon),
.app-menu :deep(.el-sub-menu__title > .el-icon:first-child) {
  transition: transform 0.25s ease;
}

.app-menu-collapsing :deep(.el-menu-item .el-icon),
.app-menu-collapsing :deep(.el-sub-menu__title > .el-icon:first-child) {
  transform: scale(1.2);
}

.app-menu :deep(.menu-title) {
  opacity: 1;
  transition: opacity 0.15s ease;
}

.app-menu-collapsing :deep(.menu-title) {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .app-menu :deep(.el-icon),
  .app-menu :deep(.menu-title) {
    transition: none;
  }
}
</style>
