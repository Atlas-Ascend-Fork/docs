# TbeConvDequantVaddReluFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:15:30.969Z pushedAt=2026-12-23T13:42:55.714Z nl=2 -->

## Description

Fuses the operators into one Conv2D fusion operator in the following three modes:

![](../figures/TbeConvDequantVaddReluFusionPass_1.png)

or

![](../figures/TbeConvDequantVaddReluFusionPass_2.png)

or

![](../figures/TbeConvDequantVaddReluFusionPass_3.png)

## Constraints

The ReLU node does not support PReLU.

## Applicable Products

<!-- npu="310p" id1 -->
Atlas inference products
<!-- end id1 -->

<!-- npu="910" id2 -->
Atlas training products
<!-- end id2 -->
