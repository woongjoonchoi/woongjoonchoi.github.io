---
title: 'Pytorch data API: worker, pinned memory, prefetch, non-blocking?? How does it work when all of them are set?'
description: 'Data Transfer optimization and overlap'
---

# Let's think about pin-memory, worker, pre-fetch and gpu non-blocking all together. 
From reading the pytorch docs, all I knew was that if you specify a configuration called worker, something called a worker is created and loads the data for you. The moment it was combined with pin-memory, pre-fetch and GPU non-blocking, I found that I did not understand at all how it works. Pytorch itself is a framework that provides a high-level API, but I learned that this configuration lets you set up the training of a deep learning model at a low level. I believe that tuning the training configuration at a low level helps you grow not only as a deep learning engineer but also as a software engineer.  

!! If you do not know what Asynchronous and Synchronous mean, I recommend reading this [post](https://woongjoonchoi.github.io/development/Sync-vs-Async-Block-vs-Nonblock/) first. 
## worker
Pytorch's DataLoader class has a configuration called num_worker. The description of num_worker is as follows.
```
num_workers (int, optional) how many subprocesses to use for data loading. 0 means that the data will be loaded in the main process. (default: 0)
```

Subprocesses are created with fork() (on unix), and they load batch_size * num_worker data. The point to note here is that the calling main process is asynchronous with respect to the workers. In other words, while the main process loads data onto the GPU and trains, the num workers fetch data in parallel. Since a worker performs an I/O operation that reads data, we can say that the workers are non-blocking for the main process.

When using the num_worker configuration, you have to consider how much CPU memory it takes up. A worker process takes up the same amount of CPU memory as the parent process, so if the Dataset Class contains a very large List, it will take up as much memory as `worker * parent process size`.

## Pin memory

Pytorch describes Pin Memory as follows.
>pin_memory (bool, optional) If True, the data loader will copy Tensors into device/CUDA pinned memory before returning them. If your data elements are a custom type, or your collate_fn returns a batch that is a custom type, see the example below.

Let us look at what it means to copy a Tensor into pinned memory.

### nvidia

![Data in pageable memory is copied twice, through pinned memory to GPU DRAM, and data in pinned memory only once](figure:async/pageable-vs-pinned "Pageable and pinned transfer. The speed is illustrative. Redrawn after [NVIDIA](https://developer.nvidia.com/blog/how-optimize-data-transfers-cuda-cc/).")

In Cuda, to transfer data from the host to the device (GPU), the data has to be transferred to a temporarily locked page, pinned memory. After that, the data is transferred to the device. You can see it as a concept similar to the staging area in git. It is similar to having to go through the staging area to move changes into a commit object in git.
By keeping the pinned memory fixed, the transfer cost between the host's pageable memory and pinned memory can be eliminated.  

## prefetch
The pytorch docs define prefetch as follows.  

>prefetch_factor (int, optional, keyword-only arg) Number of batches loaded in advance by each worker. 2 means there will be a total of 2 * num_workers batches prefetched across all workers. (default value depends on the set value for num_workers. If value of num_workers=0 default is None. Otherwise, if value of num_workers > 0 default is 2).  

Every worker loads prefetch * batch_size data in advance. This reduces the communication between the disk and the host, which can reduce the overhead a lot. But this also has to be set carefully with the CPU's spec in mind.  
### In My opinion
In my opinion, this option is hard to make use of in practice. It depends on how often the gpu ends up waiting for data. But if you have enough hardware resources for this, I think it is more economical to optimize the hardware spec in the first place and lower the unit cost.

## non_blocking
The pytorch docs define non block as follows. 

> Returns a Tensor with the specified device and (optional) dtype. If dtype is None it is inferred to be self.dtype. When non_blocking, tries to convert asynchronously with respect to the host if possible, e.g., converting a CPU Tensor with pinned memory to a CUDA Tensor. When copy is set, a new Tensor is created even when the Tensor already matches the desired conversion.

This option can be used when pinned_memory is set to true, that is, when the pinned memory is fixed. The host becomes asynchronous with respect to transferring the tensor to the GPU. In other words, the host does not concern itself with the function that transfers the tensor to the GPU and goes on to its next operation. Let us use NVIDIA's docs to see how this works internally.


### nvidia
![Timelines of the copy engine and the kernel engine: the sequential version and asynchronous version 1 end at 12, version 2 at 8](figure:async/one-copy-engine "C1060 execution time lines. One unit is the time for one chunk. Redrawn after [NVIDIA](https://developer.nvidia.com/blog/how-optimize-data-transfers-cuda-cc/).")  

In this figure, h2d means the data transfer from the device to the host, kernel means the parallel computation, and d2h means the data transfer from the device to the hardware.
In NVIDIA's Cuda, data is split into small chunks, and then data transfer and computation are scheduled to reduce the bottleneck.
In the sequential version here, the stream (function) related to h2d is non-blocking for the host, and the host is asynchronous with respect to the h2d stream. Since control returns to the host, the computation proceeds in parallel.

### Caveats

There is something to keep in mind. Setting the non-blocking configuration does no harm to the program in itself. In practice, however, there may be no difference between using non-blocking and not using it. This is because of sync points, the points where computation cannot run in parallel and has to wait for all the small chunks of data. For example, applying a transformation to a tensor makes no difference to the final result even if it is applied to each small chunk separately. But when normalizing over a particular dimension, for example in batch normalization, statistics over the whole batch have to be computed, so the host has to be synchronous with respect to the batch norm function.

In other words, without a mathematical understanding of the model's computation, you will not be able to profile its performance.

## All together
Let me explain the data fetching process with worker, pinned memory, prefetch and non blocking all combined.  
![Two workers each read a batch from disk, and the finished batches 1 and 2 go into pinned memory](figure:async/loader-workers "num_workers=2, pin_memory=True")  
The pin memory configuration is set, and num_worker is set to 2. So the main process (host) loads batch * 2 data into pinned memory.  
![While batch 1 is on the GPU for training, worker 1 loads batch 3 into pinned memory](figure:async/loader-next-batch "The next batch is loaded while the GPU trains.")  
Once the data is transferred to the device (gpu), the host is asynchronous with respect to the data transfer, so the dataloader loads the next batch of data into pinned memory.  
![Two workers load two batches each, so four batches wait in pinned memory](figure:async/loader-prefetch "With num_workers=2 and prefetch_factor=2, four batches are ready in advance.")  
If the prefetch factor is set, prefetch factor*worker*batch data is loaded. The rest of the process goes the same way as above.  

![Timelines of the H2D, kernel and D2H engines: the sequential version ends at 12, asynchronous version 1 at 6 and version 2 at 9](figure:async/two-copy-engines "Time lines on a GPU with one copy engine per direction. One unit is the time for one chunk. Redrawn after [NVIDIA](https://developer.nvidia.com/blog/how-optimize-data-transfers-cuda-cc/).")  
If non-blocking is set, data transfer and computation overlap internally, as in async version 2. A d2h transfer happens in situations such as sending the output back to the cpu, or saving a checkpoint to a disk attached to the host while updating the model's parameters.   

## Conclusion 

You could use the overlap of data transfer and computation purely from the viewpoint of an abstracted high-level API. But I looked at it at a lower level and learned how the overlap and the optimization happen. If you rely only on a high-level API and do not know how it works inside, you become tied to a particular library, and customizing and debugging become difficult. If you think about how things work at the low level, customizing and debugging become easier, and your understanding of the behavior gets deeper. It also deepens your understanding of Computer Science, improves your problem-solving skills, and helps you learn new technologies more easily. I am still a junior, and we live in an age in which the retirement age keeps rising, so I will keep practicing thinking at the low level.

## References

https://d2.naver.com/helloworld/3773258


https://developer.nvidia.com/blog/how-optimize-data-transfers-cuda-cc/

https://discuss.pytorch.org/t/when-does-a-pytorch-dataset-worker-pull-new-data/153286


https://discuss.pytorch.org/t/how-to-maximize-cpu-gpu-memory-transfer-speeds/173855/4


https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html#api-sync-behavior__memcpy-async


https://discuss.pytorch.org/t/non-blocking-memory-transfer-to-gpu/188941


https://discuss.pytorch.org/t/should-we-set-non-blocking-to-true/38234/24


https://discuss.pytorch.org/t/doing-data-augmnetation-in-parallel/90685/2


https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html
