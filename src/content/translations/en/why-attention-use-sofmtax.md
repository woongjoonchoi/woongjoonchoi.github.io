---
title: 'What Is Attention? Why Softmax in a Hidden Layer Output?'
description: 'Attention and Explicit Memory'
---

After the paper Attention is all you need came out in 2017 and Bert followed in 2019, it is no exaggeration to say that the Natural Language domain rose rapidly within Deep Learning. With the arrival of the Transformer architecture, fine-tuning became possible in NLP just as in vision, and it became possible to work on a variety of downstream tasks. The Transformer architecture consists of several multihead attentions, and multihead attention consists of modules called attention. The attention module has one very big difference from other deep learning modules: although it is a hidden layer, it uses the softmax function as its activation function. The softmax function transforms its inputs into a probability space. Since statistical models have to compute probabilities, it was used in the output layer to obtain them. I asked about this in several communities, but nobody knew it well. Just as I was giving up, I happened to find that the book [Deep Learning](https://www.deeplearningbook.org/) (by Ian GoodFellow) devotes about 5 to 6 pages to it. (If you don't know something, look it up in a book!) Then, by looking it up in [Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow: Concepts, Tools, and Techniques to Build Intelligent Systems: ](https://www.amazon.com/Hands-Machine-Learning-Scikit-Learn-TensorFlow/dp/1492032646)(by [Aurelien Geron](https://tensorflow.blog/tag/aurelien-geron/)), I came to understand the concept of attention in more detail. That is what I would like to cover today. (I left out formulas as much as possible.) (This post focuses on the attention module rather than on the Transformer architecture, so I deliberately left out an explanation of the transformer architecture.)


2022-02-21 alignment modified


## What is Attention ?

![Top: without attention, information about milk passes through six steps to reach lait. Bottom: with attention it arrives directly.](figure:transformer/attention-path "The way from milk to lait without and with attention. The scores e are made up; α is their softmax.")


To understand the attention mechanism, we need to know how the Encoder-Decoder Model (Seq2Seq Model) computed its output before attention appeared. Before attention, RNN-type models computed the output directly after a linear transformation. The left side shows how the sequence output was computed before attention. The example above is the process of translating the English sentence `milk drink I` into the French `je bois du lait`. You can see that it takes a very long time to get from `milk` to `lait`. The attention algorithm addresses the question of how the context of the word `milk` can reach `lait` over a short path. It was introduced in [1409.0473.pdf (arxiv.org)](https://arxiv.org/pdf/1409.0473.pdf) by [Dzmitry Bahdanau](https://arxiv.org/search/cs?searchtype=author&query=Bahdanau%2C+D), [Kyunghyun Cho](https://arxiv.org/search/cs?searchtype=author&query=Cho%2C+K), [Yoshua Bengio](https://arxiv.org/search/cs?searchtype=author&query=Bengio%2C+Y). As the figure on the right shows, the idea of their algorithm is to design the model architecture so that the decoder pays attention to specific input words. You can see that the output is computed through an operation between the hidden state $$h(i)$$ and the weight $$\alpha_{(t,i)}$$. The weight $$\alpha_{(t,i)}$$ is the weight of the `i-th` encoder at the `t-th` decoder. For example, $$\alpha_{(3,2)}$$ will get relatively more attention than $$\alpha_{(3,0)}  , \alpha_{(3,0)} $$. And at every `t-th` step the decoder concatenates (additive) the encoder output with the hidden state. Since Bahdanau Attention goes through a TimeDistributed Layer, if the input sequence has length n, the computation has a complexity of $$ O(n**2) $$. Quadratic order is critical if the output sequence is very long, but outputs are in the thousands, which is still feasible to compute, so it does not have a big impact.

Now let us look at how $$\alpha_{(t,i)}$$ is computed. For example, when computing $$\alpha_{(t,i)}$$, the hidden state $$h(t-1)$$ and $$\alpha_{(t,i)}$$ are concatenated. The result then passes through TimeDistributed(Dense Layer) (Time Distributed seems to mean a parallel operation with matrices), which computes $$e_{(t,i)}$$. $$e_{(t,i)}$$ is a value that shows how well it aligns with the previous hidden state. (It is easiest to think of the alignment score as a score that, given two sequences, shows to what degree the two are continuous. [Alignment and Alignment Score (titech.ac.jp)](https://www.gsic.titech.ac.jp/supercon/supercon2004-e/alignmentE.html)) Next, a weighted sum is computed in order to weight which $$y_{(i)}$$ should get more attention. Softmax is used to compute this weighted sum. It is called Bahdanau Attention after the main author, Bahdanau, or also concatenate (additive) attention.

Besides this, there is also Luong Attention, presented in the paper [[1508.04025\] Effective Approaches to Attention-based Neural Machine Translation (arxiv.org)](https://arxiv.org/abs/1508.04025). Since the goal of Luong Attention was to obtain similarity, it computed the similarity with a dot product instead of a TimeDistributed Layer (Dense). This is called Luong Attention, or multiplicative attention. They compute a similarity score and, as in Bahdanau Attention, pass it through a softmax layer to compute $$\alpha_{(t,i)}$$. What is distinctive is that for the decoder's hidden state they used $$h(t)$$ rather than $$h(t-1)$$. Besides the dot product method, they proposed a general method that passes through a TimeDistributed layer. They also compared the performance of these methods with the concatenate method, and showed that the dot product and general methods perform better than the concatenate method. For this reason, the concatenate method is not used much today. In fact, the Transformer also uses the dot product method. The three methods can be summarized in formulas as follows.

$$
\begin{aligned}
\tilde {h(t)} &= \sum_{i=1} {y_i \alpha_{(i,t)}} \\
\alpha_{(i,t)} &= {\frac{exp{( e_{(i,t)})} }{\sum_{i=1}{exp{ (e_{(i,t)}) } }}} \\
e_{(i,t)} &= \begin{cases}  h_{(t)} y_{(i)} & \qquad dot  \\ h_{(t)}W y_{(i)} & \qquad general \\ v^TW_a[h_{(t-1)};y_{(i)}] & \qquad concatanate \end{cases}
\end{aligned}
$$


### Self-Attention


![The Transformer with encoder and decoder. The encoder output enters the decoder attention as K and V.](figure:transformer/architecture "The Transformer architecture. Redrawn after [Attention Is All You Need](https://arxiv.org/abs/1706.03762).")


MultiheadAttention is a module that makes up the transformers module introduced in the Attention is all you need paper. Before defining attention, let me give an example of how attention computes a score. Suppose we have a dictionary such as {"subject" : "Woongjoon Choi" , "verb" : "ate a meal." , "where" : "at home"}. If the sentence `Woongjoon Choi ate a meal.` appears, the information `where` should come next. To find it, we look up the keyword `where` in the dictionary and get the value `at home` from it. Then we complete the sentence `Woongjoon Choi ate a meal at home`. The self-attention module that makes up multihead attention uses the keys and values of this dictionary, together with a query that takes the context into account.

However, it is hard to use this directly in an implementation. Inside attention everything is a vector representation, so we cannot pick and use the key `where` from among the keys `subject`, `verb` and `where`. How, then, should we use this vector representation? Here we decide which `key` gets more weight (attention) by computing the similarity between the `query`, which is the contextual information, and the `key` values. We use the dot product to compute the similarity. Then we use the softmax function to turn it into weights whose sum is 1. With these we obtain the value. Here, the weight of the vector that represents the key `where` will be close to 1, and the weights of the vectors that represent the others, `subject` and `verb`, will be close to 0. Computing the weighted sum gives something that approximates the vector representing `at home`, the value of `where`. Expressed as a formula, it looks like this.


$$
Attention(Q,K,V) =  softmax({ {QK^T} \over { \sqrt{d_{keys}} } } )    \cdot V
$$

Let me comment on the attention formula in more detail.


- Q is a matrix with shape $$[n_{queries}, d_{keys}]$$.
- K is a matrix with shape $$[n_{keys} ,d_{keys}] $$.
- V is a matrix with shape $$[n_{keys} , d_{values}] $$.
- The shape of the matrix $$QK^T$$ is $$[n_{queries} :n_{keys} ] $$. The output of the softmax function has the same shape. It is in the form of a weighted sum in which every row sums to 1. The shape of $$QK^T$$ becomes $$[n_{queries} :d_{values} ] $$. You can think of each row as the result for one query.
- The scaling factor $$\sqrt{d_{keys}}$$ is said to keep the softmax from getting large, so that small gradient values can be computed for the update. (I am not sure why the size of the gradient has to be lowered.)
- In practice, implementations of MaskedMultiheadAttention use the technique of adding a very large negative value in each self attention of the decoder, and this is quite useful.


If you look at transformers, there are an encoder part and a decoder part. In the encoder, query, key and value are all computed from the same input sentence. The decoder likewise computes query, key and value from the target sentence. However, since the decoder has to compute $$ P(y_{t} \vert y_{<t}) $$, a very large negative value is used when computing the softmax, as mentioned above, to push the weights of the later values close to 0. The decoder also has a MultiheadAttention Layer. There, K and V use the vector representation (dictionary) built by the encoder, and Q uses the vector computed by the maskedmultiheadattention.

### Multihead-attention

![V, K and Q are split over four heads, each head runs its own attention, and the results are concatenated and passed to a linear layer.](figure:transformer/multi-head "Multi-head attention with 4 heads. The weights are made up. Redrawn after [Attention Is All You Need](https://arxiv.org/abs/1706.03762).")

So why do we use several attentions rather than just one? Let me explain with an example. Take the sentence `Woongjoon Choi could not concentrate at home, so he went to a cafe to study.` From it, a dictionary like {"subject" : "Woongjoon Choi" , "verb" : "went to study." , "where" : "to a cafe"} will be built. For the key `where` we can get the value `to a cafe`. But for the key `why did he go to the cafe`, the existing dictionary cannot give an answer. A sentence contains this and many other pieces of contextual information. With only one attention, we can capture information from only one aspect. So the idea is to use several attentions to project into several vector spaces and represent the various kinds of information in the sequence.

## Why Attention Weighted Sum? -> Detailed

I have not yet explained why attention computes a weighted sum. It was not a case of the researchers simply trying it and finding that it worked well. To understand it, we need to know how the human brain remembers things.

Humans have memory that is vague, lies in the realm of the unconscious, and has a very complex structure. Examples are `how a person walks` and `the process of putting on a jacket`. These memories are unconscious actions we perform naturally in daily life. Looked at closely, though, they are very complex, and so they are vague memories. Because a person cannot consciously recall them, they are called implicit memory. On the other hand, there are memories that are very distinct and explicit. For example, `cola` and `apple` have clear images. `I have to take my medicine at 8 in the morning` is also something a person does while consciously remembering it. Because a person can consciously recall them, they are called explicit memory. (This is not an exact explanation of implicit memory and explicit memory; I mention only the rough difference to get the concept across.)

Neural Networks are specialized in storing implicit memory. They were, however, very poor at storing explicit memory. In Stochastic Gradient Descent, an input is computed through feedforward, and its content is not stored right away but is used for an update only after passing through several layers. As these inputs pass through hidden layers they become the inputs of other hidden layers, so they differ from the original input, and later, when gradient descent is computed and the update is made, the input information of that moment will probably not be what is updated. (This is my own interpretation of a passage in the Deep Learning Book, and I am not sure it is right. The passage I interpreted is in 10.12, page 418 of the original.) [Neural Turing Machine](https://arxiv.org/pdf/1410.5401.pdf) argues that this problem comes from the lack of a working memory like that of humans.

### Working Memory?

![Formulas are written on a blackboard, wiped off when there is no room, and replaced by new ones.](figure:transformer/working-memory "Working memory as a blackboard.")

Working Memory is the place where memories are stored temporarily when a person learns something. I brought a picture of a blackboard because the Working Board has properties similar to a BlackBoard. When a teacher gives a lesson, the teacher writes something on the blackboard and explains it to the students. As time passes, the teacher writes something else, and wipes the earlier content off with an eraser. When people study, too, they remember what they studied at that moment, but the more time passes, the more they forget.

A person can use the working memory of the moment to decide what to do next. At every moment we decide what information to fetch from working memory and what new information to record in it. Humans do not simply react automatically when input arrives; they have the ability to reason and then act. The Memory Cell came out of the question of whether neural nets could be given this ability.


### Memory Cell 


![A controller writes a new appointment into a memory cell, then reads all cells by weight to give an answer.](figure:transformer/memory-cells "A controller that writes to and reads from memory cells. The weights are the softmax of made-up scores.")


In the figure there is a Neural Net, and the Neural Net performs some task. While doing so, when external input arrives, the controller (neural net) writes to memory, and when it has to produce output, it reads the memory and produces the output. There is a part of a video where Ian Goodfellow explains this, and since I think it is a good example, I will explain it as well. For example, I have decided to go to the weekly reading group at 8:30 tomorrow morning. Right now, in Ian's memory cell, the gating function (activation function) for "reading group at 8:30 tomorrow morning" is activated at 1. Suddenly, at 9 this evening, my boss contacts me. "Ian, you have to attend an investment briefing tomorrow, at 9 a.m." "Oh my god." Then, in Ian's memory cell, the gating function (activation function) of the part for "reading group at 8:30 tomorrow morning" moves toward 0, and the gating function (activation function) of the part for "meeting at 9 tomorrow morning" moves toward 1. In other words, writing happens as input comes into the memory cell, and depending on the input the activation moves toward 1 or toward 0. When external output is needed, the memory is read. This task network `learns` how to `control` the memory. I think softmax was used because it has to activate some memories while, depending on other memories, different memories may be deactivated.

The first attempt at this was an architecture called Memory Network. But a Memory Network had to be trained with supervised learning on how to use this memory. To improve on this, the neural turing machine architecture came out. The neural turing machine could be trained end-to-end without a supervised signal for the memory cell. It used a content-based soft-attention mechanism. Because this soft-attention mechanism allows gradient descent optimization, it has been a standard architecture since around 2015.

You can think of this Memory Cell as the cell state of the GRU and LSTM architectures extended to vectors. GRU and LSTM are vectors too, so it may sound strange to say that it was extended to vectors. The cell state is a set of scalars, whereas the Memory Cell is a set of vectors. The difference between GRU/LSTM and the Memory Cell is whether or not it decides what to read from and write to memory. This is just like a computer receiving a memory address and accessing memory. So why on earth did they come to use vectors, which have a larger capacity than the cell state?

### Why Memory Cell use vector?

#### soft-alignment

![Two ways to compute the alignment vector: left, one network over all source states; right, one small network repeated for each state.](figure:transformer/alignment-nets "Two ways to compute the alignment vector.")

The Memory Cell is referenced by address location, and with the existing approach it was hard to approximate accurately the integer address to read from and write to. The Memory Cell therefore tried to solve this by reading and writing at the same time: it reads all memory addresses simultaneously and accesses the most likely address. That is, to read, it read values from memory as a weighted average, and it wrote different values to each memory. The coefficients for operating on the memory made it focus on a small number of memories. This is where the softmax function came to be used. Through these non-zero derivatives, optimization is done with gradient descent. The gradient of the coefficients determines which weights to increase or decrease, but the rows whose coefficients are large have larger gradients, so they are affected by it.

In more detail, this can be described as the difference between hard-alignment and soft-alignment. The left side is a module that computes the attention score with hard-alignment, and the right side is one that uses soft-alignment. What the two have in common is that both compute the alignment vector with softmax. With hard-alignment, however, you have to label, by hard-coding, which word's encoding state should be used. With soft-alignment, a weighted sum is computed, so there is no need to do the labeling (alignment) by hard-coding.

The point to note here is that not hard-coding the desired output for the alignment vector means that it is no longer treated as a latent variable. Put simply, instead of being treated apart from the encoder-decoder model as a probability distribution with its own parameters, it can now be trained by gradient descent together with the whole model.

#### computation cost reduced


You may wonder what the above has to do with the Memory Cell using vectors. The first reason for making the Memory Cell a set of vectors is that the computation cost had already been increased by reading everything at once (weighted average). Since the computation cost had already grown to about $$O(N^2) $$, reading vectors is said to offset this cost. (~~This part was a bit ambiguous. I spent some time thinking about it: in the neural turing machine, NTM, the method was not to approximate a specific position in shape (N,M) but to read everything at once and compute the weighted average. The problem mentioned earlier was pinpointing the exact integer address. Pinpointing it exactly is a sequential operation, and if you read vector values you do matrix multiplication as a parallel operation, so I think it means that the computational cost is offset somewhat.~~)

Section A.1.2 of the original paper[1] explains this.  
$$\begin{aligned} a(s_{i-1} , h) = e_{ij} = v_a^T \tanh (W_as_{i-1} + U_ah_{j}) \end{aligned}$$

Normally the decoder's hidden state s and the encoder's hidden state h are said to be concatenated for the computation, but the paper says that the encoder's hidden state is precomputed using a matrix called U. The reason is that it is dependent on timestep i. I think it means that the compute cost is reduced because the values are computed in advance for every timestep and then used. (Since the author of the book is yoshua bengio, I looked for the basis in the paper.) The statement about offsetting the computation cost was probably made in contrast to the existing hard-alignment method. I think the explanation is that the existing hard-alignment has to concatenate and feed the input into a fully-connected layer at every time-step to compute the output, so it is dependent on the timestep and takes relatively longer.

#### content-based 

The second reason is to do content-based reading. The existing LSTM and GRU `cell state` generates, from the information in all documents, a document that matches some particular pattern. Through the sigmoid it simply raises the weight if the value is large and lowers it if the value is small. A memory network, however, chooses which pattern the information it looks for should match (coefficient, weighted average), so it looks up only a few documents to find the information (key,value dictionary). For example, to find documents containing the word `COVID`, it would search only the documents grouped under the keyword `COVID`. Location based reading, by contrast, does not refer to the content. You can see it as similar to `bring me the 347th document in the filing cabinet`.

Compared with MultiheadAttention in Transformers, this is similar to multiheadattention computing 
$$softmax(QK^T)$$ 
in the Decoder. In the Transformer, too, a vector represents what information the Decoder holds at time step t. What corresponds to the Memory cell in the Transformer can be seen as V, and the matrix used to compute its weighted average can be seen as 
$$softmax(QK^T)$$. 
You can see that the Transformer, too, computes a weighted average over V rather than finding the address of the most relevant content.

## Attention in optimization view

We have looked at what attention is, why attention came to use softmax as a hidden layer output, why it computes a weighted sum, and why QK and V are matrix-multiplied in the form $$Attention(Q,K,V) =  softmax({  {QK^T} \over {\sqrt{d_{keys}}}  })    \cdot V$$. 
Now let us look at what advantages it has over the existing LSTM and GRU from the viewpoint of gradient optimization. Unlike LSTM and GRU, explicit memory propagates relatively well and backpropagates well. In LSTM- and GRU-based seq2seq, the cell state passes through many layers as it goes through the hidden layers, so there is a high probability that the gradient explodes or vanishes. With explicit memory, the attention mechanism makes it possible to compute the gradient for each output, so, unlike GRU and LSTM seq2seq, which compute the context directly rather than as a weighted average, it can be trained with gradient descent. (respectively long duration)


# Reference

[NEURAL MACHINE TRANSLATION BY JOINTLY LEARNING TO ALIGN AND TRANSLATE Dzmitry Bahdanau Jacobs University Bremen, Germany KyungHyun Cho Yoshua Bengio∗](https://arxiv.org/pdf/1409.0473.pdf)

[Deep Learning (deeplearningbook.org)](https://www.deeplearningbook.org/)

[Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow: Concepts, Tools, and Techniques to Build Intelligent Systems: Géron, Aurélien: 9781492032649: Amazon.com: Books](https://www.amazon.com/Hands-Machine-Learning-Scikit-Learn-TensorFlow/dp/1492032646)

[Learning Deep Learning: Theory and Practice of Neural Networks, Computer Vision, Natural Language Processing, and Transformers Using TensorFlow: Ekman, Magnus: 9780137470358: Amazon.com: Books](https://www.amazon.com/Learning-Deep-Processing-Transformers-TensorFlow/dp/0137470355)
