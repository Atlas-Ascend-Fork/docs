# D2D Copy Error During Operator Execution

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:38:19.666Z pushedAt=2026-12-22T06:40:32.743Z nl=2 -->

## Symptom

Collect the log file by referring to  [Collect Information About Process Interruption](collect_process_interrupt_info.md). The following uses  **$\{HOME\}/err\_log\_info/**  as an example of directory for storing collected logs.

The host application logs (**$\{HOME\}/err\_log\_info/log/\[run|debug\]/plog/plog-_pid_\_\*.log**) contain information about errors during the execution of SDMA tasks (that is, D2D copy tasks). An example of the log is as follows, where **YYYY‑MM‑DD‑HH:MM:SS.fff.uuu** (*year‑month‑day‑hour:minute:second.millisecond.microsecond*) indicates the time when the log is output.

```bash
[ERROR] RUNTIME(33549,python3):YYYY‑MM‑DD‑HH:MM:SS.fff.uuu [device_error_proc.cc:1226]122568 ProcessStarsSdmaErrorInfo:[FINAL][FINAL]The error from device(chipId:7, dieId:0), serial number is 1. there is a fftsplus sdma error, sdma channel is 6, sdmaState=0x6, sdmaTslotid=0x5, sdmaCxtid=0x1, sdmaThreadid=0x0, irqStatus=0x420000, cqeStatus=0x150000.
```

## Fault Root Causes

Based on the log information, obtain  **cqeStatus=0x150000**  and shift the parameter value rightwards by one digit \(**cqeStatus\>\>1**\) to compute the actual error code  **000Ah**. The meaning of it is as follows.

| Error Code | Description | Possible Cause |
| --- | --- | --- |
| 000Ah | Error reported by SDMA, indicating that COMPDATAERR occurred during SDMA data transfer. | Data exception, an error is returned when accessing HBM.<br>Generally, this error is most likely caused by an HBM bit ECC fault. |

## Solution

Search for the keyword  **event\_id**  in the slog file \(**slog/dev-os-_id_/run/event/event\__\*_.log**\) of the device, obtain the parameter value \(error code\), click  _[Health Management Fault Definition](https://support.huawei.com/enterprise/en/ascend-computing/ascend-hdk-pid-252764743)_  to obtain the manual of the corresponding version, and find the solution to the fault.
