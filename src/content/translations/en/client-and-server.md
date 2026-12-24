---
title: 'Transport Layer Device: Client and Server'
description: 'Network System device at Transport Layer'
---

Client and Server are concepts used often in the Transport Layer. Google IT support calls them networking devices. They are devices, but many clients and servers can run at the same time inside one device. The protocol used in the transport layer determines which client and which server it is. This time, let us look at what these clients and servers are. 

# Client and Server


![A workstation, a laptop and a phone send requests through the Internet to a server and receive data back](figure:network/client-server "Clients ask, the server answers.")


Put simply, a Client requests and receives data, and a Server sends back the requested data. 

If we call each device a node, a node can be a client, a server, or both.  

Briefly, a node can create something called a socket and open several ports, and each port can act as a server or a client. (I will explain the details later when I cover the transport layer.)

![A mail server that answers a client on port 25 and, from another port, asks a DNS server as a client](figure:network/node-roles "One node, one role per port. Port 50123 is an example number.")

For example, a mail server can be a server by opening a port that responds to clients, and it can also be a Client that sends requests to a DNS server.


The terms Server and Client can refer to a role, or to the primary role.
