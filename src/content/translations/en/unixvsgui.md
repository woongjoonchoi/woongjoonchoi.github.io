---
title: 'UNIX vs GUI'
description: 'UNIX'
---

I once wrote about why linux and shell commands are important in [Boostcamp - Final Project Retrospective (tistory.com)](https://woongjun-warehouse.tistory.com/98?category=912504). From now on, I will replace the term Linux/Shell commands with UNIX commands. I think that what stands in a kind of rivalry with UNIX commands is the GUI Interface. A Shell in which you give orders with UNIX commands is called a CLI (Command Line Interface). I have met a few developers who loathe GUIs and try to solve everything with the CLI alone. I don't think there is any need to go to the extreme of loathing the GUI and praising the CLI.

## UNIX commands vs GUI

After Microsoft released Windows, the GUI Interface became the standard, and we have lived with GUIs since we were young. _**We are so used to moving the mouse and clicking icons.**_ Today there is not only Windows but also Mac OS as a GUI. Linux supports a GUI as well. Because people are accustomed to GUIs, the UNIX command system feels uncomfortable to them.

As for the question of whether you really must learn UNIX, to give the answer first: _**there is nothing you cannot do just because you don't know UNIX commands**_. For example, not knowing cd does not mean you cannot move to another directory. _**Personally, I think that if you can do something with UNIX commands, you can also do it with a GUI.**_ So I think it doesn't matter if people in non-developer jobs don't know UNIX commands. But for developers, whether they can use UNIX commands, and whether they know how to use them in the right place at the right time, will make a huge difference.

## When are UNIX commands good?

When are UNIX commands good? You don't use them because they look cool, because they make you look like a hacker, or because they make you look smart. _**It is because they make automation possible.**_ The word automation mostly means that something does the work a person would do, but some unexpected things can also be called automation. For example, the prod method of python's math library returns the product of an iterable object made up of numeric type objects. The developer would have to write the multiplication code with a for loop, but python does it instead. When a person would look for documents containing a certain word by eye, python can do it conveniently with the in method. It does what a person would have to do, so it can be called automation. Seen in this broad sense, I think _**everything done with a computer is automation**_. Whether you automate or not, the amount of work is the same in the end (apart from a person typing the command to automate it). It is just that the computer's computation is so fast that it seems to be done in an instant.

We use the command cd because finding a directory and moving to it with a UNIX command is faster than a person clicking through folders with a mouse. If UNIX commands did not automate many steps, there would be no gain in speed, and I think there would be no reason to give up the familiar GUI and switch to the CLI. Some people say you have to use the CLI because you cannot install a GUI on a server computer, but I think this misses the point. Working in the CLI means giving orders to the shell with UNIX commands, so I think the focus should be on the UNIX commands.

_**If using a UNIX command is faster than the GUI, it is time to consider using the UNIX command.**_

## It takes practice, but it is worth the time.

Of course, you cannot use UNIX commands well from the start. At first, your work may be 2 times or several times slower. To practice, you have to think about whether the task you are doing can be automated and remember whether it is a command you had decided to use before, so it will be very tiring work. On top of that, it is really hard to change, in just a few days, habits formed over decades of living (if any reader happens to be under 10, please adjust this to your own age). It may take several months, but if you are going to be a developer all your life, I don't think it is a waste. (I don't think it will actually take months. I have been practicing for about 3 days, and I am using them quite well.) To take an extreme case, if you cut the amount of typing to 1/10 with UNIX, _**you become the 10X developer**_ you have only heard about. In the time left over you can study, go out and have fun, or spend time with your family; it is really great. Even if you assume that you cut your typing by only about 4%, _**you could save roughly 2 weeks a year**_. You get a vacation for free. Less work and more vacation, how great is that!!

## Posts to come

From now on, I plan to post articles that compare commands, focusing on which is faster for me personally compared with the GUI. I think that when you are aware of the differences, things stick in your head better.

Reference

[The Pragmatic Programmer - YES24](http://www.yes24.com/Product/Goods/255885)
