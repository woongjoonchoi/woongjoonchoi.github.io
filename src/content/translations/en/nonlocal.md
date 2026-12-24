---
title: 'The Nonlocal Statement in Depth, with Reference to the PEP and the Python Docs'
description: 'Why a nonlocal name had to be preassigned'
---

23.12.13  Added References

23.12.24 Added Why nonlocal syntax error
With a global declaration we can not only reference a name in the global scope but also assign to it. We have learned how to reference names in an enclosing function scope, but I have not yet introduced how to assign to them.

# Nonlocal

From python 3.X, you can use a namespace declaration called nonlocal. This declaration statement is very similar to the global declaration. Let us look at it now.

## Assignment

```
X = 88

def C() :
    global X
    X = 999

    print(X)
C()
print(X)
```

Using the global statement makes assignment to the global scope possible.

```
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
```

Likewise, using the nonlocal statement lets you assign to a name in the enclosing func scope.

## Skip search scope

The global statement starts searching for the name from the enclosing module scope. After the global scope it looks in the built-in scope, and if the name does not exist in the scope, it creates the name in the global scope. Then it does the assignment.

The nonlocal statement similarly starts searching for the name from the enclosing func scope. Unlike global, however, if the name does not exist in the enclosing func scope, a Syntax error occurs.



## Scope restriction

The global statement can be used in any scope. The nonlocal statement, however, can be used only in an enclosing function scope.

## pre assigned

As I said above, the global statement creates the name if it does not exist in the scope. With the nonlocal statement, however, a Syntaxerror occurs if the name does not exist in the enclosing scope. That is, if the name is not in the enclosing scope, it cannot be newly created, so the name must already exist. This is an unavoidable design that comes from a difference in the priority of the search range. To search for a name, Python does name resolution in LEGB order, and if you assign to a nonlocal name, the name alone does not tell you whether it belongs to the Enclosing func scope or the Global scope. So assignment is not allowed for nonlocal.

## Why Syntax Error?
You may wonder whether the nonlocal statement could not simply create the name in the parent function's frame and assign to it, like the global statement.
As an answer to this, I will attach the explanation of Guido van Rossum, the creator of Python, as it is.


```python
  def outer():
    def inner1(x):
      global a
      a = x
    def inner2():
      return a
    return inner1, inner2
  f1, f2 = outer()
  g1, g2 = outer()
  f1(42)
  g1(0)
  print(f2())
```
In the python example above, `f2()` prints 0. a was created in the global frame while calling `f1(42)`, and the last assignment was made when `g1(0)` was called. So 0 is finally assigned to a, and 0 is printed.

If it had been nonlocal instead of global, how should it have behaved?  
He presents 2 solutions to this.
1. Raise a Syntax Error. (Not a Compile Error)
2. Choose an appropriate scope and create the name there.

If we choose 2, it can be made to work as follows. If there is 1 outer scope, create the name in the global frame. If there are several outer scopes, create the name in the innermost scope among them.  

Up to this point it is natural, but if there is no outer scope, the method of creating the name in the outer scope cannot be applied. An exception has to be made, and that is not natural.

So Guido van Rossum argued that a syntax error must be raised, and modified python to raise one.


## lifecycle

With the global statement, the name is bound in the global scope, so the name (variable) stays alive and can be accessed until you leave the global scope. A name assigned with the nonlocal statement, however, is in the enclosing scope, so its life ends when you leave that scope. (Of course, you can use a closure function to bind the name to the enclosing block.)


## Advantages of Nonlocal

So what is the reason for using the Nonlocal statement? The point of the Nonlocal statement is that it keeps a copy of `mutable` states in memory. So it can be seen as valid in the following situations.

- When global variables cannot be used
- When using a Class is an overkill solution



# Reference

[PEP 3104 -- Access to Names in Outer Scopes  Python.org](https://www.python.org/dev/peps/pep-3104/)

Learning python chp17 Scope :  [Learning Python chp 17](https://www.google.co.kr/url?sa=t&amp;rct=j&amp;q=&amp;esrc=s&amp;source=web&amp;cd=&amp;cad=rja&amp;uact=8&amp;ved=2ahUKEwjZ7d_Fj471AhXLdXAKHYArDi8QFnoECAQQAQ&amp;url=https%3A%2F%2Fwww.amazon.com%2FLearning-Python-Powerful-Object-Oriented-Programming-ebook%2Fdp%2FB00DDZPC9S&amp;usg=AOvVaw3OQRO0BHmts707N8L_VY0O)

[4.2.2. Resolution of names](https://docs.python.org/3/reference/executionmodel.html?highlight=bind#naming-and-binding)

[9.2. Python Scopes and Namespaces](https://docs.python.org/ko/3/tutorial/classes.html?highlight=name%20resolution%20rule#python-scopes-and-namespaces)  

[7.12. The global statement 7.13. The nonlocal statement](https://docs.python.org/ko/3/reference/simple_stmts.html#the-global-statement)


[Nonlocal Syntax Error reason](https://mail.python.org/pipermail/python-dev/2006-July/066968.html)
