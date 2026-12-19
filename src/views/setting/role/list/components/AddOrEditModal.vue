<template>
  <ElDialog
    append-to-body
    v-model="show"
    :title="record ? '编辑角色' : '新增角色'"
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
      :model="formData"
      :rules
      class="my-8"
      size="small"
      label-position="left"
      label-width="auto"
    >
      <ElFormItem label="角色名称" prop="name">
        <ElInput v-model="formData.name" placeholder="角色名称" />
      </ElFormItem>

      <ElFormItem label="状态" prop="status">
        <ElRadioGroup v-model="formData.status">
          <ElRadio :value="1">启用</ElRadio>
          <ElRadio :value="0">禁用</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton :disabled="loading" @click="show = false">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="handleSubmit">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="tsx">
import { roleAddApi, roleEditApi } from '@/api/setting/role'
import { type FormRules, type FormInstance } from 'element-plus'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { record } = defineProps<{
  record?: Api.Setting.Role
}>()

const emit = defineEmits<{
  success: []
}>()

const formData = ref<Api.Setting.Role>({
  id: 0,
  name: '',
  status: 1,
})

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: FormRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

function handleOpen() {
  if (record) {
    formData.value = { ...record }
  }
}

function handleClose() {
  formRef.value?.clearValidate()
  formData.value = {
    id: 0,
    name: '',
    status: 1,
  }
}

const loading = ref(false)
async function handleSubmit() {
  if (loading.value) return
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(record ? roleEditApi(unref(formData)) : roleAddApi(unref(formData)))
  loading.value = false
  if (err) return false
  window.$message?.success(`${record ? '编辑' : '新增'}成功`)
  emit('success')
  show.value = false
  return true
}
</script>

<style scoped></style>
