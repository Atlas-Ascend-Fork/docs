# LayerNormSpecialTrainingFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:06:04.283Z pushedAt=2026-12-23T13:42:55.492Z nl=2 -->

## Description

Fuses the Mean/SquaredDifference/Add/Rsqrt/RsqrtGrad/Mul/Sub/AddN operator into a LayerNorm operator and two LayerNormGrad operators to improve the computing performance. See the following figure.

![](../figures/LayerNormSpecialTrainingFusionPass_01.png)

## Constraints

None.
