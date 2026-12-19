<template>
  <ElCard>
    <ElTable v-loading="loading" :data="tableData" class="mt-4" style="width: 100%">
      <ElTableColumn label="id" prop="id" width="120" />
      <ElTableColumn label="权限名" prop="name" min-width="120" />
      <ElTableColumn label="路由" prop="path" min-width="120" />
      <ElTableColumn label="状态" prop="status" width="120">
        <template #default="{ row }">
          <ElTag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '启用' : '禁用' }}</ElTag>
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
  </ElCard>
</template>

<script setup lang="ts">
import { permissionPageListApi } from '@/api/setting/permission'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '权限列表',
    hideInMenu: true,
    activeMenu: '/setting/permission',
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.Permission[]>([])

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
    permissionPageListApi({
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
</script>

<style scoped></style>
