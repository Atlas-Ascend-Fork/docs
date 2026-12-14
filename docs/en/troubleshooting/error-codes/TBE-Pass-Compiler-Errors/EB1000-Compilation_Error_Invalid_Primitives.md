# EB1000 Compilation\_Error\_Invalid\_Primitives

## Symptom

The following is error format. The placeholder %s indicates reason.

```text
Primitives check failed. Reason: %s
```

Error example:

```text
Primitives check failed. Reason: Input and output dtype mismatch: input is Float32, output is Int32.
```

## Possible Cause

1. The Primitives are not properly usedor not aligned.
2. Incorrect parameter types are used.
3. The correct primitive is not punched on the corresponding axis.

## Solution

Check the schedule and compute statements to ensure that the schedule is correct.
