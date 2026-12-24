---
title: 'Convolution Neural Network : Variation'
description: 'Convolution Variation'
---

In the previous posts, I covered the basic Convolution Operation and the Residual Block, which influenced other architectures. Basic Convolution was effective at finding complex features in images, but it has a few problems. Several variations of Convolution have come out to solve them, so let us look at those.

## 1 X 1 Conv
1 X 1 convolution is widely known for reducing the amount of computation in the Inception Network by reducing the number of channels. That is indeed its main purpose, but it has several others as well. These Ideas can be applied not only to Convolution but also to other deep learning architectures, so they are worth knowing.
### Network in Network
![A linear convolution applies one filter to a patch, while mlpconv sends the same patch through a small multilayer perceptron.](figure:conv/mlpconv "Linear convolution and mlpconv. Redrawn after [Network In Network](https://arxiv.org/abs/1312.4400).")  

1 X 1 convolution is a development of the Idea in a 2013 paper called Network in Network. The authors of this paper note that a feature map in a cnn represents meaningful features, and that the network learns several variations that express the same feature differently. To explain this concretely, a feature map in a convolution is obtained by applying a kernel to each of the feature maps in the several channels of the previous layer and adding up the results. Each kernel can be seen as one way of expressing the feature. The paper calls this a latent concept.  That is, various concepts are learned in order to express the same feature. Put another way, a convolution network is trained on the premise that the kernels all represent different concepts. In other words, they are linearly separable. Since we cannot directly check what the parameters of a neural net mean, they can be called latent concepts. The authors argue that it is inefficient to use more channels than the previous layer in order to take all of these latent concepts into account when the next layer performs its convolution.  

The NIN paper argues that adding a multilayer perceptron over the local patch between convolution layers gives a model that is more discriminative for local latent concepts. The Multilayer Perceptron, along with the radial basis neural network, is a well-known universal function approximator. Since the distribution of the latent concepts cannot be known, they argue that universal function approximation, a methodology that learns arbitrary variables, should be used. 
They also mention 2 reasons for using a Multilayer perceptron. 
- A Multilayer perceptron is an architecture that is compatible with a convolution neural network during backpropagation.
- A Multilayer perceptron is a deep neural network, and it turns the local patch, which is the input variable, into meaningful features by passing it through deep layers. 


$$
f_{i,j,k} = \mathrm{relu}(w_k^T x_{i,j})
$$

  

The conventional convolution operation on a local patch can be expressed with the formula above. It finds features by applying a kernel to each channel of the feature map.


$$
\begin{aligned}
f^1_{i,j,k_1} &= \mathrm{relu}({w^1_{k_1}}^T x_{i,j} + b_{k_1}) \\
&\ \ \vdots \\
f^n_{i,j,k_n} &= \mathrm{relu}({w^n_{k_n}}^T f^{n-1}_{i,j} + b_{k_n})
\end{aligned}
$$

 
With a multilayer perceptron, however, all channels are considered at once when finding features, and the features are extracted by passing through deep layers. That is, all latent concepts of the previous layer are turned into new concepts through fully connected layers.   

What I think is noteworthy in this paper is that, in order to consider all channels of the feature map and thus all latent concepts, it did not increase the number of channels but reduced it. The paper does not state this explicitly, but it says that a conventional convnet uses an over-complete-set of filters and uses too many filters to compute a single concept, and it claims to have solved this with mlp conv. It also says that this operation can be viewed as a parametric cross channel pooling operation. Cross channel pooling is used as an operation that reduces channels.  So I think it is reasonable to see it as reducing the number of channels, rather than increasing it as conventional conv does, and computing meaningful concepts while considering all latent concepts. 
<!-- When we consider the gradient for the output of an mlp convolution, the gradient will be computed not for all latent concepts but for the meaningful concepts transformed through several layers.   -->
In conclusion, conventional convolution has been computing too much information in order to consider all the information from the previous layer.  The intent behind the mlp convolution formula is to compute only the meaningful information as output and pass it as input to the next convolution layer. 
### Network in Network vs Inception
The paper Going Deeper with Convolution, published by Google, transformed the MLP Convolution layer of Network in Network into the form of a 1 X 1 convolution. Unlike MLP convolution, this paper restricted the input patch to a 1x1 range. Considering all channels over a 1x1 range ends up being identical to a 1 X 1 convolution operation. The main idea of this paper is to find correlated units, and it says that in the lower layers those units are concentrated in local regions. The authors therefore judged that a 1 x 1 convolution is enough to find them. 
### Inception Network
![A naive Inception module: four branches read 192 channels and their outputs are concatenated into 416.](figure:conv/inception-naive "Channels and multiplications of the naive version. Redrawn after [Going Deeper with Convolutions](https://arxiv.org/abs/1409.4842), with the channel counts of module 3a.")  

The Inception Network paper was written on the basis of an idea from another paper. That paper was written by Arora and several other researchers, and I will put the link in the References. According to it, if the deep neural network that finds the probability distribution of the data is very large, deep and sparse, then the optimal neural network can be built by analyzing the correlation statistics of the activations of the last layer and clustering neurons with highly correlated outputs. Also, a sparse matrix can be approximated by dense submatrices. As mentioned above, in the lower layers the neurons with highly correlated outputs are concentrated in local regions. The paper says these are clustered with convolution operations. (I think "clustering" here refers to neurons being connected by the convolution operation.) Since clusters of neurons may be spread over somewhat larger regions, the filter sizes are limited to at most 3 x 3 and 5 x 5. A pooling layer is also used, because the pooling operation is important in convolution neural networks.  
This architecture can approximate a sparse matrix, but the computation grows a lot after passing through a few modules. 

![An Inception module with 1 × 1 convolutions that reduce the channels first, cutting the multiplications from 303 M to 128 M.](figure:conv/inception-reduced "The version with dimension reductions. Redrawn after [Going Deeper with Convolutions](https://arxiv.org/abs/1409.4842), with the channel counts of module 3a.")  
To solve this, dimension reduction and projection are applied at the places where computation grows a lot. Here is why the dimension reduction comes first: even if a low-dimension embedding holds a lot of information, it holds that information in a compressed, dense form, which makes it hard for the model to learn. So dimension reduction is applied first, and then the convolution operation. This way, the amount of computation can be reduced while keeping the approximation of the sparse matrix. 
As a result, the Inception Network can stack layers deeply while controlling the amount of computation.   

You can easily find the concrete numbers of the Network and the reduction in computation in the paper or on other blogs. 
## Separable Convolution
1 x 1 convolution reduced the amount of computation dramatically, but it was still hard to apply on various kinds of hardware. To use it on a device such as a smartphone, the amount of computation has to be reduced further. Separable Convolution is exactly that Idea.

### Original Conv vs Separable Conv
![A standard convolution reads all channels for every output; a depthwise separable convolution filters each channel and then combines the channels with 1 × 1.](figure:conv/separable-convolution "Multiplications for 3 input and 4 output channels. The order of layers follows [MobileNets](https://arxiv.org/abs/1704.04861).")
While the original convolution makes a feature map by combining all channels of the input, separable convolution makes a feature map from 1 channel. Separable convolution is computationally very efficient compared with the original convolution.  However, it does not combine the channels to create new features. So a way to combine the feature maps is needed. MobileNet uses a 1 x 1 convolution to combine the channels of the feature map and create new features. 
## BottleNeck Block
![Four convolution blocks: regular, separable, separable with a linear bottleneck, and a bottleneck with an expansion layer.](figure:conv/separable-blocks "The evolution of separable convolution blocks. Gray marks the start of the next block. Redrawn after [MobileNetV2](https://arxiv.org/abs/1801.04381).")
Using 1 x 1 convolution and separable convolution, the MobileNetV2 paper introduces a new convolution architecture called the bottleneck block. In terms of computation it looks as if the channels are simply increased and then decreased, but there is a mathematical reason hidden here. Changing the dimension is an idea that is also applied in other architectures, so knowing it will help you understand similar ideas.
### low-dimension embedding
![Points on a sheet that is rolled up in three dimensions; the sheet unrolls into a flat, two-dimensional one.](figure:conv/manifold "A two-dimensional manifold in three-dimensional space.")  

In a Convolution Neural Network, activation tensors have the form height * width * dimension. These tensors form a "manifold of interest". It has long been known that the "manifold of interest" of a neural network can be embedded in a low dimension. That is, the information encoded in a feature map with some arbitrary number of channels lies on some manifold, and this manifold is a subspace whose dimension is lower than that of the feature map. 

However, this does not hold because of the non-linear activation function.  
If special conditions are met, the manifold can exist in a low dimension.  

![A 2-D spiral after ReLU in n dimensions, mapped back to 2-D: it collapses for n of 2 and 3 and is preserved for 15 and 30.](figure:conv/relu-manifold "Computed here with a fixed random seed, following Figure 1 of [MobileNetV2](https://arxiv.org/abs/1801.04381).")  
Suppose we apply a transformation B to the input x and then apply the ReLU activation. If the output of the transformation ReLU(Bx) has a non-zero volume S, the output is still restricted to a linear transformation.  The figure above shows that the larger the dimension, the better the 2-D projection preserves the information. When ReLU is applied, some loss of information is unavoidable. But if the input has enough channels, the information will be preserved even with a small number of channels. 

### MobilenetV2
MobileNetV2 used ReLU6 as its activation function. This is a ReLU function whose max value is limited to 6. The reason is that low-precision models are used on-device, and with the max value limited to 6, overflow does not occur in low precision and the model works robustly. 

## EfficientNet
EfficientNet is less about a variation of Convolution and more about the tradeoff between Performance and Speed of the whole ConvNet. The Idea can be used in other deep learning architectures too, so I think it is good to know.  
EfficientNet controls the trade-off between the performance and speed of a network with width, resolution and depth. When width, resolution and depth grow, the performance of the network improves but its speed drops. So the authors argue that it is good to weigh the given computation resources against the performance requirements and scale to fit the situation.

## Summary
Today we looked at the following.
- Network in Network increases non-linearity without learning parameters that detect unnecessary features, which lets the model learn complex functions.
- Inception Network uses NIN transformed into 1 x 1 Conv, and considers everything at once, even the representations of unnecessary features.
- Separable Convolution shows a considerable reduction in Computation compared with the Original Convolution.
- The BottleNeck block assumes that high-dimension features contain a manifold that can be expressed as a low-dimension embedding. 
- The Performance and Speed of a Network are in a tradeoff relationship. This can be controlled with depth, length and width.
## References

[Network In Network](https://arxiv.org/abs/1312.4400)  

[DLS Conv](https://www.coursera.org/learn/convolutional-neural-networks/home/week/2)

[MobileNetV2](https://arxiv.org/abs/1801.04381)

[Sparse deep network](https://arxiv.org/pdf/1310.6343.pdf)
