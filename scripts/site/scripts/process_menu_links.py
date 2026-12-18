#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
目录文件处理与内容链接处理
用法：
  python process_menu_links.py [--root-dir DIR] [--config FILE]
                               [--branch master] [--dry-run] [--no-write]
"""
import argparse
import datetime
import json
import os
import re
import sys
from urllib.parse import unquote, quote

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

# ---------------------------------------------------------------------------
# 默认路径 / 常量
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, os.pardir, os.pardir, os.pardir, os.pardir))
DEFAULT_CONFIG = os.path.join(DEFAULT_ROOT, 'docs', 'scripts', 'site', 'config', 'docs_home_config.yaml')
DEFAULT_SOURCES_CONFIG = os.path.join(DEFAULT_ROOT, 'docs', 'scripts', 'site', 'config', 'docs_sources_config.yaml')

GITCODE_BASE = 'https://gitcode.com/cann'
DEFAULT_BRANCH = 'master'

IMAGE_EXTENSIONS = {'.bmp', '.gif', '.ico', '.jpeg', '.jpg', '.png', '.svg', '.webp'}

# 站点托管仓库白名单：在 main() 中由 docs_sources_config.yaml 推导
HOSTED_REPOS = set()

SUBMENU_RE = re.compile(r'<a\s+[^>]*name\s*=\s*["\']sub_menu["\'][^>]*>\s*</a>', re.IGNORECASE)


def strip_submenu_tag(text):
    """仅删除 <a> 标签中的 name="sub_menu" 属性，保留其余属性（如 npu_parse_enabled="true"）。
    若删除后 <a> 已无任何属性，则移除整个空标签。"""
    def repl(m):
        tag = m.group(0)
        tag = re.sub(r'\s+name\s*=\s*["\']sub_menu["\']', '', tag, flags=re.IGNORECASE)
        tag = re.sub(r'<a\s*>\s*</a>', '', tag, flags=re.IGNORECASE)
        return tag
    return SUBMENU_RE.sub(repl, text)
GITCODE_URL_RE = re.compile(r'^https?://gitcode\.com/cann/([^/]+)/(blob|tree)/([^/]+)/(.+)$', re.IGNORECASE)
INLINE_LINK_RE = re.compile(
    r'(?P<image>!?)(?<!\\)\[(?P<text>[^\[\]]*)\]\((?P<url>[^)\s]+)(?:\s+(?P<title>["\'][^"\']*["\']))?\)'
)
# 原始 HTML <a href="..."> 链接（表格/富文本中的超链接）。href 属性值单独捕获，
# 供与 Markdown 链接同一套 rewrite_href 规则改写。q 为引号字符（同名反向引用确保成对）。
HTML_HREF_RE = re.compile(
    r'(?P<pre><a\b[^>]*?\bhref\s*=\s*)(?P<q>["\'])(?P<url>[^"\']*)(?P=q)(?P<post>[^>]*>)',
    re.IGNORECASE,
)
MENU_ITEM_RE = re.compile(
    r'^(?P<indent>\s*)(?P<bullet>[-*+]|\d+[.)])\s+(?<!\\)\[(?P<text>[^\]]*)\]\((?P<url>[^)\s]+)(?:\s+(?P<title>["\'][^"\']*["\']))?\)\s*$'
)

_CODE_TOKEN = '\uE000'


# ---------------------------------------------------------------------------
# 基础工具
# ---------------------------------------------------------------------------
def read_text(path):
    with open(path, 'r', encoding='utf-8', newline='') as f:
        return f.read()


def write_text(path, content):
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(content)


def split_suffix(href):
    idx = len(href)
    for ch in ('?', '#'):
        i = href.find(ch)
        if i >= 0 and i < idx:
            idx = i
    return href[:idx], href[idx:]


def parse_gitcode(url):
    m = GITCODE_URL_RE.match(url)
    if not m:
        return None
    return {'repo': m.group(1), 'kind': m.group(2), 'branch': m.group(3), 'path': m.group(4)}


def derive_hosted_repos_from_sources_config(config_path):
    if not os.path.isfile(config_path):
        print(f'[error] 配置文件不存在: {config_path}')
        sys.exit(1)
    repos = []
    section = None
    with open(config_path, 'r', encoding='utf-8') as f:
        for raw in f:
            line = raw.split('#', 1)[0].strip()
            if not line:
                continue
            m = re.match(r'^([A-Za-z_][\w-]*):\s*$', line)
            if m and m.group(1) in ('scan_all_repos', 'special_tar_repos', 'repo_dirs'):
                section = m.group(1)
                continue
            if section == 'repo_dirs':
                m = re.match(r'^([\w.-]+):', line)
                if m and m.group(1) not in repos:
                    repos.append(m.group(1))
                continue
            if section in ('scan_all_repos', 'special_tar_repos'):
                m = re.match(r'^-\s+([\w.-]+)', line.lstrip())
                if m and m.group(1) not in repos:
                    repos.append(m.group(1))
    return set(repos)


def resolve_local(repo, path, root):
    """gitcode URL 中的 (repo, path) 映射到本地绝对路径；不存在返回 None。
    path 为相对仓库根的完整路径。"""
    if repo not in HOSTED_REPOS:
        return None
    path = path.replace('\\', '/')
    abs_path = os.path.normpath(os.path.join(root, repo, path))
    return abs_path if os.path.exists(abs_path) else None


def local_to_gitcode(abs_path, root, branch, is_dir):
    """本地绝对路径 → gitcode 绝对 URL（文件用 blob，目录用 tree）"""
    rel = os.path.relpath(abs_path, root).replace('\\', '/')
    parts = rel.split('/')
    repo = parts[0]
    rest = '/'.join(parts[1:])
    kind = 'tree' if is_dir else 'blob'
    enc = '/'.join(quote(seg, safe='') for seg in rest.split('/'))
    return f'{GITCODE_BASE}/{repo}/{kind}/{branch}/{enc}'


def resolve_href_abs(href, base_dir, root):
    """把链接 href 解析为本地绝对路径（仅限 md 目标），失败返回 None"""
    href = href.strip()
    if not href:
        return None
    path_part, _ = split_suffix(href)
    if not path_part:
        return None
    if re.match(r'^https?://', path_part, re.I):
        parsed = parse_gitcode(path_part)
        if not parsed or parsed['kind'] != 'blob':
            return None
        return resolve_local(parsed['repo'], parsed['path'], root)
    if path_part.startswith(('#', '/', 'mailto:', 'data:')):
        return None
    target = os.path.normpath(os.path.join(base_dir, unquote(path_part)))
    if not os.path.abspath(target).startswith(os.path.abspath(root) + os.sep):
        return None
    return target


def mask_inline_code(line):
    """把行内代码段（`...`）替换为占位符，避免链接正则误匹配。
    按 CommonMark 规则：代码段由等长反引号串开启/闭合（如 `` ``x`[a](b)`y`` `` 整体为一个代码段），
    内容中出现不同长度的反引号串不会导致失步。"""
    out = []
    cmap = {}
    i = 0
    n = len(line)
    while i < n:
        if line[i] != '`':
            j = line.find('`', i)
            if j < 0:
                out.append(line[i:])
                break
            out.append(line[i:j])
            i = j
            continue
        # 位于一个反引号串起点：先量出本串长度 L
        j = i
        while j < n and line[j] == '`':
            j += 1
        length = j - i
        # 向后找第一个「等长」的反引号串作为闭合符
        close = -1
        k = j
        while k < n:
            t = line.find('`', k)
            if t < 0:
                break
            m = t
            while m < n and line[m] == '`':
                m += 1
            if m - t == length:
                close = t
                break
            k = m
        if close < 0:
            key = _CODE_TOKEN + str(len(cmap)) + _CODE_TOKEN
            cmap[key] = line[i:]
            out.append(key)
            break
        key = _CODE_TOKEN + str(len(cmap)) + _CODE_TOKEN
        cmap[key] = line[i:close + length]
        out.append(key)
        i = close + length
    return ''.join(out), cmap


def unmask_inline_code(line, cmap):
    for key, val in cmap.items():
        line = line.replace(key, val)
    return line


_CMT_TOKEN = '\uE001'


def mask_inline_comments(line):
    """把行内 HTML 注释 <!--...--> 片段屏蔽为占位符（不删除，保留 cmap 用于还原）。
    未闭合的 <!-- 视为开启注释块，行内剩余部分一并屏蔽。
    返回 (屏蔽后的行, cmap, 是否开启注释块)。"""
    out = []
    cmap = {}
    pos = 0
    n = 0
    opened = False
    while True:
        start = line.find('<!--', pos)
        if start < 0:
            out.append(line[pos:])
            break
        out.append(line[pos:start])
        end = line.find('-->', start + 4)
        if end < 0:
            opened = True
            seg = line[start:]
            pos = len(line)
        else:
            seg = line[start:end + 3]
            pos = end + 3
        key = _CMT_TOKEN + str(n) + _CMT_TOKEN
        cmap[key] = seg
        out.append(key)
        n += 1
    return ''.join(out), cmap, opened


def unmask_inline_comments(line, cmap):
    for key, val in cmap.items():
        line = line.replace(key, val)
    return line


def strip_comment_tokens(line):
    """移除行内注释占位符（用于判断一行是否为纯注释行）。"""
    return re.sub(re.escape(_CMT_TOKEN) + r'\d+' + re.escape(_CMT_TOKEN), '', line)


def is_indented_code_line(line):
    """判断一行是否为缩进代码块（CommonMark：tab 或 ≥4 空格缩进）的内容行。
    排除缩进列表项/标题/围栏，避免把嵌套列表、子标题误判为代码块。"""
    if not line:
        return False
    if line[0] == '\t':
        return True
    leading = len(line) - len(line.lstrip(' '))
    if leading < 4:
        return False
    content = line[4:]
    if not content.strip():
        return False
    stripped = content.strip()
    if re.match(r'^[-*+]\s', stripped) or re.match(r'^\d+[.)]\s', stripped):
        return False
    if stripped.startswith('#'):
        return False
    if re.match(r'^(```|~~~)', stripped):
        return False
    return True


def is_list_item_line(line):
    """判断一行是否为列表项（-/*/+ 或 1./1) 开头）。"""
    return bool(re.match(r'^[ \t]*([-*+]|\d+[.)])\s', line))


def list_content_indent(line):
    """列表项内容缩进：符号 + 其后空白结束后的列位置（如 `-   xxx` 为 4，`1. xxx` 为 3）。
    用于区分「列表项续写内容」与「缩进代码块」。"""
    m = re.match(r'^(\s*)([-*+]|\d+[.)])(\s+)', line)
    if not m:
        return None
    return len(m.group(1)) + len(m.group(2)) + len(m.group(3))


# ---------------------------------------------------------------------------
# 第一部分：目录文件处理（sub_menu 递归合并）
# ---------------------------------------------------------------------------
def is_menu_line(s):
    """是否是目录列表区域内的行：列表项 / npu 注释 / 空行"""
    if not s:
        return True
    if s.startswith('<!--'):
        return True
    if re.match(r'^[-*+]\s', s) or re.match(r'^\d+[.)]\s', s):
        return True
    return False


def extract_list_region(content):
    """提取文件的列表区域：从第一个列表项/注释行起，到首个非菜单行止"""
    lines = content.split('\n')
    start = None
    for i, ln in enumerate(lines):
        if is_menu_line(ln.strip()):
            start = i
            break
    if start is None:
        return []
    end = len(lines)
    for i in range(start + 1, len(lines)):
        s = lines[i].strip()
        if s and not is_menu_line(s):
            end = i
            break
    region = lines[start:end]
    while region and region[-1].strip() == '':
        region.pop()
    return region


def min_item_indent(region):
    """列表中最小缩进（仅统计列表项行，不含注释/空行）"""
    indents = []
    for rl in region:
        s = rl.strip()
        if not s or s.startswith('<!--'):
            continue
        if re.match(r'^[-*+]\s', s) or re.match(r'^\d+[.)]\s', s):
            m = re.match(r'^(\s*)', rl)
            indents.append(len(m.group(1)))
    return min(indents) if indents else 0


def repo_of(abs_path, root):
    """判断绝对路径所属仓库名"""
    rel = os.path.relpath(abs_path, root).replace('\\', '/')
    return rel.split('/')[0]


def resolve_link_target(url, base_dir, root):
    """解析菜单项链接目标：(绝对路径, 是否跨仓)。跨仓=目标仓库与当前文件仓库不同。"""
    url = url.strip()
    path_part, _ = split_suffix(url)
    if not path_part:
        return None, False
    cur_repo = repo_of(base_dir, root)
    if re.match(r'^https?://', path_part, re.I):
        parsed = parse_gitcode(path_part)
        if not parsed or parsed['kind'] != 'blob':
            return None, False
        target = resolve_local(parsed['repo'], parsed['path'], root)
        return target, (target is not None and parsed['repo'] != cur_repo)
    if path_part.startswith(('#', '/', 'mailto:', 'data:')):
        return None, False
    target = os.path.normpath(os.path.join(base_dir, unquote(path_part)))
    if not os.path.abspath(target).startswith(os.path.abspath(root) + os.sep):
        return None, False
    return target, (repo_of(target, root) != cur_repo)


def rebase_line_links(line, from_dir, to_dir):
    """把行内相对链接重新计算为相对于 to_dir 的路径；绝对链接保持不变"""
    def repl(m):
        url = m.group('url')
        if re.match(r'^https?://', url, re.I):
            return m.group(0)
        if url.startswith(('#', '/', 'mailto:', 'data:')):
            return m.group(0)
        path_part, suffix = split_suffix(url)
        target = os.path.normpath(os.path.join(from_dir, unquote(path_part)))
        if not os.path.exists(target):
            return m.group(0)
        new_rel = os.path.relpath(target, to_dir).replace('\\', '/')
        title = m.group('title')
        suffix_extra = (' ' + title) if title else ''
        return f'{m.group("image")}[{m.group("text")}]({new_rel}{suffix}{suffix_extra})'

    masked, cmap = mask_inline_code(line)
    new_masked = INLINE_LINK_RE.sub(repl, masked)
    return unmask_inline_code(new_masked, cmap)


def merge_file(abs_path, root, visited, cache, collected):
    """递归合并文件中的 sub_menu，返回合并后的内容（链接相对本文件目录）"""
    abs_path = os.path.normpath(abs_path)
    if abs_path in cache:
        return cache[abs_path]
    if abs_path in visited:   # 防环
        return read_text(abs_path)
    visited.add(abs_path)

    content = read_text(abs_path)
    base_dir = os.path.dirname(abs_path)
    lines = content.split('\n')
    out = []

    for line in lines:
        m = MENU_ITEM_RE.match(line)
        if m and SUBMENU_RE.search(m.group('text')):
            indent = m.group('indent')
            bullet = m.group('bullet')
            text = m.group('text')
            url = m.group('url')
            clean_text = strip_submenu_tag(text)
            target, is_cross = resolve_link_target(url, base_dir, root)

            if (target is None or not os.path.isfile(target)
                    or os.path.splitext(target)[1].lower() != '.md'):
                collected['warns'].append({
                    'parent': os.path.relpath(abs_path, root).replace('\\', '/'),
                    'url': url,
                })
                out.append(f'{indent}{bullet} [{clean_text}]({url})')
                continue

            collected['subs'].append(os.path.relpath(target, root).replace('\\', '/'))
            if is_cross:
                collected['cross'].append(os.path.relpath(target, root).replace('\\', '/'))

            sub_merged = merge_file(target, root, visited, cache, collected)
            region = extract_list_region(sub_merged)
            sub_dir = os.path.dirname(target)
            base_indent = min_item_indent(region)
            delta = len(indent) + 2 - base_indent

            out.append(f'{indent}{bullet} [{clean_text}]({url})')
            for rl in region:
                if rl.strip() == '':
                    out.append('')
                    continue
                m2 = re.match(r'^(\s*)(.*)$', rl, re.S)
                orig_indent = len(m2.group(1))
                rest = m2.group(2)
                new_indent = max(0, orig_indent + delta)
                new_rest = rebase_line_links(rest, sub_dir, base_dir)
                out.append(' ' * new_indent + new_rest)
        else:
            out.append(line)

    visited.discard(abs_path)
    merged = '\n'.join(out)
    cache[abs_path] = merged
    return merged


def load_config_docs(config_path):
    """解析 docs_home_config.yaml 中启用的文档 url（跳过注释）"""
    if not os.path.isfile(config_path):
        print(f'[error] 配置文件不存在: {config_path}')
        sys.exit(1)
    docs = []
    current = None
    with open(config_path, 'r', encoding='utf-8') as f:
        lines = f.read().splitlines()
    for line in lines:
        stripped = line.strip()
        if stripped.startswith('#'):
            continue
        m = re.match(r'^\s*-\s+id:\s*"([^"]+)"', line)
        if m:
            current = {'id': m.group(1)}
            docs.append(current)
            continue
        if current is None:
            continue
        m = re.match(r'^\s*url:\s*"([^"]+)"', line)
        if m:
            current['url'] = m.group(1)
    return [d for d in docs if d.get('url')]


# ---------------------------------------------------------------------------
# 第二部分：内容链接处理
# ---------------------------------------------------------------------------
def rewrite_href(url, base_dir, root, branch, manual_set, dead_links, kept_abs, rel_label):
    """按规则改写单个链接。返回 (新链接或 None, 动作类型)"""
    href = url.strip()
    if not href:
        return None, None
    # Markdown 尖括号包裹的 URL（<...>）——去掉外层尖括号后再解析
    if href.startswith('<') and href.endswith('>'):
        href = href[1:-1]
        if not href:
            return None, None
    path_part, suffix = split_suffix(href)
    if not path_part:
        return None, None
    if path_part.startswith(('#', '/', 'mailto:', 'data:')):
        return None, None

    # ---- 绝对链接 ----
    if re.match(r'^https?://', path_part, re.I):
        parsed = parse_gitcode(path_part)
        if not parsed:
            return None, None                     # 非 gitcode.com 绝对链接保持原样
        if parsed['kind'] != 'blob':
            return None, None                     # tree（目录）链接保持原样
        target = resolve_local(parsed['repo'], parsed['path'], root)
        if target is None:
            kept_abs.append((rel_label, href, '目标仓库/路径在本地不存在'))
            return None, None
        if os.path.isdir(target) or os.path.splitext(target)[1].lower() in IMAGE_EXTENSIONS:
            return None, None
        ext = os.path.splitext(target)[1].lower()
        if ext != '.md':
            return None, None                     # 非 md 文件保持绝对链接
        # 发布判据：目标是否在目录文件（docs_home_config.yaml 各 url 指向的目录文件
        # 及递归合并的 sub_menu 目录文件）索引范围内。该集合内才会同步到站点。
        if target not in manual_set:
            kept_abs.append((rel_label, href, '目标不在目录文件索引范围内（配置 url 指向及 sub_menu 合并的目录文件），站点不会同步'))
            return None, None
        # 在目录文件中 → 转为相对链接
        rel = os.path.relpath(target, base_dir).replace('\\', '/')
        return rel + suffix, 'abs_to_rel'

    # ---- 相对链接 ----
    target = os.path.normpath(os.path.join(base_dir, unquote(path_part)))
    if not os.path.abspath(target).startswith(os.path.abspath(root) + os.sep):
        dead_links.append((rel_label, href, '目标超出工作目录'))
        return None, None
    ext = os.path.splitext(target)[1].lower()
    # 无扩展名 → 视为文件夹，转为 tree 绝对链接（即使本地未检出，对应 gitcode tree 仍有效）
    if '.' not in os.path.basename(target):
        return local_to_gitcode(target, root, branch, True) + suffix, 'rel_to_abs'
    if not os.path.exists(target):
        # 本地未检出目标（如 examples/、scripts/ 等目录未随文档仓库同步）：
        # 非 md 文件（.py/.asc 等）直接转为绝对链接；md 文件不在手册目录文件
        # 索引内（manual_set）也转为绝对链接，保证目标在 gitcode 上可达。
        # 仅扩展名形如 .xx 才按文件转换，避免将参数占位符等伪链接误转。
        if ext not in IMAGE_EXTENSIONS and re.fullmatch(r'\.[a-z0-9]{1,16}', ext):
            return local_to_gitcode(target, root, branch, False) + suffix, 'rel_to_abs'
        dead_links.append((rel_label, href, '目标文件不存在'))
        return None, None
    if os.path.isdir(target):
        return local_to_gitcode(target, root, branch, True) + suffix, 'rel_to_abs'
    if ext in IMAGE_EXTENSIONS:
        return None, None                         # 图片链接保持原样
    if ext != '.md':
        return local_to_gitcode(target, root, branch, False) + suffix, 'rel_to_abs'
    if target in manual_set:
        return None, None                         # 目录文件内的 md 保持相对链接
    return local_to_gitcode(target, root, branch, False) + suffix, 'rel_to_abs'


def rewrite_html_hrefs(text, base_dir, root, branch, manual_set, stats, dead_links, kept_abs,
                       rel_label):
    """改写原始 HTML `<a href="...">` 中的 href（表格/富文本超链接），规则与 Markdown 链接一致。
    返回 (新文本, 是否变化)。"""
    changed = False

    def repl(m):
        nonlocal changed
        url = m.group('url')
        new_url, action = rewrite_href(url, base_dir, root, branch, manual_set,
                                       dead_links, kept_abs, rel_label)
        if new_url is None:
            return m.group(0)
        if action == 'rel_to_abs':
            stats['rel_to_abs'].append((url, new_url))
        elif action == 'abs_to_rel':
            stats['abs_to_rel'].append((url, new_url))
        changed = True
        q = m.group('q')
        return f'{m.group("pre")}{q}{new_url}{q}{m.group("post")}'

    return HTML_HREF_RE.sub(repl, text), changed


def rewrite_line(line, base_dir, root, branch, manual_set, stats, dead_links, kept_abs, rel_label):
    """处理一行中的行内链接（含 sub_menu 标签清理），返回 (新行, 是否变化)"""
    masked, cmap = mask_inline_code(line)
    out = []
    pos = 0
    changed = False

    for m in INLINE_LINK_RE.finditer(masked):
        out.append(masked[pos:m.start()])
        image = bool(m.group('image'))
        text = m.group('text')
        url = m.group('url')
        title = m.group('title')
        new_text = text if image else strip_submenu_tag(text)
        new_url = None
        if not image:
            new_url, action = rewrite_href(url, base_dir, root, branch, manual_set,
                                           dead_links, kept_abs, rel_label)
            if action == 'rel_to_abs':
                stats['rel_to_abs'].append((url, new_url))
            elif action == 'abs_to_rel':
                stats['abs_to_rel'].append((url, new_url))
        if new_text != text or new_url is not None:
            changed = True
            suffix_extra = (' ' + title) if title else ''
            out.append(f'{m.group("image")}[{new_text}]({new_url if new_url is not None else url}{suffix_extra})')
        else:
            out.append(m.group(0))
        pos = m.end()

    out.append(masked[pos:])
    joined = ''.join(out)
    # 再处理原始 HTML <a href="..."> 链接（表格/富文本）：Markdown 链接已改好，此处扫描
    # 剩余文本中的 HTML href（行内代码已屏蔽为占位符，不会被误改）。
    joined, html_changed = rewrite_html_hrefs(joined, base_dir, root, branch, manual_set,
                                              stats, dead_links, kept_abs, rel_label)
    if html_changed:
        changed = True
    result = unmask_inline_code(joined, cmap)
    return result, changed


def process_file_links(abs_path, root, branch, manual_set, stats, dead_links, kept_abs,
                       content=None, write=True):
    """处理单个文件中的全部链接。write=False 时不落盘（dry-run）。返回是否发生变化。"""
    content = content if content is not None else read_text(abs_path)
    lines = content.split('\n')
    new_lines = []
    changed = False
    in_fence = in_comment = indented_code = False
    prev_blank = True
    prev_list = False
    list_stack = []  # 当前所在列表项的「内容缩进」栈，用于区分列表续写与缩进代码块
    base_dir = os.path.dirname(abs_path)
    rel_label = os.path.relpath(abs_path, root).replace('\\', '/')

    for idx, line in enumerate(lines):
        s = line.strip()
        if in_fence:
            new_lines.append(line)
            if re.match(r'^(```|~~~)', s):
                in_fence = False
                prev_blank = True
                prev_list = False
            continue
        if re.match(r'^(```|~~~)', s):
            in_fence = True
            new_lines.append(line)
            prev_blank = True
            prev_list = False
            continue
        if in_comment:
            new_lines.append(line)
            if '-->' in line:
                in_comment = False
                prev_blank = True
                prev_list = False
            continue
        if indented_code:
            # 缩进代码块内：缩进行继续收集；空行后仍为缩进行则属于代码块内容
            if is_indented_code_line(line):
                new_lines.append(line)
                prev_blank = False
                prev_list = False
                continue
            if not s:
                nxt = idx + 1
                while nxt < len(lines) and not lines[nxt].strip():
                    nxt += 1
                if nxt < len(lines) and is_indented_code_line(lines[nxt]):
                    new_lines.append(line)
                    prev_blank = True
                    prev_list = False
                    continue
            indented_code = False
        if not s:
            new_lines.append(line)
            prev_blank = True
            continue
        # 维护列表项内容缩进栈：列表项行入栈；普通行按缩进回退（缩进小于某层内容缩进即退出该层）。
        # 空行 / 围栏代码块均不清空该栈，故列表内嵌套围栏代码块之后的续写段落仍被识别为列表内容。
        leading = len(line) - len(line.lstrip(' '))
        if is_list_item_line(line):
            ci = list_content_indent(line)
            if ci is not None and (not list_stack or ci != list_stack[-1]):
                list_stack.append(ci)
        else:
            while list_stack and leading < list_stack[-1]:
                list_stack.pop()
        in_list_content = bool(list_stack) and leading >= list_stack[-1] and leading < list_stack[-1] + 4
        if is_indented_code_line(line) and prev_blank and not in_list_content:
            indented_code = True
            new_lines.append(line)
            prev_blank = False
            prev_list = False
            continue
        if '<!--' in line:
            # 屏蔽行内注释片段后再处理其余正文；纯注释行整行跳过，注释内容原样保留
            masked, cmap, opened = mask_inline_comments(line)
            if not strip_comment_tokens(masked).strip():
                new_lines.append(line)
                if opened:
                    in_comment = True
                else:
                    prev_blank = True
                prev_list = False
                continue
            nl, line_changed = rewrite_line(masked, base_dir, root, branch, manual_set,
                                            stats, dead_links, kept_abs, rel_label)
            nl = unmask_inline_comments(nl, cmap)
            new_lines.append(nl)
            if line_changed:
                changed = True
            if opened:
                in_comment = True
            prev_blank = False
            prev_list = False
            continue

        nl, line_changed = rewrite_line(line, base_dir, root, branch, manual_set,
                                        stats, dead_links, kept_abs, rel_label)
        new_lines.append(nl)
        if line_changed:
            changed = True
        prev_blank = False
        prev_list = is_list_item_line(line)

    new_content = '\n'.join(new_lines)
    if changed and new_content != content:
        if write:
            write_text(abs_path, new_content)
        return True
    return False


def iter_link_urls(content, base_dir, root):
    """遍历文件中（跳过代码块/注释/行内代码）的链接 URL"""
    lines = content.split('\n')
    in_fence = in_comment = indented_code = False
    prev_blank = True
    prev_list = False
    list_stack = []  # 当前所在列表项的「内容缩进」栈，用于区分列表续写与缩进代码块
    for idx, line in enumerate(lines):
        s = line.strip()
        if in_fence:
            if re.match(r'^(```|~~~)', s):
                in_fence = False
                prev_blank = True
                prev_list = False
            continue
        if re.match(r'^(```|~~~)', s):
            in_fence = True
            prev_blank = True
            prev_list = False
            continue
        if in_comment:
            if '-->' in line:
                in_comment = False
                prev_blank = True
                prev_list = False
            continue
        if indented_code:
            if is_indented_code_line(line):
                prev_blank = False
                prev_list = False
                continue
            if not s:
                nxt = idx + 1
                while nxt < len(lines) and not lines[nxt].strip():
                    nxt += 1
                if nxt < len(lines) and is_indented_code_line(lines[nxt]):
                    prev_blank = True
                    prev_list = False
                    continue
            indented_code = False
        if not s:
            prev_blank = True
            continue
        leading = len(line) - len(line.lstrip(' '))
        if is_list_item_line(line):
            ci = list_content_indent(line)
            if ci is not None and (not list_stack or ci != list_stack[-1]):
                list_stack.append(ci)
        else:
            while list_stack and leading < list_stack[-1]:
                list_stack.pop()
        in_list_content = bool(list_stack) and leading >= list_stack[-1] and leading < list_stack[-1] + 4
        if is_indented_code_line(line) and prev_blank and not in_list_content:
            indented_code = True
            prev_blank = False
            prev_list = False
            continue
        if '<!--' in line:
            # 屏蔽行内注释片段后，继续收集正文中的链接；纯注释行跳过
            masked, cmap, opened = mask_inline_comments(line)
            if not strip_comment_tokens(masked).strip():
                if opened:
                    in_comment = True
                else:
                    prev_blank = True
                prev_list = False
                continue
            if opened:
                in_comment = True
            line = masked
        masked2, _ = mask_inline_code(line)
        for m in INLINE_LINK_RE.finditer(masked2):
            yield m.group('url')
        # 原始 HTML <a href="..."> 链接同样计入引用集合（表格/富文本），
        # 使其指向的 md 与 Markdown 链接一样被纳入 manual_set。
        for m in HTML_HREF_RE.finditer(masked2):
            yield m.group('url')
        prev_blank = False
        prev_list = is_list_item_line(line)


def build_manual_set(main_files, root, merged_cache=None):
    """收集主目录文件（docs_home_config.yaml 各 url 指向的文件）及其直接引用的全部 md 文件。
    发布判据：目标只要被主目录文件引用即纳入。"""
    seen = set(main_files)
    for main in main_files:
        if not os.path.isfile(main):
            continue
        if merged_cache and main in merged_cache:
            content = merged_cache[main]
        else:
            content = read_text(main)
        base_dir = os.path.dirname(main)
        for url in iter_link_urls(content, base_dir, root):
            target = resolve_href_abs(url, base_dir, root)
            if not target:
                continue
            if not os.path.isfile(target):
                continue
            if os.path.splitext(target)[1].lower() != '.md':
                continue
            seen.add(target)
    return seen


# ---------------------------------------------------------------------------
# 主流程
# ---------------------------------------------------------------------------
def main():
    parser = argparse.ArgumentParser(description='处理 CANN 文档目录与链接（menu_link_parser_skill）')
    parser.add_argument('--root-dir', default=DEFAULT_ROOT, help='工作目录（默认工程根目录）')
    parser.add_argument('--config', default=DEFAULT_CONFIG, help='docs_home_config.yaml 路径')
    parser.add_argument('--sources-config', default=DEFAULT_SOURCES_CONFIG,
                        help='docs_sources_config.yaml 路径（托管仓库白名单）')
    parser.add_argument('--branch', default=DEFAULT_BRANCH, help='构造绝对 URL 使用的分支（默认 master）')
    parser.add_argument('--dry-run', action='store_true', help='只分析不写文件')
    parser.add_argument('--no-report', action='store_true', help='不生成链接处理报告文件（md/json），也不打印报告内容')
    args = parser.parse_args()

    root = os.path.abspath(args.root_dir)
    branch = args.branch or DEFAULT_BRANCH
    config_path = os.path.abspath(args.config)
    sources_config_path = os.path.abspath(args.sources_config)

    stats = {'rel_to_abs': [], 'abs_to_rel': []}
    dead_links = []
    kept_abs = []
    report_lines = []
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    report_lines.append(f'# 文档目录与链接处理报告')
    report_lines.append(f'')
    report_lines.append(f'- 时间：{now}')
    report_lines.append(f'- 工作目录：{root}')
    report_lines.append(f'- 配置文件：{config_path}')
    report_lines.append(f'- 文档源配置：{sources_config_path}')
    report_lines.append(f'- 分支：{branch}')
    report_lines.append(f'')

    # 1. 读取配置，确定每本手册的主目录文件；确定托管仓库白名单
    docs = load_config_docs(config_path)
    global HOSTED_REPOS
    HOSTED_REPOS = derive_hosted_repos_from_sources_config(sources_config_path)
    report_lines.append(f'- 托管仓库：{", ".join(sorted(HOSTED_REPOS))}')
    report_lines.append(f'')
    report_lines.append(f'## 一、目录文件处理')
    report_lines.append(f'')
    report_lines.append(f'共启用 {len(docs)} 本手册：')
    for d in docs:
        report_lines.append(f'- {d["id"]}: {d["url"]}')
    report_lines.append(f'')

    main_files = []
    for d in docs:
        parsed = parse_gitcode(d['url'])
        if not parsed or parsed['kind'] != 'blob':
            report_lines.append(f'[warn] 跳过无法解析的 url: {d["url"]}')
            continue
        main_path = resolve_local(parsed['repo'], parsed['path'], root)
        if main_path is None:
            report_lines.append(f'[warn] 主目录文件本地不存在: {d["url"]}')
            continue
        main_files.append(main_path)

    # 2. 第一部分：sub_menu 递归合并
    all_subs = []
    all_cross = []
    all_warns = []
    merged_cache = {}
    for main_path in main_files:
        collected = {'subs': [], 'cross': [], 'warns': []}
        merged = merge_file(main_path, root, set(), merged_cache, collected)
        rel_main = os.path.relpath(main_path, root).replace('\\', '/')
        if merged != read_text(main_path):
            if args.dry_run:
                report_lines.append(f'[dry-run] 主目录文件待合并：{rel_main}')
            else:
                write_text(main_path, merged)
                report_lines.append(f'[ok] 主目录文件已合并：{rel_main}')
        else:
            report_lines.append(f'[skip] 主目录文件无需合并：{rel_main}')
        report_lines.append(f'  合并 sub_menu：{len(collected["subs"])} 个')
        for s in collected['subs']:
            report_lines.append(f'    - {s}')
        if collected['cross']:
            report_lines.append(f'  跨仓引用：{len(collected["cross"])} 个')
            for s in collected['cross']:
                report_lines.append(f'    - {s}')
        all_subs.extend(collected['subs'])
        all_cross.extend(collected['cross'])
        all_warns.extend(collected['warns'])
    report_lines.append(f'')
    if all_warns:
        report_lines.append(f'[warn] 存在无法合并的 sub_menu 条目：')
        for w in all_warns:
            report_lines.append(f'  - {w["parent"]}: {w["url"]}')
        report_lines.append(f'')

    # 3. 收集全部 md 文件集合
    manual_set = build_manual_set(main_files, root, merged_cache)
    report_lines.append(f'## 二、内容链接处理')
    report_lines.append(f'')
    report_lines.append(f'目录文件索引的全部 md 文件：{len(manual_set)} 个')
    report_lines.append(f'')

    # 4. 第二部分：逐个处理文件链接
    modified = 0
    processed = 0
    main_set = set(main_files)
    for f in sorted(manual_set):
        processed += 1
        content_override = merged_cache.get(f) if f in main_set else None
        if process_file_links(f, root, branch, manual_set, stats, dead_links, kept_abs,
                              content_override, write=not args.dry_run):
            modified += 1
            report_lines.append(f'[修改] {os.path.relpath(f, root).replace(chr(92), "/")}')
    if args.dry_run:
        report_lines.append(f'[dry-run] 检测到 {modified} 个文件存在链接改动（未写入）')

    report_lines.append(f'')
    report_lines.append(f'### 替换统计')
    report_lines.append(f'- 相对链接 → 绝对链接：{len(stats["rel_to_abs"])} 处')
    for old, new in stats['rel_to_abs'][:50]:
        report_lines.append(f'  - {old}  →  {new}')
    if len(stats['rel_to_abs']) > 50:
        report_lines.append(f'  ... 共 {len(stats["rel_to_abs"])} 处')
    report_lines.append(f'- 绝对链接 → 相对链接：{len(stats["abs_to_rel"])} 处')
    for old, new in stats['abs_to_rel'][:50]:
        report_lines.append(f'  - {old}  →  {new}')
    if len(stats['abs_to_rel']) > 50:
        report_lines.append(f'  ... 共 {len(stats["abs_to_rel"])} 处')
    report_lines.append(f'- 修改文件数：{modified}')
    report_lines.append(f'')

    # 5. 链接可达性校验
    report_lines.append(f'### 链接可达性校验')
    report_lines.append(f'- 相对链接目标缺失（死链）：{len(dead_links)} 处')
    for rel_file, link, reason in dead_links[:50]:
        report_lines.append(f'  - {rel_file}: {link}（{reason}）')
    if len(dead_links) > 50:
        report_lines.append(f'  ... 共 {len(dead_links)} 处')
    report_lines.append(f'- 保留绝对链接但本地无对应文件：{len(kept_abs)} 处')
    for rel_file, link, reason in kept_abs[:50]:
        report_lines.append(f'  - {rel_file}: {link}（{reason}）')
    if len(kept_abs) > 50:
        report_lines.append(f'  ... 共 {len(kept_abs)} 处')
    report_lines.append(f'')

    report_text = '\n'.join(report_lines)
    result = {
        'time': now,
        'root_dir': root,
        'config': config_path,
        'branch': branch,
        'main_files': [os.path.relpath(f, root).replace('\\', '/') for f in main_files],
        'submenu_merged': all_subs,
        'cross_repo_files': all_cross,
        'submenu_warns': all_warns,
        'manual_files': [os.path.relpath(f, root).replace('\\', '/') for f in sorted(manual_set)],
        'modified_files': modified,
        'stats': {
            'rel_to_abs': len(stats['rel_to_abs']),
            'abs_to_rel': len(stats['abs_to_rel']),
        },
        'rel_to_abs_samples': stats['rel_to_abs'][:200],
        'abs_to_rel_samples': stats['abs_to_rel'][:200],
        'dead_links': dead_links,
        'kept_absolute': kept_abs,
    }

    if args.no_report:
        return

    out_dir = os.path.join(SCRIPT_DIR, 'output')
    os.makedirs(out_dir, exist_ok=True)
    ts = datetime.datetime.now().strftime('%Y%m%d_%H%M%S')
    md_path = os.path.join(out_dir, f'report_{ts}.md')
    json_path = os.path.join(out_dir, f'report_{ts}.json')
    with open(md_path, 'w', encoding='utf-8') as f:
        f.write(report_text)
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(report_text)
    print()
    print(f'报告已写入:')
    print(f'  {md_path}')
    print(f'  {json_path}')


if __name__ == '__main__':
    main()
