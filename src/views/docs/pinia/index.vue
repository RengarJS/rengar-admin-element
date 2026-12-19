<template>
  <ElCard class="h-full" :body-style="{ height: '100%', padding: 0 }">
    <iframe src="https://pinia.vuejs.org/" class="size-full"></iframe>
  </ElCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'pinia',
    order: 5,
  },
})
</script>

<style scoped></style>
