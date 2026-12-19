<template>
  <div>
    <div class="menu-grid grid grid-cols-1 gap-4">
      <div class="min-w-0">
        <div v-loading="menuLoading">
          <ElCard>
            <template #header
              ><div class="flex items-center justify-between gap-2">
                <span>菜单管理</span>
                <ElButton v-role="'btn0001'" type="primary" size="small" @click="handleAddMenu(1)"
                  >添加顶级菜单</ElButton
                >
              </div>
            </template>

            <div class="my-4">
              <ElInput v-model="pattern" placeholder="搜索菜单" />
            </div>

            <ElTree
              ref="treeRef"
              :data="menuTree"
              node-key="id"
              :props="{ label: 'name', children: 'children' }"
              highlight-current
              :expand-on-click-node="false"
              @node-click="handleSelect"
            >
              <template #default="{ data }">
                <div class="min-w-0 flex flex-1 items-center justify-between gap-2 pr-2">
                  <span :class="{ 'text-primary font-semibold': matchesTreeName(data.name, pattern) }">{{
                    data.name
                  }}</span>
                  <span class="flex items-center gap-2 text-sm text-primary"
                    >{{ data.code
                    }}<i class="i-tabler:copy cursor-pointer text-base" @click.stop="handleCopy(data.code)"
                  /></span>
                </div>
              </template>
            </ElTree>
          </ElCard>
        </div>
      </div>

      <div class="min-w-0">
        <ElCard>
          <ElAlert v-if="!currentMenu" title="温馨提示" type="info" description="点击菜单开始" :closable="false" />
          <template v-if="currentMenu" #header
            ><div class="flex items-center justify-between gap-2">
              <span>{{ currentMenu.name }}</span>
              <ElSpace>
                <ElButton v-role="'btn0002'" type="primary" plain size="small" @click="handleAddMenu(2)"
                  >添加子菜单</ElButton
                >
                <ElButton v-role="'btn0003'" type="danger" plain size="small" @click="handleRemoveMenu">删除</ElButton>
              </ElSpace>
            </div>
          </template>

          <ElForm
            @submit.prevent
            v-if="currentMenu"
            ref="formRef"
            :model="formData"
            :rules
            class="my-4"
            size="small"
            label-position="left"
            label-width="auto"
          >
            <ElFormItem label="菜单名称" prop="name">
              <ElInput v-model="formData.name" placeholder="菜单名称" />
            </ElFormItem>
            <ElFormItem label="菜单code" prop="code">
              <div class="w-full flex items-center gap-4">
                <ElInput v-model="formData.code" disabled placeholder="菜单code" class="flex-1" />
                <div
                  class="i-tabler:copy cursor-pointer text-base text-primary"
                  @click="handleCopy(formData.code)"
                ></div>
              </div>
            </ElFormItem>

            <ElFormItem label="排序" prop="sort">
              <ElInputNumber v-model="formData.sort" :min="1" :precision="0" placeholder="序号" />
            </ElFormItem>

            <ElFormItem label="状态" prop="status">
              <ElRadioGroup v-model="formData.status">
                <ElRadio :value="1">启用</ElRadio>
                <ElRadio :value="0">禁用</ElRadio>
              </ElRadioGroup>
            </ElFormItem>

            <ElFormItem>
              <div class="w-full flex-center">
                <ElButton
                  v-role="'btn0004'"
                  :loading="menuEditLoading"
                  type="primary"
                  native-type="submit"
                  size="small"
                  @click="handleSubmit"
                  >保存
                </ElButton>
              </div>
            </ElFormItem>
          </ElForm>
        </ElCard>
      </div>

      <div class="min-w-0">
        <ElCard>
          <ElAlert v-if="!currentMenu" title="温馨提示" type="info" description="点击菜单开始" :closable="false" />
          <template #header
            ><div class="flex items-center justify-between gap-2">
              <span>按钮管理</span>
              <ElSpace v-if="currentMenu">
                <ElButton v-role="'btn0006'" type="primary" plain size="small" @click="handleButtonAdd"
                  >添加按钮</ElButton
                >
              </ElSpace>
            </div>
          </template>

          <ElTable v-if="currentMenu" v-loading="buttonLoading" :data="buttonList" size="small" class="mt-4">
            <ElTableColumn label="按钮名称" prop="name" min-width="90" />
            <ElTableColumn label="按钮code" prop="code" min-width="120">
              <template #default="{ row }">
                <div class="flex items-center gap-2 text-primary">
                  {{ row.code }}<i class="i-tabler:copy cursor-pointer text-base" @click.stop="handleCopy(row.code)" />
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn label="排序" prop="sort" width="65" />
            <ElTableColumn label="状态" width="75">
              <template #default="{ row }"
                ><ElTag :type="row.status === 1 ? 'success' : 'danger'">{{
                  row.status === 1 ? '启用' : '禁用'
                }}</ElTag></template
              >
            </ElTableColumn>
            <ElTableColumn label="操作" width="120" :fixed="appStore.isMobile ? false : 'right'">
              <template #default="{ row }">
                <ElButton
                  v-role="'btn0007'"
                  type="primary"
                  size="small"
                  text
                  @click="handleButtonEdit(row as Api.Setting.Menu)"
                  >编辑</ElButton
                >
                <ElButton
                  v-role="'btn0008'"
                  type="danger"
                  size="small"
                  text
                  @click="handleButtonDelete(row as Api.Setting.Menu)"
                  >删除</ElButton
                >
              </template>
            </ElTableColumn>
          </ElTable>
        </ElCard>
      </div>
    </div>

    <MenuAddModal v-model:show="showMemuModal" :type="addType" :parent="currentMenu" @success="getMenuTree" />
    <ButtonAddModal
      v-model:show="showButtonModal"
      :parent="currentMenu"
      :current-button="currentButton"
      @success="getButtonList"
    />
  </div>
</template>

<script setup lang="ts">
import { confirmAction } from '@/utils/ui'
import { useAppStore } from '@/stores'
import { menuTreeApi, menuEditApi, menuDeleteApi, buttonListApi } from '@/api/setting/menu'
import type { FormRules, FormInstance, TreeInstance } from 'element-plus'
import { expandTreeMatches, matchesTreeName } from '@/utils/tree'
import { useClipboard } from '@vueuse/core'
import { to } from 'await-to-js'
import { cloneDeep } from 'es-toolkit'
import MenuAddModal from './components/MenuAddModal.vue'
import ButtonAddModal from './components/ButtonAddModal.vue'

const appStore = useAppStore()

definePage({
  meta: {
    title: '菜单设置',
    order: 1,
    roles: 'menu0002',
  },
})

const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const treeRef = useTemplateRef<TreeInstance>('treeRef')

const formData = ref<Api.Setting.Menu | Recordable>({})
const currentMenu = ref<Api.Setting.Menu>()

async function getMenuTree() {
  menuLoading.value = true
  const [err, data] = await to(menuTreeApi())
  menuLoading.value = false
  if (err) return
  menuTree.value = data
  await nextTick()
  if (currentMenu.value) treeRef.value?.setCurrentKey(currentMenu.value.id)
}
getMenuTree()

const { copy } = useClipboard()
async function handleCopy(text: string) {
  const [err] = await to(copy(text))
  if (err) {
    window.$message?.error('复制失败')
  } else {
    window.$message?.success('复制成功')
  }
}

const pattern = ref('')
watch(pattern, (value) => expandTreeMatches(treeRef.value, menuTree.value, value))

function handleSelect(option: Api.Setting.MenuTree) {
  if (currentMenu.value?.id === option.id) {
    resetTreeSelect()
    return
  }
  currentMenu.value = option
  formData.value = cloneDeep(option)
}

function resetTreeSelect() {
  currentMenu.value = undefined
  formData.value = {}
  buttonList.value = []
  treeRef.value?.setCurrentKey(null)
}

const showMemuModal = ref(false)
const addType = ref<1 | 2>(1)
function handleAddMenu(type: 1 | 2) {
  addType.value = type
  showMemuModal.value = true
}

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: FormRules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: ['blur', 'change'] }],
  sort: [{ required: true, message: '请输入排序', type: 'number', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const menuEditLoading = ref(false)
async function handleSubmit() {
  if (menuEditLoading.value) return
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return
  menuEditLoading.value = true
  const [err] = await to(menuEditApi(formData.value as Api.Setting.Menu))
  menuEditLoading.value = false
  if (err) return
  window.$message?.success('保存成功')
  getMenuTree()
}

function handleRemoveMenu() {
  confirmAction(`确定要删除“${currentMenu.value?.name}”吗？`, async () => {
    const [err] = await to(menuDeleteApi(currentMenu.value!.id))
    if (err) return false
    window.$message.success('删除成功')
    getMenuTree()
    resetTreeSelect()
    return true
  })
}

const showButtonModal = ref(false)
const currentButton = ref<Api.Setting.Menu>()
const buttonList = ref<Api.Setting.Menu[]>([])

const buttonLoading = ref(false)
async function getButtonList() {
  buttonLoading.value = true
  const menuId = currentMenu.value!.id
  const [err, data] = await to(buttonListApi(menuId))
  if (currentMenu.value?.id !== menuId) return
  buttonLoading.value = false
  if (err) {
    buttonList.value = []
    return
  }
  buttonList.value = data
}
function handleButtonAdd() {
  currentButton.value = undefined
  showButtonModal.value = true
}

watch(currentMenu, (val) => {
  if (!val) return
  getButtonList()
})

function handleButtonEdit(data: Api.Setting.Menu) {
  currentButton.value = data
  showButtonModal.value = true
}

function handleButtonDelete(data: Api.Setting.Menu) {
  confirmAction(`确定要删除“${data.name}”吗？`, async () => {
    const [err] = await to(menuDeleteApi(data.id))
    if (err) return false
    window.$message.success('删除成功')
    getButtonList()
    return true
  })
}
</script>

<style scoped>
@media (min-width: 800px) {
  .menu-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 1200px) {
  .menu-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
