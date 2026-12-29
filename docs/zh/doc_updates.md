# 最新动态

本文介绍了CANN文档的最新上线新增、变更动态，欢迎体验。

## 9.3.0

<table>
  <colgroup>
    <col style="width: 6%">
    <col style="width: 18%">
    <col style="width: 52%">
    <col style="width: 24%">
  </colgroup>
  <thead>
    <tr>
      <th>序号</th>
      <th>更新点</th>
      <th>更新说明</th>
      <th>相关文档</th>
    </tr>
  </thead>
  <tbody style="font-size:14px">
    <tr>
      <td style="font-size:14px">1</td>
      <td style="font-size:14px">新增/优化Ascend C算子开发章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">算子实践参考CV融合编程新增基于SSBuffer的核间通信介绍。</li><li style="font-size:14px">新增SIMT算子性能优化手段：指令优化——原地加法指令优化、控制流——分支处理predicate优化、内存访问——使用SoA布局提升哈希表查找效率。</li><li style="font-size:14px">新增SIMD算子性能优化手段：使用hifloat8_t实现Matmul性能优化。</li><li style="font-size:14px">新增“Device侧C++语言支持”章节，介绍C++11、C++14、C++17语言特性、Lambda表达式等在Ascend C Device侧的支持情况。</li><li style="font-size:14px">新增编程指南（通信类）章节。</li><li style="font-size:14px">技术附录新增“浮点计算”章节。</li><li style="font-size:14px">新增Tensor API矢量Reg接口编程指南。</li><li style="font-size:14px">算子实践参考补充Tensor API和C API相关案例和说明。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/programug/Ascendcopdevg/asc-devkit/docs/zh/guide/getting_started/ascend_c_overview_and_learning_path.md">Ascend C算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">2</td>
      <td style="font-size:14px">新增/优化Ascend C API章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">增强SIMT VF编程场景的ascendc_asssert接口能力。</li><li style="font-size:14px">新增SIMT API：asc_uintdiv、asc_get_uintdiv_magic_and_shift、__fmaf_ieee_rn、__mul_i32toi64、__dp2a_lo、__dp2a_hi、__dp4a、__asc_bswap16、__asc_bswap32、__asc_bswap64、__funnelshift_l、__funnelshift_lc、__funnelshift_r、__funnelshift_rc、asc_uni。</li><li style="font-size:14px">新增通信类API。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/API/ascendcopapi/docs/zh/api/api_list.md">Ascend C API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">3</td>
      <td style="font-size:14px">重构op_common接口章节</td>
      <td style="font-size:14px">op_common模块新增特性后，原有接口分类不再适用。现将math、platform、infershape三个子章节合入op_host章节，并新增op_graph接口章节。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/API/aolapi/docs/zh/ops-lib/introduction.md">算子库API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">4</td>
      <td style="font-size:14px">新增API及环境变量说明</td>
      <td style="font-size:14px"><ul><li>在Runtime运行时API的“Stream管理”章节新增aclrtNonBlockingLaunchBegin和aclrtNonBlockingLaunchEnd的接口说明。</li><li>在环境变量参考的“资源配置”章节新增ASCEND_RT_LAUNCH_BLOCKING环境变量的说明。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><ul><li><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/API/runtimeapi/docs/zh/api_ref/06_stream_management.md">Runtime运行时API</a></li><li><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/maintenref/envvar/docs/zh/env_vars/ASCEND_RT_LAUNCH_BLOCKING.md">环境变量参考</a></li></ul></td>
    </tr>
    <tr>
      <td style="font-size:14px">5</td>
      <td style="font-size:14px">新增废弃接口说明</td>
      <td style="font-size:14px">在Runtime运行时API的“概述”章节增加9.3.0版本废弃接口的说明。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/API/runtimeapi/docs/zh/api_ref/01_overview.md">Runtime运行时API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">6</td>
      <td style="font-size:14px">新增/优化PTO虚拟指令集章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">重构中英文文档目录结构，统一文档命名。</li><li style="font-size:14px">为大部分 ISA 指令文档及 IR 文档补充产品支持情况，优化 TQUANT、TLOAD、TPUSH/TPOP、TCVT、TREM/TREMS、异步通信等重点指令说明，补充约束、示例及新特性行为。</li><li style="font-size:14px">优化 CPU 模拟器、Tile/ConvTile、快速开始等开发文档，补充架构、内存、ConvTile 及构建排障等说明。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/compiler/ptoisa/docs/programming_model/machine_model.md">PTO虚拟指令集</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">7</td>
      <td style="font-size:14px">优化PTOAS章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增编译选项说明：支持后端参数透传（-mllvm、-Xbisheng、--bisheng-arg），补充 VMI 快速数学和布局搜索预算选项。</li><li style="font-size:14px">优化自动同步说明，补充运行时地址分配、多槽轮转循环及行访问循环等自动同步规则。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/compiler/ptoas/overview/what_is_ptoas.md">PTOAS</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">8</td>
      <td style="font-size:14px">优化AscendNPU IR章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">重构多缓冲配置说明：新增 --multibuffer-mode 按内存层次配置多缓冲数量的说明，并补充旧多缓冲限制选项的废弃及迁移方式。</li><li style="font-size:14px">新增自定义算子自动展平、Sub-Block 切分及相关属性说明。</li><li style="font-size:14px">新增 PipelineV2 说明，更新 CV 流水线模式及选项。</li><li style="font-size:14px">重构 PlanMemory 多级内存分配策略说明，补充各层级复用规则与示例。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/compiler/AscendNPUIR/docs/source/zh_cn/introduction/introduction.md">AscendNPU IR</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">9</td>
      <td style="font-size:14px">新增/优化毕昇编译器章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增“接口简介”章节，介绍编译器对外提供的编译接口及使用约束。</li><li style="font-size:14px">优化“编译选项”章节，调整章节位置并按工具链职能重新分类组织，修正并统一选项说明。</li><li style="font-size:14px">优化“异构编译指南”章节，聚焦 AI Core/AI CPU 异构编译步骤并补充关键使用须知。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/compiler/BishengCompiler/atlas_bisheng_10_0002.html">毕昇编译器</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">10</td>
      <td style="font-size:14px">新增/优化HCCL环境变量与API章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增环境变量“HCCL_AICPU_TASK_CACHE_ENABLE”，用于控制HCCL算子的AI CPU任务缓存开关。</li><li style="font-size:14px">新增环境变量“HCCL_USE_NET_LAYER”，指定通信域与允许通信使用的网络拓扑层。</li><li style="font-size:14px">新增“HcclSymWinGetPeerDevicePointer”接口，用于在Host侧获取对称内存窗口中对端Device地址指针。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/commlib/hcclug/docs/zh/user_guide/hccl_intro.md">HCCL集合通信库</a></td>
    </tr>
        <tr>
      <td style="font-size:14px">10</td>
      <td style="font-size:14px">新增/优化API章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增Host侧task exception回调相关接口HcommExceptionInfoInit、HcommExceptionRegisterCallback与HcommExceptionUnregisterCallback。</li><li style="font-size:14px">新增Host内存映射到Device的接口HcommMemHostMap2Dev、HcommMemHostUnmapFromDev。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/commlib/commopdev/docs/zh/comm_op_dev_guide/intro.md">通信算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">11</td>
      <td style="font-size:14px">删除AMCT相关特性章节</td>
      <td style="font-size:14px">软件删除，资料同步删除AMCT(Caffe)、AMCT(TensorFlow)和AMCT(TensorFlow,Ascend)章节中的特性。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/devaids/amct/atlasamct_16_0001.html">AMCT模型压缩工具</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">12</td>
      <td style="font-size:14px">ATC参数适配OM2特性</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">ATC中的参数适配OM2特性。</li><li style="font-size:14px">新增OM2模型介绍。</li><li style="font-size:14px">新增OM2模型内部结构介绍。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/devaids/atctool/atlasatc_16_0001.html">ATC离线模型编译工具</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">13</td>
      <td style="font-size:14px">GE图引擎接口中的参数适配OM2特性</td>
      <td style="font-size:14px">IR_BUILD参数以及options参数适配OM2特性。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/API/ascendgraphapi/atlasgeapi_07_0001.html">GE图引擎API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">14</td>
      <td style="font-size:14px">新增算子开发工具章节</td>
      <td style="font-size:14px">新增通路事件过滤使用说明。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/devaids/optool/MindStudio/26.3.0/zh/user_guide/msot_user_guide.md">算子开发工具</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">15</td>
      <td style="font-size:14px">新增SIMT API章节并扩展PyPTO Pro API内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">SIMT API新增“同步控制”、“Warp函数”章节。</li><li style="font-size:14px">新增“AI CPU API”章节，收录numel等AI CPU kernel接口。</li><li style="font-size:14px">SIMD API新增“标量原子操作”、“量化”章节，Tile计算新增“离散与聚合”、“排序”、“向量掩码”分组，Reg API新增累加器类接口。</li><li style="font-size:14px">Tensor API新增pypto.Tensor.__setitem__等接口，索引说明更名为pypto.Tensor.__getitem__，并完成数据类型章节调整。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/API/pyptoapi/docs/zh/api/index_hiascend.md">PyPTO API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">16</td>
      <td style="font-size:14px">重构PyPTO算子开发指南章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增AI CPU算子开发：新增快速入门，编程范式，开发指导及配套FAQ。</li><li style="font-size:14px">SIMT内容增强：更新“SIMT计算”、SIMT编程范式章节。</li><li style="font-size:14px">“算子开发”章节更名为“AI Core算子开发”，“高级编程”移入其下并新增SuperKernel章节。</li><li style="font-size:14px">重构“调试调优”章节：按AI Core与AI CPU拆分，“内存检测”更名为“异常检测工具”，新增AI CPU功能调试内容。</li><li style="font-size:14px">离线编译、JIT编译章节更新。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/930/programug/pyptoopdevg/docs/zh/guide/introduction.md">PyPTO算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">17</td>
      <td style="font-size:14px">新增CANNBot-DSL算子开发章节</td>
      <td style="font-size:14px">新增《CANNBot-DSL算子开发》文档，涵盖入门教程、编程指南（编程模型、SIMD/SIMT编程等）、算子实践与附录内容。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://gitcode.com/cann/cannbot-dsl/blob/master/docs/zh/guide/README.md">CANNBot-DSL算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">18</td>
      <td style="font-size:14px">新增CANNBot-DSL API章节</td>
      <td style="font-size:14px">新增CANNBot-DSL API章节，按SIMD、SIMT、Utils、AI CPU、通信（试验）五类提供接口说明。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://gitcode.com/cann/cannbot-dsl/blob/master/docs/zh/api/README.md">CANNBot-DSL API</a></td>
    </tr>
  </tbody>
</table>

## 9.2.0

<table>
  <colgroup>
    <col style="width: 6%">
    <col style="width: 18%">
    <col style="width: 52%">
    <col style="width: 24%">
  </colgroup>
  <thead>
    <tr>
      <th>序号</th>
      <th>更新点</th>
      <th>更新说明</th>
      <th>相关文档</th>
    </tr>
  </thead>
  <tbody style="font-size:14px">
    <tr>
      <td style="font-size:14px">1</td>
      <td style="font-size:14px">优化昇腾产品形态说明</td>
      <td style="font-size:14px">优化“产品系列”名称，新增NPU_ARCH、soc_series、soc_version参数说明内容。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/Glossary/productform/hardwaredesc_0001.html">昇腾产品形态说明</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">2</td>
      <td style="font-size:14px">新增Ascend C算子开发章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">补充L2 Cache切分优化说明。</li><li style="font-size:14px">新增NPU架构版本3510新特性使用说明。</li><li style="font-size:14px">“Aclnn算子工程化开发”章节进行优化调整，增加推荐阅读路径、快速入门等内容。</li><li style="font-size:14px">新增“高级编程 > 内存模型”章节，介绍缓存一致性和内存一致性的概念、原理、常见问题和解决方案等内容。</li><li style="font-size:14px">新增“基于Tensor的C++编程”章节。</li><li style="font-size:14px">新增“原子操作指令优化”章节。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/programug/Ascendcopdevg/asc-devkit/docs/zh/guide/getting_started/ascend_c_overview_and_learning_path.md">Ascend C算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">3</td>
      <td style="font-size:14px">新增PyPTO Pro编程模型内容</td>
      <td style="font-size:14px">新增支持PyPTO Pro开发模式，支持面向Tile操作的Tile编程模型内容。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/programug/pyptoopdevg/docs/zh/guide/introduction.md">PyPTO算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">4</td>
      <td style="font-size:14px">重构自定义算子入图与AutoFuse章节</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">“自定义算子入图”章节进行特性调整和目录结构调整。</li><li style="font-size:14px">优化“AutoFuse自动融合”章节：<ul><li style="font-size:14px">调整目录结构，新增“快速入门”、“启用AutoFuse”章节，环境变量的详细说明移至“附录”章节。</li><li style="font-size:14px">“启用AutoFuse”章节分两条路径分别介绍自动融合的开启模式，新增Inductor路径下的融合开启方式。</li></ul></li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/programug/graphdevg/docs/zh/user_guides/graph_dev/overview/GE_definition.md">图开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">5</td>
      <td style="font-size:14px">新增文档</td>
      <td style="font-size:14px">新增《PTOAS》文档。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/compiler/ptoas/overview/what_is_ptoas.md">PTOAS</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">6</td>
      <td style="font-size:14px">优化HCCL故障排查案例</td>
      <td style="font-size:14px">优化三个故障案例：“建链超时”、“notify_wait超时”和“通信域初始化topo探测超时”章节。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/commlib/hcclug/docs/zh/user_guide/hccl_intro.md">HCCL集合通信库</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">7</td>
      <td style="font-size:14px">重构Ascend C API文档</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">“C API”章节重构Ascend 950PR&950DT系列产品资料，细化目录结构和优化资料内部结构，完善接口功能说明、调用示例和约束说明。</li><li style="font-size:14px">“Tensor API”章节完善cube_compute_load/store、layout_structure、data_move、tensor_structure等资料。</li><li style="font-size:14px">优化“SIMT API”章节：<ul><li style="font-size:14px">补充UB复用排布规则说明。</li><li style="font-size:14px">数学库接口更新精度说明。</li><li style="font-size:14px">协作组增加grid_group、thread_group说明。</li><li style="font-size:14px">新增“SIMT指令理论性能汇总”章节。</li><li style="font-size:14px">新增整型转换函数。</li><li style="font-size:14px">新增SIMT编程场景使用的编译选项。</li></ul></li><li style="font-size:14px">新增“CheckOpResSufficient”章节。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/API/ascendcopapi/docs/zh/api/api_list.md">Ascend C API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">8</td>
      <td style="font-size:14px">新增章节</td>
      <td style="font-size:14px">新增PyPTO Pro API章节。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/API/pyptoapi/docs/zh/api/tensor_api/tensor/pypto-Tensor_introduction.md">PyPTO API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">9</td>
      <td style="font-size:14px">新增算子库NN类接口章节</td>
      <td style="font-size:14px">《算子库》手册“算子库 > 算子接口（torch_extension）”新增“NN类接口”章节。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/API/aolapi/docs/zh/ops-lib/introduction.md">算子库API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">10</td>
      <td style="font-size:14px">重组性能调优工具文档结构</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">目录结构调整，以采集工具为粒度平铺章节。</li><li style="font-size:14px">Ascend PyTorch调优工具、MindSpore调优工具、使用TensorFlow框架接口采集性能数据、使用acl Python接口采集性能数据章节调整至各自源文档发布，《性能调优工具》手册在简介中保留跳转链接。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/devaids/Profiling/docs/zh/profiling/overview.md">性能调优工具</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">11</td>
      <td style="font-size:14px">新增强化内存分析能力内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增显存OOM分析项，发生OOM时dump最新和最大内存块信息。</li><li style="font-size:14px">支持采集进程显存曲线和整卡显存曲线。</li><li style="font-size:14px">新增Host内存泄漏检测功能资料。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/devaids/msMemScope/docs/zh/quick_start/quick_start.md">内存分析工具</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">12</td>
      <td style="font-size:14px">新增AMCT量化功能内容</td>
      <td style="font-size:14px">新增AMCT（acl）场景下的量化特性以及接口说明。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/920/devaids/amct/atlasamct_16_0001.html">AMCT模型压缩工具</a></td>
    </tr>
  </tbody>
</table>

## 9.1.0

<table>
  <colgroup>
    <col style="width: 6%">
    <col style="width: 18%">
    <col style="width: 52%">
    <col style="width: 24%">
  </colgroup>
  <thead>
    <tr>
      <th>序号</th>
      <th>更新点</th>
      <th>更新说明</th>
      <th>相关文档</th>
    </tr>
  </thead>
  <tbody style="font-size:14px">
    <tr>
      <td style="font-size:14px">1</td>
      <td style="font-size:14px">CANN社区版和CANN商用版文档归一</td>
      <td style="font-size:14px">取消原“CANN社区版”和“CANN商用版”两个独立文档入口，全部资料归集至统一文档入口“CANN”。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/index/index.html">CANN文档</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">2</td>
      <td style="font-size:14px">重构Ascend C算子开发文档</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">优化“入门教程”章节：<ul><li style="font-size:14px">更新Ascend C学习路径。</li><li style="font-size:14px">新增异构系统和编程模型概括性描述。</li></ul></li><li style="font-size:14px">“编程指南”中SIMD编程模型章节进行优化调整，按照基于语言扩展层C API、基于Tensor的C++编程、基于Tpipe和TQue编程的维度进行分类。</li><li style="font-size:14px">“编程指南”新增高级编程 > SuperKernel、高级编程 > SIMT协作组章节。</li><li style="font-size:14px">对《Ascend C API》进行了大规模重构，变更点如下：<ul><li style="font-size:14px">对数据搬运API和矩阵计算API等进行了目录结构调整：相关性强的API放置在邻近位置，比如将矩阵计算相关的搬运接口放置在矩阵计算目录下。</li><li style="font-size:14px">按照场景进行API的目录结构组织：比如矩阵计算分为矩阵计算的搬入、Mmad计算、矩阵计算的搬出。</li><li style="font-size:14px">针对一类API增加必要的背景知识、概念原理介绍、通用的约束、关键特性等说明。</li><li style="font-size:14px">针对每一个API补充约束说明、参数特殊值相关说明。</li><li style="font-size:14px">新增API附录，附录中包含API流水类型汇总、理论性能汇总、接口边界值汇总等。</li></ul></li><li style="font-size:14px">新增Tensor API参考文档。Tensor API接口为试验接口，在后续版本中可能会调整或改进，不保证后续兼容性。请开发者在使用过程中关注后续版本更新。</li><li style="font-size:14px">新增矩阵计算概述和计算分形介绍的文档。</li><li style="font-size:14px">优化矢量计算API文档，补充指令约束等。</li><li style="font-size:14px">增加SIMD与SIMT混合编程性能优化概述。</li><li style="font-size:14px">搭建VitePress文档站点，提供AscendC资料预览功能。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/programug/Ascendcopdevg/docs/guide/%E5%85%A5%E9%97%A8%E6%95%99%E7%A8%8B/Ascend-C%E6%A6%82%E8%BF%B0%E4%B8%8E%E5%AD%A6%E4%B9%A0%E8%B7%AF%E5%BE%84.md">Ascend C算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">3</td>
      <td style="font-size:14px">新增CCU通信算子开发内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增“编程模型与概念 > CCU编程模型与概念”章节。</li><li style="font-size:14px">新增“通信算子开发 > CCU算子开发”章节。</li><li style="font-size:14px">通信算子开发API新增以下接口：<ul><li style="font-size:14px">控制面接口 > CCU Kernel生命周期与内存Token管理。</li><li style="font-size:14px">数据面接口 > CCU接口。</li></ul></li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/commlib/commopdev/docs/zh/comm_op_dev_guide/intro.md">通信算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">4</td>
      <td style="font-size:14px">新增图开发Pass与SuperKernel内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">自定义Pass开发 > 使用自定义Pass修改Graph > 基于Pattern匹配实现Pass（Python）。</li><li style="font-size:14px">编程指南 > SuperKernel融合范围标定。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/programug/graphdevg/atlasag_25_0081.html">图开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">5</td>
      <td style="font-size:14px">新增ATC命令行工具内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">接口参考 > Python语言接口 > pyatc接口：新增Python场景的ATC命令行工具。</li><li style="font-size:14px">图基础数据结构和接口 > options参数名说明 > ge.tiling_schedule_optimize：修改该参数级别，由原来global session级修改为all所有级别。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/API/ascendgraphapi/atlasgeapi_07_1058.html">GE图引擎 API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">6</td>
      <td style="font-size:14px">重构算子库文档</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">将历史版本中“算子库 > AI框架算子支持清单”章节独立出来，在当前版本新增《AI框架算子支持清单》手册。</li><li style="font-size:14px">新增“算子库 > 算子接口（torch_extension）”章节。</li><li style="font-size:14px">“算子接口（aclnn）”新增RAS类接口章节。</li><li style="font-size:14px">ops-cv库新增算子多平台迁移指南文档，指导开发者将算子从Atlas A2系列产品迁移至Ascend 950PR&950DT系列产品。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/API/aolapi/operatorlist_00001.html">算子库API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">7</td>
      <td style="font-size:14px">新增通信算子支持度清单</td>
      <td style="font-size:14px">相关参考 > 通信算子支持度清单：新增“Ascend 950PR&950DT系列产品”支持度清单。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/commlib/hcclug/docs/zh/user_guide/hccl_intro.md">HCCL集合通信库</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">8</td>
      <td style="font-size:14px">补充ATB构建与测试说明</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">新增测试框架指南，补充testframework编译运行依赖使用说明。</li><li style="font-size:14px">补充cxx_abi版本判断方法说明。</li><li style="font-size:14px">更新文档链接至CANN 9.1.0和PyTorch 26.0.0。</li><li style="font-size:14px">修正ATB_BUILD_DEPENDENCY_PATH及ABI判断说明，覆盖README/FAQ/测试框架指南。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/acce/ascendtb/ascendtb_0001.html">ATB加速库</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">9</td>
      <td style="font-size:14px">补充ATC框架参数说明</td>
      <td style="font-size:14px">参数说明--framework：补充说明Caffe框架在当前形态已不再演进，转模型不保证可用性的说明。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/devaids/atctool/atlasatc_16_0001.html">ATC离线模型编译工具</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">10</td>
      <td style="font-size:14px">新增章节</td>
      <td style="font-size:14px">新增“基于LLM的量化”章节。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/910/devaids/amct/atlasamct_16_0001.html">AMCT模型压缩工具</a></td>
    </tr>
  </tbody>
</table>

## 9.0.0

<table>
  <colgroup>
    <col style="width: 6%">
    <col style="width: 18%">
    <col style="width: 52%">
    <col style="width: 24%">
  </colgroup>
  <thead>
    <tr>
      <th>序号</th>
      <th>更新点</th>
      <th>更新说明</th>
      <th>相关文档</th>
    </tr>
  </thead>
  <tbody style="font-size:14px">
    <tr>
      <td style="font-size:14px">1</td>
      <td style="font-size:14px">调整快速安装文档位置</td>
      <td style="font-size:14px">《CANN 快速开始》调整至“环境准备”节点下，并变更为《CANN 快速安装》。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/cann/download?versionId=734&ids=d806%2Ch0501%2Ch0601%2Ch0702&currentTab=0">CANN 快速安装</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">2</td>
      <td style="font-size:14px">新增Ascend C SIMT与Reg编程能力内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">快速入门新增SIMD、SIMT简介，新增基于SIMT编程的快速入门章节。</li><li style="font-size:14px">编程指南中编程模型新增“AI Core SIMT编程”、“SIMD与SIMT混合编程”章节。</li><li style="font-size:14px">编程指南中编译与运行新增“AI Core SIMT编译”章节。</li><li style="font-size:14px">编程指南中语言扩展层新增SIMT BuiltIn关键字、SIMT语言扩展层C API。</li><li style="font-size:14px">算子实践参考中新增SIMT算子实现、SIMD与SIMT混合算子实现章节。</li><li style="font-size:14px">算子实践参考中新增“SIMD与SIMT混合算子性能优化”章节。</li><li style="font-size:14px">API参考中新增SIMT API章节。</li><li style="font-size:14px">新增兼容性迁移指南（220x架构版本迁移到351x架构版本）。</li><li style="font-size:14px">新增90+ Reg编程接口API，Reg矢量计算API是面向RegBase架构开发的API，用户可通过该API直接对芯片中涉及Vector计算的寄存器进行操作，实现更大的灵活性和更好的性能。</li><li style="font-size:14px">昇腾社区中，Ascend C算子开发新增可视化专区，通过视频呈现Cube和Vector算子的执行过程。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/programug/Ascendcopdevg/atlas_ascendc_map_10_0002.html">Ascend C算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">3</td>
      <td style="font-size:14px">独立发布通信算子开发文档</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">《通信算子开发》从《HCCL集合通信库》中独立出来，作为单本手册发布至“编程指南”节点下。</li><li style="font-size:14px">新增“AIV通信算子开发”章节。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/programug/commopdev/hcclopdev_000001.html">通信算子开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">4</td>
      <td style="font-size:14px">重构应用开发文档章节</td>
      <td style="font-size:14px">《应用开发》文档大纲调整，按功能特性调整一级目录，调整点如下：<ul><li style="font-size:14px">将“运行时管理”章节下的内容提升一个级别。</li><li style="font-size:14px">增补Runtime更多功能特性的开发指导，例如ACL Graph、多设备编程、进程间通信等。</li><li style="font-size:14px">将接口调用流程的内容下沉到各个具体功能特性的章节中。</li><li style="font-size:14px">单算子调用章节下的内容区分内置算子、自定义算子。</li><li style="font-size:14px">媒体数据处理、特征向量检索功能变更至“专用加速器”章节，同时在“专用加速器”章节下增加随机数生成功能的介绍。</li><li style="font-size:14px">acl API参考按组件拆分，分成Runtime API、GE API、DVPP API、特征向量检索API、API参考。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/programug/acldevg/acldevg_0001.html">应用开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">5</td>
      <td style="font-size:14px">重构图开发并新增迁移指导</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">手册大纲调整：内容进行整合与重构，开发态内容移入“编程指南”章节。</li><li style="font-size:14px">《AutoFuse自动融合用户手册》合并到《图开发》的“自动融合”章节。</li><li style="font-size:14px">《图开发》新增“附录>Session到GeSession的迁移指导”章节。</li><li style="font-size:14px">新增“编程指南>Triton入图”章节。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/programug/graphdevg/atlasag_25_0081.html">图开发</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">6</td>
      <td style="font-size:14px">按语言分类重构GE接口内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">接口参考按照语言进行分类，分为C++语言、Python语言、C语言接口，其中Python语言接口为新增接口。</li><li style="font-size:14px">C语言接口新增“模型管理和单算子调用接口”，该部分内容来自原有的acl接口。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/API/ascendgraphapi/atlasgeapi_07_0001.html">GE图引擎API</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">7</td>
      <td style="font-size:14px">新增HCCL Atlas 350配置与AIV开发内容</td>
      <td style="font-size:14px"><ul><li style="font-size:14px">《HCCL集合通信库》的“相关参考>集群信息配置”章节下，新增“rank table配置资源信息（Atlas 350 加速卡）”章节。</li><li style="font-size:14px">《HCCL集合通信库》的“通信算子开发”章节下，新增“AIV算子开发”章节。</li></ul></td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/API/hcclug/hcclug_000001.html">HCCL集合通信库</a></td>
    </tr>
    <tr>
      <td style="font-size:14px">8</td>
      <td style="font-size:14px">手册名称变更</td>
      <td style="font-size:14px">《msLeaks内存泄漏检测工具》命名变更为《内存分析工具》。</td>
      <td style="white-space: nowrap; font-size:14px"><a href="https://www.hiascend.com/document/detail/zh/CANNCommunityEdition/900/devaids/msMemScope/docs/zh/quick_start.md">内存分析工具</a></td>
    </tr>
  </tbody>
</table>
