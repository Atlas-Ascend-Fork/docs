/**
 * 每仓 sidebar 的 TOC 入口映射：由 docs_home_config.yaml 的 documents[].url 推导。
 */
import { readFileSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { CONFIG_PATH, CANN_ROOT, parseGitcodeUrl, resolveLocalFile } from './doc-sources.mjs'

const config = parseYaml(readFileSync(CONFIG_PATH, 'utf-8'))

export const TOC_MAP = (() => {
  const map = {}
  for (const doc of config.documents || []) {
    if (!doc || typeof doc.url !== 'string') continue
    const parsed = parseGitcodeUrl(doc.url)
    if (!parsed) continue
    const abs = resolveLocalFile(parsed.repo, parsed.path, parsed.lang)
    if (!abs) continue
    const toc = relative(resolve(CANN_ROOT, parsed.repo), abs).replace(/\\/g, '/')
    if (!map[parsed.repo]) map[parsed.repo] = []
    map[parsed.repo].push({ label: doc.name, toc, docId: doc.id })
  }
  return map
})()
