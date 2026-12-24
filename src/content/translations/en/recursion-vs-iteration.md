---
title: 'Recursion vs Iteration'
description: 'Recursion , Iteration'
---

I have been studying data structures and algorithms lately, and problems that use Recursion come up often. The Recursion solution itself is not easy, but converting it to an Iterative one seems even harder. Because Recursion creates stack frames, there can be situations where you have to use the Iterative form. In those situations I had no criteria for how to do the conversion, so I felt that I was just looking at the solution and memorizing it every time. I understood Recursion only as calling f(n-1) on return, and Iterative only as using for and while, so I felt that I was solving problems without any criteria. To establish clear criteria, I approached Recursion and Iterative theoretically, with the mindset of an undergraduate student.

I wrote this after taking the MIT 6.001 recursion lecture.

## what is Recursion Algorithm

Professor Eric Grimson defines Recursion from 2 viewpoints. I took this exactly as the professor explained it.

- Algorithm
  - a way to solve problems by ***<u>divide-and-conquer</u>*** or ***<u>decrease-and-conquer</u>***
- Semantically
  - a programming technique where a ***<u>function call itself</u>***
    - in programming ,goal is NOT to have infinite Recursion
      - must have ***<u>1 or more base cases</u>*** that are easy to solve
      - must solve same problem on ***<u>some other input</u>*** with goal of simplifying the large input

I usually do not copy explanations as they are, but this definition was so excellent that I did. I felt that this part absolutely had to be shared. I think it is the best explanation of Recursion I have heard so far. From the Algorithm viewpoint, he describes it as divide and decrease because the input changes in order to reach the base case. He emphasizes the `1 or more base cases` part. Recursion keeps calling itself, and this process has to end at some point. So we use the base case to set where it ends. You can see it as the way the Program stops. He also emphasizes the `some other input` part, which means that it solves the same problem no matter what input is given. When an input comes in, it solves the same problem, and when it reaches the `base case`, it ends. That is Recursion.


## What is Iterative Algorithm

I took this explanation as it is, too.

- looping constructs(while and for loops) lead to iterative algorithms
- can capture computation in a set of state variables that update on each iteration through loop

An iterative algorithm takes state variables. Then, while updating the state variables, it computes and updates the values held inside the iteration at every iteration. When the state variables satisfy a certain condition, it ends. Let us look at an example.

### MULTIPLICATION - ITERATIVE SOLUTION

a * b is the same as adding a to itself b times.

- capture state by
  - an iteration number(i) starts at b
    - i  <- i-1  and stop when 0 
  - a current value of computation(result)
    - result <- result + a 

```
def mul(a,b) :
	result = 0
	while b > 0:
		b -= 1
		result += a
	return result
```


### Multiplication - recursive solution

Let us look at how to think about a * b recursively. It is good to think about how to reduce the problem to a simpler and smaller one.
$$
\begin{aligned}
a *b &= a+ a+ a .... a \\
&=  a + ( a+ a+ ..a) \\
& = a + a*(b-1)
\end{aligned}
$$


We reduced the problem a *b to a slightly smaller problem, a *(b-1). By repeating this process, we reach the base case.

```
def mult(a,b) :
	if b== 1:
		return a
	else :
		return a + mult(a,b-1)
```

 

## Recursive in memory view

![Calling fact(4) opens frames down to the base case, which are then removed one by one as they return 1, 2, 6 and 24](figure:structure/factorial-frames "The stack frames that appear and disappear during fact(4)")

Let us look at a Recursive Program from the viewpoint of computer memory. Recursive Programming is a function that calls itself. When a function calls itself, the following process takes place.

1.  create new frame, scope
2. bind variables in scope , these variables are not change by recursive call
3. when reach base case, flow of control passes back to previous scope


## Recursion vs Iteration


**Iteration**

```python
def factorial_iter(n):
    prod = 1
    for i in range(1, n+1):
        prod *= i
    return prod
```

**Recursion**

```python
def factorial(n):
    if n == 1:
        return 1
    else:
        return n*factorial(n-1)
```


Now let us compare Recursion and Iteration.

- Recursion is more intuitive than Iteration.
- Recursion is efficient from the Programmer's viewpoint.
- Recursion is ***<u>not efficient</u>*** from the Computer's viewpoint.

Why is Recursion not efficient from the computer's viewpoint? It is not that Recursion is inefficient on every machine. It depends on the machine.

The computer in the example creates a new Frame every time a function is called. So it can be seen as inefficient from the computer's viewpoint. From the programmer's viewpoint, however, it is easy to read, so it can be called efficient.

## Recursion Proof

OK, Recursive is good, but why does it work?


### inductive proof

```
def mul(a,b) :
	result = 0
	while b > 0:
		b -= 1
		result += a
	return result
```

Does iterative multiplication terminate? It does. b starts from its initial value and decreases by 1 at every iteration inside the loop, and the condition for running the loop is that b is greater than 0. So at some point it will become less than 1, and we can see that it terminates.


```
def mult(a,b) :
	if b== 1:
		return a
	else :
		return a + mult(a,b-1)
```

Does recursive multiplication terminate?

- b = 1:  the called mult(a,b) has no further recursive call, so it will terminate.
- b>1 :  the called mult(a,b) will make a recursive call to mult with a slightly smaller b. Since b keeps decreasing, it eventually reaches the moment of the recursive call with b=1.

### mathematical induction proof

This time, let us use a mathematical tool. Mathematics is a good tool that gives us a way to interpret programs. What we will use here is mathematical induction. If we want to prove some claim, we make it so that it can be referenced by an integer.(f(n)) . 

To prove it for all natural numbers, we usually have to prove that it holds for n= 0 , n=1. Let us prove mult(a,b), the program we used above, by mathematical induction.

1.  b = 1 :   mult(a,b)  =  a  * 1 = a 
2. b = k :  suppose that mult(a,k) returns the correct value.
3. b= k+1 : mult(a,k+1)  = a + mult(a,k)  ,  returns the correct value.


It would be good to try this on other examples as well.


![A Tower of Hanoi with 4 disks, moved from A to B in 15 moves by the recursive program](figure:structure/hanoi "The Tower of Hanoi with 4 disks, in the order in which the program below moves them")


This is a famous example called the Tower of Hanoi. It is known that it can be solved recursively.

```
def printMove(fr, to):
 	print('move from ' + str(fr) + ' to ' + str(to))
def Towers(n, fr, to, spare):
 if n == 1:
	printMove(fr, to)
 else:
    Towers(n-1, fr, spare, to)
    Towers(1, fr, to, spare)
    Towers(n-1, spare, to, fr)

```

Let us prove it by mathematical induction.

1.  n = 1, the tower can be moved.
2.  n = k-1 , suppose that Towers(k,fr,to,spare) gives the correct answer.
3. n =k , Towers(k,fr,spare,to)  =  Towers(k-1,fr,spare,to) ,Towers(1,fr,to,spare) ,  Towers(k-1 , fr,spare, to)   ,  k also gives the correct answer.
