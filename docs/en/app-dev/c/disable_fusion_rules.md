# Disabling Fusion Rules

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:20:13.506Z pushedAt=2026-12-22T06:40:20.825Z nl=2 -->

If you do not specify to disable fusion rules during model conversion, fusion rules are enabled by default. Enabling fusion rules improves computing efficiency and performance, but operators may be fused with each other. Some fused operators may have scenarios that are not considered in their implementation, which affects accuracy. Therefore, when an accuracy issue occurs, you can try disabling fusion rules.

If the precision meets the requirement after fusion rules are disabled, the problematic operator still needs to be identified. After obtaining the logs, click [here](https://www.hiascend.com/support) to report the issue. After the operator issue is resolved, it is recommended that fusion rules remain enabled.

1. When using the ATC tool to convert a model, add the advanced parameter **--fusion\_switch\_file**.

    The following is an example of using the parameter:

    ```bash
    --fusion_switch_file=$HOME/module/fusion_switch.cfg
    ```

    The configuration file is named, for example, **_fusion\_switch.cfg_**. The following is a sample configuration file. Upload the configured **_fusion\_switch.cfg_** file to any directory on the server where the ATC tool is located:

    ```json
    {
        "Switch":{
            "GraphFusion":{
                "ALL":"off"
            },
            "UBFusion":{
                "ALL":"off"
             }
        }
    }
    ```

    For details about this parameter, see "Parameter Description \> Advanced Feature Parameters \> Model Tuning Options \> --fusion\_switch\_file" in [ATC Offline Model Compilation Tool](https://gitcode.com/cann/ge/blob/9.3.0/docs/en/user_guides/atc_tools/README.md).

2. Use the converted OM model to perform inference again.

>**Note:**
>Before reporting the issue, set the **DUMP\_GE\_GRAPH** and **DUMP\_GRAPH\_LEVEL** environment variables, convert the model again, and print the graph description information of each stage during model conversion. For details about the environment variables and graph description information, see "Reference \> Dump Graph Details" in *Ascend Tensor Compiler (ATC)*.
