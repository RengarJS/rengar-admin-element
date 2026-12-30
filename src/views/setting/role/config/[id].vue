<template>
  <div class="max-w-[900px]">
    <ElCard>
      <template #header>
        <span>角色配置</span>
      </template>

      <ElTabs v-model="activeTab">
        <ElTabPane name="menu" label="菜单配置">
          <div v-loading="menuLoading">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <ElInput v-model="menuPattern" placeholder="搜索菜单或按钮" clearable class="max-w-[320px]" />
              <ElButton v-role="'btn0014'" type="primary" :loading="saveMenuLoading" @click="handleSaveMenu">
                保存菜单配置
              </ElButton>
            </div>

            <ElTree
              ref="menuTreeRef"
              :data="menuTree"
              node-key="id"
              :props="{ label: 'name', children: 'children' }"
              show-checkbox
              :expand-on-click-node="false"
            >
              <template #default="{ data }">
                <span :class="{ 'text-primary font-semibold': matchesTreeName(data.name, menuPattern) }">
                  {{ data.name }}
                </span>
              </template>
            </ElTree>
          </div>
        </ElTabPane>

        <ElTabPane name="api" label="接口配置">
          <div v-loading="apiLoading">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <ElInput
                v-model="apiPattern"
                placeholder="搜索分组、接口名称、路径或方法"
                clearable
                class="max-w-[320px]"
              />
              <ElSpace>
                <ElButton size="small" @click="handleSelectAllApis">全选</ElButton>
                <ElButton size="small" @click="handleClearAllApis">清空</ElButton>
                <ElButton v-role="'btn0014'" type="primary" :loading="saveApiLoading" @click="handleSaveApi">
                  保存接口配置
                </ElButton>
              </ElSpace>
            </div>

            <ElTree
              ref="apiTreeRef"
              class="api-tree"
              :data="apiTree"
              node-key="key"
              :props="{ label: 'label', children: 'children' }"
              default-expand-all
              show-checkbox
              :expand-on-click-node="false"
              :filter-node-method="filterApiNode"
            >
              <template #default="{ data }">
                <span v-if="data.isGroup" class="font-medium">{{ data.label }}</span>
                <div v-else class="flex flex-wrap items-center gap-2 py-0.5">
                  <ElTag size="small" :type="getMethodTagType(data.method)">
                    {{ data.method }}
                  </ElTag>
                  <span>{{ data.name }}</span>
                  <ElText type="info" size="small" class="font-mono">
                    {{ data.path }}
                  </ElText>
                </div>
              </template>
            </ElTree>
          </div>
        </ElTabPane>
      </ElTabs>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { apiEnabledListApi } from '@/api/setting/api'
import { menuButtonEnabledTreeApi } from '@/api/setting/menu'
import { roleApiConfigApi, roleApiConfigDetailApi, roleConfigApi, roleConfigDetailApi } from '@/api/setting/role'
import { expandTreeMatches, matchesTreeName } from '@/utils/tree'
import { to } from 'await-to-js'
import type { TagProps, TreeInstance } from 'element-plus'

definePage({
  meta: {
    title: '角色配置',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0007',
  },
})

interface ApiTreeNode {
  key: string
  label: string
  isGroup: boolean
  groupName: string
  method?: string
  path?: string
  name?: string
  children?: ApiTreeNode[]
}

const METHOD_TAG_TYPE: Record<string, TagProps['type']> = {
  GET: 'primary',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'danger',
}

const GROUP_KEY_PREFIX = 'group:'

function normalizeMethod(method?: string): string {
  return (method || 'POST').toUpperCase()
}

function getMethodTagType(method?: string): TagProps['type'] {
  return METHOD_TAG_TYPE[normalizeMethod(method)] ?? 'info'
}

function buildApiKey(method: string, path: string): string {
  return `${method.toUpperCase()}:${path}`
}

function parseApiKey(key: string): Api.Setting.RoleApiItem | null {
  if (key.startsWith(GROUP_KEY_PREFIX)) return null
  const sepIndex = key.indexOf(':')
  if (sepIndex <= 0) return null
  return {
    method: key.slice(0, sepIndex),
    path: key.slice(sepIndex + 1),
  }
}

const route = useRoute<'/setting/role/config/[id]'>()
const id = Number(route.params.id)
const activeTab = ref<'menu' | 'api'>('menu')

// ====== 菜单配置（仅控制前端菜单与按钮显隐）======
const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const saveMenuLoading = ref(false)
const menuPattern = ref('')
const menuTreeRef = ref<TreeInstance | null>(null)

function extractLeafIds(nodes: Api.Setting.MenuTree[], rawIdSet: Set<number>): number[] {
  const leafIds: number[] = []

  function traverse(node: Api.Setting.MenuTree) {
    const isLeaf = !node.children || node.children.length === 0
    if (isLeaf) {
      if (rawIdSet.has(node.id)) {
        leafIds.push(node.id)
      }
    } else {
      node.children!.forEach(traverse)
    }
  }

  nodes.forEach(traverse)
  return leafIds
}

async function getMenuTree() {
  menuLoading.value = true
  const [err, tree] = await to(menuButtonEnabledTreeApi())
  const [detailErr, menuIds] = await to(roleConfigDetailApi(id))
  menuLoading.value = false

  if (err || detailErr) return

  menuTree.value = tree
  const leafIds = extractLeafIds(tree, new Set(menuIds))
  await nextTick()
  menuTreeRef.value?.setCheckedKeys(leafIds)
}

watch(menuPattern, (value) => expandTreeMatches(menuTreeRef.value, menuTree.value, value))

async function handleSaveMenu() {
  saveMenuLoading.value = true
  const checkedIds = (menuTreeRef.value?.getCheckedKeys() ?? []).map(Number)
  const halfIds = (menuTreeRef.value?.getHalfCheckedKeys() ?? []).map(Number)
  const [err] = await to(
    roleConfigApi({
      id,
      menuIds: [...new Set([...checkedIds, ...halfIds])],
    }),
  )

  saveMenuLoading.value = false
  if (err) return
  window.$message.success('菜单配置保存成功')
}

// ====== 接口配置（按 method + path 绑定后端接口）======
const apiLoading = ref(false)
const saveApiLoading = ref(false)
const apiPattern = ref('')
const apiTree = ref<ApiTreeNode[]>([])
const allApiLeafKeys = ref<string[]>([])
const apiTreeRef = ref<TreeInstance | null>(null)

function buildApiTree(apis: Api.Setting.ApiItem[]): ApiTreeNode[] {
  const groupMap = new Map<string, Api.Setting.ApiItem[]>()
  for (const item of apis) {
    const groupName = item.group || '默认分组'
    const list = groupMap.get(groupName) ?? []
    list.push(item)
    groupMap.set(groupName, list)
  }

  const nodes: ApiTreeNode[] = []
  for (const [groupName, items] of groupMap.entries()) {
    const children: ApiTreeNode[] = items.map((item) => {
      const method = normalizeMethod(item.method)
      return {
        key: buildApiKey(method, item.path),
        label: `${item.name} ${method} ${item.path}`,
        isGroup: false,
        groupName,
        method,
        path: item.path,
        name: item.name,
      }
    })

    nodes.push({
      key: `${GROUP_KEY_PREFIX}${groupName}`,
      label: `${groupName}（${children.length}）`,
      isGroup: true,
      groupName,
      children,
    })
  }
  return nodes
}

function filterApiNode(value: string, data: Record<string, any>): boolean {
  const keyword = value.trim().toLowerCase()
  if (!keyword) return true
  const node = data as ApiTreeNode
  if (node.isGroup) {
    return (node.groupName ?? '').toLowerCase().includes(keyword)
  }
  return (
    (node.name ?? '').toLowerCase().includes(keyword) ||
    (node.path ?? '').toLowerCase().includes(keyword) ||
    (node.method ?? '').toLowerCase().includes(keyword) ||
    (node.groupName ?? '').toLowerCase().includes(keyword)
  )
}

watch(apiPattern, (value) => {
  apiTreeRef.value?.filter(value)
})

async function getRoleApis() {
  apiLoading.value = true
  const [apiErr, apis] = await to(apiEnabledListApi())
  const [detailErr, assigned] = await to(roleApiConfigDetailApi(id))
  apiLoading.value = false

  if (apiErr || detailErr) return

  const enabledList = apis ?? []
  apiTree.value = buildApiTree(enabledList)

  const validKeySet = new Set(enabledList.map((item) => buildApiKey(normalizeMethod(item.method), item.path)))
  allApiLeafKeys.value = Array.from(validKeySet)

  // 只勾选仍存在于启用列表里的叶子节点，让 ElTree 自动计算分组的半选/全选态
  const initialCheckedKeys = (assigned ?? [])
    .map((item) => buildApiKey(item.method, item.path))
    .filter((key) => validKeySet.has(key))

  await nextTick()
  apiTreeRef.value?.setCheckedKeys(initialCheckedKeys)
  if (apiPattern.value) {
    apiTreeRef.value?.filter(apiPattern.value)
  }
}

function handleSelectAllApis() {
  apiTreeRef.value?.setCheckedKeys(allApiLeafKeys.value)
}

function handleClearAllApis() {
  apiTreeRef.value?.setCheckedKeys([])
}

async function handleSaveApi() {
  saveApiLoading.value = true
  const checkedKeys = (apiTreeRef.value?.getCheckedKeys(true) ?? []).map(String)
  const apis: Api.Setting.RoleApiItem[] = []
  for (const key of checkedKeys) {
    const parsed = parseApiKey(key)
    if (parsed) {
      apis.push(parsed)
    }
  }

  const [err] = await to(
    roleApiConfigApi({
      id,
      apis,
    }),
  )

  saveApiLoading.value = false
  if (err) return
  window.$message.success('接口配置保存成功')
}

getMenuTree()
getRoleApis()
</script>

<style scoped>
.api-tree :deep(.el-tree-node__content) {
  height: auto;
  min-height: 30px;
  padding-top: 2px;
  padding-bottom: 2px;
}
</style>
