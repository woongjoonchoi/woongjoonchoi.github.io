---
title: 'Recursion to Iteration'
description: 'Recursion, Iteration'
---

Last time I covered Recursion and Iteration. Recursion and Iteration do not replace each other; they are Algorithms you switch between depending on the situation. From a Computer Architecture point of view, Recursion and Iteration do the same work. That means you can convert between them at any time. I looked for a general methodology for this, but there was none. So I would like to share my thoughts on the differences between the two, gained through trial and error, along with a methodology of my own. (This post may be a bit less readable than usual.)


## Recursion vs Iteration

Let us compare Recursion and Iteration. What they have in common is that they change the State once a particular subroutine (a `function` in Python) has finished. 

```python
def fact(n) :
	if n == 1:
		return n
	return n * fact(n-1)

```

Take the factorial function as an example: when a recursive call completes, the state is changed back to that of the previous caller. 

```python
a = 1
while n > 0:
	a *= n
	n-=1

```

In a while statement, the subroutine can be seen as the code inside the while.  You can see that n is decreased by 1 on every iteration. 

```python
stack =[]
while n> 0 :
	stack.append(n)
	n-=1
a = 1
while stack :
	a *= stack.pop()

```

It can also be converted like this.  An auxiliary stack can be used to restore the state. If the state to restore is not fixed and changes depending on the branch, you have to use an auxiliary stack.  Since I am assuming the general case, I will assume that an auxiliary stack is used. 

The first difference between the two is the number of namespaces. 

![Calling fact(4) opens frames down to the base case, which are then removed one by one as they return 1, 2, 6 and 24](figure:structure/factorial-frames "The stack frames that appear and disappear during fact(4)")

A recursion program creates a new stack frame every time it calls itself.  The frames are not allocated at consecutive addresses but at arbitrary ones.

```
import inspect
def fact(n) :
    if n==1 :
        print(inspect.stack())
        return 1 
    return n * fact(n-1)

fact(4)

>>frame=<frame at 0x7fa1c0b5f3a0,
>>frame=<frame at 0x7fa1c0b5f1f0,
>><frame at 0x7fa1c3fc0dc0
...
```

If you look at the byte difference between stackframes, you can see that it can become an overhead as n grows. Since values other than n are also stored in the frame, the difference between the addresses is larger than the size of an integer. In fact, python puts a limit on recursion.

Iteration, on the other hand, creates only 1 namespace, that of the global scope.  This difference leads to a very important and big difference.

## where to go?

Most programming languages, not just Python, support the concept of recursion. After a function (subroutine) has run, it returns to the frame (scope) of the previous caller. This means that each frame holds a pointer to the frame of its previous caller. With iteration, however, there is 1 frame. There is no frame to go back to. In other words, ***<u>recursion can restore the previous state by going back to the caller's frame, but iteration cannot restore the state by going back to a previous frame</u>***. So if iteration has to restore a state, it needs additional storage. That is why an auxiliary stack is needed. The additional stack is used to restore the previous state. 


## Steps : Recursion to Iteration

Now that we know how to restore the stack in Iteration, it is time to do the conversion. Personally, I think converting from Recursion to Iteration is not that easy. Factorial is an intuitive example that does not even need a stack, so I think its conversion is easy. But for examples where a branch decides which state to restore, I think it gets considerably more complicated. A typical example, I think, is binary tree traversal.  You could memorize the famous examples, but I think you can convert more systematically if you fix the steps for changing Recursion to Iteration and practice with them. What I am going to introduce is not a general solution but a step-by-step summary of the process you need to go through. (It is the result of my own trial and error, so it is not precise.)

### 1. Write the Recursion

I think the first requirement is being able to write it as a Recursion program. Humans can read a Recursion program intuitively, so I think it is good if you can start from there. The most important thing here, I think, is not to write the Recursion program as rough PseudoCode but to write it rigorously according to the definition. Let us recall the definition of Recursion.

- Programming technique that function call itself
  - In programming, the goal is not to have infinite Recursion
    - ***<u>must</u>*** have 1 or more base cases
    - ***<u>must</u>*** solve same problem on other input with goal of simplifying larger input

This is Professor Grimson's definition again, and you can see that the word must is used. That is, ***<u>it is a rule that absolutely has to be followed</u>***.  In Recursion, branching happens around the base case. It decides whether to run the subroutine for the Base case or the routine for the general case. If you do not settle this, you cannot decide which state to save in the iteration. It is also important to always follow the rule that the same problem has to be solved each time. This condition is also connected to how the branches are decided, so it must be followed clearly.

```
procedure inorder(node)
    if node = null
        return
    inorder(node.left)
    visit(node)
    inorder(node.right)
```

Inorder traversal would be written as above. 

### 2. Which state should be restored?

Once you have written the Recursion rigorously, you have to decide which state to restore. If you look at the Recursion program and make the Branches, this is relatively easy.

For example, in Tree traversal the base case is whether the node is null or not. So the branch conditions are as follows.

- the node is null
  - base case
- the node is not null.
  - run the function

```
procedure iterativeInorder(node)
    stack ← empty stack
    while not stack.isEmpty() or node ≠ null
        if node ≠ null

        else

```

If you look at the Recursion program we wrote, you can see that in the base case it simply returns. This means that our program has to do the state restoration itself. For inorder, if the node we visit is null, we just need to visit the root and then the right subtree. This case can be written simply, as below.

```
procedure iterativeInorder(node)
    stack ← empty stack
    while not stack.isEmpty() or node ≠ null
        if node ≠ null
        
        else
            node ← stack.pop()
            visit(node)
            node ← node.right
```

If it is not null, the subroutine is run. In the Recursion, the left subtree is visited and then the subroutine is run again. So it can be written as below.

```
procedure iterativeInorder(node)
    stack ← empty stack
    while not stack.isEmpty() or node ≠ null
        if node ≠ null
            stack.push(node)
            node ← node.left
        else
            node ← stack.pop()
            visit(node)
            node ← node.right
```

I did not point it out, but when the node is null in inorder, the process of restoring the state was simple.  The code works fine even if you just write it following a simple stream of consciousness. However, we need to focus on this restore process. For postorder, you have to concentrate on it. 

```
procedure postorder(node)
    if node = null
        return
    postorder(node.left)
    postorder(node.right)
    visit(node)
```

For postorder, the base case is the same as in the other tree traversal algorithms. So it is converted to an iterative algorithm as below. If the visited node is not null, the subroutine is run.

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def postorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        
        stack = []
        curr = root
        ans = []

        if root is None : return []
        while stack  or curr is not None:
            if curr is not None :
                stack.append(curr)
                curr = curr.left
            else :

        return ans
```

The case where the visited node is null is relatively harder than in inorder.  

 If you look closely at the Inorder Traversal code, when the node is null, the next node to visit is popped from the stack. This forcibly decides the next node to visit. Inorder always visits the top of the stack. In every case, when it reaches the base case, it restores and uses the state of the previous caller. Postorder does not work this way. It visits not the node on the stack but the right of the stack. 

That is, ***<u>you need to know well which state gets restored.</u>***   ***<u>After visiting the left subtree, postorder does not restore the top of the stack but runs the subroutine again with a new state</u>***.  After building the Recursion according to its definition, you have to check which state it restores. 

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def postorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        
        stack = []
        curr = root
        ans = []
        # stack.append(curr)
        lastvisitnode = None
        if root is None : return []
        while stack  or curr is not None:
            if curr is not None :
                stack.append(curr)
                curr = curr.left
            else :
                temp = stack[-1].right
                if temp is None : 
                    ans.append(stack[-1].val)
                    temp = stack.pop()
                    while stack and stack[-1].right == temp :
                        temp = stack.pop()
                        ans.append(temp.val)
                else :
                    curr = stack[-1].right
        return ans
```

I will skip the finer details of postorder. The important point to note is that what curr refers to does not change in any branch. curr can be seen as the argument value in the Recursion. In Recursion, the Argument changes when a new stack frame is created. A Recursion Program can create multiple stack frames, and it has the effect of one program having many branches. An Iterative Program, however, has to be told how to restore when a call ends, in every state. You could write an algorithm for each branch, but then you have not converted the recursion program; you have written a new algorithm. You are no longer solving the same problem on another, ever smaller input, as I said earlier. Personally I think that ***<u>to solve the same problem, it is better to write separate code that restores the state</u>***. ***<u>I think that while the State is being restored, it is good to keep curr (which plays the role of the argument in Recursion) at the base case value (null here) until a new subroutine is run, to make it explicit that restoration is in progress.</u>***
