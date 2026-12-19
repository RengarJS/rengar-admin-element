<template>
  <div class="max-w-[600px]">
    <div v-loading="menuLoading">
      <ElCard>
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <span>菜单管理</span>
            <ElButton v-role="'btn0014'" type="primary" :loading="saveLoading" @click="handleSave"> 保存 </ElButton>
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
          show-checkbox
          :expand-on-click-node="false"
          @check="handleCheck"
        >
          <template #default="{ data }">
            <span :class="{ 'text-primary font-semibold': matchesTreeName(data.name, pattern) }">{{ data.name }}</span>
          </template>
        </ElTree>
      </ElCard>
    </div>
  </div>
</template>

<script setup lang="tsx">
import { menuButtonEnabledTreeApi } from '@/api/setting/menu'
import { roleConfigApi, roleConfigDetailApi } from '@/api/setting/role'
import { to } from 'await-to-js'
import { ref } from 'vue'
import type { TreeInstance } from 'element-plus'
import { expandTreeMatches, matchesTreeName } from '@/utils/tree'

definePage({
  meta: {
    title: '角色配置',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0007',
  },
})

// ====== Props & Refs ======
const route = useRoute<'/setting/role/config/[id]'>()
const id = Number(route.params.id)
const checkedKeys = ref<number[]>([])
const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const saveLoading = ref(false)
const pattern = ref('')
const treeRef = ref<TreeInstance | null>(null)

// ====== 工具函数：从原始 ID 列表中提取「叶子节点 ID」======
function extractLeafIds(nodes: Api.Setting.MenuTree[], rawIdSet: Set<number>): number[] {
  const leafIds: number[] = []

  function traverse(node: Api.Setting.MenuTree) {
    // 判断是否为叶子节点：没有 children 或 children 为空
    const isLeaf = !node.children || node.children.length === 0

    if (isLeaf) {
      if (rawIdSet.has(node.id)) {
        leafIds.push(node.id)
      }
    } else {
      // 非叶子节点：即使它在 rawIdSet 中，也不作为“权限节点”保留（仅用于 UI 分组）
      node.children!.forEach(traverse)
    }
  }

  nodes.forEach(traverse)
  return leafIds
}

// ====== 加载菜单树 + 角色已分配菜单 ======
async function getMenuTree() {
  menuLoading.value = true
  const [err, tree] = await to(menuButtonEnabledTreeApi())
  const [detailErr, menuIds] = await to(roleConfigDetailApi(id))
  menuLoading.value = false

  if (err || detailErr) return

  menuTree.value = tree

  // ✅ 关键：只保留叶子节点用于初始化 checkedKeys
  // 由树组件计算父节点的半选和全选状态。
  checkedKeys.value = extractLeafIds(tree, new Set(menuIds))
  await nextTick()
  treeRef.value?.setCheckedKeys(checkedKeys.value)
}

getMenuTree()

watch(pattern, (value) => expandTreeMatches(treeRef.value, menuTree.value, value))

function handleCheck(_node: Api.Setting.MenuTree, state: { checkedKeys: (string | number)[] }) {
  checkedKeys.value = state.checkedKeys.map(Number)
}

// ====== 保存逻辑：直接提交当前 checkedKeys（含父子）======
async function handleSave() {
  saveLoading.value = true
  const halfIds = treeRef.value!.getHalfCheckedKeys().map(Number)
  const [err] = await to(
    roleConfigApi({
      id,
      menuIds: [...new Set([...unref(checkedKeys), ...halfIds])],
    }),
  )

  saveLoading.value = false
  if (err) return
  window.$message.success('保存成功')
}
</script>

<style scoped></style>
