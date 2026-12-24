# Checking Data Processing or Configuration

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:18:18.030Z pushedAt=2026-12-22T06:40:20.820Z nl=2 -->

1. Check whether the input data of the OM model and the benchmark network inference as well as the processing of the input data are consistent. If not, adjust them to be consistent.
2. Check the AIPP configuration.

    Artificial Intelligence Pre-Processing (AIPP) is used to complete image preprocessing on the AI Core, including resizing images, color space conversion (converting image formats), and mean subtraction/coefficient multiplication (changing image pixels). After data processing, the actual model inference is performed.

    If the AIPP configuration is incorrect, the input data for model inference may be inaccurate. See the "Advanced Features \> Enabling AIPP" section in [ATC Offline Model Compilation Tool](https://gitcode.com/cann/ge/blob/9.3.0/docs/en/user_guides/atc_tools/README.md) to check the AIPP configuration. If any AIPP configuration is incorrect, correct it, reconvert the model, and perform inference again.

3. Check whether the post-processing methods of the OM model and the benchmark network inference results are consistent. If not, adjust them to be consistent.
