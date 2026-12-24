# Network Issue Causes Moe Dispatch/Combine Operator Execution Error

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:37:36.338Z pushedAt=2026-12-22T06:40:32.744Z nl=2 -->

## Symptom

In the Atlas A3 products scenario, the host-side Runtime reports an execution error. In the application running log, Runtime prints the key information of fault kernel\_name and func\_name, where fault kernel\_name is the MoeDistributeDispatchV2 and MoeDistributeCombineV2 operators, and the reported error is " errcode:\(0x800000, 0, 0\) errorStr: The DDR address of the MTE instruction is out of range".

In the Ascend EP form, the application running log is by default under the $HOME/ascend/log/\[run|debug\]/plog path, and the log file is plog-_pid\_\*_.log.

```bash
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [stars_engine.cc:1502]1254 ProcLogicCqReport:Task run failed, device_id=9, stream_id=3, task_id=5981, sqe_type=7(notify wait), errType=0x20(sq sw status error), sqSwStatus=0x16620324
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_core_proc.cc:333]1254 ProcessStarsCoreErrorInfo:report error module_type=5, module_name=EZ9999
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_core_proc.cc:333]1254 ProcessStarsCoreErrorInfo:The error from device(chipId:4, dieId:1), serial number is 1, there is an exception of fftsplus aivector error, core id is 18, error code = 0x800000, dump info: pc start: 0x12c0c6ce5000, current: 0x12c0c6ce5a6c, vec error info: 0xc3117b71b5, mte error info: 0x960700006b, ifu error info: 0x77688bb0aec0, ccu error info: 0x7ccdbee64ba3149b, cube error info: 0, biu error info: 0, aic error mask: 0x6500020bd00028c, para base: 0x12c0c86c2a98.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_core_proc.cc:353]1254 ProcessStarsCoreErrorInfo:report error module_type=5, module_name=EZ9999
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_core_proc.cc:353]1254 ProcessStarsCoreErrorInfo:The extend info: errcode:(0x800000, 0, 0) errorStr: The DDR address of the MTE instruction is out of range. fixp_error0 info: 0x700006b, fixp_error1 info: 0x96, fsmId:1, tslot:7, thread:0, ctxid:0, blk:1, sublk:0, subErrType:4.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_core_proc.cc:246]1254 HasMemUceErr:Get isSmmuFault is 0.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_core_proc.cc:369]1254 ProcessStarsCoreErrorInfo:mte error, devId=9, streamId=1634, taskId=804, errorCode=546.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [stream.cc:3285]1254 EnterFailureAbort:stream_id=3 enter failure abort.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [stream.cc:1188]1254 GetError:Stream Synchronize failed, stream_id=3, retCode=0x222, [suspect remote error].
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [model_execute_task_info.cc:593]1254 ReportErrorInfoForModelExecuteTask:model execute error, retCode=0x91, [the model stream execute failed].
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [model_execute_task_info.cc:551]1254 PrintErrorInfoForModelExecuteTask:stream_id=3, task_id=5980, sqVirtualAddr=0, head equal tail flag=0.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [model_execute_task_info.cc:507]1254 PrintErrorModelExecuteTaskFuncCall:funcCallSvmMem=0x1252011a9000, funCallMemSize=816.
[ERROR] RUNTIME(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [davinci_kernel_task.cc:1471]1254 PrintErrorInfoForDavinciTask:Aicore kernel execute failed, device_id=9, stream_id=1634, report_stream_id=3, task_id=804, flip_num=0, fault kernel_name=te_moedistributecombinev2_2dec9514b32cf64e557fcc584b62d9e99571340395f19b500a6362eb101348634ff5f1847bfbf56fb634f3ea4a8c75f0fc95d46f8ac4af1a2420c2bb85b154c9_static_bin, fault kernel info ext=te_moedistributecombinev2_2dec9514b32cf64e557fcc584b62d9e99571340395f19b500a6362eb10134863, program id=213, hash=12167788236099877968.
[ERROR] GE(1254,ker_DP25_EP25):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [error_tracking.cc:113]1254 ErrorTrackingCallback: ErrorNo: 4294967295(failed) Error happened, origin_op_name [MoeDistributeCombineV2_48], op_name [MoeDistributeCombineV2_48], task_id 804, stream_id 1634.
```

## Possible Faults

This issue will cause stream synchronization failure. The acl interface reports the error "Execute model failed", which is recorded in the plog log, and may eventually cause the inference service to be interrupted.

```bash
[ERROR] ASCENDCL(4150867,msame):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [model.cpp:699]4150867 ModelExecute: [EXEC][DEFAULT][Exec][Model]Execute model failed, ge result[507011], modelId[1]
[ERROR] ASCENDCL(4150867,msame):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [model.cpp:1547]4150867 aclmdlExecute: [EXEC][DEFAULT][Exec][Model]modelId[1] execute failed, result[507011]
```

<a id="section20876063"></a>

## Possible Cause

- Cause 1: If this issue always appears after the service starts, check whether the Ranks that constitute the EP domain span across super nodes: the MTE solution depends on the HCCS link, and the communication domain of the Ranks on which the operator executes must be within a single super node.
- Cause 2: (High-priority troubleshooting during long-duration stability testing) Check whether a network switch fault appears at the error time point, for example, network interruption, switch fault, or optical link issue causing timeout response. The network timeout response mechanism will cause cross-card communication operators to manifest as the "MTE out of range" error with error code 0x800000.
- Cause 3: (High-priority troubleshooting during long-duration stability testing) Troubleshoot whether the service processes on other cards within the EP domain exit abnormally: the exit of a remote process will cause the remote process address resources mapped to the local end to be released, and when the local end accesses the remote end during communication, it will manifest as the "MTE out of range" error with operator error code 0x800000. It is necessary to find the cause of the remote process exit, and it is prioritized to confirm whether a core file is generated.
- Cause 4: If errors exist on all cards, confirm the error time point, and prioritize troubleshooting the ERROR of the first few cards that report errors (when an instance is actively released and exits by the inference service, other cards may not have time to report errors, and the plog has no error information).
- Cause 5: If the above manifestations are all normal, the exit order of processes can be sorted out to find the earliest exited process and analyze the cause of that process exit.

## Solution

1. Collect the plog logs of all Ranks, and perform environment and log troubleshooting and confirmation according to [Possible Causes](#section20876063).
2. Search the keyword fault\_kernel\_name in the plog logs to confirm whether operator errors exist on all cards.
    - Scenario 1: If the plog log has error information, see step 4, analyze by error time order, and first view the first error log information.
    - Scenario 2: If the plog logs corresponding to the Ranks of the EP domain have no error information, check whether the corresponding Ranks have host CoreDump, and prioritize confirming the coreDump issue. If there is no host exception, see step 3, and confirm the service exit time point through the Device system log.

3. Collect the Server-side Device system log based on the msnpureport tool (collect from all Servers when the instance spans multiple Servers), enter the slog directory, globally search the keyword "app exit begin" and sort by time, confirm the first error Rank, and then proceed to step 4. For the detailed processing procedure, see [Fault Example](#section5623024911).
4. Sort the first error information.

    If the op\_type in the plog log of the first error card is MoedistributeDispatch or MoeDistributeCombine, and the error is "The DDR address of the MTE instruction is out of range", check whether a network switch fault exists at the error time point; otherwise, the "The DDR address of the MTE instruction is out of range" error within the EP domain is caused by the exception of the first error process, and it is necessary to further check the HOST and plog logs of the Rank at the exit time point to check whether there are other abnormal behaviors.

5. If the issue is still not resolved, you can obtain the logs and click [Link](https://www.hiascend.com/support) to report the issue.

<a id="section5623024911"></a>

## Fault Example

This example finds the earliest exited process through the Device system log and confirms that it belongs to Scenario 1 or Scenario 2 above.

1. Log in to the msnpureport tool that comes with the Server physical machine, and execute the following command to collect the Device system log.

    >**Note:**
    >For the acquisition and parameter description of the tool, see [msnpureport Tool](https://support.huawei.com/enterprise/en/ascend-computing/ascend-hdk-pid-252764743?category=reference-guides&subcategory=command-reference).

    ```bash
    msnpureport -f
    ```

    After execution, a folder named by timestamp is generated under the current path, assumed to be "2025-12-20-19-11-27".

2. Enter the Device log slog directory, globally search the "app exit begin" keyword and sort by time.

    ```bash
    cd 2025-12-20-19-11-27/slog
    grep -rn "app exit begin" | grep 2025-12-19-15 | awk -F"):" '{print $2}' | awk '{print $1}' | sort
    ```

    ![](figures/image_0000002506096920.png)

    The number of output lines depends on the number of processes on a single Device (die). If a single die has only 1 process, there should be 16 lines (corresponding to 16 dies); if a single die has 2 processes, there will be 32 lines, and so on. The output is sorted by time from small to large, and the first line is the earliest exit time.

    For a decode instance spanning Servers, the other Server within the same EP domain must also be viewed, for example, 32 dies across two machines.

3. Search and confirm which card it is based on the earliest time.

    For example, if the earliest timestamp is confirmed to be "15:50:03.650.471", execute the following command to confirm that the earliest exited device is device-1.

    ```bash
    grep -rn "app exit begin" | grep 2025-12-19-15 | grep "15:50:03.650.471"
    ```

    ![](figures/image_0000002538136543.png)

    >**Description:**
    >Atlas A3 products: This product uses a dual-die architecture, where two dies share the OS, and dev-os-0 contains device-0 and device-1.

4. Analyze whether there is an error before the device-1 process exit and the direct cause of the error.

    Open the device-1 process log file, view the context of "app exit begin" at the corresponding error time point, and check whether there is an error before process exit and the direct cause of the error.

    ```bash
    vi dev-os-0/debug/device-1/device-1_20251219114418919.log
    ```

    ![](figures/image_0000002537993743.png)

    Through the log, it is found that device-1 had a task error before "app exit begin" (that is, before the process exit action began). This error caused the process exit, specifically manifested as the Moe communication operator execution error in the plog of device-1. Therefore, it can basically be confirmed that this error is the direct cause of the instance exception.
