---
title: 'Batch Norm in Neural Network Training and Test'
description: 'Practical batch norm in neural net'
---

## Batch Norm in Neural Network Training and Test

In this post, let us look at how Batch Norm is actually applied in Neural Network Training and Test.



## Adding Batch Norm into Neural Network

$$
X^{[1]}   \implies W^{[1]} , b^{[1]} \implies Z^{[1]} ,  a^{[1]} =  g(Z^{[1]}) \implies W^{[2]}  ,b^{[2]}  \implies Z^{[2]} , a^{[2]} = g(Z{[2]}) \implies  ...
$$

[] is the notation for the hidden layer, and I think you will understand it if you have read the previous post.😀

This is the typical feedforward of a Neural Net. So what happens if we add batch norm??



$$
Z^{[1]} ,  \mu =  \frac {\Sigma z^{[1]}}{m}, \sigma = \frac{\Sigma (z^{[1]} - \mu )^2}{m}  \implies {z_{norm}}^{[1]} = \frac {(z^{[1]}  -  \mu )}{\sqrt {\sigma}} \implies
$$

$$
{z_{norm}}^{[1]} = \frac {( z^{[1]} - \mu)} {\sqrt {\sigma^2 + \epsilon }} \implies \widehat{z} = \alpha z_{norm} + \beta
$$



As above, new learnable parameters $$\alpha , \beta $$ are added. Before, we had $$W^{[1]} ,b^{[1]} ,W^{[2]} , b^{[2]}  ..$$ . Now $$ {\alpha}^{[1]}  {\beta}^{[1]} , {\alpha}^{[2]} , {\beta}^{[2]} ..$$ are added to them. 

## Learnable parameters in Neural Network

What we should think about here is whether all of these parameters are needed. Let us look at the equations below.

 $$ Z_{norm} = \frac {( z - \mu)} {\sqrt {\sigma^2 + \epsilon}} $$ is the equation for znorm. To get znorm we subtract the mean, and $$ \mu = \frac {\Sigma z }{m}  = \frac{\Sigma {(wx^T + b)} }{m} \implies Z_{norm} = \frac {wx^T - \Sigma {\frac{wx^T}{m}}}{\sqrt {\sigma^2 + \epsilon}}$$ . In other words, the bias term has no effect whether it is there or not. So removing this bias term changes nothing.



Let us look at the training pseudo code using batch Norm.

```python
for epoch = 1 ... epochs :
	for  i=1 ... mini-batch :
		feedforward , not using bias term
        	(in each hidden layer replace z_norm with z_hat using alpha, beta )
        calculate db , dw ,da 
        b ,w ,a update using opitmization algorithm(e.g. Adam, RMSProp , SGD ,GD etc)
```





## Batch Norm at Test time

If you have understood the theory of Batch Norm, you know that the mean and variance of the batch have to be computed every time. But what should we do at Test time? A single input comes in, so should we compute the mean and variance for it? You probably know that this makes no sense. In general, in neural networks, when we train with the existing algorithm, we estimate the part corresponding to $$ \mu , \sigma $$ using an exponentially weighted average. Here, for $$ \mu , \sigma $$ we use the values from each hidden layer. Then we use the exponentially weighted average to update $$ \mu , \sigma $$ every time. This gives us the approximate values of $$\mu , \sigma$$ . To put it another way, in train we compute the mean and variance from a mini-batch. In test, however, we may have to process just one example, and to process a single example we use the estimates of the mean and variance. ***<u>This does not give the exact mean and variance, but it is quite robust compared with computing them exactly.</u>*** Actual deep learning frameworks may implement this calculation differently. Either way, it will work well.
