# Resnet50DbnDwFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:08:28.119Z pushedAt=2026-12-23T13:42:55.550Z nl=2 -->

## Description

Fuses the BNTrainingReduceGrad+Conv2DBackpropFilterD operators into the FusedDbnDw operator.

![](../figures/Resnet50DbnDwFusionPass_1.png)

After:

![](../figures/Resnet50DbnDwFusionPass_2.png)

## Constraints

Non-common fusion. This fusion is performed only for specific shapes on the ResNet-50 network.

## Applicable Products

<!-- npu="910" id1 -->
Atlas training products
<!-- end id1 -->
