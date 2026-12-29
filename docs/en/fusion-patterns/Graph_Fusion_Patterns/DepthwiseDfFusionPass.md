# DepthwiseDfFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:03:51.675Z pushedAt=2026-12-23T13:42:55.442Z nl=2 -->

## Description

Adds the TransposeD operator before the DepthwiseConv2DbackpropInput convolution operator to improve computing performance.

Before: ![](../figures/DepthwiseDfFusionPass_1.png) After:

![](../figures/DepthwiseDfFusionPass_2.png)

## Constraints

This fusion takes effect only when the filter format is NCHW.
