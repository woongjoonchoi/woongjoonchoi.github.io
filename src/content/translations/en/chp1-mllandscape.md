---
title: 'CHP1: ML Landscape'
description: 'Hands-On Machine Learning, chapter 1'
---

## Overview


![img](https://www.coursehero.com/thumb/98/25/9825575fc357c78fa33b0c783b851da1ce7dfe04_180.jpg)

In this post I study chapter 1 of O'Reilly's Hands-On Machine Learning and organize what I learned. I am writing it as an archive, so the wording and explanations may be lacking. I write by organizing things myself first, then going back to the book and filling in what is missing. Feedback on anything that falls short is welcome.

## What is ML?

In the first chapter of this book, the author asks this question. ***<u>What is ML?</u>*** At first I answered it myself: ML is ***<u>training a machine through an algorithm</u>***. The author's answer was similar but a little different.

> ***<u>Machine Learning is about the building system that can learn from data.</u>***

It is the same as my answer in that something learns, but my answer makes no mention of ***<u>data</u>***. The definitions the author quotes are as follows.

> ***<u>[Machine Learning is the] field of study that gives computers the ability to learn without being explicitly programmed.</u>*** —Arthur Samuel, 1959
>
> ***<u>A computer program is said to learn from experience E with respect to some task T and some performance measure P, if its performance on T, as measured by P, improves with experience E.</u>*** —Tom Mitchell, 1997

The learning process matters too, but it does not work ***<u>if there is nothing to learn from</u>***. That said, ***<u>simply downloading data from Wikipedia is not enough either.</u>***

## Why use ML?

This time I answered well on my own why we use ML. ***<u>It is because ML can solve, relatively efficiently, complex problems that traditional rule-based algorithms cannot.</u>***


The book uses a spam filter as its example.

![A loop of studying the problem, writing rules, evaluating and analyzing errors, with a list of hand-written spam rules that keeps growing](figure:ml/traditional-approach "The traditional, rule-based approach. The messages are made up. Redrawn after Hands-On Machine Learning, chapter 1.")

The picture above is a diagram of how a spam filter is built in the traditional rule-based way. For example, suppose we wrote logic that treats a message as spam if it starts with a phrase like "Hello, dear customer". Then the next one may arrive as something like "He7llo7, de7ar custo-mer". Actually, this much could probably be covered with regular expressions or a trie structure (I am not sure whether regular expressions are built with tries..). These days they come in forms like "★★★★★★★★ ...", "[Sent from web]", "[International message]" and so on, and ***<u>rewriting the logic every time</u>*** is inefficient.

If we use ML for the spam filter, it can classify these automatically.

![A loop in which data trains a model that is then evaluated, and the weight of each word changing as more mails are added](figure:ml/ml-approach "The ML approach. The mails are made up; the weights are really computed with naive Bayes. Redrawn after Hands-On Machine Learning, chapter 1.")


![New mails after launch are added to the data, and the weight of a new word rises with every round of training](figure:ml/adapt-to-change "Training again on new data adapts the filter to change. The mails are made up; the weights are really computed with naive Bayes. Redrawn after Hands-On Machine Learning, chapter 1.")


With an ML algorithm, we learn a function that classifies spam mail. Through the evaluation step, when a new type of spam comes in, it is trained again.
![People inspect the weights of a model trained on a lot of data and find the patterns of spam](figure:ml/humans-learn "ML can help people learn. The mails are made up; the weights are really computed with naive Bayes. Redrawn after Hands-On Machine Learning, chapter 1.")

If this ML learns from ***<u>an enormous amount of data</u>***, it can also classify unexpected or new types of spam patterns as spam. Digging into these patterns helps people gain more insight into the problem. This process is called ***<u>data mining</u>***.


## Examples of ML

The book gives many examples. I will not write them all down, only the ones that look fun or interest me.

> Analyzing images of products on a production line to automatically classify them This is image classification, typically performed using convolutional neural networks (CNNs; see Chapter 14).
>
> Detecting tumors in brain scans This is semantic segmentation, where each pixel in the image is classified (as we want to determine the exact location and shape of tumors), typically using CNNs as well
>
> Automatically flagging offensive comments on discussion forums This is also text classification, using the same NLP tools.
>
> Summarizing long documents automatically This is a branch of NLP called text summarization, again using the same tools.
>
> Making your app react to voice commands This is speech recognition, which requires processing audio samples: since they are long and complex sequences, they are typically processed using RNNs, CNNs, or Transformers (see Chapters 15 and 16).
>
> Representing a complex, high-dimensional dataset in a clear and insightful diagram This is data visualization, often involving dimensionality reduction techniques (see Chapter 8).
>
> Building an intelligent bot for a game This is often tackled using Reinforcement Learning (RL; see Chapter 18), which is a branch of Machine Learning that trains agents (such as bots) to pick the actions that will maximize their rewards over time (e.g., a bot may get a reward every time the player loses some life points), within a given environment (such as the game). The famous AlphaGo program that beat the world champion at the game of Go was built using RL.

If I want to do all of these, I had better not waste any time.

## Types of ML

ML is generally said to be categorized by the following criteria.

> 1. Human Supervised vs Unsupervised
>
>    I think of this as the difference between whether or not a person provides the desired solution.
>
> 2. online versus batch
>
>    Here online means mini-batch, but I don't know why online is called mini-batch. If you know the reason, please tell me.
>
> 3. instance-based vs model-based
>
>    This is the difference between predicting by measuring similarity to the data you already have, and building a model that learns from the given data.


### Supervised Learning

![Mails labelled spam or not spam teach the model a weight per word, and the model predicts the label of a new mail](figure:ml/labelled-training-set "Supervised learning with a labelled training set. The mails are made up; the weights are really computed with naive Bayes. Redrawn after Hands-On Machine Learning, chapter 1.")

Supervised learning is a model that, ***<u>given data and a desired solution called the target (label)</u>***, minimizes the difference given by the loss function.

Representative examples are ***<u>classification and regression</u>***.

Other examples are:

> k-Nearest
>
> Linear Regression
>
> Logistic Regression
>
> SVM
>
> Decision Trees and Random Forests
>
> Neural Networks

Of course, a neural network can also be a model for ***<u>unsupervised learning</u>***.


### Unsupervised Learning

These are models that divide data into groups. The difference from supervised learning is that they ***<u>learn from unlabeled data, with no solution (label) given</u>***.

Here are representative examples.


> Clustering
>
> - K-means
> - DBSCAN
> - HCA
>
> Anomaly detection and novelty detection
>
> - One-class SVM
> - Isolation Forest
>
> Visualization and dimensionality reduction
>
> - PCA
> - Kernel PCA
> - Locally Linear Embedding
> - t-Distributed Stochastic Neighbor Embedding(t-SNE)
>
> Association rule learning
>
> - Apriori
> - Eclat

Among these, I am interested in visualization and dimensionality reduction.


![image](https://user-images.githubusercontent.com/50165842/143244495-e8c01f91-8d6e-4222-a3e8-be2642251e4c.png)

This was the first time I learned that visualization also falls under unsupervised learning.


### Semi-supervised Learning

There can be situations where only some of the data is labeled. But ***<u>labeling all of the data costs a lot of money</u>***. So using the similarity to a few labeled examples to do the labeling is called semi-supervised learning.

![Scatter plot in which seven labelled points pass their label on to unlabelled neighbours, so that a new point is classified as a triangle](figure:ml/semi-supervised "Semi-supervised learning. The points are made up; the labels are really passed on from nearest neighbour to nearest neighbour. Redrawn after Hands-On Machine Learning, chapter 1.")

A very famous real-life example is Google Photos. Google Photos


### Reinforcement Learning

Reinforcement learning is a somewhat different kind. In reinforcement learning ***<u>there is a context (environment), and within this context an agent takes actions</u>***. It then receives a reward (***<u>the reward can be negative, in which case it acts as a penalty</u>***), and reinforcement learning is the method of training the agent to act so that this ***<u>reward is maximized</u>***.

![An agent between fire and water updates the values of its actions from penalties and rewards until it always goes to the water](figure:ml/reinforcement-learning "Reinforcement learning. The ±50 is made up; the action values are really computed with Q-learning. Redrawn after Hands-On Machine Learning, chapter 1.")

A famous example is DeepMind's AlphaGo.


## Batch and Online Learning

This perspective determines the learning method by whether or not we train ***<u>incrementally</u>***.

### Batch Learning

Batch learning ***<u>trains on the data all at once</u>***. This has the drawback that ***<u>training is very slow</u>***. So it is not suitable when rapid change is needed. It is also called offline learning.

### Online Learning


![Mini-batches keep arriving after launch, and the line of the model follows the changing data](figure:ml/online-learning "Online learning. The data is made up; the line is really trained with gradient descent. Redrawn after Hands-On Machine Learning, chapter 1.")

Unlike batch learning, online learning trains ***<u>incrementally</u>***. It suits a data flow that keeps coming in. One of the important parameters here, which determines ***<u>how quickly it adapts to change</u>***, is the ***<u>learning rate</u>***. The drawback is that it is easily ***<u>affected by bad data</u>***. If a mini-batch is bad data, the model will easily be influenced by it. It is also called out-of-core learning.


## Model based and instance based

What separates these two is the difference in ***<u>how they generalize</u>***.

### instance based

![Scatter plot in which a circle around a new point grows until it holds the three nearest examples, whose majority gives the class](figure:ml/instance-based "Instance-based learning with k = 3. The points are made up. Redrawn after Hands-On Machine Learning, chapter 1.")

The model generalizes by measuring ***<u>similarity</u>*** against the given data.

### model based

![Scatter plot in which a curve is trained to separate triangles from squares, and the side on which a new point falls gives its class](figure:ml/model-based "Model-based learning. The points are made up; the curve is really trained. Redrawn after Hands-On Machine Learning, chapter 1.")

It generalizes by ***<u>fitting a model</u>*** to the given data.

## ML challenges

### Insufficient quantity of training data

![Line chart: as the corpus grows from 0.3 million to a billion words, the test accuracy of all four algorithms rises above 0.94](figure:ml/accuracy-by-corpus-size "Amount of data and accuracy. The values are approximate, read off the figure of Banko and Brill (2001).")

It has been found empirically that a difference in the amount of data leads to a difference in performance. The picture above shows ***<u>the relationship between the amount of data and the algorithm</u>*** for a complex NLP problem. It was presented in a 2001 paper by Microsoft researchers Michele Banko and Eric Brill. Here the authors say

> 'We should consider carefully the tradeoff between collecting a huge amount of data and developing algorithms.'

### Nonrepresentative Training Data

If the training data ***<u>cannot represent the instances that will come in later</u>***, the model has not generalized well.

There is a famous example of this called sampling bias.

In the 1936 US presidential election, the Literary Digest ran a poll. The poll predicted that Landon would get 57 percent of the vote. In reality, however, Roosevelt got 62 percent of the vote.

The causes were as follows.

> The Literary Digest collected addresses from telephone books, magazine subscribers, club memberships and so on. This mostly gathered the numbers of wealthy people, who are Republican(?) (they prefer Landon).
>
> People at those addresses responded at a rate of 25 percent, which excluded people who were not interested in politics, people who disliked the Literary Digest, and other important groups.

### Poor Quality of data

If the data contains noise and errors, it will be hard to generalize a model with it.

### Irrelevant Features

Irrelevant features are processed through a step called feature engineering.

> Feature Selection - select useful features.
>
> Feature Extraction - combine features to create useful features.


### Overfitting

Being excessively generalized to the training set is called overfitting. There are several ways to prevent it.

> Use a less complex model.
>
> Collect more training data.
>
> Reduce the noise in the training data.
>
> Use regularization. For example, when there are 2 free parameters, let only one of them vary freely.

### Underfitting

Not generalizing well to the training data is called underfitting.

> Use a more complex model.
>
> Feed good features.
>
> Reduce the regularization parameter.

## Test and Validation


### Hyperparameter search and model selection

It is important to check whether the model has generalized well. So ***<u>splitting the data into train and test</u>*** is a good method. However, because we measure on the test set every time and tune the hyperparameters to fit the test set well, the model ends up ***<u>generalized to one particular set of data</u>***. The solution in this case is to set aside a separate ***<u>validation set</u>***. We train with many hyperparameters and pick ***<u>the hyperparameters that perform best on validation</u>***. Then we ***<u>train again on the full dataset, with validation and train combined</u>***. If the validation set is small, ***<u>cross-validation</u>***, which uses several validation sets, can be a solution.


### Data mismatch

Sometimes the training data was easy to obtain, but it is ***<u>not representative of the data</u>*** we actually see in production. For example, suppose we are building a flower detection model for smartphones, the training data is collected by web crawling, and the validation data uses photos taken with a smartphone. The most important thing is that the validation and test datasets must be representative datasets, actually taken with a smartphone. (There must be no duplicates between these 2 datasets.)

Now, if overfitting occurs here, there are 2 possible reasons.

> 1. The model overfit the training data.
> 2. The training data does not represent the validation data well (not representative).

One solution is to split the training data into train and train-dev. The model is trained only on train, and train-dev is used for evaluation.

> 1. If the model overfit on training and performance on train-dev was poor, it has overfit the training data.
> 2. If the model overfit on training but performance on train-dev was good, the problem may come from the distributions of train and the dev/test sets being different.

In case 1, as we saw above, we can use a less complex model, remove noise from the data, or use regularization.

In case 2, we need to preprocess the data so that training represents test and dev well, and retrain the model.

###
