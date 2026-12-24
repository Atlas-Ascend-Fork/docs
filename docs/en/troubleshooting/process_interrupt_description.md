# Symptoms of Process Interruption Faults

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:39:57.827Z pushedAt=2026-12-22T06:40:32.748Z nl=2 -->

The abnormal exit of an application process is generally caused by the following reasons:

- Interface error: check whether the plog file contains interface errors such as  **acl\*\*\***,  **\[drv api\]**, and  **rt\*\*\***  and etc.
- Task execution error: the plog file contains errors such as  **fault kernel\_name**,  **Task run failed**  and etc.
- TaskScheduler CPU heartbeat loss: The plogs contain the error information "Device lost heartbeat", and black box logs contain the error information "HEARTBEAT EXCEPTION".
- Control CPU heartbeat loss: Syslogs contain the error information "fatal panic".
- Memory resources are not released in a timely manner: the plog file contains the  **RESOURCE\_ALLOC\_FAIL**  error.
