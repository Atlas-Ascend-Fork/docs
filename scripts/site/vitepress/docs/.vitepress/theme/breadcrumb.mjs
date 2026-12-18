import { withBase } from 'vitepress'

const HOME_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"' +
  ' stroke="currentColor" stroke-width="1.8" stroke-linecap="round"' +
  ' stroke-linejoin="round"><path d="M3 9.5 12 3l9 6.5"/>' +
  '<path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/></svg>'
const SEP_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"' +
  ' stroke="currentColor" stroke-width="2" stroke-linecap="round"' +
  ' stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>'

let el = null

function trail() {
  const homeHref = withBase('/')
  const items = [
    { text: '__home__', href: homeHref },
    { text: 'CANN开源文档', href: homeHref },
  ]
  const navActive = document.querySelector('.VPNavBarMenu .VPNavBarMenuLink.active')
  if (navActive) {
    items.push({ text: navActive.textContent.trim(), href: navActive.getAttribute('href') })
  }
  const nodes = document.querySelectorAll(
    '.VPSidebar .VPSidebarItem.has-active, .VPSidebar .VPSidebarItem.is-active'
  )
  nodes.forEach((node) => {
    const item = node.querySelector(':scope > .item')
    if (!item) return
    const textEl = item.querySelector('.text')
    const link = item.querySelector('a.link')
    const t = textEl ? textEl.textContent.trim() : ''
    if (t) items.push({ text: t, href: link ? link.getAttribute('href') : null })
  })
  return items
}

function fill(items) {
  el.innerHTML = ''
  items.forEach((it, i) => {
    const isLast = i === items.length - 1
    if (i > 0) {
      const sep = document.createElement('span')
      sep.className = 'crumb-sep'
      sep.innerHTML = SEP_SVG
      el.appendChild(sep)
    }
    const c = it.href && !isLast ? document.createElement('a') : document.createElement('span')
    if (it.href && !isLast) c.href = it.href
    c.className = 'crumb' + (isLast ? ' current' : '')
    if (it.text === '__home__') {
      c.classList.add('crumb-home')
      c.innerHTML = HOME_SVG
      c.setAttribute('aria-label', '首页')
    } else {
      c.textContent = it.text
    }
    el.appendChild(c)
  })
}

function position(h1) {
  const hr = h1.getBoundingClientRect()
  const sx = window.scrollX || window.pageXOffset || 0
  const sy = window.scrollY || window.pageYOffset || 0
  const left = hr.left + sx + 'px'
  const maxWidth = hr.width + 'px'
  const top = hr.top + sy - el.offsetHeight - 8 + 'px'
  // 值未变化时不重复写入，避免 MutationObserver 因自身样式更新而反复触发
  if (el.style.left !== left) el.style.left = left
  if (el.style.maxWidth !== maxWidth) el.style.maxWidth = maxWidth
  if (el.style.top !== top) el.style.top = top
}

function build() {
  const doc = document.querySelector('.vp-doc')
  const h1 = doc && doc.querySelector('h1')
  const isHome = !!document.querySelector('.VPHome')
  if (!doc || !h1 || isHome) {
    if (el) el.style.display = 'none'
    if (doc) doc.classList.remove('cann-has-crumb')
    return
  }
  doc.classList.add('cann-has-crumb')
  const items = trail()
  const key = items.map((i) => i.text).join('>')
  if (!el) {
    el = document.createElement('nav')
    el.className = 'cann-breadcrumb'
    el.setAttribute('aria-label', 'breadcrumb')
    document.body.appendChild(el)
  }
  if (el.getAttribute('data-key') !== key) {
    el.setAttribute('data-key', key)
    fill(items)
  }
  el.style.display = 'flex'
  position(h1)
}

export function initBreadcrumb() {
  if (typeof window === 'undefined' || window.__ascBreadcrumbInit) return
  window.__ascBreadcrumbInit = true
  ;[0, 100, 300, 600, 1000, 1500, 2200].forEach((ms) => setTimeout(build, ms))
  window.addEventListener('resize', build)
  let raf = null
  const mo = new MutationObserver(() => {
    if (raf) return
    raf = requestAnimationFrame(() => {
      raf = null
      build()
    })
  })
  mo.observe(document.body, { childList: true, subtree: true })
}
