---
title: 'TCP/IP 5 Layer Model'
description: 'Networking Model'
---

One of the regular topics in IT job interviews is networking. Most of the time it ends with questions about each component, and it is rare to be asked how communication actually works. So it is hard to avoid studying mainly the regular questions when preparing for an interview. But I think you must know networking even if you are not a network engineer. Through networks many devices are connected, and we can live in a global age. Without a network, you have to do everything on a single computer. In other words, if you don't know networking, your growth stops at being a developer who only develops on a single computer. I think understanding networks is essential for moving on to a wider world and a higher level. I want to start by studying the 5 layers of TCP/IP. Today I will only write a brief overview of the 5 layers.

# TCP/IP


| # | Layer | Protocol | Protocol data unit | Addressing |
| --- | --- | --- | --- | --- |
| 5 | Application | HTTP, SMTP, etc. | Messages | n/a |
| 4 | Transport | TCP/UDP | Segment | Port numbers |
| 3 | Network | IP | Datagram | IP address |
| 2 | Data Link | Ethernet, Wi-Fi | Frames | MAC address |
| 1 | Physical | 10 Base T, 802.11 | Bits | n/a |


TCP/IP is a model made up of 5 layers. Let us start with the physical layer. 

## Physical Layer

These are the physical devices. Computers communicate through these physical devices. They include network cables, connectors and so on.

## DataLink Layer

It is also called the network interface layer or the network access layer. It defines how to interpret the signals received from the physical layer. One example is Ethernet. Its role is to deliver data to a node within the same network.

## Network Layer

The network layer is also called the internet layer. It lets different networks communicate through devices. Different networks are connected by what is known as a router. The most famous inter-network connected by routers is the Internet. The most widely used protocol is IP.

### Network Layer vs DataLink Layer

The data link layer makes it possible to exchange data between single nodes, and the network layer makes it possible to exchange data between collections of networks.

### Client, Server

![A web browser and an email program on one computer, each asking its own server and receiving its own answer](figure:network/one-node-many-apps "Several client programs run on a single node at the same time.")

Network software is divided into client and server software. An example of client software is email. But this is actually 2 programs (email, web browser) running at the same time on a PC (a single node running multiple applications). 

## Transport Layer

![The transport layer reads the destination port of each segment and hands it to the right server or client program](figure:network/transport-ports "The port number decides which client and which server get the data. The client port numbers are examples.")

It decides which client and which server will receive the data. The most widely used protocol is TCP (Transmission Control Protocol).

Another example is UDP. It is good to remember that UDP is an unreliable protocol and TCP is a reliable protocol.


## Application Layer 

The application layer is where the protocols we actually see most are. There are a great many protocols, and they differ from app to app. 


## Summary

![A message goes down five layers and gains headers, travels as bits, and loses the headers one by one on the other side](figure:network/layer-journey "The five layers, compared to delivering a package. Redrawn after Coursera.")

To summarize, an analogy may help: the physical layer is the truck that actually carries the data, then comes deciding where to go within an intersection, then the network layer deciding which route to take from origin to destination, the transport layer announces that the package has arrived, and the application layer is the contents actually inside it. 

To handle and solve networking issues, you need to understand that each protocol is used for a different purpose. 


## Reference

[The TCP/IP Five-Layer Network Model Coursera](https://www.coursera.org/learn/computer-networking/lecture/BTLgy/the-tcp-ip-five-layer-network-model)
