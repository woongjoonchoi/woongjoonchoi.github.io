---
title: 'Hub and Switch'
description: 'Network System device'
---

![Two devices joined by one cable, then up to six devices joined pairwise, which needs 1, 3, 6, 10 and 15 cables](figure:network/point-to-point "Joining every pair of devices point to point quickly needs many cables.")

With a cable, a point-to-point connection is possible. But Point-to-Point alone has its limits when connecting more users. Hubs and Switches are what make this possible.


# Hub

![A hub repeats the frame of workstation 1 to all other workstations, and those it is not meant for drop it](figure:network/hub-flood "A hub repeats what it receives on every port. Redrawn after Coursera.")


A Hub is a Physical Layer device that connects several nodes.

![Two workstations send at the same time, the data collides in the hub, all wait, and the frames are sent again one by one](figure:network/hub-collision "A collision domain: data sent at the same time is corrupted and has to be sent again. Redrawn after Coursera.")

However, when data is sent through a Hub, every node receives it. So if several nodes send data at once, the data gets corrupted. This is called a Collision domain.  

If multiple systems try to send data, the electrical pulses on the cable are affected. When a Collision domain occurs, the data has to be retransmitted, so we have to wait while it is being retransmitted. 

This is why Hubs are not used much.


# Switch

![A switch looks up the destination address of each frame and forwards it to one port only, so two transfers run at once](figure:network/switch-forward "A switch forwards a frame only to the port of its destination. Redrawn after Coursera.")

A Switch is a DataLink Layer device. 

A Switch can inspect the Ethernet protocol. So it can tell which source the data came from and which destination it is going to. It therefore sends the data only to the destination, not to every system. 


The collision domain gets smaller, so the retransmission rate goes down. 


# Reference

[Hubs and Switches  Coursera](https://www.coursera.org/learn/computer-networking/lecture/8rMWU/hubs-and-switches)
