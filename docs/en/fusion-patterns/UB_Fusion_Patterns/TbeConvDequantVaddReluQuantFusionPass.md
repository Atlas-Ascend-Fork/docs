# TbeConvDequantVaddReluQuantFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:15:34.642Z pushedAt=2026-12-23T13:42:55.716Z nl=2 -->

## Description

Fuses the operators into one conv2d fusion operator in the following seven patterns:

![](../figures/TbeConvDequantVaddReluQuantFusionPass_1.png)

or

![](../figures/TbeConvDequantVaddReluQuantFusionPass_2.png)

or

![](../figures/TbeConvDequantVaddReluQuantFusionPass_3.png)

or

![](../figures/TbeConvDequantVaddReluQuantFusionPass_4.png)

or

![](../figures/TbeConvDequantVaddReluQuantFusionPass_5.png)

or

![](../figures/TbeConvDequantVaddReluQuantFusionPass_6.png)

or

![](../figures/TbeConvDequantVaddReluQuantFusionPass_7.png)

## Constraints

- The vadd node must be an Add operator.
- The readselect operator node is not required in the following scenarios:
    - The nodes matched by the fusion pass contain the ReLU node.
    - When multiple Conv+Dequant nodes exist and the Cin of a Conv is greater than that of the matched Conv node, the Conv+Dequant node with a larger Cin is matched.

## Applicable Products

<!-- npu="310p" id1 -->
Atlas inference products
<!-- end id1 -->

<!-- npu="910" id2 -->
Atlas training products
<!-- end id2 -->
