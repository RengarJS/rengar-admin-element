<template>
  <ElDialog
    append-to-body
    v-model="show"
    title="修改密码"
    @opened="handleOpen"
    @closed="handleClose"
    width="min(480px, 92vw)"
    :show-close="!loading"
    :close-on-click-modal="!loading"
    :close-on-press-escape="!loading"
  >
    <ElForm
      @submit.prevent
      ref="formRef"
      :model="formValue"
      :rules
      class="my-8"
      size="small"
      label-position="left"
      label-width="auto"
    >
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

<script setup lang="tsx">
import { userPasswordApi } from '@/api/setting/user'

import { type FormRules, type FormInstance } from 'element-plus'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { record } = defineProps<{
  record?: Api.Setting.User
}>()

const formValue = ref<Api.Setting.PasswordDTO>({
  id: 0,
  newPassword: '',
  confirmPassword: '',
})
const formRef = useTemplateRef<FormInstance>('formRef')
const rules: FormRules = {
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
      if (value !== formValue.value.newPassword) {
        return new Error('两次输入的密码不一致')
      }
      return true
    },
    trigger: ['blur', 'change'],
  },
}

function handleClose() {
  formRef.value?.clearValidate()
  formValue.value = {
    id: 0,
    newPassword: '',
    confirmPassword: '',
  }
}

function handleOpen() {
  if (record) {
    formValue.value.id = record.id
  }
}

const loading = ref(false)
async function handleSubmit() {
  if (loading.value) return
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(userPasswordApi(unref(formValue)))
  loading.value = false
  if (err) return
  window.$message?.success('修改密码成功')
  show.value = false
  return true
}
</script>

<style scoped></style>
