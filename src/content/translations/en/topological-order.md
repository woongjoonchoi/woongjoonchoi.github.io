---
title: 'Topological Ordering'
description: 'DAG or Cycle'
---

DFS is one of the first algorithms you meet when you study algorithms in Computer Science. Topological Ordering, or Topological Sort, is introduced as an application of DFS. Many Computer Science undergraduates find Topological Ordering confusing. So they give up on understanding this algorithm. When interview season comes, they memorize answers and formulas for the interviews. 
However, Topological Ordering is a precondition for many ideas in Computer Science. If you don't know it, you cannot set up the preconditions, so a Software Engineer or Computer Scientist has to know Topological Ordering. In this post, let us find out what Topological Ordering is. 


## Why DAG is important?
Being able to find a Topological Ordering means that the given Graph is a Directed Acyclic Graph. You can also find a Topological Ordering of the vertices of a graph that has a Cycle. This means that if you traverse the vertices in the given Topological Ordering, you get a subgraph of the given graph that is a DAG. To restate the sentence from the Intro, the DAG is a precondition for many ideas in Computer Science. If you don't understand when to apply a DAG, you will not understand many Computer Science Ideas and will just have to take them and use them. 

To traverse every vertex of a DAG, you have to start visiting from the first vertex in the topological order. From a given vertex in the topological order, you cannot visit an earlier vertex. This guarantees that once you compute a property of a vertex, that property will not change later.  Brute force has the problem that you have to search a space of exponential time. If the problem can be expressed as a DAG, the results of the intermediate computations are deterministic, so you can solve the problem by searching a space of Linear Time. 

### Example of Dag
- Shortest path 
  - When finding a shortest path, you have to consider every vertex. But if you use the structure of a DAG, the intermediate shortest distances are deterministic, so the problem can be solved in Linear Time.
- Automatic Differentiation
  - In DeepLearning, the chain rule is used to find the gradient of each parameter. The gradients of the parameters close to the output are computed first, and these are then substituted step by step into the parameters closer to the input to compute their gradients. The earlier gradients are deterministic. That is, once computed they do not need to be computed again, so automatic differentiation can be done in Linear Time in the parameters. 


## Topological Ordering Definition
We have seen why Topological Ordering is needed. That alone is not enough to apply Topological Ordering to RealWorld Problems.  To apply Topological Ordering in general situations, you need to know its Formal Definition. Let us look at the Definition of Topological Ordering below.

### Formal Definition
<!-- $$ O(N! \cdot N) $$ -->
> Topological Order of a Graph G = (V,E) is an ordering f on the vertices such that : every edge (u,v) $$ \in $$ E satisfies f(u) < f(v)

For example, suppose graph G has V = {A,B,C,D}  , E = (A,B)  ,(B,D) , (C,D) , (A,C). Then the topological order f has the following values.
> f(A) = 1 , f(B) = 2, f(C) = 3 ,f(D) = 4

It satisfies f(A) < f(B) for (A,B), f(B) < f(D) for (B,D), f(C) < f(D) for (C,D), and f(A) < f(C) for (A,C). Now consider the following ordering f.
> f(A) = 1 ,f(B) = 3, f(C) = 2,f(D) = 4 

The values of f(B) and f(C) have been swapped. Still, it satisfies f(A) < f(B) for (A,B), f(B) < f(D) for (B,D), f(C) < f(D) for (C,D), and f(A) < f(C) for (A,C).  

So we can see that a topological order is not a unique order. 


## Find Topological Ordering
Now that we know the Formal Definition of Topological Ordering, given a Sequence of Vertices (or Nodes) we can tell whether it is a Topological Ordering or not. If the Topological Ordering is not given and we have to find it, we would have to consider every Permutation of the vertices. In that case, finding the Topological Ordering has an UpperBound of $$ O(N! \cdot N) $$. (I set the number of Vertices to N.) So we need an algorithm that finds it in Linear Time.


### Finish Ordering
 Using DFS, a graph search algorithm that can search in Linear Time, we can find a Topological Ordering in $$ O(V+E) $$. To do so, we need to define something called the Finishing Order. The Finishing Order lists, in ascending order, the order in which the DFS calls finish. Let us look at it through the pseudo code of DFS. 
 ```python
 def DFS(u,finish_order) :
  for v in $$adj^{+}(u)$$ :
    if v not in visited :
      DFS(v,finish_order)
  finish_order.append(u)
 ```
Since DFS ends after all outgoing edges have been considered, the node called last finishes first. If we reverse this finish order and map each vertex to its index in it, we get a topological order.

### Proof
I will prove it for an arbitrary edge (u,v).  For (u,v), there are broadly 2 cases. 
#### case 1
![DFS(u) calls DFS(v), so v finishes first, and reversing the finish order puts u before v](figure:structure/dfs-u-first "Case 1: u is visited first")  
In this case, DFS(u) calls DFS(v). So, since DFS(v) was called first, DFS(v) ends before DFS(u). Therefore v is included in the finish order before u. Reversing it puts u ahead of v in the order. So f(u) < f(v) holds. 
#### case2 
![DFS(v) has finished before DFS(u) is called, and reversing the finish order puts u before v](figure:structure/dfs-v-first "Case 2: v is visited first")  
In this case, DFS(v) is called and ends, and then DFS(u) is called and ends.  So v is included in the finish order before u. Likewise, f(u) < f(v) holds.  
## Is it DAG?
We now know the Formal Definition of Topological Ordering and an algorithm that finds it in Linear Time. The ultimate goal of Topological Ordering is to determine whether a graph is a DAG. In addition, if there is a Cycle, you would want to know which part is the Cycle. Using what we learned above, let us determine whether a given Graph is a DAG. 
### Cycle Detection

We confirmed that a DAG has a Topological Order. If P is the proposition that the graph is a DAG and Q is the proposition that it has a Topological Order, then $$ \neg Q \rightarrow \neg P $$
holds. That is, if it has no Topological Order, it must be a Cyclic Graph. So by checking whether the reverse finish order satisfies the property of a topological order, we can tell whether it is a DAG or not. This can be checked in $$ O(V +E) $$. 
### Cycle Return 
Beyond just Detecting a Cycle, you may wonder which vertices are included in the Cycle. In order to return such a cycle, I will set up the following Claim and prove it.
#### Claim and Proof
> If graph G contains Cycle, Full-DFS traverse an edge from v to ancestor of v . 
Here, an ancestor means a vertex whose call has not finished yet.  

 Suppose the Cycle consists of the vertices (v0,v1,....vk,v0).

 For generality, suppose v0 is the first vertex on which the Full-DFS algorithm is called. Any vertex v-i keeps calling vertex v-i+1. This means that the call of v-i+1 ends before the call of v-i ends.  So the call of v-k will end before the call of v0. 
 When considering the edge (v-i,v-i+1), if v-i+1 has not been visited yet, v-i+1 will be visited. 
 When considering the edge (vk,v0), v0 has already been visited, but since vk is still being visited, the call of v0 has not ended. So v0 is among the ancestors, and by considering the edge (vk,v0) we consider a traversal to v0, which is an ancestor of vk. 

#### How we do in code?

How can we apply this in code? It can be applied as below.

```python
 def DFS(u,finish_order,anscestor,cycle) :
  ancestor.add(u)
  for v in $$adj^{+}(u)$$ :
    if v in ancestor :
      cycle = list(anscetor.deepcopy)
      cycle.append(v)
    if v not in visited :
      DFS(v,finish_order,anscestor,cycle)
  finish_order.append(u)
  ancestor.delete(u)

```
We just change the code so that, when considering the edge (u,v), a cycle is detected if v is an ancestor of u.  
## Summary

Today we looked at Topological Ordering. 

Today's content can be summarized as follows. 

- If a Topological Ordering exists, the given Graph is a Directed Acyclic Graph, so it can be applied to many Computer Science Ideas.
- To find a Topological Ordering, you have to compute the reverse of the finish order of DFS.
- To tell whether a given Graph is a Directed Acyclic Graph, check whether the Definition of Topological Ordering is violated; to Return the Cycle, add code to DFS that checks whether an ancestor is visited. 


## References

[Mit Topological order](https://www.youtube.com/watch?v=IBfWDYSffUU)
