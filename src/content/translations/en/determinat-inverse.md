---
title: 'Determinant and Inverse in Terms of Geometry and Functions'
description: '3Blue1Brown Linear Algebra: Lec 06~07'
---

The Determinant and the Inverse Matrix can be computed numerically with formulas. Computing them is important. But interpreting them from other points of view is also a great help in understanding Matrix Operations. Getting the value through a formula is very important too; it is probably the most important thing when actually implementing Matrix Operations. If you can interpret them from various points of view, you will be able to apply the most suitable tool for each situation. 


## Determinant
The Determinant of two vectors is the area formed by the two vectors. The value of the determinant can be negative, 0, or positive. You may wonder how an area can be negative. It depends on the positions of the two vectors whose determinant we compute.   
Consider a matrix whose columns are the two vectors. For the sign of the determinant, curl your right hand from the right column vector toward the left column vector: if it points up the sign is +, and if it points down the sign is -. It is similar to the right-hand rule learned in physics. 
As you narrow the angle between the two column vectors, the value goes from + to 0, the positions of the two vectors swap, and then the sign changes to -.
 
### Det in Geometry View
 When you view a matrix as a transformation, the determinant is a value that describes the Transformation. A Transformation maps the entire input space to another space. When the basis vectors i,j are transformed, the transformed basis vectors are the column vectors of the matrix.   
 In other words, the area formed by the basis vectors goes from 1 to the value of the determinant of the matrix.   
 Generalizing this, any area is also scaled by the determinant after the transformation. This is because a linear transformation satisfies $$ T(X+Y) = T(X) + T(Y) , T(cX)=c T(X)$$ , so even spacing is preserved after the transformation. So the area of a small square is also scaled by the value of the determinant. From the point of view of series, any area can be seen as the sum of infinitely many small squares. If one side of a very small square is $$ \Delta x $$ and one side of the transformed very small square is $$ \Delta x' $$ , then 
 $$ \sum (\Delta x')^{2} = \sum det(A) (\Delta x)^{2} = det(A) \sum  (\Delta x)^{2}  $$  
 so any area is scaled by the value of the determinant. 

### Independent of the Coordinate System

Whatever coordinate system a Transformation Matrix is applied in, it transforms the basis vectors of that coordinate system into its column vectors. Since the basis vectors are always the same regardless of the coordinate system, we can say that it is independent of the coordinate system. So when some transformation matrix is given, computing its determinant tells you how it transforms.




## Inverse

Since an Inverse Matrix is a Matrix, it can be seen as a Transformation. If you multiply the transformed space by the Inverse Matrix, you return to the original space. When interpreting an Inverse Matrix, you have to check whether the determinant of the Matrix is 0, because if it is 0 the Inverse matrix does not exist.

 The determinant being 0 means that the Input space is collapsed. For example, if the input space is 3-d, it can become a plane, a line, or the origin. I will try to explain, from the point of view of the space collapsing, why the inverse matrix does not exist when the determinant is 0. 

### Function View
A Transformation Matrix maps the input space to the output space. So it can be seen as a function. An Inverse matrix can likewise be seen as a function.  
If the determinant is 0, mapping from the output space back to the input space would have to be a 1:N mapping. A function requires the relation between input and output to be 1:1, so this violates the definition of a function, and therefore the inverse matrix does not exist if the determinant is 0. 

### All b View

$$ X = A^{-1} b $$ is the equation when we assume that the inverse matrix exists. If the determinant is 0 and the space collapses, all b cannot represent every point of the input. So from the point of view of b, a solution X exists for some b but not for other b, so the solution X cannot be found. Since a function is a 1:1 mapping, there is no mapping from b to the whole of the original input space X. So, interpreted from the point of view of all b as well, the inverse matrix does not exist when the determinant is 0.

### Kernel Space 


What is called the Kernel Space or Null space is the set of the zero vector and non-zero vectors that satisfy $$ AX  = 0 $$ . If the Input space is 3-d, the Null Space can be a 2-d plane or a 1-d line. The kernel space always includes the zero vector, because the zero vector is always transformed into the zero vector.
