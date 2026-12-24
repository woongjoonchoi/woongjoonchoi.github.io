---
title: 'Vector, Matrix, Linear Transformation'
description: '3Blue1Brown Linear Algebra: Lec 01~05'
---

With the data-centric AI trend and the rise of large models (e.g. LLMs) with more than 100 billion parameters, many deep learning engineers can now easily build a model that solves the problem they want, as long as they are given an adequate and sufficient amount of data. But creating data and scaling up parameters takes considerable resources. So engineers and scientists still need problem-solving skills: breaking an existing problem into several subproblems, or modifying the details of popular, widely used models. Seen at a low level, a deep learning model is made of matrix multiplications. In other words, you need to be able to interpret operations on matrices and vectors. Rather than thinking of them simply as multiplications of scalars, you need to know what mathematical meaning they have. As a starting point, in this post we will look at vectors and matrices from a geometric point of view.


## Vector
Deep learning is made of matrix multiplication, so it may seem unrelated to vectors. But the rows and columns of a matrix are vectors. So a matrix can be seen as a concatenation of vectors, and to understand matrix multiplication we have to understand vectors.
### What is it?
How you think of a vector will depend on your field.
- Physics: an arrow with a length and a direction.
- Computer Science: a list of numbers. Each number has some meaning.
- Math: an object on which you can perform operations such as add and multiply.

<!-- $$ \begin{bmatrix} 2 \\ 3 \end{bmatrix} +  \begin{bmatrix} 2 \\ 3 \end{bmatrix}$$    -->


### Operation and Coordinate Systems 
A vector is an arrow placed in some coordinate system. It has a start point and an end point, and unlike in physics, from the linear algebra point of view a vector is always the same vector wherever it is located. That is, if there is a vector in the xy plane, we can always place its start point at the origin.  
From the computer science point of view, the vector  $$ \begin{bmatrix} 2 \\ 3 \end{bmatrix}$$  is located +2 away along the y-axis and +3 away along the x-axis.   
Adding vectors means placing the start point of vector B at the end of vector A, and connecting the start point of A to the end point of B. Seen in a coordinate system,   $$ \begin{bmatrix} x1 \\ y1 \end{bmatrix} +  \begin{bmatrix} x2 \\ y2 \end{bmatrix}$$   becomes $$ \begin{bmatrix} x1+x2 \\ y1+y2 \end{bmatrix}$$ . 
Multiplying a vector means multiplying the vector by a number. For example, it becomes $$ c \cdot \begin{bmatrix} 2 \\ 3 \end{bmatrix} = \begin{bmatrix} 2 \cdot c \\ 3\cdot c \end{bmatrix} $$ .  If you multiply a vector by 1.7, its length becomes 1.7 times as long; if you multiply it by -3, the vector is flipped horizontally along the line it lies on, and its length triples.  This is called "scaling".  

 <!-- $$ c \cdot \begin{bmatrix} 2 \\ 3 \end{bmatrix} = \begin{bmatrix} 2 \cdot c \\ 3\cdot c \end{bmatrix} $$   -->

#### n-dim vector

A vector can also exist in the xyz plane, or in an n-dimensional plane. For example, there can be a vector $$ \begin{bmatrix} 2 \\ 3 \\ 4\end{bmatrix}$$ . There can be a 6-dimensional vector  $$ \begin{bmatrix} 2 \\ 3 \\ 4 \\5 \\ 6 \\ 7 \end{bmatrix}$$ .  The addition and multiplication operations apply to these vectors in the same way. 


 <!-- $$ \begin{bmatrix} 2 \\ 3 \\ 4\end{bmatrix}$$ -->
## Linear Combination
We looked at vector operations, and those operations were computed by multiplying a vector by a specific scalar. In real vector operations we cannot know which scalar will be multiplied, so we need to be able to interpret operations on vectors multiplied by arbitrary scalars. This is called a linear combination, and we will look at how to interpret it from a geometrical point of view.
### basis vector
For example, given an xy coordinate, we interpret it as x-coordinate x1 and y-coordinate y1. From now on, however, let us regard them simply as scalars.  
In the xy coordinate system there are special vectors $$\hat{i}  ,  \hat{j}$$ . They are $$\hat{i} = \begin{bmatrix} 1 \\ 0 \end{bmatrix}  ,  \hat{j} = \begin{bmatrix} 0 \\ 1 \end{bmatrix} $$ .  
For example, the vector $$ \begin{bmatrix} 3 \\ 2 \end{bmatrix} $$ becomes $$ 3\cdot \hat{i}  + 2  \cdot \hat{j}$$ .

#### different basis vector

Suppose the basis vectors are $$\hat{i} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}  ,  \hat{j} = \begin{bmatrix} 1 \\ 2 \end{bmatrix} $$ . Then the vector $$ \begin{bmatrix} 3 \\ 2 \end{bmatrix} $$ , $$ \begin{bmatrix} 3 \\ 2 \end{bmatrix} $$ , becomes $$ 3\cdot \hat{i}  + 2  \cdot \hat{j}  =3 \cdot \begin{bmatrix} 2 \\ 1 \end{bmatrix} + 2 \cdot \begin{bmatrix} 1 \\ 2 \end{bmatrix} =  \begin{bmatrix} 8 \\ 7 \end{bmatrix} $$ .
### Span
The span of vectors is the set of vectors you can get by multiplying the basis vectors by arbitrary scalars. Let us look at several examples.

- case1 :$$  \overrightarrow a + y \cdot \overrightarrow b   ,\qquad  \overrightarrow a \neq \emptyset , \overrightarrow b \neq \emptyset $$
  - In this case, the span will be an arbitrary line.
- case2 :$$ x \cdot \overrightarrow a + y \cdot \overrightarrow b   ,\qquad \overrightarrow a = c \cdot \overrightarrow b , \overrightarrow a \neq \emptyset , \overrightarrow b \neq \emptyset ,  c \neq 0 $$
  - In this case too, the span will be an arbitrary line.
- case3 :$$ x \cdot \overrightarrow a + y \cdot \overrightarrow b   ,\qquad  \overrightarrow a  = \emptyset , \overrightarrow b =  \emptyset $$
  - In this case, it will be the origin.
  
#### Vector as Points
When we consider vectors we will be considering their span, and if we regard a vector as a line, we have to consider countless lines. So we will think of vectors as points. 

## Linear Transformation
A linear combination can be seen as the multiplication of a vector and a matrix. We interpreted vector operations in a geometrical view, but we have not yet interpreted the multiplication of a vector and a matrix that way. Let us interpret the multiplication of a vector and a matrix from a geometrical point of view. 

### Why use term Transformation ?
When a vector is seen as a point, transforming a vector can be seen as a function. A transformation can be viewed, by visualizing vectors, as moving every input vector to produce the output vectors. 
### Non-linear vs Linear
Arbitrary transformations are complicated to define, but in linear algebra transformations are limited to a special form.
This is called a linear transformation, and it satisfies the following properties.
- All lines remain straight, without bending, after the transformation.
- The origin is still the origin after the transformation.
- The grid stays "parallel" and keeps the same "spacing" after the transformation.

Then what are some examples of non-linear transformations?
- A transformation that makes the grid lines bend
- Straight lines are kept, but the origin moves
- The grid lines stay parallel and the origin is kept, but the spacing of the grid lines changes, so an arbitrary straight line is transformed into a curve 


### Vector view
Let us look at linear transformations from the vector point of view. To do so, we only need to know how the two basis vectors $$ \hat i , \hat j$$ are transformed. The transformation of other vectors is obtained from the transformed basis vectors.  
For example, let $$ \overrightarrow v =  -1 \cdot \hat i + 2 \cdot \hat j $$ .  
After the transformation, $$ \overrightarrow v $$ is the sum of -1 times the transformed $$ \hat i$$ and 2 times the transformed $$\hat j $$ . This is because before the transformation $$ \overrightarrow  v $$ is made up of the basis vectors $$ \hat i , \hat j $$ , and the same linear combination is kept after the transformation. 
That is, $$ \text{transformed } \overrightarrow{v} =  -1 \cdot \text{transformed } \hat{i} + 2 \cdot \text{transformed } \hat{j} $$ . So if we know the transformed $$ \hat i , \hat j $$ , we can infer the transformed $$ \overrightarrow v $$ . 

<!-- $$ \text{transformed } \overrightarrow{v} =  -1 \cdot \text{transformed } \hat{i} + 2 \cdot \text{transformed } \hat{j} $$ -->
### Matrix View
We can look at this from the matrix point of view instead of the vector point of view. 
For example, consider the matrix and vector $$ \begin{bmatrix} a & b \\ c &  d \end{bmatrix}  \begin{bmatrix} x \\ y \end{bmatrix}$$ . This is the same equation as $$ x \cdot \begin{bmatrix} a \\ b \end{bmatrix}  + y \cdot \begin{bmatrix} c \\ d \end{bmatrix} $$ . That is, think of  $$ \begin{bmatrix} a \\ b \end{bmatrix} $$ as $$ \text{transformed } \hat{i} $$  , and $$ \begin{bmatrix} c \\ d \end{bmatrix} $$ as $$ \text{transformed } \hat{j} $$ . x and y are the scalars for the basis vectors. 
For example, a clockwise 90 degree rotation is $$ \begin{bmatrix} 0 & 1 \\ -1 &  0 \end{bmatrix}  $$ , and $$ \text{transformed } \hat{i}  =  \begin{bmatrix} 0 \\ 1  \end{bmatrix} , \text{transformed } \hat{j} = \begin{bmatrix}  -1 \\  0 \end{bmatrix} $$ . 

<!-- $$ \begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}  $$ -->
<!-- $$ \begin{bmatrix} a \\ b \end{bmatrix} $$ -->


 <!-- $$ x \cdot \begin{bmatrix} a \\ b \end{bmatrix}  + y \cdot \begin{bmatrix} c \\ d \end{bmatrix} $$ -->
<!-- $$ \hat i , \hat j$$ -->

### Composition of Matrices
We have seen how to view a linear transformation as a matrix. Then what happens if we apply linear transformations one after another?   
> The result will be some linear transformation.  


This is expressed as a multiplication of matrices. Let us take an example. 
Let us apply $$\begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix} $$ , a 90 degree clockwise rotation, and  $$\begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix} $$ , a shear transformation. The new $$ \hat i , \hat j $$ will be  $$ \begin{bmatrix} 1 \\ 1 \end{bmatrix}  , \begin{bmatrix} -1 \\ 1 \end{bmatrix}$$ respectively.  That is, $$ \begin{bmatrix} 1 &-1 \\ 1& 0 \end{bmatrix} $$ is the final linear transformation. It can be seen as one transformation, not 2 consecutive ones.  
So, since $$ \begin{bmatrix} 1& 1 \\ 0& 1 \end{bmatrix}  \begin{bmatrix} 0 &-1 \\ 1& 0 \end{bmatrix}  =  \begin{bmatrix} 1 &-1 \\ 1 &0 \end{bmatrix}  $$ , the product of two matrices is, from the geometric point of view, the same as applying one transformation and then applying another.   
Remember that the transformation on the right is applied first, and then the one on the left. This comes from the composite function f(g(x)), so you have to read from right to left. 

Let us consider the arbitrary matrices $$ \begin{bmatrix} 0 & 2 \\ -1 & 0 \end{bmatrix}  \begin{bmatrix} 1 &1 \\ -2& 0 \end{bmatrix}  =  \begin{bmatrix} ?& ? \\ ?& ? \end{bmatrix}  $$ .  Here the new matrix will be the final $$ \hat i ,\hat j $$ . 
Let us name the matrices M1 and M2, starting from the left. After the M2 transformation, $$ \hat i , \hat j$$ become $$ \begin{bmatrix} 1 \\ 1 \end{bmatrix}   , \begin{bmatrix} -2 \\ 0 \end{bmatrix}  $$ . If we then apply the M1 transformation, $$ \hat i $$ will be $$\begin{bmatrix} 0 &2 \\ -1 &0 \end{bmatrix} \begin{bmatrix} 1 \\ 1 \end{bmatrix} \begin{bmatrix}  2 \\ 1\end{bmatrix} $$ , and $$ \hat j $$ will be $$\begin{bmatrix} 0 &2 \\ -1& 0 \end{bmatrix} \begin{bmatrix} -2 \\ 0 \end{bmatrix} \begin{bmatrix}  0 \\ -2\end{bmatrix} $$ . 

### Matrix Multiplication Order is Important?
Does the order of a matrix product matter? The answer is yes.  
This can be proven with equations, but it is also good to think about it from the geometric point of view. Geometrically, different transformations are applied to two different basis vectors, so the results will not always be the same. 
### Matrix associativity 
That the equation $$ (AB)C = A(BC) $$ holds is called the associativity rule. You can prove it by setting up arbitrary matrices, but it can also be proven from the geometric point of view.   
In the case of (AB)C, we apply the transformation of C and then the transformation of (AB). Since a matrix product represents consecutive transformations, the result is the basis vectors with the transformations of B and then A applied in succession. 
In the case of A(BC), (BC) also represents consecutive transformations, so the transformations of C and B are applied, and then the transformation of A. The same transformations are applied in the same order, so the associativity rule holds. 
<!-- $$ \begin{bmatrix} 1 1 \\ 0 1 \end{bmatrix}  \begin{bmatrix} 0 -1 \\ 1 0 \end{bmatrix}  =  \begin{bmatrix} 1 -1 \\ 1 \ 0 \end{bmatrix}  $$  -->
## Summary

In this post we looked at vectors, matrices and linear transformations in a geometrical view. Today's content can be summarized as follows.
- Linear combinations with arbitrary scalars represent a space of a certain dimension, and this is called the span.
- A linear combination can be expressed as a vector-matrix multiplication, which is a transformation of the basis vectors.
- Applying linear transformations several times is the same as multiplying the corresponding matrices.


## References
[3blue1brown-linear algebra](https://www.youtube.com/watch?v=XkY2DOUCWMU&list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab&index=4)
