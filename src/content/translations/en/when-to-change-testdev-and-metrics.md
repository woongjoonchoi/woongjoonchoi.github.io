---
title: 'When to change Dev/test sets and metrics'
description: 'DeepLearning.ai Dls ML strategy'
---

## Change Metrics

Example : Cat vs Dog

Suppose we build and deploy a simple model that detects Cats and Dogs. 

| Algorithm   | Classification Error |
| ----------- | -------------------- |
| A algorithm | 3%                   |
| B algorithm | 5%                   |

These are the numbers we got on Dev/test. Naturally, we choose A. But real problems are not that simple. Suppose that algorithm A may detect pornographic images, while algorithm B does not. In that case, we switch to B. The existing metric is as follows.

$$
Error = {1 \over {m_{dev}}} \sum_{i=1}^{m_{dev}} L( \widehat{y}^{(i)} \neq y^{(i)} )
$$

This metric gives the same weight to pornographic images and to pictures of dogs and cats. So even though algorithm B is more suitable, the metric of B cannot be the best metric. Let us modify it as follows.



$$
Error = {1 \over \Sigma w} \sum_{i=1}^{m_{dev}} w^{(i)} L( \widehat{y}^{(i)} \neq y^{(i)} )
$$

$$
w^{(i)} =  \begin{cases} 1 ,  & \mbox{if  }\quad x^{(i)}\quad\mbox{nonpornographic } \\ 10, & \mbox{if  }\quad x^{(i)}\quad \mbox{	pornographic} \end{cases}
$$

Redefining the metric this way gives us one that takes both accuracy and the detection of pornographic images into account.



## Do not get too absorbed in the metric

You do not need to make a perfect metric from the start. Even if the metric changes, the training results do not. Here is a good guideline.

1. First, define a metric (e.g. Cross entropy).
2. Think about how to do well on this metric (e.g. when a porn picture is misclassified as a cat, give it 10 times the weight of other pictures).



## Change Dev/test set

Now let us add the case of Dev/test error.

![image](https://user-images.githubusercontent.com/50165842/144239085-3845a0ce-b07c-4cc0-a2b2-bc63779f7e80.png)

Say our Dev/test set consists of pictures of cats like these. Suppose that we made the metric detect pornographic images well, as above, and chose algorithm B. However, this algorithm may not work well in the actual user application.

![image](https://user-images.githubusercontent.com/50165842/144239316-75995f59-7f6e-42bd-8cf1-f80fdd895bb4.png)

Most images in the user application may look like this. It is quite unlikely that users take pictures with a high-quality camera or in good focus. In that case, we have to change the Dev/test set.

## Conclusion

If the model showed quite good results on Dev/test but does not work well in the user-application, I think it is good to try these 2 approaches: 1. Analyze the error cases of the model and then set the metric again. 2. Check whether Dev/test is mismatched with the user-application.
