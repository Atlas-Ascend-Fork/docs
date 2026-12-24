# Using the msaicerr Tool to Analyze AI Core Errors

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:42:52.588Z pushedAt=2026-12-22T06:40:32.754Z nl=2 -->

For details about the functions and constraints of the msaicerr tool, see [msaicerr Tool Functions and Constraints](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/msaicerr/msaicerr_functions_and_restrictions.md). For environment setup, see [msaicerr Tool Environment Setup](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/msaicerr/msaicerr_environment_preparation.md).

## Procedure

1. Sign in to the host server as the running user.
2. Use the msaicerr tool to quickly locate the key causes of AI Core errors.

    Go to the **`${Toolkit installation path}/tools/msaicerr`** directory and run the following command to extract key information related to the AI Core error based on the information collected in [Collecting AI Core Error Information](collect_ai_core_error_info.md). In the following command, `aic_err_info_timestamp` indicates the directory for storing AI Core error information. Replace it with the actual directory.

    ```bash
    python3 msaicerr.py -p ${HOME}/aic_err_info_timestamp -out $HOME/result
    ```

    In the preceding command example, the **-p** parameter is used to specify the directory for storing fault information, for example, `${HOME}/aic_err_info_timestamp`. The **-out** parameter is used to specify the path for storing the parsing result file, for example, `$HOME/result`; if the path is not specified, the parsing result is stored in the current path where the command is executed by default.

    Note: Do not execute the msaicerr tool in the directory specified by the  **-p**  parameter or its subdirectory. For example, you cannot execute the msaicerr tool in the  aic\_err\_info\_timestamp directory or its subdirectory. The directory specified by the  **-out**  parameter must not be the directory specified by the  **-p**  parameter or its subdirectory. Otherwise, the tool parsing may be suspended or fail.

    After the command is executed, you can analyze and locate the fault based on the prompt information in the  **info.txt**  file, the path of which is displayed on the terminal interface. Pay attention to the key information described in the following table. If the information collected in  [Collecting AI Core Error Information](collect_ai_core_error_info.md)  contains multiple AI Core errors, the msaicerr tool parses the AI Core error that occurs for the first time based on the log time.

    **Table  1**  Key information

    | Key Information | Possible Cause | Typical Case and Handling Method |
    | --- | --- | --- |
    | Failed to execute the built-in sample operator. Check the environment. | The operating environment is abnormal. | [System Environment/Hardware Problems](system_env_hardware_issue.md) |
    | The AI Core error was reproduced by the single-operator test case. The operator logic may be incorrect. | Errors occur in single-operator implementation or compilation process.<br>Check whether the operator is a user custom operator or a built-in CANN operator based on the displayed information.<br>If the following information is displayed in the debug_info.txt file, the tool automatically generates a single-operator case script. You can run the script to reproduce the single-operator fault and locate the fault as prompted. If the fault cannot be reproduced or located, obtain the logs, and click [here](https://www.hiascend.com/support) to submit feedback.<br>Run 'export PYTHONPATH=/usr/local/Ascend/CANN-7.3/tools/msaicerr/:$PYTHONPATH;cd /usr/local/Ascend/CANN-7.3/tools/msaicerr;python3 /home/xxxxxxx/xxx/info_xxxx/aicerror_xxxx/test_single_op.py' can test op! | [Single-operator Running Error](single_operator_run_error.md) |
    | Atomic add has a precision overflow. Check the operator precision. Note that if tasks are concurrently executed on the NPU, a false warning may be reported. | Overflow occurs due to precision problems. | [Accuracy Overflow/Underflow During Atomic Add](atomic_add_precision_overflow.md) |
    | The input/output memory address of the operator is abnormal (or the original dumped data fails). Check the framework or application. | The input and output data addresses of the operator are abnormal.<br>Alternatively, a framework memory allocation error occurs. In this case, you need to determine whether it is the GE framework or another framework. After obtaining the logs, click [here](https://www.hiascend.com/support) to submit feedback. | [Abnormal Operator Input/Output Data Addresses](operator_io_address_abnormal.md)<br>[Data Dump Failure](dump_data_failed.md) |
    | If the arguments are inconsistent before and after operator execution, memory access may be out of bounds. You are advised to use the memory error detection model to locate the fault. | The input and output parameters of the operator are abnormal. | [Inconsistent Dispensation Before And After The Operator Input Arg](operator_input_args_inconsistent.md) |
    | The number of AI Cores in the environment is less than that required by the operator. | The number of AI Cores in the environment is less than that required by the operator. | Check whether the number of AI Cores in the environment where the msaicerr tool is used is the same as that in the actual environment. If so, obtain the logs, and click [here](https://www.hiascend.com/support) to submit feedback. |
    | The memset or atomic_clean operator is not inserted before this operator in the graph, while memory cleanup is required before operator execution. | Graph build is abnormal. | After obtaining the logs, click [here](https://www.hiascend.com/support) to submit feedback. |
    | The set_flag and wait_flag instructions are not used together in the operator code. | The set_flag and wait_flag instructions do not match. | For CANN built-in operators, obtain the logs, and click [here](https://www.hiascend.com/support) to submit feedback.<br>For custom operators, check the operator code by yourself. |
    | The single-operator test case is successfully executed. In case of an unknown error mode, you are advised to: (1) check the operator again by using the msSanitizer tool. (2) If out-of-bounds memory access occurs on other operators, you are advised to enable memory error detection with op_debug_config=oom and then check the operators. For details: <https://www.hiascend.com/document>.<br>(3) For details about the framework. | Single-operator reproduction is successful, AI Core error is not reproduced. | After obtaining the logs, click [here](https://www.hiascend.com/support) to submit feedback. |
    | Internal error. | An internal error occurs. | After obtaining the logs, click [here](https://www.hiascend.com/support) to submit feedback. |
    | The maintenance and debugging information is insufficient or the format is incorrect. | The maintenance and debugging information is insufficient or the format is incorrect. Modify the maintenance and debugging data or format based on the specific error information. | After obtaining the logs, click [here](https://www.hiascend.com/support) to submit feedback. |

    If the msaicerr tool fails to be executed:

    1. Check whether the prerequisites for using the tool are met and whether the information collected in  [Collecting AI Core Error Information](collect_ai_core_error_info.md)  is complete.
    2. Check the operator parameters by referring to  [Operator Input Argument Errors](operator_input_args_error.md).
    3. After obtaining the logs, click [here](https://www.hiascend.com/support) to submit feedback.  Perform this operation if the fault cannot be located.

    For details about other parameters and functions of the msaicerr tool, see [msaicerr Tool Functions and Constraints](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/msaicerr/msaicerr_functions_and_restrictions.md).
