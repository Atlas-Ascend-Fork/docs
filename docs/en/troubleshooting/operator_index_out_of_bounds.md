# Index Operator Out of Range

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:38:20.259Z pushedAt=2026-12-22T06:40:32.745Z nl=2 -->

## Symptom

The host application logs \(**log/\[run|debug\]/plog/plog-_pid_\__\*_.log**\) contain the  **0x800000**  error of the index operator.

Common index operators include GatherV2 \(the API corresponding to PyTorch is  **index\_select**\), Scatter \(the API corresponding to PyTorch is  **scatter\_update**\), and GatherElements \(the API corresponding to PyTorch is  **gather**\). Generally, the input names of this type of operators are  **index**  and  **indices**.

## Fault Root Causes

Due to performance reasons, operators of this type cannot perform index out-of-range check. Therefore, the error cannot be correctly reported. When the index is out of range, the AI Core error of the  **0x800000**  may occur.

## Solution

Take the GatherV2 operator as an example. The API of PyTorch corresponding to this operator is  **index\_select**:

```py
torch.index_select(input, dim, index, *, out=None)
```

This operator involves parameters such as input, dim, and index. If this operator reports 0x800000, developers can use the Python print function to print the shape of input, the value of dim, and the value of index. This further confirms that the error is index out of bounds. Then, by reviewing the code, locate the source of index. The rules are as follows:

```py
0 <= index[i] < input.shape[dim]
```
