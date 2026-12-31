#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Copyright (c) 2026 Huawei Technologies Co., Ltd.
# This program is free software, you can redistribute it and/or modify it under the terms and conditions of
# CANN Open Software License Agreement Version 2.0 (the "License").
# Please refer to the License for details. You may not use this file except in compliance with the License.
# THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED,
# INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT, MERCHANTABILITY, OR FITNESS FOR A PARTICULAR PURPOSE.
# See LICENSE in the root of the software repository for the full text of the License.
"""
build_vitepress.py
CANN 开源文档中心 VitePress 构建脚本（链接预处理 + prep + 全量/子集构建 + 可选本地预览），注意本构建脚本依赖docs_sources_config.yaml中配置的仓库文件已存在于构建工程本地。

封装完整流程：
  1. 执行 process_menu_links.py（sub_menu 合并、链接改写、可达性校验）
  2. sync-repos（按 docs_home_config.yaml 主目录文件的引用集同步）-> generate-sidebars -> generate-home
  3. vitepress build
  支持仓库子集构建、跳过 pagefind 索引、通过 BUILD_CONCURRENCY 调节页面级并行渲染。

用法：
  python build_vitepress.py                       # 全量构建（等同 npm run docs:build）
  python build_vitepress.py --parallel 2          # 2 并发构建（页面级多线程并行，建议 1~4）
  python build_vitepress.py --repo hixl,oam-tools --no-pagefind   # 子集构建，跳过 pagefind
  python build_vitepress.py --preview             # 构建完成后本地预览
  python build_vitepress.py --heap-gb 24          # 堆上限调至 24GB（大文档站建议调大）
  python build_vitepress.py --base-path /cann/docs/  # 子路径部署

分批构建（绕开单进程构建万级页面的内存瓶颈）：
  python build_vitepress.py --batch 10 --parallel 2  # 全站按手册原子单元均分N批构建（一本手册绝不跨批）
  python build_vitepress.py --batch-docs doc_ascendcopdev,doc_ascendcapi   # 指定手册单独构建一批（Ascend C 算子开发 + Ascend C API），其余手册作为另一批。
  python build_vitepress.py --batch 8 --no-merge  # 只构建各批，不合并（用于排查/并行）
  python build_vitepress.py --merge-only          # 只合并已有的 dist.batch.*，不重新构建

参数说明：
  --repo      构建仓库子集，逗号分隔，如 hixl,oam-tools；缺省 = 全量（YAML 托管仓库）
  --parallel  页面渲染并发数（vitepress buildConcurrency），>0 时多线程并行；0 = 配置默认(1)
  --batch N   分批构建：按手册原子单元（docId 手册 / 无手册整仓）自动均分 N 批
  --batch-docs IDS  按手册分批：指定单独构建一批的 docId（逗号分隔），其余手册另一批；与 --batch 互斥
  --no-merge  分批构建后不合并产物（保留各 dist.batch.*）
  --merge-only  只合并已有的 dist.batch.* 批次产物，不重新构建
  --no-pagefind  跳过 pagefind 全文检索索引（分批模式下为跳过合并后重建索引）；
                 未指定时自动探测 pagefind 二进制，不可用（如下载损坏）则自动跳过
  --base-path  部署子路径（vite base），如 /org/cann/docs/（gitcode.com/org/cann/docs 场景）；
               缺省站点根 '/'，产物与现有本地部署一致
  --skip-prep  跳过同步/侧边栏/首页生成（内容未变化时复用已生成的 repos/）
  --skip-build 只执行 prep 生成步骤，不构建
  --preview    构建完成后启动本地预览服务（npm run docs:preview）
  --heap-gb    node 堆上限（GB），默认 14，与 package.json 中 docs:build 一致；
               直接 npx vitepress build 不带此参数时默认堆只有约 2~4GB，万级 md 页必 OOM

构建失败自动重试：
  首次按原始配置（--heap-gb / pagefind 开关）构建；失败时依次自动尝试
  ① 跳过 pagefind 索引（pagefind 对 1 万+ 页建索引极耗内存）、② 堆上限翻倍、
  ③ 堆上限翻倍并跳过 pagefind（默认堆 <32GB 时）。堆翻倍及之后的兜底方案
  并发固定为 1（串行渲染最省内存），无需手动干预。退出码 134/137 判定为堆内存不足。
  构建前会用 node 探测运行架构与物理内存：32 位 Node（堆上限超过约 2GB 不生效）
  或堆上限 >= 物理内存时给出告警。

"""
import argparse
import datetime
import glob
import json
import os
import shutil
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SITE_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, os.pardir))
VITE_DIR = os.path.join(SITE_ROOT, 'vitepress')
DOCS_DIR = os.path.join(VITE_DIR, 'docs')
DIST_DIR = os.path.join(DOCS_DIR, '.vitepress', 'dist')
PROCESS_LINKS = os.path.join(SCRIPT_DIR, 'process_menu_links.py')

WEB_CONFIG_MIME_MAPS = [
    ('.pf_meta', 'application/octet-stream'),
    ('.pf_index', 'application/octet-stream'),
    ('.pf_filter', 'application/octet-stream'),
    ('.pf_fragment', 'application/octet-stream'),
    ('.pagefind', 'application/octet-stream'),
    ('.wasm', 'application/wasm'),
]


def normalize_base_path(raw):
    p = str(raw or '').strip()
    if not p:
        return ''
    if not p.startswith('/'):
        p = '/' + p
    if not p.endswith('/'):
        p += '/'
    return p


def resolve_cmd(cmd):
    if os.name != 'nt':
        return list(cmd)
    first = cmd[0]
    if '.' in first or os.sep in first:
        return list(cmd)
    found = shutil.which(first)
    return [found or first] + list(cmd[1:])


def preview_env(args):
    env = {}
    if getattr(args, 'base_path', ''):
        env['BASE_PATH'] = normalize_base_path(args.base_path)
    return env


def run(cmd, cwd, env=None):
    resolved = resolve_cmd(cmd)
    print(f'[cmd] {resolved}')
    merged = dict(os.environ)
    if env:
        merged.update(env)
    res = subprocess.run(resolved, cwd=cwd, env=merged)
    if res.returncode != 0:
        print(f'[cmd] 退出码 {res.returncode}：{resolved}')
        raise SystemExit(res.returncode)
    return res


def elapsed(start_time):
    """打印构建结束时间戳与总耗时。"""
    end = datetime.datetime.now()
    print(f'[time] 构建结束：{end.strftime("%Y-%m-%d %H:%M:%S")}，总耗时 {(end - start_time).total_seconds():.1f} 秒')
    return end


def pagefind_binary():
    system = sys.platform
    machine = os.environ.get('PROCESSOR_ARCHITECTURE', '').lower()
    if system == 'win32':
        plat = 'windows-x64' if machine.startswith('amd64') else 'windows-arm64'
        exe = 'pagefind_extended.exe'
    elif system == 'darwin':
        plat = 'darwin-arm64' if 'arm' in machine else 'darwin-x64'
        exe = 'pagefind_extended'
    else:
        plat = 'linux-x64'
        exe = 'pagefind_extended'
    prefixes = [
        os.path.join(VITE_DIR, 'node_modules', 'pagefind', 'node_modules', '@pagefind'),
        os.path.join(VITE_DIR, 'node_modules', '@pagefind'),
    ]
    for prefix in prefixes:
        p = os.path.join(prefix, plat, 'bin', exe)
        if os.path.isfile(p):
            return p
    return None


def pagefind_usable():
    bin_path = pagefind_binary()
    if bin_path is not None:
        try:
            res = subprocess.run([bin_path, '--version'], capture_output=True, timeout=20)
            return res.returncode == 0
        except (OSError, subprocess.SubprocessError):
            return False
    # config.mjs 找不到平台二进制时会回退 'npx pagefind'，这里做相同探测
    try:
        res = subprocess.run(resolve_cmd(['npx', 'pagefind', '--version']), capture_output=True, timeout=30)
        return res.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def vitepress_build_cmd(out_dir=None):
    cmd = ['npx', 'vitepress', 'build', 'docs']
    if out_dir:
        cmd += ['--outDir', out_dir]
    return cmd


def doc_repos_for(ids):
    code = (
        "import('./scripts/toc-map.mjs').then(m => {"
        "  const ids = new Set((process.env.BATCH_DOCS_IDS || '').split(','));"
        "  const repos = [];"
        "  for (const [repo, entries] of Object.entries(m.TOC_MAP)) {"
        "    if ((entries || []).some(e => e.docId && ids.has(e.docId))) repos.push(repo);"
        "  }"
        "  console.log(JSON.stringify(repos));"
        "}).catch(e => { console.error(e.message); process.exit(1); })"
    )
    env = dict(os.environ)
    env['BATCH_DOCS_IDS'] = ids
    res = subprocess.run(resolve_cmd(['node', '-e', code]), cwd=VITE_DIR,
                         capture_output=True, text=True, timeout=60, env=env)
    if res.returncode != 0:
        raise SystemExit(f'解析 docId→仓库失败：{res.stderr.strip()}')
    return [r for r in json.loads(res.stdout.strip()) if r]


def repo_page_counts():
    counts = {}
    repos_dir = os.path.join(DOCS_DIR, 'repos')
    if not os.path.isdir(repos_dir):
        return counts
    for repo in os.listdir(repos_dir):
        rdir = os.path.join(repos_dir, repo)
        if not os.path.isdir(rdir):
            continue
        n = 0
        for root, _dirs, files in os.walk(rdir):
            for f in files:
                if f.lower().endswith('.md'):
                    n += 1
        counts[repo] = n
    return counts


def partition_repos(repos_with_counts, k):
    groups = [[] for _ in range(k)]
    loads = [0] * k
    for repo, cnt in sorted(repos_with_counts.items(), key=lambda kv: -kv[1]):
        i = loads.index(min(loads))
        groups[i].append(repo)
        loads[i] += cnt
    return [g for g in groups if g]


def batch_units_with_counts():
    """通过 node 读取「手册原子单元 + 页数」：[{id, count}]（仅 count>0）。

    单元 = 手册（docId，页面范围为其 toc 目录）或 无手册整仓。一本手册绝不被拆分。
    """
    code = (
        "import('./scripts/batch-units.mjs').then(m => {"
        "  console.log(JSON.stringify(m.batchUnitCounts()));"
        "}).catch(e => { console.error(e.message); process.exit(1); })"
    )
    res = subprocess.run(resolve_cmd(['node', '-e', code]), cwd=VITE_DIR,
                         capture_output=True, text=True, timeout=60)
    if res.returncode != 0:
        raise SystemExit(f'解析手册单元失败：{res.stderr.strip()}')
    try:
        return [(u['id'], int(u['count'])) for u in json.loads(res.stdout.strip())]
    except (ValueError, KeyError, TypeError) as e:
        raise SystemExit(f'解析手册单元输出非法：{res.stdout.strip()}（{e}）')


def partition_units(units_with_counts, k):
    """按页数贪心均分手册原子单元（与 partition_repos 同思路），返回每批的单元 id 列表。"""
    groups = [[] for _ in range(k)]
    loads = [0] * k
    for uid, cnt in sorted(units_with_counts, key=lambda uc: -uc[1]):
        i = loads.index(min(loads))
        groups[i].append(uid)
        loads[i] += cnt
    return [g for g in groups if g]


def batch_plan(args):
    """生成批次构建计划：[{'outdir': <相对 vitepress 根>, 'env': {...}}]。

    --batch N     ：按手册原子单元自动均分 N 批（一本手册绝不跨批）。config.mjs 依据
                    BATCH_UNITS 把不属于本批单元的页面 srcExclude 掉，仅影响渲染。
    --batch-docs  ：指定手册 docId 单独构建一批（所在仓库 ENABLED_REPOS 保留），其余手册
                    按仓库拆分 `--rest-batches` 批（默认 1 批）。仅影响渲染，docs/repos/
                    下仓库内容全部保留。
    """
    if args.batch:
        n = args.batch
        if n < 2:
            raise SystemExit('--batch 需 >= 2（=1 与全量构建无异，直接全量即可）')
        units = batch_units_with_counts()
        if len(units) < n:
            print(f'[batch] [warn] 手册原子单元仅 {len(units)} 个 < --batch {n}，按 {len(units)} 批构建')
            n = len(units)
        groups = partition_units(units, n)
        return [
            {'outdir': f'dist.batch.{i}',
             'env': {'BATCH_UNITS': ','.join(group)}}
            for i, group in enumerate(groups)
        ]
    ids = args.batch_docs
    doc_repos = doc_repos_for(ids)
    if not doc_repos:
        raise SystemExit(f'--batch-docs 指定的 docId 未映射到任何仓库：{ids}')
    rest = {r: c for r, c in repo_page_counts().items() if r not in doc_repos}
    k = max(1, args.rest_batches)
    plan = [{'outdir': 'dist.batch.0', 'env': {'ENABLED_REPOS': ','.join(doc_repos)}}]
    for i, group in enumerate(partition_repos(rest, k), start=1):
        plan.append({'outdir': f'dist.batch.{i}', 'env': {'ENABLED_REPOS': ','.join(group)}})
    return plan


def split_batch_env(batch_env, factor):
    """把按手册划分的批次（BATCH_UNITS 单元列表）再均分 factor 份（单元不拆分）。

    原批覆盖的单元集合不变，只是把单元列表按负载分摊到 factor 个子批；
    每份页数约为原批的 1/factor（config.mjs 的 batchSrcExclude 按单元判定，无需改 config）。
    """
    units = [u for u in batch_env.get('BATCH_UNITS', '').split(',') if u]
    k = min(factor, len(units))
    groups = [[] for _ in range(k)]
    for i, uid in enumerate(units):
        groups[i % k].append(uid)
    return [
        {**batch_env, 'BATCH_UNITS': ','.join(g)}
        for g in groups if g
    ]


def build_batch(args, out_dir, batch_env, heap_mb, concurrency, heap_cap_mb, depth=0):
    attempt_env = dict(batch_env)
    # 批构建跳过本批索引（PAGEFIND_SKIP_INDEXING）；--no-pagefind 或二进制不可用时整体禁用搜索（含 UI）。
    if getattr(args, 'no_pagefind', False) or not pagefind_usable():
        attempt_env['PAGEFIND_DISABLED'] = '1'
    else:
        attempt_env['PAGEFIND_SKIP_INDEXING'] = '1'
    attempt_env['NODE_OPTIONS'] = f'--max-old-space-size={heap_mb}'
    if getattr(args, 'base_path', ''):
        attempt_env['BASE_PATH'] = normalize_base_path(args.base_path)
    if concurrency > 0:
        attempt_env['BUILD_CONCURRENCY'] = str(concurrency)
    else:
        attempt_env.pop('BUILD_CONCURRENCY', None)
    splittable = bool(batch_env.get('BATCH_UNITS')) and ',' in batch_env['BATCH_UNITS']
    while True:
        tag = f'堆 {heap_mb // 1024}GB' + (f'，并发 {concurrency}' if concurrency > 0 else '，并发默认(1)')
        if depth > 0:
            tag += f'（拆分第 {depth} 层）'
        print(f'[batch] vitepress build → {out_dir}（{tag}，本批跳过 pagefind 索引，合并后统一重建）')
        try:
            run(vitepress_build_cmd(out_dir), VITE_DIR, attempt_env)
            return
        except SystemExit as e:
            code = e.code if isinstance(e.code, int) else 1
            if code not in (134, 137):
                raise SystemExit(f'[batch] vitepress build 失败（exit={code}）：{out_dir}')
            # ① 仍有并发，先回落 1 重试（最省内存）
            if concurrency > 1:
                concurrency = 1
                attempt_env['BUILD_CONCURRENCY'] = '1'
                print(f'[batch] [warn] 批构建堆内存不足（exit={code}），并发回落 1 重试...')
                continue
            # ② 堆还能翻倍且未达上限
            next_heap = min(heap_mb * 2, heap_cap_mb)
            if next_heap > heap_mb:
                heap_mb = next_heap
                attempt_env['NODE_OPTIONS'] = f'--max-old-space-size={heap_mb}'
                print(f'[batch] [warn] 批构建堆内存不足（exit={code}），堆上限增至 {heap_mb // 1024}GB 重试...')
                continue
            # ③ 堆已到上限仍 OOM：把本批均分 2 份（二进制拆分，最多 depth<=2 层=4 份叶子）
            if splittable and depth < 2:
                sub_envs = split_batch_env(batch_env, 2)
                print(f'[batch] [warn] 批构建仍堆内存不足（exit={code}，堆已达上限 {heap_mb // 1024}GB），'
                      f'把本批均分 2 份分别构建后合并...')
                sub_dirs = []
                for sub_idx, env in enumerate(sub_envs):
                    sub_dir = f'{out_dir}.sub{sub_idx}'
                    sub_dirs.append(os.path.join(VITE_DIR, sub_dir))
                    try:
                        build_batch(args, sub_dir, env, heap_mb, concurrency, heap_cap_mb, depth + 1)
                    except SystemExit:
                        raise SystemExit(
                            f'[batch] vitepress build 失败（exit={code}）：{out_dir}（拆分后仍失败）')
                merge_batches(sub_dirs, os.path.join(VITE_DIR, out_dir), False)
                for sd in sub_dirs:
                    if os.path.isdir(sd):
                        rmtree_retry(sd)
                print(f'[batch] 拆分构建完成并合并回 {out_dir}')
                return
            raise SystemExit(f'[batch] vitepress build 失败（exit={code}）：{out_dir}')


def _lp(path):
    if sys.platform == 'win32' and len(path) > 259:
        if path.startswith('\\\\?\\'):
            return path
        if path.startswith('\\\\'):
            return '\\\\?\\UNC\\' + path.lstrip('\\\\')
        return '\\\\?\\' + path
    return path


def _lpx(path):
    if os.name != 'nt':
        return path
    if path.startswith('\\\\?\\'):
        return path
    if path.startswith('\\\\'):
        return '\\\\?\\UNC\\' + path.lstrip('\\\\')
    return '\\\\?\\' + path


def copytree_long(src, dst):
    src, dst = _lpx(src), _lpx(dst)
    os.makedirs(dst, exist_ok=True)
    for entry in os.listdir(src):
        s = os.path.join(src, entry)
        d = os.path.join(dst, entry)
        if os.path.isdir(s):
            copytree_long(s, d)
        else:
            shutil.copy2(s, d)


def kill_stale_servers(vite_dir):
    if os.name != 'nt':
        return
    ps_script = (
        "$needle = [regex]::Escape($env:VITE_DIR); "
        "$self = $PID; "
        "Get-CimInstance Win32_Process | Where-Object { "
        "$_.CommandLine -and $_.ProcessId -ne $self -and "
        "$_.CommandLine -match $needle -and "
        "$_.CommandLine -match 'preview|serve|pagefind|vitepress|vite' "
        "} | ForEach-Object { $_.ProcessId }"
    )
    proc_env = dict(os.environ)
    proc_env['VITE_DIR'] = vite_dir
    try:
        res = subprocess.run(
            ['powershell', '-NoProfile', '-NonInteractive', '-Command', ps_script],
            capture_output=True, text=True, timeout=30, env=proc_env)
        for line in res.stdout.splitlines():
            line = line.strip()
            if not line.isdigit():
                continue
            pid = int(line)
            if pid == os.getpid():
                continue
            print(f'[merge] [warn] 终止残留服务进程 PID={pid}（可能锁定 dist 产物）...')
            subprocess.run(['taskkill', '/PID', str(pid), '/T', '/F'],
                           capture_output=True, timeout=30)
    except (OSError, subprocess.SubprocessError, ValueError):
        pass


def rmtree_retry(path, attempts=5, wait=1.0):
    for i in range(attempts):
        try:
            shutil.rmtree(_lpx(path))
            return
        except OSError as e:
            if i == attempts - 1:
                raise
            print(f'[merge] [warn] 删除目录失败（{e}），{wait:.0f} 秒后重试'
                  f'（{i + 1}/{attempts}）：{path}')
            time.sleep(wait)


def clean_stale_temp():
    """构建前清理陈旧的 .vitepress/.temp。

    VitePress 只在构建结束时删除 .temp（异常中断会残留半写状态），下次构建的
    app.js 可能引用已不存在的 <page>.md.js，导致 ERR_MODULE_NOT_FOUND。构建前主动清理。
    """
    temp_dir = os.path.join(DOCS_DIR, '.vitepress', '.temp')
    if os.path.isdir(temp_dir):
        rmtree_retry(temp_dir)
        print(f'[build] 已清理陈旧临时目录：{temp_dir}')


def build_lock():
    """仅支持单进程：用文件锁确保同一 docs 工程同时只有一个构建进程。

    使用 OS 文件锁（msvcrt/fcntl），进程退出/崩溃自动释放，无残留锁文件问题。
    并发构建会争抢同一个 .vitepress/.temp，导致 ERR_MODULE_NOT_FOUND。
    """
    lock_path = os.path.join(DOCS_DIR, '.vitepress', '.build.lock')
    os.makedirs(os.path.dirname(lock_path), exist_ok=True)
    f = open(lock_path, 'a+')
    try:
        if os.name == 'nt':
            import msvcrt
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        f.close()
        raise SystemExit(f'检测到另一个构建进程正在运行（{lock_path} 被占用），'
                         f'仅支持单进程构建。')
    return f


def write_webconfig(dist_dir):
    path = os.path.join(dist_dir, 'web.config')
    try:
        if os.path.isfile(path):
            tree = ET.parse(path)
            root = tree.getroot()
        else:
            root = ET.Element('configuration')
            tree = ET.ElementTree(root)
        server = root.find('system.webServer')
        if server is None:
            server = ET.SubElement(root, 'system.webServer')
        static = server.find('staticContent')
        if static is None:
            static = ET.SubElement(server, 'staticContent')
        # 先移除本脚本管理的 mimeMap/remove 条目，再以 <remove>+<mimeMap> 成对重建。
        # 直接 <mimeMap> 追加会与 applicationHost.config 中的同名扩展名冲突
        # （如 Windows 上 .wasm 常已在服务器级注册），导致 IIS 返回
        # HTTP 500.19（0x800700b7 重复集合项）。<remove> 先移除上级/同名映射
        # （不存在时为无害空操作），再由本文件重新声明，保证幂等且不冲突。
        managed = {ext for ext, _ in WEB_CONFIG_MIME_MAPS}
        for tag in ('mimeMap', 'remove'):
            for node in list(static.findall(tag)):
                if node.get('fileExtension') in managed:
                    static.remove(node)
        added = 0
        for ext, mime in WEB_CONFIG_MIME_MAPS:
            r = ET.SubElement(static, 'remove')
            r.set('fileExtension', ext)
            mm = ET.SubElement(static, 'mimeMap')
            mm.set('fileExtension', ext)
            mm.set('mimeType', mime)
            added += 1
        tree.write(path, encoding='utf-8', xml_declaration=True)
        print(f'[merge] web.config 已写入 {path}（新增 {added} 个 MIME 映射）')
    except Exception as e:
        print(f'[merge] [warn] 写入 web.config 失败，跳过（{e}）')


def merge_batches(batch_dirs, dist_dir, want_pagefind):
    """合并各批次产物到 dist_dir"""
    kill_stale_servers(VITE_DIR)
    if os.path.exists(dist_dir):
        rmtree_retry(dist_dir)
    os.makedirs(dist_dir, exist_ok=True)
    merged_hash = {}
    icon_lines = []
    for bd in batch_dirs:
        if not os.path.isdir(bd):
            print(f'[merge] [warn] 批次目录不存在，跳过：{bd}')
            continue
        for entry in os.listdir(bd):
            src = os.path.join(bd, entry)
            if entry == 'pagefind':
                continue  # 批构建已禁用 pagefind；防御性忽略
            dst = os.path.join(dist_dir, entry)
            if os.path.isdir(src):
                copytree_long(src, dst)
            else:
                os.makedirs(_lp(os.path.dirname(dst)), exist_ok=True)
                shutil.copy2(_lp(src), _lp(dst))
        hm = os.path.join(bd, 'hashmap.json')
        if os.path.isfile(hm):
            try:
                # utf-8-sig 同时兼容带 BOM 与不带 BOM 的 JSON（VitePress 写出的无 BOM）
                with open(hm, encoding='utf-8-sig') as f:
                    merged_hash.update(json.load(f))
            except Exception as e:
                print(f'[merge] [warn] 解析/合并 hashmap.json 失败：{bd}: {e}')
        vp = os.path.join(bd, 'vp-icons.css')
        if os.path.isfile(vp):
            with open(vp, encoding='utf-8-sig') as f:
                for ln in f.read().splitlines():
                    if ln.strip() and ln not in icon_lines:
                        icon_lines.append(ln)
    if merged_hash:
        with open(os.path.join(dist_dir, 'hashmap.json'), 'w', encoding='utf-8') as f:
            json.dump(merged_hash, f, ensure_ascii=False)
        print(f'[merge] hashmap.json 已合并：{len(merged_hash)} 个页面')
    else:
        print('[merge] [warn] 未收集到任何 hashmap.json（各批构建产物可能缺失）')
    if icon_lines:
        with open(os.path.join(dist_dir, 'vp-icons.css'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(icon_lines))
        print(f'[merge] vp-icons.css 已合并：{len(icon_lines)} 行（去重后）')
    write_webconfig(dist_dir)
    if want_pagefind and pagefind_usable():
        bin_path = pagefind_binary()
        command = [bin_path] if bin_path else ['npx', 'pagefind']
        print(f'[merge] 对合并产物统一生成 pagefind 搜索索引：{dist_dir}')
        try:
            run([*command, '--site', dist_dir,
                 '--exclude-selectors', 'div.aside, a.header-anchor',
                 '--force-language', 'zh'], VITE_DIR)
        except SystemExit:
            print('[merge] [warn] pagefind 索引生成失败，跳过搜索索引（其余产物不受影响）。')
    elif want_pagefind:
        print('[merge] [warn] pagefind 二进制不可用，跳过搜索索引。')
    return len(merged_hash)


def node_arch_totalmem():
    try:
        code = "process.stdout.write(process.arch + ' ' + (require('os').totalmem() / 1073741824).toFixed(1))"
        res = subprocess.run(resolve_cmd(['node', '-e', code]), capture_output=True,
                             text=True, timeout=30)
        if res.returncode == 0 and res.stdout.strip():
            parts = res.stdout.split()
            return parts[0], float(parts[1])
    except (OSError, subprocess.SubprocessError, ValueError, IndexError):
        pass
    return None, None


def main():
    start_time = datetime.datetime.now()
    print(f'[time] 构建开始：{start_time.strftime("%Y-%m-%d %H:%M:%S")}')

    parser = argparse.ArgumentParser(description='CANN 文档中心 VitePress 构建')
    parser.add_argument('--repo', default=None,
                        help='构建仓库子集，逗号分隔，如 hixl,oam-tools；缺省全量（分批模式不使用）')
    parser.add_argument('--parallel', type=int, default=0,
                        help='页面渲染并发数（buildConcurrency），>0 时多线程并行；0 = 配置默认(1)')
    parser.add_argument('--batch', type=int, default=0,
                        help='分批构建：按手册原子单元（docId 手册 / 无手册整仓）自动均分 N 批，'
                             '一本手册绝不跨批拆分，每批独立构建到 dist.batch.<i> 后合并')
    parser.add_argument('--batch-docs', default=None,
                        help='按手册分批：指定单独构建一批的手册 docId（逗号分隔，如 '
                             'doc_ascendcopdev,doc_ascendcapi），其余手册作为另一批；与 --batch 互斥')
    parser.add_argument('--rest-batches', type=int, default=1,
                        help='（配合 --batch-docs）把"其余手册"按仓库拆成 K 批，规避单批页面过多 OOM')
    parser.add_argument('--skip-batch', default=None,
                        help='（分批模式）跳过构建指定索引的批次，逗号分隔，如 0,2（已构建的批次可复用）')
    parser.add_argument('--no-merge', action='store_true',
                        help='分批构建后不合并产物（保留各 dist.batch.*）')
    parser.add_argument('--merge-only', action='store_true',
                        help='只合并已有的 dist.batch.* 批次产物，不重新构建')
    parser.add_argument('--no-pagefind', action='store_true',
                        help='跳过 pagefind 全文检索索引（分批模式下为跳过合并后重建索引）')
    parser.add_argument('--skip-prep', action='store_true',
                        help='跳过同步/侧边栏/首页生成')
    parser.add_argument('--skip-build', action='store_true',
                        help='只执行 prep，不构建')
    parser.add_argument('--preview', action='store_true',
                        help='构建完成后启动本地预览服务')
    parser.add_argument('--heap-gb', type=int, default=14,
                        help='node 堆上限（GB），默认 14')
    parser.add_argument('--base-path', default='',
                        help='部署子路径（vite base），如 /cann/docs/；缺省站点根 /（与现有产物一致）')
    args = parser.parse_args()

    if args.batch and args.batch_docs:
        sys.exit('--batch 与 --batch-docs 互斥，只能使用其中一种')
    if args.no_merge and not (args.batch or args.batch_docs):
        sys.exit('--no-merge 仅在分批模式（--batch / --batch-docs）下有意义；--merge-only 可独立使用')
    if args.rest_batches > 1 and not args.batch_docs:
        sys.exit('--rest-batches 仅在 --batch-docs 分批模式下有意义')
    if args.skip_batch and not (args.batch or args.batch_docs):
        sys.exit('--skip-batch 仅在分批模式（--batch / --batch-docs）下有意义')
    if args.repo and (args.batch or args.batch_docs):
        sys.exit('分批模式（--batch / --batch-docs）与 --repo 互斥：分批要求全量仓库保留，仅通过 srcExclude 控制渲染阶段')

    if not os.path.isfile(os.path.join(VITE_DIR, 'package.json')):
        sys.exit(f'未找到 VitePress 工程：{os.path.join(VITE_DIR, "package.json")}')

    # 仅支持单进程：同一 docs 工程同一时刻只允许一个构建进程（退出自动释放文件锁）
    _build_lock = build_lock()  # noqa: F841 保持引用，避免锁句柄提前回收释放

    # ---------- 0a. 仅合并模式：直接合并已有 dist.batch.*，不做链接改写/prep/构建 ----------
    if args.merge_only:
        batch_dirs = sorted(glob.glob(os.path.join(VITE_DIR, 'dist.batch.*')))
        if not batch_dirs:
            sys.exit('--merge-only 未找到任何 dist.batch.* 批次目录')
        print(f'[merge] 发现 {len(batch_dirs)} 个批次目录，开始合并...')
        merge_batches(batch_dirs, DIST_DIR, not args.no_pagefind)
        elapsed(start_time)
        print(f'[build] 合并完成：{DIST_DIR}')
        if args.preview:
            run(['npm', 'run', 'docs:preview'], VITE_DIR, preview_env(args))
        return

    # ---------- 0. 链接预处理（改写源仓库文档） ----------
    print('[prep] 执行 process_menu_links.py（sub_menu 合并 + 链接改写 + 可达性校验）')
    run([sys.executable, PROCESS_LINKS, '--no-report'], SCRIPT_DIR)

    # ---------- 1. prep：同步 + 侧边栏 + 首页 ----------
    if not args.skip_prep:
        if args.repo:
            print(f'[prep] 子集同步：{args.repo}')
            run(['node', 'scripts/sync-repos.mjs', f'--repo={args.repo}'], VITE_DIR)
            run(['node', 'scripts/generate-sidebars.mjs', f'--repo={args.repo}'], VITE_DIR)
            run(['node', 'scripts/generate-home.mjs'], VITE_DIR)
        else:
            print('[prep] 全量同步 + 生成侧边栏 + 生成首页')
            run(['npm', 'run', 'prep:all'], VITE_DIR)
    else:
        print('[prep] 已跳过（--skip-prep）')

    if args.skip_build:
        print('[build] 已跳过构建（--skip-build），prep 完成。')
        elapsed(start_time)
        return

    # ---------- 2. 环境变量 ----------
    env = {}
    if args.no_pagefind:
        env['PAGEFIND_DISABLED'] = '1'
    elif not pagefind_usable():
        env['PAGEFIND_DISABLED'] = '1'
        print('[build] [warn] pagefind 二进制缺失或不可用（可能下载损坏），已自动跳过 pagefind 索引（PAGEFIND_DISABLED=1）。')
    if args.repo:
        env['ENABLED_REPOS'] = args.repo
    if args.base_path:
        env['BASE_PATH'] = normalize_base_path(args.base_path)
    env['NODE_OPTIONS'] = f'--max-old-space-size={args.heap_gb * 1024}'

    # 堆上限合理性校验：32 位 Node 或堆上限 >= 物理内存时告警
    arch, total_gb = node_arch_totalmem()
    if arch is not None:
        if arch == 'ia32':
            print(f'[build] [warn] Node 为 32 位（arch={arch}），堆上限超过约 2GB 不会生效，'
                  '建议改用 64 位 Node 后重试。')
        elif total_gb is not None:
            if args.heap_gb >= total_gb:
                print(f'[build] [warn] --heap-gb {args.heap_gb} 已 >= 物理内存 {total_gb:.1f}GB，'
                      '可能触发系统级内存不足，建议调低堆上限或配合 --no-pagefind。')
            else:
                print(f'[build] node arch={arch}，物理内存 {total_gb:.1f}GB，堆上限 {args.heap_gb}GB。')

    # 构建前清理陈旧 .temp（规避中断构建残留导致的 ERR_MODULE_NOT_FOUND）
    clean_stale_temp()

    # ---------- 3a. 分批构建（仅渲染阶段分批：repos/ 全仓保留，srcExclude 只控制每批渲染哪些页面） ----------
    if args.batch or args.batch_docs:
        plan = batch_plan(args)
        heap_mb = args.heap_gb * 1024
        # 堆翻倍上限：不超过物理内存的 60%——堆逼近物理上限时反而易被系统 OOM killer 杀掉
        # （exit 137，且重试翻倍无效），拆分批次降每批峰值内存比继续升堆更有效
        _arch, total_gb = node_arch_totalmem()
        heap_cap_mb = int(total_gb * 1024 * 0.6) if total_gb else 32768
        skip = set(args.skip_batch.split(',')) if args.skip_batch else set()
        out_dirs = []
        for b in plan:
            idx = b['outdir'].rsplit('.', 1)[-1]
            if idx in skip:
                print(f'[batch] 批次 {b["outdir"]} 已按 --skip-batch 跳过（复用已有产物）')
                out_dirs.append(os.path.join(VITE_DIR, b['outdir']))
                continue
            env_desc = ' '.join(f'{k}={v}' for k, v in b['env'].items())
            print(f'[batch] 批次 {b["outdir"]}：{env_desc}')
            build_batch(args, b['outdir'], b['env'], heap_mb, args.parallel, heap_cap_mb)
            out_dirs.append(os.path.join(VITE_DIR, b['outdir']))
        if args.no_merge:
            print('[batch] 已按 --no-merge 跳过合并，各批产物位于 vitepress/dist.batch.*。')
            elapsed(start_time)
            return
        merge_batches(out_dirs, DIST_DIR, not args.no_pagefind)
        elapsed(start_time)
        print(f'[build] 分批构建完成，合并产物：{DIST_DIR}')
        if args.preview:
            run(['npm', 'run', 'docs:preview'], VITE_DIR, preview_env(args))
        return

    # ---------- 3. 构建（失败自动重试：跳过 pagefind / 堆上限翻倍） ----------
    if args.parallel > 0:
        env['BUILD_CONCURRENCY'] = str(args.parallel)
        print(f'[build] vitepress build，页面并发 {args.parallel}')
    else:
        print('[build] vitepress build，页面并发按配置默认（1）')

    pagefind_enabled = 'PAGEFIND_DISABLED' not in env
    heap_mb = args.heap_gb * 1024
    # 重试方案组合：原始配置 -> 跳过 pagefind -> 堆翻倍 -> 堆翻倍 + 跳过 pagefind。
    # 堆翻倍及之后的兜底方案并发固定为 1（串行渲染最省内存），不再沿用 --parallel。
    specs = [{'heap_mb': heap_mb, 'no_pagefind': False, 'concurrency': args.parallel}]
    if pagefind_enabled:
        specs.append({'heap_mb': heap_mb, 'no_pagefind': True, 'concurrency': args.parallel})
    if args.heap_gb < 32:
        specs.append({'heap_mb': heap_mb * 2, 'no_pagefind': False, 'concurrency': 1})
        if pagefind_enabled:
            specs.append({'heap_mb': heap_mb * 2, 'no_pagefind': True, 'concurrency': 1})

    last_code = 0
    for idx, spec in enumerate(specs):
        attempt_env = dict(env)
        attempt_env['NODE_OPTIONS'] = f'--max-old-space-size={spec["heap_mb"]}'
        if spec['no_pagefind']:
            attempt_env['PAGEFIND_DISABLED'] = '1'
        if spec['concurrency'] > 0:
            attempt_env['BUILD_CONCURRENCY'] = str(spec['concurrency'])
        else:
            attempt_env.pop('BUILD_CONCURRENCY', None)
        tag = f'堆 {spec["heap_mb"] // 1024}GB'
        if spec['no_pagefind']:
            tag += '，跳过 pagefind'
        tag += f'，并发 {spec["concurrency"]}' if spec['concurrency'] > 0 else '，并发默认(1)'
        print(f'[build] vitepress build（方案 {idx + 1}/{len(specs)}：{tag}）')
        try:
            run(['npx', 'vitepress', 'build', 'docs'], VITE_DIR, attempt_env)
            last_code = 0
            break
        except SystemExit as e:
            last_code = e.code if isinstance(e.code, int) else 1
            if last_code not in (134, 137):
                # 非 OOM 失败（如 ERR_MODULE_NOT_FOUND、编译错误）为确定性错误，
                # 换堆上限/跳过 pagefind 均无效，立即失败避免白跑剩余方案
                raise SystemExit(f'vitepress build 失败（exit={last_code}）。')
            if idx < len(specs) - 1:
                print(f'[build] [warn] Node 堆内存不足（exit={last_code}），自动换用下一方案重试...')
    if last_code != 0:
        raise SystemExit(f'vitepress build 失败（exit={last_code}），已尝试 {len(specs)} 个方案。')

    elapsed(start_time)
    print(f'[build] 构建完成，产物：{DIST_DIR}')

    # ---------- 4. 可选预览 ----------
    if args.preview:
        run(['npm', 'run', 'docs:preview'], VITE_DIR, preview_env(args))


if __name__ == '__main__':
    main()
