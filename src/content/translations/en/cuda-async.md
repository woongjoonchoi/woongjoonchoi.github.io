---
title: Asynchronous in CUDA
description: 'Does "asynchronous" in the CUDA documentation mean the same as asynchrony in computer science? A look through host–device concurrency, concurrent kernels, and overlapping transfers with computation.'
---

During a meeting with a senior researcher in my lab, a question came up. 
> Is what Nvidia calls Asynchronous the same concept as Asynchronous in Computer Science?  

The word Asynchronous appears often in Nvidia's documents. The asynchronous programming model is meant for concurrent programming. Since Nvidia's GPUs are specialized for parallel processing, it is natural that the word is used so often.  
**Still, it is worth considering what the word Asynchronous means exactly.**

## What is Asynchronous in computer programming?
[My blog post on Asynchronous](https://woongjoonchoi.github.io/development/Sync-vs-Async-Block-vs-Nonblock/)  
The link above is a post I wrote earlier about Asynchronous. I think reading it will help.  
Wikipedia defines Asynchronous Programming as follows.
> Asynchrony, in computer programming, refers to the occurrence of events independent of the main program flow and ways to deal with such events. 

Personally, I would make this a little more concrete, as follows. 
> Asynchronous is an option a thread can choose when an External Event occurs during its execution.

A program is loaded into memory and executed, isolated within a process. The smallest unit that actually executes a program is the thread. As a thread runs, internal events (e.g. yield) or external events (e.g. Interrupt) make it hand control of the processor to another thread or process and enter the ready queue or the wait queue; the scheduler later gives it control of the processor again and it continues, and this cycle repeats. Asynchronous is the option that, in a situation where the thread would wait because of an Interrupt, lets it take back control of the CPU immediately and keep running until an Internal Event occurs.  

Based on this idea, let us extend Asynchronous Programming to CUDA.

## Terminology
First, we need to know some technical terminology.
A **Cuda Thread** is the smallest unit of execution when an operation runs on the SM (streaming multiprocessor) of a GPU. You can think of it as a thread inside the GPU.  
A **Kernel** is a user-defined function written with the C++ extension that runs on the GPU.  
**Heterogeneous Programming** means that in CUDA the Host and the Device execute in parallel. The Host is the computer that calls the cuda api, and the device is the GPU. Since the device and the computer are separate from each other, they can run in parallel. 
A **Cuda Context** is similar to a Process on the CPU. It provides protection by giving **Cuda Threads** an isolated environment.
**Parallel programming** is executing several programs at the same instant.  
**Concurrent programming** is executing several programs on one core by interleaving them.
**Streams** are sequences of cuda commands. 
## Asynchronous in CUDA 
I think Asynchronous in CUDA can be defined as follows.
> An option that a Host thread or a Cuda thread can choose when an External Event occurs. 

If the usual notion of Asynchronous considers only threads that run on the CPU, Asynchronous in CUDA can be seen as extending the concept to threads that run on the GPU.

## Concurrent Programming in CUDA

Nvidia has written a 600-page document called the C++ CUDA Programming Guide. It describes several scenarios of Concurrent Programming. Let us use them to see in which cases the term Asynchronous is used.  

### Concurrent Execution between Host & Device 
The programming model of the Host and the Device is **Heterogeneous Programming**. So after calling a Cuda API, the Host can either wait until the threads on the GPU device finish or go on with the Host's own operations. Since an operation on the CUDA Device is an operation of an external device, from the Host Thread's point of view an External Event occurs. To raise the utilization of the processor, Asynchronous Programming is used so that the operations of the Host and the Device run in parallel.

### Concurrent Kernel Execution
When a Kernel is executed in Cuda, a Cuda Context is set up and several Cuda Threads execute it by interleaving. Some recent GPUs can use concurrent programming to run different kernels in the same cuda context. By default, Kernels from different Cuda Contexts cannot be run with Concurrent Programming. They can, however, be run concurrently by using MPS (multi processes service).   
The term asynchronous is not used here. While a Kernel is running in Cuda, no External Event occurs. I think the term Asynchronous is not used because the interleaving happens through Internal Events alone.

### Overlap of Data Transfer and Kernel Execution

Data Transfer and Kernel Execution can be overlapped. The document says that a Cuda Thread or a Host Thread can call an asynchronous memory copy and launch a kernel right away. The thread calls the Data Transfer, but the actual transfer is handled by the memory controller or the DMA (Direct Memory Access) controller. When such an External Event occurs, asynchronous programming lets the thread take back control of the processor and execute the Kernel. This can apply not only to transfers between Devices but also to transfers among the cache, main memory and registers inside a Device.

### Overlap of Data Transfers

Several Data Transfers can also be overlapped. Data Transfers are set up by the memory controller. Since they are not programs running in a thread, the term asynchronous is not used.


## Conclusion

Extending the concept of **Asynchronous** to threads in general and External Events in general gave me a somewhat deeper understanding. I think today's post will also help when extending other Operating System or Network concepts to GPUs and NPUs.



## References


[cuda-c-programming-guide/programming-models](https://docs.nvidia.com/cuda/cuda-c-programming-guide/#programming-model)  
[cuda-c-programming-guide/cuda-runtime](https://docs.nvidia.com/cuda/cuda-c-programming-guide/#programming-model)
