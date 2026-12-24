---
title: 'Residual Network : intuition'
description: 'ResNet Intuition'
---

In theory, as the number of layers in a NeuralNet increases, the number of Parameters increases, so performance in training should increase. In reality, however, the training error decreases and then, from some point on, increases. Let us find out why.

# Residual Block

This problem occurs in a Deep Neural Net because the gradient increases explosively or decreases to nearly 0.

These are called gradient exploding and gradient vanishing. ResNet is an architecture designed to solve them. 

A Layer Block of a Neural Net is structured as below.

![A plain block: a vector of four values passes through Linear/Conv and ReLU in turn.](figure:conv/plain-block "A plain block of layers. The weights are example values.")

Let a be the result of forward propagating through a layer and activation of a NeuralNet. I define a[L] as the output after the forward propagation of the l-th layer with the activation applied. Let z[L] be the result of the forward propagation in the l-th layer. Likewise, I define the weight as W[L], the bias as b[L], and the activation as g[L].


![A residual block: the activation of layer L is added to z two layers later through a shortcut. With zero weights the output equals the input.](figure:conv/residual-block "A residual block. The weights are example values.")


A Residual Block concatenates a[L] to z[L+2] before computing a[L+2], and then computes a[L+2].  

$$
\begin{aligned}
z^{[L+1]} &= W^{[L+1]}a^{[L]} + b^{[L+1]} \\
a^{[L+1]} &= g^{[L+1]}(z^{[L+1]}) \\
z^{[L+2]} &= W^{[L+2]}a^{[L+1]} + b^{[L+2]} \\
a^{[L+2]} &= g^{[L+2]}(z^{[L+2]} +a^{[L]} ) \\
\end{aligned}
$$

Written as a formula, it looks like the above. 


# Why Resnet Work?

On what principle does ResNet work? That is, how does ResNet solve gradient vanishing and gradient exploding?
$$
a^{[L+2]} = g^{[L+2]}(W^{[L+2]}a^{[L+1]} + b^{[L+2]} + a^{[L]})
$$
If we expand the activation of the L+2 layer, we get the above. Now, if we assume that W and b are 0, 
$$
a^{[L+2]} = g^{[L+2]}( a^{[L]}) = a^{[L]}
$$
the formula simplifies as above. If ReLU is used as the Activation Function, the activation of the l-th layer is at least 0, so the result is the activation of the l-th layer. So, in forward propagation, the activation of the L+2-th layer is just the identity function, which is relatively easier to learn than other, more complex functions. 

Then, if the affine transformation of the L+2-th layer is ignored in the process above, you may wonder whether the hidden layer is really needed.

If we assume a situation with no hidden-layer, where only the activation is passed on, the network simply learns only the identity function. But if there is a hidden-layer, it can learn a more complex function. So when you add a hidden layer, the activation is passed on as is through the Identity function, which guarantees a minimum performance, and on top of that, performance can go up further with a more complex function. This is because when a complex function is made, its activation is reflected in the L+2-th activation and can be learned through back-propagation. Even if the activation of the L+2-th layer is greater than 0, the gradient for the L-th layer is passed directly during back-propagation, so neither vanishing gradient nor exploding gradient occurs.

So adding hidden layers is a good choice.


# Implementation

After the VGG architecture appeared, architectures that roughly double the number of channels after about 2 Linear,Relu Blocks became common. This was applied in ResNet as well.
$$
a^{[L+2]} = g^{[L+2]}(z^{[L+2]} + W_{s}a^{[L]})
$$
That is, the number of channels in the L+2-th layer differs from that in the L-th layer. For example, if the L+2-th layer has 256 channels, the l-th layer will have around 128. So the dimension has to be changed through a matrix. 
$$
a^{[L+2]} \in R^{n^{[L+2]}   \times m} \qquad a^{[L]} \in R^{n^{[L]} \times m } \qquad W_s \in R^{n^{[L+2]} \times n^{[L]} }
$$
If we simply think of it as a Linear Layer, the dimensions can be set as above.
