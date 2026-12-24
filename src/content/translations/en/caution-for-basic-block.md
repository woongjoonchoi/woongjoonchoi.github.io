---
title: 'The Importance of Basic Algorithms'
description: 'What happens when you modify them'
---

## What to watch out for when using existing algorithms

BFS, DFS, Dijkstra, etc... Personally, I think these are the top 3 existing algorithms that come up the most. I can implement DFS in both ways, with recursion and with a while loop. What I am about to say is something very basic, and it is likely that everyone else already knows it. I am writing it as a sort of retrospective on a fact that I was vaguely aware of but did not apply.

## BFS,DFS

The basic form of bfs is as follows.


```algorithm
Algorithm: BFS(G, s)
for each vertex $u \in G.V - \{s\}$
  $u.color = \text{WHITE}$
  $u.d = \infty$
  $u.\pi = \text{NIL}$
$s.color = \text{GRAY}$
$s.d = 0$
$s.\pi = \text{NIL}$
$Q = \emptyset$
$\text{ENQUEUE}(Q, s)$
while $Q \neq \emptyset$
  $u = \text{DEQUEUE}(Q)$
  for each $v \in G.Adj[u]$
    if $v.color == \text{WHITE}$
      $v.color = \text{GRAY}$
      $v.d = u.d + 1$
      $v.\pi = u$
      $\text{ENQUEUE}(Q, v)$
  $u.color = \text{BLACK}$
```


We paint each node with one of 3 colors (states), and it ends when all the nodes in the queue have been emptied.  

I tried to apply this to solve the Programmers Weekly Challenge week 3 problem.

```python
def bfs(matrix ,x , y,color) :
    n = len(matrix)
    dist = [ [0 for _ in range(n)] for _ in range(n)]
    q= deque()
    q.append((x,y))
    ans = []
    while q :
        s_x,s_y = q.popleft()
        dist[s_x][s_y] = 1
        ans.append([s_x, s_y])
        matrix[s_x][s_y] = 1-color
        for i in range(4):
            n_x = s_x + dx[i]
            n_y = s_y + dy[i]
            if check(n_x, n_y , n ) and matrix[n_x][n_y] ==color and dist[n_x][n_y] == 0 :
                q.append((n_x,n_y))
    return ans
```

It is similar to the basic form of bfs, but one thing is different: I changed the values of the matrix as it went along. I will not explain it in detail, but I had not considered every case for that logic, and 30 percent of the test cases failed. 


## Basic blocks (libraries)

It may be an error I failed to deal with because I am not that smart. Since I kept ending up making this kind of mistake, I thought about ***<u>why this happened</u>***. The reason was simple. 

> ***<u>I modified someone else's library (code) as I pleased but did not change the way it works.</u>***

When we write a program in Python using built-in libraries such as collections and math and an error occurs, we do not suspect the library. It is a library someone else made that works well in the first place, so would it change anything if we checked it?

I used to think this way. Well, once in a while there are errors because the library really is wrong (e.g. resize in pytorch, tf), but these days I think differently.

> ***<u>We do not suspect it because we cannot modify it.</u>***

I personally think that we do not suspect it because it does not change. The bfs algorithm works well only when it is written in the form shown in the picture attached above. If you modify its insides as you please, it may not work well in other situations. Rather than thinking through everything each time you change it, I think it is better to build the habit of leaving it unchanged and making new functionality outside it, which you can always do without being aware of all those cases.

If time is limited, then rather than changing something you already use and considering every case that may arise from it, I think you can use it as it is and spend the time you save on solving other problems.


```python
    for i in range(g) :
        for j in range(g) :
            if game_board[i][j] == 0 :
                g_z = go_zero(bfs(game_board, i, j,0))
                len_gb = len(g_z)
                if len_gb in all_t.keys():
                    # print('yes')
                    for ind,s in enumerate(all_t[len_gb]) :
                        if check_t[len_gb][ind] == 1 : continue
                        if idd(s,g_z) == True :
                            check_t[len_gb][ind] = 1
                            answer+=len_gb
                            break
```

The above is the part where I made the mistake, exactly as it was.

```python
    for i in range(g) :
        for j in range(g) :
            if game_board[i][j] == 0 :
                g_z = go_zero(bfs(game_board, i, j,0))
                o_g = bfs(game_board, i, j,0)      
                g_z = go_zero(copy.deepcopy(o_g))
                len_gb = len(g_z)
                if len_gb in all_t.keys():
                    # print('yes')
                    for ind,s in enumerate(all_t[len_gb]) :
                        if check_t[len_gb][ind] == 1 : continue
                        if idd(s,g_z) == True :
                            check_t[len_gb][ind] = 1
                            answer+=len_gb
                            for g1,g2 in o_g:
                                game_board[g1][g2] = 1
                            break
```

This is the code that passed after I fixed it.

In the first code, I had modified the bfs algorithm so that it changes the matrix inside bfs; in the second, I separated bfs from modifying the matrix. The for statement at the very bottom is the part that was separated out. 


This post is for my own archive and was not written with other people's understanding in mind, so if you have any questions, please leave a comment.
