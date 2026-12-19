<template>
  <ElCard class="h-full" :body-style="{ height: '100%', padding: 0 }">
    <iframe src="https://vueuse.org/" class="size-full"></iframe>
  </ElCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'vueuse',
    order: 8,
  },
})
</script>

<style scoped></style>
