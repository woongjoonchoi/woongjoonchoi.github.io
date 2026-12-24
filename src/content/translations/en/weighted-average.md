---
title: 'Exponentially Weighted Average and Momentum'
description: 'Momentum and Exponentially Weighted Average'
---

2021-01-04 Added the Intro and Exponentially Weighted Average

2021-01-05 Added Moving Average omitted after k term

In this post I want to cover Exponentially Weighted Average and Momentum. Exponentially Weighted Average gives us a solution to the problems of stochastic gradient using only the Gradient at each step. As before, I reviewed the material once and wrote this Closed Book 3 days later.

## Exponentially  Weighted Average

DLS explains Exponentially Weighted Average with an example that computes the average rainfall of the city of London.

![Daily temperatures of a year and their exponentially weighted average with β = 0.9](figure:optim/weighted-average "Redrawn after the [Deep Learning Specialization](https://www.coursera.org/learn/deep-neural-network/home/welcome). The temperatures are synthetic; the averages are really computed from them.")


![Exponentially weighted averages with β = 0.5, 0.9 and 0.98: the larger β, the smoother and the later the curve](figure:optim/compare-betas "Redrawn after the [Deep Learning Specialization](https://www.coursera.org/learn/deep-neural-network/home/welcome). The temperatures are synthetic; the averages are really computed from them. The start is corrected for bias, as explained at the end of the post.")


$$
V_0 =  (1-\beta) \theta_0
$$

$$
V_1 =  \beta V_1 + (1 - \beta ) \theta_{0}
$$

$$
...
$$

$$
V_n =  \beta V_n + (1 - \beta ) \theta_{n-1}
$$


Its statistical meaning is that V is an average that reflects approximately $$1 \over {1-\beta} $$ data points.   
For example, if $$\beta$$ is 0.9, V reflects the weather of 10 days.

So when $$\beta$$ gets larger, the graph becomes smooth, whereas when $$\beta$$ gets smaller, fewer days are reflected and the graph changes sharply.

## Weighted Average in statistical view

Expanding the formula above gives 

$$
V_n =  {\beta}^n (1-\beta) \theta_0 +{\beta}^{n-1}  (1 - \beta ) \theta_{1} + .. +  (1 - \beta ) \theta_{n}
$$

 

![The weight of each day in the average of day 100: it falls by 10% per day back, and the last 10 days hold 65%](figure:optim/decaying-weights "The temperatures are synthetic; the averages are really computed from them.")

There is a graph that decreases exponentially. Multiply it element wise by the weather values and add up the results: that is the exponentially weighted average. 

Professor Andrew then explains why it is an average that reflects approximately $$1 \over {1-\beta} $$ data points: because $$ {(1 - \epsilon)}^{1 \over \epsilon}  =  {1 \over e } $$, it reflects the latest $$1 \over {1-\beta} $$ data points.
 I also computed it as a geometric series and got a ratio of about 0.7. The professor calls it a rule of thumb, so for now I decided to just accept it.

To compute it, you evaluate the expression $$ \sum_{k=1}^{10} =  { (1- \beta) \beta^{k-1}} $$.  The latest 10 temperature data points account for about 0.7. This is the same even when $$ n \to \infty$$. I think he used the expression "rule of thumb" because, empirically, about $$1 \over {1-\beta} $$ data points are reflected.
Assuming the total number of weather data points is infinite, we can also solve for whatever ratio we want, not just 0.7.

  Suppose we want to show that a Weighted average is the Weighted average of the latest k data points. 
$$ \alpha [ {(1-\alpha) }^k  + {(1-\alpha) }^{k+1} + {(1-\alpha) }^{k +2} ...  ] $$

The terms above will not be reflected.

$$
\alpha {(1-\alpha) }^k  [1  + {(1-\alpha) }^1 + {(1-\alpha) }^2 ...  ]
$$

The terms above can be written like this. 

$$
{weights \ omitted \ by \ stopping \  after\  k \  terms \over \ total \ weight}
$$

$$
=  { \alpha [ {(1-\alpha) }^k  + {(1-\alpha) }^{k+1} + {(1-\alpha) }^{k +2} ...  ]  \over  {\alpha (1-\alpha) }^k  [1  + {(1-\alpha) }^1 + {(1-\alpha) }^2 ...  ]  }
$$

$$
=   { \alpha {(1-\alpha) }^k  \over {1 \over {1 - (1-\alpha )}} }
$$

$$
=  {(1-\alpha) }^k
$$


So how much of the total is left out can be expressed as the formula above. For example, let us make the terms up to the k-th reflect 99 percent.
$$ 0.01 = {(1-\alpha) }^k  $$ 
$$ k = {\ln (0.01) \over \ln (1-\alpha)} $$ 
is what we get.   According to the Taylor series, if $$ \alpha \to 0 \text{ as } N \to \infty $$ then $$ \ln  { (1-\alpha) }  \to  {- \alpha } $$.  

$$
k   \approx  { {\ln (0.01)} \over {- \alpha} }
$$

This gives us the relation above.  When $$ \alpha = 0 .1$$, approximately 23 terms can reflect 90 percent.
(If any part of the explanation is inaccurate, please leave me an email or a comment.)

## Gradient Descent Momentum


### gradient descent vs gradient descent momentum

![On stretched contours gradient descent zigzags, momentum moves smoothly to the minimum, and gradient descent with a slightly larger learning rate diverges](figure:optim/momentum-paths "Redrawn after the [Deep Learning Specialization](https://www.coursera.org/learn/deep-neural-network/home/welcome). The paths are computed on a quadratic loss.")


$$
dV = \beta dV + (1 - \beta ) dW
$$

$$
W = : W - \alpha dV
$$

The update proceeds through the Rule above.  

Professor Andrew said 

> it is similar to the laws of physics, where friction ($$\beta$$) is applied to the current speed (dV) and acceleration is added in proportion to the force applied ($$(1 - \beta ) dW $$). 

Comparing Weighted Average with Gradient Descent, Gradient Descent updates the weight using only the gradient at that moment.

So gradient descent changes direction more abruptly, while momentum moves forward keeping its direction according to the existing velocity plus the acceleration, so it does not change direction abruptly. In technical terms, gradient descent is easily affected when a bad value is computed because of the Hessian Matrix and the variance of stochastic (mini-batch gradient descent).  Momentum, on the other hand, reflects the values of the existing Hessian Matrix and the existing data, so it is less affected when a bad value comes in. 


| Source | Velocity | Update |
| :--- | :--- | :--- |
| Lecture slide | $$a_{t+1} \leftarrow \beta a_t + g_t$$ | $$W_{t+1} \leftarrow W_t - \eta a_{t+1}$$ |
| Deep Learning Specialization | $$V_{dW} = \beta V_{dW} + (1-\beta)\, dW, \quad V_{db} = \beta V_{db} + (1-\beta)\, db$$ | $$W = W - \alpha V_{dW}, \quad b = b - \alpha V_{db}$$ |
| Deep Learning book | $$\boldsymbol{v} \leftarrow \alpha \boldsymbol{v} - \epsilon \nabla_{\boldsymbol{\theta}} \left( \frac{1}{m} \sum_{i=1}^{m} L(\boldsymbol{f}(\boldsymbol{x}^{(i)}; \boldsymbol{\theta}), \boldsymbol{y}^{(i)}) \right)$$ | $$\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} + \boldsymbol{v}$$ |
| Hands-On Machine Learning, Equation 11-4 | $$\mathbf{m} \leftarrow \beta \mathbf{m} - \eta \nabla_{\boldsymbol{\theta}} J(\boldsymbol{\theta})$$ | $$\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} + \mathbf{m}$$ |


I found this formula written in different forms in various materials. The two pictures above take v in the same direction as the gradient, 

and the two pictures below take it in the opposite direction of the gradient (the direction that minimizes). Either way, the concept of velocity and acceleration from physics is still used.

We know that momentum is fast, but I have not said exactly how much faster it gets. Let us prove this using mathematics and physics. 

To start with the conclusion, it becomes faster than stochastic gradient descent by a factor of $$ {1 \over (1-\beta) }  $$. 

If the gradient is constant, v stops increasing at the moment when the acceleration (gradient) and the friction ((1-$$\beta$$)v)[[1]](#comments) become equal. This is called the terminal velocity. 

$$
friction - accel  = 0
$$

$$
(1-\beta)v = \epsilon d \theta
$$

$$
v = \epsilon  {1 \over (1-\beta) } d \theta
$$

For example, if $$\alpha (or \beta)$$ is 0.9, the terminal velocity is 10 times the gradient, and it is about 10 times faster than stochastic gradient descent. 

### omit learning rate

$$
dV = \beta dV + \alpha dW
$$

$$
W = : W -  \alpha dV
$$

It is said that papers also use the formula above with the learning rate omitted. As far as I know, the deeplearning book also omits the learning rate from the weight update in its explanation.  There is no detailed explanation of this, but here is what I think.

 $$
dV = \beta dV +  dW
 $$

$$
\alpha dV = \alpha \beta dV +  \alpha dW
$$

$$
dV \approx \alpha \beta dV +  \alpha dW
$$

$$
W = : W -  dV
$$

I suspect it works out as above. (I'm not really sure either. If anyone knows, I would appreciate a comment or an email.)


### why use viscous drag ?

What follows may be uncomfortable to read. Feel free to skip it. I tried to write it as simply as possible. (If the explanation is inaccurate, I would appreciate it if you let me know by comment or email.)

By now you understand that both acceleration and friction exist. From here on I will use the word friction interchangeably with drag; you can take them to mean the same thing.  This part explains the kinds of drag. There are many kinds of drag in the world: dry friction, viscous drag, turbulent drag .. and so on. The drag we use here is viscous drag, the drag proportional to v. Then the following question may come up.

> Why did it have to be viscous drag? Can't we use dry friction or turbulent drag?

![Gravity, normal force and friction on a block on a slope; above 26.6° the friction reaches its limit and the block slides](figure:optim/dry-friction "Free body diagram of a block with dry friction, computed for μ = 0.5.")

Briefly, dry friction means that a fixed force is applied. For example, an object of mass m standing on a slope receives friction proportional to gravity (a constant). 

With viscous drag, a drag (force) proportional to the velocity is applied. With turbulent drag, a drag (force) proportional to the square of the velocity (square of v) is applied.

$$
v := v - c
$$

Since dry friction always applies a fixed force to the particle, the particle's velocity will become 0 before it reaches a local minima in $$\theta$$. 

When viscous drag acts, the speed is formulated as $$v(t) = \frac{(\rho - \rho_0)\,V\,g}{b}\left(1 - e^{-b\,t/m}\right)$$.

When turbulent drag acts (free fall), the speed is formulated as $$v(t) = \sqrt{\frac{2mg}{\rho A C_d}} \tanh\left(t \sqrt{\frac{g \rho C_d A}{2m}}\right)$$.

![Speed of falling bodies over time: with drag in v and with drag in v² both reach a terminal velocity](figure:optim/drag-speed "The two formulas above, divided by the terminal velocity. The unit of time is arbitrary.")


![Paths of three bodies thrown at the same speed and angle: without drag, with drag in v² and with drag in v](figure:optim/drag-throw "Redrawn after [Wikipedia](https://en.wikipedia.org/wiki/Drag_%28physics%29). The equations of motion are solved for drag constants of our own choice.")

The top figure is the time/velocity graph of turbulent drag, and the graph below shows the height/distance graph of viscous drag. I brought in these pictures for a conceptual understanding rather than a precise explanation. Assuming that only the drag acts in each case, we can see that with turbulent drag the velocity stays constant, while with viscous drag, in stroke motion, the object rises to a certain height where the velocity becomes 0 and then comes back down.

To sum up, dry friction reduces the velocity so drastically that we may fail to reach a local minima. With turbulent drag the velocity never becomes 0, so when acceleration (gradient) is added to it, it will always move away from the starting point forever at a rate of $$ O( \log t) $$. Viscous drag resolves these two extremes: it is not as strong as dry friction, so we can reach a local minima, and if the direction of the gradient is not the minimizing direction, the velocity can be reduced.

## implementation in deep learning

![With β = 0.98, V starts at 0 and is too low at first; divided by 1 − βᵗ it starts near the temperatures](figure:optim/bias-correction "Redrawn after the [Deep Learning Specialization](https://www.coursera.org/learn/deep-neural-network/home/welcome). The temperatures are synthetic; the averages are really computed from them.")

If you apply the formula above as is in an actual implementation, the values come out much smaller than expected in the beginning, because it starts from the initialization $$ V_0 = 0$$. So we scale by dividing by $$ 1 \over 1 - {\beta}^t $$. As t gets larger, the scaling factor approaches 1. This is because the weighted average reflects the latest $$1 \over {1-\beta} $$ data points.

### memory efficient

You can also use gradient descent to reflect the latest data as momentum does. For example, if $$\beta$$ is 0.99, you keep the gradients for 100 data points in memory.  Momentum, however, solves this with 1 line of code. Statistics is not essential, but I felt that it can be a good tool for refining algorithms.

## Reference

[1] [Improving Deep Neural Networks: Hyperparameter Tuning, Regularization and Optimization - Home | Coursera](https://www.coursera.org/learn/deep-neural-network/home/welcome)

[2] [deeplearningbook optimization](https://www.deeplearningbook.org/contents/optimization.html)

[3] [Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow: Concepts, Tools, and Techniques to Build Intelligent Systems: Géron, Aurélien: 9781492032649: Amazon.com: Books](https://www.amazon.com/Hands-Machine-Learning-Scikit-Learn-TensorFlow/dp/1492032646)

[4] [Drag (physics) - Wikipedia](https://en.wikipedia.org/wiki/Drag_(physics))


## Comments

1 . Friction is a force. That is, F = ma. Acceleration is the change in velocity. Therefore it is ((1-$$\beta$$)v).
