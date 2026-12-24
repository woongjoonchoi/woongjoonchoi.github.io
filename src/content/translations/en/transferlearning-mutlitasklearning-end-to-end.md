---
title: 'Transfer Learning, Multitask Learning, End-to-End Learning'
description: 'ML Project structuring'
---

If you are given as much data as you want when training a NeuralNetwork, you do not need a strategy for training it. In the realworld, however, you are rarely given enough data. So knowing the training strategies that fit each situation will be a great help. 

## Transfer Learning
![Four layers trained on task A are kept, and only the end of the network is replaced for task B.](figure:nlp/shared-layers "Transfer learning from task A to task B.")  

Transfer Learning is a method in which, once you have trained a NeuralNetwork that performs some Task A, you use that trained NeuralNetwork to train a NeuralNetwork that performs Task B. Here, training on Task A is called Pre-training, and training on Task B is called Fine-tuning.  

Examples of Transfer Learning include the following. 

* image recognition -> radiology diagnosis
* speech recognition -> wakeword/keyword detection  
  
![Task A has 1,000,000 examples, task B 1,000.](figure:nlp/task-data "The amount of data for tasks A and B. One square is 1,000 examples.")

Transfer Learning can be applied when Task A has more data than Task B.  This can be seen as the data of Task A being relatively more valuable than the data of Task B. 
### when to apply transfer learning
The following conditions can be said to apply when using Transfer Learning. 
* Task A and B have the same input (the same format). 
* Task A has more data than Task B.
* The low-level features learned in Task A help in learning Task B. 


## Multitask Learning
MultiTask Learning is a method that trains several tasks **at the same time** and raises performance by using what the different tasks have in common and how they differ.  
Examples of MultiTask Learning include the following.  

* multi-label classification 
  * Classification usually uses 1 label, but multi-label means a task in which several labels are mapped to 1 image. So when computing the Loss function, the losses for each label are summed to update the parameters.
* object detection
  * Object Detection is the best-known multi-task learning. Object Detection outputs object exist, bounding box detection and label classification at the same time. Likewise, these are added up when computing the Loss to update the parameters.

One characteristic of Multi-task learning is that training is possible even if some of the labels have errors. ***Only the loss of the y that is labeled is computed for the update.*** For example, in object detection, if the exist value is 0, the remaining labels are not labeled. In training, however, the loss is computed without the bounding box and label classification, that is, using only the exist probability, to update the parameters.


### when to apply multitask learning
Multi-task learning can be considered in the following situations.  

* It helps training for the tasks to share low-level features.
* **In general**, the size of the data for each task is similar. 
  * If Multi-task Learning has 100 tasks with 1000 data points each, it is the same as pretraining on tasks that use 99000 data points and then fine-tuning on 1 task. If 1 task has considerably more data, the task being fine-tuned has more data than the pre-training tasks, so transfer learning will not work well. (transfer learning is a broader concept that includes multitask learning)
* You train a sufficiently large Neural Network.
  * If the Neural Network is not large enough, Neural Networks that do each task individually will have better Performance. 


## End-to-End 
End-to-End means a Neural Network that derives the output directly from the data. When solving a problem in Computer Science, you split it into small units, solve the small problems, and combine them to solve the original problem. With Neural Networks too, you can divide a problem into small units and solve the original problem using Neural Networks that solve each piece, or Domain Knowledge.  
Examples are as follows. 
* Speech Recognition
  * End-to-End : audio -> transcript
  * middle : audio -> phonemes -> ...-> transcript
  * subproblem : audio -> phonemes -> words ->...-> transcript
* Face Recognition
  * End-to-End : Image -> Face Identity
  * subproblem : Image -> Face Detection -> Face Identity
* Machine translation
  * End-to-End : English -> French
  * subproblem :English -> Text Analysis -> ... -> French

### Pros and Cons  
Applying End-to-End has the following pros and cons.  
* Pros
  * Solving the problem with Data alone : If you give Data as input, you get the output you want.
  * Fewer Subproblems to solve : Since you do relatively less of the work of breaking the problem into small problems and solving them, it can be said to take comparatively less human effort.
* Cons
  * A lot of Data is needed : In Machine Learning, the more complex the problem, the more Data you need. If you divide the original problem into SubProblems, each subproblem needs relatively less data, so the more you divide it into Subproblems, the more likely it is that you need less Data. If you build a Neural Network without dividing it into Subproblems, you will need more Data.
  * You are more likely to Skip useful Subproblems : This cannot be said to be always right, but it will generally be right. For example, in Speech Recognition, the original problem is solved by first solving the subproblem of detecting phonemes and then solving the subproblem of converting them into a transcript. But this is the best method only from today's point of view; a better method may be found later, so it cannot be said to be always right.

### Key point in end-to-end

When applying End-to-End, the Keypoint is to always consider whether there is enough data to learn the complexity of the function that maps X-> Y.  
For example, in autonomous driving, steering a car using only sensors such as image, radar and lidar requires a huge amount of data.  
So it is divided into the stages input -> Object Detection -> path planning -> steering, which reduces the amount of data required.  Object detection would use deepLearning algorithms, path planning would use motion planning, and steering would use control dynamics.
