---
title: 'Python Scope'
description: 'Scope'
---

## Scope

In Python we make functions, modules and packages. When you run a Module (or a simple script), various variables, that is, names, are assigned to a namespace. Until now I had sorted this process into two categories: created inside a function, it is a local variable; outside a function, it is a global variable. To use Python in a bit more depth, I want to look at this process in more detail.

## name and scope

In Python, the term scope means a namespace. In Python, a name starts to exist from the moment a value is assigned to a variable. This is why you must initialize a variable before using it in Python. Since a name cannot exist before it is declared, the place where the name is assigned determines which namespace it belongs to.

## namespace

In Python, a function basically creates an additional namespace. This means that a name assigned inside a function is related to that function. In other words,

- A name assigned inside a def can be used only in the namespace of that def. It cannot be used in other namespaces. 
- Also, a name assigned inside a def does not collide with names in namespaces outside the def. For example, the name X outside the def and the name X inside the def are different names.

 As for namespaces, the inside of a def is called the local namespace, the outside of a def is called the global namespace, and the inside of a def that encloses another def is classified as the non local namespace.



```python
X= 100
def a() :
	X= 98
```

For example, if the variables above are given the name X, X=98, which is outside the def, creates a local variable named X, and X=100 creates a global variable with the name X. 



## Scoping Rule

Python has rules for namespaces.

- The Module that encloses everything is the global scope.

  - It is the namespace that the names of the variables in the module file you run belong to.
  - Outside the Module, global variables can be used as attributes of the module.

- There is 1 global namespace per file.

  - You should not think that there is only 1 global namespace when Python runs. Each module has its own global namespace.

- Each new call to a function assigns the names inside the function to a local namespace.

  - You can think of def and lambda as syntax that makes a new local namespace.
  - In Python, a function can call a function (itself) and repeat (Recursion). That is, calling a function creates a new local namespace inside it.

- Names assigned in a local namespace belong to the local namespace unless they are declared global or non local.

  - With the global keyword, you can use a name from the global namespace in a local namespace.

  - When there is a def inside a def, you can use the non local keyword in the innermost def to use a name in the namespace that encloses it.

The book I referred to calls this the LEGB Rule. L means local, E means enclosing defs, G means global, and B means built in.

## Reference

[1] Learning python chp17 Scope :  [Learning Python chp 17](https://www.google.co.kr/url?sa=t&amp;rct=j&amp;q=&amp;esrc=s&amp;source=web&amp;cd=&amp;cad=rja&amp;uact=8&amp;ved=2ahUKEwjZ7d_Fj471AhXLdXAKHYArDi8QFnoECAQQAQ&amp;url=https%3A%2F%2Fwww.amazon.com%2FLearning-Python-Powerful-Object-Oriented-Programming-ebook%2Fdp%2FB00DDZPC9S&amp;usg=AOvVaw3OQRO0BHmts707N8L_VY0O)
