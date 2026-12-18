const SEARCH_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"' +
  ' fill="none" stroke="currentColor" stroke-width="2"' +
  ' stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'

let el = null

function openSearch() {
  const btn =
    document.querySelector('.VPNavBarSearch .nav-search-btn-wait') ||
    document.querySelector('.VPNavBarSearch button') ||
    document.querySelector('.nav-search-btn-wait')
  if (btn) btn.click()
}

function build() {
  const sidebar = document.querySelector('.VPSidebar')
  const isHome = !!document.querySelector('.VPHome')
  if (!sidebar || isHome) {
    if (el) el.style.display = 'none'
    return
  }
  if (!el) {
    el = document.createElement('div')
    el.id = 'cann-sidebar-search'
    const inner = document.createElement('div')
    inner.innerHTML = SEARCH_SVG + '<span>搜索文档</span>'
    el.appendChild(inner)
    el.addEventListener('click', openSearch)
    document.body.appendChild(el)
  }
  el.style.display = 'flex'
}

export function initSidebarSearch() {
  if (typeof window === 'undefined' || window.__ascSidebarSearchInit) return
  window.__ascSidebarSearchInit = true
  ;[0, 100, 300, 600, 1000, 1500, 2000].forEach((ms) => setTimeout(build, ms))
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
