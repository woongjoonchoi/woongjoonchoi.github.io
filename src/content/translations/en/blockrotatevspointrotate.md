---
title: 'Rotating Around the Block Center vs Rotating Around a Point'
description: 'Something I learned from week 3 of the Programmers weekly challenge'
---

## Rotating the block itself vs rotating around a point or the block center

I did not know of a proper way to express this, so I did my best to put it in my own words.

### Rotation around a point

![Every point of a block turns clockwise around the origin in quarter turns, and the coordinates of the point (4, 1) change](figure:vector/point-rotation "Rotation around the origin. The marked point starts at (4, 1)")

By rotation around a point, I mean rotation around the ***<u>origin</u>***. When you rotate around the origin, it rotates as in the figure above.

In this case you can apply the rotation transformation formula.

```python
def rotate(x,y,i):
    if i==0 :
        return [-x,-y]
    elif i==1:
        return [y,-x]
    elif i==2 :
        return [-y,x]
```

Since 90 degrees comes up often in coding tests, I applied the rotation transformation formulas for 90, 180 and 270 degrees.

### Rotation around the block center


![A block turning by quarter turns around the centre of its own square, with the four states of all seven tetrominoes](figure:vector/block-rotation "Rotation around the centre of the block: the four states of the seven blocks")

Rotating around the center of the block, as above, also seems to come up often. In this case, when each cell of the block means an index in an array, there is a way to compute it in one go.

```python
def rotate_b(x,y,n) :
    return [y,n-1-x]
```

For example, 

|       |      | (0,2) |      |
| ----- | ---- | ----- | ---- |
|       |      |       |      |
| (2,0) |      |       |      |
|       |      |       |      |

When (2,0) is rotated by 90 degrees, it goes to (0,2). 
Generally speaking, this is because the left-right distance in a row has to be kept in the column after the rotation.
