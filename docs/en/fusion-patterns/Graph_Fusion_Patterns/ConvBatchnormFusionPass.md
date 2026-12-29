# ConvBatchnormFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:02:43.731Z pushedAt=2026-12-23T13:42:55.417Z nl=2 -->

## Description

Fuses Conv2d+BatchNorm or Conv3d+BatchNorm into a fused operator. When BatchNorm has 2 inputs, DepthwiseConv2d+BatchNorm is fused into a fused operator.

![](../figures/ConvBatchnormFusionPass_1.png)

After:

![](../figures/ConvBatchnormFusionPass_1.png)

## Constraints

- The conv node can be Conv2D or Conv3D. When the batchnorm node has only two inputs (mean and variance), the conv node can also be DepthwiseConv2D.
- The batchnorm node can be batchnorm or BNInference.
- The filter and bias nodes must be of const type. If the filter node is QuantWeightRollBack, fusion fails.
- The batchnorm node can have two inputs (mean and variance) or four inputs (as shown in the preceding figure). All inputs must be of const type. Otherwise, fusion fails.
- When the data node has dynamic inputs, fusion is supported.
- When the conv node has dynamic weight inputs, fusion does not apply.

## Applicable Products

<!-- npu="310p" id1 -->
Atlas inference products
<!-- end id1 -->

<!-- npu="310b" id2 -->
Atlas 200I/500 A2 inference products
<!-- end id2 -->

<!-- npu="910" id3 -->
Atlas training products
<!-- end id3 -->
