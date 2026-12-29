# AvgPoolV2GradFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:00:36.984Z pushedAt=2026-12-23T13:42:55.364Z nl=2 -->

Changes the AvgPoolV2Grad operator into the AvgPoolV2GradD operator.

![](../figures/AvgPoolV2GradFusionPass_1.png)

## Constraints

The input `ori_input_shape` of AvgPoolV2Grad must be a const node or a data node with a value.
