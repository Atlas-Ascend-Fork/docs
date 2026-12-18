/* 正文图片放大预览（lightbox） */

const MIN_SCALE = 0.2
const MAX_SCALE = 8

// 当前放大预览的缩放状态（同一时刻最多一张预览）
let scale = 1
let panX = 0
let panY = 0
let dragState = null
let zoomLabel = null

export function setupImageZoom() {
  if (typeof window === 'undefined' || !document) return
  const doc = document.querySelector('.vp-doc')
  if (!doc) return

  // 给正文图片套一层 .image-zoom 容器（图片链接/代码块内的图片除外），已包装的跳过
  for (const img of doc.querySelectorAll('img')) {
    if (!img.src || img.closest('a') || img.closest('pre')) continue
    const parent = img.parentElement
    if (parent && parent.classList.contains('image-zoom')) continue
    const wrap = document.createElement('span')
    wrap.className = 'image-zoom'
    img.parentNode.insertBefore(wrap, img)
    wrap.appendChild(img)
  }

  // Mermaid 已渲染的 SVG：与正文图片一致，包一层可点击放大的容器
  for (const diagram of doc.querySelectorAll('[data-mermaid-diagram]')) {
    const svg = diagram.querySelector('.mermaid svg')
    if (!svg || svg.closest('.image-zoom')) continue
    const wrap = document.createElement('span')
    wrap.className = 'image-zoom image-zoom-mermaid'
    svg.parentNode.insertBefore(wrap, svg)
    wrap.appendChild(svg)
  }

  // 事件委托：点击任意 .image-zoom 打开对应图片 / Mermaid 图
  if (!doc.__imageZoomBound) {
    doc.__imageZoomBound = true
    doc.addEventListener('click', (e) => {
      const wrap = e.target.closest && e.target.closest('.image-zoom')
      if (!wrap) return
      const img = wrap.querySelector('img')
      if (img && img.src) {
        openImageLightbox(img.src, img.alt || '')
        return
      }
      const svg = wrap.querySelector('svg')
      if (svg) openDiagramLightbox(svg)
    })
  }

  // 全局 Esc 关闭（只绑定一次）
  if (!window.__imageZoomEscBound) {
    window.__imageZoomEscBound = true
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeImageLightbox()
    })
  }
}

function openImageLightbox(src, alt) {
  const img = document.createElement('img')
  img.alt = alt || ''
  img.src = src
  // 记录自然尺寸对应的基准显示尺寸（适配 92vw/92vh）：
  // 放大时通过调整 width/height 让浏览器从原始位图重新采样，低于源分辨率时依然锐利。
  // 图片可能尚未加载完成，naturalWidth 为 0，需等 load 后再计算。
  if (img.complete && img.naturalWidth > 0) {
    sizeLightboxImage(img)
  } else {
    img.addEventListener('load', () => sizeLightboxImage(img), { once: true })
  }
  mountLightbox(img)
}

/** 计算图片基准显示尺寸（等比适配 92vw/92vh 且不超过自然尺寸），供放大时按 width/height 缩放 */
function sizeLightboxImage(img) {
  const nw = img.naturalWidth
  const nh = img.naturalHeight
  if (nw <= 0 || nh <= 0) return
  const fit = Math.min(1, (window.innerWidth * 0.92) / nw, (window.innerHeight * 0.92) / nh)
  const baseW = Math.round(nw * fit)
  const baseH = Math.round(nh * fit)
  img.dataset.vpBaseW = String(baseW)
  img.dataset.vpBaseH = String(baseH)
  img.setAttribute('width', String(baseW))
  img.setAttribute('height', String(baseH))
  if (img.classList.contains('vp-lb-media') && img.isConnected) applyTransform(img, false)
}

/** 打开 Mermaid 图放大预览：克隆实时 SVG（保留 foreignObject / 内嵌样式） */
function openDiagramLightbox(svg) {
  const clone = svg.cloneNode(true)
  clone.removeAttribute('style')
  const vb = (clone.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number)
  if (vb.length === 4 && vb.every((n) => Number.isFinite(n))) {
    const vbW = vb[2]
    const vbH = vb[3]
    // 等比缩放到 92vw/92vh 内且不超过原始尺寸
    const fit = vbW > 0 && vbH > 0 ? Math.min(1, (window.innerWidth * 0.92) / vbW, (window.innerHeight * 0.92) / vbH) : 1
    const baseW = Math.round(vbW * fit)
    const baseH = Math.round(vbH * fit)
    clone.setAttribute('width', String(baseW))
    clone.setAttribute('height', String(baseH))
    // 基准尺寸存入 dataset：放大时通过调整 SVG 的 width/height 让浏览器按目标
    // 分辨率重新栅格化矢量内容（而非 CSS transform scale 拉伸已栅格化的贴图），
    // 保证 Mermaid 图放大后文字依然清晰。
    clone.dataset.vpBaseW = String(baseW)
    clone.dataset.vpBaseH = String(baseH)
  }
  clone.classList.add('vp-lb-svg')
  mountLightbox(clone)
}

function mountLightbox(media) {
  let overlay = document.querySelector('.vp-image-lightbox')
  if (!overlay) {
    overlay = document.createElement('div')
    overlay.className = 'vp-image-lightbox'
    bindOverlayEvents(overlay)
    document.body.appendChild(overlay)
  }
  overlay.textContent = ''
  scale = 1
  panX = 0
  panY = 0

  // 舞台：承载图片、负责背景点击关闭与居中布局
  const stage = document.createElement('div')
  stage.className = 'vp-lightbox-stage'
  stage.addEventListener('click', (e) => {
    if (e.target === stage) closeImageLightbox()
  })
  overlay.appendChild(stage)

  media.classList.add('vp-lb-media')
  stage.appendChild(media)

  // 工具栏：放大 / 缩小 / 复位 / 缩放比例 / 关闭
  const toolbar = document.createElement('div')
  toolbar.className = 'vp-lightbox-toolbar'
  toolbar.innerHTML =
    '<button type="button" class="vp-lb-btn" data-action="zoom-out" title="缩小">−</button>' +
    '<button type="button" class="vp-lb-btn" data-action="zoom-in" title="放大">+</button>' +
    '<button type="button" class="vp-lb-btn" data-action="reset" title="复位">↺</button>' +
    '<span class="vp-lb-zoom">100%</span>' +
    '<button type="button" class="vp-lb-btn vp-lb-close" data-action="close" title="关闭">✕</button>'
  zoomLabel = toolbar.querySelector('.vp-lb-zoom')
  overlay.appendChild(toolbar)

  overlay.classList.add('active')
  document.body.style.overflow = 'hidden'
  applyTransform(media, false)
}

function bindOverlayEvents(overlay) {
  // 滚轮缩放：以光标所在位置为缩放中心（需 passive: false 才能阻止页面滚动）
  overlay.addEventListener('wheel', (e) => {
    e.preventDefault()
    const img = overlay.querySelector('.vp-lb-media')
    if (!img) return
    zoomImage(img, e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY, false)
  }, { passive: false })

  // 按住拖拽平移
  overlay.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.vp-lightbox-toolbar')) return
    const img = overlay.querySelector('.vp-lb-media')
    if (!img) return
    dragState = { startX: e.clientX, startY: e.clientY, panX, panY, img }
    if (overlay.setPointerCapture) overlay.setPointerCapture(e.pointerId)
    img.classList.add('vp-lb-no-anim', 'vp-lb-dragging')
  })
  overlay.addEventListener('pointermove', (e) => {
    if (!dragState) return
    panX = dragState.panX + e.clientX - dragState.startX
    panY = dragState.panY + e.clientY - dragState.startY
    applyTransform(dragState.img, false)
  })
  const endDrag = () => {
    if (!dragState) return
    dragState.img.classList.remove('vp-lb-dragging')
    dragState = null
  }
  overlay.addEventListener('pointerup', endDrag)
  overlay.addEventListener('pointercancel', endDrag)

  // 双击：在 1x / 2x 之间切换
  overlay.addEventListener('dblclick', (e) => {
    if (e.target.closest('.vp-lightbox-toolbar')) return
    const img = overlay.querySelector('.vp-lb-media')
    if (!img) return
    const target = scale === 1 ? 2 : 1
    zoomTo(img, target, e.clientX, e.clientY)
  })

  // 工具栏按钮（事件委托）
  overlay.addEventListener('click', (e) => {
    const btn = e.target.closest('.vp-lightbox-toolbar [data-action]')
    if (!btn) return
    const action = btn.dataset.action
    if (action === 'close') {
      closeImageLightbox()
      return
    }
    const img = overlay.querySelector('.vp-lb-media')
    if (!img) return
    if (action === 'zoom-in') zoomImage(img, 1.25, null, null, true)
    else if (action === 'zoom-out') zoomImage(img, 1 / 1.25, null, null, true)
    else if (action === 'reset') resetZoom(img)
  })
}

/** 缩放：factor 为倍数；cx/cy 为缩放锚点（视图坐标，null 表示以图片中心为锚点） */
function zoomImage(img, factor, cx, cy, animate) {
  const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * factor))
  const r = newScale / scale
  if (r === 1) return
  if (cx != null) {
    const rect = img.parentElement.getBoundingClientRect()
    const cxr = rect.left + rect.width / 2
    const cyr = rect.top + rect.height / 2
    panX = (1 - r) * (cx - cxr) + r * panX
    panY = (1 - r) * (cy - cyr) + r * panY
  }
  scale = newScale
  applyTransform(img, animate)
}

/** 直接缩放到指定比例（以 cx/cy 为锚点），用于双击切换 1x/2x */
function zoomTo(img, target, cx, cy) {
  const factor = target / scale
  const rect = img.parentElement.getBoundingClientRect()
  const cxr = rect.left + rect.width / 2
  const cyr = rect.top + rect.height / 2
  panX = (1 - factor) * (cx - cxr) + factor * panX
  panY = (1 - factor) * (cy - cyr) + factor * panY
  scale = target
  applyTransform(img, true)
}

function resetZoom(img) {
  scale = 1
  panX = 0
  panY = 0
  applyTransform(img, true)
}

function applyTransform(media, animate) {
  media.classList.toggle('vp-lb-anim', !!animate)
  media.classList.toggle('vp-lb-no-anim', !animate)
  if (media.dataset.vpBaseW && media.dataset.vpBaseH) {
    media.style.width = `${Math.round(Number(media.dataset.vpBaseW) * scale)}px`
    media.style.height = `${Math.round(Number(media.dataset.vpBaseH) * scale)}px`
    media.style.transform = `translate(${panX}px, ${panY}px)`
  } else {
    media.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`
  }
  if (zoomLabel) zoomLabel.textContent = `${Math.round(scale * 100)}%`
}

function closeImageLightbox() {
  const overlay = document.querySelector('.vp-image-lightbox')
  if (!overlay) return
  overlay.classList.remove('active')
  overlay.textContent = ''
  zoomLabel = null
  dragState = null
  document.body.style.overflow = ''
}
