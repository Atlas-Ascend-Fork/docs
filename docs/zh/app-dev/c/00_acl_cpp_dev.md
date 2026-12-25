# 应用开发编程指南

- [环境准备](environment_preparation.md)
- [快速入门](quickstart.md)
  <!-- npu="960,950,A3,910b,910,310p,310b" id1 -->
  - [编程模型](https://gitcode.com/cann/runtime/blob/master/docs/zh/quick_start/Runtime_programming_model.md)
  <!-- end id1 -->
  - [入门样例](getting_started_sample.md)
  - [头文件和库文件说明](header_and_library_files_desc.md)

- [初始化](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/01_initialization.md)
- [内存管理](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/02_memory_management.md)
- [数据复制](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/02-01_data_copy.md)
- [Stream管理](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/03-02_stream_management.md)
- [同步管理](synchronization_management.md)
  - [基于Event同步](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/03-05_event_management.md)
  - [基于Notify同步](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/03-06_notify_management.md)
  <!-- npu="960,950,A3,910b" id7 -->
  - [内存语义同步](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/03-07_memory_semantic_synchronization.md)
  <!-- end id7 -->

- [单算子调用](single_operator_invoke.md)
  - [CANN内置算子调用](CANN_built_in_operators.md)
  - [CANN自定义算子调用](CANN_custom_operators.md)
    - [AI Core自定义算子加载](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/03-03_kernel_loading_and_execution.md)

<!-- npu="960,950,A3,910b,910,310p,310b" id2 -->
- [专用加速器](dedicated_accelerators.md)
  <!-- npu="A3,910b" id3 -->
  - [随机数生成（Random）](system_tasks_random.md)
  <!-- end id3 -->
  <!-- npu="950,A3,910b,910,310p,310b" id4 -->
  - [媒体数据处理（DVPP）](DVPP.md)
    - [媒体数据处理功能简介](DVPP_overview.md)
    - [媒体数据处理多版本接口的差异](DVPP_multiple_versions_differences.md)
    - [各产品型号功能支持情况](functions_supported_status.md)
    - [媒体数据处理算子](DVPP_operators.md)
    - [媒体数据处理V2](DVPP_V2.md)
      - [DVPP图像/视频处理](DVPP_image_video_processing.md)
        - [VPC图片处理典型功能](DVPP_V2_VPC.md)
        - [JPEGD图片解码](DVPP_V2_JPEGD.md)
        - [JPEGE图片编码](DVPP_V2_JPEGE.md)
        - [PNGD图片解码](DVPP_V2_PNGD.md)
        - [VDEC视频解码](DVPP_V2_VDEC.md)
        - [VENC视频编码](DVPP_V2_VENC.md)

      <!-- npu="310b" id5 -->
      - [Camera场景视频数据获取和处理](Camera_video_obtaining_and_processing.md)
        - [视频数据获取功能](video_obtaining.md)
        - [视频数据获取+VPSS视频处理功能](video_obtaining_VPSS_processing.md)

      - [NVR场景视频解码、处理和显示](NVR_video_decoding_processing_displaying.md)
      - [NVR场景语音对讲](NVR_voice_intercom.md)
      - [音频获取&音频播放](audio_obtaining_and_playback.md)
      <!-- end id5 -->

    - [媒体数据处理V1](DVPP_V1.md)
      - [VPC图片处理典型功能](DVPP_V1_VPC.md)
      - [JPEGD图像解码](DVPP_V1_JPEGD.md)
      - [JPEGE图片编码](DVPP_V1_JPEGE.md)
      - [PNGD图片解码](DVPP_V1_PNGD.md)
      - [VDEC视频解码](DVPP_V1_VDEC.md)
      - [VENC视频编码](DVPP_V1_VENC.md)

    - [高性能编程建议](high_performance_programming_suggestions.md)
      - [使用媒体数据处理V1版本接口](using_DVPP_V1_APIs.md)
        - [采用VPC多功能组合接口](DVPP_V1_VPC_multi_functional_combined_interface.md)
        - [采用VPC批处理接口](DVPP_V1_using_VPC_batch_processing_API.md)
        - [合理选择VDEC视频解码输出格式和分辨率](DVPP_V1_properly_selecting_VDEC_output_format_resolution.md)
        - [合理使用VDEC解码跳帧](DVPP_V1_properly_using_VDEC_decoding_frame_skipping.md)
        - [VPC处理时合理选择输出格式](DVPP_V1_VPC_properly_selecting_output_format.md)

      - [使用媒体数据处理V2版本接口](using_DVPP_V2_APIs.md)
        - [采用VPC多功能组合接口](DVPP_V2_VPC_multi_functional_combined_interface.md)
        - [采用VPC批处理接口](DVPP_V2_using_VPC_batch_processing_API.md)
        - [合理选择VDEC视频解码输出格式和分辨率](DVPP_V2_properly_selecting_VDEC_output_format_resolution.md)
        - [合理使用VDEC解码跳帧](DVPP_V2_properly_using_VDEC_decoding_frame_skipping.md)
        - [VPC处理时合理选择输出格式](DVPP_V2_VPC_properly_selecting_output_format.md)
        - [合理设置队列深度](DVPP_V2_properly_set_queue_depth.md)
  <!-- end id4 -->

  <!-- npu="310p" id6 -->
  - [特征向量检索（FV）](feature_vector_search.md)
  <!-- end id6 -->
<!-- end id2 -->

- [模型推理](model_inference.md)
  - [模型推理简介](model_inference_overview.md)
  - [模型编译](model_build.md)
  - [静态Shape输入模型推理](static_shape_model_inference.md)
    - [模型加载](model_load.md)
    - [模型执行](model_execute.md)
    - [模型卸载](model_unload.md)

  - [异步模型推理](async_model_inference.md)
  - [多模型串联推理](multi_model_inference.md)
  - [队列方式模型推理](queue_model_inference.md)
  - [模型动态AIPP推理](dynamic_AIPP_inference.md)
    - [概念及使用约束](AIPP_concepts_constraints.md)
    - [动态AIPP（单个动态AIPP输入）](single_dynamic_AIPP_input.md)
    - [动态AIPP（多个动态AIPP输入）](multi_dynamic_AIPP_inputs.md)

  - [模型动态Shape输入推理](dynamic_shape_model_inference.md)
    - [概念及使用约束](dynamic_shape_concepts_constraints.md)
    - [动态Batch/动态分辨率/动态维度（设置多档维度值）](dynamic_batch_resolution_dims.md)
    - [动态Shape输入（设置Shape范围）](dynamic_shape_range.md)

  - [权重更新](weight_update.md)
    - [权重更新（由系统管理内存）](weight_update_system_manages_memory.md)
    - [权重更新（由用户管理内存）](weight_update_user_manages_memory.md)

  - [精度/性能优化](precision_performance_optimization.md)
    - [调优简介](precision_performance_optimization_overview.md)
    - [模型推理精度提升建议](model_inference_precision_optimization.md)
      - [精度提升简介](model_inference_precision_optimization_overview.md)
      - [算子精度导致推理结果不达标](operator_precision_issues.md)
        - [问题描述](operator_precision_issues_desc.md)
        - [问题定位流程](operator_precision_issues_positioning_process.md)
        - [配置精度模式](config_precision_mode.md)
        - [关闭数据缓存优化](disable_data_cache_optimization.md)
        - [关闭融合规则](disable_fusion_rules.md)
        - [检查数据处理或配置](check_configuration.md)
        - [案例介绍](operator_precision_issues_cases.md)

    - [模型推理性能调优建议](model_inference_performance_optimization.md)
      - [模型推理性能调优思路](model_inference_performance_optimization_process.md)
      - [使用AOE工具调优模型](AOE_tune_model.md)
      - [采集&解析性能数据](collection_parsing_performance_data.md)
      - [使用AMCT工具压缩模型](AMCT_compress_model.md)
        - [基于精度的自动量化](accuracy_based_automatic_quantization.md)
        - [关于增加校准集的建议](increasing_calibration_set.md)
        - [查找量化场景下的精度损失层](identify_quantization_precision_loss_layers.md)
        - [配置skip\_layers跳过量化损失大的层](set_skip_layers.md)

<!-- npu="960,950,A3,910b,310p" id8 -->
- [ACL Graph](ACL_Graph.md)
  - [单流捕获](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/04-01_single_stream_capture.md)
  - [跨流捕获](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/04-02_cross_stream_capture.md)
  - [任务更新](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/04-03_task_update.md)
<!-- end id8 -->

<!-- npu="960,950,A3,910b,910,310p,310b" id11 -->
- [多设备编程](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/05_multi_device_programming.md)
<!-- end id11 -->

- [Context管理](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/06_context_management.md)

<!-- npu="960,950,A3,910b,910,310p,310b" id12 -->
- [进程间通信](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/07_inter_process_communication.md)
<!-- end id12 -->
<!-- npu="960,950,A3,910b,910,310p" id10 -->
- [集合通信](hccl.md)
<!-- end id10 -->
<!-- npu="950,A3,910b" id9 -->
- [单边通信](hixl.md)
<!-- end id9 -->
- [应用调试](app_debug.md)
  - [获取运行时错误码](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/10_runtime_troubleshooting.md)
  - [查看日志](view_logs.md)
  - [性能分析](performance_analysis.md)

- [兼容性处理](https://gitcode.com/cann/runtime/blob/master/docs/zh/dev_guide/11_compatibility_handling.md)

- [附录](appendix.md)
  - [使用约束](constraints.md)
  - [FAQ案例集](FAQ_cases.md)
