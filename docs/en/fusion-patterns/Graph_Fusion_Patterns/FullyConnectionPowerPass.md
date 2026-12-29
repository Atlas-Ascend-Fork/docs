# FullyConnectionPowerPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:04:32.824Z pushedAt=2026-12-23T13:42:55.459Z nl=2 -->

## Description

Fuses the FullyConnection+Power operators into the FullyConnectionPower operator.

![](../figures/FullyConnectionPowerPass_1.png)

After:

![](../figures/FullyConnectionPowerPass_2.png)

## Constraints

- The number of FC weights cannot be less than 2.
- The input data type of FC cannot be int8 or uint8.
