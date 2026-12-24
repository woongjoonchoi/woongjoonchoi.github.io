---
title: 'Comparing Ways to Retain State'
description: 'Summary'
---

# Module scope State Retention



```python

def tester(start) :
	global state
    state = start
    def nested(label) :
        print(label , state)
        state +=1 
        
    return nested

F = tester(0)

F('spam')

F('ham')

G = tester(42)
```



If you keep state in the module scope, the variable that holds this state becomes a global variable. Using global state like this causes the following problems.

- The `global` declaration has to be applied in every code block (ex. function, class).
- There is a possibility of name collision in the module namespace.
- ***<u>With 1 name, only the same single state can be kept.</u>***

The 3rd property is the most important one. In MultiProcessing, it can also be an important feature that you use on purpose to make forked processes share the same resource (ex. lock, mutex). However, it is not a suitable option when you have to make several event handlers.

When using the Global Statement, you have to consider various things such as cross-file changes and control flow.

Reference : [Python Global Statement and Global scope is dangerous - Woongjoon_AI (woongjoonchoi.github.io)](https://woongjoonchoi.github.io/python/Global-Scope/)

# Enclosing Function scope name Retention

Using the global state above had the following problems.

-  A function returns a value, but the states are not retained and passed on between calls.
- Most applications want to have their own different states.

```python
def tester(start) :
    state = start
    def nested(label) :
        nonlocal state
        print(label , state)
        state +=1 
        
    return nested

F = tester(0)

F('spam')

F('ham')

G = tester(42)
```



`nonlocal` stores independent, changeable states in memory. It is used in the following situations.

- When `global` cannot be used
- When using a class is too much of an overkill 

NonLocal is similar to global, but there are differences, so you should keep them in mind when using it. And if you only need to reference a name in the enclosing function scope, using a factory (closure) function can also be an option. 

Reference : [Nonlocal statement - Woongjoon_AI (woongjoonchoi.github.io)](https://woongjoonchoi.github.io/python/Nonlocal/)

Reference : [How to state retention in nested scope - Woongjoon_AI (woongjoonchoi.github.io)](https://woongjoonchoi.github.io/python/Nested-Scope-Name(State)-Scope-Rule/)

# Class State Retention

You can also retain state by using the members of a class. With a class you can use the following features.

- inheritance
- method
- etc..

The members of a class can be accessed explicitly, whereas if you retain state in the enclosing function scope with a nested function, it is accessed implicitly.

A class can solve this kind of state problem, but using a class simply to retain 1 piece of state can be seen as overkill.



# Function Attribute

In Python, if you use function attributes, a function attribute is added to the nested function, in both 2.X and 3.X. 

```python
def tester(start) :
    def nested(label) :
        print(label , state)
        state +=1 
    nested.state = start
    return nested

F = tester(0)

F('spam')

F('ham')

G = tester(42)
```

You can access this attribute from anywhere, just like a class attribute. This does not assign a name in the nonlocal scope; it adds an attribute to the function object called nested. 

However, I think this feature is an old relic that overlaps a lot with relatively recent features such as nonlocal.

## mutable in function

```python
def tester(start):
 	def nested(label):
         print(label, state[0]) # Leverage in-place mutable change
         state[0] += 1 # Extra syntax, deep magic?
 state = [start]
 return nested
```

Python allows this syntax. It is possible to change a mutable object in the enclosing scope. However, this syntax can confuse the reader, so you should avoid writing code this way.

If you come across code like this in legacy code, it is enough to understand what it does.
