# Header Files and Library Files

## Overview

CANN offers open APIs and documentation for AI operators, algorithms, and applications. These APIs are called open APIs. CANN guarantees their compatibility as the software evolves. Any deprecated APIs or user-impacting changes will be announced in the Release Notes. Typically, these APIs are found in the  **include**  directory of the installation environment.

>[!NOTE]NOTE
>CANN, like many large software platforms, has multiple parts that work together. It uses a set of internal APIs, called non-SDK APIs, for system interactions. These APIs are found in the  **pkg\_inc**  directory of the CANN open source code. Any changes to them are not announced or recorded. Developers contributing to CANN can look at the open source code to learn about these APIs. However, AI operator, algorithm, and app developers do not need these APIs to complete their tasks. If certain non-SDK APIs are deemed essential for your AI projects, you can request new open APIs by creating an issue in the  [CANN community](https://gitcode.com/cann). The project team will review your request and evaluate the feasibility.

## Header and Library File List

The following table lists the header files and library files of each component.

-   [Ascend C](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/API/ascendcopapi/docs/en/api/api_list.md)
-   [Runtime](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/API/runtimeapi/docs/en/api_ref/01_overview.md)
-   Graph Engine GE
    -   [Graph development](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/API/ascendgraphapi/docs/en/api/graph_engine_api/header_and_library_files_description.md)
    -   [DataFlow](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/others/dataflowdevg/docs/en/user_guides/dflow/dflow_api/cpp/dflow_header_files_and_library_files.md)
    -   [UDF](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/others/dataflowdevg/docs/en/user_guides/dflow/dflow_api/cpp/udf_header_files_and_library_files.md)
    -   [LLM-DataDist](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/others/llmdatadistdev/docs/en/user_guides/llm_datadist/llm_datadist_api/cpp/header_files_and_library_files.md)

-   [Operator libraries](https://www.hiascend.com/document/detail/en/CANNCommunityEdition/930/API/aolapi/docs/en/ops-lib/header_and_library.md)
-   Communication libraries
    -   [HCCL](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/commlib/hcclug/docs/en/api_ref/hccl_header_and_lib.md)
    -   [HCOMM](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/commlib/hcclug/docs/en/api_ref/hcomm_header_and_lib.md)
    -   [HIXL](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/commlib/hixlug/docs/en/api/cpp/header_files_and_library_files.md)

-   [Ascend Transformer Boost ATB](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/acce/ascendtb/ascendtb_01_0005.html)
-   [Signal Processing Boost SiP](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/acce/SiP/docs/header_files_library_files_en.md)
-   [DVPP Media Library](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/acce/dvpp/dvpp_03_0001.html)
-   [PTO-ISA](https://www.hiascend.com/en-sg/document/detail/en/CANNCommunityEdition/930/compiler/ptoisa/docs/PTO-ISA-Header-and-Library-Description.md)
