# AutomaticUbFusion

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:12:13.855Z pushedAt=2026-12-23T13:42:55.637Z nl=2 -->

## Description

Performs UB fusion on connected Elemwise operators that have not been involved in UB fusion. The fusion priority is the lowest.

![](../figures/AutomaticUbFusion_1.png)

## Constraints

- A maximum of 29 Elemwise operators can be fused.
- Operators that have been matched by other UB fusion patterns cannot be involved in the fusion.
- The AddN operator with more than six inputs cannot be involved in the fusion.
