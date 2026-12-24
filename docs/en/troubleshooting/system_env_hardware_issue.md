# System Environment/Hardware Problems

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:41:13.987Z pushedAt=2026-12-22T06:40:32.750Z nl=2 -->

## Analysis Result

If the following analysis conclusion is provided in the  **info.txt**  file, the fault is generally caused by the system environment or hardware.

```text
"**********************Root cause conclusion******************"
Failed to execute the built-in sample operator. Check the environment.
```

## Fault Root Causes

When the msaicerr tool is used for analysis, a benchmark operator runs. The benchmark operator does not perform complex calculation and it only calls vector instructions, cube instructions, and instructions for movement from GM to UB, from UB to GM, and from UB to UB. These instructions are necessary for the minimum process of an operator. In normal cases, the operator can run properly. If the information in the analysis result is displayed, the benchmark operator fails to run, and the system environment or hardware functions are abnormal.

>**NOTE:** 
>Generally, the first operator on the network reports an AI Core error.

## Solution

If this issue occurs, [MindCluster ToolBox](https://www.hiascend.com/en/software/mindx-dl) can be used to check whether the system environment and hardware are normal. If the fault cannot be resolved, submit an issue on the [https://gitcode.com/cann website](https://gitcode.com/cann) with the fault information collected by asys and the analysis result files of the msaicerr tool to obtain help.
