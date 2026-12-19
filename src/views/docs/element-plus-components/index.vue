<template>
  <ElCard class="h-full" :body-style="{ height: '100%', padding: 0 }">
    <div class="h-full flex flex-col">
      <div class="flex justify-end p-2">
        <ElLink href="https://element-plus.org/zh-CN/component/overview" target="_blank" type="primary"
          >在新窗口打开</ElLink
        >
      </div>
      <iframe
        src="https://element-plus.org/zh-CN/component/overview"
        class="w-full flex-1 border-0"
        title="Element Plus 组件"
      ></iframe>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'Element Plus 组件',
    order: 6,
  },
})
</script>
