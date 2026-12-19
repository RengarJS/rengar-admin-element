<template>
  <ElSubMenu v-if="!flat && item.children?.length" :index="item.path">
    <template #title>
      <ElIcon><MenuIcon :options="item.meta" /></ElIcon>
      <span class="menu-title">{{ item.meta.title }}</span>
    </template>
    <SysMenuItem v-for="child in item.children" :key="child.path" :item="child" />
  </ElSubMenu>
  <ElMenuItem v-else :index="item.path">
    <ElIcon><MenuIcon :options="item.meta" /></ElIcon>
    <template #title
      ><span class="menu-title">{{ item.meta.title }}</span></template
    >
  </ElMenuItem>
</template>

<script setup lang="ts">
import type { MenuRoute } from '@/router/utils'
defineProps<{ item: MenuRoute; flat?: boolean }>()
</script>
