---
title: 'How Should We Interpret Train, Dev, and Test Error?'
description: 'ML Project structuring'
---

Say we have decided to use a Machine Learning model in a project. Then, while developing the model, it becomes important which model we pick, how we augment the data, which algorithm we use, and so on. To make good choices here, we have to judge whether the model is overfitting or whether its variance is high. Professor Andrew's DeepLearning Specialization covers this, and I have organized it here.  

# What should we do once we have checked the error-rate?
We will log the error-rate for train, dev, and test. To decide what to do with these logged values, we need to define a few terms.  

## Term
Here I define the terms human-level performance and avoidable bias and explain them briefly.

### Human-level performance
![Over time the accuracy of a model rises fast up to human-level performance and then slowly approaches the Bayes optimal error](figure:optim/human-level "The curve illustrates the idea; it is not a measurement.")

Over time, the performance of Machine Learning has come to exceed human ability. But it never reaches the theoretical best performance; it only keeps getting closer to it. The theoretical best is called the Bayes optimal error, and human ability is called human level performance. The Bayes error is the theoretical limit. It can be calculated, but depending on the conditions the calculation is very complex, and a numerical approximation may be the best we can do. In other words, ***we cannot always know the exact Bayes error.*** Human level performance cannot exceed the Bayes error, but it is quite close to it. So we regard human level performance as an approximation of the Bayes error and use it in place of the Bayes error. 

In machine learning, we can raise the performance of a model quickly until it reaches human level performance. This is because we can set the bias and variance, so we know clearly what goal to aim for. Once the model exceeds human level performance, however, it becomes hard to raise the performance further. Since we cannot know the exact Bayes error, we cannot set the target precisely. In particular, models that use **Structured Data**, such as Online Ads, Recommendation, and Loan Approval, are known to have already surpassed humans. In that case we have to come up with methods other than those based on bias and variance. In **natural perception**, on the other hand, such as vision, hearing, and thinking, deep learning has not yet caught up with humans. So it is important to know the human-level performance.  

### Avoidable bias
Avoidable bias is the **difference between the Bayes error approximation and the training error**. Here, the approximation is the human level performance. We take this avoidable bias as the bias, take the difference between human level performance and the dev error as the variance,
and build a strategy for raising the performance of the model. Since avoidable bias must be 0 or more, this implies that human level performance is the upper bound of the training error.  

## bias reduction or variance reduction ?
  
|error type|Approach|
|-------------|-----------------------------------------|
|High Avoidable Bias| - Train Bigger Model  <br/> - Train Longer  <br/> - Better Optimization Algorithm  <br/> - Architecture,hyperparameter search|
|High Variance| - More Data <br/> - regularization <br/> - Architecture,hyperparameter search|  

High avoidable bias means that the model has not learned the training data well, so we can use a model with more parameters, train longer, or use a different optimization algorithm.
High variance means that the model has failed to generalize, so we can collect more data or use a regularization technique.  

# Let us analyze the errors
The error-rate has told us whether we have a bias problem or a variance problem. Now we need to analyze what the errors actually are and build a concrete strategy. 

## error-label check
A person can look at the errors in dev, test, and train to get concrete insight. For example, for a multi classifier that classifies animals, we can inspect how examples were misclassified in the following way.  

|Image|Dog|Cat|....|Comments|
|-------------|-------------|-------------|-------------|-------------|
|1| |$$\checkmark$$ | |Pitbull|
|2|$$\checkmark$$ | | |Lion|
|...| | | | | 

While checking, we may find that some examples are labeled wrong. In this case, it is said to be good to mark them separately as a miss label.  

|Image|Dog|Cat|....|miss label|Comments|
|-------------|-------------|-------------|-------------|-------------|-------------|
|1| |$$\checkmark$$ | ||Pitbull|
|2|$$\checkmark$$ | | ||Lion|
|3| | | | $$\checkmark$$|miss labeling|
|...| | | | ||    

Once this analysis gives us some insight, we should not jump straight into improving performance. Fixing everything just because a particular error or mislabeling showed up is not always the right answer. For example, say 10 examples of misclassified dogs came up, and we started designing the algorithm to classify dogs well. If these examples make up only 1 percent of all the errors, this will bring only a tiny improvement. Or say we spent resources correcting examples because their labels were wrong. If their share is only about 2 percent, this will not bring a big improvement either.
If a particular kind of example or miss labeling accounts for 30%~40% of the errors, fixing it will show a meaningful improvement.
There are a few tips for inspecting error labels.  

When a person checks and corrects error labels, the process applied to the dev set must also be applied to the test set. We evaluate a machine learning model expecting the dev and test data to come from the same distribution. So if the model generalizes on dev, it should generalize on test as well. Since dev and test must have the same distribution, if we fixed labels in dev, we fix them in test too.  

When checking errors, it also helps to look at the examples the model got right, because the model may have got them right by luck. If we check only the wrong examples, the error estimate of the model may be overestimated. But the better the model performs, the harder this is to do. For example, if the accuracy of the model is 98 percent and the error rate is 2 percent, looking at 98 percent of the data takes a lot of resources. 

In principle we should check the errors in the training data, but it is much larger than dev and test, so this takes a great deal of resources. Deep learning algorithms are robust to random errors, so they will hardly be affected by random errors in the training data. 

## Build System First
When actually working on an ML project, it is said to be more important to build a system that improves the performance of the model through bias and variance than to focus on error analysis. Error analysis and distribution differences can be dealt with after that. Implementing a system that improves model performance is said to be far more important at first.  

## Mismatched data distribution
Going through the Error Analysis above, we may find that the problem is not a particular label or mislabeling. It may be a variance problem that comes from the difference in distribution between train and dev, test. 

### Distribution Equality
For example, say we are developing an ML application that runs in a mobile app. We collected about 200,000 examples of Train Data from the web, and for dev and test we used 10,000 examples collected from the mobile app, 5,000 each. In this case the difference in distribution between train and dev, test can cause problems. Image data from the web has good quality, but image data from the mobile app may not.  

One thing we can do is simply shuffle the train, dev, and test data so that they have the same distribution. But then mobile data makes up only about 4.7 percent of this new data. The distribution we want the ML model to learn is the mobile distribution, yet the model is targeting a completely different distribution.
Instead, we can set dev and test to about 2,500 each and include the other 5,000 in train, which brings the distribution of train closer to that of dev and test. Even so, the distributions of train and dev, test are still different. 

Which method to apply depends on the situation of the team, the constraints of the project, and so on, so I think there is no single right answer. Professor Andrew, however, says that the latter will work better in the long run.   

### Data Augmentation and Collect Data
Getting more data can also be a good method. Here we consider data augmentation and collecting data.
Collecting data is, literally, gathering additional data. If train lacks data from mobile, we can collect more mobile data and include it in the train data.
Data Augmentation is synthesizing new data from the data we already have. For example, we can combine a human voice with car noise to make the voice of a person speaking in a car. Or we can generate new car pictures from existing car pictures. But there is something to watch out for in data augmentation. **If we augment from a small amount of data, train may still be a small subset of the sample space.** Suppose we have about 10,000 hours of car noise and 1,000,000 hours of human voice. One thing we can do is repeat the car noise 100 times and combine it with the human voice. To the human ear it all sounds like different noise data, but to a computer it may all look like the same noise data. Likewise, if we make new car images from 20 car images, they may look different to the human eye but be the same car images to a computer. If the model learns only a small subset, it will overfit to a part of the sample space.  
### Train-dev 
We may not know whether the train data and the dev, test data come from different distributions. In that case we can find out by making a new data set called train-dev. Since train-dev is sampled at random from the train data, train-dev and train have the same distribution. So we can judge whether the model predicts well on unseen data. 

# Decision Making in General Format
  
|Error Type|Compare|
|-------------|-----------|
|high avoidable bias|human-level vs train error|
|high variance|train error vs train-dev error|
|data mismatch|train-dev error vs dev/test error|  

The difference from the train-dev error has been added to the decision strategy written above. Checking whether the algorithm generalizes well by comparing with train-dev, rather than with dev and test, can be seen as a more general form of decision making. 


# Conclusion 

When an ML project team wants to raise the performance of a new ML model, we can say it follows this order.

1. Build a system that lets us apply an approach according to the bias and variance values.
2. After building the system, use error analysis to check whether there is a distribution mismatch.
3. If it is not a distribution mismatch, give priority to the error cases with the highest share.


# Reference 

[DeepLearning Specialization](https://www.coursera.org/learn/machine-learning-projects/home/week/1)
