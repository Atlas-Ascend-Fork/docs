# PaddUpdateFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:07:24.302Z pushedAt=2026-12-23T13:42:55.523Z nl=2 -->

## Description

Fuses the PadD operator that fits the graph fusion pattern into the Pad operator in static and non-5HD scenarios, and converts the attributes into inputs.

![](../figures/PaddUpdateFusionPass_1.png)

## Constraints

- The fusion pattern does not take effect in dynamic scenarios.
- The fusion pattern does not take effect when the input format is 5HD.
- The fusion pattern does not take effect when the input and output shapes are the same.
- The fusion pattern does not take effect when the input shape is in the blocklist `{1,3200,256}`.
- This fusion pattern is enabled by default in the single-operator mode and can be disabled.

## Applicable Products

<!-- npu="910b" id1 -->
Atlas A2 products
<!-- end id1 -->
