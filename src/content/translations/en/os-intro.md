---
title: 'Operating System Intro'
description: 'Operating system'
---

The OS is known as the most complex system in computer science. A modern general-purpose OS is said to have about 50 million lines of code. An OS like this manages devices not only on ordinary PCs but also on various machines such as e-book readers, smartphones and tablets. It is also installed in various devices such as refrigerators and vacuum cleaners, which are then called "smart ~~".

Personally, I think you don't need to know how to design an Operating System. But I think that knowing how an Operating System works is essential for becoming a better computer scientist or developer. Many of the technologies and design patterns used in modern complex software are also used in the OS. On top of that, if you want to build an OS that suits ever-evolving hardware, you naturally have to understand it. Understanding the inner workings of an Operating System will help a lot, both for understanding the OSes that run on this evolving hardware and for understanding other software systems. 

#  What is OS?

![Users, applications, operating system and hardware as layers, with requests of the applications passing through the OS to the hardware](figure:system/os-layers "The operating system sits between the applications and the hardware. Redrawn after [Operating Systems: Principles and Practice](https://www.amazon.com/Operating-Systems-Principles-Thomas-Anderson/dp/0985673524).")

What is the definition of an OS? 

> An OS is the layer of software that manages resources for users and applications.  

The OS is basically invisible to the user. 


![A file read and a network request pass from the system library into kernel mode, down to the hardware and back](figure:system/os-modes "User mode and kernel mode. Redrawn after [Operating Systems: Principles and Practice](https://www.amazon.com/Operating-Systems-Principles-Thomas-Anderson/dp/0985673524).")

Let us look at the picture above in a bit more detail. At the lowest layer is the hardware. The OS is software that runs on top of the hardware. For the various devices, the OS contains a layer specialized for each device, and the services specific to each device that are provided to applications. 

In the picture above, you can see that the OS runs in an environment isolated from applications. You can also see that part of the OS runs linked into the APP as a system library.

##  Referee

The OS manages resources for the applications running on the same physical machine, and keeps the applications isolated from each other. Because of this, applications do not affect each other even if one of them has a bug. Nor can malicious software affect the OS. This is why the OS is said to play the role of a Referee.

### Resource sharing

The Operating System should push machine usage as high as possible by letting other applications run when one application is not running. So the operating system lets several applications run at once. 

An individual application can also handle multiple tasks at once. For example:

1.  A web server performs multiple tasks concurrently, without waiting for each task to finish. 
2.  A web browser can also show better responsiveness if it can render multiple pages while switching to another page. 
3. On a multiprocessor, the computation of an application that runs in parallel is split across the core units and carried out. So it can run faster.

However, this brings several challenges that have to be solved.

### Resource allocation

The Operating System must separate the applications running at the same time and allocate resources appropriately, because memory is finite. The performance the user sees can differ depending on how the OS allocates resources. 

When allocating resources, they are not allocated directly on the hardware but on something called abstracted memory. What would happen if they were allocated directly? 

```
while True :
	1
```

If hardware were allocated directly for a program like this, the program would lock the computer's resources forever. 

For other programs to be allocated resources smoothly, even if some application is locking a resource, the other applications must be able to get resources without being hindered by it. 

### Isolation

An error that occurs in one application must not affect other applications, nor the OS itself. This is called `fault isolation`. Without fault isolation, an error would affect the data structures and other resources that an application holds, and debugging would become hard. An application can also be limited so that it does not use all the power of the hardware it runs on. And malicious software can be prevented from affecting the OS. 

### Communication

There can be situations where applications, as well as different users, need to communicate with each other. But the fault isolation mentioned above prevents a bug in one application from affecting other applications, and prevents malicious software from affecting the OS or other applications. So what should be done when applications want to communicate with each other? When boundaries between applications are set up like this and communication becomes necessary, the boundaries need to be crossed carefully.


Balancing the challenges mentioned above is the role of the operating system.

## Illusionist

For the OS, physical hardware is limited and finite. The OS has to decide how to divide and allocate these hardware resources. The Operating System provides an abstraction of the hardware, which makes designing applications simple. 

Through something called virtualization, the OS gives applications not the actual hardware but an illusion of the hardware. Given suitable hardware and a suitable OS, most resources can be virtualized. The OS gives users and applications the illusion that there is infinite virtual memory. Here are some examples.

1. Even if a wireless network corrupts or drops packets, the OS hides these failures and gives the illusion of a reliable system.
2. Most programmers work with byte-addressed files that have names inside hierarchical directories.
3. The type of processor is also virtualized, so that an application can run on a different smartphone.

![A guest OS runs on a host OS, and requests of its applications pass through the guest OS and then the host OS](figure:system/virtual-machine "A guest operating system in a virtual machine. Redrawn after [Operating Systems: Principles and Practice](https://www.amazon.com/Operating-Systems-Principles-Thomas-Anderson/dp/0985673524).")

An entire computer can also be virtualized, with an OS run on top of it, just like an application that runs on the OS. This is called a virtual machine. The OS that runs in a virtual machine is called the Guest Operating System. One of the advantages of a virtual machine is portability. When there is an application that runs only on an old version of an OS, you can create a virtual machine on the new version of the OS and run the application using a guest operating system. It also helps with debugging. An OS is hard to debug, but since a virtual machine runs like an application, you can set breakpoints, stop the kernel and execute a single line of code. 

## Common Service 

The 3rd key role of the OS is to provide applications with standardized, common services. Using these services makes it possible to design applications even more simply. The OS hides from users and applications how network devices and disk devices work.

One of the important reasons for providing shared, common services like this is to make it easy to share data between applications. To share data, the data must be stored in a standardized format, and file directories must be managed by a standardized system. 

Examples of the standardized services the OS provides are as follows.

- a general interface for different graphics coprocessors, pixel formats, network devices, etc.
- graphical user interface library
  - pull down menu
  - cut and paste


# Reference

[Operating Systems: Principles and Practice: Anderson, Thomas, Dahlin, Michael: 9780985673529: Amazon.com: Books](https://www.amazon.com/Operating-Systems-Principles-Thomas-Anderson/dp/0985673524)

[CS 162 — Spring 2021 (berkeley.edu)](https://inst.eecs.berkeley.edu/~cs162/sp21/)
