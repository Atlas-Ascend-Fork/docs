# EB0000 Compilation\_Error

## Symptom

The following is error format. The meanings of the placeholders %s in sequence are: message, traceback.

```text
Failed to compile the operator. Reason:%s, %s
```

Error example:

```text
Failed to compile the operator. Reason:%s, %s
```

## Possible Cause

The IR is invalid.

## Solution

Check that the Compute and Schedule APIs are used correctly. For details, see the TBE Custom Operator Developer Guide. If the error persists, obtain the host log and submit feedback on https://www.hiascend.com/support.
