# LayerNormSpecialFourGradsTrainingFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:06:03.238Z pushedAt=2026-12-23T13:42:55.489Z nl=2 -->

## Description

Similar to LayerNormSpecialTrainingFusionPass, fuses the Mean/SquaredDifference/Add/Rsqrt/RsqrtGrad/Mul/Sub/AddN operator into one LayerNorm operator and two LayerNormGrad operators to improve the computing performance. The difference is that the fusion pass matches four backward patterns and fuses two backward LayerNorm structures whose scope names are the same as those of the forward LayerNorm into the LayerNormGrad operator. See the table below.

![](../figures/LayerNormSpecialFourGradsTrainingFusionPass_01.png)

## Constraints

None.
