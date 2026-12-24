---
title: 'String Manipulation: Comparing Solutions and Their Internal Implementations'
description: 'Python String Operation'
---

String is a built-in object used often in Python. An object is, after all, something that gets processed or created. There are various operations for getting the same result. Let us compare them. 
## Concatenation
String Concatenation means joining two or more strings together. In Python, String Concatenation can be done with the join method, the + operator, and the append method. Let us look at how concatenation actually happens through the Internal Implementation of each operation.  
String Concatenation is implemented in the Objects/unicodeobject.c file of Cpython. 
###  + operator , += operator
The + operator is implemented as a function called PyUnicodeObject_Concat. ([link](https://github.com/python/cpython/blob/1e4f00ebd8db44a031b61eed0803b4c3d731aed7/Objects/unicodeobject.c#L10944))  
This function returns a PyObject, the topmost token of Python objects. The concatenated string is returned through this PyObject. The key code in the internal implementation is as follows. 
```c

    maxchar = PyUnicode_MAX_CHAR_VALUE(left);
    maxchar2 = PyUnicode_MAX_CHAR_VALUE(right);
    maxchar = Py_MAX(maxchar, maxchar2);
    new_len = left_len + right_len;
        /* Concat the two Unicode strings */
    result = PyUnicode_New(new_len, maxchar);
    if (result == NULL)
        return NULL;
    _PyUnicode_FastCopyCharacters(result, 0, left, 0, left_len);
    _PyUnicode_FastCopyCharacters(result, left_len, right, 0, right_len);
    assert(_PyUnicode_CheckConsistency(result, 1));
    return result;
```
Here, left and right are the two strings to concatenate. max_char is computed to check whether 1 byte, 2 bytes, or 4 bytes are used. The memory a string takes up depends on its encoding, which is why this is checked. The length of left and the length of right are added to get the new length, new_len. Using new_len and max_char, a new empty string, result, is created. left and right are copied into result in order, and then result is returned.   
The += operator, similarly to the above, copies the right string into the left string. This operation is defined as a function called PyUnicode_Append. ([link](https://github.com/python/cpython/blob/1e4f00ebd8db44a031b61eed0803b4c3d731aed7/Objects/unicodeobject.c#L10993
))  
The important part of the internal implementation is as follows.  
```c

    left_len = PyUnicode_GET_LENGTH(left);
    right_len = PyUnicode_GET_LENGTH(right);

    new_len = left_len + right_len;

    if (unicode_modifiable(left)
        && PyUnicode_CheckExact(right)
        && PyUnicode_KIND(right) <= PyUnicode_KIND(left)
        /* Don't resize for ascii += latin1. Convert ascii to latin1 requires
           to change the structure size, but characters are stored just after
           the structure, and so it requires to move all characters which is
           not so different than duplicating the string. */
        && !(PyUnicode_IS_ASCII(left) && !PyUnicode_IS_ASCII(right)))
    {
        /* append inplace */
        if (unicode_resize(p_left, new_len) != 0)
            goto error;

        /* copy 'right' into the newly allocated area of 'left' */
        _PyUnicode_FastCopyCharacters(*p_left, left_len, right, 0, right_len);
    }
    else {
        maxchar = PyUnicode_MAX_CHAR_VALUE(left);
        maxchar2 = PyUnicode_MAX_CHAR_VALUE(right);
        maxchar = Py_MAX(maxchar, maxchar2);

        /* Concat the two Unicode strings */
        res = PyUnicode_New(new_len, maxchar);
        if (res == NULL)
            goto error;
        _PyUnicode_FastCopyCharacters(res, 0, left, 0, left_len);
        _PyUnicode_FastCopyCharacters(res, left_len, right, 0, right_len);
        Py_DECREF(left);
        *p_left = res;
    }
    assert(_PyUnicode_CheckConsistency(*p_left, 1));
    return;


```

First, PyUnicode_KIND checks that the size of left is larger than the size of right, and unicode_resize checks whether left can be resized to new_len. If it can, right is copied into left at the position after left_len. If not, the same operation as PyUnicode_Concat is performed. 
### Join
Join connects a sequence of strings using a given separator and returns a unicode string as the result. In Cpython, Join is implemented as _PyUnicode_JoinArray. ([link](https://github.com/python/cpython/blob/1e4f00ebd8db44a031b61eed0803b4c3d731aed7/Objects/unicodeobject.c#L9586
))  
```c
for (i = 0; i < seqlen; i++) {
        size_t add_sz;
        item = items[i];
        add_sz = PyUnicode_GET_LENGTH(item);
        item_maxchar = PyUnicode_MAX_CHAR_VALUE(item);
        maxchar = Py_MAX(maxchar, item_maxchar);
        if (i != 0) {
            add_sz += seplen;
        }

        sz += add_sz;

        last_obj = item;
    }

    res = PyUnicode_New(sz, maxchar);
    /* Catenate everything. */
```
First, the size of each item in the sequence being joined is assigned to add_sz, and after the first item the size of the separator is added too. All of these are added to sz, and then an empty unicode is created using maxchar (the maximum number of bytes) and sz. 

```c
if (use_memcpy) {
        for (i = 0; i < seqlen; ++i) {
            Py_ssize_t itemlen;
            item = items[i];

            /* Copy item, and maybe the separator. */
            if (i && seplen != 0) {
                memcpy(res_data,
                          sep_data,
                          kind * seplen);
                res_data += kind * seplen;
            }

            itemlen = PyUnicode_GET_LENGTH(item);
            if (itemlen != 0) {
                memcpy(res_data,
                          PyUnicode_DATA(item),
                          kind * itemlen);
                res_data += kind * itemlen;
            }
        }
        assert(res_data == PyUnicode_1BYTE_DATA(res)
                           + kind * PyUnicode_GET_LENGTH(res));
    }
    else {
        for (i = 0, res_offset = 0; i < seqlen; ++i) {
            Py_ssize_t itemlen;
            item = items[i];

            /* Copy item, and maybe the separator. */
            if (i && seplen != 0) {
                _PyUnicode_FastCopyCharacters(res, res_offset, sep, 0, seplen);
                res_offset += seplen;
            }

            itemlen = PyUnicode_GET_LENGTH(item);
            if (itemlen != 0) {
                _PyUnicode_FastCopyCharacters(res, res_offset, item, 0, itemlen);
                res_offset += itemlen;
            }
        }
        assert(res_offset == PyUnicode_GET_LENGTH(res));
    }


    return res;
```
If memcpy can be used, the separator is copied with memcpy, sep* kind (character size) bytes at a time, and then the item is copied with memcpy. If memcpy cannot be used, the internal copy function is used instead.

### Join vs operator

So which is faster, Join or the operator? Concatenation with the operator connects two strings, while concatenation with Join connects a sequence of strings. If we connect many strings with the operator, creating a new result string and copying into it is repeated as many times as there are strings in the sequence. With Join, on the other hand, the copy is done only once, for the total length of the sequence of strings. So we can say that the LowerBound of the operator is larger. 

## Search
Next, let us look at how to check whether a query is a substring of a string. In Python, we can check this with the str.find() method and the in operator.
### find
In Python, find calls any_find_slice -> ##_find_slice, in that order. If you follow this, you see calls to find_slice functions with the prefixes ucslib, asciilib, ucs2lib, and ucs4lib. But if you search for them on github, you cannot find them. The reason is as follows.
```c

#define STRINGLIB(F)             ucs1lib_##F

#define STRINGLIB(F)             ucs2lib_##F

#define STRINGLIB(F)             asciilib_##F

```  
The macro above means that STRINGLIB(F) uses ucslib, ucs2lib, and asciilib as prefixes. 
```c

Py_LOCAL_INLINE(Py_ssize_t)
STRINGLIB(find_slice)(const STRINGLIB_CHAR* str, Py_ssize_t str_len,
                     const STRINGLIB_CHAR* sub, Py_ssize_t sub_len,
                     Py_ssize_t start, Py_ssize_t end)
{
    return STRINGLIB(find)(str + start, end - start, sub, sub_len, start);
}
```
In fact, the function above is defined in Objects/stringlib/find.h. In other words, STRINGLIB(find_slice) can be seen as the same as asciilib_find_slice, ucs1lib_find_slice, and ucs2lib_find_slice. STRINGLIB(find_slice) is said to be implemented internally with Boyer-Moore.

### in operator 

```c
static PySequenceMethods unicode_as_sequence = {
    (lenfunc) unicode_length,       /* sq_length */
    PyUnicode_Concat,           /* sq_concat */
    (ssizeargfunc) unicode_repeat,  /* sq_repeat */
    (ssizeargfunc) unicode_getitem,     /* sq_item */
    0,                  /* sq_slice */
    0,                  /* sq_ass_item */
    0,                  /* sq_ass_slice */
    PyUnicode_Contains,         /* sq_contains */
};



```
```c


    switch (kind1) {
    case PyUnicode_1BYTE_KIND:
        result = ucs1lib_find(buf1, len1, buf2, len2, 0) != -1;
        break;
    case PyUnicode_2BYTE_KIND:
        result = ucs2lib_find(buf1, len1, buf2, len2, 0) != -1;
        break;
    case PyUnicode_4BYTE_KIND:
        result = ucs4lib_find(buf1, len1, buf2, len2, 0) != -1;
        break;
    default:
        Py_UNREACHABLE();
    }

```


The in operator internally calls PyUnicode_Contains. Like find, PyUnicode_Contains uses STRINGLIB(find). 

### in vs find

Both the in operator and find use STRINGLIB functions, so there does not seem to be much difference in performance. 


## String Transformation
### map
### list comprehension

## Split
In Python, a string can be split with re.split from the re library or with the built-in split. In general, the built-in split is faster than re.
## replacing
Here too there are two ways: re.sub from the re library, and the built-in method replace. Again, the built-in method str.replace() performs better. 
## prefix , suffix
To get a prefix or suffix in Python, you can use a built-in method or use slicing. 

### startswith,endswith


The built-in methods for getting a suffix or prefix in Python are startswith and endswith. startswith and endswith internally call the tailmatch function through a loop.

```c

if (PyUnicode_READ(kind_self, data_self, offset) ==
        PyUnicode_READ(kind_sub, data_sub, 0) &&
        PyUnicode_READ(kind_self, data_self, offset + end_sub) ==
        PyUnicode_READ(kind_sub, data_sub, end_sub)) {
        /* If both are of the same kind, memcmp is sufficient */
        if (kind_self == kind_sub) {
            return ! memcmp((char *)data_self +
                                (offset * PyUnicode_KIND(substring)),
                            data_sub,
                            PyUnicode_GET_LENGTH(substring) *
                                PyUnicode_KIND(substring));
        }
        /* otherwise we have to compare each character by first accessing it */
        else {
            /* We do not need to compare 0 and len(substring)-1 because
               the if statement above ensured already that they are equal
               when we end up here. */
            for (i = 1; i < end_sub; ++i) {
                if (PyUnicode_READ(kind_self, data_self, offset + i) !=
                    PyUnicode_READ(kind_sub, data_sub, i))
                    return 0;
            }
            return 1;
        }
    }

    return 0;
```
If the substring and the subject string have the same size, tailmatch compares them using memcmp; if not, it has to go through every case to compare them. For startswith and endswith, the string being compared and the substring have the same size, so only memcmp will be called.

### slicing  
```c
static PyMappingMethods unicode_as_mapping = {
    (lenfunc)unicode_length,        /* mp_length */
    (binaryfunc)unicode_subscript,  /* mp_subscript */
    (objobjargproc)0,           /* mp_ass_subscript */
};

```

For Python strings, the mapping subscript is defined as a function called unicode_subscript.
```c
        src_kind = PyUnicode_KIND(self);
        src_data = PyUnicode_DATA(self);
        if (!PyUnicode_IS_ASCII(self)) {
            kind_limit = kind_maxchar_limit(src_kind);
            max_char = 0;
            for (cur = start, i = 0; i < slicelength; cur += step, i++) {
                ch = PyUnicode_READ(src_kind, src_data, cur);
                if (ch > max_char) {
                    max_char = ch;
                    if (max_char >= kind_limit)
                        break;
                }
            }
        }
        else
            max_char = 127;
        result = PyUnicode_New(slicelength, max_char);
        if (result == NULL)
            return NULL;
        dest_kind = PyUnicode_KIND(result);
        dest_data = PyUnicode_DATA(result);

        for (cur = start, i = 0; i < slicelength; cur += step, i++) {
            Py_UCS4 ch = PyUnicode_READ(src_kind, src_data, cur);
            PyUnicode_WRITE(dest_kind, dest_data, i, ch);
        }
        assert(_PyUnicode_CheckConsistency(result, 1));
        return result;
```

Looking at the internal implementation of unicode_subscript, it creates a dest unicode as long as the slice and then writes the characters to dest one by one.  

### slicing vs startswith,endswith
Slicing compares only one substring, while startswith and endswith can take several substrings as a tuple argument and compare them. 


## reverse

There are two ways to reverse a string in Python: using slicing, or using reversed together with join. Both slicing and join set up a dest unicode and then copy the src data into it. But calling reversed adds that much overhead, so slicing will be faster.
