# Matmulv2FusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:07:03.777Z pushedAt=2026-12-23T13:42:55.515Z nl=2 -->

## Description

For the MatMulV2 operator with three inputs in the weight int8 quantization scenario, inserts the TransposeD operator before the input TensorB to be transposed.

![](../figures/Matmulv2FusionPass_1.png)

After:

![](../figures/Matmulv2FusionPass_2.png)

## Constraints

- The OpDesc of MatMulV2 must have the `transpose_b` attribute set to `True`.
- The number of dimensions of Tensor B must be 2, and the data type must be int8.
- The source framework MatMul IR must have the `transpose_b` attribute.
