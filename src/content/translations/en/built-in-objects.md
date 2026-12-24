---
title: 'What are Objects, and why use Built-in objects?'
description: 'Python Objects'
---

# What is Objects?

When you make a Program with Python, you make it using Objects. Using Objects to make a Program can be taken for granted, but why should you use Built-in Types in particular? 

## Python's Conceptual Hierarchy

To understand Python's Object-Types, you have to know what hierarchy Python Syntax is made of. 

1. A Program consists of several Modules.
2. Modules consist of several Statements.
3. A Statement consists of several Expressions.
4. An Expression processes or creates Object-types.

So, by deduction, we can see that a Python Program works only through Object-types. 

In other words, you have to know how Objects work in order to make a Python Program work as you intend. 



## Why Use Built-in types?

I see why we have to know Objects well, but why use Built-in Object Types in particular?  Can't I just use an Object-Type that supports the Operations I need?

### C++,C  vs Python

 If you think about what you do in C++ and C, you can see why Built-in types are used. In C and C++ the focus is mainly on Implementing Objects. For these objects, you have to lay out the memory structure, manage memory allocation, and also implement search and access routines. 

In Python, however, if you use Built-in Objects, you do not need to do the work that you must do in C++ and C.

### Other Reasons

There are various other reasons besides the one above.

1. For simple tasks, a Built-in Object type may provide the data structure needed for the problem domain you are working on. 
2. For complex tasks, you may need to use custom objects or the C language interface. Built-in type objects are the components that make up custom objects.
3. Built-in objects are more efficient than custom data structures. Python's Built-in Objects use data structures implemented in C to optimize speed.

## Python's Core Data Type

Python's Core Data Types are as follows.

- Object
- Numbers
- Strings
- Lists
- Dictionaries
- Files
- Sets
- Other Core Types
- Program Unit Types
- Implementation-related data types

# References



Learning Python(by Mark Lutz)  - chp 4
