# Selecting the Right VDEC Video Decoding Output Format and Resolution for Better Performance

<!-- md-trans-meta sourceCommit=fe9f71493bcd51329a915462b5e3435e43da1db0 translatedAt=2026-12-08T03:27:46.369Z pushedAt=2026-12-22T06:40:20.836Z nl=2 -->

## Background

If you need to use DVPP for video decoding and want to obtain RGB images, on some AI processors the current video decoding API **hi\_mpi\_vdec\_send\_stream** supports output in YUV420SP or RGB888 format, and supports image resizing during decoding. Therefore, from a performance perspective, you can optimize the code logic to directly call the video decoding API **hi\_mpi\_vdec\_send\_stream** to output the RGB888 format.

**Figure 1**  Combined scenarios of VDEC decoding output  
![](figures/VDEC_output_V2.png "Combined scenarios of VDEC decoding output")

## Basic Principles

On some AI processors, the video decoding API **hi\_mpi\_vdec\_send\_stream** supports output in YUV420SP or RGB888 format. You can set API parameters to output different formats, eliminating the need to call **hi\_mpi\_vpc\_convert\_color** for format conversion and reducing the number of API calls.

If the resolution of the video stream differs from that of the model input image, the decoded image needs to be resized. You can also set the output image resolution in the video decoding API **hi\_mpi\_vdec\_send\_stream** to complete image resizing during decoding, eliminating the need to call the resizing API separately and reducing the number of API calls.

In summary, you can complete decoding, resizing, and color space conversion in the video decoding API **hi\_mpi\_vdec\_send\_stream**, reducing the number of API calls and improving performance.

## Usage Example

You can view the [sample code](DVPP_V2_VDEC.md) in VDEC video decoding.
