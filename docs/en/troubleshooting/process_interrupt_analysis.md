# Process Interruption Issue Locating

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:40:34.829Z pushedAt=2026-12-22T06:40:32.747Z nl=2 -->

You can locate the issue by following the steps below. If the issue cannot be resolved, obtain the logs and click [here](https://www.hiascend.com/support) to report the issue.

![](figures/process_interruption_fault_locating.png)

In the preparation phase, collect the CANN log files. For details about how to collect CANN log files (including application logs and device-side system logs), see [Collecting Process Interruption Issue Information](collect_process_interrupt_info.md). The directory where the collected logs are stored is represented by $\{HOME\}/err\_log\_info/ in the following sections.

The locating phase is as follows:

In the host application logs **$\{HOME\}/err\_log\_info/log/\[run|debug\]/plog/plog-_pid_\_\*.log**, run the **grep -rn "ERROR"** command. If the first error contains an error code (except errors of the E\*9\*\*\* type, which indicate internal system error codes), refer to the solutions in [Error Code Reference](usage_guide.md) to resolve the issue. If the first error does not contain an error code, continue with the following steps to troubleshoot the issue.

1. Troubleshoot API usage errors.

    From the collected host application logs, find the logs **$\{HOME\}/err\_log\_info/log/\[run|debug\]/plog/plog-_pid_\_\*.log** near the time when the process interruption issue occurred, and check whether the logs contain API errors such as "acl\*\*\*", "\[drv api\]", and "rt\*\*\*". If no such errors exist, proceed to the next step to continue troubleshooting. If errors of externally released APIs exist (APIs starting with acl are generally external APIs), check the API usage and parameter descriptions in the corresponding API reference. For errors of other internal APIs, further locate the issue based on the logs. For typical issue cases, see [SetDevice API Call Error Causing No Available Context](setdevice_error_no_context.md) and [rtMemcpyAsync Asynchronous Parameter Check Error](rtmemcpy_async_param_check_error.md).

2. Troubleshoot task execution errors.

    Follow the content in this step to first troubleshoot operator execution task errors, and then troubleshoot other task execution errors. If a task execution error exists, further locate the issue based on the corresponding error information. If no task execution error exists, proceed to [3](#li0635816105615) to continue troubleshooting.

    1. In the host application logs **$\{HOME\}/err\_log\_info/log/\[run|debug\]/plog/plog-_pid_\_\*.log**, run the **grep -rn "fault kernel\_name"**** command or run the **grep -rn "kernelName"** command to search for keywords. If the "fault kernel\_name" keyword exists and is the first error, or if an error exists at the "kernelName" keyword, it indicates an operator execution error. In this case, obtain the kernel name at the error location.
        - Log example where "fault kernel\_name" is the first error:

            ```bash
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.276 [stream.cc:1509]539029 GetError:[INIT][DEFAULT]Stream Synchronize failed, stream_id=2, retCode=0x31, [vector core exception].
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.315 [stream.cc:1512]539029 GetError:[INIT][DEFAULT]report error module_type=5, module_name=EZ9999
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.346 [stream.cc:1512]539029 GetError:[INIT][DEFAULT]Aicore kernel execute failed, device_id=0, stream_id=2, report_stream_id=2, task_id=1, flip_num=0, fault kernel_name=Add_ee98c6628030785f610b924ab1557b31_high_performance_210000000, fault kernel info ext=none, program id=0, hash=11042444066001143980.
            [INFO] GE(539029,python3):2024-03-25-11:22:02.462.391 [error_manager.cc:306]539029 ReportInterErrMessage:report error_message, error_code:EZ9999, work_stream_id:53903439029, error_mode:0
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.626 [stream.cc:1512]539029 GetError:[INIT][DEFAULT]report error module_type=5, module_name=EZ9999
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.650 [stream.cc:1512]539029 GetError:[INIT][DEFAULT][AIC_INFO] after execute:args print end
            [INFO] GE(539029,python3):2024-03-25-11:22:02.462.677 [error_manager.cc:306]539029 ReportInterErrMessage:report error_message, error_code:EZ9999, work_stream_id:53903439029, error_mode:0
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.840 [logger.cc:488]539029 StreamSynchronize:[INIT][DEFAULT]Stream synchronize failed, stream_id=2
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.883 [api_c.cc:782]539029 rtStreamSynchronize:[INIT][DEFAULT]ErrCode=507035, desc=[vector core exception], InnerCode=0x715005e
            [ERROR] RUNTIME(539029,python3):2024-03-25-11:22:02.462.913 [error_message_manage.cc:53]539029 FuncErrorReason:[INIT][DEFAULT]report error module_type=3, module_name=EE8888
            ```

        - Log example where an error exists at the "kernelName" keyword:

            ```bash
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.805.278 [task_info.cc:8323]3280125 DoCompIeteSuccForFftspIusTask:[LOAD][LOAD]fftsplus report error, retcode=0x10f,  [fftsplus task exception].
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.805.293 [stream.cc:1463]3280125 GetError:[LOAD][LOAD]Stream Synchronize failed,  stream_id = 2,  retcode=0x10f,  [fftsplus task exception].
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.805.409 [task_info.cc:8196]3280125 PrintAicAivErrorInfoForFftsPlusTask:[LOAD][LOAD]fftsplus task execute failed,  dev_id=0, stream_id=2, task_id=1948, context_id=0, thread_id=0,  err_type=11[fftsplus aicore error], pcStart=0x124dbce99914, kernelName:IncreFlashAttention_b79da629624fb10fa525b749f186c95f_high_performance_18_mix_aic
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.805.476 [task_info.cc:8196]3280125 TaskFailCallBackForFftsPlusTask:[LOAD][LOAD]fftsplus streamId=2, taskId=1948, context_id=0, expandtype=1, rtCode=0x715006c,[fftsplus task exception]
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.805.551 [engine.cc:3890]3280125 StarsResumeRtsq:[LOAD][LOAD]stop scheduling in abort failure mode: stream_id=2, sq_id=2, sq_head=1948, task_id=1948, taskType=52.
            [TRACE] GE(3280125,python3):2023-12-11-11:42:58.833.094 [status:STOP] [ge_api.cc:851]3280125 RunGraphWithStreamAsync:Session run graph with stream async finished.
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.841.081 [stream.cc:1463]3280125 GetError:[LOAD][LOAD]Stream Synchronize failed, stream_id=2, retCode=0x10f, [fftsplus task exception].
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.841.113 [stream.cc:1466]3280125 GetError:[LOAD][LOAD]report error module_type=7, module_name=EE9999
            [ERROR] RUNTIME(3280125,python3):2023-12-11-11:42:58.841.126 [stream.cc:1466]3280125 GetError:[LOAD][LOAD]fftsplus task execute failed, dev_id=0, stream_id=2, task_id=1948, context_id=0, thread_id=0.
            ```

    2. In the host application logs **$\{HOME\}/err\_log\_info/log/\[run|debug\]/plog/plog-_pid_\_\*.log**, if the "Task run failed" keyword exists and is the first error, it indicates that an internal CANN component failed to execute a task.

        In this case, use the fault diagnosis function of the ascend-dmi tool to run a stress test, and provide the stress test report and error log for further issue locating. If a stress test environment is temporarily unavailable, provide the error log first when reporting the issue later. After the issue is located based on the error, decide whether to run a stress test. The ascend-dmi tool is in the MindCluster ToolBox software package. For the compatibility between this software and CANN, click [here](https://www.hiascend.com/developer/download/community/result?module=dl+cann). For the installation and detailed usage guide of the ascend-dmi tool, click [here](https://hiascend.com/document/redirect/mindxdl-ascenddmiug).

        The **sqe\_type** at the error location in the log indicates the component or module that reported the error. When the **sqe\_type** of the first error is notify wait, determine whether the error is from an operator in the model. Check the error information in the following plog, and then continue searching for "fault kernel\_name" to find the specific operator that reported the error.

        The error log example is as follows:

        ```bash
        [ERROR]  RUNTIME(2237671,python3) :2024-01-02-11:47:51.222.069 [ engine.CC:4057 ]2479231 ProcLogicCqReport:[EXEC][EXEC]Task run failed, device_id=5,  stream_id=6,  task_id=73, sqe_type=0(ffts), errType=0x1(task exception), sqSwStatus=0
        [ERROR]  RUNTIME(2237671,python3) :2024-01-02-11:47:52.260.748 [device_error_proc.cc:1166]2479231 ProcessStarsCoreErrorInfo:[EXEC][EXEC]report error module_type=5, module_name=EZ9999
        [ERROR]  RUNTIME(2237671,python3) :2024-01-02-11:47:52.260.832 [device_error_proc.cc:1166]2479231 ProcessStarsCoreErrorInfo:[EXEC][EXEC]The error from device(chipId:5, dieId:0), serial number is 4, there is an aivec error exception, core id is 4, error code = 0x800000, dump info: pc start: 0x1240c144412c, current: 0x1240c1444210, vec error infor 0x5104540702, mte error info: 0x1003000072, ifu error info: 0x4289505b1ac00, ccu error info: 0x172d1b826001020, cube error info: 0, biu error info:0, aic error mask: 0x6500020bd000288, para base: 0x124100043000.
        [ERROR]  RUNTIME(2237671,python3) :2024-01-02-11:47:52.260.911 [device_error_proc.cc:1178]2479231 ProcessStarsCoreErrorInfo:[EXEC][EXEC]report error module_type=5, module_name=EZ9999
        [ERROR]  RUNTIME(2237671,python3) :2024-01-02-11:47:52.260.922 [device_error_proc.cc:1178]2479231 ProcessStarsCoreErrorInfo:[EXEC][EXEC]The extend info: errorcode:(0x800000, 0, 0) errorStr: The DDR address of the MTE instruction is out of range. fixp_error0 info: 0x3000072, fixp_error1: 0x10 fsmId:0, tslot:0, thread:0, ctxid:0, blk:0, sublk:0, subErrType:4
        ```

3. Troubleshoot heartbeat loss issues.<a id="li0635816105615"></a>
    - If the "RESOURCE\_ALLOC\_FAIL" keyword exists in the host application logs **$\{HOME\}/err\_log\_info/log/\[run|debug\]/plog/plog-_pid_\_\*.log**, it indicates that resources are not released. Check the code logic of the application and release resources such as memory in a timely manner after they are used.
    - If the "Device lost heartbeat" keyword exists in the host application logs (**\${HOME}/err_log_info/log/[run|debug]/plog/plog-pid_*.log**) and the "HEARTBEAT EXCEPTION" keyword exists in the device-side black box log history.log (in the **$\{HOME\}/err\_log\_info/report/\*/hisi\_logs** directory), it indicates TaskScheduler CPU heartbeat loss. Obtain the logs and click [Link](https://www.hiascend.com/support) to report the issue.
    - If the "fatal panic" keyword exists in the device-side syslog (in the **$\{HOME\}/err\_log\_info/report/\*/message** directory), it indicates Control CPU heartbeat loss. Obtain the logs and click [here](https://www.hiascend.com/support) to report the issue.
