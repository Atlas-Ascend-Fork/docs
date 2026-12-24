# Finding Precision Loss Layers in Quantization Scenarios

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:33:22.644Z pushedAt=2026-12-22T06:40:20.846Z nl=2 -->

Currently, **only Caffe** framework models are supported. Use the precision comparison tool to find precision loss layers in quantization scenarios. The comparison mainly involves the following two steps:

1. **Locate the precision issues in the quantization phase.**

    Run the non-quantized original model (GPU/CPU) vs. the quantized original model (GPU/CPU).

2. **Locate the precision issues generated in the model conversion phase**, that is, the precision issues that occur when the quantized offline model runs on the NPU.

    Run the quantized original model (GPU/CPU) vs. the quantized offline model (with fusion rules disabled) (NPU).

**For details, see** "GPU/CPU vs NPU (Caffe Offline Inference)" in [Precision Debugging Tool](https://www.hiascend.com/document/detail/en/CANNCommunityEdition/930/devaids/ModelAccuracyAnalyzer/atlasaccuracy_16_0001.html).
