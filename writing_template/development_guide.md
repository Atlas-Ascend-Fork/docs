# 开发指南写作模板

## 目录

开发指南中的推荐目录如下所示，需根据实际业务情况调整。

```text
# 简介
# 环境准备
# 快速入门
# 编程模型
# 开发内容介绍
# 功能调试
# 精度/性能调优
# API参考
# FAQ
# 附录
```

---

## 简介

这一章是为了让用户先了解所要接触的对象是什么，考虑到搜索的问题，章节标题可以叫“XXX简介”或“XXX概述”，或者根据实际业务情况调整标题。本章内容可从以下几方面介绍，对于不涉及的部分可删除：

1. XXX是什么

2. XXX在整体架构中的位置

3. XXX的使用场景和优势

4. 基本概念

   介绍本领域开发过程中的通用概念，可结合图、表等形式介绍。如果概念较多，可以拆成单独的章节，与“简介”并列，放在“简介”之后。

   若是具体特性相关的概念，不放在此处，要放在介绍具体特性的地方。

   若是整个领域的通用概念，不放在此处，要放在领域术语表中。

5. 学习路径

   如果本文内容较多，可增加学习本文档的推荐路径。

6. 使用约束

   介绍总体的使用约束、支持范围等。

> **写作示例**：
>
> - [Ascend C算子开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/getting_started/ascend_c_overview_and_learning_path.md)
> - [图开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/graphdevg/docs/zh/user_guides/graph_dev/overview/GE_definition.md)

## 环境准备

如果在简介章节已说明准备环境的入口，则不需要单独的“环境准备”章节。

如果没有在简介章节说明准备环境的入口，则需要单独的“环境准备”章节。其中，安装固件、驱动、软件的部分参见对应的安装文档，额外安装的包、环境变量配置等内容，要写出具体的安装、配置步骤。

> **写作示例**：
>
> - [Ascend C算子开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/getting_started/environment_setup.md)
> - [图开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/graphdevg/docs/zh/user_guides/graph_dev/overview/environment_setup.md)
> - [应用开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/app-dev/c/environment_preparation.md)

## 快速入门

有的开发指南本身比较简单，涉及的功能或特性易于理解，此时可以不设置快速入门章节。快速入门章节的内容定位，需基于业务侧场景确定，可以只在快速入门中介绍入门样例的执行步骤，也可以介绍XXX开发入门需掌握的基础知识、样例运行步骤、关键代码逻辑、后续学习指引等内容。

> **写作示例**：
>
> - [Ascend C算子开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/getting_started/quick_start/simd_programming/add_op_quick_start.md)
> - [图开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/graphdevg/docs/zh/user_guides/graph_dev/overview/quick_start.md)
> - [应用开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/app-dev/c/getting_started_sample.md)

## 编程模型

编程模型是一套抽象的编程范式、接口、规则等，需基于业务实际场景确定是否需要介绍。如果内容较多，也可以将其中接口部分的介绍拆出单独的章节，详细介绍接口的分类原则、命名原则、接口的一些总体使用原则、接口依赖的头文件&库文件等。

> **写作示例**：
>
> - [Ascend C算子开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/programming_guide/programming_model/programming_model_overview.md)
> - [应用开发](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/quick_start/Runtime_programming_model.md)

## 开发内容介绍

- 可从特性、功能或开发步骤等维度展开开发内容的介绍。

- 使用特性名称、功能名称或开发步骤作为一级标题，一级标题由业务侧自行讨论确定。

- 若以特性或功能维度展开介绍：
  - 特性或功能较多的情况下，关键特性或功能作为一级标题，其他特性作为二级标题收拢到更多特性中。其他特性包含哪些内容，由业务侧自行定义。
  - 特性与特性之间是并列关系，功能与功能之间也是并列关系。若有特性之间、功能之间串接起来使用的介绍，可以放在编程模型章节，也可以独立拆出一章介绍整体接口调用流程。

- 若以开发步骤维度展开介绍，有些开发点可能多处都涉及，但内容比较多、不好串接到某一个开发步骤中，那么可以考虑独立出一节来介绍，但是在开发步骤中要给出入口。

- 可从原理、概念、使用约束、接口调用流程、示例代码、参考信息等部分介绍如何开发该特性、功能或开发步骤。

- 如果各部分内容少，则无需单独的小节，依次介绍即可；如果各部分内容多，就可以独立成小节，小节的标题由业务侧自行讨论决定。不涉及的部分，可不介绍，例如某个特性无特别的概念，则不需要“概念”部分的内容。

- 如果需要大量接口配合使用完成开发，可图文结合描述调用顺序，以及开发过程中的注意点。

- 在不同场景下，涉及的原理、接口、示例代码等均有不同，这时，可以分场景介绍，一个场景一个小节。然后再在每个小节下，介绍原理、使用约束、示例代码等。

- 示例代码要用代码块标记，并设置语言类型。

> **写作示例**：
>
> - [Ascend C算子开发中的“算子编译”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/programming_guide/compilation_and_execution/operator_compilation/ai_core_operator_compilation.md)
> - [Ascend C算子开发中的“语言扩展层”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/programming_guide/language_extension/simd_builtin_keywords.md)
> - [图开发中的“构建Graph”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/graphdevg/docs/zh/user_guides/graph_dev/construct_graph/construct_graph_using_op_proto.md)
> - [图开发中的“自定义算子入图”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/graphdevg/docs/zh/user_guides/graph_dev/custom_operator_into_graph/guide.md)
> - [应用开发中的“内存管理”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/dev_guide/02_memory_management.md)
> - [应用开发中的“CANN内置算子调用”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/app-dev/c/CANN_built_in_operators.md)
> - [应用开发中的“媒体数据处理（DVPP）”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/app-dev/c/DVPP_overview.md)

## 功能调试

本节介绍功能调试的方法，例如如何获取运行时报错、在哪里查看日志或者调试的具体步骤等内容。是否涉及“功能调试”小节以及其中的具体内容，由业务侧自行定义。

> **写作示例**：
>
> - [Ascend C算子开发中的“功能调试”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/programming_guide/debug_and_tuning/functional_debug/cpu_twin_debug.md)
> - [应用开发中的“获取运行时错误码”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/dev_guide/10_runtime_troubleshooting.md)

## 精度/性能调优

涉及精度、性能调优的场景，可以在这一节用图展示调优思路，再结合文字给出操作步骤或示例代码。如果有调优的样例，也可以给出样例的参考链接。示例代码要用代码块标记，并设置语言类型。

如果精度、性能调优的内容较多，可以在这一节下继续拆分章节，章节标题由业务侧自行讨论决定。

> **写作示例**：
>
> - [Ascend C算子开发中的“性能调优”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/programug/Ascendcopdevg/docs/zh/guide/programming_guide/debug_and_tuning/performance_tuning.md)
> - [应用开发中的“模型推理>精度/性能调优”](https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/latest/others/acldevg/docs/zh/app-dev/c/precision_performance_optimization_overview.md)

## API参考

API参考可以放进开发指南，也可以独立成一本手册，由业务侧自行讨论决定。

API参考有单独的[写作模板](../writing_template/API_reference.md)。

## FAQ

该章节下的案例标题风格尽量统一（例如动宾结构），不宜过长。标题能准确概括问题现象，方便用户查找。

### 案例标题

每个案例文档中需说明问题现象、原因分析、解决措施等部分的内容，各部分的标题可由业务侧自行讨论决定。若解决措施需结合原因一起说明，那么原因分析和解决措施也可以合并。

#### 问题现象

描述问题出现的背景和现象。需要用文本方式给出错误提示，方便用户搜索，例如在代码块中给出日志示例。有的复杂案例，需以截图的方式说明日志中的错误位置，那么截图必须清晰，尽量不要截含有中文的部分，以便后续维护。

#### 原因分析

为帮助用户理解所遇到的问题，原因分析要从现象入手，充分利用开发或运维人员接触广、对产品比较了解的优势，给出问题产生的原因，让用户知其然的同时知其所以然，便于其下次自己解决问题或者能给出比本案例更好的解决办法。

#### 解决措施

根据可能的原因，一步步排查并解决问题，若解决思路比较复杂，请给出流程图体现总体排查过程，流程图请用SVG原图。操作步骤需清晰，能指导用户解决问题。

## 附录

正文不适合放但读者会查阅的补充材料（例如术语表、汇总约束表等），不影响主线阅读，放在最后的附录中。没有这些补充材料，则无需附录章节。
