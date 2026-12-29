# MatmulTransdataFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:06:51.327Z pushedAt=2026-12-23T13:42:55.508Z nl=2 -->

## Description

Reduces the number of Transdata operators in the graph from 2 to 1 through equivalent replacement.

![](../figures/MatmulTransdataFusionPass_1.png)

After:

![](../figures/MatmulTransdataFusionPass_2.png)

When the Cast operator is absent:

![](../figures/MatmulTransdataFusionPass_3.png)

After:

![](../figures/MatmulTransdataFusionPass_4.png)

## Constraints

None.
