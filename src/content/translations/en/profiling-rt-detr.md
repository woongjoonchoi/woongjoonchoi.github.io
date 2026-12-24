---
title: 'Profiling with Nvidia Nsight Tools'
description: 'Finding the bottlenecks of GPU execution with Nsight Systems and Nsight Compute, using the RT-DETR model as an example.'
---

## Why Is Profiling Important?
Profiling is an important technique for **analyzing the performance** of software. It measures CPU usage, memory consumption, GPU utilization, I/O performance and so on while a program runs, and is used to find bottlenecks. In **deep learning** and **parallel computing** environments in particular, it is an essential step for maximizing the compute performance of a model.
Recently, as **Large Language Models (LLMs)** have become popular, optimizing compute cost and resource usage has been emphasized even more. These models, with billions of parameters, demand enormous GPU memory and compute resources for training and inference.
**System-Level Optimization**, which maximizes performance by optimizing the interaction between hardware and software, is needed.
In deep learning in particular, not only single-GPU use but also GPU clusters and **Distributed Training** have become common, so **Parallel Computing**, which uses computing resources efficiently, is important.

In such a complex and resource-hungry environment, **profiling** plays an important role in accurately finding and improving performance bottlenecks.

---

As time goes on, it is becoming more and more frequent in academia and industry to go beyond a single GPU, build a GPU cluster, and train or run inference through **Distributed Training**. 
Accordingly, techniques for optimizing **Parallel Computing** are increasingly in demand.

### The Importance of Parallel Computing and Optimization

Parallel computing has become an essential element of modern computer science. In **deep learning** especially, parallel computing techniques are essential for handling vast amounts of data and computation. As **Distributed Training** with multiple GPUs has become common, parallelization and optimization have become even more important for speeding up computation and shortening processing time.

Recently, the progress of **Large Language Models (LLMs)** and **Large Multi-modal Models (LMMs)** has highlighted the importance of **Parallel Computing** even more. These models train parameters amounting to hundreds of GB, and they require high compute performance for real-time inference as well.

Training of **very large models** takes place on GPU clusters, and parallelized computation is needed to **shorten training time**. Therefore **Data Parallelism**, **Model Parallelism** and **Tensor Parallelism** are widely used to make training more efficient. This kind of **hardware resource optimization** lowers the high cost of computation and provides faster inference.

In such a complex environment, an optimization strategy is needed to maximize compute performance. The problem, however, is that as hardware resources grow, performance bottlenecks also become more scattered and more complex. **Inefficient communication** between GPUs, **limited memory bandwidth**, and **unbalanced distribution of work** can act as the main bottlenecks.

---
To optimize this kind of **Parallel Computing**, various metrics have to be collected. But it is inefficient for developers or researchers to build such tools themselves. So there are profiling tools that make it possible to collect these metrics: **Nvidia Nsight Tools** and **PyTorch Profiler**.

### Profiling Tools: Nvidia Nsight Tools, PyTorch Profiler


For complex deep learning models and large-scale computing environments, **accurate profiling tools** are essential for optimizing performance. Profiling tools offer a useful way to analyze the performance of code, see how resources are used, and diagnose bottlenecks. For **GPU-based computation** in particular, optimization directly affects the training speed and inference performance of a model, so accurate performance analysis is needed.

With the recent progress of deep learning, powerful profiling tools such as **Nvidia Nsight Tools** and **PyTorch Profiler** are widely used. They let you monitor key indicators such as GPU utilization, memory consumption and kernel execution time in real time. The problem, however, is that when large models and complex operations run in parallel, performance bottlenecks become less clear and harder to diagnose.

- **Nvidia Nsight Tools** are specialized in GPU performance analysis and can visualize various metrics such as CUDA kernel execution time, memory transfers and communication between GPUs. This lets you maximize how efficiently the GPU is used.
- **PyTorch Profiler** analyzes the compute performance of a deep learning model and identifies time-consuming operations (`hot spots`), helping you remove the model's bottlenecks. Along with PyTorch's basic profiling features, it also supports visualization through TensorBoard.

---

Both **Nvidia Nsight Tools** and **PyTorch Profiler** are profiling tools. But which tool is useful will differ from situation to situation. 

#### PyTorch Profiler vs. Nvidia Nsight Tools: Differences

Both tools are used for performance analysis, but they differ in their **target** and in the **features they provide**.

1. **What is analyzed**
   - **PyTorch Profiler** mainly analyzes operations that run inside the **PyTorch framework**. It can track the compute time of each layer of a deep learning model, how work is distributed between the CPU and the GPU, and data loading time.
   - **Nvidia Nsight Tools** provide **lower-level hardware performance analysis**. They can monitor the overall utilization and performance of the GPU, including CUDA kernels, memory transfers and communication between GPUs, so they can also be used for various CUDA applications other than PyTorch.

2. **Who it is for**
   - **PyTorch Profiler** suits **deep learning researchers** and **model developers**. It mainly focuses on solving and optimizing performance problems of deep learning models.
   - **Nvidia Nsight Tools** are better suited to **system engineers** and **GPU optimization experts**. They can analyze the performance of hardware and CUDA code in detail, which is an advantage when you want to make full use of GPU resources.

3. **Visualization and analysis features**
   - **PyTorch Profiler** makes visual analysis easy through its integration with **TensorBoard**. Compute `bottlenecks` can be identified quickly through intuitive graphs and heat maps.
   - **Nvidia Nsight Systems/Nsight Compute** provide **detailed GPU metrics and timeline analysis**. They can visualize CUDA streams, memory usage patterns, kernel execution timelines and so on in detail, so problems can be diagnosed at the hardware level.

4. **Supported environments**
   - **PyTorch Profiler** is optimized for the PyTorch framework and supports both CPU and GPU.
   - **Nvidia Nsight Tools** are specialized for Nvidia GPUs, and deeper analysis is possible through their integration with CUDA applications.

---

As shown above, **PyTorch Profiler** and **Nvidia Nsight Tools** each have their own strengths and specialized features, so it is best to **choose according to the purpose and the target of the analysis**. 

## Overview of Nvidia Nsight Tools

![Nsight Compute starts the application, and an injected library watches the CUDA calls, gets measurements from CUPTI and returns them as a report](figure:system/nsight-layers "The layered architecture of Nsight Compute.")  


To make full use of a GPU, **accurate performance analysis** is needed. For this, Nvidia provides powerful profiling tools called **Nsight Tools**. Nsight Tools can analyze the performance of GPU hardware and CUDA applications in detail, and they have become essential tools for parallel computing and optimization work.

When training a deep learning model or running inference on a GPU, you may see **performance degradation** such as the following.

- Recent deep learning models contain very complex operations. Compute time gets longer and resources are **used inefficiently**, so the cost can increase greatly.
- **Inefficient operations** between complex CUDA kernels and GPU memory transfers can cause bottlenecks.
- **Communication latency** between multiple GPUs can lead to performance degradation in distributed training.
- If the use of hardware resources is not optimized, **power consumption** can increase as well as performance dropping.

To solve these complex performance problems, Nvidia Nsight Tools provide the following:

- **Nsight Systems**: profiles the performance of the whole application and analyzes the interaction between the CPU and the GPU as well as thread activity. This lets you find performance bottlenecks at the system level.
- **Nsight Compute**: a tool that analyzes the detailed performance metrics of CUDA kernels and shows memory usage patterns and compute efficiency. This lets you diagnose low-level performance problems that occur on the GPU.

So **why are Nvidia Nsight Tools important?**

1. **Integrated analysis at the system and kernel level**: Nsight Systems and Nsight Compute can analyze the **whole system** and the **detailed performance of kernels** respectively, so bottlenecks can be diagnosed from several angles.
2. **Precise performance metrics**: they provide the data needed for optimization through various metrics such as memory usage, GPU utilization and kernel execution time.
3. **Support for GPU optimization**: they raise the utilization of GPU resources, which maximizes compute efficiency and makes cost savings possible.
4. **Scalable analysis**: performance can be analyzed at various scales, from a single GPU to multiple GPUs and cluster environments.


---
The rule of thumb for using Nvidia Nsight Tools follows this order. 
1. Use Nvidia Nsight Systems to analyze which deep learning modules are the bottleneck. 
2. Use Nsight Compute to analyze the bottleneck modules from the GPU device's point of view. 

Next, let us look at the detailed features of **Nsight Systems** and **Nsight Compute**.

### Nsight Systems

To solve performance problems in a deep learning model, it is important to analyze the flow of computation and the use of resources across the whole system. **Nsight Systems** is a powerful profiling tool from Nvidia that analyzes the **system-level performance of an application** and helps you understand the interaction between the CPU and the GPU. In environments with many asynchronous CPU and GPU operations in particular, bottlenecks in task scheduling and memory transfers can be the cause of performance degradation.

Recently, as **distributed computing environments** are increasingly used for **large deep learning models**, system-level performance problems are becoming more complex. Simply monitoring GPU utilization is not enough, because the following factors can combine to cause a performance bottleneck.
- **Inefficient CPU-GPU synchronization** can lead to compute bottlenecks.
- **Data loading delays** can slow down model training, and I/O bottlenecks are especially noticeable with large datasets.
- **Communication bottlenecks between GPUs** can lead to performance degradation in distributed training.


Nsight Systems goes beyond simple hardware-level analysis and can also **analyze by the logical modules defined in a deep learning framework**. For example, performance can be analyzed per PyTorch **Module** or TensorFlow **Layer**, so you can easily find the bottlenecks in each layer or block of the model. This makes more fine-grained performance optimization possible. Through **module-level analysis** you can check compute time, memory usage and so on layer by layer, so you can quickly identify the specific module where the bottleneck occurs. This feature helps a lot in understanding the structure of a complex model and planning a per-layer optimization strategy.

The scope of what can be profiled in **Nsight Systems** is as follows. 

1. **Timeline analysis of the whole system**: the interaction between CPU, GPU and memory is visualized as a timeline, so you can intuitively see where bottlenecks occur.
2. **Multi-thread analysis**: the relationship between CPU thread activity and GPU kernel execution can be analyzed to solve problems with asynchronous operations.
3. **Support for I/O performance optimization**: the performance of disk I/O, network transfers and so on can be analyzed to reduce bottlenecks in data loading and communication.
4. **Module-level analysis**: performance can be analyzed per layer or module of a deep learning framework, so bottlenecks in the model structure can be diagnosed in more detail.
5. **Scalable analysis**: performance can be analyzed at various scales, from a single GPU to multiple GPUs and cluster environments.


---
With Nsight Systems we can attempt optimization at the **system level**. Then why do we need profiling at the **kernel level** with Nsight Compute?  

### Nsight Compute

To maximize GPU performance for a deep learning model, the performance of the **CUDA kernels** that run inside the GPU must be analyzed in detail. **Nsight Compute** is an advanced profiling tool from Nvidia that collects and analyzes **detailed performance metrics** of CUDA kernels to support GPU optimization work. With it, users can find the inefficient parts of kernel code and improve performance.

In large-scale compute environments such as deep learning, GPU utilization can be lower than expected because of performance problems in CUDA kernels. Especially when **complex matrix operations** or **memory access patterns** are inefficient, the GPU may not deliver its full compute performance. The causes of GPU performance degradation are as follows. 

- **Memory bandwidth bottleneck**: inefficient memory access can lead to compute bottlenecks.
- **CUDA kernel inefficiency**: an inefficient code structure in a kernel can increase execution time and hinder the use of GPU resources.
- **Resource contention**: when several kernels run at the same time, resource contention can occur, which has a negative effect on overall compute speed.

Because these are low-level problems that occur only inside the GPU, they are hard to detect with simple system-level profiling tools. To solve this, Nsight Compute provides the following.


1. **Detailed kernel analysis**: the execution time, memory usage pattern and compute efficiency of CUDA kernels can be analyzed in detail. This makes it easy to find inefficient code structure in a kernel.
2. **Advanced metrics**: the cause of GPU performance degradation can be diagnosed through advanced metrics such as memory bandwidth, Arithmetic Intensity and Thread Divergence.
3. **Real-time analysis and optimization suggestions**: Nsight Compute offers optimization suggestions based on the data the user has analyzed, showing the direction for improving the code.
4. **Automatic report generation**: a detailed report based on the analysis results is generated automatically, so the information needed for optimization can be seen at a glance.
5. **Integrated analysis with frameworks**: CUDA kernels called from deep learning frameworks such as PyTorch and TensorFlow can also be analyzed, so problems that occur at a specific compute step of the model can be found.

---

## Setting Up the Profiling Environment 


**Setting up the environment** for profiling is the first step of model optimization, and it is essential preparation for accurately analyzing and solving performance problems. When dealing with large deep learning models in particular, the setup of the **hardware** and **software environment** is important. Models based on the Transformer architecture especially need a high degree of optimization to perform complex tasks in real time, and performance profiling plays a key role in this.

When dealing with complex models based on the Transformer architecture, the hardware and software environment the model uses can affect the accuracy and efficiency of the performance analysis. When various hardware resources (CPU, GPU, memory and so on) are used, it can be hard to monitor the use of each resource and identify bottlenecks accurately. In addition, the data that profiling tools provide is vast, which makes it complicated to interpret it and derive actual ways to optimize.

So how can we set up a profiling environment for optimizing a model? What hardware and software configuration is needed to maximize the model's performance, and how can each element be optimized?


### Hardware and Software

To profile and optimize the performance of a deep learning model efficiently with the Nvidia Nsight tools, setting up a suitable hardware and software environment is essential. The Nvidia Nsight tools require high system specifications for efficient use of GPU resources and for analyzing memory and network performance, so it is important to build the environment properly. Below is a guide to the system requirements, supported platforms, CUDA version and host application requirements for using the Nvidia Nsight tools.

The basic system requirement for running the Nvidia Nsight tools smoothly is a supported **Nvidia GPU architecture**. Because the analysis tools process large amounts of data while running, an environment with a CPU of 8 or more cores and 32GB or more of memory is recommended.

As for supported platforms, **Linux (Ubuntu 20.04 or later)** is the most suitable, and Windows is also supported. However, a Linux-based environment is more advantageous for GPU acceleration and CUDA optimization. The CUDA version must be **at least 11.3** (it varies with the Nsight version), and the more up to date the version is, the better the GPU utilization and the accuracy of Nsight's performance analysis. It is a good idea to always keep CUDA and the GPU driver up to date for compatibility with the Nsight tools.

The host application environment supports **Python 3.8 or later** (compatibility with PyTorch, CUDA and so on varies with the version). When analyzing model performance with Nsight, you can install a CUDA-compatible framework such as PyTorch or TensorFlow to optimize GPU use. Additionally installing a high-performance inference library such as TensorRT is even more effective for optimizing the inference speed and performance of a deep learning model.

When setting up the environment for the Nsight tools, first check the package configuration that matches your GPU and CUDA. It is best to check Nvidia's official site for the Nsight tools and other required packages compatible with your CUDA version, and install those. If you install as written in the Nvidia Nsight Reference, you can install the packages easily and satisfy the various compatibility requirements. 

By installing the required dependencies and packages efficiently through a package manager, you can prepare the environment for performance analysis and optimization with the Nsight tools. By managing the versions and dependencies of the required packages with Conda commands, you can build an environment in which the Nvidia Nsight tools perform at their best.


Here is the [link](https://docs.nvidia.com/nsight-systems/InstallationGuide/index.html#) for setting up the environment for Nvidia Nsight Systems and the [link](https://docs.nvidia.com/datacenter/tesla/driver-installation-guide/contents.html) for setting up the environment for Nvidia Nsight Compute. Nvidia Nsight Compute has no separate official Installation Guide; it is installed together when you install the Nvidia Driver and the CUDA Driver. For Nvidia Nsight Compute, if you install it by referring to **Introduction**, **Pre-installation Actions**, **Package Manager Installation**, **Driver Installation** and **Post-installation Actions**, it works without problems. 

Here, installing on an older version of Ubuntu seems to be a bit more stable. It is also important to check which version of the CUDA Driver is compatible with your GPU and install that one. On top of that, you have to check carefully whether the Nsight Tool you want to install and the CUDA Driver are compatible. **Driver Installation** installs the latest version by default. So it is important to find the specific version you need and install that.

Once the **environment setup** is done, we need a **deep learning model** to analyze. 


### Model: RT-DETR

I chose **RT-DETR** as the model for performance analysis with the Nvidia Nsight tools. RT-DETR is a **Real-Time Object Detection** model that offers higher efficiency and accuracy than existing object detection models. It is a model optimized for detecting objects in digital images or video, and its distinguishing feature is that it greatly improves performance by applying a recent transformer architecture. 

RT-DETR uses several stages of feature extraction and the transformer-based **DETR** structure to detect quickly and accurately even in complex scenes. Thanks to these characteristics, it is widely used in various applications that need real-time object detection, such as autonomous driving and real-time video analysis.

By choosing the RT-DETR model as the target of performance analysis, we can find the information and the bottlenecks needed to optimize object detection performance in a real-time environment. This provides useful information that helps in understanding the main elements that can be optimized and in making the model more responsive. Profiling the RT-DETR model with the Nvidia Nsight tools can be made concrete with the following important questions.

1. **Where are the compute bottlenecks of RT-DETR?**  
2. **Which elements should be adjusted to optimize the model's latency and memory usage?**  
3. **What should be the focus of the analysis in the Nsight tools to maximize real-time object detection performance?**

Based on these questions, we can systematically analyze the performance of the RT-DETR model with the Nvidia Nsight tools, and through this we should be able to implement a model that is better optimized for **Real-Time Object Detection**.

Now that the **environment setup** and the **deep learning model** are ready, we can start profiling in earnest with **Nvidia Nsight Tools**. 

## Profiling Using Nsight Systems

Profiling is an essential step in optimizing the performance of a model. **Nvidia Nsight Systems** in particular visualizes the flow of computation on the GPU and the CPU to find the model's compute bottlenecks, and provides key indicators for performance optimization. This helps optimize the model so that it delivers the performance needed in a real production environment.

When optimizing a deep learning model, it is important to coordinate the timing of computation between the CPU and the GPU or to improve memory bandwidth. However, in a model that processes many operations in real time, unexpected bottlenecks occur often. Nsight Systems analyzes such problems in depth and provides the concrete information needed for optimization. 

By profiling the model currently in use with Nvidia Nsight Systems, we can clarify the important questions for improving performance. These questions are as follows:

1. **Where do the CPU and the GPU operate inefficiently?**  
   We need to find out whether the model's bottleneck occurs in a specific section of the CPU or the GPU, and optimize resource usage accordingly.

2. **How can memory bandwidth and memory usage be improved?**  
   A memory bottleneck can greatly slow down the model. Nsight Systems monitors memory bandwidth and usage, and gives you the opportunity to optimize accordingly.

3. **Where can we optimize to reduce model latency?**  
   Low latency is a very important factor in a real-time environment. With Nsight Systems, you can analyze the latency at each compute step of the model and look for ways to improve it.

Questions 1 and 2 are mainly useful in the training stage, which uses large amounts of data, and question 3 is useful in the inference stage. 

Through these questions, we can concretely identify the elements that limit the model's performance, and carry out concrete optimization work based on the in-depth analysis results of Nvidia Nsight Systems. In this way we can effectively improve the model's real-time performance and implement a more efficient system.


### How to Set Up Nvidia Nsight in PyTorch


![Hooks push a range before and pop it after the forward of each module, and the nested ranges appear on a timeline](figure:system/nsight-pytorch "Marking PyTorch modules as ranges for profiling. The lengths of the bars are illustrative.")  


**PyTorch** is a library widely used for deep learning research and model development, and GPU profiling is essential for optimizing its performance. Nvidia Nsight is a tool that provides in-depth analysis of the GPU operations and resource usage that occur when a PyTorch model runs. With it, developers can find the performance bottlenecks of a model and carry out optimization work.

To profile a model in a PyTorch environment, you have to go through the process of **setting up Nsight**. A problem that can arise here is that the integration between PyTorch and Nsight can be somewhat complicated. In particular, it can take time to set up the environment so that Nsight can be used effectively in PyTorch code. This calls for some experimentation with the setup, and compatibility with the various versions of PyTorch also has to be considered.

The following are the main questions to consider in this process:

1. **How can the Nvidia Nsight tools be set up in a PyTorch environment?**
   To use Nsight with PyTorch, you first have to install Nsight Compute and Nsight Systems and set up the environment. In this process, you need to check the compatibility of the CUDA version and the PyTorch version so that the Nsight tools can be connected to the PyTorch code.

2. **What setup is needed to run Nsight within PyTorch code?**
   To run Nsight, you have to insert Nsight APIs or commands at the specific points in the PyTorch code where you want to trace or profile GPU operations. You also have to choose the metrics to collect through profiling and set up an environment to analyze them.


In this way, Nvidia Nsight plays an important role in optimizing a PyTorch model and provides the insight needed to improve the model's performance. With a good understanding of the PyTorch and Nsight setup, you can use GPU resources efficiently and optimize performance.

Let us see how to set up Nvidia Nsight in PyTorch. 
```python
    i=0
    warmup_steps = 10 

    for samples, targets in metric_logger.log_every(data_loader, 10, header):

        samples = samples.to(device)
        targets = [{k: v.to(device) for k, v in t.items()} for t in targets]


        if i== warmup_steps :torch.cuda.cudart().cudaProfilerStart()
        if i>= warmup_steps : torch.cuda.nvtx.range_push("iterations{}".format(i))

        # if i>= warmup_steps : torch.cuda.nvtx.range_push("evaluation")
        outputs = model(samples)


        orig_target_sizes = torch.stack([t["orig_size"] for t in targets], dim=0)        
        results = postprocessors(outputs, orig_target_sizes)
        res = {target['image_id'].item(): output for target, output in zip(targets, results)}
        if coco_evaluator is not None:
            coco_evaluator.update(res)

        torch.cuda.nvtx.range_pop()
        i+=1

        if i>=2 :  ## 5 : 1 wait 1 warmup   3 active
            break

    torch.cuda.cudart().cudaProfilerStop()
```
Here, `torch.cuda.cudart().cudaProfilerStart()` and `torch.cuda.cudart().cudaProfilerStop()` are the methods that set the start and the end of the whole profiling. The Nvidia Nsight Tool can profile only the code between these two methods. Next are `torch.cuda.nvtx.range_push` and `torch.cuda.nvtx.range_pop`. These methods set a **logical** range in the form of a **stack frame**. So if you call `torch.cuda.nvtx.range_push` again after having already called `torch.cuda.nvtx.range_push`, the new range is pushed onto the stack frame. This makes it possible to set nested ranges.  
To set a range per Module in PyTorch, you can do it through hooks.
```python
    for idx, m  in enumerate(module.named_modules()) :
        def pre_forward_hook(name) :
            def prehook_closure(module,input):
                torch.cuda.nvtx.range_push(f"{name}")
            return prehook_closure
        def forward_hook(name) :
            def forward_hook_closure(module,input,output ):
                torch.cuda.nvtx.range_pop()
            return forward_hook_closure
        m[1].register_forward_pre_hook(pre_forward_hook(m[0]))
        m[1].register_forward_hook(forward_hook(m[0]))

```
I set the hooks through Python's register_forward_pre_hook and register_forward_hook. The definition of a PyTorch hook takes positional arguments. Since the roles of the arguments are fixed, the module's name state cannot be added with an ordinary function definition. So I used a factory function, that is, a structure called a closure, to bind the module name as state. I did not use a class because only the state called name is needed, and features such as inheritance and overriding are not.

With the steps above, the Nvidia Nsight setup in PyTorch is finished. 


### How to Do Profiling Using Nsight Systems
```
nsys profile -w true -t cuda,nvtx,osrt,cudnn,cublas -s cpu  --capture-range=cudaProfilerApi --capture-range-end=stop --cudabacktrace=true -x true -o <output> <application> <app_args>
```
 With this command you can analyze an application from the Host-Device perspective. Let us go through the command-line arguments. 
- `-t` is a shortcut for `--trace`. It sets which APIs to trace.
- `--capture-range` sets where the range to be profiled starts. In this example, only the part marked with `cudaProfilerApi` is profiled. The reason is that it is inefficient to profile the parts that do not call the CUDA API. So this is set in order to profile only the necessary part.
- `--capture-range-end` sets the end of the range that was started. In this example, profiling is disabled when `stop` appears.
- `--cudabacktrace` collects a backtrace when tracing the CUDA API. That is, when some CUDA API is called, it traces the chain of APIs that were called.
- `-o` specifies the name of the file in which the profiling result is saved. The file extension is `nsys-rep`.

When you run this command, you get a file with the extension `nsys-rep`. You can open it by launching the Nvidia Nsight Systems GUI.  
![image](https://github.com/user-attachments/assets/35c7effb-56d9-46e8-af9f-1ca03fc25f50)  

When you open the file, you get a report like the following.
![image](https://github.com/user-attachments/assets/16ea3cb5-2ad1-48e9-95ac-7993cd0173b6)  

Here, it is best to keep the range of iterations being profiled **as short as possible**, because the goal is to see the **rough trend** rather than exact numbers. The longer the profiled section, the larger the overhead, so it is good to keep the section as short as possible. I profiled only about 10 iterations.

In the report above, you can see that there are two analyses for `iteration11`. One is the profiling in `CUDA HW` and the other is the profiling in `Threads`. `CUDA HW` shows the execution on the `Device`, and `Threads` shows the span from the call on the `Host` until it finishes. So even when the `Host` runs a module's operations in PyTorch, it is synchronous with respect to the result of the previous module, and you can see it calling `CudaStreamSynchronize`. Personally, I think that to analyze the bottleneck in actual performance, you should analyze the profiling results in `CUDA HW`, because optimizing the actual performance on the `Device` improves the performance on the `Host`. If you double-click a range, you can check it in the `Event view` below.
 One thing to watch out for here is that once you have clicked a range, you can only switch between `CUDA HW` and `Threads` with `Shift + MouseDoubleClick`. If you double-clicked the wrong one, it is important to switch to the perspective you want to profile. 

The results that can be analyzed from each perspective are as follows.
- CUDA HW
    - Kernel: shows which kernels were run on the GPU. All the kernels that were called are shown here.
    - Memory: shows accesses such as H2D and D2H. 
- Threads
    - cuBLAS: shows calls to the cuBLAS API.
    - CUDA API: shows calls to the CUDA API.
    - cuDNN: shows whether the cuDNN library was called.


With Nsight Systems, you can profile at the Host and Device level. However, you cannot analyze the metrics of the L1 cache, L2 cache and Device Memory inside the GPU. So in that case you use Nsight Compute.

### Nsight Systems Profiling Result
I analyzed the profiling from Nsight Systems. 

![image](https://github.com/user-attachments/assets/f38a48c6-2500-430f-904d-2a1c6c52b0f0)  
I could see that the backbone is the largest bottleneck. This time, let us analyze the profiling at the level of the backbone, encoder and decoder.  

- backbone
    - ![image](https://github.com/user-attachments/assets/f82e948c-32a8-4981-8df6-f5b62be3327e)
- encoder
    - ![image](https://github.com/user-attachments/assets/50971020-b16d-4dbb-aa4d-2c3a3a1c13bc)
- decoder
    - ![image](https://github.com/user-attachments/assets/0be6195c-b1ea-494b-a591-7c50c531a824)
    - ![image](https://github.com/user-attachments/assets/66fc220c-8567-44a3-8b54-f9e37e11400f)

The results of the profiling are as follows.
- In the backbone, I confirmed that the first block of each resnet layer is the bottleneck. 
- In the encoder, I confirmed that the bottleneck module of each fpn block and the self-attention layer are the bottleneck. Among the fpn blocks, the second one in particular is the bottleneck. 
- In the decoder, I confirmed that the self-attention and cross-attention of each decoder layer are the bottleneck. 

This made it clear which kernels should be the focus of the analysis.

Through analysis at the **system level**, we can find out which module is the bottleneck. We can then analyze the **kernels** of the bottleneck module to find the exact cause. 
## Profiling Using Nsight Compute


In optimizing a deep learning model, efficient use of GPU resources is an important factor in maximizing performance. Nvidia Nsight Compute is a powerful tool that supports analyzing the detailed metrics and bottlenecks of GPU operations. In particular, it analyzes the model's **kernel-level** performance in depth and provides the insight needed for optimization. With it, you can maximize the efficiency of GPU computation and improve the model's inference speed.

However, in GPU-based models, compute performance degradation and inefficient use of resources can often occur at the **kernel level**. By analyzing the performance of each kernel of the GPU computation in depth, Nsight Compute can concretely show where the performance degradation occurs and what causes it. This lets you set the main goals of the model optimization work.

The questions to consider first in this process are as follows:

1. **Which kernel is the most expensive, and how can it be optimized?**  
   Nsight Compute tracks the execution time and resource usage of each kernel, so it can identify the kernels that have the largest effect on performance. This gives you the opportunity to optimize the kernels that consume a lot of resources.

2. **What optimizations are possible to reduce memory bottlenecks?**  
   The GPU's memory usage affects overall compute speed. Nsight Compute analyzes memory bandwidth and transfer efficiency, and suggests improvements that can relieve memory bottlenecks.

3. **How can the occupancy and resource utilization of each GPU operation be increased?**  
   Nsight Compute visualizes the resource utilization of GPU kernels and offers ways to optimize it.

Through this analysis, Nvidia Nsight Compute can show the detailed GPU compute performance of the model and suggest concrete directions for optimizing it. When kernel performance and resource utilization are optimized in this way, the model's processing speed and efficiency can also improve greatly.


### How to Do Profiling Using Nsight Compute
```
ncu --set full --nvtx --nvtx-include "<range>" -o <file-name> --target-processes all  <app> <app-arg>
```  

You can run the analysis with this command.

I will explain only the parts that do not overlap with Nsight Systems above.
- `--set` decides which metrics to collect. Here, I set it to collect all metrics. 
- `--nvtx` is the option for including the ranges defined with nvtx.
- `--nvtx-include` indicates which ranges to include. Detailed examples can be found at this [link](https://docs.nvidia.com/nsight-compute/Training/index.html#usage-examples). 
- `--target-processes` can be seen as the option that traces all the functions and so on that the application calls.

When profiling finishes successfully, you get a file with the extension `ncu-rep`. When you open this file, the following screen appears.

![image](https://github.com/user-attachments/assets/7fbd8a4b-2b26-489d-8427-3c20d3ef1604)  


The result shown at the very bottom is the cause of the performance bottleneck as analyzed by the Nvidia Nsight Compute Tool.

If you select the option `Details` instead of `Summary` in the `Page` dropdown, you can see the following screen. 

![image](https://github.com/user-attachments/assets/feb6f7f4-681b-4c5c-b4e3-09389646d33e)  

Here you can analyze various metrics. Detailed information about the metrics can be found in the documentation.

### Nsight Compute Profiling Result
To analyze the profiling from Nsight Compute, I analyzed the metric called `MemoryWorkload Analysis`. The reason is that I was inspired by the FlashAttention paper, which optimized performance by minimizing **Device Memory access**. From this metric, I obtained the **data transfer size** between the **L2 cache** and **Device Memory** for each module, because **transfer size** and **memory access size** are proportional.
> The formula $$transfer \; size  = bus \; width \cdot memory \; access $$ holds. The theoretical bandwidth is $$bandwidth  = bus \; width \cdot clock \; rate $$. The clock rate means the number of instructions that can be executed per second. For the theoretical bandwidth, every instruction would be a load or a store. So if memory of a certain size was exchanged, the memory accesses needed to transfer that size can be found by applying the bandwidth formula.  

Since transfers happen in both directions, the read and write sizes must all be added up. And since each module consists of several kernels, I added them up one by one with a calculator, because the Nsight Compute GUI does not support exporting to a table format such as csv. (Later I found an option for exporting to csv, but I have not actually tried it yet. If I do, I will add that part later.)
![image](https://github.com/user-attachments/assets/01b695dc-f622-4b8b-9d52-51495a66cd39)  

You can check the transfer size by selecting the `Transfer size` option in the `Show As` dropdown. I plotted and analyzed the transfer size and the duration (latency) of each module.

- backbone
    - ![image](https://github.com/user-attachments/assets/f1fdfa61-cb43-4e4f-819f-8c43745131ec)
- encoder
    - ![image](https://github.com/user-attachments/assets/37401532-9e14-4713-a0dd-ed3d7062f644)
- decoder
    - ![image](https://github.com/user-attachments/assets/a8a0b414-6565-41ee-88c9-63ef9519faef)


From this I gained the insight that a module's latency is proportional to its transfer size. 


## Comprehensive Analysis and Optimization Suggestions

To optimize the performance of a deep learning model, you have to analyze its performance with various tools and set the direction of optimization based on that. Nsight Compute and Nsight Systems are tools that provide detailed performance analysis of the GPU and system-level profiling, respectively. By **using the two tools together**, you can find the model's performance bottlenecks more accurately and derive effective ways to optimize.

Nsight Compute focuses on analyzing the **detailed performance** of the GPU. It mainly provides indicators such as CUDA kernel execution time, memory access and GPU utilization. Nsight Systems, on the other hand, analyzes the flow of execution from the **perspective of the whole system**, and lets you visually analyze the interaction between the CPU and the GPU, data transfer time, memory usage patterns and so on. The two tools complement each other, and combining their strengths allows deeper performance analysis.

The main problem that can arise when combining the two tools is that the information each of them provides can be interpreted differently. For example, Nsight Compute provides GPU-level performance data, while Nsight Systems provides information about bottlenecks that occur in the whole system. If you do not combine the two to identify the bottleneck accurately, optimization can proceed inefficiently.

In this situation, the main questions we should ask are as follows:

1. **How can the results of Nsight Compute and Nsight Systems be analyzed together?**
   To combine the results of the two tools, you have to take the GPU performance data from Nsight Compute as a basis and compare it with the system-level performance information from Nsight Systems. For example, if a specific kernel causes a bottleneck in Nsight Compute, you may be able to see in Nsight Systems that data transfer time between the CPU and the GPU gets longer or that a problem occurs in I/O work.

2. **How should the performance indicators from each tool be interpreted so that the bottleneck can be found accurately?**
   The indicators that Nsight Compute mainly provides include kernel execution time, memory access patterns and texture cache utilization. From these you can get information about the GPU's compute performance and memory usage. In Nsight Systems, you can analyze CPU and GPU utilization across the whole system, data movement time and so on. By combining this data, you can identify not only GPU performance problems but also problems in the cooperation between the CPU and the GPU.

3. **What optimization strategies can be derived from the combined analysis?**
   After accurately identifying the performance bottleneck through the combined analysis, you can plan various optimization strategies. For example, if the GPU's performance degradation is due to kernel execution time, you can optimize the kernel or improve memory usage. If the problem is data transfer time between the CPU and the GPU, you can consider optimizing data transfers or reducing bottlenecks in the data preprocessing stage.

In conclusion, by analyzing the results of Nsight Compute and Nsight Systems together, you can gain more refined insight for optimizing model performance. This lets you find performance bottlenecks accurately and effectively derive optimizations to solve them.


### Propose an Optimized Solution


The key to optimizing model performance is to identify the bottleneck accurately and plan a strategy to solve it. Through analysis with Nsight Systems and Nsight Compute, we can find the main causes of performance degradation and propose an optimization solution based on them.

By profiling the model with Nsight Systems, I was able to identify the modules that cause the **largest latency**. These modules are the **self-attention** and **fpn** parts, and I could see exactly where the performance bottleneck is concentrated. Then, analyzing in more detail with Nsight Compute, I found that latency and transfer size are proportional. In other words, the larger the size of the transferred data, the higher the latency of the module.

Based on these results, I could conclude that reducing the transfer size can lower the latency of the module. There can be several ways to optimize the transfer size. One of them is to **fuse kernels** using a technique such as **FlashAttention**. This method merges several operations into one kernel, which reduces unnecessary data transfers and minimizes the number of memory accesses. 

Therefore, optimization focused on reducing the transfer size can proceed in the following direction. The first is to minimize data transfer by using a **kernel fusion** technique such as FlashAttention. With this optimization strategy, it should be possible to greatly reduce the model's latency and improve overall performance.


## References

[Nvidia nsight systems requirements](https://docs.nvidia.com/nsight-systems/InstallationGuide/index.html#cuda-version)  
[Nvidia Nsight compute requirements](https://docs.nvidia.com/nsight-compute/ReleaseNotes/index.html#updates-in-2024-3-2)  
[Calculating GPU memory bandwidth](https://chatgpt.com/share/672206fe-9514-800b-9fe2-812d99e71209)  
[Nvidia nsight systems references](https://docs.nvidia.com/nsight-systems/index.html#nsight-systems)  
[Nvidia nsight compute references](https://docs.nvidia.com/nsight-compute/index.html)
[Cuda Installation Guide for Linux](https://docs.nvidia.com/cuda/cuda-installation-guide-linux/contents.html)
