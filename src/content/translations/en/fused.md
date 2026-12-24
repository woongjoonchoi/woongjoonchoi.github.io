---
title: 'Efficient Attention: from Online Softmax to FlashAttention'
description: 'Computing exactly the same result as Self-Attention with less memory: from Safe and Online Softmax to the forward and backward passes of FlashAttention.'
---

## Introduction

**Self-Attention**, the core of the Transformer architecture, first appeared in the paper *Attention is All You Need* and has since been widely used in natural language processing (NLP) and computer vision (CV) models.  
Because it can **compute the embeddings of a whole sequence in parallel**, Self-Attention can handle a larger context at once, and it became the foundation of **large language models (LLMs)**.

As LLMs grow, however, Self-Attention takes up a larger share of the total cost of running the model. In other words, **how efficiently Self-Attention is implemented can make a large difference to a model's speed, memory use and cost.**

This is why **implementations that give mathematically the same result as standard Self-Attention but are far more memory efficient** have been getting attention recently.  
They reduce the amount of computation, or minimize the memory that holds intermediate results, so that large models run faster and more efficiently.

Efficient implementation of Self-Attention has gone beyond simple optimization and become one of the key techniques that decide how practical an LLM is. More Memory Efficient Attention techniques will keep appearing, and I expect faster and more powerful models to be built on them.



## Background

For a long time, recurrent neural networks such as **RNN, GRU and LSTM** were used for sequence modeling in deep learning.  
These architectures can process sequence data in time order, but they had several limitations: **long-term dependency**, **difficulty of parallelization**, and a **fixed-size representation of the context**.

In long sentences in particular, information from the beginning was not carried well to the end, and the architectures were criticized because **it was hard to learn precise representations that take the whole context into account**.  
Also, since the computation proceeds sequentially, it was hard to run in parallel on a GPU, which limited training speed and efficiency.

The **Attention mechanism** was proposed to solve these problems.  
Attention **considers all positions of the input sequence at once** and computes the importance of each position dynamically. It overcame the limits of RNN-based architectures and opened new possibilities for sequence modeling.


### Attention

Earlier encoder-decoder architectures based on RNN, GRU and LSTM compressed the sequence into a fixed-size vector, and **information was lost** in the process. The **Attention** mechanism appeared to make up for this.  
Attention was first proposed in **Neural machine translation by jointly learning to align and translate** [[link]](https://arxiv.org/pdf/1409.0473), a study led by Dzmitry Bahdanau and Professor Kyunghyun Cho of New York University.

In his lecture [[link]](https://www.boostcourse.org/ai331/lecture/540234?isDesc=false), Professor Cho explains that they had concluded that "a fixed-size vector cannot fully express the meaning of a sequence".  
That is, instead of compressing the input sequence into a single vector, the decoder should take as input **an amount of vector information proportional to the length of the sequence**.

<br/>

![Attention in an encoder–decoder: for every output, all encoder vectors are weighted and summed.](figure:attention/attention "Attention between encoder and decoder. The weights are made up. Redrawn after [Bahdanau et al.](https://arxiv.org/abs/1409.0473).")

The input sequence is tokenized and converted into a sequence of embedding vectors. These vectors carry the meaning of each token, and, as the following figures show, relations between tokens can be expressed by the differences and directions of the vectors.

![Word pairs with the same relation differ by nearly the same vector.](figure:attention/word-vectors "Word relations as vector offsets. Positions are illustrative. Redrawn after [Mikolov et al.](https://aclanthology.org/N13-1090.pdf).")  
![Word vectors of eleven countries and their capitals: the arrows from country to capital are similar in length and direction.](figure:results/country-capital "Country and capital vectors projected by PCA. Values read off Figure 2 of [Mikolov et al.](https://arxiv.org/abs/1310.4546).")

The usefulness of such vector representations was demonstrated in Tomas Mikolov's papers [link1](https://arxiv.org/pdf/1310.4546), [link2](https://aclanthology.org/N13-1090.pdf).  
The **direction and magnitude** of the vectors tell us about relations between words, and adding or averaging embedding vectors can also produce **meaningful vectors**.

So a tokenized sequence is represented as a sequence of embedding vectors, and combining these vectors gives a meaning vector that keeps the contextual information.

The important point, however, is that the output the decoder generates at each step does not use all the input embedding vectors **equally**.  
To decide which input vectors matter more for each output, the decoder computes its **similarity** to the input vectors and takes a weighted sum based on it.  
The similarity is usually computed with a dot product, and the **softmax function** is applied to turn it into a probability distribution.

<br/>

![BLEU score by sentence length. At length 50: RNNsearch-50 26.2, RNNsearch-30 9.6, RNNenc-50 8.8, RNNenc-30 3.3.](figure:results/bleu-by-length "Translation quality by sentence length. Approximate values read off Figure 2 of [Bahdanau et al.](https://arxiv.org/abs/1409.0473).")

As a result, the decoder can **dynamically select** the information in the input sequence **without loss**. This overcame the limits of the fixed context vector and greatly improved performance in natural language processing.


#### Self-Attention

Self-Attention **replaces the RNN in the earlier Attention architecture with a Fully-Connected Network**.  
This change avoids the sequential computation of the RNN and makes it possible to use **matrix multiplication (GEMM, General Matrix Multiplication)**.

GEMM can be processed in parallel, and many hardware-level optimizations can be applied to it, so it is **much faster than RNN-based Attention**.  
Self-Attention therefore quickly became mainstream and was adopted as the core of later large language models (LLMs) such as **GPT-2 and GPT-3**.

Self-Attention is not limited to natural language processing. It was also applied successfully to the **vision modality**, as in the **Vision Transformer (ViT)**, and greatly changed how visual information is processed.

Recently, it has been used as the central module of **Large Multi-Modal Models**, which combine modalities such as language and vision.  
Self-Attention is evolving into a **general and extensible computational structure** for understanding and connecting many kinds of data.


### Efficient Attention

The main goal of Efficient Attention is to **lower the upper bound of the computational complexity**.  
![Shifted window attention: attention stays inside 4 by 4 windows, and the windows move by half in the next layer.](figure:attention/shifted-window "Shifted window attention. Redrawn after [Swin Transformer](https://arxiv.org/abs/2103.14030).")  
One representative method is **Window Attention** [link](https://arxiv.org/abs/2103.14030), which does not compute over the whole input sequence but **processes only part of the input (the context) within a limited range**.


![Computing Q Kᵀ first gives an n by n matrix; computing Kᵀ V first gives only a d by d matrix.](figure:attention/linear-attention "The same three matrices, multiplied in two orders. Sizes and costs are to scale.")   
Another approach, **Linear Attention** [link](https://arxiv.org/abs/2006.04768), rearranges the $QK^T$ operation used in ordinary Self-Attention.  
The original method multiplies matrices of shape $(n, d)$ and $(d, n)$, which gives a complexity of $O(n^2)$. Linear Attention **computes $K^T V$ first** and then uses it to obtain $Q (K^T V)$.  
That is, **multiplying $(d, n)$ by $(n, d)$ lowers the complexity to $O(n)$**.

These Efficient Attention techniques gain speed or memory, but they can also come with a drawback: **lower accuracy**.  
For this reason, there has recently been growing interest in **Memory Efficient Attention**: rather than lowering the computational complexity, it **keeps the same mathematical operation while using less memory and computation**.

Because this approach **keeps the accuracy and still optimizes speed and memory use greatly through GPU programming**, it is seen as especially useful for operating large models.

## Softmax

The Attention mechanism combines several embedding vectors, but it **does not add them with equal weight.**  
It **computes a weight** from the importance of each embedding vector and then takes a weighted sum.

The function used here is **Softmax**.  
Softmax **converts each element of the input vector into a value between 0 and 1** and **normalizes them so that they sum to 1**.  
In other words, it expresses the weights as **a probability distribution that shows how important each embedding vector is**.

Thanks to this property, Softmax plays a **key role in Attention: it reflects which inputs matter more**.

### Safe-Softmax

Softmax applies the **exponential function** to each element of a vector and then normalizes the result into a **probability distribution**.  
Its basic form is:

$$
y_i = \frac{e^{x_i}}{\sum_{j=1}^V e^{x_j}}
$$

Depending on the size of the input value $x_i$, however, this can cause **overflow or underflow**.  
When $x_i$ is very large or very small, the value of $e^{x_i}$ is numerically unstable and can lead to computation errors.

**Safe-Softmax** is used to prevent this problem.  
It subtracts the largest value in the input vector, which brings the values inside the exponential into a **numerically stable range**:

$$
y_i = \frac{e^{x_i - \max_{k=1}^V x_k}}{\sum_{j=1}^V e^{x_j - \max_{k=1}^V x_k}}
$$

The result of the softmax is the same, but it can be **computed more stably, without overflow or underflow**.

<br/>

```algorithm
Algorithm 2: Safe softmax
$m_0 \leftarrow -\infty$
for $k \leftarrow 1, V$ do
  $m_k \leftarrow \max(m_{k-1}, x_k)$
end for
$d_0 \leftarrow 0$
for $j \leftarrow 1, V$ do
  $d_j \leftarrow d_{j-1} + e^{x_j - m_V}$
end for
for $i \leftarrow 1, V$ do
  $y_i \leftarrow \dfrac{e^{x_i - m_V}}{d_V}$
end for
```




### Online-Softmax

The original Softmax has to **look at every value in the row** to compute its result.  
But this is **inefficient and uses a lot of memory, because the whole row has to be loaded into memory every time**.

**Online-Softmax** was proposed to solve this.  
Instead of processing the whole input at once, Online-Softmax **looks at only part of the input at a time, in order**,  
and computes the Softmax by **updating the denominator and the numerator step by step**.

It gives the same result while using less memory,  
so it is especially effective in **memory-constrained environments**.

<br/>

```algorithm
Algorithm 3: Safe softmax with online normalizer calculation
$m_0 \leftarrow -\infty$
$d_0 \leftarrow 0$
for $j \leftarrow 1, V$ do
  $m_j \leftarrow \max(m_{j-1}, x_j)$
  $d_j \leftarrow d_{j-1} \times e^{m_{j-1} - m_j} + e^{x_j - m_j}$
end for
for $i \leftarrow 1, V$ do
  $y_i \leftarrow \dfrac{e^{x_i - m_V}}{d_V}$
end for
```



#### Proof 

**Base case**: \(V = 1\)

1. $$m_1 \leftarrow x_1$$  
   $$= \max_{k=1}^1 x_k$$

2. $$d_1 \leftarrow e^{x_1 - m_1}$$  
   $$= \sum_{j=1}^1 e^{x_j - m_1}$$


**Induction**: \(V = S\)

1. $$ Assume \quad m_{S-1} = \max_{k=1}^{S-1} x_k $$  
$$m_S \leftarrow \max(m_{S-1}, x_S) $$  
$$= \max\bigl(\max_{k=1}^{S-1} x_k,\; x_S\bigr) $$  
$$ = \max_{k=1}^{S} x_k $$  



2. $$ Assume \quad d_{S-1} = \sum_{j=1}^{S-1} e^{\,x_j - m_S} $$  
$$d_S \leftarrow d_{S-1} \, e^{\,m_{S-1} - m_S} + e^{\,x_S - m_S} $$  
$$= \left(\sum_{j=1}^{S-1} e^{\,x_j - m_{S-1}}\right) e^{\,m_{S-1} - m_S} + e^{\,x_S - m_S} $$  
$$ = \sum_{j=1}^{S} e^{\,x_j - m_S} $$

#### Safeness 

- $$m_j \in \Bigl[\min_{k=1}^V m_k,\; \max_{k=1}^V m_k\Bigr], \quad \forall j \in \{1, \dots, V\}$$  
  Therefore, $$m_j$$ cannot overflow or underflow.

- $$1 \;\le\; d_j \;\le\; j, \quad \forall j \in \{1, \dots, V\}$$  
  The expression for $$d_j $$ is as follows.  
  $$d_S \leftarrow d_{j-1} \, e^{\,m_{j-1} - m_j} + e^{\,x_j - m_j} $$  
  To keep the values stable, each step of the Softmax computation **multiplies $d_j$ by a value less than or equal to 1** and adds to the result to get the new $d_j$.  
  Because this accumulation is repeated, $d_j$ must be able to hold a very large value.

  Fortunately, a **32-bit floating point** number can represent values up to about $3.4 \times 10^{38}$,  
  so $d_j$ is guaranteed to be safe **up to about $1.7 \times 10^{37}$**.

  This is smaller than the largest value a 32-bit floating point number can represent. I take it to be a **conservative safe limit, chosen for numerical stability and to prevent errors**.

  If there are so many vectors to process that $d_j$ could exceed this range,  
  **64-bit floating point** is needed for a wider range.

  
#### Block-Update Proof 

What we have seen so far is **Online-Softmax processing and updating one data sample at a time, in order**.  
In practice, instead of processing data one by one, we **receive several data points at once** and compute $d_j$, $m_j$ and so on.

We therefore need **a way to combine these newly computed values with the $d_i$ and $m_i$ we already have**.  
That is, Online-Softmax has to be extended so that it is valid not only for single inputs but also for **continuous input that arrives in batches or as a stream**.

$$
\begin{bmatrix}
m_i \\
d_i
\end{bmatrix}
\;\oplus\;
\begin{bmatrix}
m_j \\
d_j
\end{bmatrix}
=
\begin{bmatrix}
\max(m_i, m_j) \\
d_i \, e^{\,m_i - \max(m_i, m_j)} \;+\; d_j \, e^{\,m_j - \max(m_i, m_j)}
\end{bmatrix}
$$

If $$d_i $$ and $$m_i $$ are computed in advance, then computing $$d_j $$ and $$m_j $$ for the next input and substituting them into the formula above gives the update.  
I omit the proof for max. 

1. $$ Assume \quad d_{j} = \sum_{k=0}^{j} e^{\,x_k - m_i} \quad d_{i} = \sum_{k=i+1}^{j+i} e^{\,x_k - m_j} \quad m_{i+j} = \max(m_i, m_j) $$  
$$d_i \oplus d_{j} = d_i \, e^{\,m_i - \max(m_i, m_j)} \;+\; d_j \, e^{\,m_j - \max(m_i, m_j)} $$  
$$= \left(\sum_{k=0}^{i} e^{\,x_k - m_{i}}\right) e^{\,m_{i} - \max(m_i, m_j)} + \left(\sum_{k=i+1}^{i+j} e^{\,x_k - m_{i}}\right) e^{\,m_{j} - \max(m_i, m_j)} $$  
$$= \left(\sum_{k=0}^{i} e^{\,x_k - m_{i}}\right) e^{\,m_{i} - m_{i+j}} + \left(\sum_{k=i+1}^{i+j} e^{\,x_k - m_{i}}\right) e^{\,m_{j} - m_{i+j}} $$  
$$ = \sum_{k=0}^{i+j} e^{\,x_k - m_{i+j}} $$





## Online-Self Attention
Because of the softmax, attention has to look at the whole input.

But with Online-softmax, the softmax can be computed without looking at all of it.

The same idea is applied to self-attention. [[link]](https://arxiv.org/pdf/2112.05682) 
Initialize $$ v^* \in \mathbb{R}^d $$ and $$ s^* \in \mathbb{R} $$ to 0, and $$m^*$$ to -inf.
Given a query $$q$$, keys $$k_1, \dots, k_n$$ and values $$v_1, \dots, v_n$$, we use the keys and values in order. When $$k_i$$ and $$v_i$$ are given, compute $$ s_i = \mathrm{dot}(q, k_i) $$. Then update $$m^* = \max(m^*,s_i)$$, $$ v^* \leftarrow v^* e^{m^* - m_i} + v_i e^{s_i - m_i} $$ and $$ s^* \leftarrow s^* e^{m^* - m_i} + e^{s_i - m_i} $$. Finally, compute $$ \frac{v^*}{s^*} $$.



### Proof 

$$m^* = \max(m^*,s_i)$$ and $$ s^* \leftarrow s^* e^{m^* - m_i} + e^{s_i - m_i} $$ were proved above, so I omit their proofs here.  
Let us prove $$ v^* \leftarrow v^* e^{m^* - m_i} + v_i e^{s_i - m_i} $$.  

**Base case**: \(V = 1\)  

1. $$v^* \leftarrow v^* e^{m^* - m_1} + v_1 e^{s_1 - m_1} $$  
   $$= v_1 e^{s_1 - m_1}$$


**Induction**: \(V = i\)  



1. $$ Assume \quad v^* = \sum_{j=1}^{i-1} v_je^{\,x_j - m^*} $$  
$$ m_i = \max(m^*,s_i)$$ , $$ s_i = \mathrm{dot}(q, k_i) $$  
$$ v^* \leftarrow v^* e^{m^* - m_i} + v_i e^{s_i - m_i} $$  
$$= \left(\sum_{j=1}^{i-1} v_j e^{\,x_j - m^*}\right) e^{\,m^* - m_i} + v_i e^{\,s_i - m_i} $$  
$$ = \sum_{j=1}^{i} v_j  e^{\,s_j - m_i} $$  
Then compute $$ \frac{v^*}{s^*} $$.  
Since $$m_i = \max(m^*,s_i)$$ is the $$ \max $$ of everything computed so far, this proves that the online self-attention formula is correct.


## FlashAttention

**FlashAttention** is the representative open-source implementation of **Online-Self Attention**.  
It was proposed by **Tri Dao**. The algorithm itself does not introduce an entirely new idea,  
but it matters a great deal as **the first implementation of Online-Self Attention in a form that can be applied to many LLMs**.

In other words, FlashAttention builds on existing theory  
and is **pioneering work that provided an optimized implementation usable in real large-scale models**.


### Forward

```algorithm
Algorithm 1: FlashAttention
Require: Matrices $\mathbf{Q}, \mathbf{K}, \mathbf{V} \in \mathbb{R}^{N \times d}$ in HBM, on-chip SRAM of size $M$.
Set block sizes $B_c = \left\lceil \frac{M}{4d} \right\rceil$, $B_r = \min\left(\left\lceil \frac{M}{4d} \right\rceil, d\right)$.
Initialize $\mathbf{O} = (0)_{N \times d} \in \mathbb{R}^{N \times d}$, $\ell = (0)_N \in \mathbb{R}^N$, $m = (-\infty)_N \in \mathbb{R}^N$ in HBM.
Divide $\mathbf{Q}$ into $T_r = \left\lceil \frac{N}{B_r} \right\rceil$ blocks $\mathbf{Q}_1, \ldots, \mathbf{Q}_{T_r}$ of size $B_r \times d$ each, and divide $\mathbf{K}, \mathbf{V}$ into $T_c = \left\lceil \frac{N}{B_c} \right\rceil$ blocks $\mathbf{K}_1, \ldots, \mathbf{K}_{T_c}$ and $\mathbf{V}_1, \ldots, \mathbf{V}_{T_c}$, of size $B_c \times d$ each.
Divide $\mathbf{O}$ into $T_r$ blocks $\mathbf{O}_1, \ldots, \mathbf{O}_{T_r}$ of size $B_r \times d$ each, divide $\ell$ into $T_r$ blocks $\ell_1, \ldots, \ell_{T_r}$ of size $B_r$ each, divide $m$ into $T_r$ blocks $m_1, \ldots, m_{T_r}$ of size $B_r$ each.
for $1 \le j \le T_c$ do
  Load $\mathbf{K}_j, \mathbf{V}_j$ from HBM to on-chip SRAM.
  for $1 \le i \le T_r$ do
    Load $\mathbf{Q}_i, \mathbf{O}_i, \ell_i, m_i$ from HBM to on-chip SRAM.
    On chip, compute $\mathbf{S}_{ij} = \mathbf{Q}_i \mathbf{K}_j^T \in \mathbb{R}^{B_r \times B_c}$.
    On chip, compute $\tilde{m}_{ij} = \mathrm{rowmax}(\mathbf{S}_{ij}) \in \mathbb{R}^{B_r}$, $\tilde{\mathbf{P}}_{ij} = \exp(\mathbf{S}_{ij} - \tilde{m}_{ij}) \in \mathbb{R}^{B_r \times B_c}$ (pointwise), $\tilde{\ell}_{ij} = \mathrm{rowsum}(\tilde{\mathbf{P}}_{ij}) \in \mathbb{R}^{B_r}$.
    On chip, compute $m_i^{\text{new}} = \max(m_i, \tilde{m}_{ij}) \in \mathbb{R}^{B_r}$, $\ell_i^{\text{new}} = e^{m_i - m_i^{\text{new}}} \ell_i + e^{\tilde{m}_{ij} - m_i^{\text{new}}} \tilde{\ell}_{ij} \in \mathbb{R}^{B_r}$.
    Write $\mathbf{O}_i \leftarrow \mathrm{diag}(\ell_i^{\text{new}})^{-1} \left( \mathrm{diag}(\ell_i) e^{m_i - m_i^{\text{new}}} \mathbf{O}_i + e^{\tilde{m}_{ij} - m_i^{\text{new}}} \tilde{\mathbf{P}}_{ij} \mathbf{V}_j \right)$ to HBM.
    Write $\ell_i \leftarrow \ell_i^{\text{new}}$, $m_i \leftarrow m_i^{\text{new}}$ to HBM.
  end for
end for
Return $\mathbf{O}$.
```
  

This is the forward pass of FlashAttention. I will explain the algorithm line by line.

1.  $$B_r$$ is the block size of $$Query$$, and $$B_c$$ is the block size of $$Key,Value$$.

2. In the online self-attention above, $$ v^* \in \mathbb{R}^d $$ and $$ s^* \in \mathbb{R} $$ were initialized to 0. FlashAttention changes the notation and writes them as $$ O , \ell $$ respectively. Since they are extended along the batch dimension, they are initialized as $$ O = \mathbf{0}_{N\times d} \in \mathbb{R}^{N \times d} $$, $$ \ell = \mathbf{0}_N \in \mathbb{R}^N $$ and $$m = (-\infty)_N \in \mathbb{R}^N $$.

3. Split $$Query ,key , value$$ into blocks.

4. $$O$$ is a weighted sum for $$Query$$, so it is split with $$B_r$$, the same block size as $$Query$$. $$ \ell , m $$ are intermediate results used to compute the softmax, so they use $$B_c$$, the same block size as $$Key,Value$$.

5. Loop over all $$Key,Value$$ blocks.

6. First load a block of $Key,Value$ into the cache. 

7. Loop over all $$Query $$ blocks.

8. Load a block of $$ Query,O, \ell , m $$ into the cache.

9. Load $$Query,Key $$ directly from the cache into registers and compute $$ \mathbf{S}_{ij} = \mathbf{Q}_i \mathbf{K}_j^{T} \in \mathbb{R}^{B_r \times B_c} $$.

10. Compute $$ \tilde{m}_{ij} = \mathrm{rowmax}(\mathbf{S}_{ij}) \in \mathbb{R}^{B_r}, \quad \tilde{\mathbf{P}}_{ij} = \exp(\mathbf{S}_{ij} - \tilde{m}_{ij}) \in \mathbb{R}^{B_r \times B_c} , \tilde{\ell}_{ij} = \mathrm{rowsum}(\tilde{\mathbf{P}}_{ij}) \in \mathbb{R}^{B_r} $$. $$ \tilde{m}_{ij} $$ plays the same role as $$ m_i $$ in Online softmax and $$ m^* $$ in Online self-attention. Here $$ \mathbf{S}_{ij} = \mathbf{Q}_i \mathbf{K}_j^{T} \in \mathbb{R}^{B_r \times B_c} $$, so $$ \tilde{m}_{ij} \in \mathbb{R}^{B_r} $$. $$ \tilde{\ell}_{ij} $$ is the sum of the exponentials in each block. Since $$ \tilde{\mathbf{P}}_{ij} \in \mathbb{R}^{B_r \times B_c} $$ and the max is computed by reducing the $$ B_c $$ dimension, $$ \tilde{\ell}_{ij} \in \mathbb{R}^{B_r} $$. $$ \tilde{\ell}_{ij} $$ plays the same role as $$d_S$$ in Online softmax.

11. As in Online self-attention, the max and the denominator have to be updated. $$ m_i^{new} $$ is the new max. $$ m_i^{\mathrm{new}} = \max(m_i, \tilde{m}_{ij}) \in \mathbb{R}^{B_r} $$ plays the same role as $$m^* = \max(m^*,s_i)$$ in Online softmax. $$ \ell_i^{\mathrm{new}} $$ is the new denominator. $$ \ell_i^{\mathrm{new}} = e^{m_i - m_i^{\mathrm{new}}} \, \ell_i + e^{\tilde{m}_{ij} - m_i^{\mathrm{new}}} \, \tilde{\ell}_{ij} \in \mathbb{R}^{B_r} $$ plays the same role as $$d_S \leftarrow d_{S-1} \, e^{\,m_{S-1} - m_S} + e^{\,x_S - m_S} $$ in Online softmax. 

12. $$ \mathrm{diag}(\ell_i^{\mathrm{new}})^{-1} $$ multiplies the existing $$ O $$ by the new denominator. $$ \mathrm{diag}(\ell_i) $$ removes the denominator that was multiplied in before. As for $$ e^{m_i - m_i^{\mathrm{new}}} \, \mathbf{O}_i  $$: safe softmax was applied to the existing $$ O $$ with the previous max, so this step adds the old max $$ m_i $$ back to cancel it and subtracts the new max $$ m_i^{\mathrm{new}} $$. Safe softmax was applied to $$ \tilde{\mathbf{P}}_{ij} $$ by subtracting $$ \tilde{m}_{ij} $$, the max of the block, so we multiply by $$ e^{\tilde{m}_{ij} - m_i^{\mathrm{new}}} $$ to subtract the new max instead. This updates $$ O $$. 

13. Update $$ \ell_i $$ and $$m_i$$ to the new denominator and max. 

### Backward


## Conclusion

Self-Attention is the core component of the Transformer and has greatly improved the performance of many deep learning models, including LLMs. But as models grow, so do the **computation and memory costs** of Self-Attention, and various **Efficient Attention techniques** have appeared to address them.

Interest is growing especially in **Memory Efficient Attention**, which reduces memory use and computation time without losing accuracy,  
and **FlashAttention** is its representative implementation. FlashAttention turned the idea of Online-Self Attention into a real implementation that can be applied to many LLMs, and it is also very effective in terms of GPU memory optimization and parallel processing.

In this post we looked at the theory and proofs of **Safe-Softmax**, which guarantees the numerical stability of Softmax; **Online-Softmax**, which improves its memory efficiency; and **Online-Self Attention**, which extends it to Self-Attention. We also went through the forward pass of the FlashAttention algorithm in detail to see how this theory is reflected in an actual implementation.

Kernel optimization techniques such as FlashAttention will be essential for handling ever larger models,  
and an understanding of GPU programming and parallel computation will matter more and more for implementing high-performance AI models.

## References
