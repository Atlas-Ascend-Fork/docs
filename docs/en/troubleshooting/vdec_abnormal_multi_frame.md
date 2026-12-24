# VDEC Exception Due to the Input of Multi-Frame Stream as a Single-Frame Stream

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:42:50.173Z pushedAt=2026-12-22T06:40:32.753Z nl=2 -->

## Symptom

Frame loss occurs during decoding, and an error log is generated.

A log example on the device is as follows:

```bash
User send more than one stream data, but only send one outbuf
```

>**NOTE:** 
>In EP mode, after running the decoding process, log in to the host and run the  **msnpureport -a**  command in the directory on which you have the read, write, and execute permissions to export the log information of the device.
>In RC mode, log in to the board environment and run the  **cat /proc/umap/vdec**  command to export decoding information.

## Possible Cause

VDEC video decoding currently supports only the frame-by-frame sending mode. Therefore, when the **hi\_mpi\_vdec\_send\_stream** API is called, the user is required to feed one independent frame of bitstream data and the corresponding output buffer each time. When the user feeds multi-frame data at once (that is, the input bitstream memory contains multi-frame bitstream data), VDEC video decoding succeeds in decoding only the first frame, while the remaining frames are discarded, and an ERROR log is printed.

## Solution

Check the code logic. Check whether multiple frames are read at a time in the input stream buffer \(**stream-\>addr**\) when  **hi\_mpi\_vdec\_send\_stream**  is called. If yes, modify the code logic.
