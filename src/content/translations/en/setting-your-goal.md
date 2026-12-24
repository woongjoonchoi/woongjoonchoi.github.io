---
title: 'Setting Your Goal'
description: 'DeepLearning.ai Dls ML strategy (Metric, Data Split)'
---

# Setting your Goal

When we train machine learning models, we do not train just one model and stop. We train several models and then choose the one that is likely to work best. We choose the model by some criterion, and this criterion is called a Metric. With a Metric it is not hard to sort the models and pick the best one, but if you do not know how to set the Metric, you cannot pick a good model.

## Metric is case by case

Remember that setting a Metric is case by case. The Metric depends on what Goal the Machine Learning Project Team is aiming for. For some Teams low latency may be the most important thing, and some may consider several indicators at once. The Team will hold meetings to decide which Metric matters. With that in mind, let us look at some simple ways to set a Metric well.



## Using Single Number Metric

When you have to consider several Metrics, there are cases where they can be combined into a single Number. For example, Recall and Precision are Metrics of how good a performance a Model shows on a given DataSet. You can use the average of such Metrics to find a good value. For the average, you can use the arithmetic, geometric or harmonic mean, or you can make a new function that takes the Metrics as Parameters.



## Satisfying Conditions and Optimizing

Unlike the case above, if you have to consider latency and precision at the same time, it is awkward to combine these two metrics. In such a case, one way is to select the metric with the highest priority and set conditions that the remaining metrics have to satisfy. Usually, once the remaining metrics satisfy some condition, we often do not care if they do better than that. Suppose there are N metrics. If N-1 of them satisfy their conditions, you can select the best model with the 1 remaining metric.

For example, say that the metrics to satisfy are latency , precision , user response time , memory size. If you set precision as the most important metric, you can set latency to 100ms or less, user response time to 150ms or less, memory size to 1gb or less, and so on.



## Train / Dev / Test 

### Dev Distribution vs Test Distribution

When you collect Data, you split it into Train , Dev , Test. Train data is used to update the weights of the model, dev data is used to evaluate how well the trained model does on unseen data, and test data is used to measure how well the evaluated model will do when given real world data.

When splitting the data into these 3 categories, if the distributions of dev and test differ, the model may show a performance in the real world that differs from the expected performance.

For example, suppose that you are building a global face recognition model. You decided to use data of people from asia and data of people from africa for dev, and data of people from other regions such as europe and america for test. In that case, you will get a model that works well for people from asia and africa. So the ideal way to set up the dev and test datasets here is to shuffle the data from all regions and then split it into dev and test. Then a good performance on the dev set will lead to a good performance on the test set.



### Train , Dev , Test Split

After collecting the DataSet, you split it into Train , Dev, Test. The rule of thumb (good by convention) is said to be a Train,Dev ratio of 7:3 if there is no Test Set, and a Train,Dev,Test ratio of 6:2:2 if there is a Test Set.

But that was the story before deep learning models were trained on big data. In the past the data was at the level of about 10000 examples, but in the big data era it often exceeds 1 million. Generally, when there are more than 1 million examples, there is no need to set the dev set and test set to around 200,000. A test set and a dev set of around ten thousand are fine. In other words, the ratio of the dev set and test set is not what matters; it is enough to have a data set large enough to carry out the evaluation process.
