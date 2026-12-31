# Copyright (c) 2026 Huawei Technologies Co., Ltd.
# This program is free software, you can redistribute it and/or modify it under the terms and conditions of
# CANN Open Software License Agreement Version 2.0 (the "License").
# Please refer to the License for details. You may not use this file except in compliance with the License.
# THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED,
# INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT, MERCHANTABILITY, OR FITNESS FOR A PARTICULAR PURPOSE.
# See LICENSE in the root of the software repository for the full text of the License.

"""Check the actual command used to index merged VitePress batches."""

import os
import tempfile
import unittest
from unittest.mock import patch

import build_vitepress as build


class PagefindCommandTest(unittest.TestCase):
    def test_merged_index_command(self):
        cases = [(None, ['npx', 'pagefind']), ('native bin/pagefind', ['native bin/pagefind'])]
        for binary, expected in cases:
            with self.subTest(binary=binary), tempfile.TemporaryDirectory() as root:
                dist = os.path.join(root, 'merged output')
                with (
                    patch.object(build, 'kill_stale_servers'),
                    patch.object(build, 'pagefind_binary', return_value=binary),
                    patch.object(build, 'pagefind_usable', return_value=True),
                    patch.object(build, 'run') as run,
                ):
                    build.merge_batches([], dist, True)
                run.assert_called_once()
                command, cwd = run.call_args.args
                end = command.index('--exclude-selectors')
                self.assertEqual(command[:end], expected + ['--site', dist])
                self.assertEqual(cwd, build.VITE_DIR)


if __name__ == '__main__':
    unittest.main()
