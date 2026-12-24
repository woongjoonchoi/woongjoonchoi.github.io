---
title: 'Numerics'
description: 'Python Numerics'
---

To make good use of the Built-in Objects called Numeric Types, you need to know which Literals these Built-in Objects have and which operators they provide. Let us take a look at them.

# Numeric Literals
## Integers
The Integer type is a string written in decimal digits. 
Examples are as follows.

```python
#  24, 0 ,-123234556

```


### Python 3.x vs Python 2.x
Integers in Python have no limit on precision. 
However, 
> There is a big difference between Integers in Python 3.x and 2.X. 

In 2.x, Integers are divided into a normal type and a long type. A normal integer represents decimal digits that can be expressed in 32 bits. The long type, on the other hand, has no limit on precision, and its decimal digits end with l or L. If the allowed 32 bits are exceeded, it is automatically converted to a long integer. The programmer does not have to type the 'L'.
```python
2147689795
>>>2147689795L

```


In 3.x, however, the normal type and the long type of Integer were merged. So integers are no longer printed with l or L at the end.
```python
2147689795
>>>2147689795

```

### Hex,Binary,Oct

All the Integers we have seen so far were coded in decimal digits. Integers can be coded not only in decimal but also in hexadecimal, octal and binary.   
Hexadecimal is coded in the format (0x or 0X)(A-F and 0-9). 
```python
a= 0xAF
print(a)
# 175
b = 0XAF

print(b)
```
It is only coded that way; it is still an Integer, so it is printed as an Integer.

Octal is coded in the format (0o or 0O)(0-7).  
In 2.x the format was 0(0-7), but it was confused with the decimal representation, so it was changed in 3.x.
```python
a = 0o10

print(a)
# 8
b= 0O10

print(b)

# 8
```

Binary is coded in the format (0b or 0B)(0-1).

```python

a = 0b11

print(a)

# 3
b = 0B11

print(b)

# 3
```
#### Create Integers Using Built-in Calls

The Integer formats used above can be created with Built-in methods.

```python

c = hex(16)

print(c)

print(type(c))

# 0x10
# <class 'str'>

c = oct(8)

print(c)

print(type(c))

# 0o10
# <class 'str'>


c = bin(2)

print(c)

print(type(c))

# 0b10
# <class 'str'>

```

You can see that hex, oct and bin take an Integer as an argument and return the corresponding representation as a string.   

You can create an Integer object with a literal expression, but you can also create Integer Objects with a built-in method. 

```python 

a = int("10",10)


print(f"a : {a}")

print(f" type of a : {type(a)}")
b = int("10",2)

print(f"b : {b}")
print(f" type of a : {type(b)}")

c = int("10",8)

print(f"c : {c}")
print(f" type of a : {type(c)}")
d = int("10" , 16)

print(f"d : {d}")
print(f" type of a : {type(d)}")
e = int("10",3)

print(f"e : {e}")
print(f" type of a : {type(e)}")
k = int(6)
print(f"k : {k}")
print(f" type of a : {type(k)}")


# a : 10
#  type of a : <class 'int'>
# b : 2
#  type of a : <class 'int'>
# c : 8
#  type of a : <class 'int'>
# d : 16
#  type of a : <class 'int'>
# e : 3
#  type of a : <class 'int'>
# k : 6
#  type of a : <class 'int'>

```
The int method is defined as int(str,base) or int(digit).
1. int(str,base)
   + Checks the representation through base and returns the corresponding integer object.
2. int(digit)
   + Returns the integer object corresponding to digit.

## Floating Numbers


```
floatnumber   ::=  pointfloat | exponentfloat
pointfloat    ::=  [digitpart] fraction | digitpart "."
exponentfloat ::=  (digitpart | pointfloat) exponent
digitpart     ::=  digit (["_"] digit)*
fraction      ::=  "." digitpart
exponent      ::=  ("e" | "E") ["+" | "-"] digitpart

```

The lexical definition of a floating literal is as above. A floatnumber consists of 2 kinds of literals, pointfloat and exponentfloat. A pointfloat is a floatnumber made up only of a decimal part and '.'. An exponentfloat additionally includes an exponent part.   

When you use a float literal in Python, it is made into a float object, and when the floating object is used in an expression, floating-point math is used. Examples of floating objects are as follows.

```python 
print(3.14)

print(10.)

print(.0001)

print(1e100)

print(3.15e-10)

print(0e0)

# 3.14
# 10.0
# 0.0001
# 1e+100
# 3.15e-10
# 0.0

```

In standard C python, floating-point numbers are implemented as C "doubles". So you get as much precision as the C compiler provides for double. 

## Complex Numbers

A complex number is a number that has a real part and an imaginary part.

The lexical definition of an imaginary number is as follows.   
```
imagnumber ::=  (floatnumber | digitpart) ("j" | "J")
```

In a complex number the real part is optional, so it may be omitted.   
Examples of complex numbers are as follows.

```python 
print(3+5j)

print(type(3+5j))

b= 3.15j
print(b)
print(type(b))

b = 10.j

print(b)
print(type(b))

b = 10j

print(b)
print(type(b))

b=.001j
print(b)
print(type(b))


b=1e100j
print(b)
print(type(b))


b=3.14e-10j
print(b)
print(type(b))

b=3.14_15_93j

print(b)
print(type(b))

# (3+5j)
# <class 'complex'>
# 3.15j
# <class 'complex'>
# 10j
# <class 'complex'>
# 10j
# <class 'complex'>
# 0.001j
# <class 'complex'>
# 1e+100j
# <class 'complex'>
# 3.14e-10j
# <class 'complex'>
# 3.141593j
# <class 'complex'>


```
For example, 3 + 5j is a complex number with real part 3 and imaginary part 5j. The rest are complex numbers with only an imaginary part.


# Handling Numeric Types Using Built-in tools

Once you have defined Numeric Types objects, you can handle them by defining methods or operators for these objects.   

## Expression Operator

[python-operator-list-and-precedence][python-operator-list-and-precedence]  

[python-operator-list-and-precedence]: https://docs.python.org/ko/3/reference/expressions.html#operator-precedence
For the list of Python Operators and their precedence, I attach a link to the documents site.  
 In the table in the Documents, the higher up an operator is, the higher its precedence, and for the same precedence the expression proceeds from left to right.     

There are a few characteristics of Python Expression Operators that you should know. 

1. Expressions enclosed in parentheses are evaluated first.
2. When an expression is evaluated on operands of different types, the type is converted to that of the operand with the more complex type. Then the math operation is performed. 

```python
b = 40 + 3.14

print(type(b))

# <class 'float'>

```
Of course, you can convert types explicitly.
```python

a = int(3.1425)
print(type(a))
print(a)
b= float(3)
print(b)
print(type(b))
# <class 'int'>
# 3
# <class 'float'>
#3.0 

```

In other words, since types are converted automatically, you do not need to convert them explicitly.

## Built-in math functions and utility modules

Built-in math functions include pow, trunc, round, int and so on, and utility modules include random, math and so on. 

[Python-math-modules][Python-math-modules]

[Python-math-modules]: https://docs.python.org/ko/3/library/numeric.html
I attach a link to the document on math-modules.

# References


[Python-Types-docs][Python-Type-docs]

[Python-Type-docs]: https://docs.python.org/ko/3/library/stdtypes.html#numeric-types-int-float-complex
[Python-Lexical-analysis][Python-Lexical-analysis]  

[Python-Lexical-analysis]: https://docs.python.org/ko/3/reference/lexical_analysis.html#floating
Learning-Python
