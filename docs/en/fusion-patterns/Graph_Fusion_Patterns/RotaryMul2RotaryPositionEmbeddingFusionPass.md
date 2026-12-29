# RotaryMul2RotaryPositionEmbeddingFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:08:25.143Z pushedAt=2026-12-23T13:42:55.547Z nl=2 -->

## Description

Fuses the RotaryMul operator into the RotaryPositionEmbedding operator.

![](../figures/RotaryMul2RotaryPositionEmbeddingFusionPass_1.png)

## Constraints

You are advised not to disable this pattern. Otherwise, the RotaryMul Ascend IR function will be unavailable.

## Applicable Products

<!-- npu="950" id1 -->
Ascend 950PR&950DT products
<!-- end id1 -->
