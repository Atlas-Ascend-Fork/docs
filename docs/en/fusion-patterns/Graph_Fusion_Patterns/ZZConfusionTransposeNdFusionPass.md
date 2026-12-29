# ZZConfusionTransposeNdFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:11:51.570Z pushedAt=2026-12-23T13:42:55.649Z nl=2 -->

## Description

Replaces the ConfusionTransposeD operator in the ND format with the Transpose operator in static scenarios.

![](../figures/ZZConfusionTransposeNdFusionPass_1.png)

## Constraints

- The input and output formats must be ND.
- Only static shapes are supported.
- The value of the `perm` attribute must be within the range of `[0, input rank]`.

## Applicable Products

<!-- npu="910b" id1 -->
Atlas A2 products
<!-- end id1 -->
