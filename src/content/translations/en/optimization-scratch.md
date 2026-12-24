---
title: 'Optimization Assignment from Scratch'
description: 'DeepLearning.AI DLS: Optimization'
---

I think the DLS assignments, where you fill in the blanks, are good for learning the overall flow and the key points. But when I review the same assignment, the goal is to understand every detail, so I implemented not only the blanks given as TODO but the whole module from scratch. I noticed several things along the way.

# Gradient Descent

```python
X = data_input
Y = labels
parameters = initialize_parameters(layers_dims)
for i in range(0, num_iterations):
    # Forward propagation
    a, caches = forward_propagation(X, parameters)
    # Compute cost.
    cost += compute_cost(a, Y)
    # Backward propagation.
    grads = backward_propagation(a, caches, parameters)
    # Update parameters.
    parameters = update_parameters(parameters, grads)
```

This is pseudocode for gradient descent. At first I did not think of the part that uses the cache.

## why cache?

Thinking of the gradient descent formula, we use the chain rule to get the derivative of layer l. So we would have to create call frames recursively every time, starting from the loss. 

```python
def backward_propagation(X, Y, cache):
    """
    Implement the backward propagation presented in figure 2.
    
    Arguments:
    X -- input dataset, of shape (input size, number of examples)
    Y -- true "label" vector (containing 0 if cat, 1 if non-cat)
    cache -- cache output from forward_propagation()
    
    Returns:
    gradients -- A dictionary with the gradients with respect to each parameter, activation and pre-activation variables
    """
    m = X.shape[1]
    (z1, a1, W1, b1, z2, a2, W2, b2, z3, a3, W3, b3) = cache
    
    dz3 = 1./m * (a3 - Y)
    dW3 = np.dot(dz3, a2.T)
    db3 = np.sum(dz3, axis=1, keepdims = True)
    
    da2 = np.dot(W3.T, dz3)
    dz2 = np.multiply(da2, np.int64(a2 > 0))
    dW2 = np.dot(dz2, a1.T)
    db2 = np.sum(dz2, axis=1, keepdims = True)
    
    da1 = np.dot(W2.T, dz2)
    dz1 = np.multiply(da1, np.int64(a1 > 0))
    dW1 = np.dot(dz1, X.T)
    db1 = np.sum(dz1, axis=1, keepdims = True)
    
    gradients = {"dz3": dz3, "dW3": dW3, "db3": db3,
                 "da2": da2, "dz2": dz2, "dW2": dW2, "db2": db2,
                 "da1": da1, "dz1": dz1, "dW1": dW1, "db1": db1}
    
    return gradients

```

This is the backpropagation code DLS provides. It unpacks the outputs of all layers from the cache at once and computes the derivatives with the chain rule, and you can see that it does not create any more stack frames. 

## Are there other ways?

If you follow an OOP programming style, you will end up writing it recursively. Since many stack frames are created, there will inevitably be more resource allocation. With around 3 layers, I thought it would be fine to implement it simply like this. (I will actually implement this part in OOP style and add it here later.)
## Going further

Code is, in the end, a tool that has a computer do the calculation for the logic a person thought up. The backpropagation above can be explained with formulas. If you can understand it through general formulas, you should be able to write backpropagation code from the beginning for other, specific examples.   
I attach a [link](https://jonaslalin.com/2021/12/10/feedforward-neural-networks-part-1/) to a general mathematical interpretation.
# Mini Batch

When you use mini-batches, you use shuffling. You could simply say that shuffling lets the model train in a random order and so learn from more general data, but let us break this down in more detail.

The mathematical meaning of a mini-batch is that the loss function changes at every iteration. Unlike batch gradient descent, the loss function is computed with only part of the data, so it is bound to differ. Shuffling goes one step further: by shuffling at every epoch, a different loss function is computed at every epoch. This makes it harder to learn the pattern, which raises the chance of escaping local minima and reaching the global minimum.

## Issue1 How do you implement shuffling in code?

### sol1

When I actually tried to implement shuffling in code, I wondered how to do it. The most basic requirement is that the 1-to-1 function relationship of the X, Y pairs must not change after shuffling. 

```python
np.random.permutation(X,axis=1)
np.random.permutation(Y,axis=1)
```

This is what I tried first. I gave the option `axis = 1` because `axis=0` is the feature dim and `axis=1` represents the data size, so I permuted along `axis=1`. 

However, I found that even if you fix the seed at the beginning, the seed changes to a different value once you have done one permutation. So I had to change the code as below.

```python
np.random.seed(0)
np.random.permutation(X,axis=1)
np.random.seed(0)
np.random.permutation(Y,axis=1)
```

### sol2

```
random_index = list(np.random.permutation(num_examples))
```

This time I tried creating as many indices as the data sample size. 

```

    for i in range(iter_nums) :
      shuffled_X  =np.empty((nx,mini_batch_size))
      shuffled_Y = np.empty((1,mini_batch_size))
      for k,j in enumerate(random_index[i * mini_batch_size:(i+1) * mini_batch_size]) :
        
        shuffled_X[:,k] = X[:,j]
        shuffled_Y[:,k] = Y[:,j]
```

Then, each time, I created an empty array with the same shape as the data, indexed the data with the elements at the random indices, made a copy, and copied it into the empty array. 

```
    for  k ,j in enumerate(random_index[iter_nums * mini_batch_size : ]) :
        # print(k)
        shuffled_X[:,k]  = X[:,j]
        shuffled_Y[:,k] =Y[:,j]
    
```

For the last batch, I handled the computation as a separate base case. But I found that this makes copy and paste happen frequently. 

### sol3

The DLS solution took a similar approach to mine, but the code was written more efficiently.

```
    # Step 1: Shuffle (X, Y)
    permutation = list(np.random.permutation(m))
    shuffled_X = X[:, permutation]
    shuffled_Y = Y[:, permutation].reshape((1, m))
    
```

I made a copy with a single index each time. This solution, however, indexes the whole sequence with indices in an arbitrary random order. This was the first time I learned that Numpy supports this kind of operation. I felt it is good to understand Numpy indexing as indexing rows and columns separated by `,`. You also should not forget that broadcasting is supported for rows and columns. 

```
    for k in range(0, num_complete_minibatches):
        # (approx. 2 lines)
        # mini_batch_X =  
        # mini_batch_Y =
        # YOUR CODE STARTS HERE
        mini_batch_X  = shuffled_X[:,k*mini_batch_size : (k+1) * mini_batch_size]
        mini_batch_Y = shuffled_Y[:,k*mini_batch_size : (k+1) * mini_batch_size]
        
```

So I could see that indexing also becomes relatively simple when creating the mini-batches.

## Issue2 Can't we just make mini-batches as Python lists?

It suddenly occurred to me: can't we make mini-batches as Python lists? The question came up when I first tried it with a list, got a test error saying it was not a numpy array, and changed it back to a numpy array. The answer is that it must be a numpy array.

This is because a Python list performs operations by iteration. In a neural net, however, we turn this into matrices and compute in parallel. That is, we vectorize and perform the operations in parallel. A numpy array supports matrix operations, but a Python list does not. So we have to use numpy arrays. 

## Issue3. Can't we use an append operation when creating mini-batches?

I made numpy_list an empty list and called np.append(), but the shape came out different from what I expected. The reason, as written in the docs, is that np.append flattens the input if you do not specify an axis.

## Issue4. A dim error occurs when calling np.append with an axis specified

When I called np.append, a dim error occurred. The reason is that the dimension of an empty list is not set. So I thought the only way was to create a matrix with the same shape as the mini-batch, and create the mini-batch data by assignment. 

# Mini batch unit test

```

assert n_batches == math.ceil(m / mini_batch_size), f"Wrong number of mini batches. {n_batches} != {math.ceil(m / mini_batch_size)}"
for k in range(n_batches - 1):
    assert mini_batches[k][0].shape == (nx, mini_batch_size), f"Wrong shape in {k} mini batch for X  {mini_batches[k][0].shape}"
    assert mini_batches[k][1].shape == (1, mini_batch_size), f"Wrong shape in {k} mini batch for Y {mini_batches[k][1].shape}"
    assert np.sum(np.sum(mini_batches[k][0] - mini_batches[k][0][0], axis=0)) == ((nx * (nx - 1) / 2 ) * mini_batch_size), "Wrong values. It happens if the order of X rows(features) changes"
    
if ( m % mini_batch_size > 0):
    assert mini_batches[n_batches - 1][0].shape == (nx, m % mini_batch_size), f"Wrong shape in the last minibatch. {mini_batches[n_batches - 1][0].shape} != {(nx, m % mini_batch_size)}"

```

When testing the mini-batch dataset, to check whether there is a last batch I calculated whether m - n_batches * mini_batch_size is greater than 0. I calculated the number of samples in the last batch the same way, and learned that it is cleaner to calculate it with the modulo operation.

# Update parameter with Adam

```python
# GRADED FUNCTION: update_parameters_with_adam

def update_parameters_with_adam(parameters, grads, v, s, t, learning_rate = 0.01,
                                beta1 = 0.9, beta2 = 0.999,  epsilon = 1e-8):
    """
    Update parameters using Adam
    
    Arguments:
    parameters -- python dictionary containing your parameters:
                    parameters['W' + str(l)] = Wl
                    parameters['b' + str(l)] = bl
    grads -- python dictionary containing your gradients for each parameters:
                    grads['dW' + str(l)] = dWl
                    grads['db' + str(l)] = dbl
    v -- Adam variable, moving average of the first gradient, python dictionary
    s -- Adam variable, moving average of the squared gradient, python dictionary
    t -- Adam variable, counts the number of taken steps
    learning_rate -- the learning rate, scalar.
    beta1 -- Exponential decay hyperparameter for the first moment estimates 
    beta2 -- Exponential decay hyperparameter for the second moment estimates 
    epsilon -- hyperparameter preventing division by zero in Adam updates

    Returns:
    parameters -- python dictionary containing your updated parameters 
    v -- Adam variable, moving average of the first gradient, python dictionary
    s -- Adam variable, moving average of the squared gradient, python dictionary
    v_corrected = {}                         # Initializing first moment estimate, python dictionary
    s_corrected = {}                           # Initializing second moment estimate, python dictionary
    """
    corrected_v={}
    corrected_s={}
    for l in range(1, len(parameters)//2 + 1 ) :

        v['dW' + str(l)] = beta1 * v['dW'+str(l)] + (1-beta1) * grads['dW'+str(l)]
        v['db' + str(l)] = beta1 * v['db' + str(l)] + (1-beta1)  * grads['db' + str(l)]
        corrected_v['dW'+str(l)] = v['dW'+str(l)] / (1 - math.pow(beta1 , t))
        corrected_v['db'+ str(l)] = v['db' + str(l)]  / (1 - math.pow(beta1,t))


        s['dW' + str(l)]  = beta2 * s['dW' + str(l)] + (1-beta2) * (grads['dW' +str(l)]) * (grads['dW' +str(l)])
        s['db' + str(l)]  =beta2 * s['db' + str(l)] + (1-beta2) * (grads['db' + str(l)]) * (grads['db' +str(l)])


        corrected_s['dW'+str(l)] =  s['dW' + str(l)] / (1-math.pow(beta2,t)) 
        corrected_s['db' + str(l)]  = s['db' + str(l)] / (1-math.pow(beta2,t))

        parameters['W' + str(l)] -= learning_rate * corrected_v['dW' + str(l)] \
                              /( np.sqrt(corrected_s['dW' + str(l)]   ) +epsilon ) 
        parameters['b' + str(l)] -= learning_rate * corrected_v['db' + str(l)] \
                            /( np.sqrt(corrected_s['db' + str(l)] ) + epsilon )  
    return parameters , v, s , corrected_v  , corrected_s
```

## Issue1 Adam Scaling term

Now, implement the parameters update with Adam. Recall the general update rule is, for $l = 1, ..., L$: 



$$
\begin{cases}
v_{dW^{[l]}} = \beta*_1 v_*{dW^{[l]}} + (1 - \beta_1) \frac{\partial \mathcal{J} }{ \partial W^{[l]} } \\
v^{corrected}*_{dW^{[l]}} = \frac{v_*{dW^{[l]}}}{1 - (\beta_1)^t} \\
s_{dW^{[l]}} = \beta*_2 s_*{dW^{[l]}} + (1 - \beta_2) (\frac{\partial \mathcal{J} }{\partial W^{[l]} })^2 \\
s^{corrected}*_{dW^{[l]}} = \frac{s_*{dW^{[l]}}}{1 - (\beta_2)^t} \\
W^{[l]} = W^{[l]} - \alpha \frac{v^{corrected}*_{dW^{[l]}}}{\sqrt{s^{corrected}_*{dW^{[l]}}} + \varepsilon}
\end{cases}
$$



The Adam formula is as above. When scaling V and S, exponentials of beta1 and beta2 are used as the scaling term. Here I was confused about whether to use l instead of t. I think I mixed up the concepts because there are other networks in which a time step is described as the number of layers passed through. But here the time step means the number of times the gradient has been updated.

## Issue2 grad element-wise

Also, to get S you need to compute grad element-wise, and I got an error when I tried to do it with np.exp2(). I don't know whether np.exp2() can compute it element-wise, but I felt that for an element-wise calculation it is better to just use multiplication.



## Issue3 Update Parameters

When I first wrote the update expression, I wrote `np.sqrt(corrected_s['db' + str(l)]  + epsilon )`, but I found that it has to be written as `np.sqrt(corrected_s['db' + str(l)] ) + epsilon` to avoid an error. I am not sure whether this has a big effect in actual training.
