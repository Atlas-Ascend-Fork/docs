# BatchMatmulConfusiontransposeUbFusion

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:12:33.745Z pushedAt=2026-12-23T13:42:55.642Z nl=2 -->

## Description

Performs UB fusion on batch_matmul and batchmatmul_transpose in a subgraph that meets the following pattern:

![](../figures/BatchMatmulConfusiontransposeUbFusion_1.png)

## Constraints

Dynamic scenarios are not supported.

## Applicable Products

<!-- npu="310b" id1 -->
Atlas 200I/500 A2 inference products
<!-- end id1 -->

<!-- npu="310p" id2 -->
Atlas inference products
<!-- end id2 -->

<!-- npu="910" id3 -->
Atlas training products
<!-- end id3 -->
