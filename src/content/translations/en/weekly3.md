---
title: 'Programmers[weekly3]'
description: 'Programmers Weekly Challenge, week 3'
---

## Overview


I solved week 3 of the Programmers Weekly Challenge, and by my standards it was quite hard.  I felt the problem hit one of my weak spots, so I ended up looking at it in detail. This is a retrospective I wrote for my own archive. It was not written to help others understand, so it may lack expertise or accuracy.

If something looks wrong, please contact me through GitHub or email.


## Problem

You are given as parameters the current state of the game board, `game_board`, and the state of the puzzle pieces placed on the table, `table`. Complete the solution function so that it returns the total number of cells that can be filled when as many puzzle pieces as possible are placed according to the rules.


[Coding test practice - Filling in puzzle pieces | Programmers (programmers.co.kr)](https://programmers.co.kr/learn/courses/30/lessons/84021)
See the link above for the details.


## $$6^n$$  vs  $$ 6 * n^2 $$


At first I thought the Time Complexity of this problem was $$ O(6^n) $$ in Big O notation. I thought I had to search every case for every puzzle on the table. I pictured it as a search in the form of a Tree.


![A search tree with nodes A to Q and numbered leaves, explored depth first](figure:structure/search-tree "Search in the form of a tree. Redrawn after the Chessprogramming wiki")

※ This has nothing to do with the problem above. I attached it only to show a picture of a tree.

The trouble is that if you write the logic this way, you exceed the runtime limit. You must not use an exponential function..

When I asked another camper at Boostcamp aitech, they explained that the BigO complexity comes out to $$ O(n^2) $$. Honestly, I didn't really understand it on the first day. I was sure I was misunderstanding something basic. I had often come up with solutions whose BigO is an ***<u>exponential function</u>***, and many times I had failed to solve such problems, so I felt I needed to think about this part no matter how long it took. Rather than insisting on finishing it in one sitting, I thought it over slowly while doing other things.

Some time passed, and when I looked at it again today, I realized I had made a ridiculous mistake.


I had not understood the requirements of the problem at all.   What the problem asks for is the ***<u>maximum sum</u>***. ***<u>Which blocks they are does not matter</u>***.

In other words, the problem does not ask for the number of $$(a_1 , a_2 , a_3, a_4, a_5, ..a_n )$$.  It asks for $$max(a_1 + a_2 + a_3+ a_4+ a_5 .. +a_n )$$.

I had simply thought: I need an exhaustive search, it will branch out into an enormous number of cases like a search tree, I need to use a ***<u>factorial</u>***. Had I decomposed the problem, and split the exhaustive search into cases instead of taking it as one whole tree search, I would not have had to struggle with it. That is what I think now.

I realize once again that computer science is a fun subject where the optimal solution changes from case to case. 


## Systems of equations, matrices

The title sounds grand, but it's nothing special. There was a part of this problem that I wasted quite a long time on, so I want to leave a record of it.

When solving coding test problems, you sometimes have to write a function that takes ***<u>several values as input</u>*** and ***<u>returns the transformed values</u>***.  Functions that always behave in the same way can sometimes be solved by setting up a ***<u>system of equations</u>***. In such a case, if you have learned linear algebra and recognize that each column is a basis vector, you can get the answer easily. Usually you cannot use any libraries other than the built-in ones in a coding test.  Here, I knew in my head that this was a ***<u>rotation transformation</u>***, and I know how to derive the rotation matrix. But since it was an algorithm test, I got fixated on ***<u>whether I could do it nicely with a for loop</u>***. 

In a case like this, you can do it quickly by just solving the system of equations, computing the ***<u>resulting values</u>*** and returning them.  For example, for a rotation it is easy to just compute the values you get from multiplying by the matrix and return them.
