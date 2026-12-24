# Disabling Data Cache Optimization

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:20:06.522Z pushedAt=2026-12-22T06:40:20.824Z nl=2 -->

If you do not disable data cache optimization during model conversion, it is enabled by default. Enabling data cache optimization improves computing efficiency and performance. However, some operators may not cover all scenarios in their implementation, which affects precision. Therefore, you can try disabling data cache optimization when precision issues occur.

If the precision meets the requirement after the data cache optimization feature is disabled, the problematic operator still needs to be identified. After obtaining the logs, click [here](https://www.hiascend.com/support) to report an issue. After the operator issue is resolved, it is recommended that data cache optimization remain enabled.

1. When using the ATC tool to convert a model, add the advanced parameter **--buffer\_optimize** to disable data cache optimization.

    The parameter is set as follows:

    ```bash
    --buffer_optimize=off_optimize
    ```

    For details about this parameter, see "Parameter Description \> Advanced Function Parameters \> Model Tuning Options \> --buffer\_optimize" in [ATC Offline Model Compilation Tool](https://gitcode.com/cann/ge/blob/9.3.0/docs/en/user_guides/atc_tools/README.md).

2. Perform inference again using the converted OM model.

>**Note:**
>Before reporting an issue, set the **DUMP\_GE\_GRAPH** and **DUMP\_GRAPH\_LEVEL** environment variables, convert the model again, and print the graph description information of each stage during model conversion. For details about the environment variables and graph description information, see "References \> Dump Graph Details" in *Ascend Tensor Compiler (ATC)*.
