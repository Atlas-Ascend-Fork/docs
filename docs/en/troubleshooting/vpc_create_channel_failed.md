# Failure in Creating a VPC Channel

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:48:06.358Z pushedAt=2026-12-22T06:40:32.763Z nl=2 -->

## Symptom

The error code  **HI\_ERR\_VPC\_EXIST**  is returned when  **hi\_mpi\_vpc\_create\_chn**  is called to create a channel. Information similar to the following is displayed in the log, which may vary in different versions:

```bash
device 0, chn 0 has already been created!
```

Or

```bash
dev 0 chnl 0 is busy
```

## Possible Cause

For the VPC module, when **hi\_mpi\_vpc\_create\_chn** is called to specify a channel ID and create a channel, the channel ID must not be duplicated under any circumstances. The cause is that the channel already exists.

## Fault Locating

Check the usage of the channel ID in the code.

## Solution

1. Call  **hi\_mpi\_vpc\_create\_chn**  using a unique channel ID.

2. Call  **hi\_mpi\_vpc\_sys\_create\_chn**  first so that the system allocates a unique channel ID.
