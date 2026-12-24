---
title: 'Array Rotation Program'
description: 'Array Rotation problem in geeksforgeeks'
---

Problem Link : [Rotate Array | Practice | GeeksforGeeks](https://practice.geeksforgeeks.org/problems/rotate-array-by-n-elements-1587115621/1#)
There is a problem called rotation array. The task is to move the elements of an array d positions to the left. Elements that go past offset 0 are placed starting from the last offset. Let us solve this problem while improving the solution step by step.

> **Your Task:**
> Complete the function **rotateArr**() which takes the array, D and N as input parameters and rotates the array by D elements. The array must be modified in-place without using extra space. 
>
> **Expected Time Complexity:** O(N)
> **Expected Auxiliary Space:** O(1)
>
> **Constraints:**
> 1 <= N <= `10**6`
> 1 <= D <= `10**6`
> 0 <= arr[i] <= `10**5`





## temp array

```python
class Solution:
    #Function to rotate an array by d elements in counter-clockwise direction. 
    def rotateArr(self,A,D,N):
        #Your code here
        D = D%N
        temp  =  A[:D]
        
        for i in range(D,N) :
            A[i-D] = A[i]
        A[N-D:] = temp
```

1. First, D can be larger than N. Rotating counter-clockwise by N positions leaves everything in place, so if we assume D = m * N + r, moving by N positions m times does not affect the positions of the elements. So we use the modular operation to get r.
2. Since we rotate the array counter-clockwise, we save the D elements on the left. If we save the left part, there is no need to save any state along the way, but if we save the right part, we have to save intermediate state and the number of operations increases. That is why we save the left part.
3. We move the right part by D positions. Each step is a repeating pattern, so we use a for loop to move them.
4. We copy the saved left part into the right part. 

> **Time complexity :** O(n) 
> **Auxiliary Space :** O(d)



## rotation each

The approach above guarantees linear time complexity in Big-O notation, but it uses Auxiliary Space. If Auxiliary Space is not allowed, we have to find another way.

```
class Solution:
    #Function to rotate an array by d elements in counter-clockwise direction. 
    def rotateArr(self,A,D,N):
        #Your code here
        D = D%N
   
        for _ in range(D) :
            temp = A[0]
            for j in range(1,N) :
                A[j-1] = A[j]
            A[-1] = temp
        
```

1. First, D can be larger than N. Rotating counter-clockwise by N positions leaves everything in place, so if we assume D = m * N + r, moving by N positions m times does not affect the positions of the elements. So we use the modular operation to get r.
2. We save the first element.
3. We move the remaining elements one position to the left. It is a repeating pattern, so we use a for loop. We put the saved first element into the last position.
4. We repeat step 3 above, so we use a for loop.

> **Time complexity :** O(n * d) 
> **Auxiliary Space :** O(1)





## juggling

In the solution above, the Auxiliary Space is constant time, but the Time Complexity has grown to O(n*d). If the constraints of the problem are O(n) Time Complexity and O(1) Auxiliary Space, we have to find another way. The idea for constant time Auxiliary Space was covered in the problem above: save a number of elements that is not proportional to the size of the array. For the Time Complexity to be linear time, each element must be moved only once, as we saw above. How can we combine these two ideas?

```python
class Solution:
    #Function to rotate an array by d elements in counter-clockwise direction. 
    def gcd(self,a,b) :
        if b == 0 :
            return a
        else :
            return self.gcd(b , a%b)
    def rotateArr(self,A,D,N):
        #Your code here
        D = D%N
   
        g = self.gcd(N,D)
        for i in range(g) :
            temp  = A[i]
            for j in range(1,N//g) :
                A[(i+(j-1)*D)%N] = A[(i+j*D)%N]
            else :
                A[(i-D)%N] = temp
                
```

The idea of saving the very first element and moving the earlier elements D positions at a time can be seen as a combination of the two solutions above. But there is something to be careful about when applying this idea. 

If the gcd of n and d exists, the relation $$ n = m * g \quad d = q *  g$$ is satisfied. m and q are coprime. When moving d positions to the left, if the offset goes out of range, we add N because of the rotation. This is the same process as the modular operation, so we can compute it with the modular operation. Likewise, the offset (index) of the value that comes into the current position is the current position plus d to the right. If that offset goes out of range, we subtract N, so it matches the result of the modular operation. 

Suppose we move d positions to the left each time. If we take offset 0 as the starting point and move d positions to the left, the next offset will be $$ -D\ , \bmod\ , N $$. After the 2nd move, it will be $$ ({(-D\, \bmod\, N)} - D ) \bmod N $$. Applying the mod operation repeatedly gives the same result, so this is $$(-D\, \bmod\, N) - (D  \bmod N)$$, and by the properties of the modular operation it becomes $$ ({(-2D\, \bmod\, N)} - D ) \bmod N $$. Applying mathematical induction, if we assume that $$(- kD\, \bmod\, N) $$ holds for k, then similarly for k+1

$$
\begin{aligned}
(-kD\, \bmod\, N) - (D  \bmod N) &= (-k-D\, \bmod\, N) \\
&= (-(k+1)D\, \bmod\, N)
\end{aligned}
$$

holds, so we can derive the general formula. Since D is q * g, repeating this m times brings us back to the original position. That is, we can see that the operation of increasing i by 1 from the first position and moving m times has to be repeated d times. 

1. First, D can be larger than N. Rotating counter-clockwise by N positions leaves everything in place, so if we assume D = m * N + r, moving by N positions m times does not affect the positions of the elements. So we use the modular operation to get r.
2. A cycle may occur, so we compute the gcd. 
3. The pattern of moving m times is repetitive, so we use a for loop. Since the problem is to move from right to left, we adapt the solution above and move the value on the right to the left. We must not forget to save the first value.
4. The pattern of moving m times is performed d times, so we use a for loop. Even if the starting index changes, the problem is symmetric, so applying the same pattern of moving m times works as intended. 
5. In the last of the m moves, we assign the very first value to its rotated offset. 

## reverse

When the order of the sequence a is reversed, let us call it ra. If we divide a sequence into two parts a and b, let S = ab.

Then rS = rbra. When the order is reversed, the last offset becomes the starting offset. The starting offset of b ends up at a distance of the length of b. Since the relationship between the elements does not change, only elements of b lie within the length of b from the starting offset, and therefore rb becomes the first part. The same can be applied to ra.

So if we reverse the sequence rarb, we get the sequence ba. 

```

class Solution:
    #Function to rotate an array by d elements in counter-clockwise direction. 
    def reverse(self,A,s,e) :
        for i in range(0 , (e-s+1)//2) :
            temp = A[s+i]
            A[s+i] = A[e-i] 
            A[e-i] = temp

        
    def rotateArr(self,A,D,N):
        #Your code here
        D = D%N
   
        self.reverse(A,0,D-1)
        # print(A)
        self.reverse(A,D,N-1)
        # print(A)
        A = self.reverse(A,0,N-1)
        # print(A)
```

1. The reverse function uses the fact that the sum of the start and end offsets of a section stays constant even as each offset moves toward the center. It moves them gradually for only half the length of the section, swapping the elements. It is a repeating pattern, so we use a for loop. 
2. We slice A at position D and reverse the first part.
3. We reverse the remaining part as well. 
4. We reverse the whole array.
