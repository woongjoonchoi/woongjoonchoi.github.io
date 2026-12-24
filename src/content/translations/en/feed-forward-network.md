---
title: 'Deriving the General Term of a FeedForward Network with an Arbitrary Number of Parameters and Vectorizing It'
description: 'Mathematical view'
---

## Why we need understand Neural Network in Mathematical view?
The FeedForward Network is the most basic form of neural net. It is implemented by multiplying the nodes by a weight matrix and adding a bias. Understanding a neural net through equations improves our understanding of it, so I think a mathematical understanding helps a lot in building the skills of a deep learning engineer. This post derives, in equations, the general term for a node in an arbitrary layer and the process of vectorizing it.
## Term Definition
The symbols and notation for the terms here follow Professor Andrew's DeepLearning lectures.  

|Symbol|Description|
|-------------------------------|-----------------------------------------------------------------------------------|
|$$l$$| The $$l $$-th layer. $$ l $$ =   0, ... , L  is the number of a layer that has weights and a bias.|
|$$n^{[l]}$$| The number of nodes in the $$ l $$-th layer.|
|$$j$$|$$j  = 0,..., n^{[l]}$$|
|$$k$$|$$k = 0, .... n^{[l-1]} $$|
|$$m$$|$$m$$ is the batch size in a training step.|
|$$i$$|$$i = 0,..... m$$|
|$$w_{j,k}^{[l]}$$| The weight of the $$l $$-th layer is $$ W^{[l]} $$ , $$ W^{[l]} \in \mathbb{R}^{n^{[l]} \times n^{[l-1]} } $$ . This is the $$(j,k) $$ element of $$ W^{[l]} $$ .|
|$$z_{j,i}^{[l]}$$| The $$(j,i)$$ component of the output of the $$l$$-th layer after adding the bias. |
|$$a_{j,i}^{[l]}$$|The $$(i,j) $$ component of the activation of the $$l$$-th layer.|
|$$b^{[l]}$$|The bias of the $$l$$-th layer. $$ b^{[l]} \in \mathbb{R}^{n^{[l]}  } $$ |
|$$g_{j}^{[l]}$$| The activation function of the $$l$$-th layer. $$g_{j}^{[l]} : \mathbb{R}^{n^{[l]}} \rightarrow \mathbb{R}^{n^{[l]}} $$  , $$g_{j}^{[l]} \in \mathbb{R}^{n^{[l]}  } $$|  

## Explanation in Mathematical View

### Vectorization of $${Z}^{[l]}$$
![Each node of layer l adds all activations of the layer before, multiplied by its weights, which matches one row of the matrix product.](figure:conv/weighted-sum "Computing z of layer l. The numbers are examples.")


Other teaching materials keep the explanation simple by, for example, limiting it to 3 nodes. Here, in order to define the general formula, I will explain the $$ l$$-th layer, which transforms $$ n^{[l-1]}$$ nodes into $$ n^{[l]}$$ nodes. (The bias is left out only in the picture.) The picture above shows the $$ l$$-th layer. The circles are nodes and the connecting lines are weights. For the notation, see [Definition](#term-definition).

Here, $$ n^{[l-1]} $$ nodes are connected to $$z_{k,i}^{[l]}$$ .    
So,   

$$
\begin{equation}
z_{j,i}^{[l]} = \sum_{k=0}^{n^{[l-1]}}  w_{j,k}^{[l]} \cdot a_{k,i}^{[l-1]} + b_{j}^{[l]} 
\end{equation}
$$

Let us call the equation above `(1)`.  

The vector space is defined as follows.  $$ \vec{a}_{:, i}^{[l-1]} \in \mathbb{R}^ {n \times {n^{[l-1]}} }, \vec{w}_{j, :}^{[l]} \in \mathbb{R}^ {n \times {n^{[l-1]}}}  $$  .  

In deep learning, this multiplication is carried out in parallel, not sequentially (e.g. Numpy). So we have to vectorize `(1)`. The equation above shows a sum, but it can be seen as the multiplication of the vector $$ w_{j,:}^{[l]} $$ and the vector $$ a_{:,i}^{[l-1]}$$ . In the equation above, the range of the variable j is $$ 0<= j <=n^{[l]} $$ . So we can extend it and vectorize it as follows.


$$
\begin{aligned}
\begin{bmatrix}
z_{1, i}^{[l]} \\
\vdots \\
z_{j, i}^{[l]} \\
\vdots \\
z_{n^{[l]}, i}^{[l]}
\end{bmatrix} &=
\begin{bmatrix}
w_{1, 1}^{[l]} & \dots & w_{1, k}^{[l]} & \dots & w_{1, n^{[l - 1]}}^{[l]} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
w_{j, 1}^{[l]} & \dots & w_{j, k}^{[l]} & \dots & w_{j, n^{[l - 1]}}^{[l]} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
w_{n^{[l]}, 1}^{[l]} & \dots & w_{n^{[l]}, k}^{[l]} & \dots & w_{n^{[l]}, n^{[l - 1]}}^{[l]}
\end{bmatrix}
\begin{bmatrix}
a_{1, i}^{[l - 1]} \\
\vdots \\
a_{k, i}^{[l - 1]} \\
\vdots \\
a_{n^{[l - 1]}, i}^{[l - 1]}
\end{bmatrix} +
\begin{bmatrix}
b_1^{[l]} \\
\vdots \\
b_j^{[l]} \\
\vdots \\
b_{n^{[l]}}^{[l]}
\end{bmatrix},
\end{aligned}
$$

Written as an equation, this is as follows.  

$$
\vec{z}_{:, i}^{[l]} = \vec{W}^{[l]} \vec{a}_{:, i}^{[l - 1]} + \vec{b}^{[l]}
$$

The vector space is defined as follows. $$\vec{z}_{:, i}^{[l]} \in \mathbb{R}^{ {n^{[l]}}} , \vec{W}^{[l]} \in \mathbb{R}^{n^{[l]} \times n^{[l - 1]}}  , \vec{b}^{[l]} \in \mathbb{R}^{ {n^{[l]}}} , \vec{a}_{:, i}^{[l - 1]} \in \mathbb{R}^{ {n^{[l - 1]}}}$$

This is the math expression for a single training example. Now let us extend it to a batch of $$ m $$ examples and vectorize it.   

$$
\begin{aligned}
\vec{Z}^{[l]} &=
\begin{bmatrix}
\vec{z}_{:, 1}^{[l]} & \dots & \vec{z}_{:, i}^{[l]} & \dots & \vec{z}_{:, m}^{[l]}
\end{bmatrix}  \\
&= \vec{W}^{[l]}
\begin{bmatrix}
\vec{a}_{:, 1}^{[l - 1]} & \dots & \vec{a}_{:, i}^{[l - 1]} & \dots & \vec{a}_{:, m}^{[l - 1]}
\end{bmatrix} +
\begin{bmatrix}
\vec{b}^{[l]} & \dots & \vec{b}^{[l]} & \dots & \vec{b}^{[l]}
\end{bmatrix} \notag \\
&= \vec{W}^{[l]} \vec{A}^{[l - 1]} + broadcast(\vec{b}^{[l]}), \notag \\
\end{aligned}
$$

The vector space is defined as follows. $$ \vec{Z}^{[l]} \in \mathbb{R}^{n^{[l]} \times m} , \vec{A}^{[l - 1]} \in \mathbb{R}^{n^{[l - 1]} \times m}$$


### Vectorization of $${A}^{[l]}$$
![The general case in which every z is connected to every activation, compared with ReLU (one to one) and softmax (all to one).](figure:conv/activation-layer "The connections depend on the activation function. The numbers are examples.")  

The picture above shows $$Z^{[l]}$$ being passed as a parameter to the activation function $$g^{[l]} $$ . Every node of $$Z^{[l]}$$ is connected to every node of $${A}^{[l]}$$. This is because $$g^{[l]} $$ has not been decided yet. Usually RELU is used, which gives a 1-to-1 mapping, but if softmax is used it will be a $$ n^{[l]} $$-to-1 mapping. For the notation, see [Definition](#term-definition).  

It can be expressed as follows.  

$$
\begin{equation}
a_{j, i}^{[l]} = g_j^{[l]}(z_{1, i}^{[l]}, \dots, z_{j, i}^{[l]}, \dots, z_{n^{[l]}, i}^{[l]}). 
\end{equation}
$$

Let us call the equation above `(2)`.  

Again, this is carried out in parallel, not sequentially, so let us vectorize `(2)`.    

$$
\begin{aligned}
\begin{bmatrix}
a_{1, i}^{[l]} \\
\vdots \\
a_{j, i}^{[l]} \\
\vdots \\
a_{n^{[l]}, i}^{[l]}
\end{bmatrix} &=
\begin{bmatrix}
g_1^{[l]}(z_{1, i}^{[l]}, \dots, z_{j, i}^{[l]}, \dots, z_{n^{[l]}, i}^{[l]}) \\
\vdots \\
g_j^{[l]}(z_{1, i}^{[l]}, \dots, z_{j, i}^{[l]}, \dots, z_{n^{[l]}, i}^{[l]}) \\
\vdots \\
g_{n^{[l]}}^{[l]}(z_{1, i}^{[l]}, \dots, z_{j, i}^{[l]}, \dots, z_{n^{[l]}, i}^{[l]}) \\
\end{bmatrix}
\end{aligned}
$$
  
Written as an equation, this is   

$$
\vec{a}_{:, i}^{[l]} = \vec{g}^{[l]}(\vec{z}_{:, i}^{[l]})
$$

The vector space is defined as follows. $$ \vec{a}_{:, i}^{[l]} \in R^{n^{[l]}} $$  

The equation above covers one node out of the whole activation. Let us extend it to the whole activation. 

$$
\vec{A}^{[l]} =
\begin{bmatrix}
\vec{a}_{:, 1}^{[l]} & \dots & \vec{a}_{:, i}^{[l]} & \dots & \vec{a}_{:, m}^{[l]}
\end{bmatrix},
$$

The vector space is defined as follows. $$ \vec{A}^{[l]} \in R^{n^{[l]} \times m} $$  

## Conclusion

We derived the vectorization of an arbitrary layer ourselves, mathematically. I think this helps for the following reasons. 

1. It improves our understanding of neural nets.
A deep understanding of how a neural net works helps us improve model performance and solve problems. Deriving the general term gives us a better understanding of how a neural net works internally.

2. Understanding how a neural net optimizes computation
Deriving the vectorization process in equations gives insight into how computation can be optimized.

3. Problem-solving ability 
Deriving the vectorization process in equations will help us diagnose and solve problems when a model does not work as expected. This is very useful in debugging and optimization.

4. Better communication
The ability to derive and understand equations like these is important in communicating with other engineers, researchers, and stakeholders. It lets us convey complex concepts clearly and promotes collaboration within the team.

5. It is the most basic form.
The feedforward network is the most basic form, so deriving its vectorization in equations will also help in deriving other neural nets. Moreover, if we take other neural net models apart, feedforward is often used in them. 


## Reference

1.  [feedforward-neural-networks-part-1/journalsim From Jonas Lalin ](https://jonaslalin.com/2021/12/10/feedforward-neural-networks-part-1/)    

2. [wikipedia](https://en.wikipedia.org/wiki/Feedforward_neural_network)
