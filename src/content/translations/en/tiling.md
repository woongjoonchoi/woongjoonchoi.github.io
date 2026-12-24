---
title: 'Efficient GEMM: the GPU Memory Hierarchy and Tiling'
description: 'Fitting matrix multiplication to the GPU memory hierarchy: from arithmetic intensity and memory coalescing to block, warp and thread tiling.'
---

## Introduction
Matrix Multiplication is widely used across scientific fields. Because it consists essentially of a collection of simple arithmetic operations, it runs efficiently on GPUs, which have a comparatively large number of cores. When Matrix Multiplication runs on a GPU, however, frequent data movement between levels of the Memory Hierarchy becomes a main cause of performance loss.

Matrix Multiplication is generally defined as follows.

$$
c_{ij} = \sum_{k} a_{ik} \times b_{kj}
$$

For matrices with side length $$O(N)$$, the computational complexity is $$O(N^3)$$, and the amount of data that has to be loaded into the GPU's cores for the computation is $$O(N^2)$$. To load as little data as possible and get the most out of it, each load should be followed by $$O(N)$$ of computation. In practice, though, data of size $$O(N^2)$$ is usually very large, and it is impossible to load all of it into the cache at once. The amount of computation stays the same, but the data has to be loaded many times over, and this frequent loading is the main cause of the bottleneck.

If we carry out the general form $$c_{ij} = \sum_{k} a_{ik} \times b_{kj}$$ as defined above for every $$N$$, the problem of frequent data loads cannot be solved. To solve it, we compute with a different interpretation of Matrix Multiplication that is mathematically the same: we redefine Matrix Multiplication as Block Matrix Multiplication. Computing it this way reduces the number of data loads.

Going further, the computation can be decomposed so that Block Matrix Multiplication is performed again inside each Block. In addition, defining and implementing the multiplication inside a Block as an Outer Product improves memory access efficiency further.

## Background
**There are several important concepts we must understand to avoid loading the same data repeatedly.**  
One of them is the **Memory Hierarchy of the GPU**.  
**It tells us a great deal about how data is loaded and in what order operations are carried out.**  
With it, we can **optimize an implementation of Matrix Multiplication at a finer grain**.

**Arithmetic Intensity** is **a measure of how much computation is done relative to the rate at which data is transferred**.  
**The higher the Arithmetic Intensity, the more computation is done for the same amount of data transferred, and the more efficient the computation is.**  
It is therefore **worth understanding well why raising Arithmetic Intensity matters and what it gains us.**

**The GPU also applies Data Parallelism: many threads execute one instruction at the same time.**  
This property **plays a very important role in reducing repeated loads of the same data and in optimizing data loads and computation**.  
So **it is important to understand how the GPU's Data Parallelism relates to optimizing data loads**.

**Data Locality and Memory Layout are hardware characteristics of the Processing Unit.**  
**Understanding them well and using them properly helps greatly in making data access efficient and optimizing data loads.**  
**To get the most performance, we need an approach that takes Data Locality and Memory Layout into account as well.**


We also **need to be able to interpret the definition of Matrix Multiplication from several points of view.**  
Performing Matrix Multiplication in the traditional way **inevitably causes frequent data loads**, which can create a **memory access bottleneck**.  
**To implement Matrix Multiplication efficiently, we must be able to restructure and expand its definition in several ways**,  
and from that we can build **a strategy that minimizes duplicate data loads**.

### Memory Hierarchy

![GPU memory hierarchy: global memory, L2 cache, L1/shared memory and registers, with data moving up to the registers.](figure:gpu/memory-hierarchy "Memory hierarchy of a GPU, with A100 sizes (registers and L1 per SM). Redrawn after an NVIDIA figure.")
![Time to move 10 MB: about 0.5 µs from GPU SRAM, 6.7 µs from HBM and 781 µs from CPU DRAM.](figure:gpu/memory-bandwidth "Bandwidth and size of each level. Numbers from the [FlashAttention](https://arxiv.org/abs/2205.14135) paper.")


The **Memory Hierarchy** of a GPU is divided into **DRAM, L2 Cache, L1 Cache/Shared Memory, and Registers**.  
When the GPU accesses data to compute with, **it generally fetches the data from DRAM, passes it through the L2 Cache and the L1 Cache/Shared Memory, stores it in Registers, and then computes**.  
**When data is loaded directly into L1 Cache/Shared Memory, it does not go through the L2 Cache: it goes straight to L1 Cache/Shared Memory and then moves to Registers.**  

A GPU contains compute units called **Streaming Multiprocessors (SM)**, and **when a program runs, an Instruction Set Architecture (ISA) called PTX** operates inside the SM. **A PTX instruction consists of an opcode and operands**: opcodes are predefined instruction codes, and **operands mainly use values stored in Registers**. So **for the GPU to actually compute, the data it needs must travel from DRAM all the way to the Registers.**

On a GPU, **Registers are the fastest storage, and the physically closer a storage is to the Registers, the higher its transfer rate (bandwidth).**  
On recent GPUs, **DRAM capacity is up to 80GB**, **the L2 Cache is about 50MB**, and **the L1 Cache/Shared Memory is up to about 33MB**.  

In large-scale computation such as **deep learning**, **it is often impossible to load a whole matrix into the cache**, so **DRAM has to be accessed many times to bring the needed data into L2, L1/Shared Memory and Registers**.  
But **DRAM's access speed and bandwidth are much lower than those of the L2 Cache, L1 Cache/Shared Memory and Registers**, so **minimizing data transfer from DRAM to Registers is the key to optimizing GPU computation**.

### Arithmetic Intensity
Optimizing data transfer to the Registers increases **Arithmetic Intensity**.  
**Arithmetic Intensity** is defined as follows.

$$
\text{Arithmetic Intensity} = \frac{\text{Arithmetic Operation Work}}{\text{Transferred Bytes per second}}
$$

To optimize computation on a GPU, **it is important to minimize the amount of data transferred from DRAM to Registers.**  
As mentioned above, this is because **in an operation such as Matrix Multiplication the total amount of computation (Arithmetic Operation Work) is fixed.**

**The number of times each element of a matrix is used in the computation is already determined**, so **fetching the same data from DRAM fewer times reduces the data transfer time** and, as a result, **raises Arithmetic Intensity**.

For this reason, **Arithmetic Intensity is used as an important measure of how efficiently deep learning operations are carried out**.  
**High Arithmetic Intensity means that a lot of computation is done for the same data loaded from memory**: **a structure with much computation relative to memory bandwidth, which reduces the memory bottleneck and makes the most of the GPU's compute performance.**


### Data Parallelism
When a program runs on a GPU, **the data is distributed so that many threads execute the same instruction at the same time**.  
For this kind of parallel execution, **the GPU uses a structure that applies one instruction to many pieces of data at once**.

**NVIDIA GPUs** call this **SIMT (Single Instruction, Multiple Threads)**,  
and **AMD GPUs** use the term **SIMD (Single Instruction, Multiple Data)**.  

Specifically, **on NVIDIA GPUs, a group of threads that execute one instruction at the same time is called a "warp"**,  
and each **warp consists of 32 threads**.  
**AMD GPUs use a unit called a "wavefront"** instead,  
and each **wavefront consists of 64 threads**.   
![Threads that ask for neighbouring addresses: 8 threads are served by 2 loads.](figure:gpu/coalesced "Coalesced loads, simplified to 8 threads per warp and 4 cells per load. Redrawn after [siboehm](https://siboehm.com/articles/22/CUDA-MMM).")  
In particular, **when many threads perform a load instruction at the same time**  
and **access consecutive data within a warp (NVIDIA) or wavefront (AMD)**,  
**many threads can fetch many pieces of data at once with a single load instruction.**  

We say that such accesses are **"coalesced"**.  
**Because the memory accesses are merged (coalesced) and handled as one memory instruction, fewer memory instructions are executed.**  
As a result, **data loads become faster and the use of memory bandwidth is optimized.**

So **when designing data access patterns on a GPU, it is very important to have the threads in a warp or wavefront access consecutive memory addresses wherever possible**.


 **On both NVIDIA and AMD many threads execute the same instruction, but the size of the thread group differs**,  
and this difference **has an important effect on parallel processing and on performance optimization strategy.**


### Data Locality & Memory Layout
Almost every **Processing Unit** has **Cache Memory**.  
**Cache Memory** is **a space that fetches data from memory (RAM or DRAM) and holds it temporarily** before it is used in Registers.  
When the Cache loads a piece of data, it **also loads (prefetches) the data at neighboring addresses**, which **reduces the number of memory accesses**.  
This is because most Processing Units **tend to use, in the next operation, data near the data they have just used**.

**Processing Units are therefore designed to load neighboring data into the Cache in advance.**  
**How much of the data loaded into the Cache is actually used consecutively is called "Data Locality"**.  
So **accessing data as consecutively as possible is the way to increase Data Locality**.

**Most Processing Units store a matrix in memory contiguously along the row direction.**  
So **accessing the elements of a matrix along the row direction wherever possible** is a good way to **increase Data Locality and make the most of the Cache**.

### Matrix Multiplication Definition  

**Matrix Multiplication** is defined as follows.

$$
c_{ij} = \sum_{k} a_{ik} \times b_{kj}
$$

With this definition, **Matrix Multiplication is implemented as nested for loops**.

```
for k K
  for i  M
    for j N
      c[i][j] += A[i][k] *B[k][j]
```

To compute **one element of C**, we have to **load an entire row of A and an entire column of B**.  
So **if we use the general definition of Matrix Multiplication as it is**, **each time we compute C[i][j], the elements of A and B are fetched from memory and loaded into Registers before the computation**.

As a result, **data of A and B is loaded repeatedly to compute the entries C[i][j]**, and **each element of A and B is loaded from memory O(N) times**, which is inefficient.

#### Block Multiplication
A matrix can be **expressed as several smaller Matrix Blocks**.  
And **every Matrix Multiplication can be expressed as products of these Matrix Blocks.**  
That is, even the multiplication of large matrices can be computed in small blocks.

For example, two matrices can be divided into Blocks as follows.

$$
\begin{bmatrix}
A_{11} & A_{12} \\
A_{21} & A_{22}
\end{bmatrix}
\begin{bmatrix}
B_{11} \\ B_{21}
\end{bmatrix}
=
\begin{bmatrix}
A_{11} B_{11} + A_{12} B_{21} \\
A_{21} B_{11} + A_{22} B_{21}
\end{bmatrix}
$$

**Matrix Multiplication can thus be split into multiplications and additions of Blocks**, an approach widely used to make large matrix computations efficient.



#### Outer Product


Given vectors $v \ (m \times 1)$ and $u \ (n \times 1)$, the **Outer Product** is  
the computation that produces a matrix of size $(m \times n)$ from $v$ and $u^T$.

Also, **any Matrix Multiplication can be expressed as a sum of Outer Products.**  
It can be written as follows.

$$
AB = \sum_k (a_{\text{col}_k} \otimes b_{\text{row}_k})
$$

Here $a_{\text{col}_k}$ is a column of A, $b_{\text{row}_k}$ is a row of B, and $\otimes$ is the Outer Product.

The advantage of this method is that **once the Outer Product has been performed for an element of each matrix, that element is not needed again**.  
That is, **data that has been loaded once is used right away for all of its operations, with no need to load it again**, so memory accesses are minimized.

Concretely, after **loading a row or column into Registers as a one-dimensional array** and performing **a single Outer Product**, **the elements already in Registers never have to be loaded from memory again.**  
This allows **efficient use of data with minimal memory access**, which makes it a very important technique for optimizing computation on GPUs.


## Data coalescing
Processing Units are built so that data near the data loaded into a register is also loaded into the cache. So with the loads written as below, A is loaded along the row direction and data locality is high.


```c
__global__ void sgemm_naive(int M, int N, int K, float alpha, const float *A,
                            const float *B, float beta, float *C) {
  // compute position in C that this thread is responsible for
  const uint x = blockIdx.x * blockDim.x + threadIdx.x;
  const uint y = blockIdx.y * blockDim.y + threadIdx.y;

  // `if` condition is necessary for when M or N aren't multiples of 32.
  if (x < M && y < N) {
    float tmp = 0.0;
    for (int i = 0; i < K; ++i) {
      tmp += A[x * K + i] * B[i * N + y];
    }
    // C = α*(A@B)+β*C
    C[x * N + y] = alpha * tmp + beta * C[x * N + y];
  }
}
```
![Naive kernel: the threads of a warp share values of B, but their values of A are a row apart in memory.](figure:gpu/naive-kernel "Naive kernel. Redrawn after [siboehm](https://siboehm.com/articles/22/CUDA-MMM).")  

Each thread **computes one element of the matrix**.  
**For matrix A, each thread is in charge of one row**,  
so **a group of consecutive threads loads the elements of the rows in order**.  

With this approach, however, **when a warp loads data to perform an instruction**,  
**the elements being loaded are not consecutive in memory**,  
so **the data loads cannot be coalesced**.  
That is, **memory access is inefficient and the memory bandwidth is not fully used**.

**For matrix B, on the other hand, all threads use the same element**,  
so **the threads share the same element of B (broadcasting)**.  
**Since many threads refer to the same value of B, this is efficient in terms of memory loads.**

![Threads that ask for scattered addresses: the same 8 values need 4 loads.](figure:gpu/uncoalesced "Loads that cannot be coalesced, on the same scale as above. Redrawn after [siboehm](https://siboehm.com/articles/22/CUDA-MMM).")  

So we change the access pattern as follows.



```c
const int x = blockIdx.x * BLOCKSIZE + (threadIdx.x / BLOCKSIZE);
const int y = blockIdx.y * BLOCKSIZE + (threadIdx.x % BLOCKSIZE);

if (x < M && y < N) {
  float tmp = 0.0;
  for (int i = 0; i < K; ++i) {
    tmp += A[x * K + i] * B[i * N + y];
  }
  C[x * N + y] = alpha * tmp + beta * C[x * N + y];
}


```
![Coalescing kernel: the threads of a warp share values of A, and their values of B are neighbours in memory.](figure:gpu/coalescing-kernel "Coalescing kernel. Redrawn after [siboehm](https://siboehm.com/articles/22/CUDA-MMM).")  


When the threads **use data from matrix A**,  
**all threads share the same data by broadcasting**.  
That is, **each thread computes while referring to the same element of A**.

**For matrix B**,  
each thread **loads the data for its column of B at every instruction**.  
Because **a group of consecutive threads loads column data that is consecutive in memory**,  
**the data loads are coalesced and memory access becomes efficient**.  
As a result, **loading the data of B makes optimal use of memory bandwidth**.


## Tiling
**Tiling** is **an implementation that redefines Matrix Multiplication as Block Multiplication**.  
Ordinary Matrix Multiplication is computed with nested for loops, as we saw above.



In ordinary Matrix Multiplication, **elements are loaded one at a time into Registers through the pointers to A, B and C**.  
**You might think it would be nice to load all of A, B and C into the GPU's L1 Cache or Shared Memory at once**, but in practice **A, B and C do not fit in the cache.**

For example, a **(4000, 4000)** matrix of **fp16 data** **exceeds the size of the L1 Cache or Shared Memory**.  
In **deep learning**, matrices are often much larger than **(4000, 4000)**.  
And **during training, the gradients of the weights must be stored too, which takes additional memory of the same size as the weights**, so memory use grows further.

For these reasons, **the simple definition of Matrix Multiplication cannot be used as it is if we want to avoid repeated data loads**.  
The approach that solves this is **Tiling: dividing the data into Blocks and processing them one at a time**.

### Block Tiling
It is hard in practice to load a whole matrix into the Cache at once,  
and **loading individual elements every time they are needed is very inefficient.**  
So the method used is to **load part of the matrix (a Block) into the Cache and compute with that part**.  

**Loading and computing part of a matrix at a time amounts to interpreting Matrix Multiplication as Block Multiplication**.  
That is, **it optimizes data loads and memory use by processing a large matrix operation in small blocks**.

![Block tiling: blocks of A and B are loaded into shared memory and their products add up in a block of C.](figure:gpu/block-tiling "Block tiling. Redrawn after [NVIDIA CUTLASS](https://developer.nvidia.com/blog/cutlass-linear-algebra-cuda/).")  
**Blocks are set up in the Output Matrix, and the GPU's cores compute these Blocks in parallel.**  
Because **Block Multiplication divides the matrix into Blocks**,  
the work is **split into operations on relatively small matrices**, and **the data of a block can be loaded into Cache Memory and used from there**.  

**GPU programming provides explicit syntax for loading such blocks of data directly into Shared Memory.**  
This allows an optimization: **store the data in Shared Memory in advance and reduce repeated accesses to Global Memory**.

The **pseudocode** is as follows.


```

for bm M
  for bn N
    for bk K
      A_block(shared memory) = A block
      B_block(shared memory) =  B block
      C_block(shared memory) = C block
      for i bm
        for j bn
          c_block[i][j] += A_block[i][k] *B_block[k][j]

```

In **Block Multiplication**, **to compute the Blocks of the Output Matrix**,  
each Block of matrix A is loaded $N // b_n$ times and each Block of matrix B $M // b_m$ times.  

So **each element is loaded from DRAM into Shared Memory $N // b_n$ times for A and $M // b_m$ times for B**.  
Unlike the original method, which **loads each element from DRAM for every operation (O(N) times)**,  
**data is fetched in Blocks, so each piece of data is loaded from DRAM far fewer times**. That is, **Arithmetic Intensity** increases.

As a result, **Block Multiplication avoids loading data from DRAM more often than necessary**,  
which **helps greatly in reducing memory bandwidth use and improving performance.**




### Warp Tiling

**Block Tiling** **loads data into Shared Memory in Blocks and uses it from there**,  
which **reduces the number of unnecessary loads from DRAM**.  

But **even when the data is in Shared Memory, it has to be brought from Shared Memory into Registers for every operation, which adds overhead**.  
**The same elements are loaded from Shared Memory into Registers repeatedly, $N // b_n$ times for A and $M // b_m$ times for B**,  
so **repeated data loads remain an inefficiency even within Shared Memory**.

To solve this, we **load some frequently used elements of the Block into Registers in advance, compute directly from Registers, and store only the result in C**. Since there are fewer loads from shared memory into registers, **Arithmetic Intensity** increases.

This **reduces the cost of loading the same data from Shared Memory repeatedly**  
and, as a result, **minimizes memory access and improves performance**.

![Warp tiling: a column piece of A and a row piece of B go into registers, and their outer products add up in the warp tile.](figure:gpu/warp-tiling "Warp tiling. Redrawn after [NVIDIA CUTLASS](https://developer.nvidia.com/blog/cutlass-linear-algebra-cuda/).")  

When a program runs on a GPU, **a group of consecutive threads (a warp or wavefront) executes the same instruction on different data at the same time**.  
This **makes the most of Data Parallelism**.

**The area of the Output Matrix is divided evenly by the number of warps assigned to the Block**,  
and **the threads in each warp accumulate the result in parallel using Outer Products**.  
This is **designed so that each thread computes independently on its own range of data while the results are still combined efficiently**.

**Compared with Block Tiling**,  
**the Outer Product reduces the number of times the same data is fetched from Shared Memory into Registers**,  
so **Shared Memory accesses drop and further performance optimization is possible.**

In conclusion, **using warp-level parallel computation together with the Outer Product approach**  
**makes memory access more efficient and uses the GPU's parallel resources more effectively.**


### Thread Tiling
**Warp Tiling** **loads data from Shared Memory into Registers fewer times than Block Tiling**.  
That is, **dividing the data by warp** gives **more efficient memory access** than processing by Block.

Even so, **in Warp Tiling several threads still load the same data into Registers redundantly**.  
**Duplicate Register loads cannot be avoided completely**, so **there is room for further optimization**.

In short, **Warp Tiling improves memory access over Block Tiling**,  
but **the problem of duplicate Register loads needs further consideration**.


![Thread tiling: each thread loads only its own 8 values of A and 8 of B and updates its own 8 by 8 part of the tile.](figure:gpu/thread-tiling "Thread tiling. Redrawn after [NVIDIA CUTLASS](https://developer.nvidia.com/blog/cutlass-linear-algebra-cuda/).")  

**Each thread in a warp loads only the data it is in charge of into Registers, computes the Outer Product, and accumulates the result in the Output Matrix C.**  
Because **each thread loads only the data it needs**,  
**the duplicate Register loads of Warp Tiling are reduced.**

That is, **through cooperation within the warp, each thread computes independently**  
while **memory access is optimized by efficient, non-duplicate data loads**.  
As a result, **the threads in a warp do as much computation as possible with as few data loads as possible**.

## Conclusion

As we have seen, **implementing Matrix Multiplication efficiently requires a deep understanding of the GPU's memory hierarchy and data access patterns**.  
**Minimizing data transfer from DRAM to Registers and avoiding repeated data loads within the memory hierarchy** are the keys to getting the most out of a GPU.

Techniques such as **Block Tiling and Warp Tiling** are used for this.  
**Block Tiling reduces DRAM accesses**, but **repeated loads from Shared Memory into Registers** remain.  
Warp Tiling eases this problem in part, but **duplicate Register loads within a warp** still occur.

To overcome this limit, **an approach based on the Outer Product, in which each thread in a warp loads only its own data into Registers and computes with it**, was proposed.  
It **minimizes data movement between Shared Memory and Registers and reduces duplicate memory accesses**, so memory bandwidth is used more efficiently.

In the end, **balancing data loads against computation, raising Arithmetic Intensity, and optimizing with Data Locality and the memory hierarchy in mind are essential strategies for high-performance GPU computation.**


## References

https://docs.nvidia.com/cuda/parallel-thread-execution/  

https://product.kyobobook.co.kr/detail/S000003500906  

https://developer.nvidia.com/blog/cutlass-linear-algebra-cuda/ 


https://siboehm.com/articles/22/CUDA-MMM
