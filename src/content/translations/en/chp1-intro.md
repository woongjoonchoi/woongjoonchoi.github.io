---
title: 'Intro, polynomial curve'
description: 'Pattern Recognition and Machine Learning'
---

With the book Pattern Recognition and Machine Learning, I am going to try to broaden my deep learning knowledge, which is at a high level, and look at it from a lower level. I wrote this blog post after studying the book, reviewing it, and closing it. For the parts I missed, I looked at the book and added them.


## digit classifier

![A handwritten digit is drawn on 28 × 28 pixels and read row by row into a vector of 784 numbers](figure:regression/handwritten-digits "How a handwritten digit becomes the input vector of a classifier. The digits are our own examples.")

The book starts with the example of a handwritten digit classifier. There are 28 X 28 hand-written digits. These digits can be written as $${X_1, X_2 ,... X_n}$$ . They go through a ***training*** stage and are then ***compared*** with the test set. In doing so, the model achieves ***generalization***. This generalization is the purpose of training.

### preprocess

Before training, the input data goes through a transform stage called pre-process. For the digits, for example, pre-processing turns the features of one scale into a fixed size. Because the ***<u>variety in the position and size of the digits is reduced</u>***, the pattern recognition algorithm can ***<u>classify digits of different classes relatively easily</u>***. This is also called feature selection. One thing to be careful about is that the test data must be pre-processed in the same way as the train data.

Pre-processing also increases ***<u>computation speed</u>***. For example, consider the scenario of finding faces in a high-resolution video stream. If we apply the detection algorithm directly to the stream images without processing them, it will take considerable computing power. Instead, since the goal is to find where the face is, we find information that is useful for telling a face from a non-face (e.g. replacing a group of pixels with its average value, a kind of dimension reduction). If we apply the detection algorithm to the features we found, we can identify faces relatively quickly. 


However, if there was important information in what we considered not useful, performance will drop.

## machine learning

The book introduces these as types of pattern recognition, but I will treat them as types of machine learning here.

### supervised learning

Supervised learning refers to problems where ***<u>data is given together with labels (the desired solution)</u>***. Predicting a ***<u>finite number of discrete categorical values</u>*** is called ***<u>classification</u>***, and predicting ***<u>one or more continuous values</u>*** is called ***<u>regression</u>***.

### unsupervised learning

Unsupervised learning is the way of learning when ***<u>data is given without target values (labels)</u>***. Given data, unsupervised learning can ***<u>group the data by similarity</u>***. This is called ***<u>clustering</u>***. Given data, it can also ***<u>determine the distribution of the data</u>***. This is called ***<u>density estimation</u>***. It can also ***<u>project high-dimension data to two or three dimensions</u>*** for ***<u>visualization</u>***.

### reinforcement learning

There is an environment and an agent, and the problem is for the ***<u>agent to take actions according to the given situation (environment)</u>*** and ***<u>maximize the reward it gets as a result</u>***. ***<u>Unlike supervised learning, this algorithm is not given an optimal solution. It finds the optimal solution through trial and error.</u>*** 

#### exploitation vs exploration

***<u>Reinforcement learning is a trade-off between exploitation and exploration</u>***. You can think of ***<u>exploration as trying new actions to find out how effective they are</u>***, and of ***<u>exploitation as taking the action known to give the highest reward</u>***. Leaning toward only one of the two does not give good results.


## What the book will cover

The book says that it will go on to look at simple examples like this one (digits) from the viewpoint of more complex models. It also says that it will cover the important tools: information theory, probability theory, and decision theory.

## example:polynomial curve

![The curve sin(2πx) and ten training points made by adding noise to it](figure:regression/sine-data "The data of PRML, Figure 1.2.")

Let us start with a simple regression problem. It is a model that predicts synthetically generated data. The book says it chose this because we know the process that generates the data, so we can compare it with the model we are going to learn. You can simply see it as a model that predicts $$\sin(2\pi x)$$ .


### suppose

Suppose there are N observation samples. The N observations x are defined like this: $$ X \equiv (X_1,X_2,....X_N)^T $$ . The target values t that go with them are defined as follows: $$ t \equiv (t_1,t_2,....t_N)^T$$ 

### goal

Let us define the model as follows. $$y(x,w) = w_0 + w_1x + w_2x^2 + .... w_MX^M = \sum_{j=1}^M w_jx^j$$

Our goal is to train the model on the given training data and predict $$\hat{t}$$ for $$\hat{x}$$ that will come in later.

The model above is a linear model, which will be covered in Chapters 3 and 4.

### Error function

We have to define an error function for the above. 

$$
E(w) = 1/2 \sum_{j=1}^N (y(x_j,w) - t_j)
$$


![The vertical distances between data and model drawn as squares, whose total E(w) shrinks as the curve moves](figure:regression/sum-of-squares "The idea of PRML, Figure 1.3, computed for a cubic and the data of Figure 1.2.")

The picture above is the geometric representation of this sum-of-squares error.

To solve our problem, we find the solution $$w^*$$ that minimizes $$E(w)$$ . The final prediction model is then $$y(x,w^*)$$ . 

### M=1,2...,9

![Polynomials of order 0, 1, 3 and 9 fitted to the same ten points](figure:regression/polynomial-orders "PRML, Figure 1.4, recomputed from the same data.")

The model seems to fit best when M=3. When M=9, we also get a model that passes through every data point. That is, when M=9, $$E(w^*) = 0$$ . However, the model oscillates severely between the data points. This is called overfitting. 

Sometimes, when the sizes of the data differ, using RMSE to compare them on the same scale or standard can be a good choice.

It is defined as $$RMSE = \sqrt{E(w_*)/N} $$ . 

![Training and test error for each order M. At M = 9 the training error is 0 and the test error jumps](figure:regression/rms-by-order "The experiment of PRML, Figure 1.5. The training data is that of the book, the 100 test points are our own. RMS as defined above.")


If we plot the RMSE, we can see that the test error increases sharply from M=9. 


|  | $$M=0$$ | $$M=1$$ | $$M=3$$ | $$M=9$$ |
| :--- | ---: | ---: | ---: | ---: |
| $$w_0^*$$ | 0.19 | 0.82 | 0.31 | 0.35 |
| $$w_1^*$$ |  | -1.27 | 7.99 | 232.37 |
| $$w_2^*$$ |  |  | -25.43 | -5321.83 |
| $$w_3^*$$ |  |  | 17.37 | 48568.31 |
| $$w_4^*$$ |  |  |  | -231639.30 |
| $$w_5^*$$ |  |  |  | 640042.26 |
| $$w_6^*$$ |  |  |  | -1061800.52 |
| $$w_7^*$$ |  |  |  | 1042400.18 |
| $$w_8^*$$ |  |  |  | -557682.99 |
| $$w_9^*$$ |  |  |  | 125201.43 |


From the table above, we can see that the absolute values of $$w^*$$ get larger as M increases.

### sample size and model complexity

![A polynomial of order 9 fitted to 10 up to 100 points gets closer and closer to sin(2πx)](figure:regression/data-size "The experiment of PRML, Figure 1.6. The first ten points are those of the book, the others are our own sample.")

An interesting fact shows up here: the oscillation decreases as the size of the data changes. Still, it is inefficient to adjust the complexity of the model every time the data size changes. One way to control the complexity of a model is to reduce the number of parameters. The number of parameters is not an essential factor in determining model complexity. The book says this is covered in detail in Chp 3.

Rather than doing that, we can use a bayesian approach or maximum likelihood to find the number of parameters needed to represent the data.


But here we will solve this in a different way.

To reduce the complexity of the model, we can use a regularization technique. Among these, let us use l2 regularization.

We redefine the error.  

$$
E(w^*) + {\lambda \over 2 }\begin{Vmatrix} w \end{Vmatrix} ^{2}
$$

$$
\begin{Vmatrix} w \end{Vmatrix} ^{2}  =   w^Tw = w_0^2 + w_1^2 + .. w_M^2
$$

The coefficient $$w_0$$ is often left out of the regularization term. The book says this is because, if it is included, the result changes depending on the range of the target. (I am not sure about this.) It can also be included, but then it is said to have its own regularization coefficient. (This is supposed to be covered in detail in chp 5.5.1.) 

![As λ grows, the coefficients of the order-9 polynomial shrink and the curve becomes smooth, until at ln λ = 0 it no longer follows the data](figure:regression/regularization "Computed with the formula above for a range of λ, including the two values of PRML, Figure 1.7. At the same λ, the coefficients differ from the table of the book.")

The graph above shows the complexity of the model for different values of lambda.


|  | $$\ln\lambda=-\infty$$ | $$\ln\lambda=-18$$ | $$\ln\lambda=0$$ |
| :--- | ---: | ---: | ---: |
| $$w_0^*$$ | 0.35 | 0.35 | 0.13 |
| $$w_1^*$$ | 232.37 | 4.74 | -0.05 |
| $$w_2^*$$ | -5321.83 | -0.77 | -0.06 |
| $$w_3^*$$ | 48568.31 | -31.97 | -0.05 |
| $$w_4^*$$ | -231639.30 | -3.89 | -0.03 |
| $$w_5^*$$ | 640042.26 | 55.28 | -0.02 |
| $$w_6^*$$ | -1061800.52 | 41.32 | -0.01 |
| $$w_7^*$$ | 1042400.18 | -45.95 | -0.00 |
| $$w_8^*$$ | -557682.99 | -91.53 | 0.00 |
| $$w_9^*$$ | 125201.43 | 72.68 | 0.01 |


The table above shows that the range of the absolute values of the coefficients $$w^*$$ changes with the value of lambda. 

## Wrapping up

The book says that this complexity issue is covered in more detail later, in chp1.3. Here we handled it in a simple way, but we need to be able to find and use the method that suits each situation. In the case above, we can say that the complexity was measured by splitting the train data into a train set and a valid (hold-out) set.
