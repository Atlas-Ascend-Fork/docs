# TbeConv2DBackpropDequantFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:14:40.093Z pushedAt=2026-12-23T13:42:55.692Z nl=2 -->

## Description

Performs UB fusion on DX+AscendDequant.

![](../figures/TbeConv2DBackpropDequantFusionPass_1.png)

## Constraints

- DX and AscendDequant are mandatory.
- DX supports Conv2DBackpropInputD, Conv2DTransposeD, and Deconvolution.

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
