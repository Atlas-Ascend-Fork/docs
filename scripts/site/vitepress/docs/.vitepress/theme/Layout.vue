<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData, onContentUpdated, withBase, useRouter } from 'vitepress'
import { onMounted, computed, watch, nextTick } from 'vue'
import HomeDocCatalog from './HomeDocCatalog.vue'
import { initBreadcrumb } from './breadcrumb.mjs'
import { initNavBar, updateNavBar } from './nav-bar.mjs'
import { renderMermaidDiagrams } from './mermaid.mjs'
import { setupImageZoom } from './image-zoom.mjs'
import { setupSidebarResize, refreshSidebarResize } from './sidebar-resize.mjs'
import { ensureSidebarForRoute, routeFromHref, sidebarsData, prefixesForRoute, routeOf } from './client-sidebars.js'
import { scrollSidebarToActive } from './sidebar-nav.js'

const { Layout } = DefaultTheme
const { page, theme } = useData()
const router = useRouter()

const isHome = computed(() => page.value.relativePath === 'index.md')

/**
 * 同步搜索作用域到全局：首页/未匹配手册时为空数组（全局搜索）；
 * 进入单本手册后为该手册注册的全部路由前缀（搜索限定在本手册内）。
 * 存原始前缀（不 withBase）：theme/pagefind/Search.vue 的 buildSearchFilters 会将其
 * 转成 pagefind filters 的 manual token，token 基于构建期注入的原始前缀生成，需保持一致。
 */
function updateSearchScope() {
  if (typeof window === 'undefined') return
  const route = routeOf(page.value.relativePath)
  window.__ascSearchScope = prefixesForRoute(route)
}

let lastSidebarScrollPath = ''
let sidebarScrollReady = false

/**
 * 跳转到手册某个节点后，让左侧导航自动滚动并显示当前激活节点。
 * 仅当路由路径（relativePath）变化时执行，页内 # 锚点跳转不触发；
 * 等待侧边栏激活项渲染完成后（nextTick + 双帧）再定位滚动。
 * sidebarScrollReady 用于保证「运行时侧边栏数据加载完成」后能再定位一次
 * （首屏时侧边栏可能是占位数据，尚无可定位的激活项）。
 */
function scrollSidebarToCurrent() {
  const key = page.value.relativePath
  if (key === lastSidebarScrollPath && sidebarScrollReady) return
  lastSidebarScrollPath = key
  nextTick(() => requestAnimationFrame(() => requestAnimationFrame(scrollSidebarToActive)))
}

function updatePageEnhancements() {
  // 顶部导航：标记当前分类（首页 / 内页栏目样式不同，需在页面切换后重新测量折叠）
  updateNavBar(page.value.relativePath)
  updateSearchScope()
  openContentLinksInNewTab()
  // 路由切换后重查侧边栏是否存在，控制拖拽手柄显隐
  refreshSidebarResize()
  // Mermaid 为异步渲染：渲染完成后再补一次图片放大绑定，使已生成的 SVG 与正文图片一样可点击放大
  void renderMermaidDiagrams().then(() => setupImageZoom())
  setupImageZoom()
  scrollSidebarToCurrent()
}

/** 当前手册注册的全部路由前缀（同一手册可能注册多个前缀，如 PyPTO guide 同时含 guide/ 与 install/） */
function currentManualPrefixes() {
  const route = routeOf(page.value.relativePath)
  const prefixes = prefixesForRoute(route)
  if (prefixes.length > 0) return prefixes
  // 运行时数据未加载时，回退到注入前的占位侧边栏（仅 '/')
  const sidebar = theme.value?.sidebar
  if (!sidebar || typeof sidebar !== 'object') return []
  const keys = Object.keys(sidebar).sort((a, b) => b.split('/').length - a.split('/').length)
  const matched = keys.find((k) => route.startsWith(k))
  if (!matched) return []
  const group = sidebar[matched]
  return keys.filter((k) => sidebar[k] === group)
}

/** 正文超链接：当前手册内跳转留在当前页签；跳到本手册外（其他手册/站外）以新页签打开 */
function openContentLinksInNewTab() {
  // a.pathname 含部署子路径（如 /cann/docs/...），前缀需经 withBase 归一化后再比较
  const prefixes = currentManualPrefixes().map((p) => withBase(p))
  const links = document.querySelectorAll('.vp-doc a[href]')
  for (const a of links) {
    const href = a.getAttribute('href') || ''
    if (href.startsWith('#') || href.startsWith('mailto:')) continue
    const path = a.pathname || ''
    if (prefixes.length > 0 && prefixes.some((p) => path.startsWith(p))) {
      a.removeAttribute('target')
      a.removeAttribute('rel')
      continue
    }
    a.setAttribute('target', '_blank')
    a.setAttribute('rel', 'noopener noreferrer')
  }
}

/** 预取站内链接目标手册的目录树（已加载则无操作），使切换到其他手册时侧边栏与页面 chunk 同时就绪 */
function prefetchTargetSidebar(href) {
  void ensureSidebarForRoute(routeFromHref(href)).catch(() => {})
}

onMounted(() => {
  // 顶部导航栏增强（栏目图标 / 当前分类标记 / 溢出折叠 / 首页滚动转白底）
  initNavBar()
  // 正文上方面包屑（🏠 + CANN开源文档 + 导航/侧边栏激活链）
  initBreadcrumb()
  // 侧边栏宽度拖拽调节（创建手柄 + 恢复上次宽度）
  setupSidebarResize()
  updatePageEnhancements()
  // 运行时按需加载侧边栏：先拉索引（搜索作用域 / 顶部栏目 / 外链判定随之生效），
  // 再拉当前路由所属手册的目录树；加载完成后重跑页面增强并定位当前激活节点（此时侧边栏才渲染完整）
  void ensureSidebarForRoute(routeOf(page.value.relativePath))
    .then(() => {
      updatePageEnhancements()
      sidebarScrollReady = true
    })
    .catch(() => {})
  // 侧边栏按手册拆分后，切换到尚未加载的手册需要再请求一次其目录树：
  // 在点击跳转（router 回调早于页面 chunk 加载）与悬停链接时预取，避免新页面先出现空侧边栏
  router.onBeforeRouteChange = (href) => {
    prefetchTargetSidebar(href)
  }
  window.addEventListener('mouseover', (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href]') : null
    if (link) prefetchTargetSidebar(link.getAttribute('href'))
  })
})

// 侧边栏运行时数据变化（某本手册的目录树注入后）重跑页面增强并定位激活节点
watch(sidebarsData, () => {
  updatePageEnhancements()
  sidebarScrollReady = true
})

onContentUpdated(updatePageEnhancements)
</script>

<template>
  <DefaultTheme.Layout>
    <!-- 首页：保留顶部导航栏，通过 home-hero-after 插槽注入首页目录组件（全宽布局） -->
    <template v-if="isHome" #home-hero-after>
      <HomeDocCatalog />
    </template>
  </DefaultTheme.Layout>
</template>
