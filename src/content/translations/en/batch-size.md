---
title: 'Batch vs Mini batch vs Stochastic'
description: 'Batch size'
---

These are notes I organized in my own way after taking the DeepLearning Specialization and the 2nd cohort of BoostCourse AI Tech.

## What is Batch Size?

The batch size is a hyperparameter that decides how much data the loss is computed on for each update when optimizing with GD (Gradient Descent). Depending on how large the batch size is, there are different pros, cons and characteristics. I want to look at these.

## Batch vs Mini-Batch

Let us look at the difference between Batch and Mini-Batch.

$$
X = {X^{(1)} , X^{(2)} , X^{(3)} ...  X^{(1000)} ,X^{(1001)} , .... X^{(m)}}
$$

The original Batch GD computed the loss over m samples and then performed Gradient Descent. 

$$
X^{\left\{ 1 \right\}} = {X^{(1)} , X^{(2)} , X^{(3)} ...  X^{(1000)} }
$$

Mini-batch, however, performs gradient descent on 1000 samples. For example, if m is 5000000, Batch computes the loss over 5000000 samples, and mini-batch computes the loss over 1000.

Let us write mini-batch GD in pseudo code. 


```
for t in range(5000) :
	for X(1) , X(2) ... X(t) in  X{t} :
		feedforwarding
    loss
    back_propagtion
    ## feedforwarding is computed all at once with vectorization.
   
	
```


It proceeds like this. 

## stochastic batch GD vs mini-batch GD vs batch GD

![The cost of batch gradient descent falls smoothly, that of mini-batch gradient descent goes up and down while it falls](figure:optim/cost-curves "Redrawn after the Deep Learning Specialization, computed for a linear regression on 256 examples.")

This is an example that shows the difference between Batch GD and Mini-batch GD in an extreme way. When you use Mini-Batch GD, the cost function can oscillate. Because it samples part of the whole data, a mini-batch may turn out to be a bad example. Since more noise is added than in batch GD, the cost function is bound to be unstable.

![The paths of stochastic, mini-batch and batch gradient descent to the minimum on the contours of a loss](figure:optim/batch-paths "Redrawn after the Deep Learning Specialization, computed for a linear regression on 256 examples.")

- Stochastic gradient Descent
  - GD with a batch size of 1
  - Does not get the speed advantage of vectorization
- mini-batch gradient Descent
  - Uses data smaller than the full training data size m
  - Can take advantage of the speed of vectorization
  - Can update without doing feedforward over the full training dataset
- Batch
  - Sets the batch size to the full training data size m
  - Since it updates with the full data, the interval between update iterations is long.


## mini-batch gradient descent in mathematical view

Looking at mini-batch from a mathematical point of view, we can see that convergence to local minima does not happen. This means that it can be used with a non-convex objective function.


Stochastic gradient descent updates with one example or a part of the data instead of all of it. Non-convex objectives can be optimized with SGD as well.

$$
\theta^{(t+1)} \leftarrow \theta^{(t)} - \widehat{\nabla_\theta \mathcal{L}}(\theta^{(t)}), \qquad \mathbb{E}\left[\widehat{\nabla_\theta \mathcal{L}}\right] \approx \nabla_\theta \mathcal{L}
$$

For linear regression, for example, an update with all data $$\mathbf{X}, \mathbf{y}$$ is

$$
\beta^{(t+1)} \leftarrow \beta^{(t)} + \frac{2\lambda}{n} \mathbf{X}^\top (\mathbf{y} - \mathbf{X}\beta^{(t)})
$$

With a mini-batch of size $$b$$ the amount of computation falls to $$b/n$$ of that.

$$
\beta^{(t+1)} \leftarrow \beta^{(t)} + \frac{2\lambda}{b} \mathbf{X}_{(b)}^\top (\mathbf{y}_{(b)} - \mathbf{X}_{(b)}\beta^{(t)})
$$


It uses the expected value of the loss computed with some of the parameters rather than all of them. 

![The loss curve of the mini-batch changes at every step, and mini-batch gradient descent passes the local minimum in which the full batch stops](figure:optim/changing-objective "Computed on a made-up loss with one parameter. This run gets past the local minimum; not every run does.")

With mini-batch, a different mini-batch is chosen each time, so the objective function changes each time. This can prevent convergence to a local optimum.
