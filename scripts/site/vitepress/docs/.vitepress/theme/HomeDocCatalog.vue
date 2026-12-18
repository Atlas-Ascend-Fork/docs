<script setup>
import { ref, computed } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { homeData } from '../home-data.mjs'

// 图标白名单（SVG，随 currentColor 着色），与 docs_home_config.yaml 的 icon 字段对应
const ICON_MAP = {
  code: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/>',
  database: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"/>',
  network: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/>',
  wifi: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12.55a11 11 0 0 1 14.08 0M8.5 16.03a6 6 0 0 1 7.06 0M12 20h.01M2 9a15.5 15.5 0 0 1 20 0"/>',
  pulse: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>',
  beaker: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/>',
  grid: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>',
  book: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>',
  cube: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>',
  tool: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7h9M18 7h2M4 17h3M12 17h8M15 7a2.4 2.4 0 100-4.8M9 17a2.4 2.4 0 100 4.8"/>',
  doc: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h4"/>',
  shield: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>',
}

function renderIcon(name) {
  const p = ICON_MAP[name] || ICON_MAP.cube
  return `<svg class="acc-chip-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">${p}</svg>`
}

function renderInlineMarkdown(text) {
  return String(text || '').replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener">$1</a>'
  )
}

const router = useRouter()

const categories = homeData.categories || []

// 站内文档走 VitePress 客户端路由（与顶部菜单一致），避免裸 <a> 对无扩展名链接发起整页请求；
// 路由经 withBase 归一化（子路径部署如 BASE_PATH=/cann/docs/ 时自动带上前缀）；
// 外部文档 / 修饰键组合 / 非左键点击保留浏览器默认行为（新页签打开等）。
function onCardClick(e, doc) {
  if (!doc.hosted) return
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return
  e.preventDefault()
  router.go(withBase(doc.link))
}

// 站内文档 href 归一化：与顶部菜单（normalizeLink）一致，补上 .html 与 base，
// 使 href 本身即可直接访问（新标签页 / 复制链接 / 刷新 / 无 JS 均不 404）；
// 点击时仍由 onCardClick 走 SPA 路由。
// 注意：.html 必须加在 query/hash 之前（如 /foo#bar -> /foo.html#bar）。
function docHref(d) {
  if (!d.hosted) return d.link
  const m = String(d.link).match(/^([^?#]*)([?#].*)?$/)
  const path = m ? m[1] : d.link
  const suffix = (m && m[2]) || ''
  if (path.endsWith('/') || path.endsWith('.html')) return withBase(path) + suffix
  return withBase(path + '.html') + suffix
}

/* ---------------- 规则 1：相邻短卡自动合列（对每个 standard 连续段独立计算） ----------------
 * 当连续段卡片数为 3 的倍数时不做合并，
 * 顶部「算子库/通信库/图引擎」等 3 卡段保持各自独立成列（三列）。 */
function buildStandardSlots(list) {
  const slots = []
  for (let i = 0; i < list.length; i++) {
    const cur = list[i]
    const next = list[i + 1]
    const curLen = (cur.documents || []).length
    const nextLen = next ? (next.documents || []).length : Infinity
    // 仅当内容特别少（某卡仅 1 项且合计 <= 4 项，或两卡均 <= 2 项）时上下叠放进同一槽位
    const isVerySparsePair = list.length % 3 !== 0 && next && (
      (Math.min(curLen, nextLen) === 1 && curLen + nextLen <= 4) ||
      (curLen <= 2 && nextLen <= 2)
    )
    if (isVerySparsePair) {
      slots.push({ type: 'pair', items: [cur, next] })
      i++
    } else {
      slots.push({ type: 'single', items: [cur] })
    }
  }
  return slots
}

/* ---------------- 分层取数：按配置顺序保留 important 通栏卡位置 ---------------- */
// important 分类渲染为通栏重点卡；其余分类按 tier 连续成组（featured/standard/strip）。
const layoutBlocks = computed(() => {
  const blocks = []
  let run = null
  const flush = () => {
    if (run) { blocks.push(run); run = null }
  }
  for (const cat of categories) {
    if (cat.important === true) {
      flush()
      blocks.push({ type: 'important', cats: [cat] })
      continue
    }
    const type = cat.tier === 'featured' ? 'featured' : (cat.tier === 'strip' ? 'strip' : 'standard')
    if (!run || run.type !== type) {
      flush()
      run = { type, cats: [] }
    }
    run.cats.push(cat)
  }
  flush()
  // standard 连续段预先计算槽位（自动合列 + n%3 铺满由 slotSpan 决定）
  return blocks.map((b) => (b.type === 'standard' ? { ...b, slots: buildStandardSlots(b.cats) } : b))
})

/* 查找某个 standard 分类所在连续段的槽位数（用于折叠阈值） */
function standardSlotCount(cat) {
  const block = layoutBlocks.value.find((b) => b.type === 'standard' && b.cats.some((c) => c.id === cat.id))
  return block ? block.slots.length : 1
}

/* ---------------- 规则 2：按槽位数自动铺满 6 列 ---------------- */
function slotSpan(idx, n) {
  if (n === 1) return 'span-6'
  if (n % 3 === 2 && idx >= n - 2) return 'span-3'
  if (n % 3 === 1 && idx >= n - 4) return 'span-3'
  return 'span-2'
}

/* ---------------- 规则 3：单卡超长折叠 ---------------- */
function collapseLimit(cat) {
  // 通栏重点卡（important）不做折叠，全部展示
  if (cat.important === true) return Infinity
  if ((cat.tier || 'standard') !== 'standard') return Infinity
  return standardSlotCount(cat) === 1 ? 6 : 5
}

const expandedCats = ref(new Set())

function visibleItems(cat) {
  const items = cat.documents || []
  const limit = collapseLimit(cat)
  if (items.length > limit && !expandedCats.value.has(cat.id)) return items.slice(0, limit)
  return items
}

function toggleExpand(cat) {
  const s = new Set(expandedCats.value)
  if (s.has(cat.id)) s.delete(cat.id)
  else s.add(cat.id)
  expandedCats.value = s
}

function expandLabel(cat) {
  return expandedCats.value.has(cat.id)
    ? '收起部分'
    : `展开全部（共 ${(cat.documents || []).length} 项）`
}

/* ---------------- 重要卡内分组（算子编程等） ---------------- */
function groupedDocs(cat, groupId) {
  return (cat.documents || []).filter((d) => d.group === groupId)
}
</script>

<template>
  <div class="home-page">
    <header class="home-hero">
      <div class="home-hero-container">
        <div class="home-hero-inner">
          <h1 class="home-hero-title">{{ homeData.banner.title }}</h1>
          <p class="home-hero-sub">{{ homeData.banner.description }}</p>
          <p class="home-hero-notice">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span v-html="renderInlineMarkdown(homeData.disclaimer)" />
          </p>
        </div>
      </div>
    </header>

    <main class="home-main">
      <!-- 分层渲染：按配置顺序，important 通栏卡内联在对应位置 -->
      <template v-for="(block, bi) in layoutBlocks" :key="bi">
        <!-- 通栏重点卡（important）：内部按 groups / itemColumns 布局 -->
        <div v-if="block.type === 'important'" class="bento-grid-important">
          <section
            v-for="cat in block.cats"
            :key="cat.id"
            class="bento-card imp-card"
            :data-accent="cat.accent || 'slate'"
          >
            <div class="bento-card-head">
              <span class="acc-chip" v-html="renderIcon(cat.icon)"></span>
              <h2 class="bento-card-title">{{ cat.name }}</h2>
            </div>

            <div v-if="cat.groups && cat.groups.length" class="imp-subgrid" :class="'cols-' + cat.groups.length">
              <div
                v-for="g in cat.groups"
                :key="g.id"
                class="imp-group-col"
              >
                <a
                  v-for="d in groupedDocs(cat, g.id)"
                  :key="d.id"
                  class="doc-item doc-link std-link"
                  :href="docHref(d)"
                  :target="d.hosted ? '_self' : '_blank'"
                  :rel="d.hosted ? undefined : 'noopener'"
                  @click="onCardClick($event, d)"
                >
                  <span>{{ d.name }}</span>
                  <span class="link-arrow">→</span>
                </a>
              </div>
            </div>
            <div v-else class="imp-subgrid" :class="'cols-' + (cat.itemColumns || 2)">
              <a
                v-for="d in visibleItems(cat)"
                :key="d.id"
                class="doc-item doc-link std-link"
                :href="docHref(d)"
                :target="d.hosted ? '_self' : '_blank'"
                :rel="d.hosted ? undefined : 'noopener'"
                @click="onCardClick($event, d)"
              >
                <span>{{ d.name }}</span>
                <span class="link-arrow">→</span>
              </a>
            </div>
          </section>
        </div>

        <!-- featured 重点卡（2 列） -->
        <div v-else-if="block.type === 'featured'" class="bento-featured-grid">
          <section
            v-for="cat in block.cats"
            :key="cat.id"
            class="bento-card feat-card"
            :data-accent="cat.accent || 'blue'"
          >
            <div class="bento-card-head">
              <span class="acc-chip" v-html="renderIcon(cat.icon)"></span>
              <h2 class="bento-card-title">{{ cat.name }}</h2>
            </div>

            <div class="feat-list-grid">
              <a
                v-for="d in visibleItems(cat)"
                :key="d.id"
                class="doc-item doc-link feat-list-item"
                :href="docHref(d)"
                :target="d.hosted ? '_self' : '_blank'"
                :rel="d.hosted ? undefined : 'noopener'"
                @click="onCardClick($event, d)"
              >
                <span>{{ d.name }}</span>
                <span class="link-arrow">→</span>
              </a>
            </div>
          </section>
        </div>

        <!-- standard 自动合列 + 6 列栅格 -->
        <div v-else-if="block.type === 'standard'" class="bento-standard-grid">
          <div
            v-for="(slot, idx) in block.slots"
            :key="idx"
            class="bento-slot"
            :class="slotSpan(idx, block.slots.length)"
          >
            <section
              v-for="cat in slot.items"
              :key="cat.id"
              class="bento-card std-card"
              :class="{ 'std-card-in-pair': slot.items.length > 1 }"
              :data-accent="cat.accent || 'slate'"
            >
              <div class="bento-card-head">
                <span class="acc-chip" v-html="renderIcon(cat.icon)"></span>
                <h2 class="bento-card-title">{{ cat.name }}</h2>
              </div>
              <ul class="std-list">
                <li v-for="d in visibleItems(cat)" :key="d.id" class="doc-item">
                  <a
                    class="doc-link std-link"
                    :href="docHref(d)"
                    :target="d.hosted ? '_self' : '_blank'"
                    :rel="d.hosted ? undefined : 'noopener'"
                    @click="onCardClick($event, d)"
                  >
                    <span>{{ d.name }}</span>
                    <span class="link-arrow">→</span>
                  </a>
                </li>
              </ul>
              <button
                v-if="(cat.documents || []).length > collapseLimit(cat)"
                class="expand-toggle-btn"
                @click="toggleExpand(cat)"
              >{{ expandLabel(cat) }}</button>
            </section>
          </div>
        </div>

        <!-- strip 通栏 5 列速查 -->
        <template v-else>
          <section
            v-for="cat in block.cats"
            :key="cat.id"
            class="bento-card strip-card"
            :data-accent="cat.accent || 'amber'"
          >
            <div class="bento-card-head">
              <span class="acc-chip" v-html="renderIcon(cat.icon)"></span>
              <h2 class="bento-card-title">{{ cat.name }}</h2>
            </div>
            <div class="strip-grid">
              <a
                v-for="d in visibleItems(cat)"
                :key="d.id"
                class="doc-item doc-link strip-link"
                :href="docHref(d)"
                :target="d.hosted ? '_self' : '_blank'"
                :rel="d.hosted ? undefined : 'noopener'"
                @click="onCardClick($event, d)"
              >
                <span>{{ d.name }}</span>
                <span class="link-arrow">→</span>
              </a>
            </div>
          </section>
        </template>
      </template>
    </main>

    <footer class="home-footer">
      <p v-if="homeData.footer?.copyrightZh" class="home-footer-copyright">{{ homeData.footer?.copyrightZh }}</p>
    </footer>
  </div>
</template>
