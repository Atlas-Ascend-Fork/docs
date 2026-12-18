/**
 * 文档中心共享配置：gitcode 仓库 → 本地目录 映射、URL 解析。
 * 以 docs/scripts/site/config/docs_home_config.yaml 为唯一事实来源。
 */
import { fileURLToPath } from 'node:url'
import { resolve, dirname, relative } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { parse as parseYaml } from 'yaml'

const __dirname = dirname(fileURLToPath(import.meta.url))
export const SITE_ROOT = resolve(__dirname, '..')
// CONFIG_PATH：站点主配置文件（手册分类/首页）。默认按工程相对位置推断，支持用 CONFIG_DIR 环境变量显式指定。
export const CONFIG_PATH = process.env.CONFIG_DIR
  ? resolve(process.env.CONFIG_DIR, 'docs_home_config.yaml')
  : resolve(__dirname, '..', '..', 'config', 'docs_home_config.yaml')
// SOURCES_CONFIG_PATH：文档源配置，托管仓库白名单以该文件为准（scan_all_repos / special_tar_repos / repo_dirs 键）。
export const SOURCES_CONFIG_PATH = process.env.CONFIG_DIR
  ? resolve(process.env.CONFIG_DIR, 'docs_sources_config.yaml')
  : resolve(__dirname, '..', '..', 'config', 'docs_sources_config.yaml')
// CANN_ROOT：各仓库的根目录，支持用 CANN_ROOT 环境变量显式指定。
export const CANN_ROOT = process.env.CANN_ROOT
  ? resolve(process.env.CANN_ROOT)
  : resolve(__dirname, '..', '..', '..', '..', '..')
export const DOCS_DIR = resolve(SITE_ROOT, 'docs')
export const REPOS_DIR = resolve(DOCS_DIR, 'repos')
export const HOME_DATA_PATH = resolve(DOCS_DIR, '.vitepress', 'home-data.mjs')
export const SIDEBARS_PATH = resolve(DOCS_DIR, '.vitepress', 'sidebars.mjs')

/** 同步/托管时排除的子目录（站点工程目录等） */
export const SYNC_EXCLUDE_DIRS = new Set(['vitepress', 'node_modules', '.vitepress', 'dist', '.git'])

/** 站点主配置（docs_home_config.yaml）——首页手册分类/相关文档的唯一事实来源 */
const HOME_CONFIG = (() => {
  try {
    return parseYaml(readFileSync(CONFIG_PATH, 'utf-8'))
  } catch (err) {
    throw new Error(`无法解析 ${CONFIG_PATH}：${err.message}`)
  }
})()

/** 文档源配置（docs_sources_config.yaml）——托管仓库白名单的唯一事实来源 */
const SOURCES_CONFIG = (() => {
  try {
    return parseYaml(readFileSync(SOURCES_CONFIG_PATH, 'utf-8'))
  } catch (err) {
    throw new Error(`无法解析 ${SOURCES_CONFIG_PATH}：${err.message}`)
  }
})()

/**
 * 解析 gitcode.com/cann/<repo>/blob/(master|main)/<path> 形式的 URL。
 * 返回 { repo, path, lang }；path 为相对仓库根的完整路径（不再假定 docs/zh|en 布局）；
 * lang 按路径前缀尽力判断，仅作参考。
 */
export function parseGitcodeUrl(url) {
  if (typeof url !== 'string') return null
  const m = url.match(/^https:\/\/gitcode\.com\/cann\/([^/]+)\/blob\/(?:master|main)\/(.+)$/i)
  if (!m) return null
  return { repo: m[1], path: m[2], lang: /^docs\/en\//i.test(m[2]) ? 'en' : 'zh' }
}

/**
 * 托管仓库白名单：由 docs_sources_config.yaml 推导（按出现顺序去重）。
 * 覆盖三类来源：scan_all_repos（全仓打包）、special_tar_repos（特殊清单打包）、
 * repo_dirs（指定目录打包）的仓库名。仓库本地未检出时，sync-repos 会跳过，
 * 链接解析会回退外部 gitcode URL，均安全。
 */
export const LOCAL_REPOS = (() => {
  const repos = []
  const add = (name) => {
    if (name && !repos.includes(name)) repos.push(name)
  }
  for (const r of SOURCES_CONFIG.scan_all_repos || []) add(r)
  for (const r of SOURCES_CONFIG.special_tar_repos || []) add(r)
  for (const r of Object.keys(SOURCES_CONFIG.repo_dirs || {})) add(r)
  return repos
})()

/** 本地是否托管该仓库 */
export function isHostedRepo(repo) {
  return LOCAL_REPOS.includes(repo)
}

/**
 * 解析配置 URL 对应的本地源文件绝对路径。
 * path 为相对仓库根的完整路径。
 * 返回 null 表示本地不存在（应回退外部链接）。
 */
export function resolveLocalFile(repo, path, lang = 'zh') {
  if (!isHostedRepo(repo)) return null
  const abs = resolve(CANN_ROOT, repo, path)
  return existsSync(abs) ? abs : null
}

/** 仓库内容相对 DOCS_DIR 的站点内路径（输出路由去掉 repos/ 层级，与 config.mjs 的 rewrites 一致） */
export function repoSiteRel(repo, rel) {
  return `${repo}/${rel}`.replace(/\\/g, '/')
}

/**
 * 根据 docs_home_config.yaml 的 url 计算站点路由与是否本地托管。
 * 返回 { link, hosted }；本地存在返回站内路由，否则回退外部 gitcode 链接。
 */
export function docRouteFromUrl(url) {
  const parsed = parseGitcodeUrl(url)
  if (!parsed) return { link: url, hosted: false }
  const abs = resolveLocalFile(parsed.repo, parsed.path, parsed.lang)
  if (!abs) return { link: url, hosted: false }
  const sourceRoot = resolve(CANN_ROOT, parsed.repo)
  const rel = relative(sourceRoot, abs).replace(/\\/g, '/')
  const syncedAbs = resolve(REPOS_DIR, parsed.repo, rel)
  if (!existsSync(syncedAbs)) return { link: url, hosted: false }
  const siteRel = repoSiteRel(parsed.repo, rel)
  let route = siteRel.replace(/\.md$/i, '')
  // VitePress 路由规则：index.md 可折叠为目录（省略 index）；README.md 保留文件名
  if (/(?:^|\/)(index)\.md$/i.test(siteRel)) {
    route = siteRel.replace(/\.md$/i, '').replace(/index$/i, '')
  }
  route = '/' + route.replace(/\/+$/g, '')
  return { link: route || '/', hosted: true }
}
