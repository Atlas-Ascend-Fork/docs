# Collect Information About Process Interruption

<!-- md-trans-meta sourceCommit=04551a91196ecbee7158c0c762e8f28b12c94c5f translatedAt=2026-12-08T03:28:38.839Z pushedAt=2026-12-22T06:40:32.732Z nl=2 -->

The information can be collected manually or automatically.

- Manual collection: Collect host and device logs and files. **Only the minimum set of information is collected.**
- Automatic collection by the tool: On the host server, use the [asys](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/asys/asys_functions_and_restrictions.md) tool to **collect all fault-related information**, including installation version information, device health status information, dump files, operator compilation information, and full log files.

    Note: The asys tool can be used to collect fault information in only limited scenarios, excluding cluster, container, virtual machines, and cloud.

## Manual Collection

**To collect application logs, on-device system logs, and other maintenance and debugging information, perform the following steps:**

1. Plan a directory for storing log files on the host server, for example,  **$\{HOME\}/err\_log\_info/**.
2. The default path of application log files is  **_$\{HOME\}_/ascend/log**  on the host server. Move the log files to the  **err\_log\_info**  directory.

    ```bash
    mv ${HOME}/ascend/log ${HOME}/err_log_info/
    ```

3. Use the msnpureport tool to export on-device system logs and other maintenance and debugging information to the host, including slogs, syslogs, and black box logs.

    ```bash
    # Create a directory for storing logs and files in the ${HOME}/err_log_info directory.
    cd ${HOME}/err_log_info
    mkdir report

    # Run the msnpureport command in the report directory.
    cd report
    msnpureport -f
    ```

For details about log levels, log paths, and log files, see [*Log Reference*](https://gitcode.com/cann/runtime/blob/9.3.0/docs/en/log_ref/README.md).

**In addition**, when locating problems, you may need onsite service information and user operation logs. Onsite service information indicates whether the onsite service is a single operator, model inference, or model training service. If the onsite service is a training service, the onsite service information contains scale of the training cluster and etc. User operation logs record user operations on the host server. Based on this part, you can learn about the basic onsite information and check whether the process is manually interrupted.

## Automatic Collection

For the constraints on using the asys tool, see [asys Tool Functions and Restrictions](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/asys/asys_functions_and_restrictions.md). Before using the asys tool, install and configure it first. For details, see the prerequisites in [Environment Preparation](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/asys/asys_environment_preparation.md).

The following is an example of the asys tool command. Run the  **asys collect**  command to **collect fault information**.

```bash
asys collect --output="path"
```

**output** indicates the directory where the collected information is stored. For details about parameters and constraints, see [Fault Information Collection](https://gitcode.com/cann/oam-tools/blob/9.3.0/docs/en/user_guide/asys/fault_information_collection.md).
