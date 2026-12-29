# MatmulConfusiontransposeUbFusion

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:13:09.911Z pushedAt=2026-12-23T13:42:55.657Z nl=2 -->

## Description

Performs UB fusion on MatMul and ConfusionTransposeD in the subgraph that meets the following pattern.

![](../figures/MatmulConfusiontransposeUbFusion_1.png)

## Constraints

Dynamic shapes are not supported.
