# Accuracy-Based Automatic Quantization

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:16:08.166Z pushedAt=2026-12-22T06:40:20.815Z nl=2 -->

Accuracy-based automatic quantization is a feature provided for users who have certain requirements on quantization accuracy. It is implemented through the Python APIs provided by the AMCT tool. While ensuring the model accuracy required by users, this method automatically searches for the quantization configuration of the model and executes the **post-training quantization** process, ultimately generating a quantized model that meets the accuracy requirements.

**Currently, only the PyTorch, TensorFlow, and Caffe frameworks support accuracy-based automatic quantization. For detailed usage instructions, see [Ascend Model Compression Toolkit (AMCT)](https://www.hiascend.com/document/detail/en/CANNCommunityEdition/latest/devaids/amct/atlasamct_16_0001.html)**.
