# Conv2DbpInputBiasAddFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:02:09.842Z pushedAt=2026-12-23T13:42:55.407Z nl=2 -->

## Description

Fuses the Conv2DBackpropInput and BiasAdd operators into the Conv2DTransposeD operator.

![](../figures/Conv2DbpInputBiasAddFusionPass_1.png)

After:

![](../figures/Conv2DbpInputBiasAddFusionPass_2.png)

## Constraints

None.
