/**
 * CANN 开源文档中心站点配置。
 * 首页/侧边栏为生成产物（见 scripts/ 下 prep:* 脚本），由 docs_home_config.yaml 驱动。
 */
import { defineConfig } from 'vitepress'
import { copyFileSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { relative, resolve, posix } from 'node:path'
import { pagefindPlugin } from 'vitepress-plugin-pagefind'
import { installMermaidFence } from '../../scripts/mermaid-fence.mjs'
import { LOCAL_REPOS, REPOS_DIR } from '../../scripts/doc-sources.mjs'
import { TOC_MAP } from '../../scripts/toc-map.mjs'
import { batchUnits, unitForPage } from '../../scripts/batch-units.mjs'
import { toRoute, firstLeafRoute } from '../../scripts/parse-md-sidebar.mjs'
import { sidebars } from './sidebars.mjs'
import { homeData } from './home-data.mjs'

const DOCS_DIR = resolve(import.meta.dirname, '..')

/** 部署子路径（vite base）。子路径部署（如 gitcode.com/cann/docs）时通过环境变量 BASE_PATH 注入，
 *  例如 BASE_PATH=/cann/docs/ npx vitepress build docs。默认 '/'（站点根目录）。 */
function normalizeBasePath(raw) {
  if (!raw) return '/'
  let p = String(raw).trim()
  if (!p.startsWith('/')) p = '/' + p
  if (!p.endsWith('/')) p += '/'
  return p
}
const base = normalizeBasePath(process.env.BASE_PATH)

// 中文查询分词：复用单个 Intl.Segmenter 实例。插件导出的 chineseSearchOptimize
// 每次按键都会 new Intl.Segmenter('zh-CN')（构建 locale 数据结构开销大），这里只建一次。
// 注意：customSearchQuery 会被插件经 javascript-stringify 序列化到客户端执行，闭包里的
// 外层变量不会一起序列化，故缓存必须挂在函数自身属性上（自包含）。
function chineseSearchOptimize(input) {
  const segmenter = chineseSearchOptimize._segmenter
    || (chineseSearchOptimize._segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' }))
  const result = []
  for (const it of segmenter.segment(input)) {
    if (it.isWordLike) result.push(it.segment)
  }
  return result.join(' ')
}

// 手册作用域 → pagefind filter：
// - 构建期：给每页正文开头注入 <span data-pagefind-filter="manual:<token>">，token 为该页
//   所属手册的最长侧边栏前缀经 manualScopeToken 编码。
// - 查询期：Search.vue 把当前手册的全部前缀转成同款 token 传给 pagefind search 的 filters，
//   使 Pagefind 只检索当前手册（而不是全站搜索后再由客户端过滤）。
// 侧边栏前缀 key 按层级从深到浅排序（最长前缀优先），与 theme/client-sidebars.js 的 matchPrefix 一致。
const SIDEBAR_PREFIX_KEYS = Object.keys(sidebars).sort((a, b) => b.split('/').length - a.split('/').length)

function longestPrefixForRoute(route) {
  return SIDEBAR_PREFIX_KEYS.find((k) => route.startsWith(k)) || null
}

/** 路由前缀 → pagefind filter 值。base64 后 URL-safe（+ → -，/ → _，去尾部 =），
 *  Node（构建期注入）与浏览器（查询期，见 theme/pagefind/Search.vue）输出一致。 */
function manualScopeToken(prefix) {
  const s = String(prefix || '')
  const b64 = Buffer.from(s, 'utf8').toString('base64')
  return 'm' + b64.replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
}

// 页面 → 所属手册分组（sidebar groups 引用）映射
function normalizeManualRoute(route) {
  return String(route || '').split('#')[0].replace(/\/+$/, '') || '/'
}

// 每个分组注册的全部前缀（按层级从深到浅排序），用于为页面挑选代表前缀生成 token。
const GROUP_PREFIXES = (() => {
  const m = new Map()
  for (const [prefix, groups] of Object.entries(sidebars)) {
    let arr = m.get(groups)
    if (!arr) { arr = []; m.set(groups, arr) }
    arr.push(prefix)
  }
  for (const arr of m.values()) arr.sort((a, b) => b.split('/').length - a.split('/').length)
  return m
})()

// 页面路由（去 hash、去尾斜杠）→ 列出该页面的手册分组集合（groups 数组引用）。
const PAGE_OWNER_GROUPS = (() => {
  const map = new Map()
  const walk = (items, groups) => {
    for (const item of items || []) {
      if (item.link) {
        const r = normalizeManualRoute(item.link)
        let set = map.get(r)
        if (!set) { set = new Set(); map.set(r, set) }
        set.add(groups)
      }
      if (item.items && item.items.length > 0) walk(item.items, groups)
    }
  }
  // 同一手册的多个前缀共享同一 groups 数组引用，去重避免重复遍历整棵目录树
  const seen = new Set()
  for (const groups of Object.values(sidebars)) {
    if (seen.has(groups)) continue
    seen.add(groups)
    walk(groups, groups)
  }
  return map
})()

/** 页面路由 → pagefind manual token 列表。
 *  - 页面被某本（或多本）手册的侧边栏列出：取这些手册各一个代表前缀生成 token
 *    （页面在该手册下时优先用最长的命中前缀，否则回退到该手册的代表前缀），
 *    从而跨仓库引用的页面归属到「真正列出它」的手册。
 *  - 页面未被任何侧边栏列出：回退到最长路径前缀推断（保持原行为）。 */
function manualTokensForRoute(route) {
  const owners = PAGE_OWNER_GROUPS.get(normalizeManualRoute(route))
  if (!owners || owners.size === 0) {
    const prefix = longestPrefixForRoute(route)
    return prefix ? [manualScopeToken(prefix)] : []
  }
  const tokens = new Set()
  for (const groups of owners) {
    const prefixes = GROUP_PREFIXES.get(groups) || []
    const matched = prefixes.find((p) => route === p || route.startsWith(p + '/'))
      || prefixes.find((p) => route.startsWith(p))
      || prefixes[0]
    if (matched) tokens.add(manualScopeToken(matched))
  }
  return [...tokens]
}

// 实际构建输出目录（vite build.outDir，可能被 --outDir 覆盖为批次目录），由 configResolved 捕获
let viteOutDir = resolve(DOCS_DIR, '.vitepress', 'dist')

/** 枚举站点内全部 markdown 页面（相对 docs/ 的路径，与 VitePress 的 pages 扫描规则一致）。 */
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

/**
 * 分批构建（BATCH_UNITS）：
 * 原子单元为「手册（docId）」或「无手册整仓」，每本手册绝不跨批次拆分。
 * 每批由 build_vitepress.py 计算好 BATCH_UNITS=<单元id,逗号分隔>（如 doc:doc_geapi,repo:ops-nn），
 * 这里等价于把不属于本批单元的所有页面加入 srcExclude 排除。
 * index.md / 404.md 恒保留（每批都渲染首页/404，产物一致，合并覆盖无差异）。
 */
function batchSrcExclude() {
  const unitsEnv = process.env.BATCH_UNITS
  if (unitsEnv === undefined) return []
  const keep = new Set(unitsEnv.split(',').map((s) => s.trim()).filter(Boolean))
  if (keep.size === 0) return []
  const units = batchUnits()
  const excluded = listMarkdownPages().filter((p) => {
    if (/^(index|404)\.md$/i.test(p)) return false // 顶层页恒保留
    const u = unitForPage(units, p)
    return !u || !keep.has(u.id) // 无单元（不属于任何手册/整仓）或非本批单元 → 排除
  })
  console.log(`[batch] BATCH_UNITS=${keep.size} 个单元：本批排除 ${excluded.length} 个页面`)
  return excluded
}

// 解析 pagefind 可执行文件（Windows/Linux/macOS，兼容嵌套与 npm 提升到顶层两种布局）
function pagefindBinaryPath() {
  const plat =
    process.platform === 'win32'
      ? process.arch === 'arm64' ? 'windows-arm64' : 'windows-x64'
      : process.platform === 'darwin'
        ? process.arch === 'arm64' ? 'darwin-arm64' : 'darwin-x64'
        : 'linux-x64'
  const exe = process.platform === 'win32' ? 'pagefind_extended.exe' : 'pagefind_extended'
  const roots = [
    resolve(import.meta.dirname, '..', '..', 'node_modules', 'pagefind', 'node_modules', '@pagefind'),
    resolve(import.meta.dirname, '..', '..', 'node_modules', '@pagefind'),
  ]
  for (const root of roots) {
    const p = resolve(root, plat, 'bin', exe)
    if (existsSync(p)) return p
  }
  return 'npx pagefind'
}

function sanitizeCannMarkdown(src) {
  if (!src) return src
  // 发布展示时忽略「整行仅为 HTML 注释」的注释行，避免残留行打断引用块或 HTML 块：
  // - 注释行缺少引用块前缀 ">"（如 `     <!-- npu="950" id1 -->`）且位于引用块行之间时，
  //   整行删除，使引用块保持连续渲染（与 gitcode 仓库页面展示一致）。
  // - 位于多行 HTML 块（如 <table>…</table>）内部的注释行也整行删除，避免空白行中断 HTML 块，
  //   导致后续行被当作缩进代码块解析。
  // - 相邻行均非引用块、且不在 HTML 块内（如普通段落之间）时保留为空白行，防止误合并上下两段正文。
  // - 引用块内带 ">" 前缀的注释行不在此处理，由下方正则仅剥离注释文本、保留 "> "。
  // - 围栏代码块内的注释行原样保留（须在行内代码保护之前执行，围栏标记尚未被替换）。
  {
    const lines = src.split('\n')
    const isCommentLine = (l) => /^\s*<!--[\s\S]*?-->\s*$/.test(l)
    const significant = lines.map((l) => l.trim() !== '' && !isCommentLine(l))
    const prevSig = new Array(lines.length)
    let last = -1
    for (let i = 0; i < lines.length; i++) {
      if (significant[i]) last = i
      prevSig[i] = last
    }
    const nextSig = new Array(lines.length)
    last = -1
    for (let i = lines.length - 1; i >= 0; i--) {
      if (significant[i]) last = i
      nextSig[i] = last
    }
    const out = []
    let inFence = false
    let inHtmlBlock = false
    for (let i = 0; i < lines.length; i++) {
      if (/^\s{0,3}(`{3,}|~{3,})/.test(lines[i])) inFence = !inFence
      if (inFence) {
        out.push(lines[i])
        continue
      }
      const s = lines[i].trimStart()
      if (s === '') {
        inHtmlBlock = false
        out.push(lines[i])
        continue
      }
      if (!isCommentLine(lines[i])) {
        // 跟踪多行 HTML 块（CommonMark type 6：自块级开标签起，到空行才结束，闭标签不提前结束）
        if (/^<(table|tbody|thead|tfoot|tr|td|th|div|p|ul|ol|li|dl|dt|dd|blockquote|section|article|aside|header|footer|nav|main|figure|figcaption|pre|h[1-6]|hr|form|fieldset|details|summary|iframe|video|audio)\b/i.test(s)) inHtmlBlock = true
        out.push(lines[i])
        continue
      }
      const p = prevSig[i]
      const nx = nextSig[i]
      const nearQuote =
        (p !== -1 && lines[p].trimStart().startsWith('>')) ||
        (nx !== -1 && lines[nx].trimStart().startsWith('>'))
      if (nearQuote || inHtmlBlock) continue // 整行删除：引用块保持连续 / 不中断 HTML 块
      out.push('') // 保留空白行，避免误合并段落
    }
    src = out.join('\n')
  }
  // 图注与配图在同一段落（markdown 无空行分隔，如 `**图 1**  标题` 后紧跟图片行）时，
  // 在图片行前补一个空行，让图片独立成段、换行显示在标题下方。
  // 判断依据：整行仅为图片（可顶格，也可位于列表项内带缩进，非行内图片）且图片行后是空行
  // （独立成段的配图），且图片行前一行为非空（与图注同段）。围栏代码块内不做处理。
  {
    const lines = src.split('\n')
    const isStandaloneImage = (l) => /^\s*!\[[^\]]*\]\([^)\s]+(?:\s+["'][^"']*["'])?\)\s*$/.test(l)
    const out = []
    let inFence = false
    for (let i = 0; i < lines.length; i++) {
      if (/^\s{0,3}(`{3,}|~{3,})/.test(lines[i])) inFence = !inFence
      if (!inFence && isStandaloneImage(lines[i])) {
        const prevBlank = i === 0 || lines[i - 1].trim() === ''
        const nextBlank = i + 1 >= lines.length || lines[i + 1].trim() === ''
        if (!prevBlank && nextBlank) out.push('') // 在图片前补空行，将图注与图片拆成两段
      }
      out.push(lines[i])
    }
    src = out.join('\n')
  }
  // 去除章节分隔的冗余 <br>：文档源常以独立的 <br> 行（或连续多个）
  // 作为上一节结尾与下一节标题之间的分隔，渲染后会在标题前堆出大段空白。
  // 仅当整行只有 <br> 标签、且其后（跳过空行/注释行）紧跟 <a id="..."></a> 锚点行或 markdown
  // 标题行时，判定为章节分隔符并整行删除；表格单元格内/围栏代码块内的 <br> 不受影响。
  {
    const lines = src.split('\n')
    const isBrOnly = (l) => /^(?:\s*<br\s*\/?>\s*)+$/i.test(l)
    const isAnchorOnly = (l) => /^\s{0,3}<a\s+(?:id|name)=["'][^"']*["'][^>]*>\s*<\/a>\s*$/i.test(l)
    const isHeading = (l) => /^\s{0,3}#{1,6}\s+/.test(l)
    const isCommentLine = (l) => /^\s*<!--[\s\S]*?-->\s*$/.test(l)
    const nextSignificant = (i) => {
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim() === '' || isCommentLine(lines[j]) || isBrOnly(lines[j])) continue
        return lines[j]
      }
      return null
    }
    const out = []
    let inFence = false
    for (let i = 0; i < lines.length; i++) {
      if (/^\s{0,3}(`{3,}|~{3,})/.test(lines[i])) inFence = !inFence
      if (!inFence && isBrOnly(lines[i])) {
        const nx = nextSignificant(i)
        if (nx && (isAnchorOnly(nx) || isHeading(nx))) continue // 章节分隔 <br>：整行删除
      }
      out.push(lines[i])
    }
    src = out.join('\n')
  }
  // 保护行内代码（反引号段）：其中的所有字符必须原样保留，不参与下方的
  // 标签剥离 / 注释移除 / 花括号转义等任何替换，全部替换完成后再还原。
  const codeSpans = []
  src = src.replace(/(`+)[^`\n]+?\1/g, (m) => {
    codeSpans.push(m)
    return `\u0000CANNSANITIZECODE${codeSpans.length - 1}\u0000`
  })
  // 保护行内/块级数学公式（$...$ / $$...$$），其中的花括号不参与下方花括号转义，
  // 避免表格等场景下 $\sqrt{1/2}$ 被转义为 &#123;1/2&#125; 导致渲染异常。
  // 复用 codeSpans 占位符，统一在末尾还原（须在行内代码保护之后执行）。
  src = src.replace(/\$\$[\s\S]*?\$\$|\$[^$\n\s][^$\n]*\$/g, (m) => {
    codeSpans.push(m)
    return `\u0000CANNSANITIZECODE${codeSpans.length - 1}\u0000`
  })
  src = src.replace(/<a\s+[^>]*?npu_parse_enabled\s*=\s*"[^"]*"[^>]*?>\s*<\/a>/gi, '')
  src = src.replace(/<(term|ph|__gm__|__ubuf__)\b[^>]*>([\s\S]*?)<\/\1>/gis, '$2')
  src = src.replace(/<\/?(term|ph|__gm__|__ubuf__)\b[^>]*>/gi, '')
  src = src.replace(/<\/?cann-filter\b[^>]*>/gi, '')
  src = src.replace(/<!--\s*npu\s*=\s*"[^"]*"\s+\w+\s*-->/gi, '')
  src = src.replace(/<!--\s*end\s+\w+\s*-->/gi, '')
  // 转义 markdown 中代码之外的花括号占位符，避免被 markdown-it 的 attrs 语法误解析：
  // - 表格单元格内的 {…} 会被误当作 td 属性（原有逻辑）；
  // - 整行仅由 {…} 构成的段落（如 {0,1,2,3,4,5,6,7}）会被当作 <p> 属性而丢失内容，
  //   需一并转义为实体。围栏代码块与行内代码已保护为占位符，不受影响。
  let inFence = false
  src = src
    .split('\n')
    .map((line) => {
      if (/^\s{0,3}(`{3,}|~{3,})/.test(line)) inFence = !inFence
      if (inFence) return line
      if (/^\|/.test(line) || /^\s*\{[^{}\n]*\}\s*$/.test(line)) {
        return line.replace(/\{([^{}\n]*)\}/g, '&#123;$1&#125;')
      }
      return line
    })
    .join('\n')
  src = src.replace(/\u0000CANNSANITIZECODE(\d+)\u0000/g, (_, i) => codeSpans[Number(i)])
  return src
}


function rawHtmlMdToHtml(html) {
  return html.replace(
    /(<a\b[^>]*?\bhref\s*=\s*["'])([^"']*?\.md)([#?][^"']*)?(["'][^>]*>)/gi,
    (match, pre, path, suffix, post) => {
      if (/^(?:https?:)?\/\//i.test(path) || /^[/#]/i.test(path) || /^(?:mailto|data):/i.test(path)) return match
      return pre + path.replace(/\.md$/i, '.html') + (suffix || '') + post
    }
  )
}

/** 转义可能被 Vue 当作插值表达式的 {{ }} 片段（code/pre 内除外） */
function escapeVueInterpolations(html) {
  return html.replace(
    /(<code\b[\s\S]*?<\/code>|<pre\b[\s\S]*?<\/pre>)|(\{\{[\s\S]*?\}\})/g,
    (match, codeBlock, templateExpr) => {
      if (codeBlock) return codeBlock
      return '<span v-pre>' + templateExpr + '</span>'
    }
  )
}

/**
 * 页面标题（h1）下方注入 GitCode 源文件跳转链接。
 * 经 VitePress rewrites（repos/ 层级剥离）后，env.relativePath 形如 <repo>/<path>，
 * 首段即仓库名，其余路径（docs/zh 等任意布局）原样追加到 gitcode blob 前缀后；
 * 顶层页（首页/404 等无仓库前缀）不注入。构建期注入，链接即该页面 .md 源文件。
 */
function gitCodeSourceHtml(relativePath) {
  const rel = String(relativePath || '').replace(/\\/g, '/')
  const m = rel.match(/^([^/]+)\/(.+)$/)
  if (!m) return ''
  const repo = m[1]
  const path = m[2].split('/').map(encodeURIComponent).join('/')
  const url = `https://gitcode.com/cann/${repo}/blob/master/${path}`
  return `<div class="gitcode-source" data-pagefind-ignore><a class="gitcode-source-link" href="${url}" target="_blank" rel="noopener noreferrer"><span class="gitcode-icon" aria-hidden="true">G</span><span class="gitcode-source-text">获取GitCode源文件</span></a></div>`
}

/** 转义渲染产物中「会被 Vue 模板编译器误判为标签开头的裸小于号」：
 * markdown-it 透传的原始 HTML 块（如 <table> 单元格）里的比较运算符（如 `labels[i]<V`）
 * 会原样保留为 <V，Vue 编译时把 <V 当作开标签，随后撞上后续 </li> 的 "/" 触发
 * "Illegal '/' in tags"。此处对以 <[a-zA-Z] 起头、且到下一个 "<"（或行尾/文档尾）之前
 * 都不出现 ">" 的片段判定为普通小于号，转义为 &lt;。
 * 正常 HTML 标签总是在同标签内先遇到 ">"，不会命中，因此不影响既有富文本/表格。 */
function escapeBareLessThan(html) {
  return html.replace(
    /<(?!\/|!|\?)([a-zA-Z][^<]*?)(?=<|$)/g,
    (m, rest) => (rest.indexOf('>') !== -1 ? m : '&lt;' + rest)
  )
}

/** 将每个 <table> 包裹进横向滚动容器（.vp-table-scroll）：
 *  窄表撑满整行、列宽自适应；宽表在此容器内横向滚动而不撑破正文列。
 *  在渲染产物上操作，markdown 语法表格与 Word 导出的原生 HTML 表格均可覆盖；
 *  代码块内/行内代码中的表格已转义为实体，不会被匹配。 */
function wrapTables(html) {
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (m) => `<div class="vp-table-scroll" tabindex="0">${m}</div>`)
}

/** 补齐未闭合的 HTML 标签并清理孤立的闭合标签（文档源码中常见富文本 HTML，Vue 编译器要求闭合） */
function balanceTags(html) {
  const VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
  ])
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)[^>]*>/g
  const stack = []
  const parts = []
  let lastIdx = 0
  let match
  while ((match = tagRegex.exec(html)) !== null) {
    const full = match[0]
    const tag = match[1].toLowerCase()
    const isClose = full.startsWith('</')
    const isSelfClose = full.endsWith('/>')
    const pos = match.index
    if (isClose) {
      if (stack.length > 0 && stack[stack.length - 1] === tag) {
        stack.pop()
      } else if (stack.includes(tag)) {
        let closeStr = ''
        while (stack.length > 0 && stack[stack.length - 1] !== tag) {
          closeStr += '</' + stack.pop() + '>'
        }
        stack.pop()
        parts.push(html.slice(lastIdx, pos))
        parts.push(closeStr)
        lastIdx = pos
      } else {
        // 孤立的闭合标签（无对应开标签）：直接丢弃，避免 Vue 编译报错
        parts.push(html.slice(lastIdx, pos))
        lastIdx = match.index + full.length
      }
    } else if (!isSelfClose && !VOID_TAGS.has(tag)) {
      stack.push(tag)
    }
  }
  parts.push(html.slice(lastIdx))
  if (stack.length > 0) {
    let closeStr = ''
    for (let i = stack.length - 1; i >= 0; i--) {
      closeStr += '</' + stack[i] + '>'
    }
    parts.push(closeStr)
  }
  return parts.join('')
}

const nav = [
  { text: '首页', link: '/' },
  ...homeData.categories
    .filter((c) => c.documents && c.documents.length > 0)
    .map((c) => ({
      text: c.name,
      items: c.documents.map((d) => ({ text: d.name, link: d.link })),
    })),
]

// 父节点页面自动索引：侧边栏中「有子节点且自身带链接」的条目，其页面正文替换为子节点索引。
// 由 sidebars.mjs（generate-sidebars.mjs 产物）推导，route（无 hash、去尾斜杠）-> { title, children }。
const childIndexMap = (() => {
  const map = new Map()
  const norm = (link) => String(link || '').split('#')[0].replace(/\/+$/, '')
  const visit = (items) => {
    for (const item of items || []) {
      if (item.link && item.items && item.items.length > 0) {
        const children = item.items
          .map((c) => (c.link ? { text: c.text, link: norm(c.link) } : null))
          .filter(Boolean)
        if (children.length > 0) map.set(norm(item.link), { title: item.text, children })
      }
      visit(item.items)
    }
  }
  for (const groups of Object.values(sidebars)) visit(groups)
  return map
})()

// 手册进来后直接展示第一个叶子节点。
const manualLeafRedirectMap = (() => {
  const map = new Map()
  const norm = (route) => String(route || '').split('#')[0].replace(/\/+$/, '')
  for (const [repo, entries] of Object.entries(TOC_MAP)) {
    for (const { toc } of entries || []) {
      const absToc = resolve(REPOS_DIR, repo, toc)
      if (!existsSync(absToc)) continue
      const siteRel = `repos/${repo}/${toc}`
      const leaf = firstLeafRoute(readFileSync(absToc, 'utf-8'), siteRel)
      if (!leaf) continue
      const tocRoute = toRoute(siteRel)
      if (norm(tocRoute) === norm(leaf)) continue // 防自跳转
      map.set(norm(tocRoute), leaf)
    }
  }
  return map
})()

// 跳转到父页面 → 路由到第一个叶子节点
function firstLeafOfItems(items) {
  for (const item of items || []) {
    if (item.items && item.items.length > 0) {
      const leaf = firstLeafOfItems(item.items)
      if (leaf) return leaf
    } else if (item.link) {
      return item.link
    }
  }
  return null
}
const parentFirstLeafMap = (() => {
  const map = new Map()
  const norm = (route) => String(route || '').split('#')[0].replace(/\/+$/, '')
  const visit = (items) => {
    for (const item of items || []) {
      if (item.link && item.items && item.items.length > 0) {
        const leaf = firstLeafOfItems(item.items)
        if (leaf && norm(leaf) !== norm(item.link)) map.set(norm(item.link), leaf)
      }
      visit(item.items)
    }
  }
  for (const groups of Object.values(sidebars)) visit(groups)
  return map
})()

// 统一的「父页面/TOC 页面 → 第一个叶子节点」映射：合并手册入口 TOC（manualLeafRedirectMap）
// 与侧边栏中带链接的父节点（parentFirstLeafMap），供页面重定向与内容链接改写共用。
const firstLeafRedirectMap = new Map([...manualLeafRedirectMap, ...parentFirstLeafMap])

/**
 * 把渲染产物中指向「父页面（章节索引页）」的站内链接改写为第一个叶子节点。
 */
function rewriteParentLinks(html, currentRoute) {
  if (firstLeafRedirectMap.size === 0 || !currentRoute) return html
  const norm = (route) => String(route || '').split('#')[0].replace(/\/+$/, '')
  const currentDir = posix.dirname(currentRoute)
  return html.replace(
    /(<a\b[^>]*?\bhref\s*=\s*["'])([^"']*)(["'][^>]*>)/gi,
    (match, pre, href, post) => {
      if (!href || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//') || href.startsWith('#')) {
        return match
      }
      const hi = href.search(/[#?]/)
      const pathPart = hi >= 0 ? href.slice(0, hi) : href
      const suffix = hi >= 0 ? href.slice(hi) : ''
      if (!pathPart) return match
      let abs
      if (pathPart.startsWith('/')) {
        abs = base && base !== '/' && pathPart.startsWith(base) ? pathPart.slice(base.length) : pathPart
        abs = '/' + abs.replace(/^\/+/, '')
      } else {
        abs = posix.normalize(posix.join(currentDir, pathPart))
      }
      const route = norm(abs.replace(/\.html?$/i, ''))
      const leaf = firstLeafRedirectMap.get(route)
      if (!leaf) return match
      let rel = posix.relative(currentDir, leaf)
      if (!rel.startsWith('.')) rel = './' + rel
      return pre + rel + '.html' + suffix + post
    }
  )
}

const enabledEnv = process.env.ENABLED_REPOS
const enabledSet = enabledEnv
  ? new Set(enabledEnv.split(',').map((s) => s.trim()).filter(Boolean))
  : null
let srcExclude = enabledSet
  ? LOCAL_REPOS.filter((r) => !enabledSet.has(r)).map((r) => `repos/${r}/**`)
  : []

// 全部 docId 集合（docs_home_config.yaml 的 documents）。
const allDocIds = new Set()
for (const cat of homeData.categories || []) {
  for (const d of cat.documents || []) allDocIds.add(d.id)
}

/** 按被排除的 docId 集合计算需加入 srcExclude 的目录/整仓 glob（TOC_MAP 为唯一事实来源）。
 *  某仓库下被排除的手册数量 == 该仓库全部手册数量则排除整仓，否则排除具体目录。 */
function docExcludeGlobs(excludedDocIds) {
  const excludedDirs = [] // 形如 repos/<repo>/docs/zh/<dir>
  const wholeRepos = []
  for (const [repo, entries] of Object.entries(TOC_MAP)) {
    const matched = (entries || []).filter((e) => e.docId && excludedDocIds.has(e.docId))
    if (matched.length === 0) continue
    if (matched.length === entries.length) {
      wholeRepos.push(repo)
    } else {
      for (const e of matched) {
        const dir = e.toc.split('/').slice(0, -1).join('/')
        excludedDirs.push(`repos/${repo}/${dir}`)
      }
    }
  }
  return wholeRepos.map((r) => `repos/${r}/**`).concat(excludedDirs.map((d) => `${d}/**`))
}

let docFiltered = false // 是否已应用手册级（docId）过滤，避免多套过滤叠加

// 精确过滤：INCLUDE_DOCS 指定保留的手册 docId（逗号分隔），其余手册一律排除。
// 优先级高于 INCLUDE_CATEGORIES / EXCLUDE_DOCS；未设置时回退到分类过滤。
const includeDocEnv = process.env.INCLUDE_DOCS
const includeDocSet = includeDocEnv
  ? new Set(includeDocEnv.split(',').map((s) => s.trim()).filter(Boolean))
  : null
if (includeDocSet && includeDocSet.size > 0) {
  docFiltered = true
  const excludedDocIds = new Set([...allDocIds].filter((id) => !includeDocSet.has(id)))
  const globs = docExcludeGlobs(excludedDocIds)
  // 未在 documents 中托管（TOC_MAP 无条目）的仓库不属于任何被保留的手册，一并排除，
  // 使 INCLUDE_DOCS 语义严格为「只构建指定手册」。
  const mappedRepos = new Set(Object.keys(TOC_MAP))
  globs.push(...LOCAL_REPOS.filter((r) => !mappedRepos.has(r)).map((r) => `repos/${r}/**`))
  srcExclude = srcExclude.concat(globs)
}

// 精确排除：EXCLUDE_DOCS 指定排除的手册 docId（逗号分隔），其余手册全部保留。
// 与 INCLUDE_DOCS / INCLUDE_CATEGORIES 互斥（分批构建「其余手册」一批时使用）。
const excludeDocEnv = process.env.EXCLUDE_DOCS
const excludeDocSet = excludeDocEnv
  ? new Set(excludeDocEnv.split(',').map((s) => s.trim()).filter(Boolean))
  : null
if (!docFiltered && excludeDocSet && excludeDocSet.size > 0) {
  docFiltered = true
  srcExclude = srcExclude.concat(docExcludeGlobs(excludeDocSet))
}

// 按分类过滤手册：INCLUDE_CATEGORIES 指定保留的分类（未设置 = 空集合，不限制 = 构建所有分类），
// 其余分类的手册通过 srcExclude 排除对应仓库/目录。
const includeCategoryEnv = process.env.INCLUDE_CATEGORIES
const includeCategorySet = includeCategoryEnv
  ? new Set(includeCategoryEnv.split(',').map((s) => s.trim()).filter(Boolean))
  : new Set()
if (!docFiltered && includeCategorySet.size > 0) {
  const includedDocIds = new Set()
  for (const cat of homeData.categories || []) {
    if (includeCategorySet.has(cat.id)) {
      for (const d of cat.documents || []) includedDocIds.add(d.id)
    }
  }
  const excludedDocIds = new Set([...allDocIds].filter((id) => !includedDocIds.has(id)))
  if (excludedDocIds.size > 0) {
    srcExclude = srcExclude.concat(docExcludeGlobs(excludedDocIds))
  }
}

// 分批构建：BATCH_UNITS 指定本批保留的手册原子单元（docId 手册 / 无手册整仓），
// 未命中本批单元的页面全部加入 srcExclude（见 batchSrcExclude）。与上述手册级过滤正交。
const batchExcludes = batchSrcExclude()
if (batchExcludes.length > 0) {
  srcExclude = srcExclude.concat(batchExcludes)
}

// 分批构建各批只渲染部分页面：跳过 pagefind 索引（索引在合并产物上统一重建），
// 但保留搜索 UI 与 pagefind.js 加载脚本，保证合并后的本地搜索可用。
const skipPagefindIndexing = process.env.PAGEFIND_SKIP_INDEXING === '1'

const outputRewrites = (id) => (id.startsWith('repos/') ? id.slice('repos/'.length) : id)

export default defineConfig({
  lang: 'zh-CN',
  // 取消暗色模式：始终使用浅色主题。
  appearance: false,
  base,
  rewrites: outputRewrites,
  title: homeData.banner.title || 'CANN开源文档',
  description: homeData.banner.description || '',
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}CANN-favicon.png` }],
    // 侧边栏索引（见 theme/client-sidebars.js）提前到解析 HTML 时与 JS 并行下载
    ['link', { rel: 'preload', href: `${base}sidebars.json`, as: 'fetch', crossorigin: 'anonymous' }],
  ],
  srcExclude,
  ignoreDeadLinks: true,
  lastUpdated: false,
  // 侧边栏改为客户端渲染：完整目录树由 generate-sidebars.mjs 输出为 /sidebars.json，
  // 客户端运行时 fetch 后注入 siteDataRef（见 theme/client-sidebars.js），构建产物不再烘焙。
  // 此处仅保留一个占位配置，使默认主题的 hasSidebar 恒为真、侧边栏容器正常渲染。
  metaChunk: true,

  markdown: {
    math: true,
    // 未指定语言类型的 ``` 代码块一律按纯文本渲染（仅保留代码块阴影容器，不高亮）
    defaultHighlightLang: 'txt',
    // 关闭标题悬停时显示的 # 锚点（仅去掉 permalink 符号，标题 id 保留）
    anchor: { permalink: false },
    config(md) {
      installMermaidFence(md)
      md.core.ruler.before('normalize', 'cann-sanitize', (state) => {
        state.src = sanitizeCannMarkdown(state.src)
      })
      const originalRender = md.render.bind(md)
      const originalRenderAsync = md.renderAsync ? md.renderAsync.bind(md) : null
      const renderFn = (src, env) => {
        let html = originalRender(src, env)
        html = escapeBareLessThan(html)
        html = rawHtmlMdToHtml(html)
        // 跳转改写：内容链接指向「带子节点的父页面」时，改到该父页面下的第一个叶子节点
        if (env && env.relativePath) {
          html = rewriteParentLinks(html, toRoute(env.relativePath))
        }
        if (html.includes('{{')) {
          html = escapeVueInterpolations(html)
        }
        if (/<(div|span|p|table|tr|td|th|ul|ol|li)\b/i.test(html)) {
          html = balanceTags(html)
          html = wrapTables(html)
        }
        // 为 `<a name="xxx"></a>` 锚点补充 id 属性：文档源普遍以 name 属性作页内跳转锚点，
        html = html.replace(/<a\s+name=(["'])([^"']*)\1([^>]*)><\/a>/gi, (m, q, val, rest) => {
          if (/\bid\s*=/i.test(rest)) return m
          return `<a name=${q}${val}${q} id="${val}"${rest}></a>`
        })
        // 空锚点段落去掉 <p> 包裹：文档中 `<a id="xxx"></a>` 单独成行会被 markdown-it 包成
        // <p>，在标题前叠加一整段的上下边距，放大留白。锚点 id 必须保留（供目录/站内链接跳转），
        // 仅拆掉外层 <p>，空 <a> 本身零尺寸、不占视觉空间。
        html = html.replace(/<p>\s*(<a\s+(?:id|name)=["'][^"']*["'][^>]*>\s*<\/a>\s*)+<\/p>/gi, '$1')
        // 页面标题（H1）内注入 GitCode 源文件跳转链接（见 gitCodeSourceHtml），
        // 使其与标题同处于 H1 banner 卡片内（链接位于标题下方/右侧的 banner 上）
        if (env && env.relativePath) {
          html = html.replace(/<\/h1>/i, (m) => gitCodeSourceHtml(env.relativePath) + m)
        }
        return html
      }
      md.render = (src, env) => renderFn(src, env)
      if (originalRenderAsync) {
        md.renderAsync = async (src, env) => renderFn(src, env)
      }
    },
  },

  // 页面渲染并行度（worker pool），可用 BUILD_CONCURRENCY 环境变量覆盖；默认 1（串行，省内存）
  buildConcurrency: process.env.BUILD_CONCURRENCY ? Number(process.env.BUILD_CONCURRENCY) : 1,

  vite: {
    build: { emptyOutDir: true },
    plugins: [
      {
        name: 'lift-sidebar-depth-limit',
        enforce: 'pre',
        transform(code, id) {
          if (!id.endsWith('VPSidebarItem.vue')) return
          const marker = 'v-if="depth < 5"'
          if (!code.includes(marker)) {
            console.warn('[lift-sidebar-depth-limit] VPSidebarItem.vue 未命中 depth<5 标记，'
              + '侧边栏第 6 层可能仍不渲染，请检查 vitepress 版本。')
            return
          }
          return code.replace(marker, 'v-if="depth < 6"')
        },
      },
      {
        name: 'placeholder-images',
        enforce: 'pre',
        resolveId(id, importer) {
          if (!importer || !/\.(png|jpg|jpeg|gif|svg|webp)$/i.test(id)) return
          let importerDir = resolve(importer, '..')
          if (importerDir.includes('?')) importerDir = importerDir.split('?')[0]
          const resolved = resolve(importerDir, id)
          if (!existsSync(resolved)) {
            return resolve(import.meta.dirname, 'theme', 'assets', 'placeholder.png')
          }
          return resolved
        },
      },
      {
        name: 'parent-child-index',
        enforce: 'pre',
        transform(code, id) {
          if (!id.endsWith('.md') || id.includes('?')) return
          const rel = relative(DOCS_DIR, id).replace(/\\/g, '/')
          if (rel.startsWith('..') || rel.startsWith('/')) return
          // 手册索引页/带子节点的父页面 → 第一个叶子节点：整页改写为客户端重定向
          // （首页卡片/顶部菜单已直接用叶子节点路由；内容链接由 rewriteParentLinks 直接改写）
          const norm = (route) => String(route || '').split('#')[0].replace(/\/+$/, '')
          const tocRoute = norm(toRoute(rel))
          const leaf = firstLeafRedirectMap.get(tocRoute)
          if (leaf) {
            // 保留 frontmatter（若有），正文替换为跳转说明；实际跳转在客户端执行（withBase 兼容子路径部署）
            let prefix = ''
            let body = code
            const fm = body.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)
            if (fm) {
              prefix = fm[0]
              body = body.slice(fm[0].length)
            }
            const h1 = body.match(/^#\s+(.+?)\s*$/m)
            const title = (h1 ? h1[1].trim() : '') || '跳转中'
            return `${prefix}# ${title}\n\n<script setup>\nimport { onMounted } from 'vue'\nimport { useRouter, withBase } from 'vitepress'\nconst router = useRouter()\nconst target = withBase(${JSON.stringify(leaf)})\nonMounted(() => router.go(target))\n</script>\n\n正在跳转到当前页面的第一个子页面，若未自动跳转请[点击此处](${leaf})。\n`
          }
          const entry = childIndexMap.get(toRoute(rel))
          if (!entry || entry.children.length === 0) return

          // 保留 frontmatter，正文替换为「标题 + 子节点索引」
          let prefix = ''
          let body = code
          const fm = body.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)
          if (fm) {
            prefix = fm[0]
            body = body.slice(fm[0].length)
          }
          const h1 = body.match(/^#\s+(.+?)\s*$/m)
          const title = (h1 ? h1[1].trim() : '') || entry.title
          const links = entry.children.map((c) => `- [${c.text}](${c.link})`).join('\n')
          return `${prefix}# ${title}\n\n${links}\n`
        },
      },
      {
        // 手册作用域：构建期给每页正文开头注入 <span data-pagefind-filter="manual:<token>">，
        // token = 该页所属手册（真正列出该页的侧边栏分组）的 manualScopeToken 编码。pagefind
        // 据此在查询时用 filters 只检索当前手册（见 theme/pagefind/Search.vue 的 buildSearchFilters）。
        // 与 parent-child-index 同层（enforce pre，.md 原始源码），frontmatter 必须保持在文件头部。
        name: 'pagefind-manual-filter',
        enforce: 'pre',
        transform(code, id) {
          if (!id.endsWith('.md') || id.includes('?')) return
          const rel = relative(DOCS_DIR, id).replace(/\\/g, '/')
          if (rel.startsWith('..') || rel.startsWith('/')) return
          if (code.includes('data-pagefind-filter="manual:')) return
          const tokens = manualTokensForRoute(toRoute(rel))
          if (tokens.length === 0) return
          // 用空 <div> + 后续空行：作为独立 HTML block（CommonMark type 6），零高度不产生
          // 额外间距，也不会被 markdown-it 包成 <p>（span 版会多出空段落）或吞掉后续标题。
          // 一个页面可能同时被多本手册列出：注入多个 filter，使其在这些手册的搜索中都可见。
          const tag = tokens
            .map((token) => `<div data-pagefind-filter="manual:${token}" aria-hidden="true"></div>`)
            .join('') + '\n\n'
          const fm = code.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)
          if (fm) return code.slice(0, fm[0].length) + tag + code.slice(fm[0].length)
          return tag + code
        },
      },
      ...(process.env.PAGEFIND_DISABLED === '1' ? [] : [pagefindPlugin({
        btnPlaceholder: '搜索文档',
        placeholder: '搜索文档标题与正文…',
        emptyText: '未找到结果',
        heading: '共 {{searchResult}} 条结果',
        forceLanguage: 'zh',
        customSearchQuery: chineseSearchOptimize,
        indexingCommand: skipPagefindIndexing
          // 分批构建各批只渲染部分页面：保留搜索 UI 与 pagefind.js 加载脚本，
          // 但跳过本批索引（各批不生成 pagefind 目录），索引在合并产物上统一重建。
          ? 'node -e "process.exit(0)"'
          : `"${pagefindBinaryPath()}" --site "${resolve(import.meta.dirname, 'dist')}" --exclude-selectors "div.aside, a.header-anchor" --force-language zh`,
      })]),
      ...(process.env.PAGEFIND_DISABLED === '1' ? [] : [{
        name: 'pagefind-search-component-override',
        config(cfg) {
          return {
            resolve: {
              alias: {
                './VPNavBarSearch.vue': resolve(import.meta.dirname, 'theme', 'pagefind', 'Search.vue'),
              },
            },
          }
        },
      }]),
      {
        name: 'copy-mermaid-browser-bundle',
        configResolved(config) {
          // 支持分批构建（--outDir）
          viteOutDir = config.build?.outDir ? resolve(config.build.outDir) : viteOutDir
        },
        closeBundle() {
          const src = resolve(import.meta.dirname, '..', '..', 'node_modules', 'mermaid', 'dist', 'mermaid.min.js')
          const dst = resolve(viteOutDir, 'assets', 'mermaid.min.js')
          copyFileSync(src, dst)
        },
      },
    ],
  },

  themeConfig: {
    nav,

    // 必须以 / 开头，withBase 才会拼接部署基路径，否则内页（嵌套目录）相对引用会 404。
    logo: '/CANNlogo.png',
    // 顶栏字标：Logo 右侧的 1px 竖分隔线之后显示（页面 <title> 仍取站点 title）。
    siteTitle: 'Docs',

    // 侧边栏占位：完整数据运行时加载（theme/client-sidebars.js），此处仅保一个空项，
    // 使默认主题 hasSidebar 恒为真、侧边栏容器与移动端菜单正常渲染。
    sidebar: { '/': [{ text: '', items: [] }] },

    outline: {
      level: 2,
      label: '本页内容',
    },

    search: {
      provider: 'pagefind',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
  },
})
