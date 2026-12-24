---
title: 'What is a vector, and operating on vectors: a Computer Science perspective'
description: 'What does it mean to operate on vectors?'
---

A Vector is commonly known as something that has a direction. When physics describes the velocity of a car as a vector, it is easy to accept, because there really are forward, upward and sideways directions. In Machine Learning the Input is also called a Vector, and from this point it tends to feel as if it conflicts with the concept you already know. For example, when the average of some group is included in the input, it is hard to get a feel for what direction an average has. I want to briefly organize what a vector means in Machine Learning, and what you need to know about these vectors.


# What is vector?

What is a vector? From the perspective of physics or engineering, a vector is an object that moves in space. Space here means physical space. For example, when a car moves in space, this can be seen as a vector.

In Computer Science, the meaning of a vector changes slightly.  In computer science, a vector is a 1 dimensional array data structure. If a vector in physics or engineering was an object moving in physical space, from the Computer Science perspective it is an object moving in data space. So a vector is also called a list of attributes. For example, a household can be expressed as a list of attributes such as income, assets and number of members, that is, as a vector.

We want to apply the theory of vectors used in physics and engineering to a list of attributes.

# Vector Operation

Vectors can be computed based on two rules: addition and multiply by scalar.

## addition

![An arrow from the origin whose tip moves around and stops at one place, which is called r](figure:vector/vector-r "A vector r that starts at the origin")

1. Think of a Vector as a geometric object starting from the origin, and create an arbitrary vector r.

![Two vectors r and s that start at the same origin, each with its length and direction](figure:vector/vector-s "r and s start at the same origin")

2. Bring in another vector s.

![The vector s is moved to the tip of r without changing its length or direction](figure:vector/move-tail-to-tip "Moving s to the tip of r")

3. Move s to the end of r.

![Following r and then s, with the arrow r + s from the origin to the end point](figure:vector/vector-sum "Following r and then s gives r + s")

4.  We get the sum that follows r and then s. This is called r + s.


![The routes r then s and s then r form a parallelogram and end at the same point](figure:vector/sum-order "The order does not matter: r + s = s + r")

5. Repeat steps 1~4 in the other order to make a vector that follows s and then r. This is called s +r.
6. Here we can see that r+ s and s+r give the same result. So r+s = s+r.

What we learn here is that we get the same result no matter which order we add in.

In vector addition, the left operand is the reference and the right operand is moved; this is how we demonstrated the property.


## Multiply  by scalar

![Three copies of r laid end to end form 3r, three times as long and in the same direction](figure:vector/scalar-three "Three copies of r make 3r")


There is an arbitrary vector r. Let us attach 2 more of them to it. Then we get a vector called 3r. 

![While the scalar c falls from 3 to −1, the arrow c · r shrinks and then points the other way](figure:vector/scalar-negative "At c = −1 the arrow is −r")


If we make this vector face the opposite direction so that they form a straight line, this vector is called -r. 

# Define Coordinate System

## coordinate

Once the two operations above are defined, we can define a coordinate system with two vectors.

![Two vectors i and j of length 1, laid end to end to mark the two axes](figure:vector/basis-vectors "Two vectors of length 1, i and j, define the coordinate system")

1. Define 2 vectors i and j that have unit length.

   

![Three steps of i and two steps of j lead to the vector with components 3 and 2](figure:vector/components "r = 3i + 2j")


2. 3 becomes 3i, and 2 becomes 2j.
3. 3i is i multiplied by the scalar 3, and 2j is j multiplied by the scalar 2. 
4. Using the vector sum, it is expressed as r = 3i + 2j.

## sum in coordinate system

![In the coordinate system s moves to the tip of r, and the components are added in a table](figure:vector/add-components "Adding the components adds the vectors")

 Let us define another vector s = -1 * i + 2 * j, and then define r+s.

1. First, move the vector s to the end of r.
2. The vector r+s can be found with the rule of vector sum.
3. r+s = (-1+3) *i + (2+2) j.
4. r +s = 2*i + 4 * j = [2,4].

What we learn here is that when doing vector addition in a coordinate system, you just add the components.

Adding components is just ordinary addition, so its associative property is already proven. Therefore the vector sum is associative.

(r+s) +t = r + (s+t)

## multiply by scalar in coordinate system

![While r is multiplied by 2 and then by −1, both components change by the same factor](figure:vector/scale-components "A scalar multiplies every component")

1. We want to multiply the vector r by the scalar 2.
2. 2 * r is 2x3i , 2 x 2j.
3. That is, each component is doubled, so 2r = [2x3,2x2] = [6,4]. 


1. Conversely, if we multiply the vector r by the scalar -1, -1 * r is =[-3,-2]. 


## subtraction in coordinate system

1. r+ (-r) = [3-3,2-2] =[0,0].

This is called vector subtraction.  Vector subtraction is adding what was multiplied by the scalar -1.

![The reversed vector −s is moved to the tip of r to give r − s](figure:vector/subtract-components "r − s is r + (−s)")

The vector r-s is a vector sum, so we just add the components.

The result is 3i+i = 4 , 2j -2j =0. 


# Application in Computer Science vector

For example, suppose there is a vector called house. This vector is a list made up of the attributes area, number of beds, number of bathrooms and price.

If one house is [120,2,1,150], two identical houses are this vector added to itself, or multiplied by the scalar 2.

The 2 houses have the attributes 240 square meters, 4 bedrooms, 2 bathrooms and a price of 300.

This can also be applied when finding 3 or 4 houses, and when adding houses of different shapes. 

That is, we apply the operations defined on vectors to the house object. 


#  Reference

[Mathematics for Machine Learning: Linear Algebra - Home Coursera](https://www.coursera.org/learn/linear-algebra-machine-learning/home/week/1)
