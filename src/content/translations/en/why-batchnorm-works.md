---
title: 'Why Batch Norm Works'
description: 'Batch Norm why'
---

I wrote this post after taking the batch norm lecture on Coursera. Rather than summarizing the lecture as it is, I have put it in my own words.


## Why batch norm works

In the last post, I wrote about how to implement Batch Norm and which learnable parameters to set. In this post, I will look at why batch norm works from a lower level.

## Covariance shift

![image](https://user-images.githubusercontent.com/50165842/145677607-cca1342b-037f-4857-8cf5-e592cd38d6b8.png)


Suppose we are building an 'image classification' model that classifies cats. Our train dataset contains only pictures of black cats. 

![image](https://user-images.githubusercontent.com/50165842/145677619-f0fcd942-ff8d-4518-b5a4-1789736b05a8.png)

The test dataset, however, contains pictures of colorful cats. 

![A straight boundary learned on one region of the inputs fails on test data with another distribution, although the true rule is the same](figure:optim/covariate-shift "Logistic regression, really trained on made-up data.")

Even if the model works well on train, it is likely not to work well on test. ***<u>Because the distribution of the data is different, it is likely to classify poorly on test.</u>*** In that case we may have to train the model again from scratch. We will have to retrain it even if the ground truth has not changed. ***<u>This difference in distribution is called covariance shift.</u>***

## Batch Norm In Neural Net

![A neural network whose first two layers are covered; the later layers learn with the output of layer 2 as a fixed input](figure:optim/later-layers "A small tanh network, really trained on 24 examples. Only the last three layers are trained here.")

There is $$ a^{[2]} $$, the output of the second hidden layer. ***<u>From the point of view of the 3rd, 4th, and 5th hidden layers as a whole,</u>*** ***<u>the parameters of the following hidden layers are updated so that they generalize well to the input</u>*** $$ a^{[2]} $$ .

![When the first layers learn as well, the distribution of the output of layer 2 keeps moving; normalized, it keeps mean 0 and variance 1](figure:optim/shifting-input "A small tanh network, really trained on 24 examples. γ and β are the α and β of the text; their values at the end are examples.")

But training the first and second hidden layers updates their parameters. In other words, ***<u>the distribution of</u>*** $$ a^{[2]} $$ ***<u>changes every time, so from the point of view of the whole Neural Net, it tries to generalize to a new input every time.</u>*** That is, covariance shift occurs. So we use batch norm to unify the mean and variance, which helps the network converge faster. To repeat once more, the mean and variance do not always follow N(0,1) after normalization. Using the learnable parameters $$ \alpha , \beta $$ , the mean and variance are also updated to values that generalize well.


## What Batch Norm essentially does

Batch Norm essentially reduces the amount of change coming from w2 and b2. By setting $$ \alpha 2 , \beta 2$$ , it ***<u>limits the range of</u>*** $$ a^{[2]} $$ . Limiting the range that $$ a^{[2]} $$ can move in lets us train the Neural Net more stably. ***<u>In other words, it reduces the amount by which the distribution shifts. We can see it as the earlier hidden layers reducing the amount that the later hidden layers have to learn.</u>*** Put another way, w3 and b3 ***<u>learn from</u>*** $$ a^{[2]} $$ ***<u>independently of the other layers. It is independent from the point of view of the other layers too.</u>*** As a result, the network converges faster. Without Batch Norm the network does not converge well, so one might think of it as a parameter that affects performance. But looking at it more precisely, I personally think it is fine to say that our patience does not last until the performance comes out. 

## Unexpected regularization

Applying Batch Norm in a Neural Net also applies an unintended regularization. Batch Norm is, literally, a method that computes the gradient on a mini-batch and then updates the mean and variance. ***<u>But since it is a mini-batch and not the whole data, a little noise is added to the mean and variance compared with the mean and variance of the whole data</u>***. Since a little noise is added to the mean and variance of the whole train Dataset, the model does not overfit, and we get a regularization effect. It is similar to how dropout regularizes by adding a little noise to the hidden layer output every time. ***<u>But be careful: this is, literally, unexpected regularization, so batch norm should not be used for the purpose of regularization.</u>***
