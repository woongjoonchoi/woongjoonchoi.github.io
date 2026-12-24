---
title: 'The General Form and Definition of Python Loop Statements: How Can We Avoid Flag Variables in a Loop?'
description: 'for and while detail in Python'
---

# Python loop statements general format

There are 2 loop statements you can use in Python. One is the for statement and the other is the while statement. Everyone roughly knows how to use them. 

But you probably don't know their semantic definition and general syntax well. Some say that studying this way is not good when learning a programming language, but I believe that formulating it is a good way to apply this logic to problems you see for the first time. Let me express the for statement, the while statement and the statements allowed only in loops with a semantic definition and a general syntax.





# while

> The while statement represents a general loop. 

That is, it is a statement for building a general procedure. With a while loop, you can build any kind of loop. 

The general format of while is as follows.

```
while test : # test expression
	statements # intended expression
	if test : continue  # Go to top of loop
	if test : break  #Exit loop
[else :] # Optional
	statements
```





# for

> The for loop is a statement that goes through the items in iterable objects or sequences.

Iterable objects can include lists, tuples, sets, user-defined iterable objects and so on.

The general format of the for statement is as follows.

```
for target in iterable :  # Assign item in iterable to target
	statements
	if test : continue  # Go to top of loop
	if test : break  #Exit loop
[else :] # Optional
	statements
	
```

## target assignment

`target in iterable` can be regarded as an assignment statement. That is, an item in the iterable is assigned to target.

Since it is an assignment, there is no restriction on the kind of assignment.



```
for (a,b) in S :
	print(a,b)
```

Assignment in tuple form is also possible.

```
for target in S :
	a,b = target
```

You can also unpack a sequence like this.

On top of that, since any form of expression is possible for target, a nested expression is possible too.

```
for ((a,b),c) in S :
	print(a,b,c)
	
```




```
for (a, *b, c) in S :
	print(a,b,c)
```

A starred expression is also possible.



***<u>In other words, you can use any syntax that is allowed in Python assignment.</u>***

# Continue, break, loop else

## continue, break

continue and break are used often, but let me define them.

The continue statement immediately goes to the top of the loop.

The break statement immediately exits the loop. 

## loop else

loop else is executed when the test of the loop statement becomes False. Or, in a for loop, it can be used when the iterable is exhausted. However, it is not executed if the loop is ended by a break statement.

This is similar to the try except statement: in a try statement, else is executed if except is not executed, and in a for loop or while loop, else is executed if break is not executed.

When running a loop with a flag status, we often use a coding structure with a flag for the case where the desired condition is never met and the whole loop is iterated. With loop else, you can say that we get a more explicit coding structure.

That is, it lets you control the flow that leaves the loop flow without setting a flag status or another condition.

```
for n in range(2, 10):
...     for x in range(2, n):
...         if n % x == 0:
...             print(n, 'equals', x, '*', n//x)
...             break
...     else:
...         # loop fell through without finding a factor
...         print(n, 'is a prime number')
...
2 is a prime number
3 is a prime number
4 equals 2 * 2
5 is a prime number
6 equals 2 * 3
7 is a prime number
8 equals 2 * 4
9 equals 3 * 3
```

This is an example that finds prime numbers. If no factor is found, loop else is used to report that the number is prime.

```
for n in range(2, 10):
		flag =False
...     for x in range(2, n):
...         if n % x == 0:
...             print(n, 'equals', x, '*', n//x)
				flag = True
...             break
...     if not flag  :
			print(n, 'is a prime number')
...
2 is a prime number
3 is a prime number
4 equals 2 * 2
5 is a prime number
6 equals 2 * 3
7 is a prime number
8 equals 2 * 4
9 equals 3 * 3
```

Without loop else, you would use a flag status and end up with an unnatural coding structure.

```
while x: # Exit when x empty
     if match(x[0]):
         print('Ni')
         break # Exit, go around else
     x = x[1:]
else:
     print('Not found') # Only here if exhausted x
```

If nothing is found in the while loop, loop else handles that flow.

```
found = False
while x and not found:
     if match(x[0]): # Value at front?
         print('Ni')
         found = True
     else:
         x = x[1:] # Slice off front and repeat
if not found:
     print('not found')	
```

Without loop else, you would have to handle the not-found flow separately outside the loop with a flag status.
