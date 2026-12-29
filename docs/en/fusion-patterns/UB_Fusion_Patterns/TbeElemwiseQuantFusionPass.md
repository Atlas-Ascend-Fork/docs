# TbeElemwiseQuantFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:16:37.046Z pushedAt=2026-12-23T13:42:55.740Z nl=2 -->

## Description

Performs UB fusion on the Elemwise/Broadcast and Quant operators.

![](../figures/TbeElemwiseQuantFusionPass_01.png)

## Constraints

- The Elemwise/Broadcast operator type cannot be Eltwise.
- The Elemwise/Broadcast operator must have dual inputs.
- Dynamic shapes are not supported.
