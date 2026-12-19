<template>
  <ElCard class="h-full" :body-style="{ height: '100%', padding: 0 }">
    <iframe src="https://cn.vuejs.org/" class="size-full"></iframe>
  </ElCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'vue（外链）',
    href: 'https://cn.vuejs.org/',
    order: 1,
  },
})
</script>

<style scoped></style>
