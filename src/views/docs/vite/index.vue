<template>
  <ElCard class="h-full" :body-style="{ height: '100%', padding: 0 }">
    <iframe src="https://vite.dev/" class="size-full"></iframe>
  </ElCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'vite',
    order: 3,
  },
})
</script>

<style scoped></style>
