---
title: 'Fixed Data vs Arbitrary Sets of Data'
description: 'On data structures and their operations'
---

## Fixed Data vs Arbitrary Sets of Data

When you solve data structure problems (ex. tree), some problems have a fixed set of data, and others ask you to find all sets of data that satisfy a condition. I used to group all of these problems under the category of data structures, but I think that what data structures are about is the definition of the operations performed when the set of data is fixed. 

## Fixed Data

If you look at material on data structures, operations such as construction, insert and delete are defined for them. 

Let me give an example.

![A binary search tree is built from nine keys, then 15 is inserted and 13 is deleted](figure:structure/bst-operations "Construction, insert and delete in a binary search tree")


Suppose we are given this binary tree. For the operations of a binary tree, ***<u>the tree has to be fixed</u>***, as above. To insert a node of 15, we insert it as the right child node of node 14. To delete the node 13, we made the left child of 14 point to a None node. Given the sequence [8, 3, 10, 1, 6, 14, 4, 7, 13], constructing a binary search tree gives the binary search tree above. ***<u>If the data set is fixed and a question is asked about it, I think you can use your knowledge of the definition, operations and applications of the data structure.</u>***


## Arbitrary Sets of Data

You may be given a problem that asks you to find all binary search trees with n nodes. When some condition is given, you may be asked to find all data structures that satisfy it. In this case, I think it is good to first think of brute-force (backtracking), which considers every possible case, and then settle on dynamic programming as the problem-solving strategy to optimize it.


## Conclusion

In fact, this may be nothing special, but if I come across an algorithm problem about data structures someday, I think I would end up thinking of the operations first. So I wrote this up as a kind of retrospective.
