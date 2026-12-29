# TbeDxDeqElemQuantPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:16:13.014Z pushedAt=2026-12-23T13:42:55.728Z nl=2 -->

## Description

Performs UB fusion on DX+AscendDequant+ElementWise+AscendQuant (optional).

![](../figures/TbeDxDeqElemQuantPass_1.png)

## Constraints

- ElementWise supports Relu, LeakyRelu, and Prelu.
- DX supports Conv2DBackpropInputD, Conv2DTransposeD, and Deconvolution.
- When AscendQuant exists, ElementWise and AscendQuant dual outputs are also supported.
- Dynamic scenarios are not supported.
- This UB fusion pattern applies to DX quantization use cases.

## Applicable Products

Atlas inference products

Atlas 200I/500 A2 inference products

Atlas training products
