# AFullyConnectionReshapePass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T11:59:51.007Z pushedAt=2026-12-23T13:42:55.345Z nl=2 -->

## Description

Fuses the FullyConnection+Reshape operators into the AFullyConnectionReshape operator.

![](../figures/AFullyConnectionReshapePass_1.png)

After:

![](../figures/AFullyConnectionReshapePass_2.png)

## Constraints

- The number of output nodes of Reshape cannot exceed 1.
- The FullyConnection node must have the `axis` attribute, and the attribute value must be 1.
- The input and output dimensions of axis 0 of Reshape must be the same, and the output dimension cannot be 0.
