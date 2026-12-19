<template>
  <ElCard>
    <ElButton v-role="'btn0016'" type="primary" @click="handleAdd"> 新增用户</ElButton>
    <ElTable v-loading="loading" :data="tableData" class="mt-4" style="width: 100%">
      <ElTableColumn label="id" prop="id" width="120" />
      <ElTableColumn label="账户名" prop="username" min-width="120" />
      <ElTableColumn label="状态" prop="status" width="120">
        <template #default="{ row }">
          <ElTag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '启用' : '禁用' }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="操作" :fixed="appStore.isMobile ? false : 'right'" width="270">
        <template #default="{ row }">
          <ElSpace>
            <ElButton v-role="'btn0017'" type="primary" @click="handleEdit(row as Api.Setting.User)">编辑</ElButton>
            <ElButton v-role="'btn0019'" type="primary" @click="handlePassword(row as Api.Setting.User)"
              >修改密码</ElButton
            >
            <ElButton v-role="'btn0018'" type="danger" @click="handleDelete(row as Api.Setting.User)">删除</ElButton>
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
    <PasswordModal v-model:show="showPasswordModal" :record />
  </ElCard>
</template>

<script setup lang="ts">
import { confirmAction } from '@/utils/ui'
import { useAppStore } from '@/stores'
import { userPageListApi, userDeleteApi } from '@/api/setting/user'
import { to } from 'await-to-js'
import AddOrEditModal from './components/AddOrEditModal.vue'
import PasswordModal from './components/PasswordModal.vue'

const appStore = useAppStore()

definePage({
  meta: {
    title: '用户管理',
    roles: 'menu0004',
    order: 3,
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.User[]>([])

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
    userPageListApi({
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
const record = ref<Api.Setting.User>()

function handleAdd() {
  record.value = undefined
  showModal.value = true
}

function handleEdit(row: Api.Setting.User) {
  record.value = row
  showModal.value = true
}

function handleDelete(data: Api.Setting.User) {
  confirmAction(`确定要删除“${data.username}”吗？`, async () => {
    const [err] = await to(userDeleteApi(data.id))
    if (err) return false
    window.$message.success('删除成功')
    getPageList()
    return true
  })
}

const showPasswordModal = ref(false)
function handlePassword(data: Api.Setting.User) {
  record.value = data
  showPasswordModal.value = true
}
</script>

<style scoped></style>
