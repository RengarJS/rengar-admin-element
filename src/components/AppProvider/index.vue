<template>
  <ElConfigProvider :locale="zhCn">
    <AppWaterMark />
    <App />
  </ElConfigProvider>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from '@/App.vue'
import AppWaterMark from '@/layouts/components/AppWaterMark.vue'
</script>
