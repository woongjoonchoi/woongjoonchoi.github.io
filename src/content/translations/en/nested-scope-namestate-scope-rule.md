---
title: 'State Retention in Nested Scopes'
description: 'Nested Scope'
---

When programming in Python, scopes are searched in LEGB order. Programmers do not manipulate the built-in scope manually. In practice, the scopes a programmer uses to store state are the 3 LEG scopes (local, enclosing def, enclosing module (global)).  

If you can keep state in these 3 scopes the way you intend, your programs become more flexible.

## Nested Scope Name(State) Scope Rule

There are two ways to access state (a name) in Python: reference and assignment. Together with the global scope we looked at last time, you need to know how reference and assignment work in the LEG scopes. This time, let us look in detail at the scope rule for nested scopes. 

### Reference

In Python, a reference means that a statement contains only the name (X). In Python, the name reference rule in a nested scope proceeds in the following order.

1. currently local scope
2. lexically enclosing function, from inner to outer
3. current global
4. built-in

Here, "from inner to outer" in number 2 means the following scopes.

```python
def
	def
		#from here upward
		def
			
```


Given a statement that references some name, the scopes are searched in order from 1 to 4.

### Assignment

In Python, an assignment means assigning a value to a name in a statement (X=value). In Python, the assignment rule in a nested scope proceeds in the following order.

1. current local scope(default)

By default, in a local scope a name is bound in the local scope. But if a namespace declaration is added, it is bound in another scope.



- If global x = value is declared inside a function
  - X comes to exist, or already exists, in the enclosing module (global) scope.
- If nonlocal x = value is declared inside a function
  - X comes to exist, or already exists, in the enclosing def (nonlocal) scope.

I plan to cover nonlocal in another post later, so you do not need to worry about it now.  

A characteristic of the global declaration is that the scope search starts from the global scope. It does not look in the local or enclosing def scopes, but searches the global scope and then the built-in scope directly. 

With a namespace declaration, if the name does not exist in the scopes being searched, the name is newly created. Put differently, if you declare global inside an enclosing module, that name comes to exist in the global scope.

### Example

```python
X = 99

def f1():
    X = 88
    def f2():
        print(X)
    f2()
f1()
```

In this example, f2 is inside the scope of f1. When f1 is called, the function object f2 inside f1 is created. This f2 exists inside the scope of f1. When told to print X, f2 references the name in the local scope of f1. By the LEGB RULE, there is no name X in local, and X exists in the enclosing module, so the X in the enclosing scope is referenced.

```python
def f1() :
    X = 88
    def f2() :
        print(X) 
    return f2

action = f1()
action()
```

This example may be a pattern you come across when using python. This time f1 returns f2. At the moment f1 is called, f2 has not been called yet. f2 is called when action is called, and although the scope of f1 no longer exists by the time it is actually called, f2 references the X in the scope of f1 and prints it.



## State Retention in Nested Scope

In the example above that returns a function, X is still alive even though the scope of f1 is gone. Such a function is called a factory function. Let us look at various ways to retain the state of an enclosing def, not only factory functions. 

###  Factory function

This behavior is called a closure function or a factory function. The returned function object remembers the variables in the enclosing scope. It does not matter whether the enclosing scope is still in memory or not. This can be an alternative to class attributes.

There can be situations where, when some condition occurs at runtime, you have to make an event handler on the spot. When that event handler has to store state, you can use a factory function.

```python
def maker(N) :
    def action(X) :
        return X**N
    return action

f=maker(2)

print(f)

print(f(3))
print(f(4))

g = maker((3))


print(g(3))
print(g(4))
```

In this example, f and g each call the maker function and get a factory function back, and when those function objects are called again, you can see that f computes the square and g computes the cube. In other words, each factory function can be seen as having its own state information. 

In general, a class creates attributes explicitly, whereas a factory function is implicit rather than explicit. 

#### Class vs Closure

Comparing classes and closures gives the following.

| Class |                      | Closure |
| ----- | -------------------- | ------- |
| O     | inheritance          | X       |
| O     | operator overloading | X       |
| O     | methods              | X       |

If the goal is to retain state, a closure can be seen as a somewhat lighter alternative to a class.



### Retain scope in python 2.X : using default

You will rarely have a reason to use Python 2.X, but it can happen once in a while. Python 2.X does not support factory functions, because in Python 2.X the scope rule is as follows.

- local(f2)
- global
- built-in 

Since the scope of the enclosing function is skipped, accessing a name in the enclosing function scope causes an error. So in these older versions, default argument values are used. 

```python
def f1() :
    X = 88
    def f2(X=X) :
        print(X)
    f2()


f1()

def f1() :
    X = 88
    f2(X)  # Forward Reference okay

def f2(X) :
    print(X)
    
f1()
```



Before the argument arg is passed into f2, the value val becomes the default value, so the val in f1 can still be referenced. However, if you write the function as in the first case, you depend on the moment when the value is assigned to the default argument. The value of X is determined only after the def statement inside f1 has been executed. It also looks a little complicated. So writing 2 functions, as in the second case, is a somewhat better way. In fact, it works if f2 is called before f1 is called. To put it generally, we say that a function calls another function that is defined after it.  

### Nested Scopes and lambdas

This can be applied to lambda as well. lambda is an expression that creates a new function. It is used in places where def cannot be used, for example inside a list or a dictionary. Since it makes a new local scope for the new function, the rules we saw above apply as they are.

```python
def func() :
    x = 4
    action = (lambda n : x **n) # x rememeberd , x from enclosing def
    return action


f  = func()

print(f(2)) 

def func() :
    x = 4
    action = (lambda n , x=x: x **n)  # x passed as default argument value
    return action

f  = func()

print(f(2))
```

The first func can look up x in the enclosing scope. The scope rule still works well. You can also pass a value from the scope as a default value for an argument of the lambda. 



### Scopes versus default with variables

```python
def makeActions() :
    acts=[]
    for i in range(5): # Tries to remember each i
        acts.append(lambda x : i ** x) # But all remember same last i
        
    return acts

acts = makeActions()


print(acts[0])


print(acts[0](2))
print(acts[1](2))
print((acts[4](2)))

print('--------------------')

```

If a def or lambda is nested inside a loop of the enclosing function, the nested function can reference the loop variable in the enclosing scope. And the functions created in the loop have the loop variable of the last iteration of the loop. 

This is because the variable in the enclosing scope is looked up when the nested function is called. In the example above, once makeActions is assigned, the i of the for loop is 4. And when the lambda function is called with `acts[0][2]`, the function is executed, and at this point i = 4.

This is a case where the value in the enclosing scope has to be passed as a default value. 

It is quite a tricky property, but it can be used when you have to create call-back handlers (ex. button handlers) one after another. 



### Loop variables may require defaults, not scopes

This is a somewhat curious case, so if you do not understand it while reading, feel free to skip it. 

```python
def makeActions() :
    acts=[]
    for i in range(5) :  # Diffenreec . Use default i
        acts.append(lambda x , i = i : i**x) 
        
    return acts

acts  =  makeActions()

print(acts[0](2))

print(acts[2](2))

print(acts[4](2))

```
