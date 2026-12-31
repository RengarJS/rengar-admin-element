<template>
  <ElDialog
    append-to-body
    v-model="show"
    :title="record ? '编辑用户' : '新增用户'"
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
      <ElFormItem label="账户名" prop="username">
        <ElInput v-model="formData.username" placeholder="账户名" />
      </ElFormItem>
      <ElFormItem v-if="!record" label="密码" prop="password">
        <ElInput v-model="formData.password" placeholder="密码" />
      </ElFormItem>
      <ElFormItem v-if="!record" label="确认密码" prop="confirmPassword">
        <ElInput v-model="formData.confirmPassword" placeholder="确认密码" />
      </ElFormItem>
      <ElFormItem label="角色绑定" prop="roleIds">
        <ElSelect
          v-model="formData.roleIds"
          :options="roleList"
          multiple
          :props="{ label: 'name', value: 'id' }"
          placeholder="请绑定角色"
        />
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
import { userAddApi, userEditApi, userDetailApi } from '@/api/setting/user'
import { roleListEnabledApi } from '@/api/setting/role'

import { type FormRules, type FormInstance } from 'element-plus'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { record } = defineProps<{
  record?: Api.Setting.User
}>()

const emit = defineEmits<{
  success: []
}>()

const formData = ref<Recordable>({
  username: '',
  status: 1,
  roleIds: [],
})

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: FormRules = {
  username: [{ required: true, message: '请输入账户名', trigger: ['blur', 'change'] }],
  password: [{ required: true, message: '请输入密码', trigger: ['blur', 'change'] }],
  confirmPassword: [{ required: true, message: '请输入确认密码', trigger: ['blur', 'change'] }],
  roleIds: [{ required: true, type: 'array', message: '请绑定角色', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const roleList = ref<Api.Setting.Role[]>([])

async function getRoleList() {
  const [err, data] = await to(roleListEnabledApi())
  if (err) {
    roleList.value = []
    return
  }
  roleList.value = data
}

getRoleList()

function handleOpen() {
  if (record) {
    getDetail()
  }
}

async function getDetail() {
  const [err, res] = await to(userDetailApi(record!.id))
  if (err) return
  formData.value = res
}

function handleClose() {
  formData.value = { username: '', status: 1, roleIds: [] }
  formRef.value?.clearValidate()
}

const loading = ref(false)
async function handleSubmit() {
  if (loading.value) return
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const raw = unref(formData)
  const [err] = await to(
    record
      ? userEditApi(raw as Api.Setting.User)
      : userAddApi({
          username: raw.username,
          password: raw.password,
          status: raw.status,
          roleIds: raw.roleIds,
        }),
  )
  loading.value = false
  if (err) return
  window.$message?.success(`${record ? '编辑' : '新增'}成功`)
  emit('success')
  show.value = false
  return true
}
</script>

<style scoped></style>
