---
title: 'The Physical Layer'
description: 'TCP 5 layer model - physical'
---

In an earlier post I explained the TCP-IP Model. The TCP-IP Model consists of 5 layers, and today I will explain the lowest one, the Physical Layer Model. 

# Physical Layer?

![The letters B, I, T and S in four devices become eight bits each and travel to another network](figure:network/bits-to-network "Each letter is sent as the bits of its ASCII code.")

In the Physical Layer, various devices send information called bits to other networks. A bit is a representation of data that a computer can understand. It has a value of 0 or 1.   


Bits are created and sent over a copper network cable through a process called Modulation. Modulation means varying the voltage of the charge moving along the cable. 
![An encoder turns bits into a square wave of high and low voltage and a decoder turns it back into the same bits](figure:network/line-coding "Line coding: bits become a voltage and then bits again. Redrawn after Coursera.")


In Computer Networking, this kind of Modulation is called line coding. In modern networking you often come across the term 10 gigabit network, which means that 10 billion bits (0,1) are processed per second on each cable. 


# Twisted Pair Cabling

![image](https://user-images.githubusercontent.com/50165842/192906277-22635c2f-4c75-4f5f-9ba2-06b0fc052f38.png)

Twisted pair means that the copper wires are twisted. Since the cable is made of twisted pairs, it is called a twisted pair cable. Twisting the cable like this reduces electromagnetic interference, i.e. crosstalk.  
For example, a cat6 cable uses 8 wires, that is, 4 pairs. How many pairs are used is decided by the transmission technology.
# Duplexing

In modern networking, cables use duplex communication or simplex communication.    
![Packets move only from sender to receiver and the other direction is never used](figure:network/simplex "Simplex: one direction only. Redrawn after [Wikipedia](https://en.wikipedia.org/wiki/Simplex_communication).")  

Simplex means a way of communicating in which information is sent in only one direction. As in the figure, you can see that the device on one side only receives or only sends. Typical examples are radio and TV. The broadcasting station transmits radio waves, and the listener only receives them.  
![Client and server send packets in both directions at the same time over two separate pairs](figure:network/full-duplex "Full duplex: both directions at the same time. Redrawn after [Wikipedia](https://en.wikipedia.org/wiki/Duplex_%28telecommunications%29).")  

Duplex is a way in which the Client and the Server can communicate in both directions. How is this possible?  
A cable consists of several pairs, and each pair is reserved in advance for one direction only. If communication in both directions is possible at exactly the same time, it is called full duplex.

![Client and server take turns on one line, and one side waits while the other sends](figure:network/half-duplex "Half-duplex: both directions, but one at a time. Redrawn after [Wikipedia](https://en.wikipedia.org/wiki/Duplex_%28telecommunications%29).")

If there is a problem in the network, the network reports that the link is degraded and that it is doing half-duplex communication.  
In this case the network can communicate in both directions, but only in one direction at a time. 

# Network Ports and panel

A Twisted Pair network cable has a Plug at its end. 

![image](https://user-images.githubusercontent.com/50165842/193705135-31a0b36a-c130-4664-861c-a2d8071ecb6e.png)  

The most common plug is the RJ45 plug (Registered Jack 45).  
![image](https://user-images.githubusercontent.com/50165842/193705565-1e8ffa88-ec48-40a4-9dbb-c64140880ae7.png)  
![image](https://user-images.githubusercontent.com/50165842/193705655-9bafd997-c574-4eb7-ba11-c963cbcda4dc.png)  
The Switch I explained last time has many ports, whereas a Server or a Desktop has 1 or 2 ports.  
![image](https://user-images.githubusercontent.com/50165842/193705381-c4cb44c5-1763-43dd-80cb-555e3f94757c.png)  


Every network port has two ports, called the link led and the activity led. The Link Led turns on when the two devices are properly connected. The Activity Led blinks when data is actively being transmitted.   
These days computer networks are so fast that the Activity Led means nothing more than whether there is actually traffic or not.  

![Cables run from desks through ports in the wall and a patch panel to a switch, which sends data on to another desk](figure:network/patch-panel "A patch panel only holds ports. The switch decides where data goes.")
Sometimes there is a network port attached under a desk. These ports run through the network cable, across the wall, and reach a patch-panel. A patch-panel has many ports, but it is just a container for ports. The cables that come out of this patch panel go to a switch, a router or a computer.

# References

[Google-IT-support][Google-It-support]

[Google-It-support]: https://www.coursera.org/learn/computer-networking/lecture/Nihjd/moving-bits-across-the-wire
[Twisted-pairwiki][Twisted-pairwiki]

[Twisted-pairwiki]: https://en.wikipedia.org/wiki/Twisted_pair
[Simplex][Simplex]

[Simplex]: https://en.wikipedia.org/wiki/Simplex_communication
[Duplex][Duplex]

[Duplex]: https://en.wikipedia.org/wiki/Duplex_(telecommunications)
