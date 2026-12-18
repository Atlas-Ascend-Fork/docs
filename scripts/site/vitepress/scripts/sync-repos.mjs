/**
 * 把各 CANN 仓库中「docs_home_config.yaml 配置的主目录文件及其直接引用的 md/资源」
 * 同步进repos/ 目录。
 */
import { readFileSync, existsSync, rmSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs'
import { resolve, relative, sep, dirname } from 'node:path'
import { parse as parseYaml } from 'yaml'
import {
  CANN_ROOT,
  REPOS_DIR,
  LOCAL_REPOS,
  SYNC_EXCLUDE_DIRS,
  CONFIG_PATH,
  parseGitcodeUrl,
  resolveLocalFile,
} from './doc-sources.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const repoArg = args.find((a) => a.startsWith('--repo='))
const enabled = repoArg
  ? repoArg.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean)
  : LOCAL_REPOS

const CANN_ROOT_NORM = resolve(CANN_ROOT)

/** 行内链接：[text](url "title") 或图片 ![alt](url)，排除转义 \[ 与行内代码 */
const INLINE_LINK_RE = /(?<!\\)(!?)\[([^\[\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g
/** HTML 标签资源引用：src 属性（<img>/<video>/<audio>/<source>/<embed>/<iframe>/<script>） */
const HTML_SRC_RE = /<(?:img|video|audio|source|embed|iframe|script)\b[^>]*?\bsrc\s*=\s*(["'])([^"']+)\1/gi
/** HTML 标签链接引用：href 属性（<a>/<link>） */
const HTML_HREF_RE = /<(?:a|link)\b[^>]*?\bhref\s*=\s*(["'])([^"']+)\1/gi
const CODE_FENCE_RE = /^(```|~~~)/

function splitSuffix(url) {
  const i = url.indexOf('#')
  return i >= 0 ? url.slice(0, i) : url
}

/** 解析链接目标为本地绝对路径；非 CANN 链接 / 站外 / 不存在的返回 null */
function resolveHref(rawUrl, baseDir) {
  const url = splitSuffix(String(rawUrl || '').trim())
  if (!url) return null
  if (/^https?:\/\//i.test(url)) {
    const parsed = parseGitcodeUrl(url)
    if (!parsed) return null
    return resolveLocalFile(parsed.repo, parsed.path, parsed.lang)
  }
  if (url.startsWith('#') || url.startsWith('/') || url.startsWith('mailto:') || url.startsWith('data:')) return null
  const abs = resolve(baseDir, decodeURI(url))
  if (!abs.startsWith(CANN_ROOT_NORM + sep) && abs !== CANN_ROOT_NORM) return null
  return existsSync(abs) ? abs : null
}

/** 遍历文件内全部链接目标（跳过代码围栏、行内代码、HTML 注释） */
function iterLinkTargets(absPath) {
  const targets = []
  const lines = readFileSync(absPath, 'utf-8').split('\n')
  let inFence = false
  let inComment = false
  let codeSeq = 0
  const baseDir = dirname(absPath)
  for (const line of lines) {
    const s = line.trim()
    if (inFence) {
      if (CODE_FENCE_RE.test(s)) inFence = false
      continue
    }
    if (CODE_FENCE_RE.test(s)) {
      inFence = true
      continue
    }
    if (inComment) {
      if (s.includes('-->')) inComment = false
      continue
    }
    // 行内 HTML 注释（如链接行尾的 <!-- end idX -->）只剥去注释段，不影响行内链接扫描；
    // 仅当整行剥净后为空，或处于跨行注释中时才跳过。
    let scan = line
    while (scan.includes('<!--')) {
      const ci = scan.indexOf('<!--')
      const ce = scan.indexOf('-->', ci + 4)
      if (ce < 0) {
        inComment = true
        scan = scan.slice(0, ci)
        break
      }
      scan = scan.slice(0, ci) + scan.slice(ce + 3)
    }
    if (scan.trim() === '') continue
    const masked = scan.replace(/`[^`]*`/g, () => `\u0000${codeSeq++}\u0000`)
    for (const m of masked.matchAll(INLINE_LINK_RE)) {
      const target = resolveHref(m[3], baseDir)
      if (target) targets.push({ target, isImage: m[1] === '!' })
    }
    // HTML 标签中的资源/链接（Markdown 行内链接正则覆盖不到，如 <img src="...">）
    for (const m of masked.matchAll(HTML_SRC_RE)) {
      const target = resolveHref(m[2], baseDir)
      if (target) targets.push({ target, isImage: true })
    }
    for (const m of masked.matchAll(HTML_HREF_RE)) {
      const target = resolveHref(m[2], baseDir)
      if (target) targets.push({ target, isImage: false })
    }
  }
  return targets
}

function repoOf(absPath) {
  return relative(CANN_ROOT_NORM, absPath).split(sep)[0]
}

function relFromRepoRoot(absPath) {
  return relative(resolve(CANN_ROOT_NORM, repoOf(absPath)), absPath).replace(/\\/g, '/')
}

/**
 * 收集发布集合：主目录文件（YAML documents[].url 指向）+ 其直接引用的 md 与图片资源。
 * 与 process_menu_links.py 的 build_manual_set 对齐：不递归页面内的 md 链接。
 */
function collectManualSet() {
  const config = parseYaml(readFileSync(CONFIG_PATH, 'utf-8'))
  const mainFiles = []
  for (const doc of config.documents || []) {
    if (!doc || typeof doc.url !== 'string') continue
    const parsed = parseGitcodeUrl(doc.url)
    if (!parsed) continue
    const abs = resolveLocalFile(parsed.repo, parsed.path, parsed.lang)
    if (!abs) {
      console.log(`[warn] 主目录文件本地不存在（回退外部链接）: ${doc.url}`)
      continue
    }
    mainFiles.push(abs)
  }

  const md = new Map()      // abs -> 仓库根相对路径
  const assets = new Map()  // abs -> 仓库根相对路径

  for (const f of mainFiles) {
    if (!md.has(f)) md.set(f, relFromRepoRoot(f))
  }
  for (const f of mainFiles) {
    for (const { target, isImage } of iterLinkTargets(f)) {
      if (isImage || !/\.md$/i.test(target)) {
        if (!assets.has(target)) assets.set(target, relFromRepoRoot(target))
      } else if (!md.has(target)) {
        md.set(target, relFromRepoRoot(target))
      }
    }
  }
  // 已收录页面的图片/资源（不递归页面的 md 链接）
  for (const f of md.keys()) {
    for (const { target, isImage } of iterLinkTargets(f)) {
      if (isImage || !/\.md$/i.test(target)) {
        if (!assets.has(target)) assets.set(target, relFromRepoRoot(target))
      }
    }
  }
  return { md, assets, mainFiles }
}

const { md, assets, mainFiles } = collectManualSet()

function syncRepo(repo, files) {
  if (files.length === 0) return
  const dstRoot = resolve(REPOS_DIR, repo)
  if (dryRun) {
    console.log(`[dry-run] ${repo}: ${files.length} 文件 -> ${dstRoot}`)
    return
  }
  rmSync(dstRoot, { recursive: true, force: true })
  mkdirSync(dstRoot, { recursive: true })
  for (const [abs, rel] of files) {
    if (SYNC_EXCLUDE_DIRS.has(rel.split('/')[0])) continue
    const dst = resolve(dstRoot, rel)
    mkdirSync(dirname(dst), { recursive: true })
    copyFileSync(abs, dst)
  }
}

let totalFiles = 0
for (const repo of enabled) {
  const files = []
  for (const [abs, rel] of md) if (repoOf(abs) === repo) files.push([abs, rel])
  for (const [abs, rel] of assets) if (repoOf(abs) === repo) files.push([abs, rel])
  try {
    syncRepo(repo, files)
    totalFiles += files.length
  } catch (error) {
    console.error(`[error] ${repo}: ${error.message}`)
  }
}

// 清理不再托管的仓库目录（已从 LOCAL_REPOS / YAML 移除的仓库），避免残留页面被构建
if (existsSync(REPOS_DIR)) {
  for (const r of readdirSync(REPOS_DIR)) {
    if (LOCAL_REPOS.includes(r)) continue
    const stale = resolve(REPOS_DIR, r)
    if (dryRun) {
      console.log(`[dry-run] 清理过期仓库目录: ${r}`)
    } else {
      rmSync(stale, { recursive: true, force: true })
      console.log(`[clean] 过期仓库目录已删除: ${r}`)
    }
  }
}

console.log(
  `manual set: ${mainFiles.length} 主目录文件, ${md.size} md, ${assets.size} 资源; 同步 ${enabled.length} 仓, ${totalFiles} 文件`
)
console.log(`Done. repos synced to ${REPOS_DIR}`)
