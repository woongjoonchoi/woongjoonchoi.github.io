---
title: 'Python Iteration Protocol, List Comprehension'
description: 'iteration details'
---

Among the more advanced iteration contexts in Python are the iterator and List Comprehension. Python provides an abstraction in the form of the for statement, so items can be accessed with a statement like `for a in A `. The list function is abstracted to take any iterable object as its argument, so a statement like `list(A)` easily returns a list.
But if you understand iterators and list comprehension, you can do things more manually and, depending on the situation, make them run faster.

## Iteration Protocol

Python provides several built-in data structures. Almost all of them provide the iter API. By having them inherit from an abstract class called iterable, Python lets you access their items automatically with tools such as for. 
In more detail, Python defines a set of rules called the Iteration Protocol, which lets you access items. If you understand this Iteration Protocol, you can apply it when you use the iterable objects defined in any Python-based framework.
### Iterator, Iterable Object
First, let us look at what iterable objects are. An iterable object is an object that returns its members (or items) one at a time. Iterable objects include sequences (e.g. list, tuple, str), sets (e.g. dict, set), file objects, and any class that defines an `__iter__()` method or a `__getitem__()` method. 
An iterable object can be physically continuous or logically continuous. 
An iterator object represents a stream of data. Through the `__next()__` method, items are returned one after another as a stream. When there are no more items to return, it raises a `StopIteration` exception. 

With these two objects, the iteration protocol can be defined.

* `__iter__()` is executed on the iterable object through `iter()`.
* `__iter__()` returns an iterator object, `__next__()` is executed by `next()`, and when there are no more items to return, a `StopIteration` exception is raised.  

When you use a for loop or another iteration context, `iter()`, `next()` and the exception handling are hidden from the programmer, so items are returned automatically. 
### Manual Iteration Protocol

Once we can define the Iteration Protocol, we can go through any kind of object manually with while. 

``` python
    
    I = iter(A)

    while True :

        try :
            item = next(I)

        except StopIteration: 
            break

```

Written like this, you can iterate over an iterable object manually. You may wonder whether you could just use a for loop instead. For a built-in object, you can. But a user-defined object may behave differently from what you expect in a for or another iteration context. In such a case, iterating manually will solve the problem. 


### File Iterator 
A file iterator does not need to return an iterator through `iter()`, because the file object itself is an iterator. 
``` python
    
    f = open('test.txt')

    while True :

        try :
            item = next(f)
            print(item)

        except StopIteration: 
            break


```

When you open a file like this, you can keep getting items through `next()`. As with other iterators, once all items have been returned, it raises a `StopIteration` exception.

Since a file is a built-in object, it is better to use for. 

```python

    for a in open('test.txt'):
        print(a)

```

Used this way, it has a big advantage over using readlines. readlines() has to read the whole file, so all of it must be loaded into memory, whereas the iterator loads only the item, which is an advantage in memory usage.  


## List Comprehension
By definition, a List Comprehension starts with `[`, contains an arbitrary loop statement, and ends with `]`. A list comprehension can be replaced with another loop statement such as for or while to produce the same result. 
### why fast
So why is it faster? Python is a high-level language whose internals are implemented in C. So to compare the performance of for and list comprehension, we have to look at the bytecode and check which instructions are actually executed. 
```python


def for_loop(n):
    my_list =[]
    
    for x in range(n):
        my_list.append(x)
        
    return my_list


def list_comp(n):
    
    return [x for x in range(n)]

import dis

dis.dis(for_loop)
dis.dis(list_comp)
```


```
  3           0 BUILD_LIST               0
              2 STORE_FAST               1 (my_list)

  5           4 LOAD_GLOBAL              0 (range)
              6 LOAD_FAST                0 (n)
              8 CALL_FUNCTION            1
             10 GET_ITER
        >>   12 FOR_ITER                14 (to 28)
             14 STORE_FAST               2 (x)

  6          16 LOAD_FAST                1 (my_list)
             18 LOAD_METHOD              1 (append)
             20 LOAD_FAST                2 (x)
             22 CALL_METHOD              1
             24 POP_TOP
             26 JUMP_ABSOLUTE           12

  8     >>   28 LOAD_FAST                1 (my_list)
             30 RETURN_VALUE

```
The above is the bytecode of the for loop. 

```
 13           0 LOAD_CONST               1 (<code object <listcomp> at 0x7fddbda45d40, file "test.py", line 13>)
              2 LOAD_CONST               2 ('list_comp.<locals>.<listcomp>')
              4 MAKE_FUNCTION            0
              6 LOAD_GLOBAL              0 (range)
              8 LOAD_FAST                0 (n)
             10 CALL_FUNCTION            1
             12 GET_ITER
             14 CALL_FUNCTION            1
             16 RETURN_VALUE

Disassembly of <code object <listcomp> at 0x7fddbda45d40, file "test.py", line 13>:
 13           0 BUILD_LIST               0
              2 LOAD_FAST                0 (.0)
        >>    4 FOR_ITER                 8 (to 14)
              6 STORE_FAST               1 (x)
              8 LOAD_FAST                1 (x)
             10 LIST_APPEND              2
             12 JUMP_ABSOLUTE            4
        >>   14 RETURN_VALUE

```

The above is the bytecode of the list comprehension.  

The loop starts at the FOR ITER part, so we can compare from there. The for loop executes LOAD FAST (list) and then LOAD METHOD (append). This means that cpython checks that the type of the object it is handling is a list, looks up the append method in it, and executes it. It runs this way because when Cpython receives an object as an argument, it receives it as an abstract type called Pyobject and then expands it to the specific object through macros.  
However, since building a list like this is a frequent operation, Python has a special bytecode for it, LIST_APPEND, so a list comprehension runs faster. 


### extended

List Comprehension can be used in an extended version by adding a few things to the basic syntax.

First, you can filter with if.

```python
    a = [x for x in range(n) if x %2 == 0]

    a=[]
    for x in range(n):
        if x %2 == 0 :
            a.append(x)
```

Likewise, you can produce the same result with a for loop. In this case, a comparison is added, so it will be a bit slower.

You can also build a nested loop statement by using multiple for loops.

```python

    a = [x for x in range(n) for _ in range(n)]

    a=[]
    for _ in range(n):
        for x in range(n):
            if x %2 == 0 :
                a.append(x)

```

You can use a nested loop statement as above.  



## Other Built-in iteration tool
Besides for, there are other tools that support iteration. Any of these tools that scans from left to right iterates by applying the iteration protocol. 
And most of these tools take an iterable object as an argument.

Let us look at a few of these tools that are worth noting.

* range iterates over a sequence of consecutive integers, and it supports len and indexing. 


* Even if zip, filter and map return several iterators, the fetching position is shared among those iterators, whereas range can have iterators that each have their own position.




## Advanced notion of iteration protocol 

This time, let us compare some advanced examples where the iteration protocol applies, along with some iteration tools.

* If you pass map to list as an argument, a list is returned; the difference is that map needs a function as an argument.

* As for the extend and append methods of list, extend applies the iteration protocol to an iterable object passed as an argument and stores the individual items, whereas append stores the iterable object itself.

* map applies a function to each item, whereas reduce accumulates the results of the function as it applies it.

* Sequence unpacking, the special argument *, in membership and slice assignment all apply the iteration protocol. 

## References

[Why list comprehension so fast](https://www.youtube.com/watch?v=U88M8YbAzQk)

[Python Docs glossary-iterable,iterator ](https://docs.python.org/3/glossary.html#term-iterable)

[Learning Python chp 14 iteration and list comprehension](https://www.amazon.com/Learning-Python-5th-Mark-Lutz/dp/1449355730)
