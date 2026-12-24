---
title: 'Model Optimization Introduction'
description: 'Boostcampai model optimization 1'
---

Please note that this material was not created by me; it is educational material from the 2nd cohort of Boostcourse AI Tech. It may not be used commercially.


## What is model compression?


**On-device AI**

- Vision: text recognition, image labeling, barcode scanning, object detection and tracking, face detection
- Natural language: language identification, smart reply, on-device translation
- Devices: smartphones, watches and other IoT devices
- Limitations: power usage (battery), RAM usage, storage, computing power


Conventional AI worked by sending data to an external server (e.g. the cloud), running inference there, and then sending the result back to the edge device to show it. This was an unavoidable choice because of ***<u>constraints</u>*** of the edge device (e.g. smartphones, sensors, etc.) such as ***<u>computing power, RAM usage, storage space and low-power use (battery life)</u>***. Lately, however, many companies are focusing on on-device AI. The reasons are as follows.

> 1. Low latency
>
>    Because the computation is performed directly on the edge device, without sending data to the cloud and receiving the result back, the latency becomes relatively low.
>
> 2. Security
>
>    Because all the data is gathered in the cloud, security problems caused by centralization become an issue. My personal opinion is that this probably depends on the level of security technology of the company that provides the cloud service.
>
> 3. Energy usage of servers
>
>    When large-scale servers are in operation, they sometimes have to hold the data collected from the devices, and if they are always kept on, the resulting ***<u>carbon emissions</u>*** will be enormous too.


## Areas of model compression

Let me introduce the various areas of model compression.


### Efficient Architecture design

![image](https://user-images.githubusercontent.com/50165842/143047428-7f4ded62-4453-4f57-8fd8-8c05de8d75e4.png)


Many architectures pour out every year, and among them SqueezeNet, shown on the right, is said to have the best performance relative to its number of parameters. I haven't used it either, so I don't have much to say.

#### AutoML, Neural Architecture Search

![A loop in which a controller samples an architecture, a child network is trained, and its accuracy updates the controller.](figure:compress/nas-loop "Neural architecture search. The accuracies are made up; the training of the controller is really computed. Redrawn after a boostcamp AI Tech slide.")

The picture above shows training a ***<u>network that searches for models</u>***. 

It works iteratively: the network that searches for models proposes a model, the model is trained to obtain its accuracy, and this accuracy is used to train the network that searches for models.

![Data flows through the operations, additions and concatenation of the normal cell and the reduction cell found by the search.](figure:compress/nasnet-cells "The structure of the two cells found by the search. Redrawn after a boostcamp AI Tech slide.")


As this process goes on, whereas the left one is an intuitive architecture that a human can understand, it ends up finding ***<u>a model that is not intuitive but performs better</u>***, like the one on the right.


#### Network Pruning

![The connections with the smallest weights are removed first, then two unimportant neurons, so that 38 weights become 15.](figure:compress/network-pruning "Pruning synapses and neurons. The weights are example values. Redrawn after a boostcamp AI Tech slide.")


This removes the parameters that are less important for the model's inference. For example, a large L2 norm means that the weight has a large influence on the model, and a large loss gradient with respect to a parameter means that the loss value changes readily with that parameter, so these can be used as criteria for importance.


![Channels with a scaling factor close to 0 are removed as a whole, and the patterns of structured and unstructured pruning are compared.](figure:compress/structured-pruning "Structured pruning. Redrawn after a boostcamp AI Tech slide.")

Structured Pruning is pruning done ***<u>in units of parameter groups</u>***. For example, in a conv network, you can compute the importance of the conv layers and remove the ones that are not important. 

![A sparse 3 × 9 matrix is read cell by cell and compressed into lists of non-zero weights, index, R_pointer and offset.](figure:compress/sparse-compression "Compressing a sparse matrix. Redrawn after a boostcamp AI Tech slide.")

As pruning proceeds, the matrix becomes sparse, and the device holds only the compressed information. Here you can restore the matrix and compute with it, or use the compressed information in the computation directly. ***<u>If the algorithm for the latter is written well, it will be very efficient</u>***.


#### Knowledge distillation


![A student is trained with the soft targets of a teacher and the true label, until its distribution resembles that of the teacher.](figure:compress/distillation "Knowledge distillation. The logits are example values; the training of the student is really computed. Redrawn after a boostcamp AI Tech slide.")

I don't really understand this one yet. When I do, I will revise this and post it again.


The loss has two parts.

1. Cross-entropy between the student network and the ground truth label
2. KLD loss between the inference results of the teacher and the student network

$$
\mathcal{L}_{KD} = (1-\alpha)\,CE(\hat{y}^S, y) + \alpha T^2\,KL\big(\sigma(\hat{y}^T/T),\, \sigma(\hat{y}^S/T)\big)
$$

$T$ smooths (softens) the output of the large teacher network, and $\alpha$ is a parameter that balances the two losses.


#### Matrix/Tensor decomposition


![A 12 × 12 × 3 tensor is approximated by adding outer products of three vectors one by one, which reduces the error.](figure:compress/cp-decomposition "CP decomposition, really computed on an example tensor. Redrawn after a boostcamp AI Tech slide.")

![A full convolution is split into four steps, 1 × 1, d × 1, 1 × d and 1 × 1, and its 36,864 weights become 4,288.](figure:compress/cp-convolution "CP decomposition of a convolution. The sizes are an example. Redrawn after a boostcamp AI Tech slide.")


I don't really understand this one either.. T_T


#### Network Quantization

![A float32 matrix product is quantized to int8, computed on integers and dequantized, with a small difference from the original result.](figure:compress/quantization "Int8 quantization. Redrawn after a boostcamp AI Tech slide.")


If you ***<u>reduce the number of bits</u>*** of the data and perform the computation, it takes up less memory, so it becomes efficient. However,

if you convert the bits and then convert them back, the resulting value is different. But ***<u>it has been shown empirically that models work robustly against this Quantization Error</u>***.   


- Size: smaller
- Accuracy: usually slightly lower
- Speed: depends on hardware support and on the library (improving over time)

An example of int8 quantization (CPU inference, speed measured on a Pixel 2 phone).

| Model | Top-1 accuracy (original) | Top-1 (post training quantized) | Top-1 (quantization aware training) | Latency, original (ms) | Latency, post training quantized (ms) | Latency, quantization aware training (ms) | Size, original (MB) | Size, optimized (MB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobilenet-v1-1-224 | 0.709 | 0.657 | 0.70 | 124 | 112 | 64 | 16.9 | 4.3 |
| Mobilenet-v2-1-224 | 0.719 | 0.637 | 0.709 | 89 | 98 | 54 | 14 | 3.6 |
| Inception_v3 | 0.78 | 0.772 | 0.775 | 1130 | 845 | 543 | 95.7 | 23.9 |
| Resnet_v2_101 | 0.770 | 0.768 | N/A | 3973 | 2868 | N/A | 178.3 | 44.9 |


In some cases, converting to int is said to make things slower on certain CPUs. It varies greatly from hardware to hardware. 


#### Network Compiling


![image](https://user-images.githubusercontent.com/50165842/143059389-d8310fd6-09c2-46b4-90fc-c18cdfe10689.png)

In practice, this has ***<u>the largest effect on speed</u>***. It is a difficult area to cover in detail.

![Two pairs of conv and relu in the input graph are fused into single operations by a rule.](figure:compress/layer-fusion "Graph optimization by rules. Redrawn after a boostcamp AI Tech slide.")


tf-lite is said to have 200 pre-defined rules. I don't know if I understood it exactly, but my understanding is that the conv in tf-lite performs the usual convolution operation together with a clamping operation (relu). So performing a convolution in tf-lite is the same as performing the usual convolution and then a relu.


![Lines between six frameworks and six kinds of hardware are added one by one until there are 36 combinations.](figure:compress/deploy-combinations "The hardware and libraries are examples. Redrawn after a boostcamp AI Tech slide.")


The problem is that there are many frameworks, and also many combinations of hardware to apply them to. The cores, number of units, instruction sets and acceleration libraries of the hardware differ, and this causes problems.


![Four steps that enlarge a 1 × 1 conv to 3 × 3 and then fuse convs, add and relu, until the graph has only two operations.](figure:compress/fusion-steps "The final graph is 30 % faster on V100 but 10 % slower on K80. Redrawn after a boostcamp AI Tech slide.")  


Performance is said to differ even between hardware from the same company. The example above shows the difference in compile performance between V100 and K80.

![image](https://user-images.githubusercontent.com/50165842/143059792-5239b4a7-7077-4d32-9459-86656782ce54.png)

There are attempts to find good graph fusions with software 2.0 (AutoML). In the case of Compile there have been results, but there are also the problems we saw earlier.


The whole process of making a model lighter looks like this.

1. Search for a light model (AutoML)
2. Split the model that was found (Tensor Decomposition)
3. Squeeze the split model in (Quantization & Compile)


That is all.
