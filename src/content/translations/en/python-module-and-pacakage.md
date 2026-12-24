---
title: 'Module and Package'
description: 'Module and Package'
---

## Python Module and Package

23.11.04 Added content on sys.path 
23.11.05 Added content on the level of the script file and the parent package 

I did the final project at BoostCampAi Tech. In my personal view, it was a medium-sized project. Because the project went through the stages of user flow, system design, prototype and serving, we ended up managing it in several modules and, beyond that, in packages. In the early days, we used absolute paths when importing modules. To manage modules and packages, we hardcoded the detailed paths for the imports. I realized the problem with this and changed it to relative import, but I was the only one who had studied packages and modules, so my teammates could not follow it and we went back to absolute paths. I thought to myself: if only I had explained it well to my teammates. Besides this, when training an ML Model it was fine to simply manage several modules in one directory, but I think that once you collaborate with engineers from various domains, you end up managing the project in packages, so I want to take this chance to organize this content properly. (It is a really large amount of content, so I will organize what I studied during the project, and organize more and update later.) (I studied this from the book Python-cookbook and wrote it closed book, in my own words.) (After writing, I looked at the book again and filled in what was missing.)

## hierarchical package and module

```python
graphics 
	__init.py
	primitive/
		__init__.py
		line.py
		fill.py
		text.py
	pic/
		__init__.py
		png.py
		jpg.py
```

Suppose there is a package called graphics. How do we import `fill.py `, `text.py` and `png.py`?

```python
import graphics.primitive.line
from graphics.primitive import fill
from graphics.pic import png
```

## `__init__.py`  

In python, you can include an `__init__.py` in each package. When you import the package, `__init__.py` is executed. 

When you import `graphics.primitive.line`, `graphics.__init__.py` and `graphics.primitive.__init__.py` are imported first.  It is fine for `__init__.py` to have nothing written in it. 

```python
from . import png
from . import jpg
```

Suppose `pic.__init__.py` contains the code above. 

```python
import graphics.primitive.line
from graphics.primitive import fill
import pic
```

When you import pic, png and jpg will be imported. 

Before Python 3.3, `__init__.py` was strictly required, but now you do not have to use it.

##  `__all__`

If you use import *, every attribute and method in the module is imported each time. Is there a way to use import * but import a module in a more fine-grained way? You can use `__all__ = []`.

```python
def spam():
	pass
	
def mac():
	pass

blah = 42

__all__=['spam' , 'mac']
```

When you import this module, you can see that only `spam` and `mac` are included in the namespace. If an empty list is assigned to `__all__`, nothing will be imported.

## relative import

You can hardcode module imports every time, but using relative paths reduces the amount of code. 

```python

    A
        __init__.py
        grok.py
        Gabi.py
    B
        __init__.py
        mba.py
        ccd.py
```

Suppose we have packages like these.

```python
from . import Gabi
```

To import Gabi from `grok`, you use `.`. `.` is a relative path that means the current directory. 

```python
from ..B import mba
```

To import mba from `grok`, you use `..`. `..` means the same level as the package it belongs to.

`.` and `..` are both very useful, but they are not a cure-all.  

```python
from . import Gabi  # OK
import .Gabi   # Error
```

This syntax is only allowed in import statements that use from. You cannot import `.Gabi`.

```python
E
	__init__.py
    c.py
my_package
	__init__.py
    A
    	__init__.py
        grok.py
        Gabi.py
    B
    	__init__.py
        mba.py
        ccd.py


from ...E import c  # Error
```

Dotted name patterns cannot go outside the place where the package they belong to is defined.  Suppose you import a module called c from package D, which is at a level higher than that of package A. It looks as if it should work, but you run into a syntax error.

Also, relative import requires the modules and packages to be organized according to the rules.

Relative import does not work in a simple top-level (starting point) module script that is not a package. It also does not work if a module inside a package is executed as a simple script.



```python
python my_package/A/grok.py  # relative import error

python -m my_package.A.grok  # OK
```

To import a module with the double dotted name pattern, the script file has to be at the same level as the parent package. That is, it is possible when you run a script called new.py in a directory structure like the one below.
```python
E
	__init__.py
    c.py
my_package
	__init__.py
    A
    	__init__.py
        grok.py
        Gabi.py
    B
    	__init__.py
        mba.py
        ccd.py
new.py

```
## Optional(sys.path)
```python
E
	__init__.py
    c.py
my_package
	__init__.py
    A
    	__init__.py
        grok.py
        Gabi.py
    B
    	__init__.py
        mba.py
        ccd.py
    test.py


from ...E import c  # Error
```
In the directory structure above, if you import the Module as below in the `__init__.py` of the A package and run `test.py` with the top-level module script command, no error occurs.



```python
from B import mba
```


```python
python my_package/A/grok.py  

```

This is because the python script command adds the directory containing the script to sys.path. Python checks sys.path when locating the path of a module, so a module import like the one above becomes possible.
[Reference link](https://docs.python.org/3/library/sys.html#sys.path:~:text=in%20version%203.10.-,sys.path,-%C2%B6)
