# Process Hang Caused by Creating a Child Process Using fork

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:34:16.862Z pushedAt=2026-12-22T06:40:32.739Z nl=2 -->

## Symptom

In multi-card training scenarios, a training process hang occurs, or symptoms such as training timeout and user dataloader hang appear.

## Possible Cause

1. View the Python stack. The stack information contains the **fork** keyword.

    An example of the command for viewing Python stack information using the pyspy tool is as follows.

    Before using the pyspy command, gdb and py-spy need to be installed. If gdb is not installed in the environment, it can be installed through package management (for example, the **apt-get install gdb** command or the **yum install gdb** command). For detailed installation steps and usage, see the [GDB official documentation](https://sourceware.org/gdb/). If py-spy is not installed in the environment, use the **pip3 install py-spy** command to install it. If a low pip version is prompted during installation, for example, _You are using pip version 19.2.3, however version 24.0 is available_, upgrade pip by running the pip3 install --upgrade pip command according to the prompt.

    ```bash
    # Export the stack information of the specified process to the specified file. pid indicates the ID of the stuck user process, and pyspy.log indicates the file that stores the stack information. Replace them according to the actual situation.
    py-spy dump -p pid > pyspy.log
    ```

    An example of the stack information is as follows (_xxxx_ indicates the directory name and _trainApp_ indicates the training program, which are determined by the actual service situation and are used here only as examples):

    ```bash
    1 Process 16203: /train/xxxx/xxxx/xxxx/python3.8 -u -m trainApp --config-dir
    2 Python  v3.8.19 (/train/xxxx/xxxx/xxxx/python3.8)
    3
    4 Thread 0xFFFF9CF35B50 (active): "MainThread"
    5    poll (multiprocessing/popen_fork.py:27)
    6    wait (multiprocessing/popen_fork.py:47)
    7    join (multiprocessing/process.py:149)
    8    _terminate_pool (multiprocessing/pool.py:729)
    9    __call__ (multiprocessing/util.py:224)
    10   _scale_down_hw (datasets/datasets.py:96)
    11   __init__ (datasets/datasets.py:73)
    ......
    ```

2. View the C/C++ stack. The stack information contains the **acquire\_lock** keyword.

    Use the gdb command to observe the call stack information of the stuck process. If gdb is not installed in the environment, it needs to be installed. It can be installed through package management (for example, apt-get install gdb or yum install gdb). For detailed installation steps and usage, see the [GDB official documentation](https://sourceware.org/gdb/).

    ```bash
    # Run the gdb command first. pid indicates the ID of the stuck user process. Replace it according to the actual situation.
    gdb -p pid
    # Then view the call stack.
    (gdb)bt
    ```

    An example of the stack information is as follows:

    ```bash
    #0 0x0000ffffa9b2b268 in do_futex_wait.constprop () from /lib/aarch64-linux-gnu/libpthread.so.0
    #1 0x0000ffffa9b2b39c in   new_sem_wait_slow.constprop.0 () from /lib/aarch64-linux-gnu/libpthread.so.0
    #2 0x0000ffffa9e96eb8 in PyThread_acquire_lock_timed () from /usr/local/lib/libpython3.8.so.1.0
    #3 0x0000ffffa9e865a8 in _PyThreadState_DeleteExcept () from /usr/local/lib/libpython3.8.so.1.0
    #4 0x0000ffffa9eb94ac in _PyOS_AfterFork_Child () from /usr/local/lib/libpython3.8.so.1.0
    #5 0x0000ffffa9eb9638 in ?? () from /usr/local/lib/libpython3.8.so.1.0
    ......
    ```

3. Based on the **fork** keyword in the Python stack and the **acquire\_lock** keyword in the C++ stack, confirm that the training process hang is caused by starting the process using fork, which triggers a Python bug.

    In Python3.8\~Python3.11 versions, if the process creation method is not specified, or if fork is explicitly specified, the lock state of the main process may be copied when a child process is created. When lock acquisition is triggered again in the child process, a deadlock occurs, causing the service process to hang.

    The Python community has an issue for the same problem: [https://github.com/python/cpython/issues/74580](https://github.com/python/cpython/issues/74580)

## Solution

Two solutions are available. The user selects one according to the service situation:

- **Method 1: According to the guidance on the [Python official website](https://www.python.org/downloads/), upgrade the patch of the Python3.8\~Python3.11 version.**

    On the Python official website, patch versions are released for the Python3.8\~Python3.11 versions to resolve the bug caused by fork.

    ![](figures/image_0000002060369161.png)

    These patch versions also contain the corresponding description of the fork issue, as follows:

    ![](figures/image_0000002024482132.png)

- **Method 2: Modify the customer service code to explicitly use the forkserver or spawn method.**

    Note: If there are many places where fork needs to be modified or the workload is large, method 1 is recommended to prevent omissions.

    1. Find the Python installation directory.

        Run the **pip show torch** command to find the Python installation directory. An example of the query result is as follows:

        ![](figures/image_0000002060783033.png)

    2. In the Python installation directory, run the **find -name popen\_fork.py**** command to find the popen\_fork.py file, and add the code that triggers the stack at every place where the process is started using fork.

        Add code in the \_launch\(self,process\_obj\) function so that all child processes started through fork trigger the stack:

        ![](figures/image_0000002028178270.png)

        For example, add the following code at line 70 in the preceding figure to trigger stack message printing where the process is started using fork:

        ```py
        import os
        import traceback
        import time
        timestamp = time.time()
        timestamp_str = str(int(timestamp))
        file_name = f"stack_{timestamp_str}.txt"
        stack_path = os.path.join(os.path.expanduser("~"), file_name)
        with open(stack_path, "a") as f:
            traceback.print_stack(file=f)
        ```

    3. Rerun the training service and view the Python stack again.

        In the stack information, ignore the CANN-related stacks first, and only modify the fork in the customer service to switch to the "spawn" or "forkserver" startup method. For detailed usage of the startup methods, see the [Python official documentation](https://docs.python.org/3.8/library/multiprocessing.html) (select the documentation of the corresponding version according to the Python version in use).
