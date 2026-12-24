---
title: 'Mathematical Derivation of Backpropagation'
description: 'FCN backpropagation from a mathematical view'
---

In the last [post](https://woongjoonchoi.github.io/dlarchitecture/Feed-Forward-Network/), I showed how to derive the forward propagation of a FeedForward Network with equations. This time, I will show how to derive backward propagation with equations. 


## $$ \frac{\delta J }{\delta W^{[l]}}  ,  \frac{\delta J }{\delta b^{[l]}} $$ 


First, let us think only about $$ \frac{\delta J }{\delta W_{(0,0)}^{[l]}} $$ .  
$$
\begin{aligned}
 \frac{\delta J }{\delta W_{(0,0)}^{[l]}}  &= \sum_{i=0}^m \frac{\delta J }{\delta Z_{(0,i)}^{[l]}}  \frac{\delta Z_{(0,i)}^{[l]}}{\delta W_{(0,0)}^{[l]}}  \newline &=  \sum_{i=0}^m \frac{\delta J }{\delta Z_{(0,i)}^{[l]}}  a_{(0,i)}^{[l]}
 \end{aligned}
 $$  
If we consider only (0,0) of the weight matrix, the equation above holds. If we vary the row of W, the row of Z will vary as a parameter. If we vary the column of W, the row of A will vary. So we can derive the following equation.  

$$
\begin{aligned}
 \frac{\delta J }{\delta W_{(j,k)}^{[l]}}  &= \sum_{i=0}^m \frac{\delta J }{\delta Z_{(j,i)}^{[l]}}  \frac{\delta Z_{(j,i)}^{[l]}}{\delta W_{(j,k)}^{[l]}}  \newline &=  \sum_{i=0}^m \frac{\delta J }{\delta Z_{(j,i)}^{[l]}}  a_{(k,i)}^{[l]}
 \end{aligned}
$$

 To vectorize this into matrix form, let us first consider only 1 element of W. To make it a matrix, it has to be in the form of a (1,m) vector multiplied by an (m,1) vector. The derivative of Z is in a form where the column increases, and A is also in a form where the column increases. Since the matrix obtained from the cache is A, and Z is going to be computed, it is natural to transpose A.


$$
\begin{aligned}
&
\begin{bmatrix}
\frac{\partial{ \partial J}}{\partial w_{1, 1}^{[l]}} & \dots & \frac{\partial{ \partial J}}{\partial w_{1, k}^{[l]}} & \dots & \frac{\partial{ \partial J}}{\partial w_{1, n^{[l-1]}}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial{ \partial J}}{\partial w_{j, 1}^{[l]}}& \dots & \frac{\partial{ \partial J}}{\partial w_{j, k}^{[l]}}& \dots & \frac{\partial{ \partial J}}{\partial w_{j, n^{[l-1]}}^{[l]}}\\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial{ \partial J}}{\partial w_{ n^{[l]} , 1}^{[l]}}& \dots & \frac{\partial{ \partial J}}{\partial w_{ n^{[l]} , k}^{[l]}}& \dots & \frac{\partial{ \partial J}}{\partial w_{ n^{[l]} , n^{[l-1]}}^{[l]}}
\end{bmatrix} \\
&=
\begin{bmatrix}
\frac{\partial{ \partial J}}{\partial Z_{1, 1}^{[l]}} & \dots & \frac{\partial{ \partial J}}{\partial Z_{1, i}^{[l]}}  & \dots & \frac{\partial{ \partial J}}{\partial Z_{1, m}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial{ \partial J}}{\partial Z_{j, 1}^{[l]}} & \dots & \frac{\partial{ \partial J}}{\partial Z_{j, i}^{[l]}} & \dots & \frac{\partial{ \partial J}}{\partial Z_{j, m}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial{ \partial J}}{\partial Z_{n^{[l]}, 1}^{[l]}} & \dots & \frac{\partial{ \partial J}}{\partial Z_{n^{[l]}, i}^{[l]}}& \dots & \frac{\partial{ \partial J}}{\partial Z_{n^{[l]}, m}^{[l]}}
\end{bmatrix} \notag \\
&\ \cdot
\begin{bmatrix}
a_{1, 1}^{[l - 1]} & \dots & a_{k, 1}^{[l - 1]} & \dots & a_{n^{[l - 1]}, 1}^{[l - 1]} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
a_{1, i}^{[l - 1]} & \dots & a_{k, i}^{[l - 1]} & \dots & a_{n^{[l - 1]}, i}^{[l - 1]} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
a_{1, m}^{[l - 1]} & \dots & a_{k, m}^{[l - 1]} & \dots & a_{n^{[l - 1]}, m}^{[l - 1]}
\end{bmatrix},
\end{aligned}
$$

Expanding the equation fully gives the result above. Vectorizing this into matrix form gives the following. 

$$
\frac{\delta J }{\delta W^{[l]}}  = \frac{\delta J }{\delta Z^{[l]}} \cdot {A^{[L-1]}}^T
$$

This time, let us think only about $$ \frac{\delta J }{\delta b_{j}^{[l]}} $$ .  
$$ \frac{\delta J }{\delta b_{j}^{[l]}} =  \sum_{i=0}^{m} \frac{\delta J }{\delta Z_{j,i}^{[l]}}$$ 
 Vectorizing this over all b gives the following. 

$$
\frac{\delta J }{\delta b^{[l]}}  = \sum_{axis=1} \frac{\delta J }{\delta Z^{[l]}}
$$


## $$ \frac{\delta J }{\delta Z^{[l]}} $$

This time, let us think only about $$ Z_{0,0}^{[l]}$$ .  

$$ \frac{\delta J }{\delta Z_{(0,0)}^{[l]}}  = \sum_{p=0} \frac{\delta J }{\delta A_{(k,0)}^{[l]}} \frac{\delta A_{(k,0)}^{[l]}}{\delta Z_{(0,0)}^{[l]}}$$   
Let us generalize this and think about $$ Z_{j,i}^{[l]}$$ .  
$$ \frac{\delta J }{\delta Z_{(j,i)}^{[l]}}  = \sum_{p=0} \frac{\delta J }{\delta A_{(k,i)}^{[l]}} \frac{\delta A_{(k,i)}^{[l]}}{\delta Z_{(j,i)}^{[l]}}$$  

If we consider only (j,i), then to vectorize it we have to multiply vectors of $$(1,n^{[l]})  (n^{[l]},1)$$ . To generalize over j and vectorize, the rows of the matrix have the range $$n^{[l]}$$ . That is, the following derivation results.

$$
\begin{equation*}
\begin{bmatrix}
\frac {\partial J}{\partial z_{1, i}^{[l]}} \\
\vdots \\
\frac{ \partial J}{ \partial z_{j, i}^{[l]}} \\
\vdots \\
\frac{ \partial J}{ \partial z_{n^{[l]}, i}^{[l]}}
\end{bmatrix} =
\begin{bmatrix}
\frac{\partial a_{1, i}^{[l]}}{ \partial z_{1, i}^{[l]}} & \dots & \frac{\partial a_{j, i}^{[l]}}{ \partial z_{1, i}^{[l]}} & \dots & \frac{\partial a_{n^{[l]}, i}^{[l]}}{ \partial z_{1, i}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial a_{1, i}^{[l]}}{ \partial z_{j, i}^{[l]}} & \dots & \frac{\partial a_{j, i}^{[l]}}{ \partial z_{j, i}^{[l]}} & \dots & \frac{\partial a_{n^{[l]}, i}^{[l]}}{ \partial z_{j, i}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{a_{1, i}^{[l]}}{ \partial z_{n^{[l]}, i}^{[l]}} & \dots & \frac{\partial a_{j, i}^{[l]}}{ \partial z_{n^{[l]}, i}^{[l]}} & \dots & \frac{\partial a_{n^{[l]}, i}^{[l]}}{ \partial z_{n^{[l]}, i}^{[l]}}
\end{bmatrix}
\begin{bmatrix}
\frac{ \partial J}{\partial a_{1, i}^{[l]}} \\
\vdots \\
\frac{ \partial J}{\partial a_{j, i}^{[l]}} \\
\vdots \\
\frac{ \partial J}{\partial a_{n^{[l]}, i}^{[l]}}
\end{bmatrix},
\end{equation*}
$$

If we try to generalize over i, we can see that the row has to change every time i changes. So it is hard to vectorize completely into a matrix, and we have to vectorize partially. 

$$
\frac {\partial J}{\partial z^{[l]}} = \frac{\partial \vec{a}_{:, i}^{[l]}}{\partial \vec{z}_{:, i}^{[l]}} \frac{\partial J}{\partial \vec{a}_{:, i}^{[l]}}
$$  
And 
$$ \frac {\partial J}{\partial \vec{a}_{:, i}^{[l]}} \in \mathbb{R}^{n^{[l]}}   ,  \frac {\partial \vec{a}_{:, i}^{[l]}}{\partial \vec{z}_{:, i}^{[l]}} \in \mathbb{R}^{n^{[l]} \times n^{[l]}}$$
  they belong to these sets of real numbers.  
Finally, this can be summarized as follows.  

$$
\frac{\partial J}{\partial \vec{Z}^{[l]}} =
\begin{bmatrix}
\frac{\partial J}{\partial \vec{z}_{:, 1}^{[l]}} & \dots & \frac{\partial J}{\partial \vec{z}_{:, i}^{[l]}} & \dots & \frac{\partial J}{\partial \vec{z}_{:, m}^{[l]}}
\end{bmatrix}
$$

## $$ \frac{\delta J }{\delta A^{[l-1]}} $$

This time, let us think only about A(0,0).  
$$ 
\frac{\partial J}{\partial a_{0, 0}^{[l - 1]}} = \sum_j \frac{\partial J}{\partial z_{j, 0}^{[l]}} \frac{\partial z_{j, 0}^{[l]}}{\partial a_{0, 0}^{[l - 1]}} = \sum_j \frac{\partial J}{\partial z_{j, 0}^{[l]}} w_{j, 0}^{[l]}. 
$$
We can see that the sum is taken over j. This can later be expressed with vectorization. Now let us think about generalized k,i.  

$$
\frac{\partial J}{\partial a_{k, i}^{[l - 1]}} = \sum_j \frac{\partial J}{\partial z_{j, i}^{[l]}} \frac{\partial z_{j, i}^{[l]}}{\partial a_{k, i}^{[l - 1]}} = \sum_j \frac{\partial J}{\partial z_{j, i}^{[l]}} w_{j, k}^{[l]}.
$$

If we consider only 1 unit of A, it can be seen as the product of (1,n[l]) and (n[l],1) vectors. Vectorizing this for an arbitrary node, we can derive the following.  

$$
\begin{equation*}
\begin{split}
&
\begin{bmatrix}
\frac{\partial J}{\partial a_{1, 1}^{[l - 1]}} & \dots & \frac{\partial J}{\partial a_{1, i}^{[l - 1]}} & \dots & \frac{\partial J}{\partial a_{1, m}^{[l - 1]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial J}{\partial a_{k, 1}^{[l - 1]}} & \dots & \frac{\partial J}{\partial a_{k, i}^{[l - 1]}} & \dots & \frac{\partial J}{\partial a_{k, m}^{[l - 1]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial J}{\partial a_{n^{[l - 1]}, 1}^{[l - 1]}} & \dots & \frac{\partial J}{\partial a_{n^{[l - 1]}, i}^{[l - 1]}} & \dots & \frac{\partial J}{\partial a_{n^{[l - 1]}, m}^{[l - 1]}}
\end{bmatrix} \\
&=
\begin{bmatrix}
w_{1, 1}^{[l]} & \dots & w_{j, 1}^{[l]} & \dots & w_{n^{[l]}, 1}^{[l]} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
w_{1, k}^{[l]} & \dots & w_{j, k}^{[l]} & \dots & w_{n^{[l]}, k}^{[l]} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
w_{1, n^{[l - 1]}}^{[l]} & \dots & w_{j, n^{[l - 1]}}^{[l]} & \dots & w_{n^{[l]}, n^{[l - 1]}}^{[l]}
\end{bmatrix} \\
&\  \cdot
\begin{bmatrix}
\frac{\partial J}{\partial z_{1, 1}^{[l]}} & \dots & \frac{\partial J}{\partial z_{1, i}^{[l]}} & \dots & \frac{\partial J}{\partial z_{1, m}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial J}{\partial z_{j, 1}^{[l]}} & \dots & \frac{\partial J}{\partial z_{j, i}^{[l]}} & \dots & \frac{\partial J}{\partial z_{j, m}^{[l]}} \\
\vdots & \ddots & \vdots & \ddots & \vdots \\
\frac{\partial J}{\partial z_{n^{[l]}, 1}^{[l]}} & \dots & \frac{\partial J}{\partial z_{n^{[l]}, i}^{[l]}} & \dots & \frac{\partial J}{\partial z_{n^{[l]}, m}^{[l]}}
\end{bmatrix},
\end{split}
\end{equation*}
$$

This can be expressed as follows.

$$
\frac{\partial J}{\partial \vec{A}^{[l - 1]}} = {\partial \vec{W}^{[l]}}^{T} \frac{\partial J}{\partial \vec{Z}^{[l]}}
$$

## Summary 

In a Fully Connected Network, the l-th layer stores A[l-1], Z[l], W[l], b[l] while actually performing forward propagation, and receives dA[l] as a parameter during backpropagation. It then substitutes the cached values and dA[l] into the derivations above, and passes parameters on to the next layer, layer l-1.
