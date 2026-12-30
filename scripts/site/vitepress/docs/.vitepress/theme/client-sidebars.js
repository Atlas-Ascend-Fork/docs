import { shallowRef } from 'vue'
import { withBase } from 'vitepress'
import { siteDataRef } from 'vitepress/dist/client/app/data.js'

/**
 * 侧边栏索引（/sidebars.json，几 KB，由 generate-sidebars.mjs 生成）：
 *   { groups: { 手册 gid: 目录树文件 }, sidebars: { 路由前缀: gid }, owners: { 路由: [gid] } }
 * 每本手册的完整目录树单独存于 sidebars/<gid>.json，运行时只拉取当前路由所属手册
 * （见 ensureSidebarForRoute），不再一次性加载全站目录树。索引就绪前为 null。
 */
let indexData = null
/** 索引中的路由前缀 key，按层级从深到浅排序（最长前缀优先），与构建期 config.mjs 一致 */
let sortedPrefixes = []
/** 手册 gid → 该手册在索引中注册的全部路由前缀 */
const prefixesByGid = new Map()

/** 已加载手册的侧边栏：{ 路由前缀: SidebarItem[] }（仅含按需加载过的手册），注入 themeConfig.sidebar 的形态 */
export const sidebarsData = shallowRef(null)

let indexPromise = null
/** 手册 gid → 目录树加载 Promise（每本手册整个会话只加载一次） */
const groupPromises = new Map()
/** 手册 gid → 已加载的目录树 */
const loadedGroups = new Map()

function fetchJson(path) {
  return fetch(withBase(path)).then((r) => {
    if (!r.ok) throw new Error(`加载侧边栏失败：HTTP ${r.status}（${path}）`)
    return r.json()
  })
}

/** 加载索引（整个会话仅一次） */
export function loadSidebars() {
  if (indexPromise) return indexPromise
  indexPromise = fetchJson('/sidebars.json')
    .then((data) => {
      indexData = data
      const sidebars = data.sidebars || {}
      sortedPrefixes = Object.keys(sidebars).sort((a, b) => b.split('/').length - a.split('/').length)
      for (const [prefix, gid] of Object.entries(sidebars)) {
        const list = prefixesByGid.get(gid)
        if (list) list.push(prefix)
        else prefixesByGid.set(gid, [prefix])
      }
      return data
    })
    .catch((err) => {
      indexPromise = null
      throw err
    })
  return indexPromise
}

/** 最长前缀匹配路由，返回命中的手册 gid（索引未就绪或无匹配返回 null） */
function gidForRoute(route) {
  if (!indexData) return null
  const key = sortedPrefixes.find((k) => route.startsWith(k))
  return key ? indexData.sidebars[key] : null
}

/** 加载某手册的目录树（每本手册仅一次），完成后把该手册注册的全部路由前缀指向同一 groups
 *  引用注入 sidebarsData / themeConfig.sidebar（与 VitePress 多前缀共享目录树的形态一致） */
function loadGroup(gid) {
  let promise = groupPromises.get(gid)
  if (promise) return promise
  const file = (indexData.groups || {})[gid]
  if (!file) return Promise.reject(new Error(`加载侧边栏失败：索引中无手册 ${gid} 的目录树文件`))
  promise = fetchJson(`/${file}`)
    .then((groups) => {
      loadedGroups.set(gid, groups)
      const data = { ...(sidebarsData.value || {}) }
      for (const prefix of prefixesByGid.get(gid) || []) data[prefix] = groups
      sidebarsData.value = data
      injectSiteData(data)
      return groups
    })
    .catch((err) => {
      groupPromises.delete(gid)
      throw err
    })
  groupPromises.set(gid, promise)
  return promise
}

/** 确保路由所属手册的目录树已加载：先取索引，再按最长前缀找到手册并拉取其 sidebars/<gid>.json。
 *  路由不属于任何手册（首页 / 未登记页面）或该手册已加载时，只等待索引就绪。 */
export function ensureSidebarForRoute(route) {
  return loadSidebars().then(() => {
    const gid = gidForRoute(route)
    return gid ? loadGroup(gid) : null
  })
}

/** 将已加载手册的侧边栏注入 VitePress 的全局 site data（浅替换触发 theme 计算重算） */
function injectSiteData(sidebar) {
  const sd = siteDataRef.value
  if (!sd) return
  const themeConfig = sd.themeConfig || {}
  siteDataRef.value = {
    ...sd,
    themeConfig: { ...themeConfig, sidebar },
  }
}

/** 站点内相对路径 → VitePress 干净路由（无 hash、去尾斜杠、index 折叠；与 parse-md-sidebar 的 toRoute 一致去掉 repos/ 前缀） */
export function routeOf(relativePath) {
  let route = String(relativePath || '').replace(/\\/g, '/')
  route = route.replace(/^repos\//, '')
  route = '/' + route.replace(/\.md$/i, '').replace(/\/+$/, '')
  route = route.replace(/(^|\/)index$/i, '$1') || '/'
  return route
}

/** 站内链接 href（含部署 base 与 .html，如 router 跳转回调给出的地址）→ 干净路由，形态与 routeOf 一致 */
export function routeFromHref(href) {
  const base = withBase('/')
  let path = String(href || '').split(/[?#]/)[0]
  if (path.startsWith(base)) path = '/' + path.slice(base.length)
  path = path.replace(/\.html$/i, '').replace(/(^|\/)index$/i, '$1')
  return path.replace(/\/+$/, '') || '/'
}

/** 当前路由对应手册的 sidebar groups（目录树未加载或无匹配返回空数组） */
export function groupsForRoute(route) {
  const gid = gidForRoute(route)
  return gid ? loadedGroups.get(gid) || [] : []
}

/** 当前手册注册的全部路由前缀（用于搜索作用域、外链判定、顶部栏目）。
 *  页面归属以「侧边栏真正列出该页的手册」为准（与构建期 pagefind manual token 一致）：
 *  跨仓库引用的页面（如仅被「图融合和UB融合规则参考」列出的 ops-nn 下 *FusionPass 页面）
 *  归属到真正列出它的手册，而非其物理路径前缀所属手册；一页可被多本手册列出（取并集）。
 *  归属关系由构建期登记在索引 owners 中（仅登记与最长前缀归属不一致的页面），无需加载目录树；
 *  索引未就绪或未匹配任何手册时返回空数组。 */
export function prefixesForRoute(route) {
  if (!indexData) return []
  const gid = gidForRoute(route)
  const gids = indexData.owners?.[route] || (gid ? [gid] : [])
  return gids.flatMap((g) => prefixesByGid.get(g) || [])
}
