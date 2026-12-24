---
title: 'Integer Internal Implementation after 3.12'
description: 'Python Integer Internals'
---

24-03-29 Added that carry and f are 64bit and that pb and z are 32bit

# Integer Internal after Python 3.12

When we use Python, we use numeric objects such as integers. While using integers I found it surprising that they support arbitrary precision, but I just accepted it and moved on. It is abstracted well enough that you can be fine without caring about it. But I think that to become a better engineer, you need to be able to see how things work at the low level, not only at the high level. Breaking down behavior that has been abstracted at a high level is the same as breaking down a problem, so I think it helps with problem-solving skills. Also, if you understand the low-level implementation, you are more likely to be able to apply its ideas in other areas.

## Internal Representation
### Definition
```c
#define PyObject_HEAD                   PyObject ob_base;

typedef uint32_t digit;

typedef struct _PyLongValue {
    uintptr_t lv_tag; /* Number of digits, sign and flags */
    digit ob_digit[1];
} _PyLongValue;

struct _longobject {
    PyObject_HEAD
    _PyLongValue long_value;
};
```

Python's int class is implemented using a struct called _longobject. PyObject_HEAD means that it defines the initial segment of a PyObject. PyObject is the base type of all Python objects. PyObject seems to use the idea of layering from a compiler's parser tree. In a compiler's parser tree, tokens are layered so that a program is structured from the top-level token down to lower-level tokens. PyObject looks like the top-level token. PyObject_HEAD holds information such as the object's reference type and size. PyObject_HEAD is a macro needed to create or manipulate objects in the Python C API. A macro is a rule or pattern for how a particular input sequence (string) maps to another sequence. Here, #define is the macro.

lv_tag stores how many digits there are, what the sign is, and other flags needed for operations.
ob_digit is an array of 32bit ints, that is, a pointer. Here, however, you can see that ob_digit is an array of size 1. ob_digit is the array where the value is stored, and if its size is set to 1, using more than that causes a Segmentation Fault. Yet Python is known to support arbitrary precision.
This is done with the flexible array member of c structs. A flexible array member is a concept that lets you place a variable-length array as the last member of a struct.  
```c
result = PyObject_Malloc(offsetof(PyLongObject, long_value.ob_digit) +
                             ndigits*sizeof(digit));
```
At the time of the actual allocation, as much memory as the required number of digits is allocated, which makes it possible to support arbitrary precision.
### ob_digit

Now let us look at ob_digit. ob_digit stores values of type digit. digit is a macro that expands to uint32_t. From here on, I will treat digit as a 32bit integer and use only the term digit.

ob_digit represents the integer value, and each element of the array is a digit. Index 0 is treated as the ones digit, and the digit position goes up as the index goes up. If we represented integers in base 10, we would need a great many digits. The array is defined so that each element can store 32 bits of data, so storing only numbers up to 10 would waste storage space. Therefore Python uses not base 10 but base $$2^{30}$$, that is, a number system whose base is $$2^{30}$$. It is $$2^{30}$$ because the maximum base that prevents overflow and underflow is $$2^{30}$$.

### Differences from versions before 3.12
Every post that covers the internals of Integer explains it based on the following struct.  
```c
struct _longobject {
    PyObject_VAR_HEAD
    digit ob_digit[1];
};

typedef struct {
    PyObject ob_base;
    Py_ssize_t ob_size; /* Number of items in variable part */
} PyVarObject;
```
You can see that the definition differs from the struct I described above. While searching hard for an explanation, I found this in a cpython issue.

```
I think in the What's New in 3.12 we should at least mention the change in the struct (calling out that using ob_size and ob_digits is no longer supported) and the new unstable public APIs (and what they're for).

```
https://github.com/python/cpython/issues/101291#issuecomment-1646132302  

This is a comment by gvanrossum, the creator of Python. It says that ob_size is no longer used and has been replaced by a new representation called lv_tag. In practice there is no functional difference from before, so it is enough to keep it in mind if you look through the cpython source code.  

## Add
```c
/* Add the absolute values of two integers. */

static PyLongObject *
x_add(PyLongObject *a, PyLongObject *b)
{
    Py_ssize_t size_a = _PyLong_DigitCount(a), size_b = _PyLong_DigitCount(b);
    PyLongObject *z;
    Py_ssize_t i;
    digit carry = 0;

    /* Ensure a is the larger of the two: */
    if (size_a < size_b) {
        { PyLongObject *temp = a; a = b; b = temp; }
        { Py_ssize_t size_temp = size_a;
            size_a = size_b;
            size_b = size_temp; }
    }
    z = _PyLong_New(size_a+1);
    if (z == NULL)
        return NULL;
    for (i = 0; i < size_b; ++i) {
        carry += a->long_value.ob_digit[i] + b->long_value.ob_digit[i];
        z->long_value.ob_digit[i] = carry & PyLong_MASK;
        carry >>= PyLong_SHIFT;
    }
    for (; i < size_a; ++i) {
        carry += a->long_value.ob_digit[i];
        z->long_value.ob_digit[i] = carry & PyLong_MASK;
        carry >>= PyLong_SHIFT;
    }
    z->long_value.ob_digit[i] = carry;
    return long_normalize(z);
}

```

This is Python's implementation of adding integers a and b with an arbitrary number of digits. It takes the two integers a and b as parameters and arranges them so that a always has more digits than b.
Then it creates a number z that has one more digit than a.
It starts adding from the ones digit, and assigns to that digit the result of an and operation between carry and something called PyLong_MASK.
PyLong_MASK is an integer in which 30 bits are masked with 1. Its 32 bits look like 001111…. 111. Since a Python integer is a number whose base is $$2^{30}$$, only 30 bits of the value must be assigned to the i-th digit of z. It also explicitly serves to prevent overflow and underflow.
Shifting carry by 30 bits lets the addition continue for the next digit. After the digits of the integer with fewer digits have been added, the addition goes on for the remaining digits.

Once x_add, the basic addition, is defined, the various kinds of addition call x_add. It seems that addition was implemented by borrowing the structure in which the higher-level tokens of a parser tree are layered down to basic tokens.
## Sub
```c
/* Subtract the absolute values of two integers. */

static PyLongObject *
x_sub(PyLongObject *a, PyLongObject *b)
{
    Py_ssize_t size_a = _PyLong_DigitCount(a), size_b = _PyLong_DigitCount(b);
    PyLongObject *z;
    Py_ssize_t i;
    int sign = 1;
    digit borrow = 0;

    /* Ensure a is the larger of the two: */
    if (size_a < size_b) {
        sign = -1;
        { PyLongObject *temp = a; a = b; b = temp; }
        { Py_ssize_t size_temp = size_a;
            size_a = size_b;
            size_b = size_temp; }
    }
    else if (size_a == size_b) {
        /* Find highest digit where a and b differ: */
        i = size_a;
        while (--i >= 0 && a->long_value.ob_digit[i] == b->long_value.ob_digit[i])
            ;
        if (i < 0)
            return (PyLongObject *)PyLong_FromLong(0);
        if (a->long_value.ob_digit[i] < b->long_value.ob_digit[i]) {
            sign = -1;
            { PyLongObject *temp = a; a = b; b = temp; }
        }
        size_a = size_b = i+1;
    }
    z = _PyLong_New(size_a);
    if (z == NULL)
        return NULL;
    for (i = 0; i < size_b; ++i) {
        /* The following assumes unsigned arithmetic
           works module 2**N for some N>PyLong_SHIFT. */
        borrow = a->long_value.ob_digit[i] - b->long_value.ob_digit[i] - borrow;
        z->long_value.ob_digit[i] = borrow & PyLong_MASK;
        borrow >>= PyLong_SHIFT;
        borrow &= 1; /* Keep only one sign bit */
    }
    for (; i < size_a; ++i) {
        borrow = a->long_value.ob_digit[i] - borrow;
        z->long_value.ob_digit[i] = borrow & PyLong_MASK;
        borrow >>= PyLong_SHIFT;
        borrow &= 1; /* Keep only one sign bit */
    }
    assert(borrow == 0);
    if (sign < 0) {
        _PyLong_FlipSign(z);
    }
    return maybe_small_long(long_normalize(z));
}
```
For subtraction, a basic subtraction called x_sub is defined. In the loop, after subtracting, the i-th digit is assigned the and of the mask and the result of the subtraction.
This part confused me at first. It took me some time to understand why it is assigned that way. The most significant bit of an integer type in c is the sign bit. I vaguely knew it as the sign bit, but it plays a very important role in bit operations: when the most significant bit becomes 1, it means $$-2^{31}$$. I had thought that a most significant bit of 1 in two's complement or one's complement was only symbolic, but in the internal operation it really does mean a negative number.
If the computed value of a digit is negative, the two most significant bits will be set to 1. Doing an and operation with PyLong_MASK then results in adding $$ 2^{30}$$. In other words, it has the same effect as borrowing 1 from the digit above.
Then the result is shifted right by 30 bits, and the sign bit is checked to see whether it is 1. If it is 1, borrow is set to 1, and the computation of the next digit starts by subtracting 1.
You can see that this implements the subtraction we know.  

## Mul
Multiplication is implemented with the karatsuba algorithm. The Karatsuba algorithm is effective for multiplying numbers with many digits. It has an upper bound of $$O(n^{\log_{2}{3}})$$ for multiplying two n-digit numbers. It performs better than the classical $$ O(n^{2})$$ algorithm. For example, when n=1024 the existing algorithm needs 1,048,576 single-digit multiplications, while karatsuba needs 59,049.  
When the number of digits is small, the existing multiplication algorithm is performed. In that case, if the two numbers have the same number of digits, it performs the multiplication algorithm in this [reference](https://cacr.uwaterloo.ca/hac/about/chap14.pdf) from the University of Waterloo. If the numbers of digits differ, it performs the multiplication algorithm we learn at school.
```python
for (i = 0; i < size_a; ++i) {
            twodigits carry = 0;
            twodigits f = a->long_value.ob_digit[i];
            digit *pz = z->long_value.ob_digit + i;
            digit *pb = b->long_value.ob_digit;
            digit *pbend = b->long_value.ob_digit + size_b;

            SIGCHECK({
                    Py_DECREF(z);
                    return NULL;
                });

            while (pb < pbend) {
                carry += *pz + *pb++ * f;
                *pz++ = (digit)(carry & PyLong_MASK);
                carry >>= PyLong_SHIFT;
                assert(carry <= PyLong_MASK);
            }
            if (carry)
                *pz += (digit)(carry & PyLong_MASK);
            assert((carry >> PyLong_SHIFT) == 0);
        }

``` 

Here, f is the value of the i-th digit of a, pz is a pointer to the digits of the multiplication result, pb is a pointer to the digits of b, and pbend is a pointer to the leading digit of b. carry and f are 64bit u_int, and pz and pb are pointers to 32bit ints. The code simply performs a c multiplication, then prevents overflow and underflow and shifts the carry. `carry += *pz + *pb++ * f;` adds the i-th digit of a * the i-th digit of b to the i-th digit of z. The inplace operator increments the value of pb, that is, the digit position. In `*pz++ = (digit)(carry & PyLong_MASK);`, PyLong_MASK is used to assign a value smaller than the base to the i-th digit of pz. At the same time, the value of pz, that is, the digit position of z, is incremented. I explained this separately because the part where pointer arithmetic and inplace operations are combined as an optimization can be confusing.

## Divide
If you look inside Python's division, division by a single digit is simply done with the c division operation. When the number of digits gets large, however, it is optimized with Algorithm D, proposed by Professor Donald Knuth. It appears in chapter 4.3.1 of The Art of Computer Programming, Vol.2. I will not introduce it separately here. Several division tokens use a basic operation called x_divrem, and it is good to know that x_divrem is built on Algorithm D internally.
In addition, the modular operator, the floor operation, and an operation that returns both the quotient and the remainder are also implemented. For a single bit they are implemented with the basic operations of c, and for many digits they are implemented with x_divrem.

## Integers up to 256

It is a simple point, but integers up to 256 are cached in memory in advance. An object is created every time an operation is performed, but integers up to 256 reference the value in memory, so no new object is created.
## Conclusion
Until now I had used operators such as +,-,*,/,%,// without being interested in how the actual operations are implemented. Looking at the internal implementation gave me a deep understanding of why two's complement representation is effective. Integers support arbitrary precision with 32bit ints, but float uses the c double type as it is, so its operations were relatively simple. The basic operations other than divide and mul work in a simple way that carries over digits, but I learned how the various ideas used in the process are implemented at the low level. It made me feel that I should study Computer Architecture in depth again.
## References

https://www.codementor.io/@arpitbhayani/how-python-implements-super-long-integers-12icwon5vk  


https://rushter.com/blog/python-integer-implementation/  


https://github.com/python/cpython/pull/102464  


https://github.com/python/cpython/blob/main/Include/cpython/longintrepr.h#L89  


https://github.com/python/cpython/issues/101291  


https://github.com/python/cpython/blob/main/Include/cpython/longintrepr.h#L47C1-L55C27


https://ko.wikipedia.org/wiki/%EC%B9%B4%EB%9D%BC%EC%B6%94%EB%B0%94_%EC%95%8C%EA%B3%A0%EB%A6%AC%EC%A6%98
