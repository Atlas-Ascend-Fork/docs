# EB4000 Compilation\_Error\_Invalid\_Emit\_Insn

## Symptom

The following is error format. The placeholder %s indicates reason.

```text
Insn check failed. Reason: %s
```

Error example:

```text
Insn check failed. Reason: intrinsic rule must always return vaild Expr.
```

## Possible Cause

The command parameter is incorrect.

## Solution

Check whether the offset address of the instruction map is aligned and whether the correct instruction is selected.
