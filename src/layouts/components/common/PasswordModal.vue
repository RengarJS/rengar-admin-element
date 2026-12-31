<template>
  <ElDialog
    append-to-body
    v-model="show"
    title="修改密码"
    @closed="formRef?.resetFields()"
    width="min(480px, 92vw)"
    :show-close="!loading"
    :close-on-click-modal="!loading"
    :close-on-press-escape="!loading"
  >
    <ElForm
      @submit.prevent
      :model="formValue"
      :rules
      label-position="left"
      ref="formRef"
      label-width="auto"
      class="py-8"
    >
      <ElFormItem prop="oldPassword" label="旧密码">
        <ElInput v-model="formValue.oldPassword" type="password" placeholder="请输入旧密码" />
      </ElFormItem>
      <ElFormItem prop="newPassword" label="新密码">
        <ElInput v-model="formValue.newPassword" type="password" placeholder="请输入新密码" />
      </ElFormItem>
      <ElFormItem prop="confirmPassword" label="确认密码">
        <ElInput v-model="formValue.confirmPassword" type="password" placeholder="请再次输入新密码" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton :disabled="loading" @click="show = false">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="handleSubmit">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
import { authPasswordApi } from '@/api/common/auth'
import { to } from 'await-to-js'
import { useRouterHook } from '@/hooks/router'
import { useLoading } from '@/hooks/loading'
import { useAuthStore } from '@/stores'
import type { FormInstance, FormRules } from 'element-plus'

const show = defineModel<boolean>('show', {
  required: true,
})

const rules: FormRules = {
  oldPassword: {
    required: true,
    message: '请输入旧密码',
    trigger: ['blur', 'change'],
  },
  newPassword: {
    required: true,
    message: '请输入新密码',
    trigger: ['blur', 'change'],
  },
  confirmPassword: {
    required: true,
    validator: (_, value: string) => {
      if (!value) {
        return new Error('请再次输入新密码')
      }
      if (value !== formValue.newPassword) {
        return new Error('两次输入的密码不一致')
      }
      return true
    },
    trigger: ['blur', 'change'],
  },
}

const formValue = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const formRef = useTemplateRef<FormInstance>('formRef')

const { loading, startLoading, endLoading } = useLoading()
const { routerReplaceToLogin } = useRouterHook()
const authStore = useAuthStore()

const router = useRouter()
async function handleSubmit() {
  if (loading.value) return
  startLoading()
  const [err] = await to(formRef.value!.validate())

  if (err) {
    endLoading()
    return false
  }
  const [err1] = await to(
    authPasswordApi({
      oldPassword: formValue.oldPassword,
      newPassword: formValue.newPassword,
    }),
  )
  endLoading()
  if (err1) {
    return false
  }
  window.$message.success('修改密码成功，请重新登录')
  authStore.reset()
  routerReplaceToLogin(router.currentRoute.value.fullPath)
  show.value = false
  return true
}
</script>

<style scoped></style>
