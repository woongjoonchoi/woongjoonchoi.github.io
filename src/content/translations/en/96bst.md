---
title: 'LeetCode 96 unique BST'
description: 'LeetCode 96'
---

## 96. Unique Binary Search Trees

Let me review leetcode problem 96. I will cover only the important key points and skip the small details.


### Description

Given an integer `n`, return *the number of structurally unique **BST'**s (binary search trees) which has exactly* `n` *nodes of unique values from* `1` *to* `n`.

### key point

This problem can be solved with DP. Since it asks for every possible Datastructure for an arbitrary set of data, it cannot be solved by applying the operations or the definition of the DataStructure. When applying DP, though, a more concise solution is possible if you do not treat symmetric cases as different. Add some mathematical knowledge to that, and you can be the 1 developer in 100. (I do not really understand leetcode's speed system. Yesterday I was in the bottom 10 percent, and when I submitted it again today I was in the top 1 percent.. what is going on?)


### Solution 1

```python
class Solution:
    dp = []
    def cal_dp(start , end )  :
        sum = 0
        if start >= len(Solution.dp) or end <0 :
            return 1
        if Solution.dp[start][end] != -1:
            return Solution.dp[start][end]
        if start > end :
            return 1
        for i in range(start,end+1):
            sum += Solution.cal_dp(start,i-1) * Solution.cal_dp(i+1,end)
        Solution.dp[start][end]=sum       
        return sum
    def numTrees(self, n: int) -> int:
        Solution.dp  = [  [-1 for _ in range(n)] for _ in range(n)]
        for i in range(n) :
            Solution.dp[i][i] = 1
        Solution.cal_dp(0,n-1)
        return Solution.dp[0][n-1]
```


When it came to DP, I had simply memorized the type f(n) = f(n-1) + f(n-2), so I defined a 2-dimensional array without any thought. I solved it like a textbook Dp solution.


### Solution 2

```python
class Solution:
    def numTrees(self, n):
        """
        :type n: int
        :rtype: int
        """
        G = [0]*(n+1)
        G[0], G[1] = 1, 1

        for i in range(2, n+1):
            for j in range(1, i+1):
                G[i] += G[j-1] * G[i-j]

        return G[n]
```


![For the keys 1 to 4, each root i is chosen in turn and the counts of its left and right subtrees are multiplied, giving all 14 BSTs](figure:structure/unique-bst "The case n = 4. F(i, n) = G(i − 1) × G(n − i)")


Let us define G(n) as the number of BSTs that can be made from a sequence of length n. This is the answer to the problem we want to solve.

Let us define F(i,n) as the number of BSTs, with i as the root, that can be made from a sequence of length n.

It can be seen as defined by $$ G(n) = \sum_{k=1}^n F(i,n) $$. We get $$ F(i,n) = G(i-1) * G(n-i ) $$.

We get $$G(n) = \sum_{k=1}^n G(i-1) G(n-i ) $$. In other words, if we compute G(1) ,G(2) ,...G(n) in order, we can find the solution.


### The difference between Solution 1 and Solution 2

I solved it by defining the problem F(0, n-1). I defined F(0, n-1) as the number of all ? made from the numbers between 1…. n. But wherever the range of numbers is, the number of BSTs for n consecutive numbers is always the same. In other words, I failed to find the symmetry (symmetric), so I ended up writing an inefficient solution.


### Solution 3


This G(n) is defined as something called the [Catalan number](https://en.wikipedia.org/wiki/Catalan_number).

It is defined by $$C_(n+1) = \frac{2(2n+1)}{n+2} C_n $$.

```python
class Solution(object):
    def numTrees(self, n):
        """
        :type n: int
        :rtype: int
        """
        C = 1
        for i in range(0, n):
            C = C * 2*(2*i+1)/(i+2)
        return int(C)
```

It can be solved like this.
