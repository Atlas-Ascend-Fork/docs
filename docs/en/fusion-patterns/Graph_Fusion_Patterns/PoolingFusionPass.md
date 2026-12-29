# PoolingFusionPass

<!-- md-trans-meta sourceCommit=unknown translatedAt=2026-12-16T12:07:38.284Z pushedAt=2026-12-23T13:42:55.529Z nl=2 -->

## Description

![](../figures/PoolingFusionPass_1.png)

After:

![](../figures/PoolingFusionPass_2.png)

## Constraints

- Dynamic shapes are not supported.
- The static fusion data type can only be float16 or int8.
- The fusion pattern takes effect for AVG Pooling only. If the network of AVG Pooling has been int8 quantized, that is, the `pool` attribute is set to `AVG` in the prototxt file, the fusion pattern must be enabled.
