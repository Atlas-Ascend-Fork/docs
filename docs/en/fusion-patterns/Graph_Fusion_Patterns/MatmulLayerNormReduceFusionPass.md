# MatmulLayerNormReduceFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:06:44.632Z pushedAt=2026-12-23T13:42:55.505Z nl=2 -->

## Description

Fuses the structure that meets the following patterns into the MatmulLayerNormReduce and LayerNormUpdate operators.

![](../figures/MatmulLayerNormReduceFusionPass_1.png)

or

![](../figures/MatmulLayerNormReduceFusionPass_2.png)

## Constraints

It takes effect only on the SDXL network.

## Applicable Products

<!-- npu="310p" id1 -->
Atlas inference products
<!-- end id1 -->
