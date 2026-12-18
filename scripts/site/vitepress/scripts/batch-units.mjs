/**
 * 分批构建的「手册原子单元」：以手册（docId）为最小维度，一本手册绝不被拆到多个批次。
 *
 * 单元定义：
 *   - 每本已配置手册（TOC_MAP 条目）= 一个单元，页面范围为其 toc 所在目录
 *     `repos/<repo>/<dirname(toc)>`（手册目录即手册边界，28 本手册目录互不重叠）。
 *   - 未配置手册的托管整仓（如 ops-nn / ops-cv 等）= 一个整仓单元，页面范围为
 *     `repos/<repo>/`（含该仓库下所有手册目录之外的页面）。
 *
 * 供以下两侧共用，保证「页面 → 单元」判定完全一致：
 *   - build_vitepress.py：通过 node 调用 batchUnitCounts() 生成按手册分批的计划；
 *   - config.mjs：batchSrcExclude() 依据 BATCH_UNITS 排除不属于本批的页面。
 */
import { readdirSync } from 'node:fs'
import { resolve, dirname, relative } from 'node:path'
import { LOCAL_REPOS, DOCS_DIR } from './doc-sources.mjs'
import { TOC_MAP } from './toc-map.mjs'

/** 全站 markdown 页面（相对 DOCS_DIR，与 VitePress pages 扫描规则一致） */
function listMarkdownPages() {
  const pages = []
  const walk = (dir) => {
    let entries
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'dist') continue
      const full = resolve(dir, e.name)
      if (e.isDirectory()) walk(full)
      else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) {
        pages.push(relative(DOCS_DIR, full).replace(/\\/g, '/'))
      }
    }
  }
  walk(DOCS_DIR)
  return pages
}

/** 手册单元（每本手册 = toc 目录前缀）+ 无手册整仓兜底单元：[{ id, prefix }] */
export function batchUnits() {
  const units = []
  const seen = new Set()
  for (const [repo, entries] of Object.entries(TOC_MAP || {})) {
    for (const e of entries || []) {
      // 同一目录下多本手册视为同一原子单元（先到先得），保证任何手册单元不被拆批
      const prefix = `repos/${repo}/${dirname(e.toc)}`.replace(/\/+$/, '')
      if (seen.has(prefix)) continue
      seen.add(prefix)
      units.push({ id: `doc:${e.docId}`, prefix })
    }
  }
  // 未在 TOC_MAP 中托管手册的整仓（如 ops-nn 等）作为一个独立单元
  for (const repo of LOCAL_REPOS) {
    units.push({ id: `repo:${repo}`, prefix: `repos/${repo}` })
  }
  return units
}

/** 页面 → 所属单元（最长前缀优先）；不属于任何单元（顶层 index/404 等）返回 null */
export function unitForPage(units, page) {
  let best = null
  for (const u of units) {
    if (
      page.startsWith(u.prefix + '/') &&
      (!best || u.prefix.length > best.prefix.length)
    ) {
      best = u
    }
  }
  return best
}

/** 各单元页数：[{ id, count }]（仅返回 count > 0 的单元），供 build_vitepress.py 生成分批计划 */
export function batchUnitCounts() {
  const units = batchUnits()
  const counts = new Map()
  for (const p of listMarkdownPages()) {
    const u = unitForPage(units, p)
    if (u) counts.set(u.id, (counts.get(u.id) || 0) + 1)
  }
  return units
    .map((u) => ({ id: u.id, count: counts.get(u.id) || 0 }))
    .filter((u) => u.count > 0)
}
