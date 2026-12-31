// Copyright (c) 2026 CANN contributors
// SPDX-License-Identifier: CANN-2.0

import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import test from 'node:test'
import { DOCS_DIR } from '../scripts/doc-sources.mjs'
import { parseToc } from '../scripts/parse-md-sidebar.mjs'

function menu(name) {
  return `- [${name}<a name="sub_menu"></a>](${name}.md)`
}

function build(t, source, child) {
  const root = mkdtempSync(join(DOCS_DIR, 'toc-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const current = join(root, 'main.md')
  writeFileSync(current, source)
  writeFileSync(join(root, 'child.md'), child)
  writeFileSync(join(root, 'leaf.md'), '# Leaf')
  return parseToc(source, relative(DOCS_DIR, current))
}

test('a direct self-reference is not expanded recursively', (t) => {
  const items = build(t, menu('main') + '\n- [Leaf](leaf.md)', '')
  assert.deepEqual(items.map((item) => item.text), ['Leaf'])
})

test('a cycle does not discard the remaining child entries', (t) => {
  const items = build(t, menu('child'), menu('main') + '\n- [Leaf](leaf.md)')
  assert.deepEqual(items[0].items.map((item) => item.text), ['Leaf'])
})

test('two independent references can both expand the same child', (t) => {
  const items = build(t, [menu('child'), menu('child')].join('\n'), '- [Leaf](leaf.md)')
  assert.deepEqual(items.map((item) => item.items[0].text), ['Leaf', 'Leaf'])
})
