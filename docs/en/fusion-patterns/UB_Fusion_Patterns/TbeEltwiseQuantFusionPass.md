# TbeEltwiseQuantFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:16:55.985Z pushedAt=2026-12-23T13:42:55.748Z nl=2 -->

## Description

Performs UB fusion on the ElemWise/Broadcast and quant nodes in the subgraphs that meet the following patterns.

![](../figures/TbeEltwiseQuantFusionPass_01.png)

or

![](../figures/TbeEltwiseQuantFusionPass_02.png)

or

![](../figures/TbeEltwiseQuantFusionPass_03.png)

## Constraints

- In an ElemWise/Broadcast+ElemWise/Broadcast+Quant use case, a maximum of five ElemWise/Broadcast nodes are supported.
- Dynamic shapes are not supported.
