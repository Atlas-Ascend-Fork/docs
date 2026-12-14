# EB3000 Compilation\_Error

## Symptom

The following is error format. The placeholder %s indicates reason.

```text
Memory allocation check failed. Reason: %s
```

Error example:

```text
Memory allocation check failed. Reason: Invaild input stride: negative stride detected.
```

## Possible Cause

The allocated memory is out of the allowed range.

## Solution

Check whether the size of the specified memory is incorrectly calculated.
