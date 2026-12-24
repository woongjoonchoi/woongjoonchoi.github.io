---
title: 'Python Global Statement and Why the Global Scope Is Dangerous'
description: 'Global Scope'
---

As I explained in the previous post, a global variable is a name that belongs to the global scope. In the past, all I knew about using global variables was that you can use them by writing global inside a function. With the global statement, you can easily access a global variable from a local scope. But without a clear understanding of the global scope, it can lead to dangerous results.

## Global Statement

In Python, the global statement is not a type or size declaration. It is a namespace declaration. In other words, it declares inside a function that you are going to change a name in the global scope (enclosing module scope). The properties of global statements are as follows.

- Inside a function, a global name can be referenced without a global statement.
- To assign to a global name inside a function, the global name must be declared.

Let us look at a concrete example.

```python
X = 88 # Global X
def func():
 global X
 X = 99 # Global X: outside def
func()
print(X) # Prints 99
```

Since the global declaration was used inside the function, we can assign to X.

```python
y, z = 1, 2 # Global variables in module
def all_global():
 global x # Declare globals assigned
 x = y + z # No need to declare y, z: LEGB rule
```

y and z were not declared global inside the function, so they are in the global scope. By the LEGB lookup rule, y and z will be found in the global scope. x was declared global, so it is in the global scope.

## Be careful with using global variable

We have looked at what happens to the scope when the global statement is used. Now we can write programs that do various things with the global statement, but we need to know the dangerous patterns that can arise when global names are used.

### Minimize global name in function

A module and a function can use the global statement to exchange some state. But this is not desirable. It is better for a function to communicate with the module through arguments and return values. Let me explain with an example.

```python
X = 99


def a():
    global X
    X = 32
def b() :
    global X
    X= 56
    
# Q .what is value of X?
# A. It 's dependent on what you calledd

b()
print((X))
```

What will the value of X be in this program? If you call a it will be 32, and if you call b it will be 56. That is, it depends on which function you call first. This causes the following problems.

- The global variable is affected by external calls.
- You have to know the whole flow to follow the code.
- You have to know the whole flow to modularize this code.
- This program is dependent on the functions.

The example above is a program that simply prints the value of X, so it can be rewritten as follows.

```python
X = 99


def a(X):
    
    X = 32
    print(X)
def b(X) :
    
    X= 56
    print(X)
    
# Q .what is value of X?
# A. It 's dependent on what you calledd

b()
```

The point to note here is that our purpose is not to preserve state. If we had to preserve state, global variables could be one of the good options. In OOP, preserving state with global variables is the most direct way.

One case where global variables are used to preserve state is multithreading.

1. A Single Module updates the global variable.
2. Depending on the value of the global variable, parallel processing is done using multi-threading.

It is known that, if you do not know all the cases about scope, the standard practice is not to use global.

### Minimizing Cross file change

```python
# first.py
X = 99


```



```python

# second.py
import first

print(first.X)
first.X=88
```

There are two files, `first` and `second`. `second` wants to import and use `first`. Here you can see that `first.X` accesses the global scope of `first`. This is because the global scope of a module becomes the namespace attributes of the module object. So when a module is imported, the importer can access all the global variables of the file.

In the example above, `second` assigns to X of `first`, which can be called very implicit. A module other than `first` changes it, and it is very hard to know this from the first module. The two modules become entangled with each other. It is easiest to see this as a violation of the Encapsulation concept in OOP.

To explain it more concretely, if it can be accessed directly, it can be changed to any value. It can even be changed to an invalid state, which is why we call it implicit. Let us change this so that the assignment is made more explicitly, through a function.

```python
X = 99

def setX(num) :
    global X
    X = num
    # X = 88
```

```python
import first

num = 88 
first.setX(num)
print(first.X)
```

Since access is possible only through the function, X cannot be changed arbitrarily. I will cover these OOP concepts again later.
