---
title: 'Polynomial Regression'
description: 'Stanford ML'
---

# Polynomial Regression in Multiple Features

A Linear Regression model expressed with one independent variable x and one dependent variable y is called Simple Linear Regression. As an equation, it can be written as  
$$
y = \theta_{1} x + \theta_{0}
$$
This is easy to understand, because it can be drawn as a simple graph with x and y axes. But when we build a Linear Regression model that has to predict a dependent variable y, there may be more than one independent variable. The Linear Regression model used in that case has a different equation. 

## What is Polynomial Regression

Polynomial Regression is the Linear Regression model for the case where there are several independent variables, not just one.  

Written as an equation, it is as follows.


$$
\begin{aligned}
y &= \theta_{0} + \theta_{1}x_{1} + \theta_{2}x_{2} + ... + \theta_{n}x_{n} \\
y &= \sum_{i=1}^{n} \theta_{i}x_{i} + \theta_{0} \\
\end{aligned}
$$

What to be careful about here is that we do not use every feature, but only as many features as we need.

![A line with one feature fitted to points that lie almost on a line](figure:regression/one-feature "Points placed as in the original sketch; the model is a real least-squares fit.")

For example, when the data is given as above, using just one feature is enough.

![A parabola with the features x and x² fitted to data that levels off falls to the right of the data](figure:regression/quadratic-feature "Points placed as in the original sketch; the model is a real least-squares fit.")

When the data is given like this and we use 2 features (x, x*x), we get a model like the red one. This model does not represent the data well. 

![A cubic with the features x, x² and x³ fitted to the same data shoots up to the right of the data](figure:regression/cubic-feature "Points placed as in the original sketch; the model is a real least-squares fit.")


If we use 3 features (x,x*x,x*x*x), it becomes a cubic function and we get a model like the one above.


![A curve with the features x and square root of x fitted to the same data keeps rising gently](figure:regression/root-feature "Points placed as in the original sketch; the model is a real least-squares fit. The features are x and √x.")

But if we use different features (x,x*x x*(1/2) (root x) ), we get a model that increases gradually as above, and it represents the data well. 


For the data above, even if we are given the features x1 ,x2... xn, we can express the data using just some feature xk, and depending on how we set the exponent of this feature, we can represent the data better.


## Learning Polynomial Regression 

Once the model is set, we have to train it. A Polynomial Regression model is also trained with Gradient Descent.

### Gradient Descent in Multiple Variables

First, Gradient Descent in the earlier linear regression is written as the following equation.
$$
\begin{aligned}
\theta_{0} := \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{0}} \\
\theta_{1} :=  \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{1}}

\end{aligned}
$$
In Polynomial Regression there are more variables, so we just do the update several times.
$$
\begin{aligned}
\theta_{0} &:= \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{0}} \\
\theta_{1} &:=  \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{1}} \\
\theta_{2} &:=  \theta_{2} - \alpha * {\partial J(\theta) \over \partial\theta_{2}} \\
\theta_{3} &:=  \theta_{3} - \alpha * {\partial J(\theta) \over \partial\theta_{3}} \\
&...


\end{aligned}
$$
Generalizing this, we get the following equation.
$$
\begin{aligned}

\theta_{k} &:=  \theta_{k} - \alpha * {\partial J(\theta) \over \partial\theta_{k}} \\

(k &= 1 ... n)

\end{aligned}
$$


### Convergence Speed

We have looked at how to train a Polynomial Regression model. We could go straight into training, but the faster the model converges, the less time it takes to train. Various hyperparameters can make the model converge sooner. 

#### Scaling Variables

![With features of different scale the contours of the loss are stretched and gradient descent zigzags; after scaling it goes straight to the minimum](figure:regression/feature-scaling "Gradient descent computed on a quadratic loss with two parameters.")

If the scales of the variables differ a lot, the Loss Function will look like the above. Updating the parameter of a variable with a large scale changes the loss function by a relatively large amount, and updating the parameter of a variable with a small scale changes it by a relatively small amount, which gives the squashed shape above. 

#### Learning Rate

$$
\begin{aligned}
\theta_{k} &:=  \theta_{k} - \alpha * {\partial J(\theta) \over \partial\theta_{k}} \\
(k &= 1 ... n)
\end{aligned}
$$

When we update the weights of the model, we multiply by a term called $$\alpha$$ . This value is called the learning rate. If the learning rate is large, the value of the loss function will converge as shown below. It will not decrease steadily.


![Gradient descent with a large learning rate jumps over the minimum at every step](figure:regression/learning-rate-large "Gradient descent computed on J(θ) = θ²/2.")

If the learning rate is small, the value of the loss function will take a long time to converge.

![Gradient descent with a small learning rate is still far from the minimum after 24 updates](figure:regression/learning-rate-small "Gradient descent computed on J(θ) = θ²/2.")

If the learning rate has a suitable value, the value of the loss function will converge relatively well.


![Gradient descent with a suitable learning rate reaches the minimum in a few updates](figure:regression/learning-rate-good "Gradient descent computed on J(θ) = θ²/2.")

In other words, a suitable learning rate is one that makes the value of the loss function decrease at every update, and by not too small an amount. 


# References

Stanford-ml [Machine Learning  Coursera](https://www.coursera.org/learn/machine-learning)
