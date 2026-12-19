<template>
  <ElCard class="h-full">
    <ElSpace alignment="center">
      <ElText type="primary">当前计数：{{ count }}</ElText>
      <ElButton type="primary" @click="count++">增加</ElButton>
    </ElSpace>
  </ElCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'keep-alive',
    keepAlive: true,
    order: 1,
  },
})

const count = ref(0)
</script>

<style scoped></style>
