<template>
  <div class="relative overflow-hidden bg-primary-100 h-screen dark:bg-primary-900">
    <ElCard class="absolute-center z-1 max-w-400px w-[90%] border-0 rounded-xl" shadow="hover">
      <div class="flex-center text-2xl text-primary">
        <ThemeControl />
      </div>

      <div class="mt-4 flex-center gap-4 text-primary">
        <SvgIcon local-icon="i-local-logo" class="text-6xl text-primary"></SvgIcon>
        <div class="text-3xl">{{ title }}</div>
      </div>

      <ElForm
        @submit.prevent="handleSubmit"
        :model="formData"
        ref="formRef"
        :rules
        label-position="left"
        label-width="auto"
        size="large"
        class="mt-6"
      >
        <ElFormItem prop="username">
          <ElInput v-model="formData.username" placeholder="请输入用户名" clearable />
        </ElFormItem>
        <ElFormItem prop="password">
          <ElInput v-model="formData.password" placeholder="请输入密码" clearable show-password type="password" />
        </ElFormItem>
        <ElFormItem>
          <ElButton type="primary" :loading native-type="submit" round class="w-full">登录</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <SliderCaptchaModal v-model="captchaVisible" @success="handleCaptchaSuccess" />

    <TopWave />
    <BottomWave />
    <FooterInfo />
  </div>
</template>

<script setup lang="ts">
import { to } from 'await-to-js'
import { useAuthStore } from '@/stores'
import { useLoading } from '@/hooks/loading'
import type { FormInstance, FormRules } from 'element-plus'
import BottomWave from './components/BottomWave.vue'
import TopWave from './components/TopWave.vue'
import SliderCaptchaModal from './components/SliderCaptchaModal.vue'
import ThemeControl from '@/layouts/components/common/ThemeControl.vue'
import FooterInfo from './components/FooterInfo.vue'

definePage({
  meta: {
    title: '登录',
    layout: false,
    hideInMenu: true,
  },
})

const title = import.meta.env.VITE_APP_TITLE

const isDev = import.meta.env.DEV

const formData = reactive({
  username: isDev ? 'admin' : 'user001',
  password: isDev ? 'admin@2027' : 'rengar-admin',
})
const formRef = useTemplateRef<FormInstance>('formRef')
const rules: FormRules = {
  username: {
    required: true,
    trigger: ['change', 'blur'],
    message: '请输入用户名',
  },
  password: {
    required: true,
    trigger: ['change', 'blur'],
    message: '请输入密码',
  },
}

const captchaVisible = ref(false)
const authStore = useAuthStore()
const { loading, startLoading, endLoading } = useLoading()

const route = useRoute()
const router = useRouter()
const redirect = route.query.redirect ? decodeURIComponent(route.query.redirect as string) : undefined

async function handleSubmit() {
  if (loading.value) return
  const [err] = await to(formRef.value!.validate())
  if (err) return
  captchaVisible.value = true
}

async function handleCaptchaSuccess(captchaToken: string) {
  if (loading.value) return
  startLoading()
  const [loginErr] = await to(
    authStore.authLoginAction({
      username: formData.username,
      password: formData.password,
      captchaToken,
    }),
  )
  endLoading()
  if (loginErr) return
  window.$message.success('登录成功')
  router.replace(redirect || '/')
}
</script>

<style scoped></style>
