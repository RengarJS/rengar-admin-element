<template>
  <ElDropdown trigger="hover" @command="handleSelect">
    <div class="flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-1 hover:text-primary">
      <div class="i-line-md:account text-xl"></div>
      <span v-if="!appStore.isMobile" class="max-w-[120px] truncate text-base">{{ authStore.user?.username }}</span>
    </div>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem v-for="item in options" :key="item.key" :command="item.key">{{ item.label }}</ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>

  <PasswordModal v-model:show="showModal" />
</template>

<script setup lang="ts">
import { confirmAction } from '@/utils/ui'
import { useAuthStore, useAppStore } from '@/stores'
import { to } from 'await-to-js'
import { useRouterHook } from '@/hooks/router'
import PasswordModal from './PasswordModal.vue'

const authStore = useAuthStore()
const appStore = useAppStore()

const options = [
  {
    label: '修改密码',
    key: 'password',
  },
  {
    label: '退出登录',
    key: 'loginout',
  },
]

function handleSelect(key: string) {
  switch (key) {
    case 'password':
      handleChangePassword()
      break
    case 'loginout':
      handleLoginOut()
      break
  }
}

const showModal = ref(false)
function handleChangePassword() {
  showModal.value = true
}

const { routerReplaceToLogin } = useRouterHook()

const router = useRouter()
function handleLoginOut() {
  confirmAction('确定要退出登录吗？', async () => {
    const [err] = await to(authStore.authLoginOutAction())
    if (err) return false
    window.$message.success('退出登录成功')
    routerReplaceToLogin(router.currentRoute.value.fullPath)
    return true
  })
}
</script>

<style scoped></style>
