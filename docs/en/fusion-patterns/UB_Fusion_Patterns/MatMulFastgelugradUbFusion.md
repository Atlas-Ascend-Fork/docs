# MatMulFastgelugradUbFusion

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:13:15.572Z pushedAt=2026-12-23T13:42:55.662Z nl=2 -->

## Description

Performs UB fusion on MatMul/GEMM and Elemwise in the subgraphs that meet the following patterns.

![](../figures/MatMulFastgelugradUbFusion_1.png)

## Constraints

Dynamic shapes are not supported.
