/**
 * 解析仓库 TOC（README/index）markdown 为 VitePress sidebar 结构。
 *
 * 支持：
 * - 相对链接（含跨仓库 ../../ 链接）、缩进嵌套、链接目标存在性过滤；
 * - gitcode 绝对链接解析为本地站点路由（目标在本仓存在时）；
 * - `<a name="sub_menu"></a>` 节点：代表子目录，解析时递归拉取子目录 TOC 并合并到主目录；
 * - npu 过滤注释行（<!-- npu="..." id? --> / <!-- end id? -->）。
 */
import { dirname, resolve, relative } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { DOCS_DIR, CANN_ROOT, REPOS_DIR, parseGitcodeUrl, resolveLocalFile } from './doc-sources.mjs'

/** 站点内相对路径（相对 DOCS_DIR）→ VitePress 干净路由 */
export function toRoute(siteRelPath) {
  let p = String(siteRelPath || '').replace(/\\/g, '/')
  // 输出路由去掉 repos/ 层级（源文件仍在 repos/ 下，config.mjs 的 rewrites 将
  // repos/<repo>/<path> 映射为 <repo>/<path>，此处与之一致地去掉前缀）
  p = p.replace(/^repos\//, '')
  // VitePress 路由规则：index.md 折叠为目录；README.md 保留文件名
  const isRootPage = /(?:^|\/)(index)\.md$/i.test(p)
  p = p.replace(/\.md$/i, '')
  if (isRootPage) {
    p = p.replace(/(index)$/i, '')
  }
  let route = '/' + p.replace(/\/+$/g, '')
  return route || '/'
}

/**
 * 将相对站点内路径（相对 DOCS_DIR）转为站点内绝对路径。
 */
export function siteRelToAbs(siteRelPath) {
  return resolve(DOCS_DIR, String(siteRelPath || '').replace(/\\/g, '/'))
}

/**
 * 解析 TOC 中的链接为站点路由。
 * 相对链接基于 baseDirAbs 解析；gitcode 绝对链接解析为 CANN 仓库本地文件。
 * 返回 { route, siteRel, absPath }；目标不存在返回 null。
 */
export function resolveLink(rawLink, baseDirAbs) {
  let link = String(rawLink || '').trim()
  let hash = ''
  const hashIdx = link.indexOf('#')
  if (hashIdx >= 0) {
    hash = link.slice(hashIdx)
    link = link.slice(0, hashIdx)
  }
  if (!link) return null

  let target = null
  if (/^https?:\/\//i.test(link)) {
    const parsed = parseGitcodeUrl(link)
    if (!parsed) return null
    const localAbs = resolveLocalRepoFile(parsed.repo, parsed.path)
    if (!localAbs) return null
    target = localAbs
  } else {
    target = resolve(baseDirAbs, decodeURI(link))
  }

  if (!existsSync(target)) return null
  const siteRel = relative(DOCS_DIR, target).replace(/\\/g, '/')
  if (siteRel.startsWith('..') || siteRel.startsWith('/')) return null
  return { route: toRoute(siteRel) + hash, siteRel, absPath: target }
}

/** 解析 gitcode 仓库内文件到站点内绝对路径（repos/<repo>/<完整路径>，与源仓库根布局一致） */
function resolveLocalRepoFile(repo, path) {
  if (!repo || !path) return null
  const abs = resolve(DOCS_DIR, 'repos', repo, path)
  return existsSync(abs) ? abs : null
}

/** 检测文本是否带 sub_menu 标记 */
function hasSubMenu(text) {
  return /<a\s+[^>]*name\s*=\s*["']sub_menu["'][^>]*>\s*<\/a>/i.test(text)
}

/** 清洗文本：去 sub_menu/空锚点、转义还原 */
function cleanText(text) {
  text = text.replace(/<a\s+[^>]*>\s*<\/a>/gi, '')
  return text.replace(/\\([\\`*_{}[\]()#+\-.!|~&<>])/g, '$1').trim()
}

/**
 * @param {string} content   TOC markdown 内容
 * @param {string} baseSiteRel  TOC 文件相对 DOCS_DIR 的路径
 * @param {object} [options]
 * @param {boolean} [options.removeSelfRef]
 * @param {Set<string>} [options.ancestors] 当前递归路径上的目录文件
 */
export function parseToc(content, baseSiteRel, options = {}) {
  const baseAbs = siteRelToAbs(baseSiteRel)
  const ancestors = new Set(options.ancestors)
  ancestors.add(baseAbs)
  const baseDirAbs = dirname(baseAbs)
  const lines = String(content || '').split('\n')
  const raw = []

  for (const line of lines) {
    // 跳过 npu 过滤注释
    if (/^<!--\s*(?:npu\s*=|end\s+\w)/.test(line.trim())) continue
    const m = line.match(/^(\s*)-\s+\[(.+?)\]\((.+)\)/)
    if (!m) continue
    const indent = m[1].length
    const text = cleanText(m[2])
    if (!text) continue
    const rawLink = m[3].trim()
    if (/^https?:\/\//i.test(rawLink)) {
      // 绝对链接：解析为本地路由，解析失败则跳过（保持站内结构）
      const parsed = parseGitcodeUrl(rawLink)
      if (!parsed) continue
      const localAbs = resolveLocalRepoFile(parsed.repo, parsed.path)
      if (!localAbs) continue
    }
    const isSubMenu = hasSubMenu(m[2])
    raw.push({ indent, text, rawLink, isSubMenu })
  }

  if (raw.length === 0) return []

  const indentValues = [...new Set(raw.filter((e) => e.indent > 0).map((e) => e.indent))].sort((a, b) => a - b)
  const indentUnit = indentValues[0] || 4
  const root = { items: [] }
  const stack = [{ depth: -indentUnit, node: root }]

  for (const entry of raw) {
    const link = resolveLink(entry.rawLink, baseDirAbs)
    // 只忽略回到当前路径的子菜单，兄弟节点仍可复用同一份目录。
    if (entry.isSubMenu && link && ancestors.has(link.absPath)) continue
    const current = {
      text: entry.text,
      ...(link ? { link: link.route } : {}),
    }

    // sub_menu 节点：递归拉取子目录 TOC，合并为子项
    if (entry.isSubMenu && link) {
      const subContent = readFileSync(link.absPath, 'utf-8')
      const subItems = parseToc(subContent, link.siteRel, { removeSelfRef: true, ancestors })
      if (subItems.length > 0) current.items = subItems
    }

    while (stack.length > 1 && stack[stack.length - 1].depth >= entry.indent) {
      stack.pop()
    }
    const parent = stack[stack.length - 1].node
    if (!parent.items) parent.items = []
    parent.items.push(current)
    stack.push({ depth: entry.indent, node: current })
  }

  let items = root.items
  if (options.removeSelfRef !== false) items = removeSelfRefItems(items)

  // 带链接的父节点统一折叠：无论子节点数量，单击节点行展开/收起子节点而非跳转父页面；
  // 仅无链接的纯分组节点在单子节点时保持展开，保证子节点在左侧目录中直接可见。
  // 该规则使「头文件和库文件说明」等单子节点父节点与「算术运算」等多子节点父节点行为一致。
  function addCollapsed(nodes) {
    return nodes.map((item) =>
      item.items && item.items.length > 0
        ? item.link
          ? { ...item, collapsed: true, items: addCollapsed(item.items) }
          : item.items.length > 1
            ? { ...item, collapsed: true, items: addCollapsed(item.items) }
            : { ...item, items: addCollapsed(item.items) }
        : item
    )
  }
  return addCollapsed(items)
}

/**
 * 从手册 TOC 内容计算「第一个叶子节点」路由：深度优先前序遍历，返回首个
 * 无子项且带链接的条目路由（跳过各级索引页，直达第一页实际内容）。
 * 无叶子节点时返回 null。
 */
export function firstLeafRoute(content, baseSiteRel) {
  const items = parseToc(content, baseSiteRel)
  const walk = (nodes) => {
    for (const n of nodes || []) {
      if (n.items && n.items.length > 0) {
        const r = walk(n.items)
        if (r) return r
      } else if (n.link) {
        return n.link
      }
    }
    return null
  }
  return walk(items)
}

function removeSelfRefItems(items) {
  return items.map((item) => {
    const entry = { ...item }
    if (entry.items && entry.items.length > 0) {
      const children = removeSelfRefItems(entry.items)
      if (children.length > 0 && children[0].text === entry.text && children[0].link === entry.link) {
        entry.items = children.slice(1)
      } else {
        entry.items = children
      }
    }
    return entry
  })
}
