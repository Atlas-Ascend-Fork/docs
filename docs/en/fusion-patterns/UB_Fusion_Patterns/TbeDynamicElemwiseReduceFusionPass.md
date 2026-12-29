# TbeDynamicElemwiseReduceFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:16:34.834Z pushedAt=2026-12-23T13:42:55.738Z nl=2 -->

## Description

Performs UB fusion on the subgraphs that meet the following patterns with dynamic shapes.

Pattern 1:

![](../figures/TbeDynamicElemwiseReduceFusionPass_1.png)

Pattern 2:

![](../figures/TbeDynamicElemwiseReduceFusionPass_2.png)

## Constraints

**For pattern 1:**

- Only dynamic scenarios are supported.
- Elemwise1 is required and its quantity is 1.
- CommReduce is required and its quantity is 1.
- The Elemwise2 and Elemwise3 operators are optional. Their counts may be zero, but if present, each type must not exceed five.
- Elemwise2 and Elemwise3 cannot be multi-input nodes.

**For pattern 2:**

- Only dynamic scenarios are supported.
- CommReduce is required and its quantity is 1.
- The number of Elemwise4 ranges from 1 to 5.
- Elemwise4 cannot be a multi-input node.
