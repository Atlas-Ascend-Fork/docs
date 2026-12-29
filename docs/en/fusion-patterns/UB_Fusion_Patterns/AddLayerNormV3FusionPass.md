# AddLayerNormV3FusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:12:10.957Z pushedAt=2026-12-23T13:42:55.634Z nl=2 -->

## Description

Performs UB fusion on the RealDiv+Add+LayerNormV3 structure or the Add+LayerNormV3 structure.

![](../figures/AddLayerNormV3FusionPass_1.png)

or

![](../figures/AddLayerNormV3FusionPass_2.png)

## Constraints

- This pattern supports only static use cases on Atlas inference accelerator cards, with data format being ND; other use cases are not supported;
- This pattern applies only when the last axis of LayerNormV3 is 320, 640, 768, 1024, 1280, or 1536.

## Applicable Products

<!-- npu="310p" id1 -->
Atlas inference products
<!-- end id1 -->
