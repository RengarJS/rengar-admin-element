<template>
  <ElCard>
    <ElButton v-role="'btn0011'" type="primary" @click="handleAdd"> 新增角色 </ElButton>
    <ElTable v-loading="loading" :data="tableData" class="mt-4" style="width: 100%">
      <ElTableColumn label="id" prop="id" width="120" />
      <ElTableColumn label="角色名称" prop="name" min-width="120" />
      <ElTableColumn label="状态" prop="status" width="120">
        <template #default="{ row }">
          <ElTag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '启用' : '禁用' }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="操作" :fixed="appStore.isMobile ? false : 'right'" width="270">
        <template #default="{ row }">
          <ElSpace>
            <ElButton v-role="'btn0012'" type="primary" @click="handleEdit(row as Api.Setting.Role)">编辑</ElButton>
            <ElButton v-role="'btn0014'" type="primary" @click="handleConfigPermmsion(row as Api.Setting.Role)"
              >权限配置</ElButton
            >
            <ElButton v-role="'btn0013'" type="danger" @click="handleDelete(row as Api.Setting.Role)">删除</ElButton>
          </ElSpace>
        </template>
      </ElTableColumn>
    </ElTable>
    <div class="mt-4 flex justify-end overflow-x-auto">
      <ElPagination
        :current-page="pagination.page"
        :page-size="pagination.pageSize"
        :total="pagination.itemCount"
        layout="prev, pager, next"
        @current-change="pagination.onChange"
      />
    </div>
    <AddOrEditModal v-model:show="showModal" :record @success="getPageList" />
  </ElCard>
</template>

<script setup lang="ts">
import { confirmAction } from '@/utils/ui'
import { useAppStore } from '@/stores'
import { rolePageListApi, roleDeleteApi } from '@/api/setting/role'
import { to } from 'await-to-js'
import AddOrEditModal from './components/AddOrEditModal.vue'
import { useRouterHook } from '@/hooks/router'

const appStore = useAppStore()

definePage({
  meta: {
    title: '角色列表',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0006',
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.Role[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  itemCount: 0,
  onChange: (page: number) => {
    pagination.page = page
    getPageList()
  },
})

async function getPageList() {
  loading.value = true
  const [err, data] = await to(
    rolePageListApi({
      current: pagination.page,
      size: pagination.pageSize,
    }),
  )
  loading.value = false
  if (err) {
    tableData.value = []
    return
  }
  tableData.value = data.records
  pagination.itemCount = data.total
}

getPageList()

const showModal = ref(false)
const record = ref<Api.Setting.Role>()

function handleAdd() {
  record.value = undefined
  showModal.value = true
}

function handleEdit(row: Api.Setting.Role) {
  record.value = row
  showModal.value = true
}

function handleDelete(data: Api.Setting.Role) {
  confirmAction(`确定要删除“${data.name}”吗？`, async () => {
    const [err] = await to(roleDeleteApi(data.id))
    if (err) return false
    window.$message.success('删除成功')
    getPageList()
    return true
  })
}

const { routerPushByName } = useRouterHook()
function handleConfigPermmsion(row: Api.Setting.Role) {
  routerPushByName('/setting/role/config/[id]', {
    params: {
      id: row.id,
    },
  })
}
</script>

<style scoped></style>
