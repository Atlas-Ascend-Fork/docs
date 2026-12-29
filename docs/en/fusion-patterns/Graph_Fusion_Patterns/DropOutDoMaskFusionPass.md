# DropOutDoMaskFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:03:58.590Z pushedAt=2026-12-23T13:42:55.444Z nl=2 -->

## Description

Replaces the DropOutDoMaskV3D operator with DropOutDoMask.

After fusion, the DropOutDoMaskV3D operator is replaced with the DropOutDoMask operator. The DropOutDoMask operator can be implemented through the DSL branch using the Elemwise template and supports UB fusion.

![](../figures/DropOutDoMaskFusionPass_1.png)

After:

![](../figures/DropOutDoMaskFusionPass_2.png)

## Constraints

- When the DSA module is supported, the fusion patterns take effect and must be enabled.
- Fusion patterns must be enabled when the DropOutDoMask operator is used for UB fusion.
- One of the parent nodes of DropOutDoMaskV3D must be DSAGenBitMask, which is used as the mask input.

## Applicable Products

<!-- npu="910b" id1 -->
Atlas A2 products
<!-- end id1 -->

<!-- npu="A3" id2 -->
Atlas A3 products
<!-- end id2 -->
