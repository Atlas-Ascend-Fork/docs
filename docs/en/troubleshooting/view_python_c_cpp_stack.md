# How to View the Stack of Python and C/C++ Applications

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:47:29.443Z pushedAt=2026-12-22T06:40:32.761Z nl=2 -->

## Viewing the Stack of a Python Application

The following uses the py-spy tool to view Python stack information as an example.

Before using the py-spy command, gdb and py-spy need to be installed. If gdb is not installed in the environment, installation can be done through package management (for example, the **apt-get install gdb** command or the **yum install gdb** command). For detailed installation steps and usage, see the [GDB official documentation](https://sourceware.org/gdb/). If py-spy is not installed in the environment, use the **pip3 install py-spy** command to install it. If a low pip version is reported during installation, for example _You are using pip version 19.2.3, however version 24.0 is available_, upgrade pip by running the pip3 install --upgrade pip command as prompted.

```bash
# Export the stack information of the specified process to the specified file. pid indicates the stuck user process ID, and pyspy.log indicates the file that stores the stack information. Replace them according to the actual situation.
py-spy dump -p pid > pyspy.log
```

An example of the stack information is as follows (_xxxx_ indicates the directory name and _trainApp_ indicates the training program, which are determined by the actual business situation and are shown here only as an example):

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

## Viewing the Stack of a C/C++ Application

Use the gdb command to observe the call stack information of the stuck process. If gdb is not installed in the environment, gdb needs to be installed. Installation can be done through package management (for example, apt-get install gdb or yum install gdb). For detailed installation steps and usage, see the [GDB official documentation](https://sourceware.org/gdb/).

```bash
# First run the gdb command. pid indicates the stuck user process ID. Replace it according to the actual situation.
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
