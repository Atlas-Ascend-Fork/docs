# Conv3DbpInputBiasAddFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:02:29.080Z pushedAt=2026-12-23T13:42:55.412Z nl=2 -->

## Description

Fuses the Conv3DBackpropInput+BiasAdd operators into the Conv3DTransposeD operator. The BiasAdd input is used as the input bias of Conv3DTransposeD.

![](../figures/Conv3DbpInputBiasAddFusionPass_1.png)

## Constraints

The output data type of the Conv3DTransposeD operator is FLOAT16.
