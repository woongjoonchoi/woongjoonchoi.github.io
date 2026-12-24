---
title: 'Synchronize, Asynchronize vs Non-blocking, Blocking: aren''t Synchronize and Blocking the same thing?'
description: 'I/O, CPU overlapping'
---

# Synchronize,Asynchronize,Non-blocking,Blocking??
Recently, while reading the docs of the deep learning framework pytorch, I came across the word blocking. I assumed the word had no special meaning, but while looking up related content on the forum, I saw that the great Patrick from NVIDIA had left a link for deeper understanding. It was an NVIDIA post in which blocking, non-blocking, synchronize and asynchronize were repeated dozens of times, and I could not understand the content at all. Searching for blocking and non-blocking, I learned that these concepts are about controlling how processes run. I also learned for the first time that synchronize, asynchronize and blocking, non-blocking are different concepts. As I read related posts, I realized that I did not understand synchronize and asynchronize in detail. As an engineer, I think this is something I must know, because control over execution is important in designing processes. 
## Sync vs Async

![Sequence diagrams: process A waits for process B in the synchronous case and keeps working in the asynchronous case](figure:async/sync-vs-async "The difference is whether process A waits.")  
The figure above shows Synchronous and Asynchronous. Looking at it, the difference is whether process A waits for process B's work. Let us define this in general terms. 
 1.  synchronization is the task of coordinating multiple of processes to join up or handshake at a certain point, in order to reach an agreement or commit to a certain sequence of action.
 2.  Asynchrony, in computer programming, refers to the occurrence of events independent of the main program flow and ways to deal with such events. 
   
Since Async has the letter a in front, you would expect Sync and Async to be opposite concepts. But the explanations do not seem to be opposites. The explanation I saw in the reference below was easy to understand, so I will write it down as it is.

1.  synchronization means that process A, which called process B, cares about and waits for the result of process B.
2.  asynchronization means that process A, which called process B, does not care about or wait for the result of process B and carries on with its own work. 

When the calling process A calls other processes at a certain point and makes the work follow a particular order, process A can be seen as caring about the results of the other processes.  
The main program, that is process A, and the way to deal with a particular event, that is process B, do not care about each other when process B occurs. This means the same as process A carrying on with its own work without caring about the result of process B. 
## Block vs Nonblock
blocking and non blocking are concepts used in I/O apis. Work such as reading or writing data is I/O work. 
1. Blocking : approach to I/O would be to start the access and then wait for it to complete.
2. Non-blocking : a form of input/output processing that permits other processing to continue before the I/O operation has finished. 

Compared with sync and async above, these explanations explicitly have opposite properties. With blocking, once called, control is not handed back to the calling process, while non-blocking hands control back to the calling process. This can be defined simply as follows. Once again, I borrowed the explanation from the blog in the references as is.

1. blocking : the called function does not hand control back to the calling function until its own work is finished.
2. non-blocking : the called function hands control back to the calling function right away, even though its own work is not finished. 

## Four patterns 


| | Blocking | Non-blocking |
| --- | --- | --- |
| **Synchronous** | Read/write | Read/write (O_NONBLOCK) |
| **Asynchronous** | I/O multiplexing (select/poll) | AIO |

  
This time, let us look at all 4 cases that combine sync, async with blocking, non blocking. The examples below are from IBM's blog. 
### Synchronous blocking I/O
![Sequence diagram: the application calls read() and stays blocked until the kernel has moved the data to user space](figure:async/blocking-read "Synchronous blocking I/O. The lengths of the bars are illustrative. Redrawn after [IBM](https://developer.ibm.com/articles/l-async/).")  
The user application makes a system call, and the system call blocks the application until the system call completes. 
It is said that this can be seen as efficient, because the application waits for the response of the system call without occupying the cpu.  
When the read system call is called, the system call blocks the application and the context switches to the kernel. 

### Synchronous non-blocking I/O
![Sequence diagram: read() returns EAGAIN twice and delivers the data on the third call](figure:async/nonblocking-read "Synchronous non-blocking I/O. The lengths of the bars are illustrative. Redrawn after [IBM](https://developer.ibm.com/articles/l-async/).")  
In this case the user application requests a system call, but read returns an error and the call is not carried out. In most cases the user application has to read the data before it can do its next task, so it makes a huge number of system calls until read is carried out.  
The time between the data becoming accessible in the kernel and the read called by the user returning again gets longer, so the latency of IO increases, and the overall throughput therefore decreases.  

### Asynchronous blocking I/O
![Sequence diagram: after EAGAIN the application is blocked in select() until the data is readable, then calls read() again](figure:async/select-read "Asynchronous blocking I/O. The lengths of the bars are illustrative. Redrawn after [IBM](https://developer.ibm.com/articles/l-async/).")  
In this case the user application requests a system call named select. select tells you whether a file descriptor is ready for writing or reading. It reports not just on a single file descriptor but on up to 1024 file descriptors. Here, the user application may go on to its next task. That is, it is asynchronous. However, since select blocks the user application, it ends up waiting.  
It is said that select is inefficient and is therefore not recommended for high-performance I/O. 

### Asynchronous non-blocking I/O (AIO)
![Sequence diagram: aio_read() returns at once, the application does other work while the device reads, then gets a signal or callback](figure:async/aio-read "Asynchronous non-blocking I/O (AIO). The lengths of the bars are illustrative. Redrawn after [IBM](https://developer.ibm.com/articles/l-async/).")  
The asynchronous non-blocking I/O model overlaps the work of the calling process with the I/O work. When the user application makes the system call aio_read, it immediately gets a return saying that the read succeeded. While the user application runs other processes, the I/O performs the read in the background at the same time.  When the response of the read arrives at the user application, a signal or callback occurs and the data is transferred from the kernel to the user application. 
Overlapping computation and I/O processing in a single process for several I/O requests makes the most of the difference between the processing speed of the process and that of I/O. While one or more slow I/O requests are being processed, the CPU can handle other work of the process, and when an I/O has been processed, the CPU acts on it while new I/O requests are carried out at the same time.  
## Conclusion 

I realized that when writing a Program in code, I had only been interested in whether it did what I wanted, and had not cared much about how efficiently the device uses the computer's resources. I took an Operating System class as an undergraduate, but I never thought much about how to actually apply it to my own Programs. I realized that, from now on at least, I should think about how to apply what I learned in Operating System to my Programs, and also study Operating System in more depth.

## References

https://musma.github.io/2019/04/17/blocking-and-synchronous.html

https://developer.ibm.com/articles/l-async/

https://en.wikipedia.org/wiki/Asynchronous_I/O

https://en.wikipedia.org/wiki/Asynchrony_(computer_programming)

https://en.wikipedia.org/wiki/Synchronization_(computer_science)
