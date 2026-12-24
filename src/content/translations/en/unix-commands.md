---
title: 'UNIX Command'
---

As I announced in the last post, I will compare Unix Commands with the GUI by looking at what you have to do to get the same thing done in each.

## Creating a folder (directory)

|           | UNIX                  | GUI                           |
| --------- | --------------------- | ----------------------------- |
| Input     | mkdir -p ab/cd/ef ..  | (move mouse -> create folder) |
| Actual actions | mkd tab -p ab/cd/ef . | (move mouse -> create folder)  * N |

mkdir is faster.

## Copying and pasting a folder or file

|           | UNIX                         | GUI                                                          |
| --------- | ---------------------------- | ------------------------------------------------------------ |
| Input     | cp  ab/cd/ef  /ab/cd/ef/dfd  | move mouse -> find folder -> copy folder -> click folder and move -> paste |
| Actual actions | cp ab/tab tab ab/tab tab tab | move mouse -> find folder -> copy folder -> (click folder and move) * N -> paste |

cp is faster.



## Moving files and folders

|           | UNIX                         | GUI                                                          |
| --------- | ---------------------------- | ------------------------------------------------------------ |
| Input     | mv  ab/cd/ef  /ab/cd/ef/dfd  | move mouse -> find folder -> click folder -> click folder and move (while dragging) -> release click |
| Actual actions | mv ab/tab tab ab/tab tab tab | move mouse -> find folder -> click folder -> (click folder and move) (while dragging) * N -> release click |

mv is faster.



## Renaming a file

|           | UNIX                         | GUI                                                 |
| --------- | ---------------------------- | --------------------------------------------------- |
| Input     | mv  ab/cd/ef  /ab/cd/ef/dfd  | move mouse -> find folder -> click folder -> rename folder |
| Actual actions | mv ab/tab tab ab/tab tab tab | move mouse -> find folder -> click folder -> rename folder |

They are probably about the same.



## Printing a file

| cat         | time | python                                      |
| ----------- | ---- | ------------------------------------------- |
| cat  as.txt | <    | with open () as  f:  a =f.read() , print(a) |

cat is faster.



## Printing several files together

| cat               | time | python                                                       |
| ----------------- | ---- | ------------------------------------------------------------ |
| cat as.txt dd.txt | <    | with open () as  f:  a =f.read() , print(a)  , with open () as  f:  a =f.read() , print(a) |

cat is faster.



## Combining files and saving

| cat                          | time | GUI                                                          |
| ---------------------------- | ---- | ------------------------------------------------------------ |
| cat  as.txt dd.txt > new.txt | <    | drag mouse -> (create new file -> drag mouse -> open file -> copy -> drag mouse -> open new file -> paste) * 2 |

cat is faster.



## Checking which files exist

| tab              | time | GUI                                                          |
| ---------------- | ---- | ------------------------------------------------------------ |
| cli -> hit tab repeatedly | <    | move mouse -> check folder (directory) -> see by eye which files there are |

Checking with tab is faster.
