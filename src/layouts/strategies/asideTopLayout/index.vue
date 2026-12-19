<template>
  <ElContainer class="app-layout h-screen" direction="vertical">
    <ElHeader
      :class="{ 'app-layout-inverted': userConfig.invertedHeader }"
      :style="{
        height: numberToPx(userConfig.headerHeight),
      }"
      class="app-layout-header"
    >
      <AppHeader :show-logo="true" :show-aside-control="showAsideControl">
        <SysMenu
          v-if="isPc"
          :inverted="userConfig.invertedHeader"
          mode="horizontal"
          :data="menuStore.menuRoutes"
          children-field="list"
          v-model:active="menuStore.topActiveName"
        />
      </AppHeader>
    </ElHeader>

    <ElContainer
      :style="{
        top: numberToPx(userConfig.headerHeight),
        bottom: 0,
      }"
      class="app-layout absolute inset-x-0 flex"
      direction="horizontal"
    >
      <ElAside
        v-if="showAppAside"
        :class="{ 'app-layout-inverted': userConfig.invertedAside }"
        :style="{
          width: numberToPx(systemConfig.asideCollapse ? systemConfig.asideCollapseWidth : userConfig.asideWidth),
        }"
        class="app-layout-aside"
      >
        <SysMenu
          :inverted="userConfig.invertedAside"
          v-model:active="menuStore.activeMenu"
          :data="menuStore.subMenuRoutes"
          :collapsed="systemConfig.asideCollapse"
        />
      </ElAside>

      <ElContainer class="app-layout" direction="vertical">
        <ElHeader
          v-if="userConfig.showTabs"
          :style="{
            height: numberToPx(userConfig.tabHeight),
          }"
          class="app-layout-header"
        >
          <AppTabs />
        </ElHeader>

        <ElMain
          class="app-layout-content"
          :style="layoutContentStyle"
          :ref="(el) => el && appStore.setLayoutContentRef((el as ComponentPublicInstance).$el as HTMLElement)"
        >
          <AppRouterView v-if="showRouterView" />
        </ElMain>

        <ElFooter
          v-if="userConfig.showFooter"
          :style="{
            height: numberToPx(userConfig.footerHeight),
          }"
          class="app-layout-footer"
        >
          <AppFooter />
        </ElFooter>
      </ElContainer>
    </ElContainer>

    <AppConfigDrawer v-model:show="showConfigDrawer" />
    <AppMobieDrawer v-model:show="showMenuDrawer" />
    <AppSearchModal v-model:show="showSearchModal" />
  </ElContainer>
</template>

<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { useAppStore, useMenuStore } from '@/stores'
import { numberToPx } from '@/utils/tools'
import AppFooter from '@/layouts/components/AppFooter.vue'
import AppTabs from '@/layouts/components/AppTabs.vue'
import AppHeader from '@/layouts/components/AppHeader.vue'
import AppRouterView from '@/layouts/components/AppRouterView.vue'
import AppConfigDrawer from '@/layouts/components/AppConfigDrawer.vue'
import AppMobieDrawer from '@/layouts/components/AppMobieDrawer.vue'
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'

const appStore = useAppStore()
const { userConfig, systemConfig, showConfigDrawer, showMenuDrawer, showRouterView, isPc, showSearchModal } =
  storeToRefs(appStore)

const layoutContentStyle = computed(() => {
  const style = {
    top: userConfig.value.showTabs ? numberToPx(userConfig.value.tabHeight) : '0px',
    bottom: userConfig.value.showFooter ? numberToPx(userConfig.value.footerHeight) : '0px',
    padding: numberToPx(userConfig.value.gap),
  }
  return style
})

const menuStore = useMenuStore()

const showAppAside = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length > 0) return true
  return false
})

const showAsideControl = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length === 0) return false
  return true
})
</script>

<style scoped></style>
