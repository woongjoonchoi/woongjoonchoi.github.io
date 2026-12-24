---
title: 'Encoder-Decoder (RNN, CNN, attention, self-attention)'
description: 'Encoder decoder Types'
---

The AI trend of 2024 is that a great many Generative AI models are being applied in various fields. Multimodal models, which go beyond a single type of input such as image, text, or speech and accept several types of input, are becoming more and more mainstream. 
But there is far too little time to learn every application. If we can think about them in an abstract way, then later we only need to consider the data types of the cases we actually need, and we can easily apply them to our own research area or work. If we abstract generative AI to the highest-level concept, I think it can be seen as an Encoder-Decoder. Let us look at the various types of Encoder-Decoder.

## Encoder-Decoder?

An Encoder-Decoder model can be seen as a model that extracts some information from the input and then passes it on as the input of the decoder. 
Conventional ML can be seen as the process of solving the problem $$ P(Y | X) $$ . In an Encoder-Decoder, the problem is transformed as follows.

$$
P(Y | X) \rightarrow P(Y | H)
$$

 A standard ML model derives the output from the input X. An Encoder-Decoder instead maps the input X to a vector H in some continuous vector space, and then finds the probability distribution given this vector H. So two functions are needed here.

 *  $$  f : X \rightarrow H $$
 *  $$  g : H \rightarrow Y $$ 


## CNN Encoder - CNN Decoder
For a CNN encoder and a CNN decoder, one of the most classic examples is Image Segmentation. 

![U-Net: the map shrinks from 572 to 28 pixels and grows again, and the map of each level is copied across.](figure:transformer/unet "Map sizes and channels in U-Net. Redrawn after the [U-Net paper](https://arxiv.org/abs/1505.04597).")  


In the Image Segmentation example, the input image is compressed into a fixed size vector. Then the original image is restored from the compressed vector. 

To restore the original image, something called Transpose Convolution is used. This is a convolution operation that increases the scale of its input. 

The important point is that the compressed vector holds a high level of semantic information but a low level of spatial information. 
So we use a Residual Connection to concatenate the image of the same scale. This image holds a higher level of spatial information and a lower level of semantic information than the vector that went through the transpose.  

For images, where each pixel is located matters, so we concatenate the spatial information through the residual connection. After concatenating along the channel direction, all of these channels are used to compute new features.

At the end, a 1 by 1 convolution computes the probability distribution for each pixel. 


## RNN Encoder - RNN decoder

![An RNN encoder compresses three tokens into one vector H, and an RNN decoder generates the outputs from H one by one.](figure:transformer/rnn-seq2seq "RNN encoder-decoder. The states are really computed, with made-up weights.")  

In the RNN case, a fixed size vector is computed from the input $$ ( x_1, x_2, \ldots, x_n ) $$ , which expresses the input X as a sequence. Since the order of the input is taken into account, this takes the form of a causal structure. The fixed size vector H is computed from the input and given to the Decoder as input. 
The Decoder is an Auto-regressive Model, since it has to keep generating the output. In addition to this, it is given the hidden state vector H. 
So in the end we get a model like  $$ P(Y \mid H) = \prod_{t=1}^{n} P(y_t \mid y_{1:t-1}, H) $$ . 
## CNN Encoder - RNN decoder


![A CNN turns an image into a vector of 2048 numbers, and an LSTM generates the caption from it word by word.](figure:transformer/captioning "Image captioning with a CNN encoder and an LSTM decoder.")  


A representative example of this is the image captioning model. With the RNN Encoder, a fixed size vector that compresses the sequence was given as the input of the decoder; here, a fixed size vector compressed by a CNN is given as the input of the Decoder. A CNN can also compress a sequence, but to set this apart from the example above, let us think in terms of images.

When an image comes in as input, some vector comes out of the CNN, and we used to pass it through a fully connected layer to do classification or object detection. So this vector can be seen as holding some high level information about the image. If we give this vector to the decoder as the input vector H, it generates text that corresponds to the image. 

## Limitations of fixed size encoding

Fixed size encoding always encodes an arbitrary input into the same size, so it has the drawback that information loss can occur. 

![BLEU score by sentence length: close to 20 at about 15 words, about 5 at 50 words and about 2 at 70 words.](figure:transformer/bleu-fixed-vector "BLEU by sentence length for a model with a fixed-size vector. Approximate values read off the original plot; the two gaps are hidden behind its legend.")   

The graph above shows that when Machine Translation was tried with an RNN Encoder - RNN decoder, the translation accuracy dropped as the sequence got longer. As the input sentence is long and the output sentence gets longer and longer, the information in the input sentence is lost. As a result, the model gradually generates sentences that make sense but have nothing to do with the input. 

## token size encoding

One solution to this is to give the decoder a vector whose size is proportional to the input instead of a fixed size. If a vector proportional to the input size is given to the decoder, there will be relatively less information loss. We give the decoder as many vectors as the length of the input sequence, that is, the number of tokens.

## RNN(attention) Encoder - RNN(attention)  decoder


![Attention in an encoder-decoder: for every output, all encoder vectors are weighted and summed.](figure:attention/attention "Attention in an RNN encoder-decoder. The weights are made up. Redrawn after [Bahdanau et al.](https://arxiv.org/abs/1409.0473).")    

Here a mechanism called attention is used. The attention mechanism computes weighted factors for the input sequence. The weighted factors are computed every time, so each time step of the decoder uses different ones. 
Also, if attention is used to compute a new vector from the token size vector input, the number of attention layers is independent of the number of tokens. In theory, a single layer can reflect as much information as there are tokens. 

The representation of each token is given to the decoder as input, and here the token becomes a representation that holds the meaning of the whole sequence. 

Written as equations, this attention model is as follows. h is the hidden state of each token, and s is the hidden state of the decoder.

$$
e_{ij} = a(s_{i-1}, h_j)
$$

$$
\alpha_{ij} = \frac{\exp(e_{ij})}{\sum_{k=1}^{T_x} \exp(e_{ik})}
$$


$$
c_{i} = \sum_{j=1}^{T_x} \alpha_{ij} h_j
$$

$$
s_i = f(s_{i-1}, y_{i-1}, c_i).
$$


## Transformer Encoder - Transformer decoder


![Scaled dot-product attention: Q times K is scaled, masked, passed through softmax and multiplied by V.](figure:transformer/scaled-dot-product "Scaled dot-product attention, computed on a small example with made-up Q, K and V. Redrawn after [Attention Is All You Need](https://arxiv.org/abs/1706.03762).")  

A drawback of the existing RNN is that it is hard to parallelize, because computing the output of the next step uses the output of the previous input. Self-attention is the architecture that keeps the attention mechanism while gaining the benefit of parallelization. A block built with this self-attention is called a transformer. 

Self-attention is also an attention mechanism, but it looks quite different from rnn attention. First, Q, K, and V appear. Rather than thinking of them as query, key, and value, it is easier to understand them by comparing what they have in common with the earlier rnn attention and how they differ. 


$$
q^t \cdot (k^i)^T
$$


$$
\alpha_{ij} = \frac{\exp(q^i \cdot (k^j)^T)}{\sum_{t^{'}} \exp(q^i \cdot (k^{t^{'}})^T)}
$$

$$
c_i = \sum_{j=1}^{T_x} \alpha_{ij} v_j
$$


q is the hidden state of the decoder, and k and v are the hidden states of the input sequence. However, k is used to compute the weighted factors, while v is the token representation that holds the meaning of the whole input sequence. 
These summations can be expressed as matrix multiplication. That gives us the following well-known equation.   

$$
\text{Attention}(Q, K, V) = \text{softmax} \left( \frac{QK^T}{\sqrt{d_k}} \right) V
$$

As its equation shows, self-attention is a summation over the sequence, so the order of the sequence is not taken into account. In other words, it is the same as a Continuous bag of words. So implementations apply various methods that take position into account, and one of them is positional encoding.   

Interpreting this equation from the Decoder's point of view, the Decoder Model computes $$  P(Y \mid H) = \prod_{t=1}^{n} P(y_t \mid y_{1:t-1}, H) $$ . That is, the size of the Q matrix changes every time. The sizes of the K and V matrices, on the other hand, are always fixed to the number of tokens from the decoder's point of view.  

There is one thing that looks odd if we stop here. Our Decoder Model has to solve $$  P(Y \mid H) = \prod_{t=1}^{n} P(y_t \mid y_{1:t-1}, H) $$ , yet when the hidden state q of the decoder is computed, it is computed independently of the previous q. 

![The Transformer with encoder and decoder. The encoder output enters the decoder attention as K and V.](figure:transformer/architecture "The Transformer architecture. Redrawn after [Attention Is All You Need](https://arxiv.org/abs/1706.03762).")  

Looking at the Transformer architecture, the Decoder first performs multi-head-attention over all the hidden states of the decoder, starting from its input. So it computes the hidden state of the output for $$( y1,y2 .. y^{t-1} )$$ , then computes k and v from the source token representation, and then computes the output of the decoder. In other words, we can see that it is solving the problem $$  P(Y \mid H) = \prod_{t=1}^{n} P(y_t \mid y_{1:t-1}, H) $$ . 

In the Decoder too, the existing RNN compressed everything into a fixed size vector, but the transformer keeps as many token representations as the output has tokens, that is, without limit, so no information loss occurs for the output. 


## Vision Transformer Encoder - Transformer Decoder

![Nine image patches and five words enter the encoder as one sequence, and the decoder generates the rest of the caption.](figure:transformer/image-and-text "A Transformer that takes an image and text together.")  

For this part, I will look only at the Encoder and move on. How can we put an Image Input into a Transformer? We just have to convert it into something the transformer can recognize as input. A transformer converts tokens into word embeddings and takes the sequence of word embeddings as input, but what it really takes as input is a sequence of $$ d_{model} $$ vectors. So we map the image to $$ d_{model} $$ vectors with some function and then use them as the input of the transformer. 

The example above is a simple visual language model, which is a relatively early model. 
This model converts an image of $$ \mathbf{x} \in \mathbb{R}^{H \times W \times C} $$ into $$ \mathbf{x}_p \in \mathbb{R}^{T_i \times D} $$ . Here, $$ T_i = \frac{HW}{P^2} $$ . 
## Reference


https://www.coursera.org/learn/nlp-sequence-models/home/week/3

https://www.boostcourse.org/ai331/joinLectures/195045

https://arxiv.org/abs/1505.04597   

https://arxiv.org/abs/1706.03762 

https://arxiv.org/abs/1409.0473
