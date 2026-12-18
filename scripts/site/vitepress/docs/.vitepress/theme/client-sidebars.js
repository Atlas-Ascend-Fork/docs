import { ref } from 'vue'
import { withBase } from 'vitepress'
import { siteDataRef } from 'vitepress/dist/client/app/data.js'

/** 已展开的侧边栏配置：{ 路由前缀: SidebarItem[] }，注入 themeConfig.sidebar 的形态 */
export const sidebarsData = ref(null)

let loadPromise = null

export function loadSidebars() {
  if (loadPromise) return loadPromise
  loadPromise = fetch(withBase('/sidebars.json'))
    .then((r) => {
      if (!r.ok) throw new Error(`加载侧边栏失败：HTTP ${r.status}`)
      return r.json()
    })
    .then((data) => {
      const expanded = {}
      const groups = data.groups || {}
      for (const [prefix, gid] of Object.entries(data.sidebars || {})) {
        expanded[prefix] = groups[gid] || []
      }
      sidebarsData.value = expanded
      injectSiteData(expanded)
      return data
    })
    .catch((err) => {
      loadPromise = null
      throw err
    })
  return loadPromise
}

/** 将展开的侧边栏注入 VitePress 的全局 site data（浅替换触发 theme 计算重算） */
function injectSiteData(expanded) {
  const sd = siteDataRef.value
  if (!sd) return
  const themeConfig = sd.themeConfig || {}
  siteDataRef.value = {
    ...sd,
    themeConfig: { ...themeConfig, sidebar: expanded },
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

/** 最长前缀匹配当前路由，返回命中的前缀 key（无匹配返回 null） */
function matchPrefix(route) {
  const data = sidebarsData.value
  if (!data) return null
  const keys = Object.keys(data).sort((a, b) => b.split('/').length - a.split('/').length)
  return keys.find((k) => route.startsWith(k)) || null
}

/** 当前路由对应手册的 sidebar groups（无匹配返回空数组） */
export function groupsForRoute(route) {
  const data = sidebarsData.value
  const key = matchPrefix(route)
  return key ? data[key] || [] : []
}

/** 路由归一化：去 hash、去尾斜杠（与构建期 config.mjs normalizeManualRoute 一致） */
function normRoute(route) {
  return String(route || '').split('#')[0].replace(/\/+$/, '') || '/'
}

/** 当前手册注册的全部路由前缀（按同一 groups 引用分组，用于外链判定）。
 *  页面归属以「侧边栏真正列出该页面」为准（与构建期 pagefind manual token 一致）：
 *  跨仓库引用的页面（如仅被「图融合和UB融合规则参考」列出的 ops-nn 下 *FusionPass 页面）
 *  归属到真正列出它的手册，而非其物理路径前缀所属手册；一页可被多本手册列出（取并集）。
 *  未匹配任何手册时回退到最长前缀推断。 */
export function prefixesForRoute(route) {
  const data = sidebarsData.value
  if (!data) return []
  const owners = new Set()
  const walk = (items, groups) => {
    for (const item of items || []) {
      if (item.link && normRoute(item.link) === route) owners.add(groups)
      if (item.items && item.items.length > 0) walk(item.items, groups)
    }
  }
  const seenGroups = new Set()
  for (const groups of Object.values(data)) {
    if (seenGroups.has(groups)) continue
    seenGroups.add(groups)
    walk(groups, groups)
  }
  if (owners.size > 0) {
    return Object.keys(data).filter((k) => owners.has(data[k]))
  }
  const key = matchPrefix(route)
  if (!key) return []
  const group = data[key]
  return Object.keys(data).filter((k) => data[k] === group)
}
