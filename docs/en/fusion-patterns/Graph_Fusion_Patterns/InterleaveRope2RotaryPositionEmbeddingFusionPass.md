# InterleaveRope2RotaryPositionEmbeddingFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:05:44.403Z pushedAt=2026-12-23T13:42:55.484Z nl=2 -->

## Description

Fuses the InterleaveRope operator into the RotaryPositionEmbedding operator, as shown in the following fusion.

![](../figures/InterleaveRope2RotaryPositionEmbeddingFusionPass_1.png)

## Constraints

You are advised not to disable this pattern. Otherwise, the InterleaveRope Ascend IR function will be unavailable.

## Applicable Products

<!-- npu="950" id1 -->
Ascend 950PR&950DT products
<!-- end id1 -->
