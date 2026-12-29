# UniqueSortFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:10:46.023Z pushedAt=2026-12-23T13:42:55.604Z nl=2 -->

## Description

Splits the Unique or UniqueWithCount operator into a combination of Sort+AdjacentDifference+Cumsum+Scatter+UniqueConsecutive operators to complete the computation.

Before the split, the Unique/UniqueWithCount operator is an AI CPU operator. After the split, the Sort, AdjacentDifference, Cumsum, Scatter, and UniqueConsecutive operators are all AI Core operators.

Scenario 1:

![](../figures/UniqueSortFusionPass_1.png)

Scenario 2:

![](../figures/UniqueSortFusionPass_2.png)

## Constraints

- The output data types of idx and count are int32 and int64.
- The data types of the input x can be int64, int32, int16, int8, uint64, uint32, uint16, uint8, bfloat16, float16, and float32.
<!-- npu="950" id2 -->
- For Ascend 950PR&950DT products, this fusion pattern cannot be disabled.
<!-- end id2 -->

## Applicable Products

<!-- npu="950" id1 -->
Ascend 950PR&950DT products
<!-- end id1 -->
