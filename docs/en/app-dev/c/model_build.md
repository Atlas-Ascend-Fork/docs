# Model Compilation

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:33:31.712Z pushedAt=2026-12-22T06:40:20.847Z nl=2 -->

Log in to the development environment as the running user. Use the ATC tool to compile a network model from an open-source framework (such as ONNX or TensorFlow) into an \*.om model file.

The following uses ONNX model conversion as an example to provide a command example. The user who executes the command must have read and write permissions on the relevant paths in the command.

```bash
atc --model=$HOME/module/resnet50*.onnx --framework=5 --output=$HOME/module/out/onnx_resnet50 --soc_version=<soc_version>
```

The parameters are described as follows. For details about the value ranges and constraints, see [ATC Offline Model Compilation Tool](https://gitcode.com/cann/ge/blob/9.3.0/docs/en/user_guides/atc_tools/README.md).

- **--model**: path of the model file of the ResNet-50 network.
- **--framework**: type of the original framework. **5** indicates ONNX.
- **--output**: path of the **resnet50.om** model file. Note that you need to record the path where the OM model file is saved, because it will be used in subsequent application development.
- **--soc\_version**: version of the AI processor. Replace **_<soc\_version\>_** with the actual value.

**Note:**

<!-- npu="950,A3,910b,910,310p,310b" id1 -->
- If the model conversion reports unsupported operators, develop the custom operators by referring to [Ascend C Operator Development](https://gitcode.com/cann/asc-devkit/blob/9.3.0/docs/en/guide/index.md) first, and then recompile the model.
<!-- end id1 -->
- If the model conversion reports operator compilation issues but the error information is insufficient to locate the problem, obtain the logs and graph description information, and then click [here](https://www.hiascend.com/support) to report the issue. To obtain the graph description information, set the **DUMP\_GE\_GRAPH** and **DUMP\_GRAPH\_LEVEL** environment variables, reconvert the model, and collect the graph description information of each stage during model conversion. For details about the environment variables and graph description information, see "Reference \> Dump Graph Details" in [ATC Offline Model Compilation Tool](https://gitcode.com/cann/ge/blob/9.3.0/docs/en/user_guides/atc_tools/README.md).
