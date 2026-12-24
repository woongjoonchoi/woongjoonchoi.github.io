---
title: 'Threaded Binary Tree and Morris Traversal'
description: 'Binary tree'
---

This time I will cover the Threaded Binary Tree and Morris Traversal. The Threaded Binary Tree is a data structure proposed to overcome the limitations of Recursive Binary Tree Traversal. Morris Traversal is a binary tree traversal algorithm that came out of the idea of the Threaded Binary Tree. Let us look at what the limitations of Recursive Binary Tree Traversal are and what ideas were used to overcome them.


## Recursive Binary Traversal 's Issue

### using stack in worst O(n)

With a recursive algorithm, in Python, a new stackframe and namespace are created. Names are then bound in this new stackframe. 

![A recursive traversal of a perfect binary tree with 7 nodes, during which the stack never holds more than 3 frames](figure:structure/perfect-tree "In a perfect binary tree the stack is only as high as the tree")

If the binary tree is a perfect binary tree, the height of the tree is $$O(\log n)$$ . So at least $$ O(\log n)$$ stackframes will be created.

![A recursive traversal of a right-skewed tree with 9 nodes, during which the stack grows to 9 frames](figure:structure/skewed-tree "In a skewed tree the stack holds a frame for every node")

If the binary tree is skewed, the height of the tree is $$ O(n)$$ . So in the worst case, $$O(n) $$ stackframes will be created. In an environment that limits how many stackframes can be created, this will be quite a big issue.

 

### waste space

One of the properties of a binary tree is that it has $$ n + 1$$ null links. A simple proof is as follows.

> If there are n nodes, it is obvious that there are 2n pointers. There are n-1 incoming edges. So the number of null pointers is 2n - (n-1) = n+ 1.

In a leaf node, the left pointer and the right pointer point to null. In other words, this space is wasted. Assuming that a node is implemented as a struct or class, $$ n+1 $$ bits are being wasted. 


### algorithm works in only root

The Tree Traversal algorithm has a very big drawback: it can be used only when we start from the root. For example, in Inorder Traversal, if we start from the root of the left subtree, there is no way to reach the root of the right subtree, because there is no pointer to the right subtree. So it is an algorithm that can be used only in limited situations.

## TBT(Threaded Binary Tree)

![In a threaded binary tree with nodes A to I the empty links become threads, and an inorder traversal follows them without a stack](figure:structure/threaded-tree "A threaded binary tree and its inorder traversal")

The Threaded Binary Tree, or TBT, came from the motivation of not using stack frames, solving the wasted space, and making traversal possible even when we do not start from the root. 

A simple definition of the Threaded Binary Tree is as follows.

> left null link ->  pointing to predecessor
>
> right null link -> pointing to successor
>
> except) leftmost null link , rightmost null link

Surprisingly, defining just the three lines above solves all 3 of the problems above.

By making the null links point to the predecessor and successor nodes, except for the leftmost and rightmost nodes, the wasted space disappears. Since we know which node to go to next (the successor), we do not need to restore state with a stack. So no stack is needed. 

Let us simulate an Inorder Traversal. (I will explain assuming that you know Inorder Traversal.)

> First, we follow the pointers down the left subtree and visit A.    ans : a
>
> Next, the right pointer points to B, so we visit B.   ans :  a,b
>
> Next, we repeat the algorithm. The current node becomes E. ans : a, b, c, e 
>
> The right of E is the root, so we visit F. ans  : a,b,c,e,f
>
> Next, we visit the right subtree. ans : a,b,c,e,f , g ,h ,i


### TBT Implementation

Looking at the TBT simulation, the operation differs between pointers that were originally null links and pointers that were not. So we have to use extra storage to express whether a pointer was a null link or not.

```c
struct TBTnode
{
	int value ;
    TBTnode * rlink;
    TBTnode * llink;
    bool r_null ;
    bool l_null;
};

// It's been a while since I wrote C, so I'm not sure the syntax is right.. T_T
```

If two 1-bit values tell us whether each of rlink and llink was null, we can tell the operations apart.

### TBT traversal 

TBT traversal is similar to iterative Inorder. 

```python
## psuedocode
## It may look like I wrote this carelessly, but that's just your imagination.
while :
    1. if l_null is not null :
        curr = curr.llink
        continue
    2. visit root
    3. if r_null is not null : 
        curr = curr.rlink
        continue
    curr = curr.rlink
```


We can see that inorder traversal can be implemented iteratively, without a stack.

### TBT analysis

This is not always a perfect data structure, though. It has the following disadvantages.

#### DisAdvantages

- Insert/Delete operations are too difficult and complicated.
- Extra space is needed for the boolean values.

So when is it good to use a TBT?

#### When to use it

- Insert/Delete operations hardly ever happen.
- Stack space is limited.

Personally, it felt like a read-only data structure to me.

## Morris Traversal

As I said above, constructing a TBT is very tricky and difficult. If a Coding Interview asks you to implement Inorder Traversal with a space complexity of $$O(n)$$ , constructing a TBT is very inefficient. If we assume that we are solving a Coding Interview problem, the premise is that the tree is used and thrown away. That is, it does not matter if we transform the tree. (You should probably still ask whether transforming the tree is allowed.)

The idea is simple: turn the tree into a skewed tree. The rough pseudocode (verbal code) is as follows.

```
1 . go to current left node
2. go to rightmost node , rightmost node right link point to current node
3. curr left link point to null
4 . if left node is null , visit curr node
5 .if left and right all null ,terminate algorithm
```

If we repeat the algorithm above indefinitely, we get the result of inorder traversal without a stack.

![Morris traversal of a tree with 9 nodes, adding and removing threads while it visits 1 to 9](figure:structure/morris-traversal "Every step of a Morris traversal. Redrawn after LeetCode")


I am kindly attaching a picture. The nodes are visited in the order shown above.

Here is pseudocode in a bit more detail than the pseudocode above.

```
while :
	left child exist:
		morr <- curr.left
		mor  <- rightmost(morr)
		morr.right -> curr
		curr <-  curr.left
		morr->right->left -> curr
	left child none  and right is not NOne:
		ans <- curr
		curr <- curr.right
```

[CodingTest/94. Binary Tree Inorder Traversal3.py at main · woongjoonchoi/CodingTest (github.com)](https://github.com/woongjoonchoi/CodingTest/blob/main/leetcode/explore/binary_search_tree/inorder_traversal/94. Binary Tree Inorder Traversal3.py)

The link above is my github, where I implemented the leetcode morris traversal problem. Take a look if it is useful to you.
