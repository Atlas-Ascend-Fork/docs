/**
 * 左侧导航栏宽度拖拽调节 + 收起/展开
 */

const KEY = 'asc-sidebar-width'
const COLLAPSE_KEY = 'asc-sidebar-collapsed'
const MIN = 180
const DEFAULT = 256
const MAX = 560

let handle = null
let collapseTab = null
let dragging = false
let collapsed = false // 目录收起态（侧边栏滑出视口左侧）
let dragStartX = 0 // 拖拽开始时分隔条所在 X（用于消除手柄宽度导致的偏移）
let dragStartWidth = 0

export function setupSidebarResize() {
  if (typeof window === 'undefined' || !document) return
  if (window.__sidebarResizeBound) return
  window.__sidebarResizeBound = true

  restoreCollapsed()
  createHandle()
  createCollapseTab()
  restoreWidth()
  window.addEventListener('resize', updateHandlePosition)
}

/** 路由切换后重查侧边栏是否存在，决定手柄/收起按钮显隐并重新贴到分隔条上 */
export function refreshSidebarResize() {
  if (typeof document === 'undefined') return
  const hasSidebar = !!document.querySelector('.VPSidebar')
  if (handle) {
    handle.classList.toggle('vp-sidebar-resize-hidden', !hasSidebar)
    if (hasSidebar) updateHandlePosition()
  }
  if (collapseTab) {
    collapseTab.classList.toggle('vp-sidebar-toggle-hidden', !hasSidebar)
    if (hasSidebar) updateHandlePosition()
  }
}

function restoreCollapsed() {
  try {
    collapsed = localStorage.getItem(COLLAPSE_KEY) === '1'
  } catch {
    collapsed = false
  }
  document.documentElement.classList.toggle('vp-sidebar-collapsed', collapsed)
}

/** 切换目录收起/展开；withAnim 为 true 时给侧边栏加滑动动画 */
function setCollapsed(state, withAnim) {
  collapsed = state
  const root = document.documentElement
  if (withAnim) {
    root.classList.add('vp-sidebar-animating')
    setTimeout(() => root.classList.remove('vp-sidebar-animating'), 300)
  }
  root.classList.toggle('vp-sidebar-collapsed', state)
  if (collapseTab) {
    collapseTab.classList.toggle('collapsed', state)
    // 收起态位置由 CSS 固定到视口左缘，清除内联 left 让其生效；
    // 展开态直接写到展开后的分隔条位置，配合 left 过渡平滑滑回
    collapseTab.style.left = state ? '' : `${expandedDividerX()}px`
  }
  try {
    localStorage.setItem(COLLAPSE_KEY, state ? '1' : '0')
  } catch {
    /* 本地存储不可用时忽略 */
  }
}

/** 展开态下分隔条（侧边栏右缘）的 X 坐标：侧栏固定于视口左侧，右缘 X = 侧栏自身宽度
 *  （含左侧页边距；该边距为随视口连续取值的 clamp 表达式，无法直接解析为数值。
 *  收起态下侧栏仅整体平移、宽度不变，仍可直接量取） */
function expandedDividerX() {
  const sidebar = document.querySelector('.VPSidebar')
  if (sidebar) return sidebar.getBoundingClientRect().width
  return currentWidth() || DEFAULT
}

function restoreWidth() {
  try {
    const saved = parseFloat(localStorage.getItem(KEY))
    if (Number.isFinite(saved) && saved >= MIN && saved <= MAX) {
      setWidth(saved)
    }
  } catch {
    /* 本地存储不可用时忽略 */
  }
}

/** 当前目录区宽度（--vp-sidebar-width 的实际生效值）。默认值为随视口变化的栅格表达式，
 *  无法直接解析为数值，故按侧栏实际几何量取：整体宽度 − 左侧留白 − 右边框。 */
function currentWidth() {
  const sidebar = document.querySelector('.VPSidebar')
  if (sidebar) {
    const cs = getComputedStyle(sidebar)
    const w = sidebar.getBoundingClientRect().width
      - (parseFloat(cs.paddingLeft) || 0)
      - (parseFloat(cs.borderRightWidth) || 0)
    if (Number.isFinite(w) && w > 0) return w
  }
  return DEFAULT
}

/** 当前可用的最大宽度：固定上限基础上，再按视口宽度收紧，避免挤压正文到不可用 */
function effectiveMax() {
  return Math.min(MAX, Math.round(window.innerWidth * 0.45))
}

/** 分隔条（侧边栏右缘）当前所在 X 坐标 */
function dividerX() {
  const sidebar = document.querySelector('.VPSidebar')
  return sidebar ? sidebar.getBoundingClientRect().right : NaN
}

function setWidth(w, persist) {
  const clamped = Math.round(Math.min(effectiveMax(), Math.max(MIN, w)))
  document.documentElement.style.setProperty('--vp-sidebar-width', `${clamped}px`)
  updateHandlePosition()
  if (persist) {
    try {
      localStorage.setItem(KEY, String(clamped))
    } catch {
      /* 忽略 */
    }
  }
}

/** 手柄/收起按钮中心贴到分隔条上（侧边栏右缘），随窗口缩放/宽度变化自动跟随 */
function updateHandlePosition() {
  if (typeof document === 'undefined') return
  const x = dividerX()
  if (handle && Number.isFinite(x)) handle.style.left = `${x}px`
  if (collapseTab && collapsed) {
    collapseTab.style.left = ''
  } else if (collapseTab && Number.isFinite(x)) {
    collapseTab.style.left = `${x}px`
  }
}

function createHandle() {
  handle = document.createElement('div')
  handle.className = 'vp-sidebar-resize-handle'
  handle.title = '拖拽调整左侧导航栏宽度'
  handle.setAttribute('aria-label', '拖拽调整左侧导航栏宽度')

  handle.addEventListener('pointerdown', onPointerDown)
  // 移动/抬起挂到 document（而非手柄）——见文件头注释，保证双向拖拽全程可用
  document.addEventListener('pointermove', onPointerMove)
  document.addEventListener('pointerup', onPointerUp)
  document.addEventListener('pointercancel', onPointerUp)

  document.body.appendChild(handle)
  updateHandlePosition()
  refreshSidebarResize()
}

/** 收起/展开目录按钮：贴在分隔条上，点击切换收起态 */
function createCollapseTab() {
  collapseTab = document.createElement('div')
  collapseTab.className = 'vp-sidebar-collapse-tab'
  collapseTab.title = '收起/展开目录'
  collapseTab.setAttribute('aria-label', '收起/展开目录')
  collapseTab.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"' +
    ' stroke="currentColor" stroke-width="2.5" stroke-linecap="round"' +
    ' stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>'
  collapseTab.classList.toggle('collapsed', collapsed)
  collapseTab.addEventListener('click', () => setCollapsed(!collapsed, true))
  document.body.appendChild(collapseTab)
  updateHandlePosition()
  refreshSidebarResize()
}

function onPointerDown(e) {
  if (e.button !== 0) return
  e.preventDefault()
  dragging = true
  dragStartX = dividerX()
  if (!Number.isFinite(dragStartX)) dragStartX = e.clientX
  dragStartWidth = currentWidth()
  if (!Number.isFinite(dragStartWidth)) dragStartWidth = DEFAULT
  if (handle && handle.setPointerCapture) {
    try {
      handle.setPointerCapture(e.pointerId)
    } catch {
      /* 个别环境捕获失败时退回 document 级监听兜底 */
    }
  }
  document.body.classList.add('vp-sidebar-resizing')
}

function onPointerMove(e) {
  if (!dragging) return
  setWidth(dragStartWidth + (e.clientX - dragStartX))
}

function onPointerUp() {
  if (!dragging) return
  dragging = false
  document.body.classList.remove('vp-sidebar-resizing')
  const w = currentWidth()
  if (Number.isFinite(w)) setWidth(w, true)
}
