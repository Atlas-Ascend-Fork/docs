# Overview

<!-- md-trans-meta sourceCommit=e7f1288150290b95a89d9b8a1e66fd93b5e5e5f7 translatedAt=2026-12-08T05:53:45.111Z pushedAt=2026-12-21T11:49:54.491Z nl=2 -->

## Document Positioning

This manual is intended primarily for **operator invocation** scenarios and aims to help you quickly and correctly invoke the built-in operators of [CANN](https://www.hiascend.com/cann) (Compute Architecture for Neural Networks). These operators are deeply optimized and have good hardware affinity, which can accelerate network computation on AI processors.

<!-- npu="950,A3,910b,910,310p,310b" id1 -->
- If you need to perform **custom operator development or debugging**, see the [Ascend C Operator Development Guide](https://hiascend.com/document/redirect/CannCommunityOpdevAscendC).
<!-- end id1 -->
- If an issue occurs during operator call, see [Troubleshooting](https://hiascend.com/document/redirect/CannCommunitytrouble) to locate and analyze the issue.

<!-- npu="950,A3,910b,910,310p,310b" id2 -->
The source code of CANN built-in operators is open in the GitCode [CANN > Operator Library](https://gitcode.com/cann) project, where you can further learn about the community ecosystem and the operator development/contribution flow.
<!-- end id2 -->

## Operator Library Architecture

The operator library is classified by functional domain. Its position in the CANN architecture and the dependencies between libraries are shown in [Figure 1](#fig1). The operator library is classified as follows:

- **Math library**: a numerical computation operator library that provides numerical processing and computation operators at different dimensions, such as Add and Abs, covering scenarios such as tensor shape transformation, basic mathematical operations, and random number generation.
- **NN library**: neural network operators that provide common computation operators in deep learning models, such as convolution, matrix multiplication, activation functions, and normalization.
- **CV library**: computer vision operators that provide image processing and object detection operators, such as GridSample.
- **Transformer library**: large model computation operators that provide core Transformer operators, such as Attention, LayerNorm, and merged compute and communication (MC2 for short) operators.
- **RAS library**: security and maintenance operators (Reliability, Availability and Serviceability) that provide reliability, availability, and serviceability capabilities, including security, encryption, and maintenance-related operators.
- **Opbase library**: the basic framework library on which all operator libraries depend, providing basic scheduling capabilities (such as aclTensor creation/release and workspace reuse) and public dependency capabilities.

**Figure 1**  Operator library architecture diagram <a id="fig1"></a>

![Operator library architecture diagram](figures/ops_lib_architecture.png "Operator library architecture diagram")

## What Are Operators and Operator APIs

An operator is a basic function unit in AI computation, similar to a "mathematical function". For example, the Add operator is used for vector addition, and the Matmul operator is used for matrix multiplication. By combining these operators, complex neural network models can be constructed.

In actual use, operators are invoked through operator APIs.

- **Operator**: the underlying computation logic, such as addition and matrix multiplication.
- **Operator API**: the programming entry exposed by an operator. When you write code on the host side (CPU side), what you actually call are these APIs, such as the aclnn API and PyTorch API.

**Each operator may correspond to one or more operator APIs.** Taking the aclnn API as an example:

- The Add operator corresponds to the aclnnAdd and aclnnAdds APIs.
- The MatMulV3 operator corresponds to the aclnnMatmul and aclnnMatmulWeightNz APIs.

## Operator Invocation Methods

CANN operators support the following invocation methods. Select one based on the actual case.

- **aclnn API**: provides standard C APIs for all operators to facilitate calls from the host side. This is the single-operator API (also called operator host API) call method. The call flow is shown in [Figure 2](#fig2).
- **PyTorch API**: for operators that are not native to PyTorch but are common (such as neural network and large model operators), a set of torch\_extension APIs compatible with the native PyTorch style is provided. These APIs use the JIT mechanism (**torch.utils.cpp\_extension.load**) to compile the C++ Kernel Wrapper just-in-time on the first call, bridging PyTorch functions to the aclnn API. In addition, they support the TorchAir graph mode through GE Converter.
- **Ascend IR** (Intermediate Representation): implements operator call through graph construction. The GE (Graph Engine) uniformly converts mainstream AI framework operators into Ascend IR definitions, enabling accelerated execution of computation graphs on AI processors. For the graph mode call principle, see "Programming Guide" in the [Graph Development Guide](https://hiascend.com/document/redirect/CannCommunityGraphguide).

**Figure 2**  aclnn API call flow <a id="fig2"></a>

![aclnn call flow](figures/aclnn_call_flowchart.png "aclnn call flow")

## Product Support

Different products support different operator call methods. For details, see the "Product Support" section in the actual API documentation.

## Usage Guide

This chapter provides comprehensive guidance for your operator invocation journey. As a beginner, you are advised to read the documentation in the following order:

- <span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background:#0057D9;color:#FFF;font-size:13px">1</span> **Environment setup**: first see [Header Files and Library Files](header_and_library.md) to understand the CANN package installation method and the header or library files that operator call depends on.
- <span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background:#0057D9;color:#FFF;font-size:13px">2</span> **Concept understanding**: learn [Basic Concepts](https://gitcode.com/cann/ops-math/blob/9.3.0/docs/en/context/basic_concept.md) to become familiar with the basic terms and key features of operators (such as determinism and quantization mode).
- <span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background:#0057D9;color:#FFF;font-size:13px">3</span> **API invocation**: select an appropriate operator invocation method based on your business scenario. See the following table to find operators or operator APIs.

    **Table 1**  Operator list

    <table><thead>
      <tr>
        <th>API Classification</th>
        <th>Operation Guide</th>
        <th>Description</th>
      </tr></thead>
    <tbody>
      <tr>
        <td><b>Public API</b></td>
        <td><a href="https://gitcode.com/cann/opbase/blob/9.3.0/docs/en/api/nnopbase/aclnn/0_aclnn_meta_api.md">Public API</a></td>
        <td>Public Meta APIs that aclnn API call depends on, such as creating aclTensor, aclScalar, and aclIntArray.</td>
      </tr>
      <tr>
        <td rowspan="5"><b>Operator API (aclnn)</b></td>
        <td><a href="https://gitcode.com/cann/ops-math/blob/9.3.0/docs/en/menu_aclnn_api.md">Math APIs</a></td>
        <td>C APIs corresponding to mathematical computation operators, such as Add and Abs.</td>
      </tr>
      <tr>
        <td><a href="https://gitcode.com/cann/ops-nn/blob/9.3.0/docs/en/menu_aclnn_api.md">NN APIs</a></td>
        <td>Neural Network, that is, C APIs corresponding to neural network operators, such as Matmul. Currently, this type of operator accounts for the largest proportion of the entire operator library.</td>
      </tr>
      <tr>
        <td><a href="https://gitcode.com/cann/ops-cv/blob/9.3.0/docs/en/menu_aclnn_api.md">CV APIs</a></td>
        <td>Computer Vision, that is, C APIs corresponding to computer vision operators, such as GridSample.</td>
      </tr>
      <tr>
        <td><a href="https://gitcode.com/cann/ops-transformer/blob/9.3.0/docs/en/menu_aclnn_api.md">Transformer APIs</a></td>
        <td>C APIs corresponding to large model computation operators, such as FlashAttention, MC2 (merged compute and communication), and MoE (Mixture of Experts).</td>
      </tr>
      <tr>
        <td><a href="https://gitcode.com/cann/ops-ras/blob/9.3.0/docs/en/menu_aclnn_api.md">RAS APIs</a></td>
        <td>C APIs corresponding to security and maintenance operators.</td>
      </tr>
      <tr>
        <td rowspan="2"><b>Operator API (torch_extension)</b></td>
        <td><a href="https://gitcode.com/cann/ops-nn/blob/9.3.0/docs/en/menu_torch_api.md">NN APIs</a></td>
        <td>For neural network operators that are not native to PyTorch but are common, PyTorch APIs are provided, such as Matmul.</td>
      </tr>
      <tr>
        <td><a href="https://gitcode.com/cann/ops-transformer/blob/9.3.0/docs/en/menu_torch_api.md">Transformer APIs</a></td>
        <td>For large model operators that are not native to PyTorch but are common, PyTorch APIs are provided, such as FlashAttention, MC2 (merged compute and communication), and MoE.</td>
      </tr>
      <tr>
        <td><b>Ascend IR Operator Prototype</b></td>
        <td><a href="ascendIR_op_specification.md">Ascend IR Operator Specification</a></td>
        <td>Lists the operator information defined based on Ascend IR.</td>
      </tr>
    </tbody></table>

- <span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background:#0057D9;color:#FFF;font-size:13px">4</span> **Related resources**:
  - [Appendix](appendix/appendix.md): obtain common operator invocation issues (FAQ), performance optimization guides, and advanced API descriptions.
    - Provides the nnopbase APIs that aclnn API development depends on
    - Provides the op_common public APIs that operator development/invocation depends on
    - Improves operator execution performance through static Kernel
    - Common FAQs and cases during operator call
  - [AI Framework Operator Support List](https://hiascend.com/document/redirect/CannCommunityFwOplist): obtains native IR operator information of mainstream AI frameworks (such as TensorFlow and Caffe).

## Precautions

- **V version evolution**: an operator or operator API may have multiple V versions. **Select the highest V version first** (a higher version is compatible with lower versions).
- **Unsupported scenarios**: for scenarios that are **not declared as supported** in the documentation (such as specific product models, data types, and dimensions), developers are not recommended to use them, and the invocation effect cannot be guaranteed for now.
<!-- npu="910b,910,310p" id8 -->
- **Virtualized instances**: fusion operators do not support this function yet. A fusion operator is a complex operator formed by fusing multiple independent basic "small operators" (such as vector and cube operators). Its function is equivalent to that of multiple small operators, while its performance is usually better, for example, the FlashAttention operator.
<!-- end id8 -->
