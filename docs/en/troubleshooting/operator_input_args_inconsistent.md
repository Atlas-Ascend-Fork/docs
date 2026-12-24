# Inconsistency of Operator Input args Before and After Delivery

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:39:23.522Z pushedAt=2026-12-22T06:40:32.747Z nl=2 -->

## Analysis Result

If the following analysis conclusion is provided in info.txt, the issue is generally caused by an args error:

```text
"**********************Root cause conclusion******************"
If the arguments are inconsistent before and after operator execution, memory access may be out of bounds. You are advised to use the memory error detection model to locate the fault.
```

In addition, the following information is provided in the "4. Operator Input/Output Memory" section of info.txt:

```text
****************4. Operator Input/Output Memory*******************
input[0] addr: 0x124080042000 end_addr:0x124080042100 size: 0x100
input[1] addr: 0x124080022000 end_addr:0x124080022008 size: 0x8
input[2] addr: 0x0 end_addr:0x4 size: 0x4
output[0] addr: 0x0 end_addr:0x8 size: 0x8
workspace_bytes:0

args before execute: [[0x124080042000, 0x124080022000, 0x124080032000, 0x124080052000, 0x1240003e5070, 0x124080010000, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x124080010000, 0x100000001, 0x100000040, 0x100000002]]
args after  execute: [[0x124080042000, 0x124080022000, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x124080010000, 0x100000001, 0x100000040, 0x100000002]]
```

## Root Cause

By observing the printed args before execute and args after execute content above, it can be found that args are inconsistent before and after delivery. args are the input parameters of the operator kernel. The first several entries are the addresses of the input, output, workspace, and tiling\_gm (the memory that stores tiling data). If args are incorrect, an AI Core error may occur.

## Solution

If the preceding situation occurs, handle it by referring to the following methods:

Enable the operator memory error detection switch (see the following description), rerun the service through asys to collect fault information, and submit an issue through [https://gitcode.com/cann](https://gitcode.com/cann) for help.

**Inference scenario**: Perform ATC model conversion and enable the memory detection function through the --op\_debug\_config debugging option.

Assume that the configuration file for enabling the Global Memory detection function is named _gm\_debug.cfg_. The following is an example of the file content configuration:

```text
op_debug_config=ccec_O0,ccec_g,oom
```

Upload the file to the server where the ATC tool resides, for example, to _$HOME/module_. The following is an example of its usage:

```bash
--op_debug_config=$HOME/module/gm_debug.cfg
```

**Training scenario**: Enable the memory detection function by modifying the NPU default configuration item npu.global\_options\(\).op\_debug\_config.

The default configuration item needs to be modified. Set the global configuration item before initializing the NPU device. The following is an example of the call:

```py
import npu_device as npu
npu.global_options().op_debug_config="/root/gm_debug.cfg"
npu.open().as_default()
```

The gm\_debug.cfg file information is as follows:

```py
op_debug_config = ccec_O0,ccec_g,oom
```

>**Note:**
>
>- For details about the **--op\_debug\_config** debugging option, see [ATC Offline Model Compilation Tool](https://gitcode.com/cann/ge/blob/9.3.0/docs/en/user_guides/atc_tools/README.md).
>- For details about the **npu.global\_options\(\).op\_debug\_config** configuration item, see [TensorFlow 2.6.5 Model Migration](https://hiascend.com/document/redirect/canncommercial-tfmigr26).
