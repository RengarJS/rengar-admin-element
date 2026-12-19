<template>
  <ElContainer class="app-layout flex h-screen" direction="horizontal">
    <ElAside
      v-if="isPc"
      :class="{ 'app-layout-inverted': userConfig.invertedAside }"
      :style="{
        width: numberToPx(
          systemConfig.asideCollapse ? systemConfig.asideCollapseWidth : systemConfig.doubleFirstAideWidth,
        ),
        zIndex: 2,
      }"
      class="app-layout-aside"
    >
      <div class="h-full w-full flex flex-col">
        <div
          :style="{
            height: numberToPx(userConfig.headerHeight),
          }"
        >
          <SysLogo :show-title="false" />
        </div>

        <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
          <SysMenu
            :inverted="userConfig.invertedAside"
            v-model:active="menuStore.topActiveName"
            :data="menuStore.menuRoutes"
            @change="handleFirstLevenChange"
          />
        </div>
      </div>
    </ElAside>

    <Transition name="fixed-submenu">
      <ElAside
        v-if="isPc && userConfig.fixedSubMenu && showSecondAside"
        :class="{ 'app-layout-inverted': userConfig.invertedAside }"
        :style="{
          width: numberToPx(systemConfig.asideCollapse ? systemConfig.asideCollapseWidth : userConfig.asideWidth),
          zIndex: 2,
        }"
        class="app-layout-aside"
      >
        <div class="h-full w-full flex flex-col">
          <div
            :style="{
              height: numberToPx(userConfig.headerHeight),
            }"
          >
            <div class="h-full flex items-center justify-between px-4">
              <SysLogo :show-logo="false" :show-title="!systemConfig.asideCollapse" />
              <div class="px-2">
                <ElTooltip placement="bottom">
                  <div class="flex-center p-1">
                    <i
                      class="i-pixel:thumbtack-solid cursor-pointer text-xl text-primary"
                      @click="toggleFixedSubMenu(false)"
                    ></i>
                  </div>

                  <template #content>
                    <span>取消固定</span>
                  </template>
                </ElTooltip>
              </div>
            </div>
          </div>

          <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
            <SysSubMenu
              :data="menuStore.subMenuRoutes"
              v-model:active="menuStore.activeMenu"
              :collapsed="appStore.systemConfig.asideCollapse"
            />
          </div>
        </div>
      </ElAside>
    </Transition>
    <ElContainer class="app-layout" direction="vertical">
      <ElHeader
        :class="{ 'app-layout-inverted': userConfig.invertedHeader }"
        :style="{
          height: numberToPx(userConfig.headerHeight),
        }"
        class="app-layout-header"
      >
        <AppHeader :show-logo="!isPc" :show-aside-control="showAsideControl">
          <AppBreadcrumb v-if="showAppBreadcrumb" />
        </AppHeader>
      </ElHeader>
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

      <Transition name="floating-submenu">
        <ElContainer
          v-if="isPc && showSubMenu && !userConfig.fixedSubMenu && showSecondAside"
          :ref="(el) => (target = el ? (el as ComponentPublicInstance).$el : null)"
          class="app-layout absolute inset-x-0 bottom-0 z-10 shadow-lg"
          :style="{
            left: 0,
            top: 0,
            width: numberToPx(userConfig.asideWidth),
          }"
          direction="vertical"
        >
          <ElHeader
            :class="{ 'app-layout-inverted': userConfig.invertedAside }"
            :style="{
              height: numberToPx(userConfig.headerHeight),
            }"
            class="app-layout-header"
          >
            <div class="h-full flex items-center justify-between px-4">
              <SysLogo :show-logo="false" />
              <div class="px-2">
                <ElTooltip placement="bottom">
                  <div class="flex-center p-1">
                    <i
                      class="i-pixel:thumbtack cursor-pointer text-xl text-primary"
                      @click="toggleFixedSubMenu(true)"
                    ></i>
                  </div>

                  <template #content>
                    <span>固定</span>
                  </template>
                </ElTooltip>
              </div>
            </div>
          </ElHeader>
          <ElAside
            :style="{
              top: numberToPx(userConfig.headerHeight),
              bottom: 0,
            }"
            :class="{ 'app-layout-inverted': userConfig.invertedAside }"
            class="app-layout-aside absolute inset-x-0"
          >
            <SysSubMenu
              :data="menuStore.subMenuRoutes"
              v-model:active="menuStore.activeMenu"
              @change="handleSubmenuChange"
            />
          </ElAside>
        </ElContainer>
      </Transition>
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
import AppBreadcrumb from '@/layouts/components/AppBreadcrumb.vue'
import SysLogo from '@/layouts/components/common/SysLogo.vue'
import SysMenu from './components/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'
import SysSubMenu from './components/SysSubMenu.vue'

import { onClickOutside } from '@vueuse/core'

const menuStore = useMenuStore()

const appStore = useAppStore()
const { userConfig, systemConfig, showConfigDrawer, isMobile, showMenuDrawer, showRouterView, isPc, showSearchModal } =
  storeToRefs(appStore)

const layoutContentStyle = computed(() => {
  const style = {
    top: `calc(${numberToPx(userConfig.value.headerHeight)} + ${userConfig.value.showTabs ? numberToPx(userConfig.value.tabHeight) : '0px'})`,
    bottom: userConfig.value.showFooter ? numberToPx(userConfig.value.footerHeight) : '0px',
    padding: numberToPx(userConfig.value.gap),
  }
  return style
})

const showAppBreadcrumb = computed(() => {
  if (!userConfig.value.showBreadcrumb) return false
  if (isMobile.value) return false
  return true
})

const showAsideControl = computed(() => {
  if (!isPc.value) return false
  return true
})

const showSubMenu = ref(false)
const target = ref<HTMLElement | null>(null)

onClickOutside(target, () => {
  showSubMenu.value = false
})

const showSecondAside = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length > 0) return true
  return false
})

function handleSubmenuChange() {
  showSubMenu.value = false
}

function toggleFixedSubMenu(fixed: boolean) {
  appStore.userConfig.fixedSubMenu = fixed
}

function handleFirstLevenChange(show: boolean) {
  showSubMenu.value = show
}
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .fixed-submenu-enter-active,
  .fixed-submenu-leave-active {
    overflow: hidden;
    transition:
      width 0.25s ease,
      max-width 0.25s ease;
  }

  .fixed-submenu-enter-from,
  .fixed-submenu-leave-to {
    width: 0 !important;
    max-width: 0 !important;
  }

  .floating-submenu-enter-active,
  .floating-submenu-leave-active {
    transition: transform 0.25s ease;
  }

  .floating-submenu-enter-from,
  .floating-submenu-leave-to {
    transform: translateX(-100%);
  }
}
</style>
