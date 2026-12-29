# SparseSoftMaxFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:09:24.883Z pushedAt=2026-12-23T13:42:55.573Z nl=2 -->

## Description

Fuses the SparseSoftmaxCrossEntropyWithLogits operator that fits the graph fusion pattern into the OneHotD and SoftmaxCrossEntropyWithLogits operators.

![](../figures/SparseSoftMaxFusionPass_1.png)

## Constraints

- Dynamic shapes are not supported.
- input0 supports only the float16 and float32 data types.
- input1 supports only the int32 data type.

## Applicable Products

<!-- npu="910b" id1 -->
Atlas A2 products
<!-- end id1 -->
