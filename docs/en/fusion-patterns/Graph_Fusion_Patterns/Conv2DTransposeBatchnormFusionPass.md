# Conv2DTransposeBatchnormFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:02:20.624Z pushedAt=2026-12-23T13:42:55.409Z nl=2 -->

## Description

Fuses the Conv2DTranspose+BatchNorm/BNInference operators into the Conv2DTransposeD operator, that is, converts the input of BatchNorm or BNInference into the weight and bias inputs of Conv2DTransposeD.

![](../figures/Conv2DTransposeBatchnormFusionPass_1.png)

## Constraints

- The `groups` attribute of Conv2DTranspose must be set to `1`.
- The input type (except input x) of BatchNorm or BNInference must be const.
- Only static scenarios are supported.
- The BatchNorm operator supports only four dimensions.
