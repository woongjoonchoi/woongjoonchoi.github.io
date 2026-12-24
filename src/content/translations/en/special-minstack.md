---
title: 'Special Stack'
description: 'Special Stack'
---

A Stack is a data structure that follows the FIFO (First In First Out) principle. A representative place where it is used is computer memory. While storing elements in a Stack, you may also want to keep properties such as the max or min of the data set. An ordinary Stack does not keep properties like max and min. For example, among data structures there is the Heap, which returns the minimum with O(1) time complexity regardless of the size of the data. It is different from a Heap, but a Stack can also be made to return the minimum with O(1) time complexity regardless of the size of the data. 

# Problem Statement

**Question:** Design a Data Structure SpecialStack that supports all the stack operations like push(), pop(), isEmpty(), isFull() and an additional operation getMin() which should return minimum element from the SpecialStack. All these operations of SpecialStack must be O(1). To implement SpecialStack, you should only use standard Stack data structure and no other data structure like arrays, list, . etc. 

link : [[Special Stack Practice  GeeksforGeeks]](https://www.geeksforgeeks.org/design-and-implement-special-stack-data-structure/)

Design a data-structure **SpecialStack** that supports all the stack operations like **push()**, **pop()**, **isEmpty()**, **isFull()** and an additional operation **getMin()** which should return **minimum** element from the SpecialStack. Your task is to **complete all the functions**, using stack data-Structure.


**Example 1:**

```
Input:
Stack: 18 19 29 15 16
Output: 15
Explanation:
The minimum element of the stack is 15.
```

 


**Your Task:**
Since this is a function problem, you don't need to take inputs. You just have to complete 5 functions, **push()** which takes the stack and an integer x as input and pushes it into the stack; **pop()** which takes the stack as input and pops out the topmost element from the stack; **isEmpty()** which takes the stack as input and returns true/false depending upon whether the stack is empty or not; **isFull()** which takes the stack and the size of the stack as input and returns true/false depending upon whether the stack is full or not (depending upon the
given size); **getMin()** which takes the stack as input and returns the minimum element of the stack. 
**Note:** The output of the code will be the value returned by **getMin()** function.


**Expected Time Complexity:** O(N) for getMin, O(1) for remaining all 4 functions.
**Expected Auxiliary Space:** O(1) for all the 5 functions.


**Constraints:**
1 ≤ N ≤ 104

# Simple but not efficient solution

Keep in mind that the min value is the min value among the elements of the stack. Thinking simply, you might say: why not just update min_value every time an operation is done on the stack? However, once min_value is first set and push and pop operations are repeated, min_value keeps changing. When popping, there is no way to decide whether to restore the previous min_value or not. There is no way to remember the previous min_value. So this method cannot be used.



# Sol1

From the hint above, we can see that only the problem of the previous min_value has to be solved. The elements of the stack change with push and pop operations, and not being able to remember the previous value means that there is no link, that is, no mapping, between the elements of the original stack and min_value. If a mapping between the original stack and min_value is maintained, min_value becomes a sequence that holds several values. And since the mapping is maintained, stack operations can be applied to it. 





```python
# Python3 program for the
# above approach
# A simple stack class with 
# basic stack funtionalities
class stack:
 
  def __init__(self):
 
    self.array = []
    self.top = -1
    self.max = 100 
 
  # Stack's member method to check
  # if the stack is empty
  def isEmpty(self):
 
    if self.top == -1:
      return True
    else:
      return False 
 
  # Stack's member method to check
  # if the stack is full 
  def isFull(self): 
     
    if self.top == self.max - 1:
      return True
    else:
      return False  
 
  # Stack's member method to
  # insert an element to it  
 
  def push(self, data):
 
    if self.isFull():
      print('Stack OverFlow')
      return
    else:
      self.top += 1
      self.array.append(data)    
 
  # Stack's member method to
  # remove an element from it
  def pop(self):
 
    if self.isEmpty():
      print('Stack UnderFlow')
      return
    else:
      self.top -= 1
      return self.array.pop()
 
# A class that supports all the stack 
# operations and one additional
# operation getMin() that returns the
# minimum element from stack at
# any time.  This class inherits from
# the stack class and uses an
# auxiliary stack that holds
# minimum elements 
class SpecialStack(stack):
 
  def __init__(self):
    super().__init__()
    self.Min = stack() 
 
  # SpecialStack's member method to
  # insert an element to it. This method
  # makes sure that the min stack is also
  # updated with appropriate minimum
  # values
  def push(self, x):
 
    if self.isEmpty():
      super().push(x)
      self.Min.push(x)
    else:
      super().push(x)
      y = self.Min.pop()
      self.Min.push(y)
      if x <= y:
        self.Min.push(x)
      else:
        self.Min.push(y) 
 
  # SpecialStack's member method to 
  # remove an element from it. This
  # method removes top element from
  # min stack also.
  def pop(self):
 
    x = super().pop()
    self.Min.pop()
    return x 
 
  # SpecialStack's member method
  # to get minimum element from it.
  def getmin(self):
 
    x = self.Min.pop()
    self.Min.push(x)
    return x
 
# Driver code
if __name__ == '__main__':
   
  s = SpecialStack()
  s.push(10)
  s.push(20)
  s.push(30)
  print(s.getmin())
  s.push(5)
  print(s.getmin())
 
# This code is contributed by rachitkatiyar99
```



1. Create the Original Stack and the MinStack. 
2.  When Push to original stack
   1. If stack empty : 
      1. Push(element) to minstack
   2. if stack not empty :
      1. if top of minstack <= element : 
         1. Push minstack top to minstack
      2. else :
         1. Push element to minstack
3. When Pop from minstack 
   1. Pop from minstack



For the Pop operation, the minstack and the original stack always correspond to each other, so when the Original Stack pops, you just pop the minstack along with it. 







# Sol2

The problem with Sol1 is that the minstack takes O(n) space complexity. Do we really have to map a minimum to every element of the stack? In Sol1, you can see that the value of the element in the minstack changes at the moment the min value is updated. So if we know which min_value in the minstack is mapped when the min value is updated in the original stack, we can always get the min_value. 

```python
class MinStack:
    
    def __init__(self):
        self.stack = []
        self.min_stack = []
    def push(self, val: int) -> None:
        self.stack.append(val)
        if len(self.min_stack)==0 or val <= self.getMin() :
            self.min_stack.append(val)
    def pop(self) -> None:
        if len(self.stack) == 0 or self.stack.pop() == self.getMin() :
            self.min_stack.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        return self.min_stack[-1]


# Your MinStack object will be instantiated and called as such:
# obj = MinStack()
# obj.push(val)
# obj.pop()
# param_3 = obj.top()
# param_4 = obj.getMin()
```

1. Push
   1. if stack size == 0:
      1. push to minstack
      2. push to original stack
   2. original stack size > 0 :
      1. push to org stack
      2. if getmin() <= ele :
         1. push to min stack
2. Pop
   1. if stack.size < 0 :
      1. not Operation

   2. if stack.size > 0 :
      1. if getmin() == original stack.pop() 
         1. minstack.pop()


## Q1. Why duplicate the min value? 

Looking at the algorithm, you can see that the same min value is stored in the min stack more than once. You could say that storing the min value only once is more efficient in terms of space complexity. I explained above that by mapping the min value to the elements of the stack, the previous min value can be restored. If we do not store duplicate min values, we cannot know when to pop from the min stack. 

Splitting this into concrete cases: 

- If the min_value is unique:
  - Just follow the algorithm explained above.
- If there are multiple min_values: 
  - You have to mark which element is the first min_value.

In other words, you end up having to implement 2 kinds of mapping. That is, you have to attach a flag variable to the minstack every time to indicate whether there are multiple min_values, which adds O(n) overhead in space complexity. So it can be considered inefficient.



# Sol3

To sum up the 2 solutions above, a 1:1 mapping has to be made between min_value and the elements of the stack. Do we really need additional storage to make a 1:1 mapping?

A map means a function. A function is a relation that, given a key, matches it to a value. If the relation that assigns a value for a given key can be defined mathematically, the O(n) auxiliary space complexity will not occur. If we put the mathematically defined value in the stack, it should be possible to preserve 2 values without auxiliary space complexity. 

## ver 1

```
class stack:
    def __init__(self):
        self.s=[]
        self.minEle=None
        
    def push(self,x):
        if self.minEle == None :
            self.minEle = x
            self.s.append(x)
            
        elif self.minEle > x :  
            self.s.append(2*x - self.minEle)
            self.minEle = x
        else :
            self.s.append(x)
        #CODE HERE
        
    def pop(self):
        if len(self.s) == 0:
            return -1
        if len(self.s) == 1 :
            self.minEle = None
            return self.s.pop()
        if self.minEle > self.s[-1] :
            x = self.minEle
            self.minEle = 2 * self.minEle - self.s.pop()
            return x
        else :
            return self.s.pop()
        #CODE HERE
        

    def getMin(self):
        #CODE HERE
        if len(self.s) == 0 :
            return -1
        return self.minEle

#{ 
#  Driver Code Starts
#contributed by RavinderSinghPB
if __name__ == '__main__':
    t = int(input())
    for _ in range(t):
        q = int(input())

        arr = [int(x) for x in input().split()]

        stk=stack()  

        qi = 0
        qn=1
        while qn <= q:
            qt = arr[qi]

            if qt == 1:
                stk.push(arr[qi+1])
                qi+=2
            elif qt==2:
                print(stk.pop(),end=' ')
                qi+=1
            else:
                print(stk.getMin(),end=' ')
                qi+=1
            qn+=1
        print()

# } Driver Code Ends
```





Since min_value has to be computed and returned with O(1) complexity, it seems we need to make a function that has min_value as its key. 

When an element comes into the stack, the relation is one of min_value > element or min_value <= element. 

The algorithm is as follows.



1. Push	 
   1. if min_value == None :
      1. min_value = element
      2. stack.push(element)
   2. min_value <= element :
      1. push element stack
   3. min_value > element :
      1. push 2*element - min_value
      2. min_value = element
2.  Pop
   1.  if stack size == 0 :
      1. return -1
   2. if stack size == 1 :
      1. min_value = None
      2. stack.pop()
   3. min_value > stack.top() :
      1.  min_value = 2 * min_value -  stack.top() 
      2. stack.pop()
   4. min_value < stack.top() 
      1. stack.pop()



Unlike before, duplicates of min_value are not allowed. This is because for the first min_value that appears, we compute the value of a mathematical function and push it onto the stack, so we can find its position without attaching a separate flag.

To explain the algorithm as a whole: when min_value <= element, we push just as in an ordinary stack. When min_value > element, we compute 2 * element - min_value and push it onto the stack. To know that an element of the stack represents the function relation with min_value, we need a criterion. To use a criterion different from min_value <= element, we need the criterion min_value > element. At this point min_value is the updated min_value. So before updating min_value to element, we have to make an f such that element < f(element,min_value). Since element < min_value, element-min_value < min_value holds. However, we do not know how large the difference between the two is, so an overflow could occur. So, using the fact that element - min_value < 0, we can derive the relation element - min_value + element < min_value. 



## ver2

Could we return a set of values, rather than 1 value, from 1 key? We can use the modular operation, which is often used in discrete math. The modular operation is a mapping that finds the remainder using some key. Being able to find the remainder means that we can also find the quotient for the key. So we can make a 1:2 mapping. 

```python
class stack:
    def __init__(self):
        self.s=[]
        self.minEle=None
        self.key = 9999
        
    def push(self,x):
        if self.minEle == None :
            self.minEle = x
            self.s.append(key * x + min_Ele)
           
        else :
            self.s.append(key * x + min_Ele)
        #CODE HERE
        
    def pop(self):
        if len(self.s) == 0:
            return -1
        if len(self.s) == 1 :
            self.minEle = None
            return self.s.pop() // key
        else :
            return self.s.pop() // key
        #CODE HERE
        

    def getMin(self):
        #CODE HERE
        if len(self.s) == 0 :
            return -1
        return self.s.top() % key

#{ 
#  Driver Code Starts
#contributed by RavinderSinghPB
if __name__ == '__main__':
    t = int(input())
    for _ in range(t):
        q = int(input())

        arr = [int(x) for x in input().split()]

        stk=stack()  

        qi = 0
        qn=1
        while qn <= q:
            qt = arr[qi]

            if qt == 1:
                stk.push(arr[qi+1])
                qi+=2
            elif qt==2:
                print(stk.pop(),end=' ')
                qi+=1
            else:
                print(stk.getMin(),end=' ')
                qi+=1
            qn+=1
        print()

# } Driver Code Ends
```

1. Push
   1. if min_ele == None :
      1. min_ele = element
      2. push key * element + min_ele
   2. else :
      1. push key * element + min_ele 
2. Pop
   1. if len(stack) == 0 :
      1. return -1
   2. if len(stack ) == 1 :
      1. return stack.pop()//key
      2. min_ele = None
   3. else :
      1. return stack.pop()//key
3. getmin
   1. return stack.top() % key
