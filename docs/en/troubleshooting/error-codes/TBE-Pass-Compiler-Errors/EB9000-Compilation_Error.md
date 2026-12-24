# EB9000 Compilation\_Error

## Symptom

The following is error format. The placeholder %s indicates reason.

```text
Compiler Error check failed. Reason: %s
```

Error example:

```text
Compiler Error check failed. Reason: Already bind thread axis.
```

## Possible Cause

The IR is invalid.

## Solution

Check that the Compute and Schedule APIs are used correctly. For details, see the TBE Custom Operator Developer Guide. If the error persists, obtain the host log and submit feedback on <https://www.hiascend.com/support>.
