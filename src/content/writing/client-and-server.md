---
title: 'Transport Layer Device : Client and Server'
description: Network System device at Transport Layer
publishedAt: '2022-02-28'
topics:
- Networking
series: computer-networking
language: ko
draft: false
legacyUrl: /network/Client-and-server/
---

Transport Layer에서 자주 사용되는 Client와 Server라는 개념이 있다. 이를 Google IT support에서는 networking device라고 부른다. device가 맞지만, 이 device안에 수많은 client와 sever가 동시에 실행될 수 있다. transport layer에서 사용되는 protocol에서 어떤 client와 어떤 server인지 확정을 지어주는데, 이번에는 이 client와 sever라는 것에 대해 알아볼려 한다. 

# Client and Server


![Workstation, Laptop, Phone이 Internet을 거쳐 Server에 요청을 보내고 data를 돌려받는 그림](figure:network/client-server "client는 요청하고 server는 응답합니다.")


간단하게 생각하면, Client는 data를 요청하고 수신하는 역할이고 , Server는 요청받은 data를 다시 보내는 역할이다. 

각 device를 node라고 부를 때 , node는 client 혹은 server 둘 다 될 수 있다.  

간략하게 말하면, node는 socket이라는 것을 만들어서  port라는것을 여러개 열 수 있는데 , 각 port가 server 혹은 client의 역할을 할 수 있다.(자세한 사항은 나중에 transport layer를 다룰 때 설명하도록 하겠다.)

![Mail server가 port 25에서는 client에게 응답하는 server이고, 다른 port에서는 DNS server에 묻는 client인 그림](figure:network/node-roles "한 node가 port마다 다른 역할을 합니다. port 50123은 예시 번호입니다.")

예를 들면 , mail server는 client에게 응답하는 port를 열어서 server가 될 수도  있고 ,  DNS server에 요청하는 Client가 될 수도 있다.


Server,Client라는 표현은 역할을 나타낼 수도 있고, 주된 역할을 나타내기도 한다.
