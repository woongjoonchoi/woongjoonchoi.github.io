---
title: 'Convolution Assignment from Scratch'
description: 'DeepLearning.ai DLS Convolution'
---

I solved the convolution operation problems in the DeepLearning Specialization using only the input and output docstrings, without the hints. Most deep learning frameworks support the convolution operation, but I learned a lot by implementing it myself. 





# Convolution forward

```python
# GRADED FUNCTION: conv_forward

def conv_forward(A_prev, W, b, hparameters):
    """
    Implements the forward propagation for a convolution function
    
    Arguments:
    A_prev -- output activations of the previous layer, 
        numpy array of shape (m, n_H_prev, n_W_prev, n_C_prev)
    W -- Weights, numpy array of shape (f, f, n_C_prev, n_C)
    b -- Biases, numpy array of shape (1, 1, 1, n_C)
    hparameters -- python dictionary containing "stride" and "pad"
        
    Returns:
    Z -- conv output, numpy array of shape (m, n_H, n_W, n_C)
    cache -- cache of values needed for the conv_backward() function
    """
    # Did not make good use of unpacking
    n_H_prev = int(A_prev.shape[1])
    n_W_prev = int(A_prev.shape[2])
    n_C_prev = int(A_prev.shape[3])
    m = int(A_prev.shape[0])
    n_C =int(W.shape[-1])
    f = int(W.shape[0])
    p = hparameters['pad']
    s= hparameters['stride']
    A_pad  = zero_pad(A_prev , p)
    n_H  = int(np.floor((n_H_prev+2 * p - f) / s + 1 ))
    n_W = int(np.floor((n_W_prev +2 *p -f) /s + 1))
    Z  = np.zeros((m,n_H,n_W,n_C))

    # When coming up with the for loops, I did not look for the pattern in the repetitive parts and group them
    # Once the pattern of the repetitive part was derived, I did not think about the step of applying this general formula ( did not compute vert_start, vert_end,hori_start,hori_end
        # ) and unconsciously computed it right away (derived h*s, h*s + f .. directly)
    for i in range(m):
        for c in range(n_C):
            for h in range(n_H) :
                for w in range(n_W) :
                        Z[i,h,w,c] = conv_single_step(A_pad[i,h*s : h*s +f , w *s : w*s + f ,:].reshape((f,f,-1)) 
                            ,W[:,:,:,c].reshape(f,f,n_C_prev) , b[:,:,:,c].reshape(1,1,1))
    cache=(A_prev,W,b,hparameters)
    return Z ,cache
```

This assignment is to implement the forward operation of 1 convolution layer from scratch. I got the right answer, but I felt that the process by which I reached it was not logical.

The forward operation of a convolution layer repeats, countless times, the convolution operation that makes 1 output pixel. Looking at 1 channel of the input and the filter, given a hyperparameter called stride, we move the filter by that interval and perform the convolution operation to make 1 output pixel. In other words, there is a repetitive pattern of moving by the stride and producing outputs, which is why an iterative algorithm with a for statement is used. Since there is a repetitive pattern, you have to generalize the position of the filter, but instead of finding the repetitive pattern, I generalized the process of repeating m * n_C * n_H * n_W times all at once. I think this happened because I already roughly knew what the result would look like, so I skipped logical steps in my thinking. 

The logical process, as I see it, is as follows. 

1. Consider 1 input and 1 filter.
2. The filter moves vertically and horizontally and executes the convolution operation.
3. The operation is repeated vertically and horizontally; let us fix the vertical direction and think about the operation in the horizontal direction.
4. The interval in the horizontal direction is the stride. So hori_start = ws, hori_end = ws + f. Since there is a repetitive pattern, the algorithm is built iteratively with a for statement.
5. The interval in the vertical direction is also the stride. So vert_start = hs, vert_end = vs + f. Since there is a repetitive pattern, the algorithm is built iteratively with a for statement. 
6. Through steps 4 and 5, we can define the forward propagation of a convolution layer for 1 input and 1 filter. 
7. This is repeated for the n_C channels, and repeated over the batch of m. Forward propagation is performed n_C times, and this is repeated over the batch of m. 

I skipped all of this reasoning and derived only the result. I used a for statement because it felt like I should use a for expression, so all I did was coding. There was no process of thinking about the problem and translating it, so I could not say that I fully understood it. 

Also, apart from convolution, I did not make good use of python's unpacking. I could have coded this easily by unpacking the shape, but instead I used several lines, less efficiently. Ideally, I think it could be fixed as below.



```python
# GRADED FUNCTION: conv_forward

def conv_forward(A_prev, W, b, hparameters):
    """
    Implements the forward propagation for a convolution function
    
    Arguments:
    A_prev -- output activations of the previous layer, 
        numpy array of shape (m, n_H_prev, n_W_prev, n_C_prev)
    W -- Weights, numpy array of shape (f, f, n_C_prev, n_C)
    b -- Biases, numpy array of shape (1, 1, 1, n_C)
    hparameters -- python dictionary containing "stride" and "pad"
        
    Returns:
    Z -- conv output, numpy array of shape (m, n_H, n_W, n_C)
    cache -- cache of values needed for the conv_backward() function
    """
    # Did not make good use of unpacking
    n_H_prev , n_W_prev , n_C_prev ,m =  A_prev.shape
    f , n_C = W.shape
    p = hparameters['pad']
    s= hparameters['stride']
    A_pad  = zero_pad(A_prev , p)
    n_H  = int(np.floor((n_H_prev+2 * p - f) / s + 1 ))
    n_W = int(np.floor((n_W_prev +2 *p -f) /s + 1))
    Z  = np.zeros((m,n_H,n_W,n_C))

    # When coming up with the for loops, I did not look for the pattern in the repetitive parts and group them
    # Once the pattern of the repetitive part was derived, I did not think about the step of applying this general formula ( did not compute vert_start, vert_end,hori_start,hori_end
        # ) and unconsciously computed it right away (derived h*s, h*s + f .. directly)
    for i in range(m):
        for c in range(n_C):
            
            for h in range(n_H) :
            	vert_start = h * s
                vert_end= h*s +f
            	for w in range(n_W) :
                    	hori_start = w *s
                        hori_end = w*s +f
                        Z[i,h,w,c] = conv_single_step(A_pad[i,vert_start : vert_end , hori_start : hori_end ,:].reshape((f,f,-1)) 
                            ,W[:,:,:,c].reshape(f,f,n_C_prev) , b[:,:,:,c].reshape(1,1,1))
    cache=(A_prev,W,b,hparameters)
    return Z ,cache
```





# Conv Pooling Forward

The pooling layer basically has a similar format to the conv layer. However, one idea that sets it apart here is that the pooling operation was treated as a function object. Thinking simply, a different pooling operation has to be used depending on the mode, so code that controls the flow with an if statement had to be placed inside the for statement. But since this itself is just performing the operation of the layer, the pooling operation is returned as a function object, and it was abstracted so that inside the for statement the pooling operation is performed regardless of whether it is max or average. 

```python
def pool_forward(A_prev, hparameters, mode = "max"):
    """
    Implements the forward pass of the pooling layer
    
    Arguments:
    A_prev -- Input data, numpy array of shape (m, n_H_prev, n_W_prev, n_C_prev)
    hparameters -- python dictionary containing "f" and "stride"
    mode -- the pooling mode you would like to use, defined as a string ("max" or "average")
    
    Returns:
    A -- output of the pool layer, a numpy array of shape (m, n_H, n_W, n_C)
    cache -- cache used in the backward pass of the pooling layer, contains the input and hparameters 
    """
    def cus_pool(mode):
        if mode =="max" :
            return np.amax
        else :
            return np.ma.average
    pooling = cus_pool(mode)
    # print(pooling)
    (m , n_H_prev, n_W_prev , n_C_prev) = A_prev.shape
    s , f  = [ v for k,v in hparameters.items()]
    n_H = int(np.floor((n_H_prev-f) /s + 1 ))
    n_W  = int(np.floor( (n_W_prev - f) /s + 1 ))
    n_C = n_C_prev
    A = np.zeros((m,n_H,n_W,n_C))
    for i in range(m):
        for c in range(n_C) :
            for h in range(n_H) :
                vert_start = h*s 
                vert_end = h*s + f
                for w in range(n_W) :
                    hori_start = w *s 
                    hori_end = w*s + f
                    A[i,h,w,c] = pooling(A_prev[i,vert_start:vert_end, hori_start:hori_end , c])

    # print(f'f : {f}  s L {stride}')
    # cache = []
    cache = (A_prev , hparameters)
    return A, cache
```









# Conv_Backward

Convolution backward is probably the part I thought about the longest. I think the main reason was that I had only memorized back propagation in scalar form between single-node graphs, or just the resulting formulas. I did not know how to generalize it and derive it in matrix form.

Some people, when showing a linear transformation in linear algebra, try to derive the transformed coordinates from the matrix, and you could say that this shows no understanding of linear algebra at all. You first define the operation called linear transform, and matrix multiplication is just one of its representations.  

I think back propagation, too, is representing the multiplication operations of the computation graph as matrices. Back propagation is passing partial derivative values to the connected nodes in the computation graph.


$$
\Sigma \Sigma \Sigma F[m,c,w,h] * A[m,c,w' , h'] = Z[m,c,W,H]
$$
 

If F is the kernel, A is the input and Z is the output, the process of computing 1 pixel is as above. 

Since a convolution is not a fully connected layer, the method that uses the transpose of the matrix does not apply. From the computational graph point of view, several input pixels are connected to 1 output pixel. Just as in the convolution operation, for 1 pixel value, that is, for a scalar, you compute the derivatives with respect to the weight, bias and activation and accumulate them. 

If I had to explain the formula, the pixel at position h,w in channel c of the m-th training sample has connections with the pixels of Z[m,hori_start:hori_end,vert_start:vert_end,c] in numpy syntax. 

```python
def conv_backward(dZ, cache):
    """
    Implement the backward propagation for a convolution function
    
    Arguments:
    dZ -- gradient of the cost with respect to the output of the conv layer (Z), numpy array of shape (m, n_H, n_W, n_C)
    cache -- cache of values needed for the conv_backward(), output of conv_forward()
    
    Returns:
    dA_prev -- gradient of the cost with respect to the input of the conv layer (A_prev),
               numpy array of shape (m, n_H_prev, n_W_prev, n_C_prev)
    dW -- gradient of the cost with respect to the weights of the conv layer (W)
          numpy array of shape (f, f, n_C_prev, n_C)
    db -- gradient of the cost with respect to the biases of the conv layer (b)
          numpy array of shape (1, 1, 1, n_C)
    """   
    A_prev, W,b,hparameters = cache
    m , n_H_prev , n_W_prev, n_C_prev= A_prev.shape
    _,n_H,n_W,n_C = dZ.shape
    s , p  = hparameters['stride'] , hparameters['pad']
    f,_,_,_ = W.shape
    dA_prev_padded = np.zeros((m,n_H_prev+2*p , n_W_prev + 2*p , n_C_prev))
    dW = np.zeros((f,f,n_C_prev, n_C))
    db = np.zeros((1,1,1,n_C))
    A_prev_padded  = zero_pad(A_prev,p)
    for i in range(m):
        for c in range(n_C) :
            for h in range(n_H) :
                vert_start = h * s 
                vert_end = h*s +f
                for w in range(n_W) :
                    hori_start = w *s 
                    hori_end = w*s + f
                
                    dA_prev_padded[i,vert_start : vert_end  ,hori_start : hori_end ,: ] += dZ[i,h,w,c] * W[:,:,:,c]
                    dW[:,:,:,c] +=  dZ[i,h,w,c] * A_prev_padded[i,vert_start:vert_end , hori_start:hori_end, :]
                    db[:,:,:,c] += dZ[i,h,w,c]
    dA_prev = dA_prev_padded[:,p:-p , p:-p,: ]
    assert(dA_prev.shape == (m, n_H_prev, n_W_prev, n_C_prev))
    return dA_prev, dW , db
```

# Conv_Pooling_Backward

Unlike the convolution layer, backward propagation through the pooling layer needs some care. 

The max operation preserves only 1 node out of several. In other words, only 1 node can be seen as connected by an edge in the computation graph. That means the derivative is passed only to this node. 

The average operation is the mean value of several nodes. That is, it accumulates the activations and then divides by the number of activations, i.e. the number of parameters of the filter. This fact has to be reflected in backward propagation.

For the max operation, I took advantage of matrix operations by making a mask matrix. It also seems fine to find the position of the max node and then update only that position, but since the mask operation itself is O(1) constant time, I considered it a negligible overhead, and I thought the mask operation was good for computational convenience. 

```python

def create_mask_from_window(x):
    """
    Creates a mask from an input matrix x, to identify the max entry of x.
    
    Arguments:
    x -- Array of shape (f, f)
    
    Returns:
    mask -
    """
    mask = (x == np.max(x))    
    return mask

def distribute_value(dz, shape):
    """
    Distributes the input value in the matrix of dimension shape
    
    Arguments:
    dz -- input scalar
    shape -- the shape (n_H, n_W) of the output matrix for which we want to distribute the value of dz
    
    Returns:
    a -- Array of size (n_H, n_W) for which we distributed the value of dz
    """    
    n_H, n_W  = shape
    a = np.ones((n_H,n_W))
    a[:,:] = dz / (n_H*n_W)
    return a




def pool_backward(dA, cache, mode = "max"):
    """
    Implements the backward pass of the pooling layer
    
    Arguments:
    dA -- gradient of cost with respect to the output of the pooling layer, same shape as A
    cache -- cache output from the forward pass of the pooling layer, contains the layer's input and hparameters 
    mode -- the pooling mode you would like to use, defined as a string ("max" or "average")
    
    Returns:
    dA_prev -- gradient of cost with respect to the input of the pooling layer, same shape as A_prev
    """

    
    m , n_H,n_W,n_C = dA.shape

    A_prev , hparameters = cache
    s , f  = hparameters['stride'] , hparameters['f']
    dA_prev = np.zeros(A_prev.shape)
    for i in range(m):
        for c in range(n_C) :
            for h in range(n_H) :
                vert_start = h * s 
                vert_end = h*s + f
                for w in range(n_W) :
                        hori_start  = w * s
                        hori_end = w*s + f
                        A_slice = A_prev[i,vert_start:vert_end,hori_start:hori_end,c]

                        ## Write the expression from the computational graph point of view
                        ## Think about it from the chain rule point of view 
                        if mode == "max" :
                            masking = create_mask_from_window(A_slice)
                            dA_prev[i,vert_start:vert_end,hori_start:hori_end,c] += dA[i,h,w,c]  * masking
                        elif mode=="average" :
                            masking = distribute_value(dA[i,h,w,c],(f,f))
                            dA_prev[i,vert_start:vert_end,hori_start:hori_end,c] +=  masking
                        
    return dA_prev
```
