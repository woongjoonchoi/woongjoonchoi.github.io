---
title: 'Inefficient Trials While Reproducing VGG'
description: 'The various issues I went through while reproducing VGG'
---

This post covers the issues I ran into while training the VGG network from scratch, how I interpreted them, and how I solved them. To solve them I used only deep learning techniques that had come out before that point in time, and I did not change anything the paper states explicitly. 
## Proof of Correctness with CalTech256

First, to check that the model converges well on a tiny dataset, I picked the caltech256 dataset and trained model B on it. I trained it several times, but although the model's loss converged, the validation accuracy did not make much progress. I thought the starting point of the weights might be the problem, so I restarted training several times, but it did not help much. I did an error analysis on the output of the model trained on the Caltech256 dataset and found that the model predicted most outputs as either comet or background. Since the model could not fit the Caltech256 dataset well, I decided to train on a simpler dataset.   
In the loss plots below, orange is the loss on the validation set and blue is the loss on the train data. 

| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/6a35508f-41cb-4e25-842a-66bf639efe56"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/457ef00e-4ddb-4a95-991c-a71c692245a5"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/3540eb88-7a3c-4197-8107-cae157344047"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *trial1/loss*  |*trial1/top-1-error* |*trial1/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/359ab6ef-2111-4a0c-aad2-c4bb8cdd4057"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/21c3cb6b-83c5-4efe-9cb0-e68b19bf850b"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/0a09b129-11aa-4a3a-9b63-da24349b9d9e"  width="300" height="300">|  |
| *trial2/loss*  |*trial2/top-1-error* |*trial2/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/36a16098-acc6-4563-93b9-a5be9970d494"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/8dbf6c04-3c47-4eb3-92c2-36be8466ce57"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/d72706c7-3d1a-47d2-98fd-5797ff084077"  width="300" height="300">|  |
| *trial3/loss*  |*trial3/top-1-error* |*trial3/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/036054dd-8d87-49de-bce9-3e00d5e84ef6"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/1da21b09-1cd7-4bfd-9d5a-dc5de327f4ec"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/d1b878fc-5d79-4600-b054-9e32ae164399"  width="300" height="300">|  |
| *trial4/loss*  |*trial4/top-1-error* |*trial4/top-5-error*|  |

## 1 by 1 Convolution to Linear Layer
The paper implements the network as fully convolutional, but the torchvision implementation uses fully connected layers. A fully connected layer and a 1 by 1 convolution are mathematically the same, but they differ in where the average pooling layer is applied. I thought the difference might come from here, so I replaced the 1 by 1 convolutions with fully connected layers, but it had no big effect on training. Changing the order of the averaging makes no mathematical difference, and there was indeed no difference in practice, so I decided to keep the network fully convolutional.   

| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/377e7b46-1c0f-43e7-aa6e-b08a8cffac9e"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/34fc3ec0-4bc6-4294-9aef-a5ec5ec76c2e"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/279b757c-f86e-424f-97d3-d6a70f9ca6d7"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *linear/loss*  |*linear/top-1-error* |*linear/top-5-error*|  |


## Dataset Change From CalTech256 to Cifar100
The Caltech256 dataset has about 100 images per class and 257 class labels to classify, and the distribution of the class labels is imbalanced. So I trained model B on the cifar100 dataset, which has 500 images per label and 100 classes to classify.   
However, training did not go well for model B here either.  

| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/39dabb1e-7e1d-4211-9eeb-511d017f66ee"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/1c82260b-1996-4544-a59d-f1c053af524c"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/45dad146-29ed-421c-bb38-7c9bcb897581"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *trial1/loss*  |*trial1/top-1-error* |*trial1/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/7d13a9ed-d32b-4a7b-bfd2-a792635375ee"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/8b4d3dda-2070-4ca9-95d2-9dd7cbb5939f"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/2b1baf0b-ed69-4da3-9f84-17fbfc07bfa0"  width="300" height="300">|  |
| *trial2/loss*  |*trial2/top-1-error* |*trial2/top-5-error*|  |


From trial2 on, I started plotting the train accuracy so that I could check it as well. Orange is the metric for validation and blue is the metric for train. 

## Weight initialization method differs by layer
I had understood the weight initialization method as applying xavier initialization to the weights of every layer, but if you look closely at the sentence below, it means the following. 
> . It is worth noting that after the paper submission we found that it is possible to initialise the weights without pre-training
by using the random initialisation procedure of Glorot & Bengio (2010).  

It only says that the weights can be initialized with Xavier initialization, without pre-training. 
And before this sentence, the following sentence appears.  
> The initialisation of the network weights is important, since bad initialisation can stall learning due to the instability of gradient in deep nets. To circumvent this problem, we began with training the configuration A (Table 1), shallow enough to be trained with random initialisation 

It says that pre-training was used to solve the stalling of learning. So saying that weight initialization is possible without pre-training is the same as saying that xavier initialization can prevent the stalling of learning and the instability of the gradient. The paper says that, with the pre-trained weights, the front part and the fully connected layers at the back were given xavier initialization, and the remaining layers were randomly initialized. So, as in the paper, I applied xavier initialization to the front part and the fully connected layers at the back, and initialized the remaining layers by sampling weights from a normal distribution with mean 0 and std 0.02. The reason I set std to 0.2 is that in karpathy's mingpt code, which I had looked at recently, std is set to 0.2 when training gpt-2 from scratch, so I thought 0.2 would help when training a model from scratch. The biases were all initialized to 0. At this point the loss value was computed as NaN because of the gradient explosion problem, and I dealt with it by adjusting the gradient values with gradient clipping. Even so, the accuracy of the model did not change. 

| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/93b15631-2a6a-441a-9b16-5f069676fbc8"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/0ebaf582-5deb-4434-82cd-01002617c062"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/bd9a1aa5-ccad-4fd1-b6bd-77675d65ceb5"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *caltech/loss*  |*caltech/top-1-error* |*caltech/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/d6ece40a-57df-4bd3-9ea0-bf47c878dcdb"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/fbed2235-4a11-4255-aebb-ac80c3f11629"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/b763ead7-0050-4356-a3cd-b51388a399fe"  width="300" height="300">|  |
| *cifar/loss*  |*cifar/top-1-error* |*cifar/top-5-error*|  |


## Increasing the number of randomly initialized layers 
On page 301 of the DeepLearning Book there is the following sentence.  
> A further difficulty is that some initial points may be beneficial from the viewpoint of optimization but detrimental from the
viewpoint of generalization.   


Seeing that the accuracy was not improving, I hypothesized that because xavier initialization makes the range from which weights are sampled narrow, the latent filters of the convolution could not each learn different features. So I ran experiments that increased the proportion of random initialization by different amounts. However, there was only a slight performance gain once in a while, and I could not get consistent results.

There are more results, but I limited them to about 4.

| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/06d920cd-66c3-4f23-b97d-0dcb4d9d9cf5"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/cb0df77d-958d-4e38-9f3e-8b0a6dc06a7f"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/607b44e6-48cb-4b5c-9188-dff04fc088b7"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *caltech/loss*  |*caltech/top-1-error* |*caltech/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/50b1c636-10ed-4a4d-9a5f-f427d3bee717"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/a72bdf78-2345-43cd-a87a-cf3652661d22"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/ecf027a1-812b-4a44-a4da-487da2ef78e1"  width="300" height="300">|  |
| *cifar/loss*  |*cifar/top-1-error* |*cifar/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/d567140b-2437-4c49-9133-1610309b4ba2"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/9038ea66-64b5-4f3f-a5ad-f654429c9e9e"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/e67b8634-5d70-4f67-bff5-dcabf6a27a73"  width="300" height="300">|  |
| *caltech(random increase)/loss*  |*caltech(random increase)/top-1-error* |*caltech(random increase)/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/fed5b423-e763-498c-b59c-80fef8e6f175"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/e51513fe-73df-4589-a768-86ef4262161c"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/5e4f35e9-6817-4550-b33f-3678e1e96f64"  width="300" height="300">|  |
| *cifar(random increase)/loss*  |*cifar(random increase)/top-1-error* |*cifar(random increase)/top-5-error*|  |


## Dataset Change From Cifar 100 to Cifar10, MNIST
Cifar10 has 5000 training images per class, and Mnist has 6000 training images per class. On top of that, the label distribution is balanced. Still, I observed that the loss function converged but the accuracy did not improve. So I concluded that the problem being solved, that is, the complexity of the dataset, was not the cause. 


| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/ddf04bb4-a6d2-4a5e-9fa3-3eb28b09e30c"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/3d1a0c03-dc23-47f0-af19-71467749f961"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/42b3e750-d02b-43f5-9ba7-c71f877d2a16"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *Mnist-fail/loss*  |*Mnist-fail/top-1-error* |*Mnist-fail/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/woongjoonchoi.github.io/assets/50165842/cd07038b-219f-4941-915f-7d9c5017fb2e"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/742d5642-3dd4-4bcd-b588-4899362f20a3"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/f4bdb904-f756-4dd4-ab4f-74506b26baef"  width="300" height="300">|  |
| *cifar10-fail/loss*  |*cifar10-fail/top-1-error* |*cifar10-fail/top-5-error*|  |  


## Going back to standard deviation 0.01

With random initialization, the distribution of the weights becomes wider than with xavier initialization. The activation of a later layer is the weighted sum of the weights and activations of the previous layer. Since the distribution of the weights is quite wide, the later layers end up learning from inputs with a different distribution every time, and I thought this was why they did not generalize well.   
I had been applying Xavier initialization mechanically without reading its paper properly. When I read the Xavier normalization paper, I learned that it is an initialization strategy that helps training by keeping the distribution of the activations and the distribution of the gradients from differing between layers. So I set the number of xavier-initialized layers back to what the paper mentions, and also changed std to 0.01, so that the activation and gradient distributions would be as similar as possible across layers.  
Once I did that, model B started to converge on the cifar10 and MNIST data.


| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/b6069bc7-a4e9-4015-92fa-40c0d80f79f3"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/d266c7aa-c715-46d0-a547-db6468fdde19"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/1bb63eb6-7b39-4cf3-bd84-e6fec3a0af74"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *Mnist-success/loss*  |*Mnist-success/top-1-error* |*Mnist-success/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/90c07dae-b528-4008-aa98-8b70e59e5b9e"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/9637f790-2cd5-4937-8141-e60a95c6451a"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/5c500812-17ae-432c-ae40-6ce9c88c85f7"  width="300" height="300">|  |
| *cifar10-success/loss*  |*cifar10-success/top-1-error* |*cifar10-success/top-5-error*|  |  


## Trying Again on Cifar100 and finding that the activation distribution is important
Based on this, I started training the model on CIFAR100 again. This time the model began to fit CIFAR100 well too. It seems that the authors of the paper, at the time, considered various ways to solve the saturation of activations, and in the end trained model A first and then used its weights to train the other models. But it seems that the authors kept thinking about how to train the models without model A even after submitting to the imagenet challenge, and eventually found the solution by applying a weight initialization strategy appropriately. 

| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/528995cd-0d56-4478-b65a-5fb1319976bf"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/02658b9d-eea4-4845-8e83-7b92d8425c8c"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/66083bef-636b-4056-b6a7-6a5c443d0c52"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *cifar-success/loss*  |*cifar-success/top-1-error* |*cifar-success/top-5-error*|  |


## Trying on ImageNet, model B does not converge well
After fitting the model on these tiny datasets, I also tried imagenet, a somewhat larger dataset. This time I trained model A and model B at the same time. Training went well for model A, but not for model B. 

For vgg-B, I tried several times, and since I saw no decrease in the loss function, I stopped training partway through several times.  
For vgg-A, I stopped training after 18 epochs so that I could use the gpu resources elsewhere. 


| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/5e3ef688-1e07-4d49-8855-27552ea596d6"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/4420a1fd-7212-4256-9727-bd71b82aa44b"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/d40f82a0-4ab4-4073-8748-b4320a3843fe"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *Imagenet-A-success/loss*  |*Imagenet-A-success/top-1-error* |*Imagenet-A-success/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/ff104131-b3dd-41b0-993f-c7c5f61f87b7"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/e21b0929-8e4e-430a-a33c-85109321bd87"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/b1f8e9b2-0386-4a3a-9cf2-79b9f0ee560d"  width="300" height="300">|  |
| *Imagenet-B-fail/loss*  |*Imagenet-B-fail/top-1-error* |*Imagenet-B-fail/top-5-error*|  |  
| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/bc5f5982-f9cb-4592-a986-cbb558b8c867"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/49e63588-c35e-48ca-b376-d7aea70eb08c"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/50a5da10-5734-4e22-a3e5-ae879c5b3fee"  width="300" height="300">|  |
| *Imagenet-B-fail2/loss*  |*Imagenet-B-fail3/loss* |*Imagenet-B-fail4/loss*|  |  


## Increasing the xavier-initialized layers 
The difference between vgg model B and vgg model A is that the layer depth increased by 2. I thought that randomly initializing 2 additional hidden layers affected the saturation of the activations. Xavier initialization reduces the range from which weights are sampled as the number of parameters in a layer grows. The more parameters there are, the more terms there are in the weighted sum, so the activations are more likely to saturate; reducing the range of the weights reduces the variance of the activations. In the vgg model, the number of parameters increases as the layers get deeper, and I hypothesized that the activations saturated because I had sampled this part randomly from a normal distribution.   
In that case, the possibility I ran into earlier can come up again: as the range of the weights gets narrower, the individual filters of the convolution may fail to learn different features. However, if you look at the backpropagation expressions of the convolution and the fully connected layer, you can see that this does not happen. 

The derivative of the activation of a convolution layer is derived as $$dA \mathrel{+}= \sum _{h=0} ^{n_H} \sum_{w=0} ^{n_W} W_c \times dZ_{hw} $$ . The convolution filters of a randomly initialized layer affect the derivative of the input activation, that is, of the output of the convolution layer that xavier initialization was applied to. Since the weights were sampled from a normal distribution, their range is relatively large, and so the range of dA becomes relatively large.  
The derivative of a convolution filter is derived as $$dW_c  \mathrel{+}= \sum _{h=0} ^{n_H} \sum_{w=0} ^ {n_W} a_{slice} \times dZ_{hw}  $$ . For the filters with xavier initialization, the derivative of the output, that is, of the input to the randomly initialized layer, is multiplied in, so the range of the filter's derivative becomes relatively large.  
So I thought that during back propagation, the filters with xavier initialization could be trained to learn different features from one another. 

For vgg-B, I had to use the gpu resources elsewhere, so I stopped training after 15 epochs.  
For vgg-C, I am posting the plot of a single trial, but it succeeded only after several similar failures. (Training is still in progress. It has been trained for about 14 epochs so far.)

| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/9620bd2e-239d-4cf3-8472-0f97fae0e486"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/d795f2f1-57b2-4d0a-8450-2424240f65e2"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/a8b25eef-e0a7-49e1-ae2d-76d33aba17dd"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *Imagenet-B-suc/loss*  |*Imagenet-B-suc/top-1-error* |*Imagenet-B-suc/top-5-error*|  |
| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/71df5885-a69c-4b41-aef2-8aa6e83c3b0a"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/dc7ddb5e-2c93-466c-9e43-e3b1f8c5707e"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/6863cc7b-cb37-4553-b636-8d78300a4a06"  width="300" height="300">|  |
| *Imagenet-C-suc/loss*  |*Imagenet-C-suc/top-1-error* |*Imagenet-C-suc/top-5-error*|  |  


## Extreme cliff in the loss function and gradient explosion 
I expected vgg model D to train as well as B and C, but it did not. So I made many attempts, adjusting the proportion of random initialization, to find a configuration in which the activations do not saturate. But I tried every possible configuration and it still did not work. 


There were many attempts besides the ones below, but since they were based on similar assumptions, I brought only 3 plots of the loss.

| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/cf5f2e92-6f18-40f1-b251-afd87ddd0247"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/e47d82d6-5906-4d5f-8b03-1a9e18ff2185"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/452e0b88-f615-43dc-8192-b8fc78821754"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *imagnet-D-fail1/loss*  |*imagnet-D-fail2/loss* |*imagnet-D-fail3/loss*|  |


While looking through various resources, I found the following on page 288 of the DeepLearningBook. 
> On the face of an extremely steep cliff structure, the gradient update step can move the parameters extremely far, usually jumping off of the cliff structure altogether.


![At a cliff in the loss a single update of gradient descent throws the parameters far away; with gradient clipping they stay near the valley](figure:optim/loss-cliff "Redrawn after the [Deep Learning book](https://www.deeplearningbook.org/contents/optimization.html) with computed steps, and gradient clipping added.")
 
And page 289 of the DeepLearningBook says the following, together with the figure above. 
> The objective function for highly nonlinear deep neural networks or for recurrent neural networks often contains sharp nonlinearities in parameter space resulting from the multiplication of several parameters. These nonlinearities give rise to very
high derivatives in some places. When the parameters get close to such a cliff region, a gradient descent update can catapult the parameters very far, possibly losing most of the optimization work that had been done .


I found that when training went effectively for vgg-B and vgg-C, there was a pattern: no oscillation before the loss function started to decrease in earnest, and then oscillation once it began to decrease. When vgg-D failed, however, the loss function oscillated heavily from the very start of training. So I thought that as the neural network got deeper, an extreme cliff structure had appeared in the loss function. I applied gradient clipping, which is one of the heuristic solutions to this. I had already been applying it, but this time I lowered the clipping value further. Once I did that, the oscillation of the loss function decreased, and the vgg D model also began to train effectively. 

vgg-D has currently been trained up to 9 epochs.

| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/831e32c8-c553-4686-8e67-776018e02e89"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/87ea47ae-6c77-448c-98e0-97688ab6d1aa"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/c0836816-9747-4dbe-961e-8ba568f7056b"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *Imagenet-D-success/loss*  |*Imagenet-D-success/top-1-error* |*Imagenet-D-success/top-5-error*|  |

## Gradient Vanishing Problem

I learned that with wandb.log('all') in wandb you can plot the distributions of the parameters and gradients. So, to observe the distributions of the model's gradients and parameters, I trained again with the same configuration that had succeeded before. As a result, I found that in most layers the magnitude of the gradient's min and max dropped to 1e-7. I therefore took this to mean that I was facing the gradient vanishing problem. 

| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/3f3b1aab-848b-4761-82c6-d6f75e3eec13"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/a5cc1791-9a41-4c24-a027-e25387ee8412"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/38d45576-5254-486c-aac9-ca560706b9fe"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *extractor16/vanishing_gradient*  |*extractor18/vanishing_gradient* |*output3/vanishing_gradient*|  |  


If you think about deep learning abstractly, without considering the details of the task, you can see it as repeating the process $$ \theta := \theta - \alpha \cdot d\theta $$ . It has an approximation like $$ J(\theta + d\theta ) \approx J(\theta ) + d\theta \cdot \alpha $$ , and from this you can infer that when $$ d\theta$$ gets larger, the loss function converges quickly and training becomes faster.  
So, by combining several configurations, I arrived at the following conclusions.   

1. If there is a randomly initialized layer among the later layers, the gradient of the earlier layer becomes larger because of the weighted sum. 
2. For deep layers (512 channels), the gradient does not vanish if xavier initialization is used.   


| <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/77788f14-3548-4f86-82a1-0c552c8e624b"  width="300" height="300">|<img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/457e6c4d-5994-4622-a979-972e5ff4c6da"  width="300" height="300"> | <img src="https://github.com/woongjoonchoi/DeepLearningPaper-Reproducing/assets/50165842/f70fedf1-c548-4eef-80d7-3f47ffb3c16a"  width="300" height="300">|  |
|:--: |:--: |:--:  | :--: |
| *extractor16/propagte_gradient*  |*extractor18/propagte_gradient* |*output3/propagte_gradient*|  |
  

Previously the magnitude of the gradient's min and max was 1e-5, but by setting the configuration based on conclusions 1 and 2 above, I raised it to about 2e-1.   

As a result, after training up to 10 epochs, the model converged to a value about 3% higher than the 10-epoch top-1-val-error of the vgg that Microsoft Research reproduced in the Resnet paper. However, Microsoft Research used the 10-crop-test to raise evaluation performance, whereas I used the center crop tried in the vgg paper. The 10-crop-test is reported to perform better. Also, Microsoft Research used he initialization, an initialization method that is effective when using ReLu activation on image data, while I used xavier initialization. Since he initialization is known to be better, I think I got the most out of the configuration in the Vgg paper. 

## Conclusion 

The Vgg paper is not a recent one, but by training more than 100 million parameters from scratch on more than 100gb of data with 1000 classes, I was able to learn how large scale training should be done. I believe the conclusions I reached here will be a great help later when I train models with billions of parameters. 

## Further improvement

What remains to be tried is training at large scale and training on scale-jittered images. I will probably try these if I get some spare gpu resources.
