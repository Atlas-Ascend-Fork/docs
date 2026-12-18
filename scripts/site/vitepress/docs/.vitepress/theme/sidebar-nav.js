/**
 * 侧边栏滚动定位：跳转到手册某个节点后，自动滚动侧边栏以显示当前激活项。
 * 找到 .VPSidebar 滚动容器内 is-active 节点的链接，计算它相对容器的位置，
 * 让容器滚动到该位置（激活项大致停在可视区约 1/3 高度处）；若已完整可见则不动。
 */
export function scrollSidebarToActive() {
  if (typeof document === 'undefined') return
  const sidebar = document.querySelector('.VPSidebar')
  if (!sidebar) return
  const active = sidebar.querySelector('.VPSidebarItem.is-active')
  if (!active) return
  const target = active.querySelector(':scope > .item > .link') || active.querySelector(':scope > .item')
  if (!target) return

  const sbRect = sidebar.getBoundingClientRect()
  const tRect = target.getBoundingClientRect()
  // 已完整可见：不滚动，避免跳转时侧边栏反复移动
  if (tRect.top >= sbRect.top && tRect.bottom <= sbRect.bottom) return

  // 目标在滚动容器内容坐标系中的纵向位置
  const contentTop = tRect.top - sbRect.top + sidebar.scrollTop
  const targetScroll = contentTop - sidebar.clientHeight / 3
  const maxScroll = sidebar.scrollHeight - sidebar.clientHeight
  sidebar.scrollTop = Math.max(0, Math.min(maxScroll, targetScroll))
}

import { inBrowser } from 'vitepress'

const LINK_SELECTOR = '.VPSidebarItem .item > .link'

export function installSidebarParentToggle() {
  if (!inBrowser || window.__ascSidebarParentToggleInstalled) return
  window.__ascSidebarParentToggleInstalled = true

  window.addEventListener(
    'click',
    (e) => {
      if (
        e.defaultPrevented ||
        !(e.target instanceof Element) ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.metaKey
      ) {
        return
      }
      const link = e.target.closest(LINK_SELECTOR)
      if (!link) return
      const item = link.closest('.VPSidebarItem')
      if (!item || !item.classList.contains('collapsible')) return
      const caret = item.querySelector(':scope > .item > .caret')
      if (!caret) return
      // 单击节点行：原地展开/收起子节点（不跳转到父页面）；修饰键单击已在上方放行
      e.preventDefault()
      e.stopImmediatePropagation()
      caret.click()
    },
    { capture: true }
  )
}
