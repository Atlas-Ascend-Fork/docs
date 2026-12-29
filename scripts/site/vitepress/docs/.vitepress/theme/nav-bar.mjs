/* 顶部导航栏增强 */
import { withBase } from 'vitepress'
import { homeData } from '../home-data.mjs'
import { sidebarsData, prefixesForRoute, routeOf } from './client-sidebars.js'

/** 分类 id（cat_xxx）→ 图标映射键，与 CSS 的 [data-nav="xxx"] 对应 */
const navKeyOf = (categoryId) => String(categoryId || '').replace(/^cat_/, '')

// 栏目顺序与 config.mjs 的 nav 一致：首页 + 含文档的分类
const navItems = [
  { key: 'home', text: '首页', category: null },
  ...(homeData.categories || [])
    .filter((c) => c.documents && c.documents.length > 0)
    .map((c) => ({ key: navKeyOf(c.id), text: c.name, category: c })),
]

const normRoute = (r) => String(r || '').split('#')[0].replace(/\/+$/, '') || '/'

/** 当前页所属分类：首页 → 'home'；内页以「侧边栏真正列出该页的手册」为准（见 client-sidebars.js 的
 *  prefixesForRoute），入口落在该手册任一路由前缀下的文档，其所属分类即当前分类。
 *  侧边栏尚未加载、或页面未登记侧边栏（如无手册整仓）时，退回按文档入口路径前缀推断。 */
function currentNavKey(route) {
  if (route === '/') return 'home'
  const docs = []
  for (const category of homeData.categories || []) {
    for (const d of category.documents || []) docs.push({ category, link: normRoute(d.link) })
  }
  const data = sidebarsData.value
  if (data) {
    const prefixes = Object.keys(data)
    const groups = new Set(prefixesForRoute(route).map((p) => data[p]))
    const hit = docs.find(({ link }) =>
      prefixes.some((p) => groups.has(data[p]) && (link === p || link.startsWith(p + '/'))))
    if (hit) return navKeyOf(hit.category.id)
  }
  let best = null
  for (const d of docs) {
    if ((route === d.link || route.startsWith(d.link + '/')) && (!best || d.link.length > best.link.length)) {
      best = d
    }
  }
  return best ? navKeyOf(best.category.id) : ''
}

// 两种菜单的直接子栏目：桌面顶栏（链接 / 下拉分组）与 ≤1139px 的抽屉菜单（链接 / 折叠分组）
const MENU_NODES = [
  ':scope > a.VPNavBarMenuLink',
  ':scope > .VPNavBarMenuGroup',
  ':scope > a.VPNavScreenMenuLink',
  ':scope > .VPNavScreenMenuGroup',
].join(', ')

/** 栏目的文字节点：链接为首个 span；下拉分组为按钮内首个 span（不含展开箭头图标） */
function labelNode(node) {
  return node.tagName === 'A'
    ? node.firstElementChild
    : node.querySelector('.button :is(.text, .button-text) > span:first-child, .button > .button-text')
}

function labelText(node) {
  const label = labelNode(node)
  return label ? (label.textContent || '').trim() : (node.textContent || '').trim()
}

/** 给菜单内各栏目打标记；返回是否有变化（有变化时需要重新测量折叠） */
function tagMenu(menu, current) {
  if (!menu) return false
  let changed = false
  menu.querySelectorAll(MENU_NODES).forEach((node, index) => {
    const text = labelText(node)
    const item = navItems.find((it) => it.text === text) || navItems[index]
    if (!item) return
    const isCurrent = item.key === current
    const isLink = node.tagName === 'A'
    const next = {
      'data-nav': item.key,
      'aria-current': isCurrent ? (isLink ? 'page' : 'location') : null,
    }
    for (const [name, value] of Object.entries(next)) {
      if (value === null) {
        if (node.hasAttribute(name)) { node.removeAttribute(name); changed = true }
      } else if (node.getAttribute(name) !== value) {
        node.setAttribute(name, value)
        changed = true
      }
    }
    if (node.classList.contains('VPNavBarMenuGroup') && !node.classList.contains('cann-has-dropdown')) {
      node.classList.add('cann-has-dropdown')
      changed = true
    }
    // 内页按选中态（加粗）预留字宽，避免栏目切换时相邻栏目偏移（见 CSS 的 data-nav-title 规则）
    const label = labelNode(node)
    if (label && label.getAttribute('data-nav-title') !== item.text) {
      label.setAttribute('data-nav-title', item.text)
      changed = true
    }
  })
  return changed
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ))
}

/** 站内文档地址：与首页卡片一致（补 .html 与部署基路径），外链原样 */
function docHref(d) {
  if (!d.hosted) return d.link
  const m = String(d.link).match(/^([^?#]*)([?#].*)?$/)
  const path = m ? m[1] : d.link
  const suffix = (m && m[2]) || ''
  const abs = path.endsWith('/') || path.endsWith('.html') ? path : path + '.html'
  return withBase(abs) + suffix
}

/* ── 「更多」下拉面板：挂 body，避免被 Vue 重渲染清掉 ── */
let panel = null
let trigger = null
let hideTimer = 0

function ensurePanel() {
  if (panel) return panel
  panel = document.createElement('div')
  panel.id = 'cann-nav-dropdown'
  panel.className = 'cann-nav-dropdown'
  panel.style.display = 'none'
  panel.addEventListener('mouseenter', cancelClose)
  panel.addEventListener('mouseleave', scheduleClose)
  panel.addEventListener('focusin', cancelClose)
  panel.addEventListener('focusout', scheduleClose)
  panel.addEventListener('click', (e) => {
    if (e.target.closest('a')) scheduleClose()
  })
  document.body.appendChild(panel)
  return panel
}

function closePanel() {
  clearTimeout(hideTimer)
  if (panel) panel.style.display = 'none'
  if (trigger) trigger.setAttribute('aria-expanded', 'false')
  trigger = null
}

function scheduleClose() {
  clearTimeout(hideTimer)
  hideTimer = setTimeout(closePanel, 120)
}

function cancelClose() {
  clearTimeout(hideTimer)
}

/** 面板内容：被折叠的栏目；分类列出其下文档（首页等链接栏目直接给链接） */
function morePanelHtml(menu) {
  return [...menu.querySelectorAll(':scope > [data-nav].cann-nav-overflow')].map((node) => {
    const item = navItems.find((it) => it.key === node.getAttribute('data-nav'))
    if (!item) return ''
    const current = node.hasAttribute('aria-current') ? ' aria-current="location"' : ''
    if (!item.category) {
      return `<a class="cann-dd-item"${current} href="${esc(withBase('/'))}">${esc(item.text)}</a>`
    }
    const links = (item.category.documents || []).map((d) => {
      const external = d.hosted ? '' : ' target="_blank" rel="noopener noreferrer"'
      return `<a class="cann-dd-item" href="${esc(docHref(d))}"${external}>${esc(d.name)}</a>`
    }).join('')
    return `<div class="cann-dd-group"${current}><span class="cann-dd-title">${esc(item.text)}</span>${links}</div>`
  }).join('')
}

function openMore(menu, more) {
  const html = morePanelHtml(menu)
  if (!html) return
  closePanel()
  const p = ensurePanel()
  trigger = more
  more.setAttribute('aria-expanded', 'true')
  p.innerHTML = html
  p.style.display = 'block'
  p.style.visibility = 'hidden'
  const r = more.getBoundingClientRect()
  const w = p.offsetWidth
  // 面板右缘与「更多」按钮右缘对齐，并限制在视口内
  const left = Math.min(Math.max(12, r.right - w), window.innerWidth - w - 12)
  p.style.left = left + 'px'
  p.style.top = (r.bottom + 8) + 'px'
  p.style.visibility = 'visible'
  cancelClose()
}

function ensureMore(menu) {
  let more = menu.querySelector(':scope > .cann-nav-more')
  if (more) return more
  more = document.createElement('button')
  more.type = 'button'
  more.className = 'cann-nav-more cann-has-dropdown cann-nav-overflow'
  more.innerHTML = '<span>更多</span>'
  more.setAttribute('aria-haspopup', 'true')
  more.setAttribute('aria-expanded', 'false')
  more.setAttribute('aria-label', '更多')
  more.addEventListener('mouseenter', () => openMore(menu, more))
  more.addEventListener('mouseleave', scheduleClose)
  more.addEventListener('blur', scheduleClose)
  more.addEventListener('click', (e) => {
    if (trigger !== more) openMore(menu, more)
    else if (!e.detail) panel.querySelector('a')?.focus()
  })
  more.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown') return
    e.preventDefault()
    openMore(menu, more)
    panel.querySelector('a')?.focus({ preventScroll: true })
  })
  menu.appendChild(more)
  return more
}

/** 按栏目实际宽度决定保留多少栏目：先收紧间距至最小 16px，再把尾部栏目折叠进「更多」。
 *  被折叠的栏目与「更多」按钮保留固有宽度（绝对定位 + 隐藏）供重新测量，不占据布局空间。 */
function fitNav() {
  const menu = document.querySelector('.VPNavBarMenu')
  if (!menu || !menu.offsetWidth) return
  const links = [...menu.querySelectorAll(':scope > [data-nav]')]
  if (links.length === 0) return
  const more = ensureMore(menu)
  links.forEach((link) => link.classList.remove('cann-nav-overflow'))
  menu.style.columnGap = ''
  const gap = parseFloat(getComputedStyle(menu).columnGap) || 0
  const minGap = Math.min(16, gap)
  // 搜索入口贴右（margin-left:auto），菜单可用宽度到搜索入口左侧为止
  const search = menu.parentElement.querySelector('.blog-search')
  const right = search && search.offsetWidth
    ? search.getBoundingClientRect().left
    : menu.closest('.container').getBoundingClientRect().right
  const room = right - menu.getBoundingClientRect().left - 12
  const widths = links.map((link) => link.getBoundingClientRect().width)
  let sum = widths.reduce((a, b) => a + b, 0)
  let count = links.length
  if (sum + (count - 1) * minGap > room) {
    sum += more.getBoundingClientRect().width
    do {
      sum -= widths[--count]
    } while (count > 0 && sum + count * minGap > room)
  }
  const spaces = count < links.length ? count : count - 1
  const fit = spaces ? Math.floor((10 * (room - sum)) / spaces) / 10 : gap
  menu.style.columnGap = fit < gap ? `${Math.max(minGap, fit)}px` : ''
  links.forEach((link, i) => link.classList.toggle('cann-nav-overflow', i >= count))
  more.classList.toggle('cann-nav-overflow', count === links.length)
  const selected = links.find((link, i) => i >= count && link.hasAttribute('aria-current'))
  if (selected) more.setAttribute('aria-current', 'location')
  else more.removeAttribute('aria-current')
  more.setAttribute('aria-label', selected ? `更多，当前栏目：${selected.textContent.trim()}` : '更多')
  if (trigger && trigger.classList.contains('cann-nav-overflow')) closePanel()
}

/** 首页顶栏：滚动后转为白底（cann-nav-scrolled，见 CSS） */
function syncNavScroll() {
  const home = document.querySelector('.VPNavBar.home')
  document.documentElement.classList.toggle('cann-nav-scrolled', !!home && (window.scrollY || 0) > 0)
}

let relativePath = ''
let raf = null

function tagAll() {
  const current = currentNavKey(routeOf(relativePath))
  const changed = [document.querySelector('.VPNavBarMenu'), document.querySelector('.VPNavScreenMenu')]
    .map((menu) => tagMenu(menu, current))
    .some(Boolean)
  syncNavScroll()
  return changed
}

/** 路由变化 / 侧边栏数据就绪后调用：重新标记当前分类并测量折叠 */
export function updateNavBar(currentRelativePath) {
  if (typeof window === 'undefined') return
  relativePath = currentRelativePath || ''
  tagAll()
  fitNav()
}

export function initNavBar() {
  if (typeof window === 'undefined' || window.__cannNavBarInit) return
  window.__cannNavBarInit = true

  const mo = new MutationObserver(() => {
    if (raf) return
    raf = requestAnimationFrame(() => {
      raf = null
      if (tagAll()) fitNav()
    })
  })
  mo.observe(document.body, { childList: true, subtree: true })

  window.addEventListener('scroll', (e) => {
    syncNavScroll()
    if (e.target !== panel) closePanel()
  }, { capture: true, passive: true })
  window.addEventListener('resize', () => {
    closePanel()
    fitNav()
  })
  if (document.fonts) document.fonts.ready.then(() => fitNav())

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !trigger) return
    if (panel.contains(document.activeElement)) trigger.focus({ preventScroll: true })
    closePanel()
  })
  document.addEventListener('click', (e) => {
    if (panel && panel.style.display !== 'none'
      && !panel.contains(e.target) && !(trigger && trigger.contains(e.target))) {
      scheduleClose()
    }
  })
}
