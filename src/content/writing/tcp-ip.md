---
title: TCP/IP 5 layer model
description: Networking MOdel
publishedAt: '2022-01-26'
topics:
- Networking
series: computer-networking
language: ko
draft: false
legacyUrl: /network/TCP-IP/
---

IT면접에서 나오는 단골질문의 주제중 하나는 네트워크 입니다. 대부분 각 Component 에 대한 질문으로 끝나고 , 어떻게 실제로 통신하는지 에 대해서 질문하는 경우는 거의 없습니다. 따라서, 대부분 면접을 준비할 때 단골 질문들 위주로 공부하게 되는건 어쩔 수 없습니다. 하지만, Network는 Network Engineer가 아니더라도 반드시 알아야 한다고 생각합니다. Network 를 통해서 여러 device들이 연결되고 글로벌한 시대를  살아갈 수 있습니다 .Network 없이는 Single Computer로만 무언가를 해야 합니다. 즉, Network를 모르면 Single Computer에서만 개발하는 개발자에서 성장이 멈추게 됩니다. 더 넓은 세상, 더 높은 경지로 나아가기 위해서는 네트워크에 대한 이해가 필수적이라고 생각합니다. 그 시작을 TCP/IP 의 5 layer에 대한 공부로 시작할려 합니다. 오늘은 5계층에 대해 간략하게 개요만 정리해보도록 하겠습니다.

# TCP/IP


| # | Layer | Protocol | Protocol Data Unit | 주소 지정 |
| --- | --- | --- | --- | --- |
| 5 | Application | HTTP, SMTP 등 | Messages | 없음 |
| 4 | Transport | TCP/UDP | Segment | Port 번호 |
| 3 | Network | IP | Datagram | IP address |
| 2 | Data Link | Ethernet, Wi-Fi | Frames | MAC address |
| 1 | Physical | 10 Base T, 802.11 | Bits | 없음 |


tcp/ip는 5 layer로 이루어진 model 입니다. physical layer 부터 알아보도록 하겠습니다. 

## Physical Layer

physical devices 입니다. 이 physical device를 통해서 computer들이 통신을 하게 됩니다. 여기에는 , network cable , connector등이 포함되게 됩니다 

## DataLink Layer

Network Interface layer 혹은 network access layer라 불리기도 합니다 . Physical Layer로부터 받은 신호를 어떻게 해석할지를 정의하게 됩니다.  그 예시중 하나가 바로 Ethernet입니다 . data를 같은 Network안에 node로 가져다 주는 역할을 합니다.

## Network Layer

Network Layer는 Internet layer라 불리기도 합니다.다른 Network들이 device를 통해 소통할 수 있게 해줍니다. 다른 network들이 router라 알려진 것으로 연결이 됩니다. Router 로 연결된 inter network중 가장 유명한것이 바로 Internet입니다. 가장 많이 쓰이는 Protocol은 IP 가 있습니다.

### Network Layer vs DataLink Layer

DataLink Layer는 single node 사이에서 data를 주고받을 수 있게 해주는 역할이고 , Network Layer는 Network의 집합사이에서 data를 주고 받을 수 있게 해주는 역할입니다.

### Client, Server

![컴퓨터 한 대에서 실행되는 web browser와 email program이 각각 자기 server에 요청하고 응답을 받는 그림](figure:network/one-node-many-apps "single node에서 여러 client program이 동시에 실행됩니다.")

Network software는  Client, Server Software로 분류가 됩니다. Client Software의 예로는 email이 있습니다. 하지만, 이는 실제로 2개의 program(email,web browser) 가 동시에 PC에 실행되고 있는 것입니다.(single node run multiple application) . 

## Transport Layer

![transport layer가 segment의 destination port 번호를 읽어 알맞은 server program과 client program에 전달하는 그림](figure:network/transport-ports "어떤 client와 어떤 server가 data를 받을지는 port 번호로 정해집니다. client port 번호는 예시입니다.")

어떤 client , 어떤 server가 data를 받을지 결정합니다. 가장 대중적으로 많이 쓰이는 Protocol로는 TCP(Transmission Control Protocol)이 있습니다.

또한, 다른 예시로는 UDP라는 것이 있습니다. UDP는 신뢰할 수 없는 Protocol 이고 , TCP는 신뢰할 수 있는 Protocol 이다 라고 기억해두시면 좋습니다.


## Application Layer 

Application은 실제로 저희가 가장 많이 보는 Protocol이면서 , 너무 많은 Protocol이 있고 , 이는 App 마다 다릅니다. 


## Summary

![message가 다섯 layer를 내려가며 header가 붙고, bit로 전송된 뒤 반대쪽에서 header가 하나씩 떨어지는 그림](figure:network/layer-journey "다섯 layer의 역할을 택배에 비유했습니다. Coursera의 그림을 다시 그렸습니다.")

요약 하자면, Physical layer는 실제로 data를 운송해주는 트럭이고 , 사거리 내에서 어디로 갈지, Network 출발지, 목적지에서 어떤 길을 갈지 , transport는 package가 도착했다고 알리고 , application 는 실제로 그 안에 들어 있는 내용물이라 비유해서 생각하시면 좋습니다. 

Networking issue를 처리하고 , 해결하려면 각 protocol이 다른 목적으로 사용됨을 이해해야 합니다. 


## Reference

[The TCP/IP Five-Layer Network Model Coursera](https://www.coursera.org/learn/computer-networking/lecture/BTLgy/the-tcp-ip-five-layer-network-model)
