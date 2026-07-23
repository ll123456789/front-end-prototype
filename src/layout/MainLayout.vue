<template>
  <div class="h-screen flex overflow-hidden">
    <!-- 左侧导航：深蓝色窄栏 -->
    <aside class="w-16 bg-[#0d1b2e] flex flex-col shrink-0 select-none">
      <!-- Logo -->
      <div class="h-14 flex items-center justify-center border-b border-white/5 shrink-0">
        <div class="w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center font-bold text-sm text-white">
          M
        </div>
      </div>

      <!-- 一级菜单（图标 + 文字） -->
      <el-scrollbar class="flex-1">
        <nav class="py-2">
          <div
            v-for="menu in menus"
            :key="menu.title"
            class="flex flex-col items-center py-3 mx-1 rounded-md cursor-pointer transition-colors relative group"
            :class="isMenuActive(menu) ? 'bg-blue-600/90 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'"
            @click="onMenuClick(menu)"
          >
            <el-icon :size="18" class="mb-1"><component :is="iconOf(menu.icon)" /></el-icon>
            <span class="text-[11px] leading-tight">{{ menu.title }}</span>
            <!-- 有子菜单时显示小箭头 -->
            <div v-if="menu.children?.length" class="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-60 transition-opacity">
              <el-icon :size="10"><ArrowRight /></el-icon>
            </div>
          </div>
        </nav>
      </el-scrollbar>
    </aside>

    <!-- 子菜单抽屉（浮层） -->
    <transition name="slide">
      <div
        v-if="subMenuPanel.visible && subMenuPanel.items?.length"
        class="absolute left-16 top-14 bottom-0 w-48 bg-[#0d1b2e] border-l border-white/5 z-40 flex flex-col"
        @mouseleave="closeSubMenu"
      >
        <div class="px-4 py-3 text-slate-400 text-xs font-medium border-b border-white/5">
          {{ subMenuPanel.parentTitle }}
        </div>
        <el-scrollbar class="flex-1">
          <div class="py-1">
            <div
              v-for="child in subMenuPanel.items"
              :key="child.path"
              class="px-4 py-2.5 text-sm cursor-pointer transition-colors"
              :class="route.path === child.path ? 'text-white bg-blue-600/80' : 'text-slate-400 hover:text-white hover:bg-white/5'"
              @click="navigateTo(child.path!)"
            >
              {{ child.title }}
            </div>
          </div>
        </el-scrollbar>
      </div>
    </transition>

    <!-- 右侧主体 -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- 顶部深蓝色栏（含页签） -->
      <header class="bg-[#0d1b2e] shrink-0">
        <div class="h-14 flex items-center px-4 gap-3">
          <!-- 折叠按钮（仅移动端预留） -->
          <el-icon
            :size="18"
            class="cursor-pointer text-slate-400 hover:text-white transition-colors"
            @click="subMenuPanel.visible = !subMenuPanel.visible"
          >
            <Fold />
          </el-icon>

          <!-- 页签栏 -->
          <div class="flex-1 flex items-center gap-1 overflow-x-auto page-tabs-dark">
            <div
              v-for="tab in tabs"
              :key="tab.path"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-t-md text-[13px] cursor-pointer whitespace-nowrap transition-colors shrink-0"
              :class="route.path === tab.path ? 'bg-white text-gray-800' : 'text-slate-400 hover:text-white'"
              @click="navigateTo(tab.path)"
            >
              <span>{{ tab.title }}</span>
              <el-icon
                v-if="tab.closable"
                :size="12"
                class="hover:bg-gray-200 rounded-full p-0.5"
                :class="route.path === tab.path ? 'text-gray-400 hover:text-gray-600' : 'text-slate-500 hover:text-white'"
                @click.stop="handleTabRemove(tab.path)"
              >
                <Close />
              </el-icon>
            </div>
          </div>

          <!-- 右侧操作 -->
          <div class="flex items-center gap-1 shrink-0">
            <button class="header-ai-btn-dark" @click="showAiAssistant">
              <span class="header-ai-icon-dark">AI</span>
              <span>AI助手</span>
            </button>
            <el-tooltip content="全屏" placement="bottom">
              <button class="header-icon-btn-dark" @click="toggleFullscreen">
                <el-icon :size="17"><FullScreen /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="下载中心" placement="bottom">
              <button class="header-icon-btn-dark" @click="showDownloadCenter">
                <el-badge :value="2" :offset="[4, 2]">
                  <el-icon :size="17"><Download /></el-icon>
                </el-badge>
              </button>
            </el-tooltip>

            <el-dropdown trigger="click" @command="handleUserCommand">
              <div class="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-white/10 cursor-pointer ml-1">
                <el-avatar :size="28" class="!bg-blue-600 !text-xs">
                  {{ user.realName.slice(0, 1) }}
                </el-avatar>
                <span class="text-sm text-slate-300">{{ user.realName }}</span>
                <el-icon :size="12" class="text-slate-500"><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item disabled>{{ user.username }}</el-dropdown-item>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </header>

      <!-- 内容区域 -->
      <main class="flex-1 overflow-y-auto p-4 bg-gray-100">
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="route.path" />
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowDown,
  ArrowRight,
  Box,
  Calendar,
  Close,
  Download,
  Fold,
  FullScreen,
  Goods,
  Money,
  Odometer,
  Sell,
  Setting,
  ShoppingCart,
  Van,
} from '@element-plus/icons-vue'
import { menus } from './menus'
import { ensureTab, removeTab, tabs } from './tabs'
import { getCurrentUser, logout } from '@/utils/auth'
import type { MenuItem } from './menus'

const route = useRoute()
const router = useRouter()

const user = getCurrentUser()

// 子菜单面板
const subMenuPanel = ref<{
  visible: boolean
  parentTitle: string
  items: MenuItem[] | undefined
}>({
  visible: false,
  parentTitle: '',
  items: undefined,
})

// 注册页签
ensureTab('/dashboard', '数据看板')
watch(
  () => route.path,
  () => {
    ensureTab(route.path, (route.meta.title as string) ?? route.path)
  },
  { immediate: true },
)

const iconMap: Record<string, unknown> = {
  Odometer,
  Goods,
  Sell,
  ShoppingCart,
  Box,
  Van,
  Money,
  Setting,
  Calendar,
}

function iconOf(name?: string) {
  return (name && iconMap[name]) || Setting
}

function isMenuActive(menu: MenuItem): boolean {
  if (menu.path) return route.path === menu.path
  return menu.children?.some((c) => c.path === route.path) ?? false
}

function onMenuClick(menu: MenuItem) {
  if (menu.path) {
    navigateTo(menu.path)
    subMenuPanel.value.visible = false
  } else if (menu.children?.length) {
    // 展开子菜单
    subMenuPanel.value = {
      visible: true,
      parentTitle: menu.title,
      items: menu.children,
    }
  }
}

function navigateTo(path: string) {
  if (path !== route.path) router.push(path)
  subMenuPanel.value.visible = false
}

function closeSubMenu() {
  // 延迟关闭，避免误触
  setTimeout(() => {
    subMenuPanel.value.visible = false
  }, 150)
}

function handleTabRemove(path: string) {
  const next = removeTab(path)
  if (path === route.path) router.push(next ?? '/dashboard')
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    document.documentElement.requestFullscreen()
  }
}

function showDownloadCenter() {
  ElMessage.info('下载中心：暂无进行中的导出任务（原型预留入口）')
}

function showAiAssistant() {
  ElMessage.info('AI助手：功能开发中（原型预留入口）')
}

function handleUserCommand(command: string) {
  if (command === 'logout') {
    logout()
    router.push('/login')
  }
}
</script>

<style scoped>
/* 顶部深蓝色栏按钮 */
.header-ai-btn-dark {
  @apply flex items-center gap-1.5 px-2 py-1.5 rounded-md text-sm text-slate-400 hover:bg-white/10 hover:text-white transition-colors mr-1;
}
.header-ai-icon-dark {
  @apply w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-semibold flex items-center justify-center leading-none;
}
.header-icon-btn-dark {
  @apply w-9 h-9 flex items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white transition-colors;
}

/* 子菜单滑入动画 */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(-8px);
  opacity: 0;
}
</style>
