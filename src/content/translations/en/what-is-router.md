---
title: 'Network layer device: Router'
description: 'Network System device at Network Layer'
---

When you connect computers in a single network, that is, when you build a LAN, you use a switch hub. But what do you do when you connect Networks?

# What is a Router?

A Router is a device that decides how to send data between networks. Layer 2 uses a switch and layer 1 uses a hub, while layer 3 uses a router.

Just as a switch examines the destination mac address of the ethernet frame to decide where to send the data, a router examines the ip address.

Inside a Router there is a table, which holds how to route traffic to other networks all over the world.



# Core Router vs home/small router

The routers used at home or in small companies do not contain a routing table. The purpose of such a router is to receive traffic from the lan and move it forward along the isp. So it has no detailed routing table.

When the traffic reaches the ISP, it arrives at a more complex router. A Core Router is responsible for how traffic is sent across the Internet, or which data is received from the Internet.  

The difference between a Core Router and a home/small router is that a core router sends more data and makes more complex decisions about where to send it.

# BGTP

Routers use a protocol called bgtp, which lets them learn the optimal path for sending traffic.
