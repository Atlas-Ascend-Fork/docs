# Queue-Based Model Inference

<!-- md-trans-meta sourceCommit=53df33e8f1b2b7dc15fbbc9bd9050569c614339d translatedAt=2026-12-08T03:37:13.752Z pushedAt=2026-12-22T06:40:20.853Z nl=2 -->

This section describes how to load a model, prepare model input data, and obtain model inference output data based on queues.

Queue-based model inference uses queues to decouple inference tasks from data production and consumption and to implement asynchronous scheduling. For example, data preprocessing and model inference are executed asynchronously in parallel through asynchronous queues.

## Basic Principles

- Call **aclmdlLoadFromFileWithQ** or **aclmdlLoadFromMemWithQ** to load a model in queue mode.
- Call **acltdtEnqueueData** to pass the model input data to the queue. The API internally performs model inference based on the input data in the queue, so you do not need to call the model execution API.
- Call **acltdtDequeueData** to wait until model inference is complete, and then obtain the result data from the output memory.

>**Note:** 
>In a multi-thread scenario, if a model has multiple inputs, the enqueue tasks of the multiple input data (that is, calls to **acltdtEnqueueData**) must be performed in the same thread. If a model has multiple outputs, the dequeue tasks of the multiple output data (that is, calls to **acltdtDequeueData**) must be performed in the same thread.

## Sample Code

The following sample code shows the key steps of model inference in queue mode. It is for reference only and cannot be directly copied, compiled, and run. After calling an API, add branches for exception handling and record error logs and prompt logs. These are not listed one by one here.

```cpp
#include "acl/acl.h"
......

// Obtain the current AI software stack operation mode. Based on the operation mode, the subsequent API call approaches for memory application and memory copy differ.
extern bool g_isDevice;
aclrtRunMode runMode;
aclError ret = aclrtGetRunMode(&runMode);
g_isDevice = (runMode == ACL_DEVICE);

// 1. Load and execute the model.
// Here, .. indicates a relative path, relative to the directory where the executable file resides.
// For example, if the compiled executable file is stored in the out directory, .. here indicates the parent directory of the out directory.
const char* omModelPath = "../model/resnet50.om";

// 1.1 Create the input queue of the model. If the model has multiple inputs, create multiple input queues. Here, taking one input as an example.
acltdtQueueAttr *attr = acltdtCreateQueueAttr();
int32_t inputNum = 1;
uint32_t *inputQueueList = new (nothrow) uint32_t[inputNum];

for (int n = 0; n < inputNum; n++) {
        uint32_t inputQid;
        ret = acltdtCreateQueue(attr, &inputQid);
        inputQueueList[n] = inputQid;
    }

// 1.2 Create the output queue of the model. If the model has multiple outputs, create multiple output queues. Here, taking one output as an example.
int32_t outputNum = 1;
uint32_t *outputQueueList = new (nothrow) uint32_t[outputNum];

for (int n = 0; n < outputNum; n++) {
        uint32_t outputQid;
        ret = acltdtCreateQueue(attr, &outputQid);
        outputQueueList[n] = outputQid;
    }

// 1.3 Load the model.
uint32_t modelId;
ret= aclmdlLoadFromFileWithQ(omModelPath, &modelId, 
                             inputQueueList, inputNum, outputQueueList, outputNum);

// 1.4 Obtain the description information of the model based on the model ID.
aclmdlDesc *modelDesc = aclmdlCreateDesc();
ret = aclmdlGetDesc(modelDesc, modelId);

// 1.5 Obtain the input memory size of the model. If the model has multiple inputs, obtain the memory size of each input. Here, taking one input as an example.
size_t inputSize = aclmdlGetInputSizeByIndex(modelDesc, 0);

// 1.6 Load the test image data, perform inference, and post-process the inference result data.
string testFile[] = {
        "../data/dog1_1024_683.bin",
        "../data/dog2_1024_683.bin"
};

for (size_t index = 0; index < sizeof(testFile) / sizeof(testFile[0]); ++index) {
        uint32_t devBufferSize;
        void *picDevBuffer = nullptr;
        // Custom function ReadBinFile applies for the corresponding memory based on the AI software stack operation mode, and then calls the functions in the C++ standard library to read the image data into the memory.
        ret = Utils::ReadBinFile(testFile[index], picDevBuffer, devBufferSize);

        // Pass the model input data into the queue and execute model inference. -1 indicates blocking the program until the input data is enqueued.
        ret = acltdtEnqueueData(inputQueueList[0], picDevBuffer, devBufferSize, nullptr, 0, -1, 0);
        // Obtain the size of each output.
    size_t dataSize = aclmdlGetOutputSizeByIndex(modelDesc, 0);
    void *data = nullptr;
        size_t retDataSize = 0;
        // Allocate memory for the model output data.
    if (!g_isDevice) {
            aclError aclRet = aclrtMallocHost(&data, dataSize);
     } else {
        aclError aclRet = aclrtMalloc(&data, dataSize, ACL_MEM_MALLOC_HUGE_FIRST);
     }
         // Wait until model inference is complete, and obtain result data from output memory. -1 indicates blocking the program until the inference output data is enqueued.
         ret = acltdtDequeueData(outputQueueList[0], data, dataSize, &retDataSize, nullptr, 0, -1);
         // Convert the data in output memory to the float type.
         float *outData = NULL;
         outData = reinterpret_cast<float*>(data);
        
         // Display the category IDs of the top 5 confidence values of each image.
         map<float, int, greater<float> > resultMap;
         for (size_t j = 0; j < retDataSize / sizeof(float); ++j) {
            resultMap[*outData] = j;
            outData++;
         }
         int cnt = 0;
         for (auto it = resultMap.begin(); it != resultMap.end(); ++it) {
            // print top 5
            if (++cnt > 5) {
               break;
            }
            INFO_LOG("top %d: index[%d] value[%lf]", cnt, it->second, it->first);
         }
         if (!g_isDevice) {
            aclError aclRet = aclrtFreeHost(picDevBuffer);
            aclrtFreeHost(data);
     } else {
        aclError aclRet = aclrtFree(picDevBuffer);
            aclrtFree(data); 
     }
}

// 2. Unload the model and release the resources related to model inference.
aclmdlUnload(modelId);
aclmdlDestroyDesc(modelDesc);
for (int n = 0; n < inputNum; n++) {
    acltdtDestroyQueue(inputQueueList[n]);
}
for (int n = 0; n < outputNum; n++) {
    acltdtDestroyQueue(outputQueueList[n]);
}
delete[] inputQueueList;
delete[] outputQueueList;
acltdtDestroyQueueAttr(attr);

......
```
