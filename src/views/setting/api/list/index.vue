<template>
  <ElCard>
    <ElForm inline size="small" class="search-form flex flex-wrap items-center gap-y-2" @submit.prevent>
      <ElFormItem label="模块分组">
        <ElInput v-model="searchForm.group" placeholder="请输入分组" clearable @keyup.enter="handleSearch" />
      </ElFormItem>
      <ElFormItem label="接口名称">
        <ElInput v-model="searchForm.name" placeholder="请输入接口名称" clearable @keyup.enter="handleSearch" />
      </ElFormItem>
      <ElFormItem label="请求方法">
        <ElSelect
          v-model="searchForm.method"
          :options="methodOptions"
          placeholder="全部"
          clearable
          :value-on-clear="null"
          class="w-[120px]"
        />
      </ElFormItem>
      <ElFormItem label="路由">
        <ElInput v-model="searchForm.path" placeholder="请输入路由" clearable @keyup.enter="handleSearch" />
      </ElFormItem>
      <ElFormItem label="状态">
        <ElSelect
          v-model="searchForm.status"
          :options="statusOptions"
          placeholder="全部"
          clearable
          :value-on-clear="null"
          class="w-[110px]"
        />
      </ElFormItem>
      <ElFormItem>
        <ElSpace>
          <ElButton type="primary" @click="handleSearch">查询</ElButton>
          <ElButton @click="handleReset">重置</ElButton>
        </ElSpace>
      </ElFormItem>
    </ElForm>

    <ElTable v-loading="loading" :data="tableData" class="mt-4" style="width: 100%">
      <ElTableColumn label="id" prop="id" width="80" />
      <ElTableColumn label="模块分组" prop="group" width="120">
        <template #default="{ row }">
          <ElTag type="info">{{ row.group }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="接口名称" prop="name" min-width="140" />
      <ElTableColumn label="请求方法" prop="method" width="110">
        <template #default="{ row }">
          <ElTag size="small" :type="getMethodTagType(row.method)">
            {{ normalizeMethod(row.method) }}
          </ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="路由" prop="path" min-width="180" />
      <ElTableColumn label="状态" prop="status" width="100">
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
import { apiPageListApi } from '@/api/setting/api'
import { to } from 'await-to-js'
import type { TagProps } from 'element-plus'

definePage({
  meta: {
    title: '接口列表',
    hideInMenu: true,
    activeMenu: '/setting/api',
  },
})

const METHOD_TAG_TYPE: Record<string, TagProps['type']> = {
  GET: 'primary',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'danger',
}

function normalizeMethod(method?: string): string {
  return (method || 'POST').toUpperCase()
}

function getMethodTagType(method?: string): TagProps['type'] {
  return METHOD_TAG_TYPE[normalizeMethod(method)] ?? 'info'
}

const methodOptions = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'PATCH', value: 'PATCH' },
  { label: 'DELETE', value: 'DELETE' },
]

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const searchForm = reactive<{
  group: string
  name: string
  method: string | null
  path: string
  status: Api.Common.EnableStatus | null
}>({
  group: '',
  name: '',
  method: null,
  path: '',
  status: null,
})

const loading = ref(false)
const tableData = ref<Api.Setting.ApiItem[]>([])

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
  const params: Api.Common.PageDTO = {
    current: pagination.page,
    size: pagination.pageSize,
  }
  if (searchForm.group.trim()) params.group = searchForm.group.trim()
  if (searchForm.name.trim()) params.name = searchForm.name.trim()
  if (searchForm.method) params.method = searchForm.method
  if (searchForm.path.trim()) params.path = searchForm.path.trim()
  if (searchForm.status !== null) params.status = searchForm.status

  const [err, data] = await to(apiPageListApi(params))
  loading.value = false
  if (err) {
    tableData.value = []
    return
  }
  tableData.value = data.records
  pagination.itemCount = data.total
}

function handleSearch() {
  pagination.page = 1
  getPageList()
}

function handleReset() {
  searchForm.group = ''
  searchForm.name = ''
  searchForm.method = null
  searchForm.path = ''
  searchForm.status = null
  pagination.page = 1
  getPageList()
}

getPageList()
</script>

<style scoped>
.search-form :deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
