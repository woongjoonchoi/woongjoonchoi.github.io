---
title: 'Convolutional Neural Network: Intuition'
description: 'Convolution Intuition'
---

One of the fields that has advanced a great deal thanks to deep learning is computer vision. Since it started adopting deep learning, the field has made all kinds of progress. When we think of deep learning in computer vision, the Convolution Neural Network comes to mind. The Convolution Neural Network is already implemented in various deep learning frameworks. I think there is a big difference between knowing and not knowing what the Convolution Neural Network was meant to replace in human logic programming, and what intuition it contains. 

# History of Visual Processing

![An experiment in which a bar of light turns on a screen and one cell in the visual cortex answers strongly only at one orientation.](figure:conv/stimulus-experiment "The experiment of Hubel and Wiesel, simplified. The signal comes from a model cell and is only an example.")

Let us take a brief look at the history behind convolution. Wiesel and Hubel ran an experiment in which they shone light on the retina of a cat and looked at which stimuli its brain cells responded to. They classified the cells of the visual cortex into complex cells and simple cells, and experimented on how simple cells respond to visual stimuli.

![The spikes of a cell for five orientations and five directions of movement, most for the middle stimulus and fewer on both sides.](figure:conv/orientation-tuning "Selectivity of cells in V1. A concept drawing based on Hubel and Wiesel (1968); the values are only an example.")

As a result, they found that the cells respond to edges in a particular direction. What this means is that simple cells capture simple features such as edges in a particular direction, while more and more complex cells, that is, hypercomplex cells, capture more complex features, such as whether an edge is moving toward some endpoint. 

Generally speaking, from a biological point of view, visual processing works with more and more information as it goes from simple cells to hypercomplex cells. 

# What is Convolution ?

Let me go over how convolution differs from the multilayer neural network that was used before.

![image](https://user-images.githubusercontent.com/50165842/153734655-d71360f8-74a2-4a75-97ac-42b8b42f8a10.png)

Suppose we give a cat image like this one as input to a multilayer perceptron. If the cat image is 128 * 128 and the next hidden layer has about 300 units, we need roughly 3 million parameters. If the cat image is 1000*1000, we need roughly 300 million parameters. 

![A 3 × 3 filter slides over a 5 × 5 image and fills a 3 × 3 output with sums of products.](figure:conv/sliding-filter "The pixels under the filter are multiplied by its weights and added into one output pixel.")

A Convolution Neural Network uses something called a filter. It computes the element-wise product (or dot product) of the filter and a region of the input image that is the size of the filter, and uses the result as a pixel of the output image. Unlike an MLP, it needs only as many parameters as the filter has, so it uses relatively few parameters. 

# What is filter?

## Filter Example(vertical edge)

![A vertical edge filter on a 6 × 6 image that is bright on the left and dark on the right gives two middle columns of 30.](figure:conv/vertical-edge "Vertical edge detection.")

(The picture above is from Professor Andrew's lecture.)


Given an image, the position of an object in it is determined by differences in pixel values. If we need to classify vertical edges here, we can use the 3*3 filter given in the picture. As we slide that filter and compute the next output pixel each time, we can see that the output pixel stays at 0 where the pixel values are high, that the output pixel value goes up when we reach the boundary, and that it stays at 0 again once we get to where the pixel values are low. 

On a computer screen, high pixel values are shown bright and low ones dark. So the original image looks bright on the left and dark on the right. The filter appears as white, gray and black, in that order, and the output looks thick in the middle. The output image looks thick because this image is small, only 6 * 6. At around 1000 *1000, it would come out fine without looking thick.

## Another Filter

![Two images compared: bright to dark gives 30 at the edge, dark to bright gives −30.](figure:conv/edge-direction "The same filter on edges of opposite direction.")

(This picture is from Professor Andrew's lecture.)


The vertical edge detector above detects edges as the filter slides from bright pixels to dark pixels. If we slide from dark pixels to bright pixels instead, we get an output activation with gray pixels on both sides and black pixels in the middle. 

If it does not matter whether we go from dark to bright or from bright to dark, we can take the absolute value so that only vertical edges are detected.

![A horizontal edge filter on a checkerboard image gives the values 30, 10, −10 and −30.](figure:conv/horizontal-edge "Horizontal edge detection.")

There are various other filters besides the ones that detect vertical edges. The horizontal filter, the counterpart of the vertical one, is one example. 

To get a horizontal filter, just rotate the vertical filter. As with the vertical filter above, the output pixel value goes up when we reach the boundary, so a horizontal line shows up. The example above slides a horizontal filter over a checkered pattern. Unlike the earlier vertical edge, there is a part where the value drops from 30 to 10. This tells us that there are positive pixels on the left and negative pixels on the right, because mixing the two gives an intermediate value. 

As with the vertical edge detector, the transition region is noticeable because the image is only 6*6 in size. In a 1000 * 1000 image, the transition region would not stand out.


## Learning Edge detector

![The vertical, Sobel and Scharr filters, and gradient descent finding each of them from random numbers.](figure:conv/learned-filter "The training below is really computed, on a random 12 × 12 image.")

Besides these, we can also make filters for lines at 45 degrees or 70 degrees. A formula can be found for the 45-degree filter, but it is hard to find one for a special filter such as 70 degrees. There are also filters made by computer vision scientists, such as the Sobel filter and the Scharr filter. In the past, scientists found these filter values through experiments. Deep learning does not leave this choice to vision scientists; it learns the filters through backpropagation.

So a convolution neural network is one that sets the convolution filters as learnable parameters and learns them. In other words, we let the neural net learn low level features such as edges.

# Convolution Layer

Above, we looked at the motivation for the convolution layer: what visual processing and convolution filters are, and which part deep learning does in place of people. To use a convolution layer in a neural net, we have to define the forward operation, so let us look at what to consider when defining it.

## Convolution forward

![A 5 × 5 × 3 filter slides over a 32 × 32 × 3 image and fills a 28 × 28 × 1 activation map.](figure:conv/conv-layer "A convolution layer. Redrawn after [CS231n Lecture 5](https://www.youtube.com/watch?v=bNb2fEVKeEo&t=3164s).")

(The image is from the Stanford cs231n lecture 5 pdf.)

First, let us look at what the convolution operation is. Convolution takes the dot-product of the filter and the image pixels and uses the result as an output pixel of the activation map. We can see that the output image size has shrunk to 28. The image size follows the formula (N-F+1) * (N-F+1). (N: length of one side of the image, F: length of one side of the filter)

 We must not take the dot-product over a range that goes beyond the input size, so we count the number of pixels left after subtracting the filter size from the full input size. Since both ends have to be included, we add 1 in the calculation. 

## Padding

![Without padding a 7 × 7 image gives a 5 × 5 output; with one ring of zeros it stays 7 × 7. The figure counts how often each pixel is used.](figure:conv/padding "Zero padding, and how often each pixel is used.")

The convolution operation has several drawbacks.

1. The image gets smaller every time it passes through a layer.
2. Pixels at the corners or edges are reflected in the output only once.

The idea of padding was proposed to solve these drawbacks.


We attach some pixels around the outside of the image. Usually we pad with 0, which is called zero-padding. You may ask whether we can pad with some other value instead of zero, and the answer is that we can. But 0 is generally known to work well, so 0 is what we use. 

With padding, the size of the image becomes (N-F+1+2p) * (N-F+1+2p). 

## Stride

So far we have moved the filter only one cell at a time, but it does not have to move one cell at a time. How many cells the filter moves is called the stride. 

When we take the stride into account, the size of the output becomes  $$ (\lfloor {(N+2p-f) \over S} \rfloor + 1 )(\lfloor {(N+2p-f) \over S }\rfloor + 1)$$ . 

To put it in words, there is an input pixel that is multiplied with the element at position (0,0) of the filter, and the spacing between such input pixels becomes S, so it is the same as dividing by S. As explained before, both ends have to be included, so we add 1. (It is easy if you think of a <= range on a number line.)

If the stride is larger than 1, some parts may not be reflected. In that case the output image does not reflect all input pixels symmetrically, so we call it asymmetric. Stride values like this are said to be rarely used.

## Convolution over Volume

![A 5 × 5 × 3 filter slides over a 32 × 32 × 3 image and fills a 28 × 28 × 1 activation map.](figure:conv/conv-layer "A convolution layer. Redrawn after [CS231n Lecture 5](https://www.youtube.com/watch?v=bNb2fEVKeEo&t=3164s).")

The explanation so far assumed that the input image is 2d. But most real images are rgb images, that is, 3-d images.

![One 3 × 3 slice is applied to each of the R, G and B channels, and the three sums are added into a 4 × 4 output.](figure:conv/rgb-convolution "A 3 × 3 × 3 filter with weights only in the red slice.")


Looking at it in more detail, there are several 2d images and several 2d filters. This new dimension is called the depth or the channel. We proceed as in the convolution operation we saw before, performing it between the image and the filter of the same depth.

In the example above, we can see that vertical edges are detected only in the red channel.

![The 4 × 4 outputs of a vertical and a horizontal edge filter are stacked into a 4 × 4 × 2 volume.](figure:conv/multiple-filters "Each filter makes one output channel.")

In the convolution operations so far, the output was a 2-d image. But by using different filters of the same shape, we can produce a 3-d output image. Remember that each channel of the output is different, because it has gone through a different filter. 

## Putting it together

It is important to put all of this together and know exactly how many parameters and which hyperparameters are needed.

![A 32 × 32 × 3 image becomes 28 × 28 × 6 and then 24 × 24 × 10 through 5 × 5 filters, with the parameter counts.](figure:conv/shrinking-stack "Sizes and parameter counts of two layers. Redrawn after [CS231n Lecture 5](https://www.youtube.com/watch?v=bNb2fEVKeEo&t=3164s).")

In this example, the number of parameters going from the first layer to the second layer is (5 * 5 * 3 + 1)  * 6. Here, the +1 means adding the bias. 

Let us define the general l-th conv layer.

- $$f^{[l]}$$ = filter size, $$p^{[l]}$$ = padding size, $$s^{[l]}$$ = stride size
- Input : $$n_h^{[l-1]} \times n_w^{[l-1]} \times n_c^{[l-1]}$$
- output : $$n_h^{[l]} \times n_w^{[l]} \times n_c^{[l]}$$
- activation_size : $$n_h^{[l]} \times n_w^{[l]} \times n_c^{[l]}$$
- filter size: $$f^{[l]} \times f^{[l]} \times n_c^{[l-1]} \times n_c^{[l]}$$
- bias : $$1 \times 1 \times 1 \times n_c^{[l]}$$
- $$n_{h,w}^{[l]} = \left\lfloor \frac{n_{h,w}^{[l-1]} + 2p^{[l]} - f^{[l]}}{s^{[l]}} \right\rfloor + 1$$
- $$A^{[l]}$$ : $$m \times n_h^{[l]} \times n_w^{[l]} \times n_c^{[l]}$$ 

$$A^{[l]}$$ is the output for a mini batch of m examples. Professor Andrew said that it is convenient to implement the bias with 4 dimensions. My personal guess is that he meant the logic is easier to follow because positions are accessed with the same dimensions as the weights. The cs231n assignment handles it with 1 dimension, and I think this is just a difference in coding style.


# Other Layer

A Convolution Neural Net does not consist only of conv layers. There are other layers too. Let us look at one of them, the pooling layer.

## Max Pooling Layer

![The largest value of each 2 × 2 region of a 4 × 4 feature map is kept: 9, 2, 6 and 3.](figure:conv/max-pooling "2 × 2 max pooling with stride 2.")

The max pooling layer is an operation that takes the maximum value in each region as the filter strides over the input. In box 1 (blue) the pixel values are large, which means that various features have been found (e.g. the cat's eyes, nose, mouth). In box 2 (sky blue) the pixel values are relatively small, which means that no features have been found. 

Max pooling is often explained as reducing the image size, but there is a hidden intuition here. The role of max pooling is to let as many features as possible be found. As the filter strides, if a pixel value is high, that is, if there is a feature, the max operation preserves it. If no feature is found, the value of the max operation will be small. 

In other words, we downsample the image, but the max operation lets as many features as possible be found and preserved, so a smaller image has a similar effect. 

In the Stanford lecture, a student asks about the difference between pooling and stride. Professor Serena answers that (as of 2017) quite a few recent architectures replace pooling with stride. But she adds the comment that, in practice, pooling gives better results. Considering the intuition behind pooling, it is an operation with a completely different role from strided convolution, so I personally think it cannot be replaced.

There is also average pooling, but max pooling is said to be the one mainly used. 

As you can see from the picture, the pooling operation is carried out independently for each channel. In other words, it is performed on 2-d inputs.

What is important here is that pooling has no parameters. All the pooling operation needs is a max or average function, so no learnable parameters are needed. 

#  Why Convolution?

At the beginning of this post I said that convolution can reduce the number of parameters compared with an MLP. Let us look in detail at the reason, and at the other reasons for using convolution. 

## Parameter sharing

To make an activation map, convolution uses the same parameters for all pixels. Because the parameters are the same, the same feature can be found at different positions in the image. For example, when we detect vertical edges with a 3 x 3 filter, we do not need different parameters to detect vertical edges on the left side and on the right side of the image. Put differently, we can extract the same features with fewer parameters than a multilayer perceptron. 

## Sparse Connection

Unlike in a Fully Connected Layer, each pixel of the activation map is not connected to every pixel of the input. So even if the image is slightly damaged or slightly shifted, extracting the overall features is not affected much. This is described as capturing translation invariance well. 

# Reference

[Lecture 5 | Convolutional Neural Networks - YouTube](https://www.youtube.com/watch?v=bNb2fEVKeEo&t=3164s)

[Convolutions Over Volume | Coursera](https://www.coursera.org/learn/convolutional-neural-networks/lecture/ctQZz/convolutions-over-volume)
