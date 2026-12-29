# TbeConv2dAddClipMulDivFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:14:16.645Z pushedAt=2026-12-23T13:42:55.686Z nl=2 -->

## Description

Fuses the Conv2D+Add+Clip+Mul+Div (optional) operators into one operator.

![](../figures/TbeConv2dAddClipMulDivFusionPass.png)

## Constraints

None.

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
