---
title: 'Batch Norm Introduction'
description: 'Batch Norm intro'
---

This article was expressed in my own words after listening to the DLS batch norm lecture.
## Similarities with input normalization

Input normalization, which we saw before, adjusted the range (scale) of the input so that the weights are updated evenly. So its role was to make convergence relatively fast.

![Subtracting the mean and dividing by the standard deviation makes the contours of the loss round, and gradient descent goes straight to the minimum](figure:optim/input-normalization "Contours and gradient descent computed for a linear regression on 60 made-up examples.")


## Why use batch normalization?

Batch normalization applies this to the inputs of the hidden layers. This speeds up convergence, which makes a faster hyperparameter search possible.

## How to do batch norm

Let us take an example.

We compute the mean and variance of the second hidden layer. 

$$
\Sigma z^{(2)}_{i}
$$

$$
\mu = \frac {\Sigma z^{(2)}_{i}} {m}
$$

$$
\sigma = \frac {\Sigma (z^{(2)}_{i} - \mu )^2} {m}
$$

$$
z_{norm}^{(i)}  =  \frac {( z^{(2)}_{i} - \mu )}{ {\sigma} }
$$

However, this way the calculation is not possible when  $$\sigma$$ is 0. So we calculate it as below.

$$
z_{norm}^{(i)}  =  \frac {( z^{(2)}_{i} - \mu )} {\sqrt {\sigma^2 + \epsilon}  }
$$

 

## Applying batch norm in practice

If we use $$ z_{norm}$$ as it is, the distribution follows N(0,1). But we do not want the distribution of every z to follow N(0,1). Developing this formula a little further, 

$$
\widehat{z} = \alpha z_{norm} + \beta
$$

we can write it like this. Written this way, we initialize with  $$ \alpha =  {\sqrt {\sigma^2 + \epsilon} }, \beta = \mu $$ , and we use  $$ \alpha , \beta $$ as learnable parameters so that the mean and variance follow the distribution we want.
