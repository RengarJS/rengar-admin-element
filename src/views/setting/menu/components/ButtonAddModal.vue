<template>
  <ElDialog
    append-to-body
    v-model="show"
    :title="parent ? '添加按钮' : '编辑按钮'"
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
      :rules="rules"
      class="my-8"
      size="small"
      label-position="left"
      label-width="auto"
    >
      <ElFormItem v-if="parent" label="上级菜单">
        <ElInput :model-value="parent?.name" disabled />
      </ElFormItem>

      <ElFormItem label="按钮名称" prop="name">
        <ElInput v-model="formData.name" placeholder="按钮名称" />
      </ElFormItem>

      <ElFormItem label="排序" prop="sort">
        <ElInputNumber v-model="formData.sort" :min="1" :precision="0" placeholder="排序" />
      </ElFormItem>

      <ElFormItem label="状态" prop="status">
        <ElRadioGroup v-model="formData.status">
          <ElRadio :value="1">启用</ElRadio>
          <ElRadio :value="0">禁用</ElRadio>
        </ElRadioGroup>
      </ElFormItem>

      <ElFormItem label="权限">
        <ElSelect
          v-model="formData.permissionId"
          clearable
          :value-on-clear="null"
          :options="permissionOptions"
          :props="{ label: 'path', value: 'id' }"
          filterable
        ></ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton :disabled="loading" @click="show = false">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="handleSubmit">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="tsx">
import { menuAddApi, menuEditApi, menuDetailApi } from '@/api/setting/menu'
import { permissionEnabledListApi } from '@/api/setting/permission'

import { type FormRules, type FormInstance } from 'element-plus'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { parent, currentButton } = defineProps<{
  parent?: Api.Setting.Menu
  currentButton?: Api.Setting.Menu
}>()

const emit = defineEmits<{
  success: []
}>()

const permissionOptions = ref<Recordable[]>([])
async function getPermissionOptions() {
  const [err, res] = await to(permissionEnabledListApi())
  if (err) return
  permissionOptions.value = res ?? []
}
getPermissionOptions()

const formData = ref<Recordable>({
  type: 2,
})

watch(show, (val) => {
  if (val && currentButton) {
    getDetail()
  }
})

async function getDetail() {
  const [err, res] = await to(menuDetailApi(currentButton!.id))
  if (err) return
  formData.value = res
}

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: FormRules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: ['blur', 'change'] }],
  sort: [{ required: true, message: '请输入排序', type: 'number', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const loading = ref(false)
async function handleSubmit() {
  if (loading.value) return
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(
    currentButton
      ? menuEditApi(formData.value as Api.Setting.Menu)
      : menuAddApi({
          ...(formData.value as Api.Setting.Menu),
          parentId: parent!.id,
        }),
  )
  loading.value = false
  if (err) return false
  window.$message?.success(`${parent ? '新增' : '编辑'}成功`)
  emit('success')
  show.value = false
  return true
}

function handleClose() {
  formRef.value?.clearValidate()
  for (const key in formData.value) {
    formData.value[key] = null
  }
  formData.value.type = 2
}
</script>

<style scoped></style>
